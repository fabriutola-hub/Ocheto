import { useState, type FormEvent } from "react";
import { Eye, Megaphone, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Promotion } from "@/types/content";
import {
  errorMessage,
  formatDate,
  fromLaPazInput,
  promotionStatus,
  safeHref,
  toLaPazInput,
} from "@/lib/content";
import { useContent } from "@/context/ContentContext";
import { requireSupabase } from "@/lib/supabase";
import {
  AdminDialog,
  AdminHeading,
  CollectionState,
  ConfirmDialog,
  Field,
  ImageField,
  Toggle,
  saveRow,
  useAdminCollection,
} from "./AdminShared";
import {
  PromotionCard,
  PromotionDialog,
} from "@/components/promotions/PromotionWindow";

export default function PromotionManager() {
  const { data, loading, error, refresh } =
    useAdminCollection<Promotion>("promotions");
  const { refresh: refreshSite } = useContent();
  const [editing, setEditing] = useState<Promotion | "new" | null>(null);
  const [preview, setPreview] = useState<Promotion | null>(null);
  const [deleting, setDeleting] = useState<Promotion | null>(null);
  const [pending, setPending] = useState(false);
  async function remove() {
    if (!deleting) return;
    setPending(true);
    try {
      const { error: deleteError } = await requireSupabase()
        .from("promotions")
        .delete()
        .eq("id", deleting.id)
        .select("id")
        .single();
      if (deleteError) throw deleteError;
      setDeleting(null);
      toast.success("Promoción eliminada.");
      await Promise.all([refresh(), refreshSite()]);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <AdminHeading
        eyebrow="Un detalle que sorprende"
        title="Pequeñas grandes sorpresas"
        description="Promociones, lanzamientos y eventos que reciben a quienes nos visitan."
      >
        <button
          className="admin-btn admin-btn--primary"
          onClick={() => setEditing("new")}
        >
          <Plus size={17} /> Crear promoción
        </button>
      </AdminHeading>
      <div className="admin-info-banner">
        <Megaphone size={21} />
        <div>
          <strong>Una bienvenida con intención.</strong>
          <p>
            La promoción aparece en el centro de la web después de la
            bienvenida. Se puede cerrar. Si coinciden varias, se muestra la de
            mayor prioridad que corresponda al visitante.
          </p>
        </div>
      </div>
      <CollectionState
        loading={loading}
        error={error}
        empty={!data.length}
        onRetry={() => void refresh()}
      >
        <div className="admin-promotion-list">
          {data.map((promotion) => {
            const status = promotionStatus(promotion);
            return (
              <article
                className={`admin-promotion-item admin-promotion-item--${promotion.theme}`}
                key={promotion.id}
              >
                <div
                  className="admin-promotion-item__symbol"
                  aria-hidden="true"
                >
                  ✳
                </div>
                <div className="admin-promotion-item__copy">
                  <div className="admin-promotion-item__meta">
                    <span
                      className={`admin-status ${status === "Activa" ? "admin-status--green" : status === "Programada" ? "admin-status--gold" : ""}`}
                    >
                      {status}
                    </span>
                    <span>Prioridad {promotion.priority}</span>
                  </div>
                  <h2>{promotion.title}</h2>
                  <p>{promotion.description}</p>
                  <small>
                    {promotion.starts_at
                      ? formatDate(promotion.starts_at)
                      : "Desde su activación"}{" "}
                    ·{" "}
                    {promotion.ends_at
                      ? `Hasta ${formatDate(promotion.ends_at)}`
                      : "Sin fecha de cierre"}{" "}
                    ·{" "}
                    {promotion.frequency === "session"
                      ? "Una vez por sesión"
                      : promotion.frequency === "daily"
                        ? "Una vez al día"
                        : "En cada visita"}
                  </small>
                </div>
                <div className="admin-promotion-item__actions">
                  <button
                    className="admin-btn"
                    onClick={() => setPreview(promotion)}
                  >
                    <Eye size={15} /> Vista previa
                  </button>
                  <button
                    className="admin-btn"
                    onClick={() => setEditing(promotion)}
                  >
                    <Pencil size={14} /> Editar
                  </button>
                  <button
                    className="admin-icon-btn admin-icon-btn--danger"
                    onClick={() => setDeleting(promotion)}
                    aria-label={`Eliminar ${promotion.title}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </CollectionState>
      {editing && (
        <PromotionEditor
          key={editing === "new" ? "new" : editing.id}
          promotion={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            await Promise.all([refresh(), refreshSite()]);
          }}
        />
      )}
      {preview && (
        <PromotionDialog
          promotion={preview}
          open
          onOpenChange={(open) => {
            if (!open) setPreview(null);
          }}
        />
      )}
      <ConfirmDialog
        open={!!deleting}
        title="¿Eliminar esta promoción?"
        description="Dejará de aparecer en la web. También puedes editarla y desactivarla para conservarla."
        confirm="Eliminar promoción"
        pending={pending}
        onConfirm={() => void remove()}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}

function PromotionEditor({
  promotion,
  onClose,
  onSaved,
}: {
  promotion?: Promotion;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const initial = {
    title: promotion?.title ?? "",
    description: promotion?.description ?? "",
    image_url: promotion?.image_url ?? "",
    badge: promotion?.badge ?? "Un detalle para ti",
    cta_label: promotion?.cta_label ?? "Descubrir",
    cta_url: promotion?.cta_url ?? "/menu",
    theme: promotion?.theme ?? "matcha",
    active: promotion?.active ?? false,
    priority: promotion?.priority ?? 0,
    frequency: promotion?.frequency ?? "session",
    delay_seconds: promotion?.delay_seconds ?? 2,
    starts: toLaPazInput(promotion?.starts_at ?? null),
    ends: toLaPazInput(promotion?.ends_at ?? null),
  };
  const [form, setForm] = useState(initial);
  const [pending, setPending] = useState(false);
  const update = (key: keyof typeof form, value: string | boolean | number) =>
    setForm((current) => ({ ...current, [key]: value }));
  const preview = {
    ...form,
    id: promotion?.id ?? "preview",
    created_at: "",
    updated_at: "",
    starts_at: fromLaPazInput(form.starts),
    ends_at: fromLaPazInput(form.ends),
  } as Promotion;
  async function save(event: FormEvent) {
    event.preventDefault();
    const starts = fromLaPazInput(form.starts);
    const ends = fromLaPazInput(form.ends);
    if (starts && ends && new Date(ends) <= new Date(starts)) {
      toast.error("La fecha de cierre debe ser posterior al inicio.");
      return;
    }
    if (form.active && ends && new Date(ends).getTime() <= Date.now()) {
      toast.error(
        "La fecha de cierre ya pasó. Elige otra fecha antes de activar.",
      );
      return;
    }
    if (!safeHref(form.cta_url, "")) {
      toast.error("Usa un enlace HTTPS o una ruta como /menu.");
      return;
    }
    setPending(true);
    try {
      const { starts: _starts, ends: _ends, ...values } = form;
      await saveRow("promotions", promotion?.id, {
        ...values,
        title: form.title.trim(),
        cta_url: safeHref(form.cta_url),
        starts_at: starts,
        ends_at: ends,
      });
      toast.success(
        form.active
          ? "Promoción guardada. Su vigencia decide cuándo aparece."
          : "Promoción guardada y pausada.",
      );
      await onSaved();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setPending(false);
    }
  }
  return (
    <AdminDialog
      title={promotion ? "Un detalle aún más lindo" : "Prepara una sorpresa"}
      description="Así se verá la ventana de bienvenida de tu promoción."
      onClose={onClose}
      wide
      dirty={JSON.stringify(form) !== JSON.stringify(initial)}
    >
      <form onSubmit={save}>
        <div className="admin-promotion-editor">
          <div className="admin-promotion-fields">
            <Field label="Título">
              <input
                value={form.title}
                onChange={(event) => update("title", event.target.value)}
                maxLength={140}
                required
                placeholder="Hay algo lindo esperándote..."
              />
            </Field>
            <Field label="Mensaje">
              <textarea
                value={form.description}
                onChange={(event) => update("description", event.target.value)}
                maxLength={800}
                rows={3}
                placeholder="Comparte la promoción, el evento o la novedad."
              />
            </Field>
            <div className="admin-field-grid">
              <Field label="Pequeña etiqueta">
                <input
                  value={form.badge}
                  onChange={(event) => update("badge", event.target.value)}
                  maxLength={60}
                />
              </Field>
              <Field label="Paleta de color">
                <select
                  value={form.theme}
                  onChange={(event) => update("theme", event.target.value)}
                >
                  <option value="matcha">Verde Ocheto</option>
                  <option value="caramel">Caramelo</option>
                  <option value="berry">Frutos rojos</option>
                </select>
              </Field>
            </div>
            <ImageField
              value={form.image_url}
              onChange={(value) => update("image_url", value)}
              label="Producto o imagen de la campaña"
            />
            <div className="admin-field-grid">
              <Field label="Texto del botón">
                <input
                  value={form.cta_label}
                  onChange={(event) => update("cta_label", event.target.value)}
                  maxLength={50}
                  required
                />
              </Field>
              <Field label="Destino del botón">
                <input
                  value={form.cta_url}
                  onChange={(event) => update("cta_url", event.target.value)}
                  required
                  placeholder="/menu o https://..."
                />
              </Field>
            </div>
            <h3 className="admin-form-section">Cuándo compartirla</h3>
            <div className="admin-field-grid">
              <Field label="Desde">
                <input
                  type="datetime-local"
                  value={form.starts}
                  onChange={(event) => update("starts", event.target.value)}
                />
              </Field>
              <Field label="Hasta">
                <input
                  type="datetime-local"
                  value={form.ends}
                  onChange={(event) => update("ends", event.target.value)}
                />
              </Field>
            </div>
            <p className="admin-hint">
              Hora de La Paz (UTC−4). Sin fechas, permanece activa hasta que la
              pauses.
            </p>
            <Field label="Frecuencia de aparición">
              <select
                value={form.frequency}
                onChange={(event) => update("frequency", event.target.value)}
              >
                <option value="session">
                  Una vez por sesión del navegador
                </option>
                <option value="daily">Una vez al día</option>
                <option value="always">Cada vez que se abre la web</option>
              </select>
            </Field>
            <div className="admin-field-grid">
              <Field
                label="Espera antes de aparecer"
                hint="Segundos después de la bienvenida."
              >
                <input
                  type="number"
                  min={0}
                  max={30}
                  step={1}
                  value={form.delay_seconds}
                  onChange={(event) =>
                    update("delay_seconds", Number(event.target.value))
                  }
                  required
                />
              </Field>
              <Field
                label="Prioridad"
                hint="0–100. El número mayor aparece primero."
              >
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={form.priority}
                  onChange={(event) =>
                    update("priority", Number(event.target.value))
                  }
                  required
                />
              </Field>
            </div>
            <Toggle
              checked={form.active}
              onChange={(value) => update("active", value)}
              label="Activar promoción"
              description="Se mostrará durante las fechas que hayas elegido."
            />
          </div>
          <aside className="admin-live-preview">
            <div className="admin-live-preview__heading">
              <span className="admin-eyebrow">
                <Eye size={13} /> Vista previa en vivo
              </span>
              <span>Así recibe a tus visitantes</span>
            </div>
            <div className="admin-live-preview__stage">
              <PromotionCard promotion={preview} interactive={false} />
            </div>
            <p>
              La ventana se puede cerrar con la ✕, la tecla Escape o al tocar
              fuera.
            </p>
          </aside>
        </div>
        <div className="admin-editor-footer">
          <span className="admin-hint">Los cambios aparecerán al guardar.</span>
          <button className="admin-btn admin-btn--primary" disabled={pending}>
            {pending ? "Guardando…" : "Guardar promoción"}
          </button>
        </div>
      </form>
    </AdminDialog>
  );
}
