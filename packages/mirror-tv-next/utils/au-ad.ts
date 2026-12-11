import { getAdSlot } from '~/constants/ads'
import type { SlotRenderEndedEvent } from '~/types/event'

/**
 * 交給 au.js 競價的三個行動版位。div id 仍沿用 GAM 目錄。
 */
export const AU_AD_UNIT = {
  middle: 'mnews_m_article_middle_300x250',
  top: 'mnews_m_article_top_300x250',
  footer: 'mnews_m_article_footer_320x50',
} as const

const AU_AD_UNIT_SET = new Set<string>(Object.values(AU_AD_UNIT))

export function isAuManagedAdUnit(adUnit: string): boolean {
  return AU_AD_UNIT_SET.has(adUnit)
}

export function isAuArticlePath(pathname: string): boolean {
  return pathname.startsWith('/story/') || pathname.startsWith('/external/')
}

export function getAuAdDivId(
  adUnit: (typeof AU_AD_UNIT)[keyof typeof AU_AD_UNIT]
): string {
  return getAdSlot(adUnit)?.gptDivId ?? ''
}

/**
 * 置底沿用原本規則：有回傳尺寸、且寬高都不是 1，才顯示。
 * 沒尺寸（含 isEmpty）或 1×1 維持隱藏。
 */
export function isRenderableAnchorSize(
  size: SlotRenderEndedEvent['size'] | null | undefined
): boolean {
  if (!size || typeof size === 'string' || size.length < 2) {
    return false
  }

  return size[0] !== 1 && size[1] !== 1
}
