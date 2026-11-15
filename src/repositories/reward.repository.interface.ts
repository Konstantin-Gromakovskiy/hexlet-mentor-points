import type { Reward } from '@/domains'

export interface RewardRepositoryInterface {
  getRewards(options?: { active?: boolean }): Promise<Reward[]>
  getRewardById(id: number): Promise<Reward | undefined>
}
