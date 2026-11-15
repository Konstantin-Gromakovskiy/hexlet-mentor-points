import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import type { RewardRepositoryInterface } from './reward.repository.interface'
import type { Reward } from '@/domains'
import { eq } from 'drizzle-orm'
import { rewardsTable } from '@/db'

export class RewardRepository implements RewardRepositoryInterface {
  constructor(private readonly db: NodePgDatabase) {}

  async getRewards(options?: { active?: boolean }): Promise<Reward[]> {
    return options?.active
      ? await this.db.select().from(rewardsTable).where(eq(rewardsTable.isActive, options.active))
      : await this.db.select().from(rewardsTable)
  }

  async getRewardById(id: number): Promise<Reward | undefined> {
    const [reward] = await this.db.select().from(rewardsTable).where(eq(rewardsTable.id, id))
    return reward
  }
}
