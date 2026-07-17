import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MedForge — 医疗AI成长引擎",
  description: "基于知识图谱和AI推荐的医疗AI学习导航平台。从职业目标出发，生成你的专属学习路线。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className={`${geistSans.variable} ${geistMono.variable} antialiased dark`}>
      <body className="min-h-screen flex flex-col">
        {/* Glass Navbar */}
        <nav className="sticky top-0 z-50 glass border-b border-emerald-500/10">
          <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 group">
              <span className="text-lg font-bold bg-gradient-to-r from-emerald-300 to-emerald-500 bg-clip-text text-transparent group-hover:from-emerald-200 group-hover:to-emerald-400 transition-all duration-300">
                MedForge
              </span>
              <span className="text-[10px] uppercase tracking-widest text-emerald-500/60 border border-emerald-500/20 rounded-full px-2 py-0.5">BETA</span>
            </Link>
            <div className="flex items-center gap-6 text-sm font-medium">
              <Link href="/career-plan" className="text-stone-400 hover:text-emerald-400 transition-colors duration-200">AI 职业规划</Link>
              <Link href="/roadmap" className="text-stone-400 hover:text-emerald-400 transition-colors duration-200">学习路线</Link>
              <Link href="/projects" className="text-stone-400 hover:text-emerald-400 transition-colors duration-200">项目库</Link>
              <Link href="/datasets" className="text-stone-400 hover:text-emerald-400 transition-colors duration-200">数据集</Link>
              <Link href="/tools" className="text-stone-400 hover:text-emerald-400 transition-colors duration-200">工具</Link>
            </div>
          </div>
        </nav>

        <main className="flex-1">{children}</main>

        {/* Footer */}
        <footer className="border-t border-emerald-500/10 py-10 text-center text-xs text-stone-500">
          <p>🌿 MedForge · 医疗AI成长引擎 · Built with Neo4j + FastAPI + Next.js</p>
          <p className="mt-1 text-stone-600">Open source on GitHub · 成都中医药大学 医学信息工程</p>
        </footer>
      </body>
    </html>
  );
}
