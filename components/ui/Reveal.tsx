"use client";
import { motion, type HTMLMotionProps, type Variants } from "framer-motion";

type Effect = "up" | "left" | "right" | "zoom" | "flip";
type Props = HTMLMotionProps<"div"> & { delay?: number; effect?: Effect; y?: number };

const hidden: Record<Effect, Record<string, number | string>> = {
  up: { opacity: 0, y: 70, scale: 0.97, filter: "blur(10px)" },
  left: { opacity: 0, x: -90, filter: "blur(10px)" },
  right: { opacity: 0, x: 90, filter: "blur(10px)" },
  zoom: { opacity: 0, scale: 0.82, filter: "blur(12px)" },
  flip: { opacity: 0, rotateX: 35, y: 50, transformPerspective: 900, filter: "blur(8px)" },
};

/** Aparición marcada al desplazarse (desenfoque + movimiento + escala) */
export function Reveal({ delay = 0, effect = "up", y, children, ...rest }: Props) {
  const from = { ...hidden[effect], ...(y != null ? { y } : {}) };
  const variants: Variants = {
    hidden: from,
    show: { opacity: 1, x: 0, y: 0, scale: 1, rotateX: 0, filter: "blur(0px)", transition: { duration: 0.95, delay, ease: [0.16, 1, 0.3, 1] } },
  };
  return (
    <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }} variants={variants} {...rest}>
      {children}
    </motion.div>
  );
}

/** Texto que aparece palabra por palabra */
export function SplitText({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const words = text.split(" ");
  return (
    <span className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom" aria-hidden>
          <motion.span
            className="inline-block"
            initial={{ y: "110%", rotate: 6 }}
            whileInView={{ y: "0%", rotate: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: delay + i * 0.07, ease: [0.16, 1, 0.3, 1] }}
          >
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </span>
  );
}
