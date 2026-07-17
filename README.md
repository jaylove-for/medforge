# 🌿 MedForge — 医疗AI成长引擎

> 面向医疗AI开发者的一站式智能学习导航平台  
> 基于 Neo4j 知识图谱推理 + LLM 解释，从职业目标出发，生成专属学习路线

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.116-009688?logo=fastapi)](https://fastapi.tiangolo.com)
[![Neo4j](https://img.shields.io/badge/Neo4j-5-008CC1?logo=neo4j)](https://neo4j.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)](https://www.typescriptlang.org)
[![Tailwind](https://img.shields.io/badge/Tailwind-4-38B2AC?logo=tailwind-css)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## ✨ 核心功能

### 🎯 AI 职业规划
输入你的专业、年级、目标岗位和当前技能水平，系统基于 Neo4j 知识图谱多跳推理，生成：
- **Skill Gap 分析**：你离目标岗位还差哪些技能
- **项目推荐**：最适合你当前水平的实战项目（含技术栈、数据集、难度）
- **AI 成长报告**：LLM 将结构化推荐结果翻译为自然语言规划建议

### 🗺️ 可视化学习路线
React Flow 交互节点图，30+ 技能节点可视化展示从入门到精通的完整路径。点击节点展开关联的教程资源、练手项目和数据集。

### 🚀 项目库
15 个精选医疗AI实战项目，每个都有详细的项目简述：
- **项目背景**：为什么这个项目有价值
- **你将学到**：具体的技能收获
- **适合人群**：难度和前置要求
- **预估产出**：完成后的成果

### 📊 数据集 + 工具库
15 个公开医疗数据集索引 + 12 个主流AI开发工具，全部标注类型、来源和用途。

---

## 🏗 系统架构

```
┌─────────────────────────────────────┐
│         前端 Next.js 15              │
│  TypeScript · Tailwind · shadcn/ui   │
│  React Flow · Framer Motion          │
└──────────────┬──────────────────────┘
               │ HTTP REST
┌──────────────▼──────────────────────┐
│       后端 API FastAPI               │
│  职业规划 · 路线图 · 推荐 · LLM      │
└──────┬───────────────────┬──────────┘
       │                   │
┌──────▼──────┐   ┌───────▼────────┐
│  Neo4j      │   │  LLM API       │
│  知识图谱    │   │  智谱 GLM-4     │
│  只读推理    │   │  人话解释       │
└─────────────┘   └────────────────┘
```

### 知识图谱数据模型

```
Career ──[REQUIRES_SKILL]──→ Skill
Skill  ──[PREREQUISITE]──→ Skill
Skill  ←──[PRACTICE_WITH]── Project
Project──[USES_DATASET]──→ Dataset
Project──[USES_TOOL]──→ Tool
```

**5 种节点 · 6 种关系 · 194 条边**

### 核心设计原则

- **图谱推理，LLM 解释**：Neo4j 负责结构化多跳推理，LLM 只负责将结果"翻译"为自然语言，避免 LLM 幻觉
- **职责分离**：Neo4j 作为只读全局知识库，用户数据与图谱不混合，避免双写一致性问题
- **先规则，后AI**：推荐引擎从纯规则评分开始，逐步演进到图谱查询 + LLM 增强

---

## 🚀 本地运行

### 环境要求
- Node.js ≥ 22
- Python ≥ 3.12
- Neo4j Desktop（或 Docker）

### 1. 启动 Neo4j
打开 Neo4j Desktop → 创建本地数据库 → 密码设为 `12345678` → Start

### 2. 导入种子数据
```bash
cd backend
venv\Scripts\python -m pip install -r requirements.txt
cd ..
python data/import_to_aura.py
```

### 3. 配置环境变量
编辑 `.env`：
```env
NEO4J_URI=neo4j://127.0.0.1:7687
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=12345678
NEO4J_DATABASE=neo4j
ZHIPU_API_KEY=你的智谱API密钥
```

### 4. 启动服务
双击 `start.bat`（或桌面 `MedForge.lnk`），自动启动前端 :3000 + 后端 :9000

---

## 📖 技术栈

| 层 | 技术 | 用途 |
|---|------|------|
| 前端框架 | Next.js 15 | 页面路由、SSR |
| UI | Tailwind CSS 4 + shadcn/ui | 样式与组件 |
| 路线图 | React Flow (@xyflow/react) | 交互式节点图 |
| 动效 | Framer Motion + GSAP | 动画与微交互 |
| 后端 | FastAPI (Python) | RESTful API |
| 图数据库 | Neo4j | 知识图谱查询与推荐 |
| AI | 智谱 GLM-4-Flash | 自然语言报告生成 |
| 构建 | Vite (Turbopack) | 开发与构建 |

---

## 📁 项目结构

```
medforge/
├── frontend/            # Next.js 前端
│   └── src/
│       ├── app/         # 页面路由
│       │   ├── page.tsx           # 首页
│       │   ├── career-plan/       # AI职业规划
│       │   ├── roadmap/           # 学习路线图
│       │   ├── projects/          # 项目库 + 详情
│       │   ├── datasets/          # 数据集库
│       │   └── tools/             # 工具库
│       ├── components/ui/         # UI组件
│       └── lib/                   # API客户端
├── backend/             # FastAPI 后端
│   └── main.py          # API端点 + 推荐引擎
├── data/                # 种子数据 + 导入脚本
│   ├── *.csv            # Neo4j数据源
│   └── import_to_aura.py
└── PRD-MedForge*.html   # 产品需求文档
```

---

## 🎯 推荐算法

```python
score = 0.40 × skill_match(project.required, user.skills)
      + 0.30 × difficulty_match(project.difficulty, user.level)
      + 0.20 × time_match(project.duration, user.available_time)
      + 0.10 × career_relevance(project, user.target_career)
```

三阶段演进：规则推荐 → 图谱多跳查询 → LLM 解释增强

---

## 📝 种子数据规模

| 节点类型 | 数量 | 示例 |
|---------|------|------|
| Career（职业） | 5 | 医学影像AI工程师、医疗NLP工程师 |
| Skill（技能） | 30 | Python、PyTorch、MONAI、DICOM |
| Project（项目） | 15 | 肺炎X光识别、脑肿瘤分割、医学问答 |
| Dataset（数据集） | 15 | ChestXray14、MIMIC-III、CHIP |
| Tool（工具） | 12 | MONAI、nnUNet、3D Slicer |
| **关系** | **194** | REQUIRES_SKILL、PRACTICE_WITH 等 |

---

## 🔮 未来规划

- [ ] 用户系统（注册/登录/进度追踪）
- [ ] 更多学习路线和职业方向
- [ ] 数据集直接下载/预览
- [ ] 社区项目上传与展示
- [ ] 部署上线（Vercel + Railway）

---

## 👤 作者

**钟杰（Serendipity）** — 成都中医药大学医学信息工程 2025 级
- 副教授助理 · 中医药溯源团队
- 个人主页：[jaylove-for.github.io/personal-homepage](https://jaylove-for.github.io/personal-homepage)
- GitHub：[@jaylove-for](https://github.com/jaylove-for)
