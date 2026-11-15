import type { PointTransactionsRepositoryInterface } from '@/repositories/pointTransactions.repository.interface'
import type { NewTransaction } from '@/domains'

export class PointsService {
  constructor(
    private readonly pointTransactionsRepository: PointTransactionsRepositoryInterface,
  ) {}

  async getBalance(userId: number) {
    return this.pointTransactionsRepository.getBalance(userId)
  }

  async getTransactionHistory(userId: number, limit: number, offset: number) {
    return this.pointTransactionsRepository.getTransactionsByUserId(userId, limit, offset)
  }

  async createAward(userId: number, activityId: number, idempotencyKey: string) {
    const newTransaction: NewTransaction = {
      type: 'award' as const,
      activityId: activityId,
      createdByUserId: userId,
      userId,
      idempotencyKey,
    }
    const result = await this.pointTransactionsRepository.createTransaction(newTransaction)
    if (!result.ok) return result

    const balance = await this.pointTransactionsRepository.getBalance(userId)
    return {
      ok: true as const,
      result: {
        transaction: result.result,
        activityTitle: result.activityTitle,
        balance,
      },
      alreadyExists: result.alreadyExists,
    }
  }
}
