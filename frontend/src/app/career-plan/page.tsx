"use client";

import { useState } from "react";
import { fetchCareerPlan, fetchGenerateReport } from "@/lib/api";
import OptionWheel from "@/components/ui/OptionWheel";
import SideRays from "@/components/ui/SideRays";
import BorderGlow from "@/components/ui/BorderGlow";

const CAREERS = ["医学影像AI工程师", "医疗NLP工程师", "医学信息系统开发", "医疗AI产品经理", "医疗数据分析师"];
const GRADES = ["大一", "大二", "大三", "大四", "研一", "研二", "研三", "已工作"];
const MAJORS = ["医学信息工程", "临床医学", "生物信息学", "计算机科学", "数据科学", "其他"];

const SKILL_LABELS: Record<string, string> = {
  python: "Python", ml: "机器学习", dl: "深度学习", pytorch: "PyTorch",
  medical_imaging: "医学影像", nlp: "NLP", sql: "SQL",
};

export default function CareerPlanPage() {
  const [major, setMajor] = useState("医学信息工程");
  const [grade, setGrade] = useState("大一");
  const [career, setCareer] = useState(CAREERS[0]);
  const [skills, setSkills] = useState<Record<string, number>>({});
  const [weeklyHours, setWeeklyHours] = useState(15);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [report, setReport] = useState("");
  const [reportLoading, setReportLoading] = useState(false);

  const toggleSkill = (key: string, level: number) => {
    setSkills((prev) => {
      const next = { ...prev };
      next[key] = next[key] === level ? 0 : level;
      if (!next[key]) delete next[key];
      else next[key] = level;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(""); setResult(null);
    try {
      const data = await fetchCareerPlan({ major, grade, target_career: career, skill_levels: skills, weekly_hours: weeklyHours });
      setResult(data);
    } catch (err: any) {
      setError(err.message || "请求失败，请检查后端是否启动");
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 relative">
      {/* WebGL light rays background */}
      <div className="fixed inset-0 -z-10">
        <SideRays
          rayColor1="#fbbf24"
          rayColor2="#f59e0b"
          intensity={2.5}
          speed={1.2}
          spread={2.5}
          falloff={1.5}
          opacity={0.55}
          origin="top-right"
        />
      </div>
      {/* Page Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-stone-100 mb-2 drop-shadow-[0_0_12px_oklch(0.6_0.18_160_/_30%)]">
          AI 职业规划
        </h1>
        <p className="text-stone-400">填写画像，系统基于 Neo4j 知识图谱推理，生成你的专属成长报告。</p>
      </div>

      {/* Form Card */}
      <div className="mb-10">
        <BorderGlow borderRadius={22} glowRadius={28} fillOpacity={0.4}>
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-semibold text-stone-300 mb-2 px-1">专业</label>
            <OptionWheel
              items={MAJORS}
              defaultSelected={0}
              onChange={(_, v) => setMajor(v)}
              fontSize={2} tilt={0}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-stone-300 mb-2 px-1">年级</label>
            <OptionWheel
              items={GRADES}
              defaultSelected={1}
              onChange={(_, v) => setGrade(v)}
              fontSize={2} tilt={0}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-stone-300 mb-2 px-1">目标岗位</label>
            <OptionWheel
              items={CAREERS}
              defaultSelected={0}
              onChange={(_, v) => setCareer(v)}
              fontSize={1.7} tilt={0}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-stone-300 mb-3">当前技能水平</label>
          <div className="flex flex-wrap gap-2">
            {Object.entries(SKILL_LABELS).map(([key, label]) => (
              <div key={key} className="flex items-stretch overflow-hidden rounded-lg border border-emerald-500/15">
                <span className="bg-emerald-500/10 text-emerald-400 text-xs px-3 flex items-center font-medium min-w-[80px] justify-center">{label}</span>
                {[1, 2, 3].map((lv) => (
                  <button key={lv} type="button" onClick={() => toggleSkill(key, lv)}
                    className={`px-3 py-1.5 text-xs font-medium transition-all duration-150 ${
                      skills[key] === lv
                        ? "bg-emerald-600 text-white shadow-[inset_0_0_8px_oklch(0.6_0.18_160_/_30%)]"
                        : "bg-stone-900/60 text-stone-500 hover:bg-stone-800 hover:text-stone-300"
                    }`}
                  >
                    Lv{lv}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-stone-300 mb-2">
            每周学习时间：<span className="text-emerald-400 font-bold">{weeklyHours}</span> 小时
          </label>
          <input type="range" min={5} max={40} step={5} value={weeklyHours}
            onChange={(e) => setWeeklyHours(Number(e.target.value))}
            className="w-full accent-emerald-500 h-2 rounded-full" />
        </div>

        <button type="submit" disabled={loading}
          className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 disabled:cursor-wait text-white py-3.5 rounded-xl font-semibold transition-all duration-300 shadow-[0_0_30px_oklch(0.6_0.18_160_/_20%)] hover:shadow-[0_0_50px_oklch(0.6_0.18_160_/_35%)]">
          {loading ? "正在查询知识图谱..." : "生成我的成长报告"}
        </button>
        {error && <p className="text-red-400 text-sm text-center bg-red-500/10 py-2 rounded-lg">{error}</p>}
        </form>
        </BorderGlow>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Skill Gap */}
          <div className="glass rounded-2xl p-6">
            <h2 className="text-xl font-bold text-stone-100 mb-2">技能差距分析</h2>
            <p className="text-stone-400 text-sm mb-6">目标岗位：<span className="text-emerald-400 font-semibold">{result.target}</span></p>
            <div className="flex items-center gap-4 mb-6 p-4 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
              <div className="relative w-16 h-16 flex items-center justify-center">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="oklch(0.3 0.04 245)" strokeWidth="3" />
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="oklch(0.65 0.19 160)" strokeWidth="3"
                    strokeDasharray={`${100 - result.gap_percentage} ${result.gap_percentage}`} strokeLinecap="round"
                    className="drop-shadow-[0_0_6px_oklch(0.6_0.18_160_/_50%)]" />
                </svg>
                <span className="absolute text-sm font-extrabold text-emerald-400">{100 - result.gap_percentage}%</span>
              </div>
              <div>
                <p className="text-stone-200 font-semibold">技能匹配度</p>
                <p className="text-xs text-stone-500 mt-1">
                  目标 <span className="text-emerald-400 font-medium">{result.target}</span> ·
                  当前技能缺口 <span className="text-amber-400 font-medium">{result.gap_percentage}%</span>
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {result.skill_gaps.slice(0, 8).map((sg: any) => (
                <div key={sg.name} className="flex items-center gap-3">
                  <span className="w-20 text-xs font-medium text-stone-400 text-right shrink-0">{sg.name}</span>
                  <div className="flex-1 h-1.5 bg-stone-800 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-700 ${
                      sg.gap === 0 ? "bg-emerald-500 shadow-[0_0_8px_oklch(0.6_0.18_160_/_40%)]" : "bg-amber-500/70"
                    }`} style={{ width: `${Math.max(5, (sg.current / Math.max(sg.level, 1)) * 100)}%` }} />
                  </div>
                  <span className="text-[11px] text-stone-500 w-14 text-right">
                    {sg.current}/{sg.level}
                    {sg.gap > 0 && <span className="text-amber-400/80 ml-1">-{sg.gap}</span>}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Projects */}
          <div className="glass rounded-2xl p-6">
            <h2 className="text-xl font-bold text-stone-100 mb-4">推荐项目</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.recommended_projects.map((p: any) => (
                <div key={p.title} className="bg-stone-950/60 border border-emerald-500/10 rounded-xl p-4 hover:border-emerald-500/30 hover:shadow-[0_0_20px_oklch(0.6_0.18_160_/_8%)] transition-all duration-300">
                  <h3 className="font-bold text-stone-200 text-sm mb-2">{p.title}</h3>
                  <div className="flex gap-2 mb-3 flex-wrap">
                    <span className="text-[11px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-md font-medium">难度 {p.difficulty}/5</span>
                    <span className="text-[11px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-md font-medium">{p.duration} 天</span>
                  </div>
                  <p className="text-xs text-stone-500 mb-2">技术栈：{p.tech_stack}</p>
                  {p.datasets.length > 0 && <p className="text-xs text-stone-500 mb-2">数据集：{p.datasets.join(", ")}</p>}
                  <p className="text-xs text-emerald-500/80 font-medium">💡 {p.why}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Generate AI Report Button */}
          <div className="glass rounded-2xl p-6 text-center">
            {!report ? (
              <button
                onClick={async () => {
                  setReportLoading(true);
                  try {
                    const res = await fetchGenerateReport({
                      target: result.target,
                      gap_percentage: result.gap_percentage,
                      skill_gaps: result.skill_gaps,
                      recommended_projects: result.recommended_projects,
                      major, grade,
                    });
                    setReport(res.report || "报告生成失败");
                  } catch { setReport("报告生成失败，请重试"); }
                  finally { setReportLoading(false); }
                }}
                disabled={reportLoading}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-[0_0_20px_oklch(0.6_0.18_160_/_20%)] hover:shadow-[0_0_40px_oklch(0.6_0.18_160_/_35%)]"
              >
                {reportLoading ? "⏳ AI 正在生成报告..." : "🤖 生成 AI 成长报告"}
              </button>
            ) : (
              <div className="text-left">
                <h3 className="text-lg font-bold text-stone-100 mb-3">📋 AI 成长报告</h3>
                <div className="prose prose-invert prose-sm max-w-none text-stone-300 leading-relaxed whitespace-pre-line">
                  {report}
                </div>
                <button onClick={() => setReport("")}
                  className="mt-4 text-xs text-stone-500 hover:text-stone-300 transition-colors">
                  重新生成
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
