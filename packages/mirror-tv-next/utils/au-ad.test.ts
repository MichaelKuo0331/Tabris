import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  AU_AD_UNIT,
  getAuAdDivId,
  isAuArticlePath,
  isRenderableAnchorSize,
} from './au-ad'

describe('isAuArticlePath', () => {
  it('matches story and external articles', () => {
    assert.equal(isAuArticlePath('/story/example'), true)
    assert.equal(isAuArticlePath('/external/example'), true)
  })

  it('skips other routes', () => {
    assert.equal(isAuArticlePath('/'), false)
    assert.equal(isAuArticlePath('/story'), false)
    assert.equal(isAuArticlePath('/category/news'), false)
  })
})

describe('getAuAdDivId', () => {
  it('keeps the existing GAM div ids', () => {
    assert.equal(getAuAdDivId(AU_AD_UNIT.middle), 'div-gpt-ad-1787546618894-0')
    assert.equal(getAuAdDivId(AU_AD_UNIT.top), 'div-gpt-ad-1787546245247-0')
    assert.equal(getAuAdDivId(AU_AD_UNIT.footer), 'div-gpt-ad-1787552984637-0')
  })
})

describe('isRenderableAnchorSize', () => {
  it('shows 320x50 and 320x100', () => {
    assert.equal(isRenderableAnchorSize([320, 50]), true)
    assert.equal(isRenderableAnchorSize([320, 100]), true)
  })

  it('keeps 1x1 and empty responses hidden', () => {
    assert.equal(isRenderableAnchorSize([1, 1]), false)
    assert.equal(isRenderableAnchorSize(null), false)
    assert.equal(isRenderableAnchorSize(undefined), false)
  })
})
