import type { HexagonalPoint } from '@/components/HexagonalLayout.vue'

export type RelativePosition = number

export function isSamePoint([x1, y1]: HexagonalPoint, [x2, y2]: HexagonalPoint) {
    return x1 === x2 && y1 === y2
}

export function inPoints(point: HexagonalPoint, points: HexagonalPoint[]) {
    return points.some((p) => isSamePoint(p, point))
}

/** 计算`a`点相对`b`点的位置 */
export function calcRelativePosition(a: HexagonalPoint, b: HexagonalPoint): RelativePosition | -1 {
    const offset: HexagonalPoint = [a[0] - b[0], a[1] - b[1]]
    return groundPointsLevel1.findIndex((p) => isSamePoint(p, offset))
}

/** 相对原点[0, 0]的一级环绕点，从左上开始 */
const groundPointsLevel1: HexagonalPoint[] = [
    [-1, 1],
    [1, 1],
    [2, 0],
    [1, -1],
    [-1, -1],
    [-2, 0],
]

/** 相对原点[0, 0]的二级环绕点，从groundPointsLevel1的左上开始 */
const groundPointsLevel2: HexagonalPoint[] = [
    [-3, 1],
    [-2, 2],
    [0, 2],
    [2, 2],
    [3, 1],
    [4, 0],
    [3, -1],
    [2, -2],
    [0, -2],
    [-2, -2],
    [-3, -1],
    [-4, 0],
]

export function buildGroundPointsLevel1([x, y]: HexagonalPoint): HexagonalPoint[] {
    return groundPointsLevel1.map(([offsetX, offsetY]) => [x + offsetX, y + offsetY])
}

export function buildGroundPointsLevel2([x, y]: HexagonalPoint): HexagonalPoint[] {
    return groundPointsLevel2.map(([offsetX, offsetY]) => [x + offsetX, y + offsetY])
}
