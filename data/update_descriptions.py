"""给每个项目添加详细的 Markdown 项目简述"""
from neo4j import GraphDatabase
import os
from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

PROJECT_DETAILS = {
    "proj_pneumonia": """## 肺炎X光识别系统

### 项目背景
使用深度学习对胸部X光片进行二分类——识别是否有肺炎。这是医学影像AI最经典的入门项目。

### 你将学到
- 医学影像数据加载与预处理
- CNN卷积神经网络搭建
- 二分类模型训练与评估（准确率/AUC/混淆矩阵）

### 适合人群
有 Python + PyTorch 基础，想入门医学影像AI的初学者

### 预估产出
准确率 >85% 的分类模型 + 训练日志 + 可视化报告""",

    "proj_skin_lesion": """## 皮肤病变分类

### 项目背景
使用 ISIC 皮肤镜图像数据集，训练模型区分良性和恶性皮肤病变。医学AI在皮肤科的典型应用。

### 你将学到
- 图像多分类任务设计
- 数据增强处理不平衡数据
- 迁移学习（ResNet/EfficientNet）

### 适合人群
有图像分类基础，想了解医学皮肤影像的开发者

### 预估产出
多分类模型 + 各类别性能分析报告""",

    "proj_lung_nodule": """## 肺结节检测

### 项目背景
在肺部CT扫描中自动检测并定位肺结节，辅助早期肺癌筛查。该方向是医学影像AI竞赛常客。

### 你将学到
- 3D医学影像数据（CT）的处理
- 目标检测在医学影像中的应用
- MONAI 框架的 Pipeline 设计

### 适合人群
有深度学习基础，想进阶3D医学影像的开发者

### 预估产出
结节检测模型 + 3D可视化结果""",

    "proj_brain_tumor": """## 脑肿瘤分割

### 项目背景
在MRI影像中自动分割脑肿瘤区域，是医学影像分割的经典任务，BraTS竞赛常驻题目。

### 你将学到
- 语义分割模型（U-Net/nnUNet）
- 3D MRI数据的NIfTI格式处理
- Dice系数等医学分割评价指标

### 适合人群
有深度学习基础，想学医学影像分割的中级开发者

### 预估产出
肿瘤分割模型 + 分割结果可视化 + Dice评分""",

    "proj_ehr_ner": """## 电子病历命名实体识别

### 项目背景
从中文电子病历文本中自动识别疾病、症状、药物、手术等实体。医疗NLP的基础任务。

### 你将学到
- NLP序列标注任务（BIO标注）
- BERT/预训练模型的微调
- 中文医疗文本的特殊处理

### 适合人群
有Python基础和NLP入门知识

### 预估产出
NER模型 + 实体识别Demo + 评估报告""",

    "proj_clinical_summary": """## 病历自动摘要

### 项目背景
使用MIMIC-III数据集，训练模型从长篇临床记录中自动生成摘要，帮助医生快速了解患者情况。

### 你将学到
- 文本摘要（抽取式/生成式）
- 临床文本的预处理
- BART/T5等Seq2Seq模型

### 适合人群
有NLP基础，想深入医疗文本处理

### 预估产出
摘要生成模型 + 与人工摘要的对比评估""",

    "proj_med_qa": """## 医学问答系统

### 项目背景
基于PubMed医学文献构建RAG（检索增强生成）问答系统，可回答医学专业知识问题。

### 你将学到
- RAG架构设计（向量检索 + LLM生成）
- 医学文献向量化与索引
- LangChain / LlamaIndex 框架

### 适合人群
了解LLM基础，想做AI应用的前沿开发者

### 预估产出
可运行的医学问答Web Demo""",

    "proj_med_kg": """## 医疗知识图谱构建

### 项目背景
从医学文献和临床数据中自动抽取实体（疾病、症状、药物）及关系，构建可查询的医疗知识图谱。

### 你将学到
- 实体关系联合抽取
- Neo4j图数据库建模
- 知识图谱可视化与Cypher查询

### 适合人群
有NLP和数据库基础的中高级开发者

### 预估产出
医疗知识图谱 + 可视化界面 + 查询Demo""",

    "proj_dicom_viewer": """## DICOM影像浏览器

### 项目背景
开发一个Web端的DICOM医学影像浏览器，支持窗宽窗位调节、测量工具、多平面重建。

### 你将学到
- DICOM标准协议
- Cornerstone.js 前端医学影像渲染
- React前端组件设计

### 适合人群
有前端基础，想了解医学影像格式的Web开发者

### 预估产出
可运行的DICOM浏览器Web应用""",

    "proj_his_mini": """## 迷你医院信息系统

### 项目背景
开发一个门诊挂号→就诊→处方→收费的迷你HIS系统，理解医院信息化的核心流程。

### 你将学到
- 全栈Web开发（React + FastAPI + PostgreSQL）
- 医院业务流程建模
- 权限管理与数据安全

### 适合人群
有全栈开发基础，想了解医疗信息化

### 预估产出
可演示的HIS系统 + API文档""",

    "proj_covid_ct": """## COVID-19 CT分类

### 项目背景
使用公开COVID-CT数据集，训练模型区分正常CT和COVID-19感染的CT影像。入门友好。

### 你将学到
- CT影像的窗宽窗位处理
- 迁移学习微调
- 医学影像分类Pipeline

### 适合人群
有PyTorch基础的入门开发者

### 预估产出
分类模型 + 训练曲线 + GradCAM可视化""",

    "proj_ecg_classify": """## 心电信号分类

### 项目背景
使用MIT-BIH心律失常数据库，自动分类心电图信号中的不同类型心律失常。医学信号处理入门。

### 你将学到
- 生理信号（ECG）的时频域分析
- 1D CNN / LSTM 序列建模
- 医学信号的特征工程

### 适合人群
想了解非影像类医学AI的开发者

### 预估产出
心律失常分类模型 + 信号可视化""",

    "proj_pathology_ai": """## 病理切片AI分析

### 项目背景
使用CAMELYON数据集，在病理全切片图像(WSI)中检测乳腺癌淋巴结转移。医学AI的高阶应用。

### 你将学到
- 超大图像(WSI)的分块处理策略
- 病理图像的色彩归一化
- 多实例学习(MIL)

### 适合人群
有深度学习经验的进阶开发者

### 预估产出
转移检测模型 + WSI处理Pipeline""",

    "proj_label_tool": """## 医学影像标注工具

### 项目背景
开发一个Web端的医学影像半自动标注工具，支持矩形框、多边形、画笔标注。

### 你将学到
- Canvas/SVG前端标注交互
- 标注数据导出格式（COCO/VOC）
- 医学影像标注规范

### 适合人群
有前端开发基础，对数据标注工具有兴趣

### 预估产出
可运行的标注工具Web应用""",

    "proj_report_gen": """## 影像报告自动生成

### 项目背景
基于胸部X光影像，使用CNN编码+RNN解码的架构自动生成放射学报告。医学AI的前沿应用。

### 你将学到
- 图像到文本的Encoder-Decoder架构
- Attention机制的医学应用
- NLG评价指标（BLEU/ROUGE）

### 适合人群
有深度学习和NLP基础的高级开发者

### 预估产出
报告生成模型 + 生成样例对比""",
}

driver = GraphDatabase.driver(
    os.getenv("NEO4J_URI"),
    auth=(os.getenv("NEO4J_USERNAME"), os.getenv("NEO4J_PASSWORD"))
)
db = os.getenv("NEO4J_DATABASE", "neo4j")

with driver.session(database=db) as session:
    for pid, desc in PROJECT_DETAILS.items():
        session.run(
            "MATCH (p:Project {id: $pid}) SET p.brief = $brief RETURN p.title",
            pid=pid, brief=desc
        )
        print(f"Updated: {pid}")

    # Verify
    r = session.run("MATCH (p:Project) RETURN count(p) AS cnt, count(p.brief) AS with_brief")
    rec = r.single()
    print(f"\n{rec['with_brief']}/{rec['cnt']} projects have briefs")

driver.close()
print("Done!")
