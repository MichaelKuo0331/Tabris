'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import useWindowDimensions from '~/hooks/use-window-dimensions'
import { mediaSize } from '~/constants/ads'
import { AU_AD_UNIT, getAuAdDivId, isAuArticlePath } from '~/utils/au-ad'

/**
 * 文章換頁後請 au.js 重投文中、文中上。
 * 第一次載入不呼叫。置底不在這次重跑（對方函式須排除該 div）。
 * 桌機不渲染這三個 div，因此不呼叫。
 */
export default function AuAdRefresh() {
  const pathname = usePathname() ?? ''
  const { width = 0 } = useWindowDimensions()
  const initialPathname = useRef<string | null>(null)

  useEffect(() => {
    if (initialPathname.current === null) {
      initialPathname.current = pathname
      return
    }

    if (
      pathname === initialPathname.current ||
      width <= 0 ||
      width >= mediaSize.xl ||
      !isAuArticlePath(pathname)
    ) {
      return
    }

    const middleDivId = getAuAdDivId(AU_AD_UNIT.middle)
    if (!middleDivId) {
      return
    }

    let called = false
    const run = () => {
      if (called) {
        return
      }
      called = true
      window.breaktimeReExecuteGpt?.()
    }

    if (document.getElementById(middleDivId)) {
      run()
      return
    }

    const observer = new MutationObserver(() => {
      if (document.getElementById(middleDivId)) {
        observer.disconnect()
        run()
      }
    })
    observer.observe(document.body, { childList: true, subtree: true })

    return () => {
      observer.disconnect()
    }
  }, [pathname, width])

  return null
}
