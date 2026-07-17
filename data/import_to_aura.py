"""MedForge 种子数据导入 Neo4j AuraDB"""
import csv
import os
from dotenv import load_dotenv
from neo4j import GraphDatabase

load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

URI = os.getenv("NEO4J_URI")
USERNAME = os.getenv("NEO4J_USERNAME", "neo4j")
PASSWORD = os.getenv("NEO4J_PASSWORD")

DATA_DIR = os.path.dirname(__file__)

def read_csv(filename):
    path = os.path.join(DATA_DIR, filename)
    with open(path, 'r', encoding='utf-8') as f:
        return list(csv.DictReader(f))

def run(tx, query, **params):
    return tx.run(query, **params)

def import_all():
    driver = GraphDatabase.driver(URI, auth=(USERNAME, PASSWORD))
    print(f"Connecting to {URI}...")

    db = os.getenv("NEO4J_DATABASE", "neo4j")
    with driver.session(database=db) as session:
        # 1. Constraints
        print("Creating constraints...")
        for label in ['Career', 'Skill', 'Project', 'Dataset', 'Tool']:
            session.run(f"CREATE CONSTRAINT IF NOT EXISTS FOR (n:{label}) REQUIRE n.id IS UNIQUE")

        # 2. Import Careers
        careers = read_csv('careers.csv')
        for r in careers:
            session.run(
                "CREATE (:Career {id: $id, name: $name, description: $desc, difficulty: toInteger($diff), category: $cat})",
                id=r['id'], name=r['name'], desc=r['description'], diff=r['difficulty'], cat=r['category']
            )
        print(f"  Careers: {len(careers)}")

        # 3. Import Skills
        skills = read_csv('skills.csv')
        for r in skills:
            session.run(
                "CREATE (:Skill {id: $id, name: $name, category: $cat, level: toInteger($lv), description: $desc})",
                id=r['id'], name=r['name'], cat=r['category'], lv=r['level'], desc=r['description']
            )
        print(f"  Skills: {len(skills)}")

        # 4. Import Projects
        projects = read_csv('projects.csv')
        for r in projects:
            session.run(
                "CREATE (:Project {id: $id, title: $t, difficulty: toInteger($d), duration: toInteger($dur), description: $desc, tech_stack: $ts})",
                id=r['id'], t=r['title'], d=r['difficulty'], dur=r['duration'], desc=r['description'], ts=r['tech_stack']
            )
        print(f"  Projects: {len(projects)}")

        # 5. Import Datasets
        datasets = read_csv('datasets.csv')
        for r in datasets:
            session.run(
                "CREATE (:Dataset {id: $id, name: $n, modality: $m, size: $s, language: $l, source_url: $u, description: $d})",
                id=r['id'], n=r['name'], m=r['modality'], s=r['size'], l=r['language'], u=r['source_url'], d=r['description']
            )
        print(f"  Datasets: {len(datasets)}")

        # 6. Import Tools
        tools = read_csv('tools.csv')
        for r in tools:
            session.run(
                "CREATE (:Tool {id: $id, name: $n, type: $t, url: $u, description: $d})",
                id=r['id'], n=r['name'], t=r['type'], u=r['url'], d=r['description']
            )
        print(f"  Tools: {len(tools)}")

        # 7. Relations: Career REQUIRES_SKILL
        rels = read_csv('relations_career_skill.csv')
        for r in rels:
            session.run(
                "MATCH (c:Career {id: $c}) MATCH (s:Skill {id: $s}) CREATE (c)-[:REQUIRES_SKILL {importance: toFloat($i)}]->(s)",
                c=r['career_id'], s=r['skill_id'], i=r['importance']
            )
        print(f"  Career→Skill: {len(rels)}")

        # 8. Relations: Skill PREREQUISITE
        rels = read_csv('relations_skill_prereq.csv')
        for r in rels:
            session.run(
                "MATCH (s1:Skill {id: $p}) MATCH (s2:Skill {id: $d}) CREATE (s1)-[:PREREQUISITE]->(s2)",
                p=r['prerequisite_id'], d=r['dependent_id']
            )
        print(f"  Prerequisites: {len(rels)}")

        # 9. Relations: Project PRACTICE_WITH Skill
        rels = read_csv('relations_project_skill.csv')
        for r in rels:
            session.run(
                "MATCH (p:Project {id: $p}) MATCH (s:Skill {id: $s}) CREATE (p)-[:PRACTICE_WITH {relevance: toFloat($r)}]->(s)",
                p=r['project_id'], s=r['skill_id'], r=r['relevance']
            )
        print(f"  Project→Skill: {len(rels)}")

        # 10. Relations: Project USES_DATASET
        rels = read_csv('relations_project_dataset.csv')
        for r in rels:
            session.run(
                "MATCH (p:Project {id: $p}) MATCH (d:Dataset {id: $d}) CREATE (p)-[:USES_DATASET]->(d)",
                p=r['project_id'], d=r['dataset_id']
            )
        print(f"  Project→Dataset: {len(rels)}")

        # 11. Relations: Project USES_TOOL
        rels = read_csv('relations_project_tool.csv')
        for r in rels:
            session.run(
                "MATCH (p:Project {id: $p}) MATCH (t:Tool {id: $t}) CREATE (p)-[:USES_TOOL]->(t)",
                p=r['project_id'], t=r['tool_id']
            )
        print(f"  Project→Tool: {len(rels)}")

        # 12. Summary
        result = session.run("MATCH (n) RETURN labels(n)[0] AS label, count(n) AS count ORDER BY label")
        print("\n=== 导入完成 ===")
        for record in result:
            print(f"  {record['label']}: {record['count']}")

    driver.close()

if __name__ == "__main__":
    import_all()
