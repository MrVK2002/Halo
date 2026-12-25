import { onMounted, onBeforeUnmount, ref } from 'vue'
import Lenis from 'lenis'

/** 当前生效的 Lenis 实例（模块级单例），供其他组件发起程序化滚动 */
let activeLenis = null

/**
 * 平滑滚动到指定纵向位置
 * - 优先使用 Lenis 实例，避免其内部动画覆盖原生 smooth 滚动导致滚动失效
 * - Lenis 未启用（如系统减弱动效）时回退原生滚动
 * @param {number} top 目标滚动位置（px）
 * @param {object} [options] 透传给 lenis.scrollTo 的额外参数
 */
export function scrollToY(top, options = {}) {
  if (activeLenis) {
    activeLenis.scrollTo(top, { duration: 0.8, ...options })
    return
  }
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' })
}

/**
 * Lenis 阻尼滚动 composable
 * - 尊重 prefers-reduced-motion
 * - 自动 raf 循环
 * - 支持外部调用 resize() 刷新滚动边界（如 MasonryGrid 重排后）
 * - 卸载时清理
 */
export function useSmoothScroll() {
  const lenis = ref(null)
  const enabled = ref(false)
  let rafId = null

  function init() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      enabled.value = false
      return
    }

    const instance = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
      smoothWheel: true
    })

    function raf(time) {
      instance.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    lenis.value = instance
    activeLenis = instance
    enabled.value = true
  }

  /** 通知 Lenis 重新计算滚动边界（供 MasonryGrid 等动态高度组件调用） */
  function resize() {
    lenis.value?.resize()
  }

  function destroy() {
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    if (lenis.value) {
      if (activeLenis === lenis.value) activeLenis = null
      lenis.value.destroy()
      lenis.value = null
    }
    enabled.value = false
  }

  onMounted(init)
  onBeforeUnmount(destroy)

  return { lenis, enabled, resize }
}
