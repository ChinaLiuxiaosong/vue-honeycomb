<template>
    <CanvasPanel ref="canvasPanel" class="hexagonal-layout" :should-reset="shouldReset">
        <div class="hexagonal-xOy">
            <Hexagon
                v-for="item of data"
                :key="`${item.point[0]},${item.point[1]}`"
                class="hexagonal-item"
                :style="{ '--hexagon-point-x': item.point[0], '--hexagon-point-y': item.point[1] }"
            >
                <slot :item="item"></slot>
            </Hexagon>
        </div>
    </CanvasPanel>
</template>

<script setup lang="ts" generic="T extends HexagonalItem">
import { useTemplateRef } from 'vue'
import CanvasPanel, { type Point } from './CanvasPanel.vue'
import Hexagon from './Hexagon.vue'

/** 坐标需要同奇偶，`[odd, odd]`/`[even, even]` */
export type HexagonalPoint = readonly [x: number, y: number]

export interface HexagonalItem {
    point: HexagonalPoint
}

defineProps<{
    data?: T[]
    /** 自定义是否允许 CanvasPanel 复位 */
    shouldReset?: (target: EventTarget) => boolean
}>()

const canvasPanel = useTemplateRef('canvasPanel')

function setResetOffset(offset: Point) {
    canvasPanel.value?.setResetOffset(offset)
}

defineExpose({ setResetOffset })
</script>

<style lang="less">
:root {
    --hexagonal-layout-item-size: 50px;
    --hexagonal-layout-item-offset: 0px;
    --hexagonal-layout-item-z-index: 0;
}
</style>

<style scoped lang="less">
.hexagonal-layout {
    .hexagonal-xOy {
        position: relative;
        width: var(--hexagonal-layout-item-size);
        aspect-ratio: 1 / var(--hexagon-ratio);
        pointer-events: none;
    }

    .hexagonal-item {
        position: absolute;
        left: calc(
            var(--hexagon-point-x) / 2 * (var(--hexagonal-layout-item-size) + var(--hexagonal-layout-item-offset))
        );
        top: calc(
            var(--hexagon-point-y) * -1 *
                (var(--hexagonal-layout-item-size) * var(--hexagon-ratio) * 0.75 + var(--hexagonal-layout-item-offset))
        );
        width: var(--hexagonal-layout-item-size);
        pointer-events: auto;
        z-index: var(--hexagonal-layout-item-z-index);

        @media (hover: hover) {
            &:hover {
                z-index: calc(var(--hexagonal-layout-item-z-index) + 1);
            }
        }
    }
}
</style>
