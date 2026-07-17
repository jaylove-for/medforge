"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import BorderGlow from "@/components/ui/BorderGlow";
import { fetchProjectDetail } from "@/lib/api";

const DIFF_COLORS = ["", "bg-emerald-500/10 text-emerald-400", "bg-emerald-500/10 text-emerald-400", "bg-amber-500/10 text-amber-400", "bg-red-500/10 text-red-400", "bg-red-500/10 text-red-400"];

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [project, setProject] = useState<any>(null);

  useEffect(() => {
    if (id) fetchProjectDetail(id).then(setProject).catch(() => setProject(null));
  }, [id]);

  if (!project) return <div className="flex items-center justify-center h-64 text-stone-500">加载中...</div>;

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <button onClick={() => router.back()} className="text-xs text-stone-500 hover:text-stone-300 mb-6 transition-colors">← 返回项目库</button>

      <BorderGlow borderRadius={22} glowRadius={30} fillOpacity={0.35}>
        <div className="p-8">
          <div className="flex items-start justify-between mb-4">
            <h1 className="text-2xl font-extrabold text-stone-100">{project.title}</h1>
            <span className={`text-xs px-3 py-1 rounded-lg font-bold ${DIFF_COLORS[project.difficulty] || DIFF_COLORS[1]}`}>
              难度 {project.difficulty}/5
            </span>
          </div>

          <div className="flex gap-3 mb-6 text-xs text-stone-400">
            <span className="bg-stone-800/60 px-3 py-1 rounded-lg">⏱ {project.duration} 天</span>
            <span className="bg-stone-800/60 px-3 py-1 rounded-lg">🛠 {project.tech_stack}</span>
          </div>

          {(project.brief || project.description) && (
            <div className="prose prose-invert prose-sm max-w-none mb-8 text-stone-300 [&_h2]:text-emerald-400 [&_h2]:text-base [&_h2]:font-bold [&_h2]:mt-6 [&_h3]:text-stone-200 [&_h3]:text-sm [&_ul]:text-stone-400 [&_li]:text-xs [&_code]:text-emerald-400 [&_strong]:text-stone-200">
              <ReactMarkdown>{project.brief || project.description}</ReactMarkdown>
            </div>
          )}

          {project.skills?.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-bold text-stone-200 mb-3">所需技能</h3>
              <div className="flex flex-wrap gap-2">
                {project.skills.map((s: any) => (
                  <span key={s.id} className="text-xs bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-lg border border-emerald-500/20">
                    {s.name} <span className="opacity-50">Lv.{s.level}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {project.datasets?.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-stone-200 mb-3">关联数据集</h3>
              <div className="flex flex-wrap gap-2">
                {project.datasets.map((d: any) => (
                  <a key={d.id} href={d.source_url} target="_blank" rel="noopener noreferrer"
                    className="text-xs bg-stone-800/60 text-stone-300 px-3 py-1.5 rounded-lg border border-stone-700 hover:border-emerald-500/30 transition-colors">
                    {d.name}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </BorderGlow>
    </div>
  );
}
