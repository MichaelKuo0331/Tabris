'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import useWindowDimensions from '~/hooks/use-window-dimensions'
import { mediaSize } from '~/constants/ads'
import { AU_AD_UNIT, getAuAdDivId, isAuArticlePath } from '~/utils/au-ad'

/**
 * 文章換頁後請 au.js 重投文中、文中上。仍等 middle div 出現才呼叫。
 * 略過的是進站後第一次 effect，不是「網址等於第一頁」。
 * 每個 pathname 最多打一次。寬度未知或桌機先不標記，縮到行動版時還能打。
 * 置底不在這次重跑（對方函式須排除該 div）。
 */
export default function AuAdRefresh() {
  const pathname = usePathname() ?? ''
  const { width } = useWindowDimensions()
  const handledPathRef = useRef<string | null>(null)

  useEffect(() => {
    if (handledPathRef.current === null) {
      handledPathRef.current = pathname
      return
    }

    if (handledPathRef.current === pathname) {
      return
    }

    if (!isAuArticlePath(pathname)) {
      handledPathRef.current = pathname
      return
    }

    if (width === undefined || width >= mediaSize.xl) {
      return
    }

    const middleDivId = getAuAdDivId(AU_AD_UNIT.middle)
    if (!middleDivId) {
      return
    }

    const refresh = () => {
      if (handledPathRef.current === pathname) {
        return
      }
      handledPathRef.current = pathname
      window.breaktimeReExecuteGpt?.()
    }

    if (document.getElementById(middleDivId)) {
      refresh()
      return
    }

    const observer = new MutationObserver((_mutations, current) => {
      if (document.getElementById(middleDivId)) {
        current.disconnect()
        refresh()
      }
    })
    observer.observe(document.body, { childList: true, subtree: true })

    return () => {
      observer.disconnect()
    }
  }, [pathname, width])

  return null
}
