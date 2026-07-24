import type { App } from 'vue'
import HoneycombGraph from './components/HoneycombGraph.vue'
import HexagonalLayout from './components/HexagonalLayout.vue'
import Hexagon from './components/Hexagon.vue'
import CanvasPanel from './components/CanvasPanel.vue'

export { HoneycombGraph, HexagonalLayout, Hexagon, CanvasPanel }

export type {
    HoneycombGraphNode,
    HoneycombGraphRootNode,
} from './components/HoneycombGraph.vue'

export type { HexagonalPoint, HexagonalItem } from './components/HexagonalLayout.vue'
export type { Point } from './components/CanvasPanel.vue'

export { backgroundColorGroup, textStyleGroup, canvasColor } from './styles/colors'
export type { BackgroundColor, TextStyle, TextShadow, TextStyleGroup } from './styles/colors'

export {
    isSamePoint,
    inPoints,
    calcRelativePosition,
    buildGroundPointsLevel1,
    buildGroundPointsLevel2,
} from './utils/util'
export type { RelativePosition } from './utils/util'

export default {
    install(app: App) {
        app.component('HoneycombGraph', HoneycombGraph)
        app.component('HexagonalLayout', HexagonalLayout)
        app.component('Hexagon', Hexagon)
        app.component('CanvasPanel', CanvasPanel)
    },
}
