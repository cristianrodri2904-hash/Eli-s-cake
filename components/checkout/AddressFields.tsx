"use client";
import { useState } from "react";
import { LocateFixed, MapPin } from "lucide-react";

export type AddressValue = { colonia: string; street: string; city: string; reference: string; lat: number | null; lng: number | null };

export const emptyAddress: AddressValue = { colonia: "", street: "", city: "Tegucigalpa", reference: "", lat: null, lng: null };

/** Dirección de entrega sin servicios de pago: colonia, calle/casa, ciudad, referencias y ubicación opcional del teléfono */
export function AddressFields({ value, onChange }: { value: AddressValue; onChange: (v: AddressValue) => void }) {
  const [geoMsg, setGeoMsg] = useState("");
  const set = (patch: Partial<AddressValue>) => onChange({ ...value, ...patch });

  function shareLocation() {
    if (!navigator.geolocation) return setGeoMsg("Tu navegador no permite compartir la ubicación.");
    setGeoMsg("Obteniendo ubicación…");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        set({ lat: Number(p.coords.latitude.toFixed(6)), lng: Number(p.coords.longitude.toFixed(6)) });
        setGeoMsg("¡Ubicación agregada! La enviaremos con tu pedido.");
      },
      () => setGeoMsg("No pudimos obtener tu ubicación. No te preocupes, con la colonia y referencias es suficiente."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label className="label" htmlFor="col">Colonia / barrio / residencial *</label>
        <input id="col" className="input" required minLength={3} maxLength={100} placeholder="Ej. Col. Kennedy" value={value.colonia} onChange={(e) => set({ colonia: e.target.value })} autoComplete="address-level3" />
      </div>
      <div>
        <label className="label" htmlFor="city">Ciudad *</label>
        <input id="city" className="input" required minLength={3} maxLength={60} value={value.city} onChange={(e) => set({ city: e.target.value })} autoComplete="address-level2" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="street">Calle, bloque, número de casa *</label>
        <input id="street" className="input" required minLength={3} maxLength={150} placeholder="Ej. Bloque 5, casa 12, calle principal" value={value.street} onChange={(e) => set({ street: e.target.value })} autoComplete="address-line1" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="ref">Puntos de referencia</label>
        <input id="ref" className="input" maxLength={200} placeholder="Ej. Portón negro frente a la pulpería" value={value.reference} onChange={(e) => set({ reference: e.target.value })} />
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="button" onClick={shareLocation} className="btn-outline px-4 py-2 text-xs"><LocateFixed className="size-4" /> Compartir mi ubicación (opcional)</button>
        {value.lat != null && (
          <a className="inline-flex items-center gap-1 text-xs font-semibold text-plum-600 underline" href={`https://www.google.com/maps?q=${value.lat},${value.lng}`} target="_blank" rel="noopener"><MapPin className="size-3.5" /> Ver ubicación</a>
        )}
        {geoMsg && <span className="text-xs text-plum-500">{geoMsg}</span>}
      </div>
    </div>
  );
}
