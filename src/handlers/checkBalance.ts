import type { AppBot } from '@/types/bot'
import { callbackData, tutorActions } from '@/keyboards'
import type { MiddlewareFn } from 'grammy'
import type { BotContext } from '@/types/bot'
import type { PointsService } from '@/services'

export const checkBalance = (
  bot: AppBot,
  pointsService: PointsService,
  ...middleware: MiddlewareFn<BotContext>[]
) => {
  bot.callbackQuery(callbackData.user.checkBalance, ...middleware, async (ctx) => {
    await ctx.answerCallbackQuery({ text: ctx.t('answer-is-accepted') })
    await ctx.deleteMessage()

    const { currentUser } = ctx
    if (!currentUser) return await ctx.reply(ctx.t('registration-user-not-found'))

    const { available, reserved, total } = await pointsService.getBalance(currentUser.id)

    await ctx.reply(ctx.t('balance-info', { total, reserved, available }), { reply_markup: tutorActions(ctx) })
  })
}
