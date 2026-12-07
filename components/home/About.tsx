import Image from "next/image";
import { Croissant, HandHeart, Leaf } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { Counter } from "@/components/ui/Counter";

const values = [
  { icon: Leaf, title: "Ingredientes frescos", text: "Mantequilla real, frutas de temporada y chocolate de calidad." },
  { icon: HandHeart, title: "Hecho a mano", text: "Cada pieza se prepara y decora con dedicación, como en casa." },
  { icon: Croissant, title: "Horneado diario", text: "Pan y postres frescos todos los días, listos para ti." },
];

export function About() {
  return (
    <section id="nosotros" className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-24 sm:px-8 lg:grid-cols-2">
      <Reveal className="relative" effect="left">
        <div className="grid grid-cols-5 gap-4">
          <div className="glass col-span-3 rounded-[2rem] p-2">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[1.6rem]">
              <Image src="/images/products/variedad-bakery.webp" alt="Variedad de tartaletas, macarons y pastelitos" fill sizes="(max-width:1024px) 60vw, 30vw" className="object-cover transition duration-700 hover:scale-105" />
            </div>
          </div>
          <div className="col-span-2 flex flex-col gap-4 pt-12">
            <div className="glass rounded-[1.6rem] p-2">
              <div className="relative aspect-square overflow-hidden rounded-[1.3rem]">
                <Image src="/images/products/variedad-tartaletas.webp" alt="Tartaletas de frambuesa y merengue" fill sizes="25vw" className="object-cover transition duration-700 hover:scale-110" />
              </div>
            </div>
            <div className="rounded-[1.6rem] bg-gradient-to-br from-plum-700 to-plum-500 p-5 text-white shadow-glow">
              <p className="font-display text-4xl font-bold"><Counter to={30} prefix="+" /></p>
              <p className="text-xs font-semibold uppercase tracking-wider text-plum-100">Delicias en el menú</p>
            </div>
          </div>
        </div>
      </Reveal>
      <div>
        <Reveal effect="right">
          <span className="eyebrow">Nuestra historia</span>
          <h2 className="section-title mt-5">
            Una repostería que nace <span className="script text-5xl text-plum-500 sm:text-6xl">del corazón</span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-plum-700/85">
            En <strong className="text-plum-800">Eli&apos;s Cakes</strong> creemos que cada celebración merece algo hecho con amor. Comenzamos horneando para familia y amigos, y hoy abrimos nuestras puertas para endulzar tus cumpleaños, bodas, reuniones y esos antojos de cualquier día.
          </p>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {values.map((v, i) => (
            <Reveal key={v.title} delay={0.2 + i * 0.15} effect="flip" className="glass group rounded-3xl p-5 transition duration-500 hover:-translate-y-2 hover:shadow-glow">
              <span className="grid size-11 place-items-center rounded-2xl bg-plum-100 text-plum-700 transition group-hover:bg-plum-700 group-hover:text-white">
                <v.icon className="size-5" />
              </span>
              <h3 className="mt-3 font-sans text-sm font-bold text-plum-900">{v.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-plum-600">{v.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
