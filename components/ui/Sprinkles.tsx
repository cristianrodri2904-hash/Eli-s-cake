"use client";
import { motion } from "framer-motion";

const items = [
  { x: "6%", y: "18%", s: 14, c: "#f3b6cb", d: 0 },
  { x: "18%", y: "72%", s: 10, c: "#bf9bcb", d: 1.2 },
  { x: "46%", y: "10%", s: 8, c: "#c9eadb", d: 0.6 },
  { x: "88%", y: "62%", s: 12, c: "#ffd6bf", d: 1.8 },
  { x: "72%", y: "88%", s: 9, c: "#f3b6cb", d: 0.3 },
  { x: "36%", y: "86%", s: 11, c: "#d8c0e0", d: 2.2 },
  { x: "94%", y: "14%", s: 10, c: "#e98fae", d: 1.5 },
];

/** Chispas y confites flotando de fondo */
export function Sprinkles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((p, i) => (
        <motion.span
          key={i}
          className="absolute"
          style={{ left: p.x, top: p.y }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: [0.4, 1, 0.4], scale: [0.8, 1.15, 0.8], y: [0, -26, 0], rotate: [0, 180, 360] }}
          transition={{ duration: 6 + i, repeat: Infinity, delay: p.d, ease: "easeInOut" }}
        >
          <svg width={p.s * 2} height={p.s * 2} viewBox="0 0 24 24" fill={p.c}>
            <path d="M12 0c.8 6.4 4.8 10.4 12 12-7.2 1.6-11.2 5.6-12 12-.8-6.4-4.8-10.4-12-12C7.2 10.4 11.2 6.4 12 0Z" />
          </svg>
        </motion.span>
      ))}
    </div>
  );
}
