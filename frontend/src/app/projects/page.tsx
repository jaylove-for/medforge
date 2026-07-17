"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import BorderGlow from "@/components/ui/BorderGlow";
import { fetchProjects } from "@/lib/api";

const DIFF_LABELS = ["", "入门", "基础", "进阶", "高阶", "专家"];

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [filter, setFilter] = useState(0);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchProjects({ difficulty: filter || undefined, search: search || undefined }).then(setProjects);
  }, [filter, search]);

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-stone-100 mb-2">🚀 项目库</h1>
        <p className="text-stone-400">{projects.length} 个医疗AI实战项目，从入门到专家级</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-8">
        <input
          type="text" placeholder="搜索项目..."
          value={search} onChange={(e) => setSearch(e.target.value)}
          className="bg-stone-900/80 border border-emerald-500/20 rounded-xl px-4 py-2 text-sm text-stone-200 focus:border-emerald-500/50 outline-none w-48"
        />
        {[0, 1, 2, 3, 4, 5].map((d) => (
          <button key={d} onClick={() => setFilter(d)}
            className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-all ${
              filter === d ? "bg-emerald-600 text-white" : "bg-stone-900/60 text-stone-400 hover:text-stone-200 border border-emerald-500/10"
            }`}
          >
            {d === 0 ? "全部" : `${DIFF_LABELS[d]} Lv.${d}`}
          </button>
        ))}
      </div>

      {/* Project Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((p) => (
          <Link key={p.id} href={`/projects/${p.id}`}>
            <BorderGlow borderRadius={16} glowRadius={20} fillOpacity={0.3}>
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-bold text-sm text-stone-200 leading-snug flex-1">{p.title}</h3>
                  <span className={`text-[11px] px-2 py-0.5 rounded-md font-medium shrink-0 ml-2 ${
                    p.difficulty <= 2 ? "bg-emerald-500/10 text-emerald-400" :
                    p.difficulty === 3 ? "bg-amber-500/10 text-amber-400" : "bg-red-500/10 text-red-400"
                  }`}>Lv.{p.difficulty}</span>
                </div>
                <p className="text-xs text-stone-500 leading-relaxed mb-3 line-clamp-2">{p.description}</p>
                <div className="flex items-center gap-2 text-[10px] text-stone-500">
                  <span className="bg-stone-800/60 px-2 py-0.5 rounded">{p.duration} 天</span>
                  {p.skills?.slice(0, 3).map((s: string) => (
                    <span key={s} className="text-emerald-500/70">{s}</span>
                  ))}
                </div>
                {p.datasets?.length > 0 && (
                  <div className="mt-2 text-[10px] text-stone-600">
                    数据集：{p.datasets.slice(0, 2).join("、")}
                  </div>
                )}
              </div>
            </BorderGlow>
          </Link>
        ))}
      </div>
    </div>
  );
}
