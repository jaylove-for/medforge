import SpecularButton from "@/components/ui/SpecularButton";
import DotField from "@/components/ui/DotField";
import BorderGlow from "@/components/ui/BorderGlow";
import BlurText from "@/components/ui/BlurText";
import StatDock from "@/components/ui/StatDock";

export default function Home() {
  return (
    <div className="relative">
      {/* Dot field background — covers full viewport, behind everything */}
      <div className="fixed inset-0 z-0">
        <DotField
          dotRadius={1.5}
          dotSpacing={18}
          gradientFrom="rgba(52, 211, 153, 0.55)"
          gradientTo="rgba(16, 185, 129, 0.35)"
          cursorRadius={450}
          bulgeStrength={60}
        />
      </div>
      {/* Hero with radial glow */}
      <section className="relative z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,oklch(0.6_0.18_160_/_12%),transparent_70%)]" />
        <div className="relative max-w-6xl mx-auto px-6 pt-28 pb-20 text-center">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-400/80 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-4 py-1.5 mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Powered by Neo4j Knowledge Graph
          </div>
          <BlurText
            text="你的 医疗AI 成长引擎"
            className="text-5xl md:text-6xl font-extrabold tracking-tight mb-5 leading-tight text-stone-100 justify-center"
            animateBy="words"
            delay={200}
            stepDuration={0.4}
          />
          <p className="text-lg text-stone-400 max-w-xl mx-auto mb-10 leading-relaxed">
            从职业目标出发，知识图谱推理 + AI 解释，生成专属学习路线。
            不只告诉你学什么，更告诉你为什么。
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <SpecularButton href="/career-plan" variant="primary">
              <span>开始AI职业规划</span>
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </SpecularButton>
            <SpecularButton href="/datasets" variant="glass">
              <span>浏览数据集</span>
            </SpecularButton>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="max-w-5xl mx-auto px-6 pb-12 grid grid-cols-1 md:grid-cols-3 gap-5 relative z-10">
        <BorderGlow borderRadius={20} glowRadius={25} fillOpacity={0.35}>
          <div className="p-5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-xl mb-5">🎯</div>
            <h3 className="font-bold text-lg text-stone-200 mb-2">AI 职业规划</h3>
            <p className="text-sm text-stone-400 leading-relaxed">Neo4j 知识图谱多跳推理，找出技能差距并推荐最优学习路径。</p>
          </div>
        </BorderGlow>
        <BorderGlow borderRadius={20} glowRadius={25} fillOpacity={0.35}>
          <div className="p-5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-xl mb-5">🗺️</div>
            <h3 className="font-bold text-lg text-stone-200 mb-2">学习路线图</h3>
            <p className="text-sm text-stone-400 leading-relaxed">React Flow 交互节点图，30+ 技能节点可视化成长路径。</p>
          </div>
        </BorderGlow>
        <BorderGlow borderRadius={20} glowRadius={25} fillOpacity={0.35}>
          <div className="p-5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-xl mb-5">📊</div>
            <h3 className="font-bold text-lg text-stone-200 mb-2">项目 + 数据集</h3>
            <p className="text-sm text-stone-400 leading-relaxed">15+ 医疗AI项目，15+ 公开数据集，推荐引擎精准匹配。</p>
          </div>
        </BorderGlow>
      </section>

      {/* Stats Dock */}
      <section className="max-w-4xl mx-auto px-6 pb-12 relative z-10">
        <StatDock
          items={[
            { icon: "💼", label: "职业方向", value: "5" },
            { icon: "🧩", label: "技能节点", value: "30+" },
            { icon: "🚀", label: "实战项目", value: "15+" },
            { icon: "🔗", label: "图谱关系", value: "194" },
          ]}
        />
      </section>
    </div>
  );
}
