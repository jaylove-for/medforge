"use client";

import { useEffect, useState } from "react";
import BorderGlow from "@/components/ui/BorderGlow";
import { fetchTools } from "@/lib/api";

const TOOL_ICONS: Record<string, string> = {
  MONAI: "🏥", "nnUNet": "🧠", PyTorch: "🔥", HuggingFace: "🤗",
  "Label Studio": "🏷️", "3D Slicer": "🔬", "Cornerstone.js": "🩻",
  Streamlit: "⚡", "Weights & Biases": "📈", DVC: "📦",
  Neo4j: "🕸️", FastAPI: "🚀",
};

export default function ToolsPage() {
  const [tools, setTools] = useState<any[]>([]);

  useEffect(() => { fetchTools().then(setTools); }, []);

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-stone-100 mb-2">🔧 工具库</h1>
        <p className="text-stone-400">{tools.length} 个医疗AI开发必备工具与框架</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {tools.map((t) => (
          <a key={t.id} href={t.url} target="_blank" rel="noopener noreferrer" className="block">
            <BorderGlow borderRadius={16} glowRadius={20} fillOpacity={0.3}>
              <div className="p-5 text-center">
                <div className="text-4xl mb-3">{TOOL_ICONS[t.name] || "🛠️"}</div>
                <h3 className="font-bold text-sm text-stone-200 mb-1">{t.name}</h3>
                <p className="text-[11px] text-stone-500 leading-relaxed">{t.description?.slice(0, 50)}</p>
                <div className="text-[10px] text-emerald-600/60 mt-2 font-medium">{t.type}</div>
              </div>
            </BorderGlow>
          </a>
        ))}
      </div>
    </div>
  );
}
