<template>
    <div class="canvas-panel">
        <div
            ref="container"
            class="canvas-panel-container"
            :style="{ transform: containerTransformValue, 'transform-origin': containerTransformOriginValue }"
        >
            <div class="canvas-panel-content" :style="{ transform: contentTransformValue }">
                <slot></slot>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import Hammer from 'hammerjs'
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

export type Point = { x: number; y: number }

const {
    offset = { x: 0, y: 0 },
    minScale = 0.5,
    maxScale = 3,
    shouldReset,
} = defineProps<{
    offset?: Point
    minScale?: number
    maxScale?: number
    /** 自定义是否允许复位，返回 true 时双击才会复位 */
    shouldReset?: (target: EventTarget) => boolean
}>()

const containerTransformOrigin = ref<Point>()

const containerScale = ref(1)

const resetOffset = ref<Point>({ ...offset })

const contentTransform = ref({
    scale: 1,
    translate: { ...resetOffset.value },
})

const containerTransformOriginValue = computed(() =>
    containerTransformOrigin.value
        ? `${containerTransformOrigin.value.x}px ${containerTransformOrigin.value.y}px`
        : undefined
)

const containerTransformValue = computed(() => `scale(${containerScale.value})`)

const contentTransformValue = computed(
    () =>
        `translate(${contentTransform.value.translate.x}px, ${contentTransform.value.translate.y}px) scale(${contentTransform.value.scale})`
)

function computeContainerScale(containerScale: number) {
    const contentScale = contentTransform.value.scale
    const scale = containerScale * contentScale
    if (scale < minScale) {
        return minScale / contentScale
    } else if (scale > maxScale) {
        return maxScale / contentScale
    }
    return containerScale
}

const container = useTemplateRef('container')

const hammer = ref<HammerManager>()

function translate(offsetX: number, offsetY: number) {
    contentTransform.value.translate.x += offsetX
    contentTransform.value.translate.y += offsetY
}

function completeScale() {
    if (container.value) {
        const center = {
            x: container.value.clientWidth / 2,
            y: container.value.clientHeight / 2,
        }
        const offset = { x: 0, y: 0 }
        if (containerTransformOrigin.value) {
            offset.x = containerTransformOrigin.value.x - center.x
            offset.y = containerTransformOrigin.value.y - center.y
        }
        const scale = containerScale.value - 1
        offset.x = offset.x * scale * -1
        offset.y = offset.y * scale * -1
        const oldScale = contentTransform.value.scale
        const newScale = (contentTransform.value.scale *= containerScale.value)
        contentTransform.value.translate.x = (contentTransform.value.translate.x / oldScale) * newScale + offset.x
        contentTransform.value.translate.y = (contentTransform.value.translate.y / oldScale) * newScale + offset.y
    }
    containerTransformOrigin.value = undefined
    containerScale.value = 1
}

function reset() {
    containerTransformOrigin.value = undefined
    containerScale.value = 1
    contentTransform.value = {
        scale: 1,
        translate: { ...resetOffset.value },
    }
}

function setResetOffset(newOffset: Point) {
    resetOffset.value = { ...newOffset }
}

function onWheel(event: WheelEvent) {
    const factor = event.deltaY > 0 ? -1 : 1
    containerTransformOrigin.value = { x: event.x, y: event.y }
    containerScale.value = computeContainerScale(containerScale.value + factor * 0.1)
    completeScale()
}

function onPanmove(event: HammerInput) {
    const [{ movementX, movementY }] = event.changedPointers as PointerEvent[]
    translate(movementX, movementY)
}

function onPinch(event: HammerInput) {
    containerTransformOrigin.value = event.center
    containerScale.value = computeContainerScale(event.scale)
}

function onPinchEnd(_event: HammerInput) {
    completeScale()
}

function onDoubletap(event: HammerInput) {
    // 只有双击空白画布（即事件目标是容器本身，或未命中自定义禁用目标）时才复位
    const target = event.target
    const allowReset = shouldReset ? shouldReset(target) : target === container.value
    if (allowReset) {
        reset()
    }
}

onMounted(() => {
    if (container.value) {
        hammer.value = new Hammer(container.value)
        hammer.value.get('pan').set({ direction: Hammer.DIRECTION_ALL })
        hammer.value.get('pinch').set({ enable: true })
        hammer.value.on('doubletap', onDoubletap)
        hammer.value.on('panmove', onPanmove)
        hammer.value.on('pinch', onPinch)
        hammer.value.on('pinchend', onPinchEnd)
        container.value.addEventListener('wheel', onWheel)
    }
})

onBeforeUnmount(() => {
    if (container.value) {
        container.value.removeEventListener('wheel', onWheel)
    }
    if (hammer.value) {
        hammer.value.off('doubletap', onDoubletap)
        hammer.value.off('panmove', onPanmove)
        hammer.value.off('pinch', onPinch)
        hammer.value.off('pinchend', onPinchEnd)
        hammer.value.destroy()
        hammer.value = undefined
    }
})

defineExpose({ reset, setResetOffset })
</script>

<style scoped lang="less">
.canvas-panel {
    width: 100%;
    height: 100%;
    overflow: hidden;
}

.canvas-panel-container {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    cursor: default;
    display: flex;
    justify-content: center;
    align-items: center;
}

.canvas-panel-content {
    position: relative;
    pointer-events: none;
}
</style>
