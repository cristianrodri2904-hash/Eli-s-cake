"use client";
import { motion } from "framer-motion";
import { CreditCard, Lock, ShieldCheck } from "lucide-react";
import { useState } from "react";

/**
 * Sección de pago con tarjeta.
 * IMPORTANTE: estos campos son informativos y de solo lectura (sin `name`, deshabilitados):
 * la tienda NUNCA recibe ni almacena número de tarjeta, CVV ni datos de facturación.
 * El cobro se realiza con POS al entregar/recoger o con un enlace de pago seguro enviado por WhatsApp.
 */
function Field({ label, placeholder, className = "", icon }: { label: string; placeholder: string; className?: string; icon?: React.ReactNode }) {
  return (
    <div className={className}>
      <span className="label">{label}</span>
      <div className="relative">
        <input disabled readOnly tabIndex={-1} placeholder={placeholder} aria-label={`${label} (se ingresa solo en el POS o enlace de pago)`} autoComplete="off" className="input cursor-not-allowed bg-white/60 pr-10 placeholder:text-plum-300 disabled:opacity-100" />
        {icon && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-plum-300">{icon}</span>}
      </div>
    </div>
  );
}

export function CardGateway({ total }: { total: string }) {
  const [flip, setFlip] = useState(false);
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="mt-5 overflow-hidden rounded-3xl bg-white/70 ring-1 ring-plum-200">
      {/* Encabezado de la pasarela */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-plum-100 bg-gradient-to-r from-plum-50 to-blush-50 px-5 py-3">
        <p className="flex items-center gap-2 text-sm font-bold text-plum-900">
          <Lock className="size-4 text-mint-600" /> Pago seguro con tarjeta
        </p>
        <div className="flex gap-1.5">
          {["VISA", "Mastercard", "AMEX"].map((b) => (
            <span key={b} className="rounded-md bg-white px-2 py-1 text-[10px] font-extrabold italic tracking-tight text-plum-800 shadow-sm ring-1 ring-plum-100">{b}</span>
          ))}
        </div>
      </div>

      <div className="grid gap-6 p-5 2xl:grid-cols-[auto_1fr]">
        {/* Tarjeta animada */}
        <div className="mx-auto [perspective:1200px]" onMouseEnter={() => setFlip(true)} onMouseLeave={() => setFlip(false)} onClick={() => setFlip((f) => !f)}>
          <motion.div animate={{ rotateY: flip ? 180 : 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="relative h-44 w-72 [transform-style:preserve-3d]">
            <div className="absolute inset-0 overflow-hidden rounded-2xl bg-gradient-to-br from-plum-800 via-plum-600 to-blush-400 p-5 text-white shadow-glow [backface-visibility:hidden]">
              <motion.div className="absolute -inset-10 bg-gradient-to-r from-transparent via-white/25 to-transparent" animate={{ x: ["-120%", "120%"] }} transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 1.2 }} />
              <div className="relative flex items-start justify-between">
                <div className="h-8 w-11 rounded-md bg-gradient-to-br from-amber-200 to-amber-400 shadow-inner" />
                <span className="script text-2xl">Eli&apos;s Cakes</span>
              </div>
              <p className="relative mt-6 whitespace-nowrap font-mono text-base tracking-[0.12em]">•••• •••• •••• ••••</p>
              <div className="relative mt-4 flex justify-between text-[10px] uppercase tracking-widest text-plum-100">
                <span>Titular<br /><span className="text-xs font-semibold text-white">NOMBRE APELLIDO</span></span>
                <span className="text-right">Vence<br /><span className="text-xs font-semibold text-white">MM/AA</span></span>
              </div>
            </div>
            <div className="absolute inset-0 overflow-hidden rounded-2xl bg-gradient-to-br from-plum-700 to-plum-900 text-white shadow-glow [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <div className="mt-6 h-10 w-full bg-plum-950" />
              <div className="mx-5 mt-4 flex items-center justify-end rounded bg-white/90 px-3 py-1.5 font-mono text-sm text-plum-900">CVV •••</div>
              <p className="mx-5 mt-4 text-[10px] text-plum-200">Pago cifrado · PCI DSS nivel 1</p>
            </div>
          </motion.div>
          <p className="mt-2 text-center text-[11px] text-plum-500">Pasa el cursor para ver el reverso</p>
        </div>

        {/* Datos solicitados por la pasarela */}
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-plum-500">Datos de la tarjeta</p>
            <div className="grid gap-3 sm:grid-cols-6">
              <Field className="sm:col-span-6" label="Número de tarjeta" placeholder="1234 5678 9012 3456" icon={<CreditCard className="size-4" />} />
              <Field className="sm:col-span-3" label="Vencimiento" placeholder="MM / AA" />
              <Field className="sm:col-span-3" label="CVV / CVC" placeholder="•••" icon={<Lock className="size-4" />} />
              <Field className="sm:col-span-6" label="Nombre del titular" placeholder="Como aparece en la tarjeta" />
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-plum-500">Datos de facturación</p>
            <div className="grid gap-3 sm:grid-cols-6">
              <Field className="sm:col-span-6" label="Dirección de facturación" placeholder="Colonia, calle, número" />
              <Field className="sm:col-span-3" label="Ciudad" placeholder="Tegucigalpa" />
              <Field className="sm:col-span-3" label="Departamento" placeholder="Francisco Morazán" />
              <Field className="sm:col-span-3" label="Código postal" placeholder="11101" />
              <Field className="sm:col-span-3" label="País" placeholder="Honduras" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-3 border-t border-plum-100 bg-mint-100/70 px-5 py-4">
        <ShieldCheck className="size-5 shrink-0 text-mint-600" />
        <div className="space-y-1.5 text-xs leading-relaxed text-plum-800">
          <p><strong>¿Cómo pagas {total} con tarjeta?</strong> Confirma tu pedido y te contactaremos por WhatsApp para cobrarlo:</p>
          <ul className="list-disc space-y-0.5 pl-4">
            <li><strong>POS al recibir o recoger:</strong> pasas tu tarjeta en nuestra terminal.</li>
            <li><strong>Enlace de pago seguro:</strong> te enviamos un link del banco para pagar desde tu teléfono.</li>
          </ul>
          <p>Los datos de arriba se ingresan <strong>solo</strong> en el POS o en el enlace del banco. Nunca los envíes por chat: Eli&apos;s Cakes no almacena números de tarjeta ni CVV.</p>
        </div>
      </div>
    </motion.div>
  );
}
