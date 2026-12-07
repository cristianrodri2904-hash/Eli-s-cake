import Image from "next/image";
import clsx from "clsx";

/**
 * Presentación uniforme sin deformar ni recortar el producto:
 * la foto completa (object-contain) sobre un fondo desenfocado de la misma imagen.
 */
export function ProductImage({
  src,
  alt,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
  className,
  priority,
  zoom = true,
}: {
  src: string | null;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
  zoom?: boolean;
}) {
  const url = src || "/images/logo.png";
  return (
    <div className={clsx("relative overflow-hidden bg-plum-100", className)}>
      <Image src={url} alt="" aria-hidden fill sizes="200px" className="scale-125 object-cover opacity-70 blur-2xl saturate-150" />
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-plum-900/10" />
      <Image
        src={url}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={clsx(
          "object-contain drop-shadow-[0_12px_20px_rgb(58_22_64_/_0.25)] transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)]",
          zoom && "group-hover:scale-[1.06]"
        )}
      />
    </div>
  );
}
