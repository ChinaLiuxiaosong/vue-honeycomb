# vue-honeycomb

交互式蜂巢图（Honeycomb Graph）Vue 3 组件。

## 在线演示

[GitHub Pages Demo](https://chinaliuxiaosong.github.io/vue-honeycomb/)

## 安装

```bash
bun add vue-honeycomb
```

## 使用

```vue
<template>
  <HoneycombGraph :load-data="loadData" />
</template>

<script setup lang="ts">
import { HoneycombGraph, type HoneycombGraphRootNode } from 'vue-honeycomb'

async function loadData(id?: string): Promise<HoneycombGraphRootNode> {
  // 返回当前节点及其子节点
  return {
    id: id ?? 'root',
    label: '根节点',
    children: [
      { id: '1', label: '子节点 1' },
      { id: '2', label: '子节点 2' },
    ],
  }
}
</script>

<style>
@import 'vue-honeycomb/style.css';
</style>
```

## 开发

```bash
# 安装依赖
bun install

# 启动演示
bun run dev

# 构建库（纯 Bun，输出 JS/CSS）
bun run build:lib

# 生成 TypeScript 类型声明（需 Node.js 兼容环境）
bun run build:types

# 构建演示
bun run build:demo

# 类型检查
bun run typecheck

# 运行测试
bun test
```

## 发布

发布到 npm 前，请执行 `prepublishOnly` 脚本，确保同时构建库产物和类型声明：

```bash
bun run prepublishOnly
npm publish
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `loadData` | `(id?: string) => Promise<HoneycombGraphRootNode>` | 必填 | 加载节点数据的函数 |
| `colorGroup` | `BackgroundColor[]` | 内置配色 | 自定义节点配色组，每组为 `[normal, hover, primary]` |
| `itemSize` | `number` | `60` | 六边形节点大小（px） |

## 事件

- `root-change`: 当前根节点变化时触发
- `node-select`: 选中节点时触发，参数为 `(node, root?)`
- `cancel-select`: 取消选中时触发

## License

MIT
