import { prefersReducedMotion } from '../hooks/useReducedMotion'

/**
 * 페이지 안 이동에 쓰는 짧은 스크롤. 브라우저 smooth 스크롤과 antd Anchor 의 스크롤은 거리가 멀수록 오래 걸리고,
 * 둘이 겹치면 매 프레임 이동이 다시 늦춰져 무겁게 느껴진다. 그래서 거리와 상관없이 이 시간 안에 도착하게 한다
 */
const SCROLL_MS = 350
/** 고정 헤더(64px) 아래에 조금 여유를 두고 멈춘다 */
export const SECTION_OFFSET = 72

let frame = 0

/** 문서를 top 위치로 옮긴다. 모션 감소 설정에서는 바로 옮긴다 */
export function scrollToY(top: number) {
  const from = window.scrollY
  const max = document.documentElement.scrollHeight - window.innerHeight
  const to = Math.min(max, Math.max(0, top))
  cancelAnimationFrame(frame)
  if (prefersReducedMotion() || Math.abs(to - from) < 2) {
    window.scrollTo({ top: to, behavior: 'instant' })
    return
  }
  const start = performance.now()
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / SCROLL_MS)
    const eased = 1 - Math.pow(1 - t, 3)
    window.scrollTo({ top: from + (to - from) * eased, behavior: 'instant' })
    if (t < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
}

/** 요소의 머리가 고정 헤더 아래 offset 위치에 오도록 옮긴다 */
export function scrollToElement(el: HTMLElement, offset = SECTION_OFFSET) {
  scrollToY(window.scrollY + el.getBoundingClientRect().top - offset)
}
