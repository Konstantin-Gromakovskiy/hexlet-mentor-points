import type { UserRole } from '@/domains'

export const callbackData = {
  user: {
    role: (role: UserRole) => `user:select-role:${role}`,
    rolePattern: /^user:select-role:(tutor|admin)$/,
    awardPoints: 'user:select-action:award-points',
    spendPoints: 'user:select-action:spendPoints',
    checkBalance: 'user:select-action:checkBalance',
    history: (page: number) => `user:select-action:history:${page}`,
    historyPattern: /^user:select-action:history:(?<page>\d+)$/,
    historyClose: 'user:history:close',

  },
  activity: {
    selectActivity: (activityId: number, idempotencyKey: string) =>
      `activity:select-activity:${activityId}:${idempotencyKey}`,
    selectActivityPattern: /^(?<handlerName>activity:select-activity):(?<activityId>\d+):(?<idempotencyKey>.+$)/,
  },
  reward: {
    selectReward: (activityId: number, idempotencyKey: string) =>
      `reward:select-reward:${activityId}:${idempotencyKey}`,
    selectRewardPattern: /^(?<handlerName>reward:select-reward):(?<activityId>\d+):(?<idempotencyKey>.+$)/,
  },
} as const
