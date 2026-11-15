import type { RewardRepositoryInterface } from '@/repositories/reward.repository.interface'

export class RewardService {
  constructor(
    private readonly rewardRepository: RewardRepositoryInterface,
  ) { }

  getAllRewards() {
    return this.rewardRepository.getRewards()
  }

  getActiveRewardsList() {
    return this.rewardRepository.getRewards({ active: true })
  }

  getRewardById(id: number) {
    return this.rewardRepository.getRewardById(id)
  }
}
