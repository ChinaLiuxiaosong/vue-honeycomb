import type { HoneycombGraphNode, HoneycombGraphRootNode } from 'vue-honeycomb'

const conceptPool = [
    '人工智能',
    '机器学习',
    '深度学习',
    '神经网络',
    '卷积神经网络',
    '循环神经网络',
    'Transformer',
    '注意力机制',
    '强化学习',
    '生成对抗网络',
    '变分自编码器',
    '扩散模型',
    'GPT',
    'BERT',
    '大语言模型',
    '提示工程',
    'AI Agent',
    '自然语言处理',
    '分词',
    '命名实体识别',
    '情感分析',
    '机器翻译',
    '问答系统',
    '文本摘要',
    '计算机视觉',
    '图像分类',
    '目标检测',
    '图像分割',
    '人脸识别',
    '文字识别',
    '姿态估计',
    '图像生成',
    '风格迁移',
    '知识图谱',
    '实体抽取',
    '关系抽取',
    '知识推理',
    '知识表示',
    '图神经网络',
    '推荐系统',
    '协同过滤',
    '聚类',
    '降维',
    '主成分分析',
    '支持向量机',
    '决策树',
    '随机森林',
    '梯度提升',
    'K 近邻',
    '朴素贝叶斯',
    '逻辑回归',
    '线性回归',
    '过拟合',
    '欠拟合',
    '交叉验证',
    '正则化',
    'Dropout',
    '批归一化',
    '学习率',
    '损失函数',
    '反向传播',
    '优化器',
    'SGD',
    'Adam',
    '迁移学习',
    '微调',
    '零样本学习',
    '少样本学习',
    '自监督学习',
    '对比学习',
    '多模态学习',
    '语义分割',
    '实例分割',
    '目标跟踪',
    '光流估计',
    '超分辨率',
    '去噪',
    '异常检测',
    '时间序列预测',
    '序列标注',
    '依存句法分析',
    '语义角色标注',
    '词嵌入',
    'Word2Vec',
    'GloVe',
    'FastText',
    '信息检索',
    '向量数据库',
    '检索增强生成',
    'RAG',
    '模型蒸馏',
    '模型量化',
    '模型剪枝',
    '联邦学习',
    '差分隐私',
    '可解释 AI',
    '公平性',
    '数据增强',
    '主动学习',
    '半监督学习',
    '集成学习',
    'Bagging',
    'Boosting',
    'Stacking',
    '马尔可夫决策过程',
    'Q-Learning',
    '策略梯度',
    'Actor-Critic',
    'PPO',
    '蒙特卡洛树搜索',
    '多臂老虎机',
]

const NODE_COUNT = 100
const MIN_DEGREE = 2
const MAX_DEGREE = 20
const DEFAULT_SEED = 42

/**
 * 简单的线性同余随机数生成器，支持可复现的 seed。
 * 参考：https://en.wikipedia.org/wiki/Linear_congruential_generator
 */
function createRng(seed: number) {
    let state = seed
    return function random() {
        state = (state * 9301 + 49297) % 233280
        return state / 233280
    }
}

function buildGraph(seed: number) {
    const random = createRng(seed)
    const nodes: HoneycombGraphNode[] = Array.from({ length: NODE_COUNT }, (_, i) => ({
        id: `node-${i}`,
        label: conceptPool[i % conceptPool.length],
    }))

    const edges = new Map<string, Set<string>>()
    for (const node of nodes) {
        edges.set(node.id, new Set())
    }

    function connect(a: string, b: string) {
        if (a === b) return
        edges.get(a)!.add(b)
        edges.get(b)!.add(a)
    }

    // 先构建一个主干环，保证图基本连通
    for (let i = 0; i < NODE_COUNT; i++) {
        connect(nodes[i].id, nodes[(i + 1) % NODE_COUNT].id)
    }

    // 再为每个节点随机添加若干条边
    for (const node of nodes) {
        const degree = MIN_DEGREE + Math.floor(random() * (MAX_DEGREE - MIN_DEGREE + 1))
        while (edges.get(node.id)!.size < degree) {
            const target = nodes[Math.floor(random() * NODE_COUNT)].id
            connect(node.id, target)
        }
    }

    return { nodes, edges }
}

let seed = DEFAULT_SEED
let graph = buildGraph(seed)
let nodeMap = new Map(graph.nodes.map((n) => [n.id, n]))

/**
 * 设置演示数据的随机种子。相同的种子会生成完全一致的图结构。
 */
export function setGraphSeed(newSeed: number) {
    seed = newSeed
    graph = buildGraph(seed)
    nodeMap = new Map(graph.nodes.map((n) => [n.id, n]))
}

/**
 * 获取当前演示数据的随机种子。
 */
export function getGraphSeed() {
    return seed
}

export function loadData(id?: string): Promise<HoneycombGraphRootNode> {
    const key = id ?? graph.nodes[0].id
    const node = nodeMap.get(key)

    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (!node) {
                reject(new Error(`未找到节点: ${key}`))
                return
            }

            const neighborIds = graph.edges.get(key) ?? new Set()
            const children: HoneycombGraphNode[] = Array.from(neighborIds)
                .map((neighborId) => nodeMap.get(neighborId))
                .filter((n): n is HoneycombGraphNode => !!n)

            resolve({
                id: node.id,
                label: node.label,
                children,
            })
        }, 300 + Math.random() * 400)
    })
}
