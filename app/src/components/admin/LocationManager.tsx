import { useState, type FormEvent } from "react";
import { Clock3, MapPin, Pencil, Phone, Plus } from "lucide-react";
import { toast } from "sonner";
import type { LocationRow } from "@/types/content";
import { errorMessage, imageUrl, safeHref } from "@/lib/content";
import { requireSupabase } from "@/lib/supabase";
import { useContent } from "@/context/ContentContext";
import {
  AdminDialog,
  AdminHeading,
  CollectionState,
  Field,
  ImageField,
  Toggle,
  saveRow,
  useAdminCollection,
} from "./AdminShared";

export default function LocationManager() {
  const { data, loading, error, refresh } = useAdminCollection<LocationRow>(
    "locations",
    "position",
  );
  const { refresh: refreshSite } = useContent();
  const [editing, setEditing] = useState<LocationRow | "new" | null>(null);
  return (
    <>
      <AdminHeading
        eyebrow="Nuestros rincones"
        title="Un Ocheto cerca de ti"
        description="Direcciones, horarios y pequeños detalles de cada una de nuestras tiendas."
      >
        <button
          className="admin-btn admin-btn--primary"
          onClick={() => setEditing("new")}
        >
          <Plus size={16} /> Agregar tienda
        </button>
      </AdminHeading>
      <CollectionState
        loading={loading}
        error={error}
        empty={!data.length}
        onRetry={() => void refresh()}
      >
        <div className="admin-location-grid">
          {data.map((location) => (
            <article key={location.id} className="admin-location-card">
              <div className="admin-location-card__image">
                <img src={imageUrl(location.image_url)} alt={location.name} />
                <span
                  className={`admin-status ${location.active ? "admin-status--green" : ""}`}
                >
                  {location.active ? "Visible en la web" : "Oculta"}
                </span>
              </div>
              <div className="admin-location-card__body">
                <h2>{location.name}</h2>
                <p>
                  <MapPin size={15} />
                  {location.address}
                </p>
                <p>
                  <Clock3 size={15} />
                  {location.hours
                    .map((hour) => `${hour.day}: ${hour.time}`)
                    .join(" · ")}
                </p>
                <p>
                  <Phone size={15} />
                  {location.phone || "Sin teléfono"}
                </p>
                <div className="admin-card-actions">
                  <span>{location.city}</span>
                  <button
                    className="admin-text-btn"
                    onClick={() => setEditing(location)}
                  >
                    <Pencil size={14} /> Editar tienda
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </CollectionState>
      {editing && (
        <LocationEditor
          key={editing === "new" ? "new" : editing.id}
          location={editing === "new" ? undefined : editing}
          nextPosition={data.length}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            await Promise.all([refresh(), refreshSite()]);
          }}
        />
      )}
    </>
  );
}

function LocationEditor({
  location,
  nextPosition,
  onClose,
  onSaved,
}: {
  location?: LocationRow;
  nextPosition: number;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const initial = {
    name: location?.name ?? "",
    address: location?.address ?? "",
    city: location?.city ?? "La Paz, Bolivia",
    phone: location?.phone ?? "",
    whatsapp: location?.whatsapp ?? "",
    map_url: location?.map_url ?? "",
    image_url: location?.image_url ?? "",
    hours: location?.hours ?? [
      { day: "Lun - Sáb", time: "8:45 — 22:00" },
      { day: "Domingo", time: "Cerrado" },
    ],
    features: location?.features.join(", ") ?? "WiFi, Para llevar",
    position: location?.position ?? nextPosition,
    active: location?.active ?? true,
  };
  const [form, setForm] = useState(initial);
  const [pending, setPending] = useState(false);
  const update = (key: keyof typeof form, value: string | number | boolean) =>
    setForm((current) => ({ ...current, [key]: value }));
  async function save(event: FormEvent) {
    event.preventDefault();
    if (form.map_url && !safeHref(form.map_url, "")) {
      toast.error("Escribe un enlace HTTPS válido para el mapa.");
      return;
    }
    setPending(true);
    try {
      const values = {
        ...form,
        name: form.name.trim(),
        features: form.features
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };
      if (location) await saveRow("locations", location.id, values);
      else {
        const { error } = await requireSupabase()
          .from("locations")
          .insert({ ...values, id: `loc-${crypto.randomUUID()}` })
          .select("id")
          .single();
        if (error) throw error;
      }
      toast.success("Tienda actualizada en la web.");
      await onSaved();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setPending(false);
    }
  }
  return (
    <AdminDialog
      title={location ? "Cuidemos este rincón" : "Un nuevo rincón Ocheto"}
      description="Esta información aparece en Inicio, Contacto y el pie de página."
      onClose={onClose}
      wide
      dirty={JSON.stringify(form) !== JSON.stringify(initial)}
    >
      <form onSubmit={save}>
        <div className="admin-product-editor">
          <div>
            <Field label="Nombre de la tienda">
              <input
                required
                maxLength={140}
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
              />
            </Field>
            <Field label="Dirección">
              <input
                required
                value={form.address}
                onChange={(event) => update("address", event.target.value)}
              />
            </Field>
            <Field label="Zona y ciudad">
              <input
                required
                value={form.city}
                onChange={(event) => update("city", event.target.value)}
              />
            </Field>
            <div className="admin-field-grid">
              <Field label="Teléfono">
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(event) => update("phone", event.target.value)}
                />
              </Field>
              <Field label="WhatsApp" hint="Incluye +591 y el número.">
                <input
                  type="tel"
                  value={form.whatsapp}
                  onChange={(event) => update("whatsapp", event.target.value)}
                />
              </Field>
            </div>
            <Field label="Enlace al mapa">
              <input
                type="url"
                value={form.map_url}
                onChange={(event) => update("map_url", event.target.value)}
                placeholder="https://maps.app.goo.gl/..."
              />
            </Field>
            <h3 className="admin-form-section">Horarios de atención</h3>
            {form.hours.map((hour, index) => (
              <div className="admin-hours-row" key={index}>
                <Field label="Días">
                  <input
                    required
                    value={hour.day}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        hours: current.hours.map((item, i) =>
                          i === index
                            ? { ...item, day: event.target.value }
                            : item,
                        ),
                      }))
                    }
                  />
                </Field>
                <Field label="Horario">
                  <input
                    required
                    value={hour.time}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        hours: current.hours.map((item, i) =>
                          i === index
                            ? { ...item, time: event.target.value }
                            : item,
                        ),
                      }))
                    }
                  />
                </Field>
                <button
                  type="button"
                  className="admin-icon-btn"
                  aria-label={`Quitar horario ${index + 1}`}
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      hours: current.hours.filter((_, i) => i !== index),
                    }))
                  }
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              className="admin-text-btn"
              onClick={() =>
                setForm((current) => ({
                  ...current,
                  hours: [...current.hours, { day: "", time: "" }],
                }))
              }
              disabled={form.hours.length >= 7}
            >
              <Plus size={14} /> Agregar horario
            </button>
          </div>
          <aside>
            <ImageField
              value={form.image_url}
              onChange={(value) => update("image_url", value)}
              label="Fotografía de la tienda"
            />
            <Field
              label="Servicios y detalles"
              hint="Separa con comas. Ej.: WiFi, Para llevar, Terraza."
            >
              <input
                value={form.features}
                onChange={(event) => update("features", event.target.value)}
              />
            </Field>
            <Field label="Orden en la web">
              <input
                type="number"
                min={0}
                max={100}
                required
                value={form.position}
                onChange={(event) =>
                  update("position", Number(event.target.value))
                }
              />
            </Field>
            <Toggle
              checked={form.active}
              onChange={(value) => update("active", value)}
              label="Visible en la web"
            />
          </aside>
        </div>
        <div className="admin-editor-footer">
          <span className="admin-hint">
            Información clara para quienes nos visitan.
          </span>
          <button className="admin-btn admin-btn--primary" disabled={pending}>
            {pending ? "Guardando…" : "Guardar tienda"}
          </button>
        </div>
      </form>
    </AdminDialog>
  );
}
