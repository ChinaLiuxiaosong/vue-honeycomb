import type { HoneycombGraphRootNode } from 'vue-honeycomb'

const database: Record<string, HoneycombGraphRootNode> = {
    root: {
        id: 'root',
        label: '人工智能',
        chlidren: [
            { id: 'ml', label: '机器学习' },
            { id: 'dl', label: '深度学习' },
            { id: 'nlp', label: '自然语言处理' },
            { id: 'cv', label: '计算机视觉' },
            { id: 'rl', label: '强化学习' },
            { id: 'kg', label: '知识图谱' },
            { id: 'genai', label: '生成式 AI' },
        ],
    },
    ml: {
        id: 'ml',
        label: '机器学习',
        chlidren: [
            { id: 'supervised', label: '监督学习' },
            { id: 'unsupervised', label: '无监督学习' },
            { id: 'ensemble', label: '集成学习' },
            { id: 'svm', label: '支持向量机' },
            { id: 'knn', label: 'K 近邻' },
            { id: 'naive-bayes', label: '朴素贝叶斯' },
        ],
    },
    dl: {
        id: 'dl',
        label: '深度学习',
        chlidren: [
            { id: 'cnn', label: '卷积神经网络' },
            { id: 'rnn', label: '循环神经网络' },
            { id: 'transformer', label: 'Transformer' },
            { id: 'gan', label: '生成对抗网络' },
            { id: 'autoencoder', label: '自编码器' },
        ],
    },
    nlp: {
        id: 'nlp',
        label: '自然语言处理',
        chlidren: [
            { id: 'tokenization', label: '分词' },
            { id: 'ner', label: '命名实体识别' },
            { id: 'sentiment', label: '情感分析' },
            { id: 'mt', label: '机器翻译' },
            { id: 'qa', label: '问答系统' },
            { id: 'llm', label: '大语言模型' },
        ],
    },
    cv: {
        id: 'cv',
        label: '计算机视觉',
        chlidren: [
            { id: 'classification', label: '图像分类' },
            { id: 'detection', label: '目标检测' },
            { id: 'segmentation', label: '图像分割' },
            { id: 'ocr', label: '文字识别' },
            { id: 'face', label: '人脸识别' },
        ],
    },
    rl: {
        id: 'rl',
        label: '强化学习',
        chlidren: [
            { id: 'q-learning', label: 'Q-Learning' },
            { id: 'policy-gradient', label: '策略梯度' },
            { id: 'actor-critic', label: 'Actor-Critic' },
            { id: 'dqn', label: '深度 Q 网络' },
            { id: 'ppo', label: 'PPO' },
        ],
    },
    kg: {
        id: 'kg',
        label: '知识图谱',
        chlidren: [
            { id: 'entity', label: '实体抽取' },
            { id: 'relation', label: '关系抽取' },
            { id: 'reasoning', label: '知识推理' },
            { id: 'embedding', label: '知识表示' },
            { id: 'question', label: '知识问答' },
        ],
    },
    genai: {
        id: 'genai',
        label: '生成式 AI',
        chlidren: [
            { id: 'gpt', label: 'GPT' },
            { id: 'diffusion', label: '扩散模型' },
            { id: 'vae', label: '变分自编码器' },
            { id: 'prompt', label: '提示工程' },
            { id: 'agent', label: 'AI Agent' },
        ],
    },
}

export function loadData(id?: string): Promise<HoneycombGraphRootNode> {
    const key = id ?? 'root'
    const node = database[key]
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (node) {
                resolve({ ...node, chlidren: [...node.chlidren] })
            } else {
                reject(new Error(`未找到节点: ${key}`))
            }
        }, 300 + Math.random() * 400)
    })
}
