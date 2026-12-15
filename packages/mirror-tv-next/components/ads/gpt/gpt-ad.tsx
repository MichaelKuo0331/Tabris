'use client'

import { useEffect } from 'react'
import dynamic from 'next/dynamic'
import useWindowDimensions from '~/hooks/use-window-dimensions'
import { isAuManagedAdUnit } from '~/utils/au-ad'
import {
  getAdWidth,
  resolveAdSlot,
  shouldDisplayAdSlot,
  type ResolvedAdSlot,
} from '~/utils/gpt-ad'
import type { GPTAdProps } from './gpt-ad-client'
import styles from './_styles/gpt-ad.module.scss'

const GPTAdClient = dynamic(() => import('./gpt-ad-client'), { ssr: false })

const DEVICE_CLASS = {
  PC: styles.devicePc,
  MB: styles.deviceMb,
  ALL: styles.deviceAll,
} as const

function useWarnDuplicateGptDivId(
  adUnit: string,
  gptDivId: string,
  active = true
) {
  useEffect(() => {
    if (!active || process.env.NODE_ENV !== 'development') {
      return
    }

    const count = document.querySelectorAll(
      `[id="${CSS.escape(gptDivId)}"]`
    ).length
    if (count > 1) {
      console.error(
        `[GPTAd] duplicate id ${gptDivId} (adUnit=${adUnit}), count=${count}`
      )
    }
  }, [active, adUnit, gptDivId])
}

export default function GPTAd({
  adUnit,
  onSlotRequested,
  onSlotRenderEnded,
  className,
}: GPTAdProps) {
  const slot = resolveAdSlot(adUnit)
  if (!slot) {
    return null
  }

  if (isAuManagedAdUnit(adUnit)) {
    return (
      <AuManagedGptAdSlot slot={slot} adUnit={adUnit} className={className} />
    )
  }

  return (
    <GPTAdSlot
      slot={slot}
      adUnit={adUnit}
      onSlotRequested={onSlotRequested}
      onSlotRenderEnded={onSlotRenderEnded}
      className={className}
    />
  )
}

function AuManagedGptAdSlot({
  slot,
  adUnit,
  className,
}: GPTAdProps & { slot: ResolvedAdSlot }) {
  const { width = 0 } = useWindowDimensions()
  const showSlot = Boolean(width) && shouldDisplayAdSlot(slot, width)
  useWarnDuplicateGptDivId(adUnit, slot.gptDivId, showSlot)

  // 有預設高度的版位先畫佔位，GAM div 等行動版寬度才放，讓 au.js arrive 接住。
  // 錨底沒有 min-height，寬度未知或桌機時不放進 DOM。
  if (!slot.minHeight && !showSlot) {
    return null
  }

  return (
    <GptAdMarkup slot={slot} className={className} includeAdDiv={showSlot} />
  )
}

function GPTAdSlot({
  slot,
  adUnit,
  onSlotRequested,
  onSlotRenderEnded,
  className,
}: GPTAdProps & { slot: ResolvedAdSlot }) {
  useWarnDuplicateGptDivId(adUnit, slot.gptDivId)

  return (
    <>
      <GptAdMarkup slot={slot} className={className} />
      <GPTAdClient
        adUnit={adUnit}
        onSlotRequested={onSlotRequested}
        onSlotRenderEnded={onSlotRenderEnded}
      />
    </>
  )
}

function GptAdMarkup({
  slot,
  className,
  includeAdDiv = true,
}: {
  slot: ResolvedAdSlot
  className?: string
  includeAdDiv?: boolean
}) {
  const adWidth = slot.cssWidth ? `${slot.cssWidth}px` : getAdWidth(slot.adSize)

  return (
    <div
      className={`${styles.reserver} ${DEVICE_CLASS[slot.device]}${
        className ? ` ${className}` : ''
      }`}
      style={slot.minHeight ? { minHeight: `${slot.minHeight}px` } : undefined}
    >
      <div
        className={`${styles.wrapper}${includeAdDiv ? ' gpt-ad' : ''}`}
        style={
          slot.minHeight ? { minHeight: `${slot.minHeight}px` } : undefined
        }
      >
        {includeAdDiv ? (
          <div
            className={styles.ad}
            style={{
              maxWidth: '100%',
              textAlign: 'center',
              width: adWidth || 'unset',
            }}
            id={slot.gptDivId}
          />
        ) : null}
      </div>
    </div>
  )
}
