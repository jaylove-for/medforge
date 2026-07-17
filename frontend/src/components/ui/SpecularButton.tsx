"use client";

import { useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import Link from "next/link";

interface SpecularButtonProps {
  children: ReactNode;
  href?: string;
  variant?: "primary" | "glass";
  className?: string;
  onClick?: () => void;
}

/**
 * 镜面反射按钮 — 鼠标移动时光斑跟随，模拟光滑表面的高光反射。
 * 支持 <Link> 模式和普通 <button> 模式。
 */
export default function SpecularButton({
  children,
  href,
  variant = "primary",
  className = "",
  onClick,
}: SpecularButtonProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
  };

  const handleMouseLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--mx", `-100px`);
    el.style.setProperty("--my", `-100px`);
  };

  const baseClass = variant === "primary"
    ? [
        "relative inline-flex items-center gap-2 overflow-hidden rounded-xl font-semibold",
        "bg-emerald-600 text-white px-7 py-3.5",
        "shadow-[0_0_30px_oklch(0.6_0.18_160_/_25%)]",
        "transition-shadow duration-300",
        "hover:shadow-[0_0_50px_oklch(0.6_0.18_160_/_45%)]",
        "group",
      ].join(" ")
    : [
        "relative inline-flex items-center gap-2 overflow-hidden rounded-xl font-semibold",
        "px-7 py-3.5",
        "bg-white/5 backdrop-blur border border-white/10 text-stone-300",
        "hover:border-emerald-500/30 hover:text-white",
        "transition-all duration-300",
        "group",
      ].join(" ");

  const children_ = (
    <>
      {/* Specular highlight — follows mouse */}
      <span
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `
            radial-gradient(
              circle 120px at var(--mx, -100px) var(--my, -100px),
              oklch(1 0 0 / 25%) 0%,
              oklch(1 0 0 / 5%) 40%,
              transparent 70%
            )
          `,
        }}
      />
      {/* Diagonal sweep on initial hover */}
      <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"
        style={{
          background: "linear-gradient(105deg, transparent 40%, oklch(1 0 0 / 15%) 45%, oklch(1 0 0 / 20%) 50%, oklch(1 0 0 / 0%) 55%, transparent 60%)",
        }}
      />
      {/* Content */}
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </>
  );

  const wrapperProps = {
    ref,
    className: `${baseClass} ${className}`,
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
  };

  if (href) {
    return (
      <Link href={href} className={`inline-block ${className}`}>
        <div {...wrapperProps} className={baseClass}>
          {children_}
        </div>
      </Link>
    );
  }

  return (
    <button onClick={onClick} className={`${baseClass} ${className}`} ref={ref as any}
      onMouseMove={handleMouseMove as any} onMouseLeave={handleMouseLeave as any}>
      {children_}
    </button>
  );
}
