"use client";
import { motion, useScroll, useTransform } from "framer-motion";

const a = ["Pasteles de boda", "Cheesecakes", "Pan recién horneado", "Tiramisú", "Donas", "Cumpleaños"];
const b = ["Mini postres", "Quince años", "Baby showers", "Chocoflan", "Tres leches", "Mesas de postres"];

function Row({ items, reverse, className }: { items: string[]; reverse?: boolean; className: string }) {
  const row = [...items, ...items, ...items, ...items];
  return (
    <div className={`overflow-hidden py-4 ${className}`}>
      <div className="flex w-max animate-marquee gap-10 whitespace-nowrap" style={{ animationDirection: reverse ? "reverse" : "normal", animationDuration: "35s" }}>
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10">
            <span className="script text-3xl">{t}</span>
            <span className="animate-spin text-lg [animation-duration:6s]">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function Marquee() {
  const { scrollYProgress } = useScroll();
  const rotate = useTransform(scrollYProgress, [0, 0.3], [-4, 2]);
  const rotate2 = useTransform(scrollYProgress, [0, 0.3], [3, -2]);
  return (
    <div className="relative my-6 py-6">
      <motion.div style={{ rotate }} className="relative z-10 shadow-glow">
        <Row items={a} className="bg-gradient-to-r from-plum-800 via-plum-700 to-plum-800 text-white" />
      </motion.div>
      <motion.div style={{ rotate: rotate2 }} className="-mt-4">
        <Row items={b} reverse className="bg-blush-200/90 text-plum-800 backdrop-blur" />
      </motion.div>
    </div>
  );
}
