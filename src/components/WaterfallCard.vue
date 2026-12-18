<script setup>
import { onMounted, ref } from 'vue'

const props = defineProps({
  item: { type: Object, required: true }
})

const emit = defineEmits(['click', 'hover-change'])

const aspectRatio = (props.item.height || 4) / (props.item.width || 3)

/** 清晰图是否已完成加载 */
const loaded = ref(false)
const mainImgRef = ref(null)
const cardRef = ref(null)
const tiltRef = ref(null)

/** 是否处于「拾起」状态 */
const lifted = ref(false)

function onLoad() {
  loaded.value = true
}

/** 加载失败也结束占位态，避免一直停留在模糊层 */
function onError() {
  loaded.value = true
}

onMounted(() => {
  // 命中缓存时 load 事件可能早于监听，这里补一次判断
  const el = mainImgRef.value
  if (el?.complete && el.naturalWidth > 0) {
    loaded.value = true
  }
})

/* 触屏判定：触屏用按下抬起反馈，不做鼠标 3D 检视 */
const isTouch =
  typeof window !== 'undefined' &&
  (('ontouchstart' in window) ||
    navigator.maxTouchPoints > 0 ||
    navigator.msMaxTouchPoints > 0)

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** 3D 检视最大旋转角度（度） */
const MAX_TILT = 10
/** 鼠标跟随插值系数：越大越跟手，越小越柔和 */
const FOLLOW = 0.2

let targetX = 0
let targetY = 0
let currentX = 0
let currentY = 0
let rafId = 0

/** 只写 DOM 样式，不触发 Vue 响应式更新，保证 mousemove 期间帧率稳定 */
function applyTilt() {
  const el = tiltRef.value
  if (!el) return
  el.style.transform = `rotateX(${currentX.toFixed(2)}deg) rotateY(${currentY.toFixed(2)}deg)`
}

function tick() {
  rafId = 0
  currentX += (targetX - currentX) * FOLLOW
  currentY += (targetY - currentY) * FOLLOW

  const settled = Math.abs(targetX - currentX) < 0.05 && Math.abs(targetY - currentY) < 0.05
  if (settled) {
    currentX = targetX
    currentY = targetY
  }
  applyTilt()

  if (!settled) rafId = requestAnimationFrame(tick)
}

function scheduleTick() {
  if (!rafId) rafId = requestAnimationFrame(tick)
}

function handleMouseEnter() {
  if (isTouch) return
  lifted.value = true
  emit('hover-change', true)
}

function handleMouseMove(e) {
  if (isTouch || prefersReducedMotion) return
  const el = cardRef.value
  if (!el) return

  const rect = el.getBoundingClientRect()
  if (!rect.width || !rect.height) return

  // 相对中心的归一化坐标：-0.5 ~ 0.5
  const nx = (e.clientX - rect.left) / rect.width - 0.5
  const ny = (e.clientY - rect.top) / rect.height - 0.5

  targetX = -ny * MAX_TILT
  targetY = nx * MAX_TILT
  scheduleTick()
}

function handleMouseLeave() {
  if (isTouch) return
  lifted.value = false
  emit('hover-change', false)
  targetX = 0
  targetY = 0
  scheduleTick()
}

function handleTouchStart() {
  lifted.value = true
}

function handleTouchEnd() {
  lifted.value = false
}

function onClick() {
  emit('click')
}
</script>

<template>
  <div
    ref="cardRef"
    class="waterfall-card"
    :class="[{ 'is-lifted': lifted }, { 'is-touch': isTouch }]"
    @click="onClick"
    @mouseenter="handleMouseEnter"
    @mousemove="handleMouseMove"
    @mouseleave="handleMouseLeave"
    @touchstart.passive="handleTouchStart"
    @touchend.passive="handleTouchEnd"
    @touchcancel.passive="handleTouchEnd"
  >
    <!-- 3D 检视层：rotateX / rotateY 直接写 transform，跟随鼠标实时更新 -->
    <div ref="tiltRef" class="waterfall-card__tilt">
      <div
        class="waterfall-card__img-wrap"
        :style="{ paddingBottom: (aspectRatio * 100) + '%' }"
      >
        <!-- 低分辨率占位：24px base64 模糊图，尺寸由外层比例盒锁定 -->
        <img
          v-if="item.placeholder"
          :src="item.placeholder"
          class="waterfall-card__img waterfall-card__img--placeholder"
          alt=""
          aria-hidden="true"
          draggable="false"
        />

        <!-- 清晰图：加载完成后淡入覆盖占位图 -->
        <img
          ref="mainImgRef"
          :src="item.src"
          :alt="item.alt || item.title || 'Gallery'"
          class="waterfall-card__img waterfall-card__img--main"
          :class="{ 'is-loaded': loaded }"
          loading="lazy"
          decoding="async"
          draggable="false"
          @load="onLoad"
          @error="onError"
        />
      </div>
      <div class="waterfall-card__sheen" aria-hidden="true" />
    </div>
  </div>
</template>

<style scoped>
/* —— 外层：负责「拾起」位移、缩放与阴影，250ms 平滑过渡 —— */
.waterfall-card {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 8px;
  cursor: pointer;
  perspective: 900px;
  transform-style: preserve-3d;
  transform: translateY(0) scale(1);
  transition:
    transform 0.25s cubic-bezier(0.22, 0.61, 0.36, 1),
    box-shadow 0.25s cubic-bezier(0.22, 0.61, 0.36, 1);
  will-change: transform;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

/* 拾起：上浮 + 轻微放大 + 多层柔和投影 */
.waterfall-card.is-lifted {
  transform: translateY(-6px) scale(1.03);
  box-shadow:
    0 4px 8px -2px rgba(0, 0, 0, 0.1),
    0 16px 32px -12px rgba(0, 0, 0, 0.22),
    0 30px 60px -20px rgba(0, 0, 0, 0.16);
}

/* —— 内层：负责 3D 旋转，不加 transition，保证实时跟手 —— */
.waterfall-card__tilt {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: inherit;
  background: var(--c-mist);
  transform-style: preserve-3d;
  transform: rotateX(0deg) rotateY(0deg);
  will-change: transform;
  backface-visibility: hidden;
}

.waterfall-card__img-wrap {
  position: relative;
  width: 100%;
  height: 0;
  overflow: hidden;
}

.waterfall-card__img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  user-select: none;
  -webkit-user-drag: none;
  display: block;
}

/* 模糊占位：小图放大 + 高斯模糊，轻微 overflow 裁掉模糊边缘 */
.waterfall-card__img--placeholder {
  filter: blur(18px);
  transform: scale(1.08);
  z-index: 0;
}

/* 清晰图淡入覆盖占位图 */
.waterfall-card__img--main {
  opacity: 0;
  z-index: 1;
  transition: opacity 0.5s var(--ease-out, cubic-bezier(0.16, 1, 0.3, 1));
}

.waterfall-card__img--main.is-loaded {
  opacity: 1;
}

.waterfall-card__sheen {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s ease;
  background: linear-gradient(
    115deg,
    rgba(255, 255, 255, 0.22) 0%,
    rgba(255, 255, 255, 0) 35%,
    rgba(0, 0, 0, 0.08) 100%
  );
  mix-blend-mode: overlay;
}

.waterfall-card.is-lifted .waterfall-card__sheen {
  opacity: 1;
}

/* ====================================================================
   触屏设备：去掉 3D 倾斜与上浮位移，只保留按下时的轻微缩放反馈
==================================================================== */
.is-touch.is-lifted {
  transform: scale(0.97);
  box-shadow:
    0 6px 14px -6px rgba(0, 0, 0, 0.2),
    0 14px 28px -10px rgba(0, 0, 0, 0.12);
}

.is-touch .waterfall-card__sheen {
  display: none;
}

@media (prefers-reduced-motion: reduce) {
  .waterfall-card {
    transform: none !important;
    transition: none !important;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  }
  .waterfall-card__tilt {
    transform: none !important;
  }
  .waterfall-card__sheen {
    display: none;
  }
  .waterfall-card__img--main {
    transition: none;
  }
}
</style>
