"use client";
import { motion } from "framer-motion";
import { waLink } from "@/lib/site";
import { WhatsAppIcon } from "@/components/ui/icons";

export function WhatsAppFab() {
  return (
    <motion.a
      href={waLink("¡Hola Eli's Cakes! Quisiera hacer un pedido 🧁")}
      target="_blank"
      rel="noopener"
      aria-label="Escríbenos por WhatsApp"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1.2, type: "spring" }}
      whileHover={{ scale: 1.1 }}
      className="fixed bottom-5 right-5 z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_14px_35px_-8px_rgb(37_211_102_/_0.8)]"
    >
      <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366]/40 [animation-duration:2.5s]" />
      <WhatsAppIcon className="relative size-7" />
    </motion.a>
  );
}
