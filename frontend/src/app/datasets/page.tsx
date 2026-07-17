"use client";

import { useEffect, useState } from "react";
import { fetchDatasets } from "@/lib/api";

export default function DatasetsPage() {
  const [datasets, setDatasets] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [modality, setModality] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true); setError("");
    fetchDatasets().then(setDatasets).catch((e) => setError(e.message || "加载失败")).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = datasets.filter((d) => {
    if (search && !d.name.includes(search) && !(d.description || "").includes(search)) return false;
    if (modality && d.modality !== modality) return false;
    return true;
  });

  const modalities = [...new Set(datasets.map((d) => d.modality))];

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-stone-100 mb-2">数据集库</h1>
        <p className="text-stone-400">{datasets.length} 个医疗 AI 公开数据集 · 可搜索筛选</p>
      </div>

      {/* Search + Filter */}
      <div className="glass rounded-2xl p-4 flex gap-3 mb-8">
        <div className="flex-1 relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500 text-sm">🔍</span>
          <input type="text" placeholder="搜索数据集名称或描述..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-stone-950/60 border border-emerald-500/15 rounded-xl pl-9 pr-4 py-2.5 text-sm text-stone-200 placeholder:text-stone-600 focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 outline-none transition-all" />
        </div>
        <select value={modality} onChange={(e) => setModality(e.target.value)}
          className="bg-stone-950/60 border border-emerald-500/15 rounded-xl px-4 py-2.5 text-sm text-stone-200 focus:border-emerald-500/40 outline-none transition-all">
          <option value="">全部类型</option>
          {modalities.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      {error && (
        <div className="text-center py-12 glass rounded-2xl">
          <p className="text-red-400 text-sm mb-3">{error}</p>
          <button onClick={load} className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg transition-colors">重新加载</button>
        </div>
      )}
      {loading && <div className="text-center py-20 text-stone-400 animate-pulse">加载数据集...</div>}
      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((d) => (
            <div key={d.id}
              className="glass-card rounded-xl p-5 group cursor-default">
              <h3 className="font-bold text-stone-200 text-sm mb-2 group-hover:text-emerald-400 transition-colors">{d.name}</h3>
              <div className="flex gap-2 mb-3">
                <span className="text-[11px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-md font-medium">{d.modality}</span>
                <span className="text-[11px] bg-stone-500/10 text-stone-400 px-2 py-0.5 rounded-md">{d.language}</span>
                {d.size && <span className="text-[11px] bg-stone-500/10 text-stone-500 px-2 py-0.5 rounded-md truncate max-w-[100px]">{d.size}</span>}
              </div>
              <p className="text-xs text-stone-500 leading-relaxed">{d.description?.slice(0, 100)}...</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
