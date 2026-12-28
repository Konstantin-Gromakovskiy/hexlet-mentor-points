import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, expect, test } from 'bun:test'

const workflow = Bun.YAML.parse(readFileSync('.github/workflows/opencode.yml', 'utf8')) as {
  jobs: { opencode: { steps: { id?: string, run: string }[] } }
}
const prepare = workflow.jobs.opencode.steps.find(step => step.id === 'mode')!.run
const dirs: string[] = []

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true })
})

function fixture(comment: string, isPr = false) {
  const dir = mkdtempSync(join(tmpdir(), 'opencode-test-'))
  dirs.push(dir)
  const cwd = join(dir, 'repo')
  mkdirSync(join(cwd, '.github'), { recursive: true })
  for (const file of ['submit.sh', 'opencode.json']) cpSync(`.github/${file}`, join(cwd, '.github', file))
  const env = {
    PATH: `${dir}:${process.env.PATH}`,
    HOME: dir,
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_ALLOW_PROTOCOL: 'file',
    RUNNER_TEMP: dir,
    SUBMIT_DIR: dir,
    GITHUB_ENV: join(dir, 'env'),
    GITHUB_OUTPUT: join(dir, 'output'),
    GITHUB_REPOSITORY: 'test/repo',
    GITHUB_REF: 'refs/heads/main',
    GITHUB_EVENT_NAME: 'issue_comment',
    GITHUB_SHA: '',
    GITHUB_RUN_ID: '123',
    GITHUB_RUN_ATTEMPT: '1',
    ISSUE_NUMBER: '42',
    COMMENT_BODY: comment,
    IS_PR: String(isPr),
  }
  const run = (cmd: string, ...args: string[]) =>
    execFileSync(cmd, args, { cwd, env, encoding: 'utf8', stdio: 'pipe' }).trim()
  const git = (...args: string[]) => run('git', ...args)
  git('init', '-b', 'main')
  git('add', '.')
  git('-c', 'user.name=test', '-c', 'user.email=test@example.org', 'commit', '-m', 'initial')
  env.GITHUB_SHA = git('rev-parse', 'HEAD')
  git('init', '--bare', '../remote.git')
  git('remote', 'add', 'origin', '../remote.git')
  writeFileSync(join(dir, 'token'), 'offline-test')
  writeFileSync(join(dir, 'gh'), '#!/bin/sh\necho "$@"\n', { mode: 0o700 })
  run('bash', '-eo', 'pipefail', '-c', prepare)
  return { dir, cwd, git }
}

test('implementation can push only a new branch and request a PR into main', () => {
  const { git, cwd } = fixture('/opencode implement this issue')
  writeFileSync(join(cwd, 'README.md'), 'Hello\n')
  expect(git('submit')).toContain('pr create --repo test/repo --base main --head opencode/issue-42-123-1')
  expect(git('ls-remote', '--heads', 'origin')).toBe(`${git('rev-parse', 'HEAD')}\trefs/heads/opencode/issue-42-123-1`)
})

test('empty changes and forbidden files are rejected before push', () => {
  const { git, cwd } = fixture('/oc implement')
  expect(() => git('submit')).toThrow()
  writeFileSync(join(cwd, '.github/opencode.json'), '{}')
  expect(() => git('submit')).toThrow()
  expect(git('ls-remote', '--heads', 'origin')).toBe('')
})

test('questions, similar words and PR comments keep the read-only policy', () => {
  for (const comment of ['/oc explain', '/oc implementation', '/oc implement this issue']) {
    const { dir } = fixture(comment, comment.endsWith('this issue'))
    expect(readFileSync(join(dir, 'agent.json'), 'utf8')).toBe(readFileSync('.github/opencode.json', 'utf8'))
  }
})
