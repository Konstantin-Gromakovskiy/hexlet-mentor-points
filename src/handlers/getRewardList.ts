import { callbackData } from '@/keyboards'
import type { RewardService } from '@/services'
import type { AppBot, BotContext } from '@/types/bot'
import { InlineKeyboard, type MiddlewareFn } from 'grammy'

export const spendPoints = (bot: AppBot, rewardService: RewardService, ...middlware: MiddlewareFn<BotContext>[]) => {
  bot.callbackQuery(callbackData.user.spendPoints, ...middlware, async (ctx) => {
    await ctx.answerCallbackQuery({ text: ctx.t('answer-is-accepted') })

    const rewards = await rewardService.getActiveRewardsList()

    const buttonRow = rewards.map((reward) => {
      const idempotencyKey = crypto.randomUUID()
      const label = `${reward.title} (${reward.price}xp)`
      return [InlineKeyboard.text(label, callbackData.reward.selectReward(reward.id, idempotencyKey))]
    })

    await ctx.reply(ctx.t('choose-reward'), { reply_markup: InlineKeyboard.from(buttonRow) })
  })
}
