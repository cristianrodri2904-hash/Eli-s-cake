import { Quote, Star } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const reviews = [
  { name: "María José R.", text: "El pastel de boda quedó exactamente como lo soñamos. ¡Y el sabor! Todos los invitados preguntaron por la repostería.", tag: "Pastel de boda" },
  { name: "Carlos M.", text: "Pedí los mini cheesecakes para la oficina y desaparecieron en minutos. Puntualidad y presentación de diez.", tag: "Mini cheesecakes" },
  { name: "Andrea L.", text: "El tiramisú es el mejor que he probado en Honduras. Ya es tradición pedirlo cada fin de semana.", tag: "Tiramisú" },
  { name: "Daniela P.", text: "Me ayudaron a diseñar el pastel de cumpleaños de mi hija. Atención súper amable por WhatsApp.", tag: "Cumpleaños" },
  { name: "José F.", text: "Las donas de canela están increíbles y el pan amanece fresquito. Muy recomendados.", tag: "Panadería" },
  { name: "Gabriela S.", text: "El chocoflan es una locura. Llegó perfecto a domicilio y bien empacado.", tag: "Chocoflan" },
];

function Card({ r }: { r: (typeof reviews)[number] }) {
  return (
    <figure className="glass relative w-[300px] shrink-0 rounded-[2rem] p-6 sm:w-[360px]">
      <Quote className="absolute right-6 top-6 size-8 text-plum-200" />
      <div className="flex text-amber-400">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="size-4 fill-current" />)}</div>
      <blockquote className="mt-4 text-sm leading-relaxed text-plum-800">“{r.text}”</blockquote>
      <figcaption className="mt-5 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-plum-400 to-blush-400 font-bold text-white">{r.name[0]}</span>
        <span>
          <span className="block text-sm font-bold text-plum-900">{r.name}</span>
          <span className="block text-xs text-plum-500">{r.tag}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export function Testimonials() {
  const row = [...reviews, ...reviews];
  return (
    <section className="py-20">
      <div className="px-5">
        <SectionHeading eyebrow="Testimonios" title="Lo que dicen" script="nuestros clientes" />
      </div>
      <div className="group relative mt-14 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
        <div className="flex w-max animate-marquee gap-6 px-3 py-4 group-hover:[animation-play-state:paused]" style={{ animationDuration: "60s" }}>
          {row.map((r, i) => <Card key={i} r={r} />)}
        </div>
      </div>
    </section>
  );
}
