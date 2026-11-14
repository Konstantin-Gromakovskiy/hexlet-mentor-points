import type { PointTransactionsRepositoryInterface } from '@/repositories/pointTransactions.repository.interface'

export class PointsService {
  constructor(
    private readonly pointTransactionsRepository: PointTransactionsRepositoryInterface,
  ) {}

  async getBalance(userId: number) {
    return this.pointTransactionsRepository.getBalance(userId)
  }
}
