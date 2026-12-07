"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { QUOTE_STATUS } from "./labels";
import { updateQuote } from "@/app/admin/actions";

export function QuoteStatus({ id, value }: { id: string; value: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <select
      disabled={pending}
      defaultValue={value}
      onChange={(e) => start(async () => { await updateQuote(id, e.target.value); router.refresh(); })}
      className={`rounded-full border-0 px-3 py-1 text-xs font-bold ${QUOTE_STATUS[value]?.cls ?? ""}`}
    >
      {Object.entries(QUOTE_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
    </select>
  );
}
