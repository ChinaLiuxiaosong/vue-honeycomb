import { describe, expect, test } from 'bun:test'
import {
    buildGroundPointsLevel1,
    buildGroundPointsLevel2,
    calcRelativePosition,
    inPoints,
    isSamePoint,
} from './util'

describe('isSamePoint', () => {
    test('相同坐标返回 true', () => {
        expect(isSamePoint([1, 1], [1, 1])).toBe(true)
        expect(isSamePoint([-2, 0], [-2, 0])).toBe(true)
    })

    test('不同坐标返回 false', () => {
        expect(isSamePoint([1, 1], [2, 2])).toBe(false)
        expect(isSamePoint([0, 0], [0, 2])).toBe(false)
    })
})

describe('inPoints', () => {
    test('点在列表中返回 true', () => {
        expect(inPoints([1, 1], [
            [0, 0],
            [1, 1],
            [2, 0],
        ])).toBe(true)
    })

    test('点不在列表中返回 false', () => {
        expect(inPoints([1, 1], [
            [0, 0],
            [2, 0],
        ])).toBe(false)
    })

    test('空列表返回 false', () => {
        expect(inPoints([0, 0], [])).toBe(false)
    })
})

describe('calcRelativePosition', () => {
    test('返回 a 相对 b 的位置索引', () => {
        // b 为原点，a 在 b 的左上方 [-1, 1]，对应索引 0
        expect(calcRelativePosition([-1, 1], [0, 0])).toBe(0)
        // a 在 b 的右方 [2, 0]，对应索引 2
        expect(calcRelativePosition([2, 0], [0, 0])).toBe(2)
    })

    test('非一级环绕点返回 -1', () => {
        expect(calcRelativePosition([0, 2], [0, 0])).toBe(-1)
        expect(calcRelativePosition([3, 3], [0, 0])).toBe(-1)
    })
})

describe('buildGroundPointsLevel1', () => {
    test('以指定点为中心生成 6 个一级环绕点', () => {
        expect(buildGroundPointsLevel1([0, 0])).toEqual([
            [-1, 1],
            [1, 1],
            [2, 0],
            [1, -1],
            [-1, -1],
            [-2, 0],
        ])
    })

    test('支持偏移中心', () => {
        expect(buildGroundPointsLevel1([2, 2])).toEqual([
            [1, 3],
            [3, 3],
            [4, 2],
            [3, 1],
            [1, 1],
            [0, 2],
        ])
    })
})

describe('buildGroundPointsLevel2', () => {
    test('以指定点为中心生成 12 个二级环绕点', () => {
        expect(buildGroundPointsLevel2([0, 0])).toEqual([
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
        ])
    })
})
