import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="bg-dreamy grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <Image src="/images/logo-256.png" alt="Eli's Cakes" width={120} height={120} className="mx-auto animate-float" />
        <p className="script mt-6 text-6xl text-plum-500">¡Ups!</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-plum-900">Esta página se nos derritió</h1>
        <p className="mt-2 text-plum-600">No encontramos lo que buscabas.</p>
        <Link href="/" className="btn-primary mt-8">Volver al inicio</Link>
      </div>
    </main>
  );
}
