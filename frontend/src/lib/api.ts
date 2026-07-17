// MedForge API 客户端
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function fetchCareerPlan(data: {
  major: string;
  grade: string;
  target_career: string;
  skill_levels: Record<string, number>;
  weekly_hours: number;
}) {
  const res = await fetch(`${API}/api/career-plan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function fetchRoadmap(careerId: string) {
  const res = await fetch(`${API}/api/roadmap/${careerId}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function fetchDatasets(params?: { modality?: string; search?: string }) {
  const url = new URL(`${API}/api/datasets`);
  if (params?.modality) url.searchParams.set("modality", params.modality);
  if (params?.search) url.searchParams.set("search", params.search);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function fetchTools() {
  const res = await fetch(`${API}/api/tools`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function fetchCareers() {
  const res = await fetch(`${API}/api/careers`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function fetchProjects(params?: { difficulty?: number; search?: string }) {
  const url = new URL(`${API}/api/projects`);
  if (params?.difficulty) url.searchParams.set("difficulty", String(params.difficulty));
  if (params?.search) url.searchParams.set("search", params.search);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function fetchProjectDetail(id: string) {
  const res = await fetch(`${API}/api/projects/${id}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function fetchGenerateReport(data: Record<string, any>) {
  const res = await fetch(`${API}/api/generate-report`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}
