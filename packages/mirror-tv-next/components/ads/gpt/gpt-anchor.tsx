'use client'

import { useCallback, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import useWindowDimensions from '~/hooks/use-window-dimensions'
import GPTAd from '~/components/ads/gpt/gpt-ad'
import type { SlotRenderEndedEvent } from '~/types/event'
import { shouldDisplayAdSlot } from '~/utils/gpt-ad'
import {
  AU_AD_UNIT,
  getAuAdDivId,
  isAuManagedAdUnit,
  isRenderableAnchorSize,
} from '~/utils/au-ad'
import styles from './_styles/gpt-anchor.module.scss'

const ANCHOR_DELAY_MS = 60_000
const FOOTER_SLOT = {
  device: 'MB' as const,
  kind: 'anchor' as const,
}

function GptAnchor() {
  const [shouldRequest, setShouldRequest] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const { width = 0 } = useWindowDimensions()
  const auManaged = isAuManagedAdUnit(AU_AD_UNIT.footer)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShouldRequest(true)
    }, ANCHOR_DELAY_MS)

    return () => {
      window.clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    if (!auManaged) {
      return
    }

    let active = true
    let bound = false
    let retry = 0
    const footerDivId = getAuAdDivId(AU_AD_UNIT.footer)

    const handleSlotRenderEnded = (event: SlotRenderEndedEvent) => {
      if (event.slot.getSlotElementId() !== footerDivId) {
        return
      }
      if (isRenderableAnchorSize(event.size)) {
        setIsVisible(true)
      }
    }

    const bind = () => {
      if (!active || bound || !window.googletag?.cmd) {
        return false
      }

      bound = true
      window.googletag.cmd.push(() => {
        if (!active) {
          return
        }
        window.googletag
          .pubads()
          .addEventListener('slotRenderEnded', handleSlotRenderEnded)
      })
      return true
    }

    if (!bind()) {
      retry = window.setInterval(() => {
        if (bind()) {
          window.clearInterval(retry)
        }
      }, 200)
    }

    return () => {
      active = false
      window.clearInterval(retry)
      if (!bound || !window.googletag?.cmd) {
        return
      }
      window.googletag.cmd.push(() => {
        window.googletag
          .pubads()
          .removeEventListener('slotRenderEnded', handleSlotRenderEnded)
      })
    }
  }, [auManaged])

  const handleSlotRenderEnded = useCallback((event: SlotRenderEndedEvent) => {
    if (isRenderableAnchorSize(event?.size)) {
      setIsVisible(true)
    }
  }, [])

  if (!shouldRequest) {
    return null
  }

  if (auManaged && !shouldDisplayAdSlot(FOOTER_SLOT, width)) {
    return null
  }

  return (
    <div
      className={`${styles.anchor}${isVisible ? ` ${styles.shouldShow}` : ''}`}
    >
      <GPTAd
        adUnit={AU_AD_UNIT.footer}
        onSlotRenderEnded={auManaged ? undefined : handleSlotRenderEnded}
      />
    </div>
  )
}

export default dynamic(() => Promise.resolve(GptAnchor), { ssr: false })
