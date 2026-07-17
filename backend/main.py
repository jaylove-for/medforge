"""
MedForge FastAPI Backend
医疗AI成长引擎 — 知识图谱推荐 + LLM 解释
"""
import os
import json
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from neo4j import GraphDatabase

load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

app = FastAPI(
    title="🌿 MedForge — 医疗AI成长引擎",
    description="基于 Neo4j 知识图谱的个性化学习路线推荐系统。"
                "\n\n## 核心功能\n"
                "- 🎯 **AI职业规划**：用户画像 → 图谱推理 → Skill Gap 分析 → 项目推荐\n"
                "- 🗺️ **学习路线**：React Flow 可视化节点图\n"
                "- 📊 **数据集库**：医疗AI公开数据集索引\n"
                "- 🔧 **工具库**：开发工具和框架推荐",
    version="0.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Neo4j Driver
driver = GraphDatabase.driver(
    os.getenv("NEO4J_URI", ""),
    auth=(os.getenv("NEO4J_USERNAME", ""), os.getenv("NEO4J_PASSWORD", ""))
)
DB = os.getenv("NEO4J_DATABASE", "neo4j")


# ==================== Models ====================

class CareerPlanRequest(BaseModel):
    major: str = "医学信息工程"
    grade: str = "大一"
    target_career: str = "医学影像AI工程师"
    skill_levels: dict = {}
    weekly_hours: int = 15

    model_config = {
        "json_schema_extra": {
            "example": {
                "major": "医学信息工程",
                "grade": "大二",
                "target_career": "医学影像AI工程师",
                "skill_levels": {"python": 2, "ml": 1},
                "weekly_hours": 15
            }
        }
    }

class SkillGap(BaseModel):
    """技能差距"""
    name: str
    level: int
    current: int
    gap: int
    importance: float

class ProjectRecommendation(BaseModel):
    """推荐项目"""
    title: str
    difficulty: int
    duration: int
    tech_stack: str
    datasets: list[str]
    why: str

class CareerPlanResponse(BaseModel):
    """职业规划结果"""
    target: str
    skill_gaps: list[SkillGap]
    recommended_projects: list[ProjectRecommendation]
    gap_percentage: int


# ==================== Helpers ====================

def normalize_user_skills(user_skills: dict) -> dict:
    """将用户输入的短技能名映射到 Neo4j 的 skill_id"""
    SKILL_MAP = {
        "python": "skill_python", "numpy": "skill_numpy", "pandas": "skill_pandas",
        "ml": "skill_ml", "dl": "skill_dl", "pytorch": "skill_pytorch",
        "cv": "skill_cv", "dicom": "skill_dicom", "monai": "skill_monai",
        "med_imaging": "skill_med_imaging", "nlp": "skill_nlp",
        "clinical_nlp": "skill_clinical_nlp", "llm": "skill_llm",
        "sql": "skill_sql", "js": "skill_js", "react": "skill_react",
        "fastapi": "skill_fastapi", "docker": "skill_docker", "git": "skill_git",
    }
    normalized = {}
    for k, v in user_skills.items():
        mapped = SKILL_MAP.get(k, f"skill_{k}")
        normalized[mapped] = v
        normalized[k] = v  # keep original too
    return normalized


def recommend(career_id: str, user_skills: dict, user_level: int):
    """核心推荐引擎：图谱查询 + 评分"""
    user_skills = normalize_user_skills(user_skills)
    with driver.session(database=DB) as session:
        # 1. 查询职业需要的技能
        result = session.run("""
            MATCH (c:Career {id: $career_id})-[r:REQUIRES_SKILL]->(s:Skill)
            RETURN s.id AS id, s.name AS name, s.level AS level,
                   r.importance AS importance
            ORDER BY r.importance DESC
        """, career_id=career_id)

        required_skills = list(result)

        # 2. 计算 Skill Gap
        gaps = []
        for s in required_skills:
            current = user_skills.get(s["id"], 0)
            gaps.append({
                "name": s["name"],
                "level": s["level"],
                "current": current,
                "gap": max(0, s["level"] - current),
                "importance": s["importance"]
            })

        # 3. 找需要提升的技能 -> 关联项目
        weakest = sorted(gaps, key=lambda g: (-g["gap"], -g["importance"]))[:5]
        skill_ids = [g["name"] for g in weakest]  # skill name → fuzzy match shorthand

        # 用最薄弱的技能查关联项目
        all_projects = []
        for g in weakest[:3]:
            result = session.run("""
                MATCH (p:Project)-[pr:PRACTICE_WITH]->(s:Skill)
                WHERE s.name = $skill_name
                OPTIONAL MATCH (p)-[:USES_DATASET]->(d:Dataset)
                RETURN p.title AS title, p.difficulty AS difficulty,
                       p.duration AS duration, p.tech_stack AS tech_stack,
                       collect(DISTINCT d.name) AS datasets,
                       pr.relevance AS relevance
                ORDER BY pr.relevance DESC LIMIT 3
            """, skill_name=g["name"])
            for proj in result:
                all_projects.append(dict(proj))

        # 4. 去重 + 评分
        seen = set()
        scored = []
        for p in all_projects:
            if p["title"] in seen:
                continue
            seen.add(p["title"])
            score = (
                0.4 * p["relevance"] +
                0.3 * (5 - abs(p["difficulty"] - user_level)) / 5 +
                0.2 * 0.8 +
                0.1 * 0.9
            )
            p["score"] = round(score, 3)
            seq = [int(x) for x in str(int(score * 1000)) if x != '0'][:2]
            p["why"] = "弥补技能缺口" if p["relevance"] > 0.8 else "提升相关技能"
            scored.append(p)

        scored.sort(key=lambda x: x["score"], reverse=True)

        # 5. 计算 Gap 百分比
        total_weight = sum(s["importance"] for s in gaps)
        gap_weight = sum((s["gap"] / max(s["level"], 1)) * s["importance"] for s in gaps)
        gap_pct = int(gap_weight / max(total_weight, 1) * 100)

        return gaps[:10], scored[:5], gap_pct


# ==================== Routes ====================

@app.get("/api/health", summary="健康检查", tags=["系统"])
def health():
    """检查服务是否正常运行"""
    return {"status": "ok", "service": "MedForge"}

@app.post("/api/career-plan", response_model=CareerPlanResponse, summary="🎯 AI职业规划", tags=["核心"],
    description="提交专业、年级、目标岗位和当前技能水平，系统基于 Neo4j 知识图谱推理，返回技能差距分析和项目推荐清单。")
def career_plan(req: CareerPlanRequest):
    # 映射目标职业到 career_id
    career_map = {
        "医学影像AI工程师": "career_img_ai",
        "医疗NLP工程师": "career_nlp_ai",
        "医学信息系统开发": "career_his_dev",
        "医疗AI产品经理": "career_ai_pm",
        "医疗数据分析师": "career_data_analyst",
    }
    career_id = career_map.get(req.target_career)
    if not career_id:
        # 模糊匹配
        for name, cid in career_map.items():
            if req.target_career in name or name in req.target_career:
                career_id = cid
                break
    if not career_id:
        raise HTTPException(400, f"未找到匹配职业：{req.target_career}")

    user_level = sum(req.skill_levels.values()) / max(len(req.skill_levels), 1)
    skill_gaps, projects, gap_pct = recommend(career_id, req.skill_levels, int(user_level))

    return CareerPlanResponse(
        target=req.target_career,
        skill_gaps=[SkillGap(**g) for g in skill_gaps],
        recommended_projects=[
            ProjectRecommendation(
                title=p["title"],
                difficulty=p["difficulty"],
                duration=p["duration"],
                tech_stack=p["tech_stack"],
                datasets=p["datasets"][:3],
                why=p["why"]
            ) for p in projects
        ],
        gap_percentage=gap_pct
    )

@app.get("/api/roadmap/{career_id}", summary="🗺️ 学习路线", tags=["学习路线"],
    description="获取指定职业的学习路线数据，返回 React Flow 格式的节点和边。节点包含技能信息和关联项目。")
def roadmap(career_id: str):
    with driver.session(database=DB) as session:
        result = session.run("""
            MATCH (c:Career {id: $cid})-[r:REQUIRES_SKILL]->(s:Skill)
            OPTIONAL MATCH (s)<-[pr:PRACTICE_WITH]-(p:Project)
            RETURN s.id AS skill_id, s.name AS skill_name, s.level AS level,
                   r.importance AS importance,
                   collect(DISTINCT p.title)[0..3] AS projects
            ORDER BY r.importance DESC
        """, cid=career_id)
        skills = list(result)

    nodes = []
    edges = []
    prev_id = None

    for i, s in enumerate(skills):
        node_id = s["skill_id"]
        y = i * 100
        nodes.append({
            "id": node_id,
            "type": "skillNode",
            "position": {"x": 200 if i % 2 == 0 else 450, "y": y},
            "data": {
                "label": s["skill_name"],
                "level": s["level"],
                "importance": s["importance"],
                "projects": s["projects"],
                "status": "available"
            }
        })
        if prev_id:
            edges.append({
                "id": f"e_{prev_id}_{node_id}",
                "source": prev_id,
                "target": node_id,
                "animated": True,
                "style": {"stroke": "#10b981", "strokeWidth": 2}
            })
        prev_id = node_id

    return {"nodes": nodes, "edges": edges}

@app.get("/api/datasets", summary="📊 数据集列表", tags=["资源库"],
    description="查询医疗AI公开数据集，支持按模态（影像/NLP/信号）和关键词搜索。")
def datasets(modality: Optional[str] = None, search: Optional[str] = None):
    query = "MATCH (d:Dataset) WHERE 1=1 "
    params = {}
    if modality:
        query += "AND d.modality = $modality "
        params["modality"] = modality
    if search:
        query += "AND (d.name CONTAINS $s OR d.description CONTAINS $s) "
        params["s"] = search
    query += "RETURN d ORDER BY d.name LIMIT 50"

    with driver.session(database=DB) as session:
        result = session.run(query, **params)
        return [dict(r["d"]) for r in result]

@app.get("/api/tools", summary="🔧 工具列表", tags=["资源库"],
    description="查询医疗AI开发常用工具和框架。")
def tools():
    with driver.session(database=DB) as session:
        result = session.run("MATCH (t:Tool) RETURN t ORDER BY t.name")
        return [dict(r["t"]) for r in result]

@app.get("/api/projects", summary="🚀 项目列表", tags=["资源库"],
    description="获取所有医疗AI实战项目，支持按难度和关键词筛选。")
def projects(difficulty: Optional[int] = None, search: Optional[str] = None):
    query = "MATCH (p:Project) WHERE 1=1 "
    params = {}
    if difficulty is not None:
        query += "AND p.difficulty = $diff "
        params["diff"] = difficulty
    if search:
        query += "AND (p.title CONTAINS $s OR p.description CONTAINS $s) "
        params["s"] = search
    query += """
        OPTIONAL MATCH (p)-[:PRACTICE_WITH]->(s:Skill)
        OPTIONAL MATCH (p)-[:USES_DATASET]->(d:Dataset)
        RETURN p, collect(DISTINCT s.name) AS skills, collect(DISTINCT d.name) AS datasets
        ORDER BY p.difficulty, p.title
    """
    with driver.session(database=DB) as session:
        result = session.run(query, **params)
        projects_list = []
        for r in result:
            proj = dict(r["p"])
            proj["skills"] = r["skills"]
            proj["datasets"] = r["datasets"]
            projects_list.append(proj)
        return projects_list

@app.get("/api/projects/{project_id}", summary="🚀 项目详情", tags=["资源库"],
    description="获取指定项目的详细信息，包含关联技能和数据集。")
def project_detail(project_id: str):
    with driver.session(database=DB) as session:
        result = session.run("""
            MATCH (p:Project {id: $id})
            OPTIONAL MATCH (p)-[:PRACTICE_WITH]->(s:Skill)
            OPTIONAL MATCH (p)-[:USES_DATASET]->(d:Dataset)
            RETURN p, collect(DISTINCT s) AS skills, collect(DISTINCT d) AS datasets
        """, id=project_id)
        r = result.single()
        if not r:
            raise HTTPException(404, "项目未找到")
        proj = dict(r["p"])
        proj["skills"] = [dict(s) for s in r["skills"]]
        proj["datasets"] = [dict(d) for d in r["datasets"]]
        return proj

@app.get("/api/careers", summary="💼 职业列表", tags=["系统"],
    description="获取所有支持的医疗AI职业方向。")
def careers():
    with driver.session(database=DB) as session:
        result = session.run("MATCH (c:Career) RETURN c ORDER BY c.name")
        return [dict(r["c"]) for r in result]


# ==================== LLM Report ====================
import httpx

class ReportRequest(BaseModel):
    target: str
    gap_percentage: int
    skill_gaps: list[dict]
    recommended_projects: list[dict]
    major: str = ""
    grade: str = ""

@app.post("/api/generate-report", summary="🤖 AI 成长报告", tags=["AI"],
    description="基于图谱推荐结果，调用 MiniMax M2.7 生成自然语言成长报告。图谱负责推理，LLM 只负责说人话。")
async def generate_report(req: ReportRequest):
    """将结构化推荐结果 → LLM 润色为可读报告"""

    # Build structured context from graph results
    gaps_text = "\n".join([
        f"- {g['name']}：需要 Lv.{g['level']}，当前 Lv.{g['current']}，差距 {g['gap']} 级"
        for g in req.skill_gaps[:8]
    ])
    projects_text = "\n".join([
        f"- {p['title']}（难度 {p['difficulty']}/5，约 {p['duration']} 天）：{p['why']}，技术栈 {p.get('tech_stack', '')}"
        for p in req.recommended_projects[:5]
    ])

    prompt = f"""你是一位医疗AI职业规划顾问。请根据下面的结构化数据，为一位{req.major}专业{req.grade}学生生成一份简洁的成长报告。

目标岗位：{req.target}
当前技能缺口：{req.gap_percentage}%

【技能差距分析】
{gaps_text}

【推荐项目】
{projects_text}

请用 200 字左右，语气温暖专业，包含：
1. 当前状态一句话总结
2. 最关键的前3个技能缺口
3. 最推荐的一个起步项目及理由
4. 一句鼓励

直接输出报告，不要标题格式。"""

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                "https://open.bigmodel.cn/api/paas/v4/chat/completions",
                headers={
                    "Authorization": f"Bearer {os.getenv('ZHIPU_API_KEY', '')}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": "glm-4-flash",
                    "max_tokens": 800,
                    "messages": [{"role": "user", "content": prompt}],
                },
            )
            if resp.status_code != 200:
                return {"report": f"[LLM 调用失败: {resp.status_code} {resp.text[:100]}]", "raw": prompt}

            data = resp.json()
            # 智谱 GLM-4-Flash OpenAI-compatible format
            report = data.get("choices", [{}])[0].get("message", {}).get("content", "")
            if not report:
                return {"report": f"[LLM 无文本 · {json.dumps(data, ensure_ascii=False)[:200]}]", "raw": prompt}

            return {"report": report.strip(), "raw": prompt}

    except Exception as e:
        return {"report": f"[LLM 异常: {str(e)[:100]}]", "raw": prompt}
