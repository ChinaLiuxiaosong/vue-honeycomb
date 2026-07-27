/**
 * 蜂巢图布局常量
 * 注意：修改这里的数值后，应同步检查各组件 CSS 中对应的 CSS 变量默认值。
 */
export const HONEYCOMB_LAYOUT = {
    /** 单个六边形节点大小（px），对应 CSS 变量 --hexagonal-layout-item-size */
    itemSize: 60,
    /** 六边形之间的间距（px），对应 CSS 变量 --hexagonal-layout-item-offset */
    itemOffset: 2,
    /** 六边形边框宽度（px），对应 CSS 变量 --honeycomb-graph-border-width */
    borderWidth: 2,
    /** 六边形宽高比，对应 CSS 变量 --hexagon-ratio */
    hexagonRatio: 1.1547,
} as const
