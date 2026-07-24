<template>
    <div
        class="honeycomb-graph"
        :style="{ '--hexagonal-layout-item-size': `${itemSize}px` }"
        @click="selectedPoint = undefined"
    >
        <HexagonalLayout ref="hexagonalLayout" :data="computedData">
            <template #="{ item }">
                <div
                    class="honeycomb-graph-item"
                    :class="{
                        'is-primary': item.isPrimary,
                        'is-selected': selectedPoint && isSamePoint(selectedPoint.point, item.point),
                    }"
                    :style="{ opacity: item.opacity, ...nodeStyleList[item.styleIndex] }"
                    @click.stop="onItemClick(item)"
                >
                    <Hexagon class="hexagon-background">
                        <div class="hexagon-content">{{ item.node.label }}</div>
                    </Hexagon>
                </div>
            </template>
        </HexagonalLayout>
        <div v-if="loading" class="honeycomb-graph-loading">
            <div class="honeycomb-graph-loading-spinner"></div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { backgroundColorGroup, textStyleGroup, type BackgroundColor } from '@/styles/colors'
import Hexagon from './Hexagon.vue'
import HexagonalLayout, { type HexagonalItem, type HexagonalPoint } from './HexagonalLayout.vue'
import { last, remove } from 'lodash-es'
import { computed, onBeforeMount, onMounted, ref, useTemplateRef, watch } from 'vue'
import type { Point } from './CanvasPanel.vue'
import {
    buildGroundPointsLevel1,
    buildGroundPointsLevel2,
    calcRelativePosition,
    inPoints,
    isSamePoint,
    type RelativePosition,
} from '@/utils/util'

export type HoneycombGraphNode = {
    id: string
    label: string
}

export type HoneycombGraphRootNode = HoneycombGraphNode & { chlidren: HoneycombGraphNode[] }

const props = withDefaults(
    defineProps<{
        loadData: (id?: string) => Promise<HoneycombGraphRootNode>
        colorGroup?: BackgroundColor[]
        itemSize?: number
    }>(),
    {
        colorGroup: () => backgroundColorGroup,
        itemSize: 60,
    }
)

const emit = defineEmits<{
    'root-change': [root: HoneycombGraphNode]
    'node-select': [node: HoneycombGraphNode, root?: HoneycombGraphNode]
    'cancel-select': []
}>()

type HexagonalData = HexagonalItem & { node: HoneycombGraphNode; covered?: boolean; visible?: boolean }

type GroupedHexagonalData = { styleIndex: number; items: HexagonalData[] }

const nodeStyleList = computed(() =>
    props.colorGroup.map((bgc) => ({
        '--hexagon-normal-text-color': textStyleGroup.dark.color,
        '--hexagon-normal-text-shadow': `${textStyleGroup.dark.shadow.offsetX}px ${textStyleGroup.dark.shadow.offsetY}px ${textStyleGroup.dark.shadow.blur}px ${textStyleGroup.dark.shadow.color}`,
        '--hexagon-normal-background-color': bgc[0],
        '--hexagon-normal-border-color': bgc[0],
        '--hexagon-primary-text-color': textStyleGroup.light.color,
        '--hexagon-primary-text-shadow': `${textStyleGroup.light.shadow.offsetX}px ${textStyleGroup.light.shadow.offsetY}px ${textStyleGroup.light.shadow.blur}px ${textStyleGroup.light.shadow.color}`,
        '--hexagon-primary-background-color': bgc[2],
        '--hexagon-primary-border-color': bgc[2],
        '--hexagon-selected-border-color': bgc[2],
        '--hexagon-hover-background-color': bgc[1],
    }))
)

const dataGroup = ref<GroupedHexagonalData[]>([])

const hexagonalLayout = useTemplateRef('hexagonalLayout')

function pointToResetOffset(point: HexagonalPoint): Point {
    const itemSize = props.itemSize
    const itemOffset = 2
    const ratio = 1.1547
    return {
        x: -(point[0] / 2) * (itemSize + itemOffset),
        y: point[1] * (itemSize * ratio * 0.75 + itemOffset),
    }
}

type StyledHexagonalData = HexagonalData & {
    styleIndex: number
    isPrimary?: boolean
    isSelected?: boolean
    opacity: number
    isTop?: boolean
}

const computedData = computed<StyledHexagonalData[]>(() =>
    dataGroup.value
        .flatMap(({ styleIndex, items }, index, { length }) => {
            const opacity = (11 - (length - index)) / 10
            const isTop = index === length - 1
            const newItems = items.map<StyledHexagonalData>((item) => ({ ...item, styleIndex, opacity, isTop }))
            newItems[0].isPrimary = isTop
            return newItems.reverse()
        })
        .filter((item) => !item.covered && item.visible)
)

function resetStatus() {
    stopTimer()
    if (dataGroup.value.length) {
        if (dataGroup.value.length > 1) {
            const dataList = [...dataGroup.value]
            const top = dataList.pop()!
            coverPoints(
                dataList.flatMap((data) => data.items),
                top.items.map((item) => item.point)
            )
            top.items.forEach((item) => (item.visible = true))
        } else {
            dataGroup.value[0].items.forEach((item) => (item.visible = true))
        }
    }
}

function coverPoints(dataList: HexagonalData[], points: HexagonalPoint[]) {
    for (const point of points) {
        const data = dataList.findLast((item) => isSamePoint(item.point, point))
        if (data) {
            data.covered = true
        }
    }
}

const primaryPoint = computed(() => computedData.value.findLast((it) => it.isTop && it.isPrimary))

watch(primaryPoint, () => {
    if (primaryPoint.value) {
        emit('root-change', primaryPoint.value.node)
        hexagonalLayout.value?.setResetOffset(pointToResetOffset(primaryPoint.value.point))
    }
})

const selectedPoint = ref<HexagonalData>()

watch(selectedPoint, () => {
    if (!selectedPoint.value) {
        emit('cancel-select')
    }
})

const loading = ref(false)

function onItemClick(item: StyledHexagonalData) {
    if (selectedPoint.value && isSamePoint(selectedPoint.value.point, item.point)) {
        if (!item.isPrimary) {
            if (!loading.value) {
                loadData(item.node.id, item.point)
            }
        }
    } else {
        selectedPoint.value = item
        let root: HoneycombGraphNode | undefined
        if (item.isTop && !item.isPrimary) {
            root = primaryPoint.value?.node
        }
        emit('node-select', item.node, root)
    }
}

function loadData(id: string | undefined, point: HexagonalPoint) {
    resetStatus()
    loading.value = true
    props
        .loadData(id)
        .finally(() => {
            loading.value = false
            selectedPoint.value = undefined
        })
        .then((r) => {
            const {
                id,
                label,
                chlidren: [...chlidren],
            } = r

            // 如果点击的位置与当前的主要点相邻，并且新加载的数据中有当前的主要点
            // 则从当前的主要点开始布局，并且把新加载的数据中的当前的主要点放到第一个位置
            let startPosition: RelativePosition | -1 = -1
            if (primaryPoint.value) {
                const top = last(dataGroup.value)
                if (top) {
                    if (
                        inPoints(
                            point,
                            top.items.map((it) => it.point)
                        )
                    ) {
                        startPosition = calcRelativePosition(primaryPoint.value.point, point)
                        if (startPosition > -1) {
                            const rootId = primaryPoint.value.node.id
                            const matchedItems = remove(chlidren, (it) => it.id === rootId)
                            if (matchedItems.length) {
                                chlidren.unshift(...matchedItems)
                            } else {
                                startPosition = -1
                            }
                        }
                    }
                }
            }
            const rootData: HexagonalData = { point, node: { id, label }, visible: true }

            const oldDataList = dataGroup.value.slice(-(nodeStyleList.value.length - 1)).flatMap((data) => data.items)
            const items: HexagonalData[] = [rootData]

            // 计算第一层布局开始位置
            // 如果点击的位置与当前的主要点相邻，并且新加载的数据中有当前的主要点，则从当前的主要点开始布局
            // 否则，开始从左上顺时针寻找空位
            // 如果没有空位，则从默认的左上开始
            // 如果有空位，判断空位位置
            // 如果空位位置正好不是左上，则从空位开始
            // 如果空位正好是左上，则再从左上逆时针查找最远的空位
            const existingPoints = oldDataList.map((it) => it.point)
            const groundPointsLevel1 = buildGroundPointsLevel1(point)
            const groundPointsLevel2 = buildGroundPointsLevel2(point)
            if (startPosition < 0) {
                const firstEmptyPointIndex = groundPointsLevel1.findIndex((p) => !inPoints(p, existingPoints))
                if (firstEmptyPointIndex < 0) {
                    startPosition = 0
                } else if (firstEmptyPointIndex > 0) {
                    startPosition = firstEmptyPointIndex
                } else {
                    startPosition = groundPointsLevel1.findLastIndex((p) => inPoints(p, existingPoints)) + 1
                }
            }
            // 计算第二层布局开始位置
            const startPosition2 = startPosition * 2
            // 组织计算后的布局点
            const points: HexagonalPoint[] = []
            points.push(...groundPointsLevel1.slice(startPosition))
            points.push(...groundPointsLevel1.slice(0, startPosition))
            points.push(...groundPointsLevel2.slice(startPosition2))
            points.push(...groundPointsLevel2.slice(0, startPosition2))

            for (let i = 0; i < chlidren.length && i < points.length; i++) {
                items.push({ point: points[i], node: chlidren[i] })
            }

            coverPoints(
                oldDataList,
                items.filter((item) => item.visible).map((item) => item.point)
            )

            const styleIndex = ((last(dataGroup.value)?.styleIndex ?? -1) + 1) % nodeStyleList.value.length
            dataGroup.value.push({ styleIndex, items })
            dataGroup.value = dataGroup.value.slice(-nodeStyleList.value.length)

            resetTimer()
        })
}

const timer = ref<ReturnType<typeof setInterval>>()

function startTimer() {
    timer.value = setInterval(() => {
        const dataList = [...dataGroup.value]
        const top = dataList.pop()
        const next = top?.items.find((it) => !it.visible)
        if (next) {
            next.visible = true
            coverPoints(
                dataList.flatMap((data) => data.items),
                [next.point]
            )
        } else {
            stopTimer()
        }
    }, 100)
}

function stopTimer() {
    if (timer.value) {
        clearInterval(timer.value)
        timer.value = undefined
    }
}

function resetTimer() {
    stopTimer()
    startTimer()
}

onMounted(() => loadData(undefined, [0, 0]))

onBeforeMount(() => stopTimer())
</script>

<style scoped lang="less">
.honeycomb-graph {
    width: 100%;
    height: 100%;
    user-select: none;

    --hexagonal-layout-item-size: 60px;
    --honeycomb-graph-border-width: 2px;
    --hexagonal-layout-item-offset: 2px;

    .honeycomb-graph-item {
        width: 100%;
        height: 100%;
        background: var(--hexagon-border-color);

        --hexagon-text-color: var(--hexagon-normal-text-color);
        --hexagon-text-shadow: var(--hexagon-normal-text-shadow);
        --hexagon-background-color: var(--hexagon-normal-background-color);
        --hexagon-border-color: var(--hexagon-normal-border-color);

        &.is-primary {
            font-weight: bolder;
            --hexagon-text-color: var(--hexagon-primary-text-color);
            --hexagon-text-shadow: var(--hexagon-primary-text-shadow);
            --hexagon-background-color: var(--hexagon-primary-background-color);
            --hexagon-border-color: var(--hexagon-primary-border-color);
        }

        &.is-selected {
            --hexagon-border-color: var(--hexagon-selected-border-color);
        }

        @media (hover: hover) {
            &:hover {
                --hexagon-background-color: var(--hexagon-hover-background-color);
            }
        }

        .hexagon-background {
            position: absolute;
            width: calc(var(--hexagonal-layout-item-size) - var(--honeycomb-graph-border-width) * 2);
            top: calc(var(--honeycomb-graph-border-width) * var(--hexagon-ratio));
            left: var(--honeycomb-graph-border-width);
            display: flex;
            align-items: center;
            background: var(--hexagon-background-color);
        }

        .hexagon-content {
            width: 100%;
            text-align: center;
            overflow: hidden;
            word-break: break-all;
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
            line-clamp: 2;
            text-overflow: ellipsis;
            font-size: 12px;
            line-height: 1.2;
            padding: 0 4px;
            color: var(--hexagon-text-color);
            text-shadow: var(--hexagon-text-shadow);
        }
    }
}

.honeycomb-graph-loading {
    position: absolute;
    top: 8px;
    right: 8px;
    width: 24px;
    height: 24px;
    pointer-events: none;
}

.honeycomb-graph-loading-spinner {
    width: 100%;
    height: 100%;
    border: 2px solid rgba(0, 0, 0, 0.1);
    border-top-color: #1770e5;
    border-radius: 50%;
    animation: honeycomb-loading-spin 1s linear infinite;
}

@keyframes honeycomb-loading-spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
