"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

// Animated counter
function Counter({ end, label, suffix = "" }: { end: number; label: string; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      let start = 0; const dur = 1500; const step = 16;
      const timer = setInterval(() => { start += step; setCount(Math.min(end, Math.floor(end * (start / dur)))); if (start >= dur) clearInterval(timer); }, step);
      obs.unobserve(el);
    }, { threshold: 0.5 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [end]);
  return (
    <div ref={ref} className="text-center">
      <div className="text-3xl md:text-4xl font-mono font-bold text-emerald-400 tabular-nums">{count}{suffix}</div>
      <div className="text-xs text-stone-500 mt-1">{label}</div>
    </div>
  );
}

// Scan line divider
function ScanDivider() {
  return (
    <div className="flex items-center gap-3 my-20">
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
      <div className="w-2 h-2 rounded-full bg-emerald-500/50 animate-pulse" />
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
    </div>
  );
}

export default function ShowcasePage() {
  return (
    <div className="min-h-screen bg-[#080d14] text-stone-200 overflow-hidden">
      {/* Hex grid background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='52' viewBox='0 0 60 52' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0L60 15v22l-30 15L0 37V15z' fill='none' stroke='%2334d399' stroke-width='0.5'/%3E%3C/svg%3E")`, backgroundSize: "60px 52px" }} />

      <div className="relative">
        {/* === HERO === */}
        <section className="max-w-6xl mx-auto px-6 pt-28 pb-20 text-center relative">
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none" />
          <div className="inline-flex items-center gap-2 text-[11px] font-medium text-emerald-400/70 bg-emerald-500/5 border border-emerald-500/15 rounded-full px-4 py-1.5 mb-8 tracking-wider uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Medical AI Developer Platform
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-[1.1]">
            <span className="text-stone-100">Med</span>
            <span className="text-emerald-400">Forge</span>
          </h1>
          <p className="text-lg md:text-xl text-stone-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            面向医疗AI开发者的智能成长引擎。从职业目标出发，知识图谱推理 + AI 解释，生成专属学习路线。
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/career-plan" className="bg-emerald-600 hover:bg-emerald-500 text-white px-7 py-3.5 rounded-xl font-semibold transition-all duration-300 shadow-[0_0_40px_rgba(52,211,153,0.2)] hover:shadow-[0_0_60px_rgba(52,211,153,0.35)]">
              开始AI职业规划 →
            </Link>
            <a href="https://github.com/jaylove-for/medforge" target="_blank" rel="noopener noreferrer"
              className="border border-stone-700 hover:border-emerald-500/40 text-stone-300 hover:text-emerald-300 px-7 py-3.5 rounded-xl font-semibold transition-all duration-300">
              GitHub →
            </a>
          </div>
        </section>

        {/* === DATA BAR === */}
        <section className="max-w-4xl mx-auto px-6 pb-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          <Counter end={5} label="职业方向" />
          <Counter end={30} label="技能节点" suffix="+" />
          <Counter end={15} label="实战项目" suffix="+" />
          <Counter end={194} label="知识图谱关系" />
        </section>

        <ScanDivider />

        {/* === PROBLEM → SOLUTION === */}
        <section className="max-w-5xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="border border-red-500/10 bg-red-500/[0.02] rounded-2xl p-8">
              <div className="text-red-400 text-xs uppercase tracking-widest mb-4 font-semibold">Before</div>
              <h3 className="text-xl font-bold text-stone-100 mb-3">医学生学AI的三大困境</h3>
              <ul className="space-y-3 text-sm text-stone-400">
                <li className="flex gap-2"><span className="text-red-400 shrink-0">✕</span> 不知道学什么——课程杂，路径不清</li>
                <li className="flex gap-2"><span className="text-red-400 shrink-0">✕</span> 不知道怎么学——资料散乱，无人指引</li>
                <li className="flex gap-2"><span className="text-red-400 shrink-0">✕</span> 不知道学了能做什么——缺少实战项目</li>
              </ul>
            </div>
            <div className="border border-emerald-500/15 bg-emerald-500/[0.02] rounded-2xl p-8">
              <div className="text-emerald-400 text-xs uppercase tracking-widest mb-4 font-semibold">After MedForge</div>
              <h3 className="text-xl font-bold text-stone-100 mb-3">一条清晰的AI成长路径</h3>
              <ul className="space-y-3 text-sm text-stone-400">
                <li className="flex gap-2"><span className="text-emerald-400 shrink-0">✓</span> 选职业 → 系统告诉你需要哪些技能</li>
                <li className="flex gap-2"><span className="text-emerald-400 shrink-0">✓</span> 看路线 → React Flow 可视化学习路径</li>
                <li className="flex gap-2"><span className="text-emerald-400 shrink-0">✓</span> 做项目 → 匹配难度和方向的实战推荐</li>
                <li className="flex gap-2"><span className="text-emerald-400 shrink-0">✓</span> AI报告 → LLM 生成个性化成长规划</li>
              </ul>
            </div>
          </div>
        </section>

        <ScanDivider />

        {/* === ARCHITECTURE === */}
        <section className="max-w-4xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-center text-stone-100 mb-10">系统架构</h2>
          <div className="border border-stone-800 rounded-2xl p-8 bg-stone-900/30 font-mono text-xs md:text-sm leading-loose text-stone-400">
            <div className="text-center mb-4">
              <span className="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-lg border border-emerald-500/20">Next.js 15 · React · TypeScript · Tailwind</span>
            </div>
            <div className="text-center text-emerald-500/50 my-2">│ HTTP REST │</div>
            <div className="text-center mb-4">
              <span className="bg-amber-500/10 text-amber-400 px-3 py-1 rounded-lg border border-amber-500/20">FastAPI · Python</span>
            </div>
            <div className="flex justify-center gap-12 mt-4">
              <div className="text-center">
                <div className="bg-blue-500/10 text-blue-400 px-3 py-1 rounded-lg border border-blue-500/20 mb-2">Neo4j</div>
                <div className="text-[10px] text-stone-600">知识图谱 · 只读推理</div>
                <div className="text-[10px] text-stone-600 mt-1">5 节点类型 · 6 关系类型</div>
              </div>
              <div className="text-center">
                <div className="bg-purple-500/10 text-purple-400 px-3 py-1 rounded-lg border border-purple-500/20 mb-2">LLM API</div>
                <div className="text-[10px] text-stone-600">智谱 GLM-4-Flash</div>
                <div className="text-[10px] text-stone-600 mt-1">自然语言报告生成</div>
              </div>
            </div>
          </div>
        </section>

        <ScanDivider />

        {/* === KNOWLEDGE GRAPH === */}
        <section className="max-w-4xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-center text-stone-100 mb-10">知识图谱数据模型</h2>
          <div className="border border-stone-800 rounded-2xl p-8 bg-stone-900/30 overflow-x-auto">
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs md:text-sm font-mono min-w-[600px]">
              <span className="bg-emerald-500/10 text-emerald-400 px-3 py-2 rounded-lg border border-emerald-500/20">Career</span>
              <span className="text-stone-600">─REQUIRES→</span>
              <span className="bg-blue-500/10 text-blue-400 px-3 py-2 rounded-lg border border-blue-500/20">Skill</span>
              <span className="text-stone-600">─PREREQUISITE→</span>
              <span className="bg-blue-500/10 text-blue-400 px-3 py-2 rounded-lg border border-blue-500/20">Skill</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs md:text-sm font-mono mt-4 min-w-[600px]">
              <span className="bg-blue-500/10 text-blue-400 px-3 py-2 rounded-lg border border-blue-500/20">Skill</span>
              <span className="text-stone-600">←PRACTICE_WITH─</span>
              <span className="bg-amber-500/10 text-amber-400 px-3 py-2 rounded-lg border border-amber-500/20">Project</span>
              <span className="text-stone-600">─USES→</span>
              <span className="bg-purple-500/10 text-purple-400 px-3 py-2 rounded-lg border border-purple-500/20">Dataset</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs md:text-sm font-mono mt-4 min-w-[600px]">
              <span className="bg-amber-500/10 text-amber-400 px-3 py-2 rounded-lg border border-amber-500/20">Project</span>
              <span className="text-stone-600">─USES_TOOL→</span>
              <span className="bg-pink-500/10 text-pink-400 px-3 py-2 rounded-lg border border-pink-500/20">Tool</span>
            </div>
          </div>
        </section>

        <ScanDivider />

        {/* === TECH STACK === */}
        <section className="max-w-4xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-center text-stone-100 mb-10">技术栈</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { name: "Next.js 15", cat: "前端框架" },
              { name: "React 19", cat: "UI 库" },
              { name: "TypeScript", cat: "类型安全" },
              { name: "Tailwind CSS", cat: "样式" },
              { name: "React Flow", cat: "路线图" },
              { name: "FastAPI", cat: "后端框架" },
              { name: "Neo4j", cat: "图数据库" },
              { name: "智谱 GLM-4", cat: "AI 模型" },
            ].map((t) => (
              <div key={t.name} className="border border-stone-800 rounded-xl p-4 bg-stone-900/20 hover:border-emerald-500/20 transition-all duration-300">
                <div className="font-bold text-sm text-stone-200">{t.name}</div>
                <div className="text-[10px] text-stone-500 mt-1">{t.cat}</div>
              </div>
            ))}
          </div>
        </section>

        <ScanDivider />

        {/* === CTA === */}
        <section className="max-w-2xl mx-auto px-6 pb-24 text-center">
          <h2 className="text-3xl font-bold text-stone-100 mb-4">开始你的医疗AI之旅</h2>
          <p className="text-stone-400 mb-8">输入专业和职业目标，AI 为你规划专属成长路线。</p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/career-plan" className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 shadow-[0_0_40px_rgba(52,211,153,0.2)]">
              开始AI职业规划 →
            </Link>
            <a href="https://github.com/jaylove-for/medforge" target="_blank" rel="noopener noreferrer"
              className="border border-stone-700 hover:border-emerald-500/40 text-stone-300 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300">
              GitHub →
            </a>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-stone-800 py-8 text-center text-xs text-stone-600">
          <p>🌿 MedForge · 医疗AI成长引擎 · 成都中医药大学 医学信息工程</p>
          <p className="mt-1">Built with Neo4j · FastAPI · Next.js · 智谱 GLM-4-Flash</p>
        </footer>
      </div>
    </div>
  );
}
