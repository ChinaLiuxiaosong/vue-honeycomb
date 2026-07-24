<template>
    <div class="demo-app">
        <div class="demo-header">
            <h1>Vue Honeycomb</h1>
            <p>交互式蜂巢图组件演示。点击节点展开下一层，点击空白处取消选中。支持拖拽、缩放、双击重置。</p>
        </div>
        <div class="demo-graph">
            <HoneycombGraph
                :load-data="loadData"
                @root-change="onRootChange"
                @node-select="onNodeSelect"
                @cancel-select="onCancelSelect"
            />
        </div>
        <div v-if="selectedNode" class="demo-info">
            <strong>已选中：</strong> {{ selectedNode.label }}
            <span v-if="rootNode">（根节点：{{ rootNode.label }}）</span>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { HoneycombGraph, type HoneycombGraphNode } from 'vue-honeycomb'
import { loadData } from './mockData'

const selectedNode = ref<HoneycombGraphNode | undefined>()
const rootNode = ref<HoneycombGraphNode | undefined>()

function onRootChange(root: HoneycombGraphNode) {
    rootNode.value = root
}

function onNodeSelect(node: HoneycombGraphNode, root?: HoneycombGraphNode) {
    selectedNode.value = node
    rootNode.value = root
}

function onCancelSelect() {
    selectedNode.value = undefined
    rootNode.value = undefined
}
</script>

<style lang="less">
* {
    box-sizing: border-box;
}

body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}
</style>

<style scoped lang="less">
.demo-app {
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    background: #f0f4f8;
}

.demo-header {
    padding: 16px 24px;
    background: #fff;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
    z-index: 1;

    h1 {
        margin: 0 0 8px;
        font-size: 20px;
        color: #1a202c;
    }

    p {
        margin: 0;
        font-size: 14px;
        color: #4a5568;
    }
}

.demo-graph {
    flex: 1;
    position: relative;
    overflow: hidden;
}

.demo-info {
    position: absolute;
    bottom: 16px;
    left: 50%;
    transform: translateX(-50%);
    padding: 8px 16px;
    background: rgba(255, 255, 255, 0.95);
    border-radius: 20px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
    font-size: 14px;
    color: #2d3748;
    pointer-events: none;
    white-space: nowrap;

    span {
        color: #718096;
        margin-left: 8px;
    }
}
</style>
