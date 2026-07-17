"use client";

import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'motion/react';
import { useRef, useState } from 'react';

function StatItem({ icon, label, value, mouseX, spring, distance, magnification, baseItemSize }: any) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const mouseDistance = useTransform(mouseX, (val: number) => {
    const rect = ref.current?.getBoundingClientRect() ?? { x: 0, width: baseItemSize };
    return val - rect.x - baseItemSize / 2;
  });

  const targetSize = useTransform(mouseDistance, [-distance, 0, distance], [baseItemSize, magnification, baseItemSize]);
  const size = useSpring(targetSize, spring);

  return (
    <motion.div ref={ref} style={{ width: size, height: size }}
      onHoverStart={() => setHovered(true)} onHoverEnd={() => setHovered(false)}
      className="dock-item flex-col justify-center gap-0.5">
      <span className="text-lg">{icon}</span>
      <span className="text-xs font-extrabold bg-gradient-to-b from-emerald-300 to-emerald-500 bg-clip-text text-transparent">{value}</span>
      <AnimatePresence>
        {hovered && (
          <motion.span initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }} className="text-[10px] text-stone-400 whitespace-nowrap">
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function StatDock({ items, magnification = 80, distance = 200, baseItemSize = 60 }: any) {
  const mouseX = useMotionValue(Infinity);
  const spring = { mass: 0.1, stiffness: 150, damping: 12 };

  return (
    <motion.div onMouseMove={({ pageX }) => mouseX.set(pageX)} onMouseLeave={() => mouseX.set(Infinity)}
      className="flex items-end justify-center gap-5 p-6">
      {items.map((item: any, i: number) => (
        <StatItem key={i} {...item} mouseX={mouseX} spring={spring}
          distance={distance} magnification={magnification} baseItemSize={baseItemSize} />
      ))}
    </motion.div>
  );
}
