import Image from "next/image";
import Link from "next/link";
import { Clock, Mail, MapPin } from "lucide-react";
import { site, waLink, whatsappDisplay } from "@/lib/site";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "@/components/ui/icons";

export function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-plum-900 text-plum-100">
      <div className="pointer-events-none absolute -top-40 left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-plum-600/30 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Image src="/images/logo-256.png" alt="Eli's Cakes" width={96} height={96} className="size-24" />
          <p className="max-w-xs text-sm leading-relaxed text-plum-200/80">
            Repostería artesanal hecha con ingredientes de calidad, paciencia y mucho amor. Endulzamos tus momentos especiales.
          </p>
        </div>
        <div>
          <h3 className="mb-4 font-display text-lg font-semibold text-white">Tienda</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/tienda?c=pasteles">Pasteles</Link></li>
            <li><Link className="hover:text-white" href="/tienda?c=panaderia">Panadería</Link></li>
            <li><Link className="hover:text-white" href="/tienda?c=postres">Postres</Link></li>
            <li><Link className="hover:text-white" href="/promociones">Promociones</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 font-display text-lg font-semibold text-white">Contacto</h3>
          <ul className="space-y-3 text-sm">
            <li><a className="flex items-center gap-2 hover:text-white" href={waLink()} target="_blank" rel="noopener"><WhatsAppIcon className="size-4" /> {whatsappDisplay}</a></li>
            <li><a className="flex items-center gap-2 break-all hover:text-white" href={`mailto:${site.email}`}><Mail className="size-4 shrink-0" /> {site.email}</a></li>
            <li className="flex items-center gap-2"><MapPin className="size-4 shrink-0" /> {site.address}</li>
            <li className="flex items-center gap-2"><Clock className="size-4 shrink-0" /> {site.hours}</li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 font-display text-lg font-semibold text-white">Síguenos</h3>
          <div className="flex gap-3">
            {site.instagram && <a href={site.instagram} target="_blank" rel="noopener" aria-label="Instagram" className="grid size-11 place-items-center rounded-full bg-white/10 transition hover:-translate-y-1 hover:bg-white/20"><InstagramIcon /></a>}
            {site.facebook && <a href={site.facebook} target="_blank" rel="noopener" aria-label="Facebook" className="grid size-11 place-items-center rounded-full bg-white/10 transition hover:-translate-y-1 hover:bg-white/20"><FacebookIcon /></a>}
            <a href={waLink()} target="_blank" rel="noopener" aria-label="WhatsApp" className="grid size-11 place-items-center rounded-full bg-white/10 transition hover:-translate-y-1 hover:bg-[#25D366]"><WhatsAppIcon /></a>
          </div>
          <p className="script mt-6 text-3xl text-plum-300">Hecho con amor</p>
        </div>
      </div>
      <div className="relative border-t border-white/10 py-6 text-center text-xs text-plum-300/70">
        © {new Date().getFullYear()} {site.name}. Todos los derechos reservados.
      </div>
    </footer>
  );
}
