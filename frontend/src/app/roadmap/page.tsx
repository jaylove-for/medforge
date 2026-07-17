"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ReactFlow, Background, Controls, MiniMap, useNodesState, useEdgesState,
  Handle, Position, type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { fetchRoadmap } from "@/lib/api";
import LineSidebar from "@/components/ui/LineSidebar";

const CAREER_IDS = [
  { id: "career_img_ai", name: "医学影像AI工程师" },
  { id: "career_nlp_ai", name: "医疗NLP工程师" },
  { id: "career_his_dev", name: "医学信息系统开发" },
  { id: "career_ai_pm", name: "医疗AI产品经理" },
  { id: "career_data_analyst", name: "医疗数据分析师" },
];

// Custom Skill Node
function SkillNode({ data }: NodeProps) {
  const lvl = data.level || 1;
  const lvGradient = [
    "from-emerald-900/60 to-emerald-800/40 border-emerald-500/30",
    "from-emerald-800/60 to-emerald-700/40 border-emerald-400/30",
    "from-teal-800/60 to-emerald-700/40 border-teal-400/30",
    "from-cyan-800/60 to-teal-700/40 border-cyan-400/30",
    "from-amber-900/50 to-amber-700/30 border-amber-400/30",
  ][Math.min(lvl - 1, 4)];
  const statusGlow = data.status === "completed" ? "shadow-[0_0_16px_oklch(0.6_0.18_160_/_30%)]" : "";

  return (
    <div className={`px-4 py-3 rounded-2xl border bg-gradient-to-b ${lvGradient} ${statusGlow}
      backdrop-blur-md min-w-[150px] transition-all duration-300 hover:scale-110 hover:shadow-[0_0_24px_oklch(0.6_0.18_160_/_25%)] cursor-pointer`}>
      <Handle type="target" position={Position.Top} className="!bg-emerald-400 !w-2.5 !h-2.5 !border-2 !border-stone-900" />
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-[10px] font-mono text-emerald-400/60 bg-emerald-500/10 px-1.5 py-0.5 rounded">
          Lv.{lvl}
        </span>
        {data.importance > 0.9 && <span className="text-[9px] text-amber-400/70">★核心</span>}
      </div>
      <div className="font-bold text-sm text-stone-100 mb-1">{data.label}</div>
      {data.projects && data.projects.length > 0 && (
        <div className="text-[10px] text-emerald-400/50 mt-1.5 pt-1.5 border-t border-emerald-500/10 leading-relaxed">
          {data.projects.slice(0, 2).map((p: string, i: number) => (
            <span key={i} className="block truncate">📌 {p}</span>
          ))}
        </div>
      )}
      <Handle type="source" position={Position.Bottom} className="!bg-emerald-400 !w-2.5 !h-2.5 !border-2 !border-stone-900" />
    </div>
  );
}

const nodeTypes = { skillNode: SkillNode };

export default function RoadmapPage() {
  const [careerId, setCareerId] = useState<string | null>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadRoadmap = useCallback(async (id: string) => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchRoadmap(id);
      // Add status to nodes, alternate positions
      const enriched = (data.nodes || []).map((n: any, i: number) => ({
        ...n,
        position: {
          x: (i % 2 === 0 ? 50 : 400) + Math.random() * 100,
          y: i * 90 + 10,
        },
        data: { ...n.data, status: "available" },
      }));
      setNodes(enriched);
      setEdges((data.edges || []).map((e: any, i: number) => ({
        ...e,
        animated: true,
        style: { stroke: "#34d399", strokeWidth: 2.5, opacity: 0.6 },
      })));
    } catch (err: any) {
      setError(err.message || "加载失败");
    } finally {
      setLoading(false);
    }
  }, [setNodes, setEdges]);

  useEffect(() => {
    if (careerId) loadRoadmap(careerId);
  }, [careerId, loadRoadmap]);

  return (
    <div className="flex h-[calc(100vh-56px)]">
      {/* Left Sidebar — Career Selector */}
      <aside className="w-64 shrink-0 border-r border-emerald-500/10 glass py-8 px-4 flex flex-col">
        <div className="mb-6 px-1">
          <h2 className="text-xs uppercase tracking-widest text-stone-500 font-semibold mb-1">目标职业</h2>
          <p className="text-[11px] text-stone-600">选择一个查看学习路线</p>
        </div>
        <LineSidebar
          items={CAREER_IDS.map(c => c.name)}
          accentColor="#34d399"
          textColor="#78716c"
          markerColor="#44403c"
          onItemClick={(i) => setCareerId(CAREER_IDS[i].id)}
          defaultActive={0}
          fontSize={0.95}
        />
      </aside>

      {/* Right — React Flow Canvas */}
      <main className="flex-1 relative">
        {loading && (
          <div className="flex items-center justify-center h-full text-stone-400">
            <span className="animate-pulse">加载知识图谱数据...</span>
          </div>
        )}
        {error && (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            <p className="text-red-400 text-sm">{error}</p>
            <button onClick={() => careerId && loadRoadmap(careerId)}
              className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg transition-colors">
              重试
            </button>
          </div>
        )}
        {!loading && !error && (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={nodeTypes}
            fitView
            attributionPosition="bottom-right"
          >
            <Background color="oklch(0.35 0.04 245)" gap={24} />
            <Controls className="!bg-stone-900 !border-emerald-500/20 !rounded-xl [&>button]:!bg-stone-800 [&>button]:!text-stone-300 [&>button]:!border-emerald-500/10" />
            <MiniMap
              className="!bg-stone-900/90 !border-emerald-500/20 !rounded-xl"
              maskColor="oklch(0.13 0.015 245 / 80%)"
              nodeColor={() => "oklch(0.55 0.16 160)"}
            />
          </ReactFlow>
        )}
      </main>
    </div>
  );
}
