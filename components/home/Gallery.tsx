"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import { SectionHeading } from "./SectionHeading";

const shots = [
  { src: "variedad-degustacion", label: "Caja degustación", cls: "row-span-2" },
  { src: "variedad-vitrina-francesa", label: "Petit fours" },
  { src: "variedad-pasteleria-fina", label: "Pastelería fina" },
  { src: "variedad-merengues", label: "Merengues & mousses", cls: "row-span-2" },
  { src: "variedad-mini-postres", label: "Mini postres" },
  { src: "combo-postres-clasicos", label: "Clásicos de la casa" },
];
const dirs = ["inset(0 100% 0 0)", "inset(100% 0 0 0)", "inset(0 0 100% 0)", "inset(0 0 0 100%)"];

export function Gallery() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
      <SectionHeading eyebrow="Variedad" title="Una vitrina llena de" script="antojos" text="Mesas de postres, cajas de regalo y bocaditos para eventos. Pregúntanos por pedidos al por mayor." />
      <div className="mt-14 grid auto-rows-[180px] grid-cols-2 gap-4 sm:auto-rows-[220px] lg:grid-cols-4">
        {shots.map((s, i) => (
          <motion.div
            key={s.src}
            initial={{ clipPath: dirs[i % 4], opacity: 0.4 }}
            whileInView={{ clipPath: "inset(0 0 0 0)", opacity: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 1.2, delay: i * 0.12, ease: [0.76, 0, 0.24, 1] }}
            whileHover={{ scale: 0.97 }}
            className={`group relative overflow-hidden rounded-[1.8rem] shadow-soft ${s.cls ?? ""}`}
          >
            <motion.div className="absolute inset-0" initial={{ scale: 1.5 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.8, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}>
              <Image src={`/images/products/${s.src}.webp`} alt={s.label} fill sizes="(max-width:1024px) 50vw, 25vw" className="object-cover transition-transform duration-[1.4s] group-hover:scale-125 group-hover:rotate-2" />
            </motion.div>
            <div className="absolute inset-0 bg-gradient-to-t from-plum-950/75 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
            <p className="absolute bottom-4 left-5 translate-y-3 font-display text-lg font-semibold text-white opacity-80 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">{s.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
