// ==========================================
// MedForge 种子数据导入脚本
// 运行方式：Neo4j Browser 中逐段执行
// ==========================================

// === 1. 创建约束 ===
CREATE CONSTRAINT IF NOT EXISTS FOR (c:Career) REQUIRE c.id IS UNIQUE;
CREATE CONSTRAINT IF NOT EXISTS FOR (s:Skill) REQUIRE s.id IS UNIQUE;
CREATE CONSTRAINT IF NOT EXISTS FOR (p:Project) REQUIRE p.id IS UNIQUE;
CREATE CONSTRAINT IF NOT EXISTS FOR (d:Dataset) REQUIRE d.id IS UNIQUE;
CREATE CONSTRAINT IF NOT EXISTS FOR (t:Tool) REQUIRE t.id IS UNIQUE;

// === 2. 导入节点 ===

// Career
LOAD CSV WITH HEADERS FROM 'file:///data/careers.csv' AS row
CREATE (:Career {id: row.id, name: row.name, description: row.description, difficulty: toInteger(row.difficulty), category: row.category});

// Skill
LOAD CSV WITH HEADERS FROM 'file:///data/skills.csv' AS row
CREATE (:Skill {id: row.id, name: row.name, category: row.category, level: toInteger(row.level), description: row.description});

// Project
LOAD CSV WITH HEADERS FROM 'file:///data/projects.csv' AS row
CREATE (:Project {id: row.id, title: row.title, difficulty: toInteger(row.difficulty), duration: toInteger(row.duration), description: row.description, tech_stack: row.tech_stack});

// Dataset
LOAD CSV WITH HEADERS FROM 'file:///data/datasets.csv' AS row
CREATE (:Dataset {id: row.id, name: row.name, modality: row.modality, size: row.size, language: row.language, source_url: row.source_url, description: row.description});

// Tool
LOAD CSV WITH HEADERS FROM 'file:///data/tools.csv' AS row
CREATE (:Tool {id: row.id, name: row.name, type: row.type, url: row.url, description: row.description});

// === 3. 创建关系 ===

// Career REQUIRES_SKILL
LOAD CSV WITH HEADERS FROM 'file:///data/relations_career_skill.csv' AS row
MATCH (c:Career {id: row.career_id})
MATCH (s:Skill {id: row.skill_id})
CREATE (c)-[:REQUIRES_SKILL {importance: toFloat(row.importance)}]->(s);

// Skill PREREQUISITE
LOAD CSV WITH HEADERS FROM 'file:///data/relations_skill_prereq.csv' AS row
MATCH (s1:Skill {id: row.prerequisite_id})
MATCH (s2:Skill {id: row.dependent_id})
CREATE (s1)-[:PREREQUISITE]->(s2);

// Project PRACTICE_WITH Skill
LOAD CSV WITH HEADERS FROM 'file:///data/relations_project_skill.csv' AS row
MATCH (p:Project {id: row.project_id})
MATCH (s:Skill {id: row.skill_id})
CREATE (s)<-[:PRACTICE_WITH {relevance: toFloat(row.relevance)}]-(p);

// Project USES_DATASET
LOAD CSV WITH HEADERS FROM 'file:///data/relations_project_dataset.csv' AS row
MATCH (p:Project {id: row.project_id})
MATCH (d:Dataset {id: row.dataset_id})
CREATE (p)-[:USES_DATASET]->(d);

// Project USES_TOOL
LOAD CSV WITH HEADERS FROM 'file:///data/relations_project_tool.csv' AS row
MATCH (p:Project {id: row.project_id})
MATCH (t:Tool {id: row.tool_id})
CREATE (p)-[:USES_TOOL]->(t);

// === 4. 验证 ===
// 执行下面的查询验证导入结果：
// MATCH (n) RETURN labels(n) AS label, count(n) AS count;
// 期望：Career:5, Skill:30, Project:15, Dataset:15, Tool:12
