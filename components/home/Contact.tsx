"use client";
import { Clock, Mail, MapPin, Send } from "lucide-react";
import { useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { WhatsAppIcon } from "@/components/ui/icons";
import { site, waLink, whatsappDisplay } from "@/lib/site";

export function Contact() {
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const text = `¡Hola Eli's Cakes! Soy ${name || "—"}.\n${msg}`;

  return (
    <section id="contacto" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8">
      <Reveal effect="zoom" className="glass relative overflow-hidden rounded-[2.5rem] p-6 sm:p-12">
        <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-blush-200/70 blur-3xl" />
        <div className="relative grid gap-12 lg:grid-cols-2">
          <div>
            <span className="eyebrow">Contacto</span>
            <h2 className="section-title mt-5">
              Hablemos de tu <span className="script text-5xl text-plum-500 sm:text-6xl">próximo antojo</span>
            </h2>
            <p className="mt-4 text-plum-700/85">Escríbenos para pedidos especiales, eventos o cualquier consulta. Respondemos rapidito.</p>
            <ul className="mt-8 space-y-4">
              <li>
                <a href={waLink()} target="_blank" rel="noopener" className="group flex items-center gap-4 rounded-3xl bg-white/70 p-4 transition hover:bg-white hover:shadow-soft">
                  <span className="grid size-12 place-items-center rounded-2xl bg-[#25D366] text-white transition group-hover:scale-110"><WhatsAppIcon /></span>
                  <span><span className="block text-xs font-semibold uppercase tracking-wider text-plum-500">WhatsApp</span><span className="font-bold text-plum-900">{whatsappDisplay}</span></span>
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="group flex items-center gap-4 rounded-3xl bg-white/70 p-4 transition hover:bg-white hover:shadow-soft">
                  <span className="grid size-12 place-items-center rounded-2xl bg-plum-700 text-white transition group-hover:scale-110"><Mail className="size-5" /></span>
                  <span className="min-w-0"><span className="block text-xs font-semibold uppercase tracking-wider text-plum-500">Correo</span><span className="block break-all font-bold text-plum-900">{site.email}</span></span>
                </a>
              </li>
              <li className="flex items-center gap-4 rounded-3xl bg-white/50 p-4">
                <span className="grid size-12 place-items-center rounded-2xl bg-blush-200 text-plum-800"><MapPin className="size-5" /></span>
                <span><span className="block text-xs font-semibold uppercase tracking-wider text-plum-500">Tienda</span><span className="font-bold text-plum-900">{site.address}</span></span>
              </li>
              <li className="flex items-center gap-4 rounded-3xl bg-white/50 p-4">
                <span className="grid size-12 place-items-center rounded-2xl bg-mint-200 text-plum-800"><Clock className="size-5" /></span>
                <span><span className="block text-xs font-semibold uppercase tracking-wider text-plum-500">Horario</span><span className="font-bold text-plum-900">{site.hours}</span></span>
              </li>
            </ul>
          </div>
          <form
            className="glass-strong space-y-4 self-start rounded-[2rem] p-6 sm:p-8"
            onSubmit={(e) => {
              e.preventDefault();
              window.open(waLink(text), "_blank", "noopener");
            }}
          >
            <h3 className="font-display text-2xl font-bold text-plum-900">Envíanos un mensaje</h3>
            <div><label className="label" htmlFor="c-name">Tu nombre</label><input id="c-name" className="input" required value={name} onChange={(e) => setName(e.target.value)} maxLength={60} /></div>
            <div><label className="label" htmlFor="c-msg">Mensaje</label><textarea id="c-msg" className="input resize-none" rows={5} required value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={1000} placeholder="Me gustaría encargar…" /></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <button className="btn-whatsapp w-full"><WhatsAppIcon /> Por WhatsApp</button>
              <a href={`mailto:${site.email}?subject=${encodeURIComponent("Consulta desde la web")}&body=${encodeURIComponent(text)}`} className="btn-outline w-full"><Send className="size-4" /> Por correo</a>
            </div>
          </form>
        </div>
      </Reveal>
    </section>
  );
}
