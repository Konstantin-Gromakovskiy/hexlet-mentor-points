import { registration } from '@/handlers/registration'
import type { AppBot } from '@/types/bot'
import type { RegistrationService } from '@/services/registration/registration.service'
import { awardPoints } from '@/handlers/awardPoints'
import { checkBalance } from '@/handlers/checkBalance'
import { history } from '@/handlers/history'
import { spendPoints } from './getRewardList'
import type { MiddlewareFn } from 'grammy'
import type { BotContext } from '@/types/bot'
import type { ActivityService, PointsService, RewardService } from '@/services'

export const handlers = (
  bot: AppBot,
  registrationService: RegistrationService,
  activityService: ActivityService,
  pointsService: PointsService,
  rewardService: RewardService,
  requireTutor: MiddlewareFn<BotContext>,
  requireWorkChatMemberMiddleware: MiddlewareFn<BotContext>,
  // requireAdmin: MiddlewareFn<BotContext>,
) => {
  registration(bot, registrationService, requireWorkChatMemberMiddleware)
  awardPoints(bot, activityService, pointsService, requireTutor)
  checkBalance(bot, pointsService, requireTutor)
  history(bot, pointsService, requireTutor)
  spendPoints(bot, rewardService, requireTutor)
}
