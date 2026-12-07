"use client";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Star, Truck, Heart, MessageSquareQuote } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Counter } from "@/components/ui/Counter";
import { Sprinkles } from "@/components/ui/Sprinkles";

const words = ["momentos", "celebraciones", "antojos", "recuerdos", "domingos"];
const ease = [0.16, 1, 0.3, 1] as const;

function RotatingWord() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % words.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="relative inline-grid h-[1.25em] overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={words[i]}
          initial={{ y: "100%", opacity: 0, rotateX: -70, filter: "blur(6px)" }}
          animate={{ y: "0%", opacity: 1, rotateX: 0, filter: "blur(0px)" }}
          exit={{ y: "-100%", opacity: 0, rotateX: 70, filter: "blur(6px)" }}
          transition={{ duration: 0.75, ease }}
          className="script shimmer-text block whitespace-nowrap pr-3 text-6xl leading-[1.2] sm:text-7xl lg:text-8xl"
        >
          {words[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0.2]);
  const scaleImg = useTransform(scrollYProgress, [0, 1], [1, 0.88]);

  // Parallax con el cursor
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const px1 = useTransform(sx, (v) => v * 30);
  const py1 = useTransform(sy, (v) => v * 30);
  const px2 = useTransform(sx, (v) => v * -45);
  const py2 = useTransform(sy, (v) => v * -45);
  const rot = useTransform(sx, (v) => 2 + v * 4);
  const yCard = useTransform([y, py2], ([a, b]: number[]) => a + b);

  return (
    <section
      ref={ref}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        mx.set(e.clientX / window.innerWidth - 0.5);
        my.set(e.clientY / window.innerHeight - 0.5);
      }}
      className="relative overflow-hidden pb-20 pt-32 sm:pt-36 lg:pb-28 lg:pt-40"
    >
      <div className="pointer-events-none absolute -left-32 top-20 size-[28rem] animate-blob rounded-full bg-blush-200/70 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-0 size-[32rem] animate-blob rounded-full bg-plum-200/80 blur-3xl [animation-delay:-6s]" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 size-[22rem] animate-blob rounded-full bg-mint-100 blur-3xl [animation-delay:-12s]" />
      <Sprinkles />

      <motion.div style={{ opacity: fade }} className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <motion.span initial={{ opacity: 0, y: 20, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.8, ease, delay: 0.5 }} className="eyebrow">
            <motion.span animate={{ scale: [1, 1.35, 1] }} transition={{ duration: 1.2, repeat: Infinity }}>
              <Heart className="size-3.5 fill-blush-400 text-blush-400" />
            </motion.span>
            Repostería artesanal
          </motion.span>
          <h1 className="mt-6 text-5xl font-bold leading-[1.08] text-plum-900 sm:text-6xl lg:text-7xl">
            {["Endulzamos", "tus"].map((w, i) => (
              <span key={w} className="inline-block overflow-hidden pb-1 align-bottom">
                <motion.span className="inline-block" initial={{ y: "110%", rotate: 8 }} animate={{ y: 0, rotate: 0 }} transition={{ duration: 1, ease, delay: 0.55 + i * 0.12 }}>
                  {w}&nbsp;
                </motion.span>
              </span>
            ))}
            <br />
            <motion.span className="inline-block" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, ease, delay: 0.85 }}>
              <RotatingWord />
            </motion.span>
            <br />
            {["más", "especiales"].map((w, i) => (
              <span key={w} className="inline-block overflow-hidden pb-1 align-bottom">
                <motion.span className="inline-block" initial={{ y: "110%", rotate: 8 }} animate={{ y: 0, rotate: 0 }} transition={{ duration: 1, ease, delay: 1 + i * 0.12 }}>
                  {w}&nbsp;
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0, y: 30, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ delay: 1.25, duration: 0.9, ease }} className="mt-6 max-w-xl text-lg leading-relaxed text-plum-700/85">
            Pasteles personalizados, panadería recién horneada y postres irresistibles, preparados a mano con ingredientes frescos y mucho cariño.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4, duration: 0.8, ease }} className="mt-9 flex flex-wrap gap-3">
            <motion.div whileHover={{ scale: 1.05, y: -3 }} whileTap={{ scale: 0.95 }}>
              <Link href="/tienda" className="btn-primary group px-8 py-4 text-base">
                Comprar ahora <ArrowRight className="size-4 transition-transform group-hover:translate-x-1.5" />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05, y: -3 }} whileTap={{ scale: 0.95 }}>
              <Link href="/tienda?c=pasteles" className="btn-ghost px-8 py-4 text-base">
                <MessageSquareQuote className="size-4" /> Cotizar pastel
              </Link>
            </motion.div>
          </motion.div>
          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4">
            {[
              { k: <Counter to={100} suffix="%" />, v: "Artesanal" },
              { k: <Counter to={35} prefix="L " />, v: "Envío a domicilio" },
              { k: <Counter to={4.9} decimals={1} suffix="★" />, v: "Clientes felices" },
            ].map((s, i) => (
              <motion.div key={s.v} initial={{ opacity: 0, y: 40, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 1.55 + i * 0.12, duration: 0.8, ease }} whileHover={{ y: -6, scale: 1.04 }} className="glass rounded-2xl px-3 py-3 text-center">
                <dt className="font-display text-2xl font-bold text-plum-800">{s.k}</dt>
                <dd className="text-[11px] font-medium uppercase tracking-wide text-plum-500">{s.v}</dd>
              </motion.div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
          <motion.div style={{ y: y2, x: px1, rotate: rot, scale: scaleImg }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.7, rotate: 14, clipPath: "inset(15% 15% 15% 15% round 3rem)" }}
              animate={{ opacity: 1, scale: 1, rotate: 0, clipPath: "inset(0% 0% 0% 0% round 2.5rem)" }}
              transition={{ duration: 1.4, ease, delay: 0.4 }}
              className="glass relative rounded-[2.5rem] p-3"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] sm:aspect-square lg:aspect-[4/5]">
                <motion.div className="absolute inset-0" initial={{ scale: 1.4 }} animate={{ scale: 1 }} transition={{ duration: 2.2, ease, delay: 0.4 }}>
                  <Image src="/images/products/variedad-vitrina.webp" alt="Vitrina con variedad de postres de Eli's Cakes" fill priority sizes="(max-width:1024px) 90vw, 45vw" className="object-cover" />
                </motion.div>
                <div className="absolute inset-0 bg-gradient-to-t from-plum-950/50 to-transparent" />
                <motion.p initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.6, duration: 0.9, ease }} className="script absolute bottom-5 left-6 text-4xl text-white drop-shadow-lg">
                  Hecho con amor
                </motion.p>
              </div>
            </motion.div>
          </motion.div>

          <motion.div style={{ y: yCard, x: px2 }} className="absolute -left-6 bottom-10 w-40 sm:-left-12 sm:w-48">
            <motion.div initial={{ opacity: 0, x: -80, rotate: -20 }} animate={{ opacity: 1, x: 0, rotate: -6 }} transition={{ delay: 1.2, duration: 1, ease }} whileHover={{ rotate: 0, scale: 1.08 }} className="glass-strong animate-float rounded-3xl p-2">
              <div className="relative aspect-square overflow-hidden rounded-2xl">
                <Image src="/images/products/pastel-drip-chocolate-fresas.webp" alt="Pastel drip de chocolate y fresas" fill sizes="200px" className="object-cover" />
              </div>
              <p className="px-1 pt-2 text-xs font-bold text-plum-800">Pasteles a tu medida</p>
            </motion.div>
          </motion.div>

          <motion.div style={{ x: px2, y: py1 }} className="absolute -right-2 top-8 sm:-right-8">
            <motion.div initial={{ opacity: 0, x: 80, scale: 0.6 }} animate={{ opacity: 1, x: 0, scale: 1 }} transition={{ delay: 1.4, duration: 1, ease }} className="glass-strong flex animate-float-slow items-center gap-3 rounded-2xl px-4 py-3">
              <div className="flex -space-x-2">
                {["mini-cheesecakes", "tiramisu", "donas-azucaradas"].map((s, i) => (
                  <motion.div key={s} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.7 + i * 0.12, type: "spring" }} className="relative size-9 overflow-hidden rounded-full ring-2 ring-white">
                    <Image src={`/images/products/${s}.webp`} alt="" fill sizes="40px" className="object-cover" />
                  </motion.div>
                ))}
              </div>
              <div>
                <div className="flex text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <motion.span key={i} initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 2 + i * 0.08, type: "spring" }}>
                      <Star className="size-3 fill-current" />
                    </motion.span>
                  ))}
                </div>
                <p className="text-xs font-semibold text-plum-800">+500 antojos felices</p>
              </div>
            </motion.div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.8, duration: 0.8, ease }} className="absolute -bottom-6 right-6">
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} className="glass-strong flex items-center gap-2 rounded-full px-4 py-2.5">
              <motion.span animate={{ x: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
                <Truck className="size-4 text-plum-600" />
              </motion.span>
              <span className="text-xs font-bold text-plum-800">Envío o retiro en tienda</span>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4 }} className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 lg:block">
        <div className="flex h-10 w-6 justify-center rounded-full border-2 border-plum-300 pt-2">
          <motion.span animate={{ y: [0, 12, 0], opacity: [1, 0.2, 1] }} transition={{ duration: 1.6, repeat: Infinity }} className="block size-1.5 rounded-full bg-plum-500" />
        </div>
      </motion.div>
    </section>
  );
}
