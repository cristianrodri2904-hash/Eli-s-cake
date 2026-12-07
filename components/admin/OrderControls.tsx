"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { FileText, Loader2 } from "lucide-react";
import { ORDER_STATUS, PAYMENT_STATUS } from "./labels";
import { getProofLink, updateOrder } from "@/app/admin/actions";

export function OrderControls({ id, status, paymentStatus }: { id: string; status: string; paymentStatus: string }) {
  const router = useRouter();
  const [s, setS] = useState(status);
  const [ps, setPs] = useState(paymentStatus);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="space-y-3">
      <div><label className="label">Estado del pedido</label><select value={s} onChange={(e) => setS(e.target.value)} className="input">{Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
      <div><label className="label">Estado del pago</label><select value={ps} onChange={(e) => setPs(e.target.value)} className="input">{Object.entries(PAYMENT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
      <button
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await updateOrder(id, { status: s, payment_status: ps });
            setMsg(r.ok ? "Guardado ✓" : r.error || "Error");
            router.refresh();
          })
        }
        className="btn-primary w-full"
      >
        {pending && <Loader2 className="size-4 animate-spin" />} Actualizar
      </button>
      {msg && <p className="text-center text-xs font-semibold text-plum-600">{msg}</p>}
    </div>
  );
}

export function ProofButton({ path }: { path: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() =>
        start(async () => {
          const url = await getProofLink(path);
          if (url) window.open(url, "_blank", "noopener");
          else alert("No se pudo abrir el comprobante.");
        })
      }
      className="btn-outline w-full"
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />} Ver comprobante
    </button>
  );
}
