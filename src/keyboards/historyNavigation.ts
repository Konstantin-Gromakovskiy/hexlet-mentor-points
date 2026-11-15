import { InlineKeyboard } from 'grammy'
import type { BotContext } from '@/types/bot'
import { callbackData } from './callbackData'

export const historyNavigation = (ctx: BotContext, page: number, hasMore: boolean) => {
  const keyboard = new InlineKeyboard()

  if (page > 0) keyboard.text(ctx.t('history-prev'), callbackData.user.history(page - 1))
  keyboard.text(ctx.t('history-close'), callbackData.user.historyClose)
  if (hasMore) keyboard.text(ctx.t('history-next'), callbackData.user.history(page + 1))

  return keyboard
}
