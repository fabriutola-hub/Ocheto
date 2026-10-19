import { useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Heart,
  Image,
  LayoutTemplate,
  Pencil,
  Plus,
  Save,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { DEFAULT_HERO, useContent } from "@/context/ContentContext";
import { errorMessage, imageUrl, safeHref } from "@/lib/content";
import { requireSupabase } from "@/lib/supabase";
import type {
  GalleryImage,
  HeroContent,
  ProductRow,
  TeamRow,
} from "@/types/content";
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

export default function ContentManager() {
  const [tab, setTab] = useState("hero");
  return (
    <>
      <AdminHeading
        eyebrow="La esencia de la casa"
        title="Tu web, a tu manera"
        description="Actualiza lo que cuenta Ocheto: su bienvenida, sus favoritos y las personas detrás."
      >
        <a
          className="admin-btn"
          href="/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Ver la web <ArrowUpRight size={16} />
        </a>
      </AdminHeading>
      <div className="admin-tabs admin-content-tabs">
        {[
          { id: "hero", label: "Bienvenida", icon: LayoutTemplate },
          { id: "featured", label: "Favoritos", icon: Heart },
          { id: "gallery", label: "Galería", icon: Image },
          { id: "team", label: "Equipo", icon: Users },
        ].map((item) => (
          <button
            key={item.id}
            className={tab === item.id ? "is-active" : ""}
            onClick={() => setTab(item.id)}
            aria-pressed={tab === item.id}
          >
            <item.icon size={15} />
            {item.label}
          </button>
        ))}
      </div>
      {tab === "hero" ? (
        <HeroEditor />
      ) : tab === "featured" ? (
        <FeaturedEditor />
      ) : tab === "gallery" ? (
        <GalleryManager />
      ) : (
        <TeamManager />
      )}
    </>
  );
}

function HeroEditor() {
  const { hero, refresh } = useContent();
  const [form, setForm] = useState<HeroContent>(() => ({
    ...DEFAULT_HERO,
    ...hero,
  }));
  const [pending, setPending] = useState(false);
  const update = (key: keyof HeroContent, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));
  async function save(event: FormEvent) {
    event.preventDefault();
    if (
      !safeHref(form.cta_primary_href, "") ||
      !safeHref(form.cta_secondary_href, "")
    ) {
      toast.error("Usa enlaces HTTPS o rutas que empiecen por /.");
      return;
    }
    setPending(true);
    try {
      const { error } = await requireSupabase()
        .from("hero_content")
        .upsert(
          {
            ...form,
            cta_primary_href: safeHref(form.cta_primary_href),
            cta_secondary_href: safeHref(form.cta_secondary_href),
          },
          { onConflict: "id" },
        )
        .select("id")
        .single();
      if (error) throw error;
      await refresh();
      toast.success("La bienvenida de Ocheto está actualizada.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setPending(false);
    }
  }
  return (
    <form className="admin-content-panel" onSubmit={save}>
      <div className="admin-panel-heading">
        <div>
          <h2>La primera impresión</h2>
          <p>
            Las palabras que reciben a cada visitante en la página de inicio.
          </p>
        </div>
        <LayoutTemplate size={25} />
      </div>
      <div className="admin-content-form">
        <div>
          <Field label="Frase de bienvenida">
            <input
              required
              maxLength={120}
              value={form.tagline}
              onChange={(event) => update("tagline", event.target.value)}
            />
          </Field>
          <Field label="Nuestra presentación">
            <textarea
              required
              rows={5}
              maxLength={1000}
              value={form.paragraph}
              onChange={(event) => update("paragraph", event.target.value)}
            />
          </Field>
          <div className="admin-field-grid">
            <Field label="Primer botón">
              <input
                required
                maxLength={50}
                value={form.cta_primary_label}
                onChange={(event) =>
                  update("cta_primary_label", event.target.value)
                }
              />
            </Field>
            <Field label="Enlace del primer botón">
              <input
                required
                value={form.cta_primary_href}
                onChange={(event) =>
                  update("cta_primary_href", event.target.value)
                }
              />
            </Field>
          </div>
          <div className="admin-field-grid">
            <Field label="Segundo botón">
              <input
                required
                maxLength={50}
                value={form.cta_secondary_label}
                onChange={(event) =>
                  update("cta_secondary_label", event.target.value)
                }
              />
            </Field>
            <Field label="Enlace del segundo botón">
              <input
                required
                value={form.cta_secondary_href}
                onChange={(event) =>
                  update("cta_secondary_href", event.target.value)
                }
              />
            </Field>
          </div>
          <div className="admin-field-grid">
            <Field label="Valoración">
              <input
                maxLength={12}
                value={form.badge_rating_value}
                onChange={(event) =>
                  update("badge_rating_value", event.target.value)
                }
              />
            </Field>
            <Field label="Fuente de la valoración">
              <input
                maxLength={30}
                value={form.badge_rating_source}
                onChange={(event) =>
                  update("badge_rating_source", event.target.value)
                }
              />
            </Field>
          </div>
          <Field label="Pequeño detalle de origen">
            <input
              maxLength={60}
              value={form.badge_origin}
              onChange={(event) => update("badge_origin", event.target.value)}
            />
          </Field>
        </div>
        <div className="admin-home-preview">
          <img src="/assets/logo-ocheto.png" alt="Ocheto" />
          <h3>{form.tagline}</h3>
          <p>{form.paragraph}</p>
          <span>
            {form.cta_primary_label} <ArrowUpRight size={14} />
          </span>
          <img
            className="admin-home-preview__cup"
            src="/assets/drink-complete-v2.png"
            alt=""
          />
        </div>
      </div>
      <div className="admin-editor-footer">
        <span className="admin-hint">
          El número de tiendas se actualiza automáticamente.
        </span>
        <button className="admin-btn admin-btn--primary" disabled={pending}>
          <Save size={15} />
          {pending ? "Guardando…" : "Guardar bienvenida"}
        </button>
      </div>
    </form>
  );
}

function FeaturedEditor() {
  const products = useAdminCollection<ProductRow>("products", "name", true);
  const featured = useAdminCollection<{
    id: string;
    product_id: string;
    position: number;
  }>("featured_products", "position");
  if (products.loading || featured.loading || products.error || featured.error)
    return (
      <CollectionState
        loading={products.loading || featured.loading}
        error={products.error || featured.error}
        empty={false}
        onRetry={() => {
          void products.refresh();
          void featured.refresh();
        }}
      >
        {null}
      </CollectionState>
    );
  return (
    <FeaturedForm
      products={products.data.filter((product) => product.active)}
      initial={featured.data}
    />
  );
}

function FeaturedForm({
  products,
  initial,
}: {
  products: ProductRow[];
  initial: { product_id: string; position: number }[];
}) {
  const { refresh } = useContent();
  const [selection, setSelection] = useState(() =>
    [1, 2, 3].map(
      (position) =>
        initial.find((item) => item.position === position)?.product_id ?? "",
    ),
  );
  const [pending, setPending] = useState(false);
  async function save(event: FormEvent) {
    event.preventDefault();
    if (
      new Set(selection).size !== 3 ||
      selection.some((id) => !products.some((product) => product.id === id))
    ) {
      toast.error("Elige tres productos diferentes y visibles.");
      return;
    }
    setPending(true);
    try {
      const { data, error } = await requireSupabase()
        .from("featured_products")
        .upsert(
          selection.map((id, index) => ({
            product_id: id,
            position: index + 1,
            active: true,
          })),
          { onConflict: "position" },
        )
        .select("id");
      if (error) throw error;
      if (data.length !== 3)
        throw new Error(
          "No se guardaron los tres favoritos. Vuelve a intentarlo.",
        );
      await refresh();
      toast.success("La selección de la casa está actualizada.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setPending(false);
    }
  }
  return (
    <form onSubmit={save} className="admin-content-panel">
      <div className="admin-panel-heading">
        <div>
          <h2>La selección de la casa</h2>
          <p>
            Elige los tres productos del carrusel “Nuestros favoritos” en
            Inicio.
          </p>
        </div>
        <Heart size={24} />
      </div>
      <div className="admin-featured-grid">
        {selection.map((selected, index) => (
          <div key={index}>
            <span className="admin-eyebrow">Favorito 0{index + 1}</span>
            <img
              src={imageUrl(
                products.find((product) => product.id === selected)?.image_url,
                "/assets/vaso-ocheto-full.png",
              )}
              alt=""
            />
            <Field label={`Producto ${index + 1}`}>
              <select
                required
                value={selected}
                onChange={(event) =>
                  setSelection((current) =>
                    current.map((id, i) =>
                      i === index ? event.target.value : id,
                    ),
                  )
                }
              >
                <option value="">Elige un producto</option>
                {products.map((product) => (
                  <option value={product.id} key={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        ))}
      </div>
      <div className="admin-editor-footer">
        <span className="admin-hint">
          Tres sabores para enamorarse de Ocheto.
        </span>
        <button className="admin-btn admin-btn--primary" disabled={pending}>
          {pending ? "Guardando…" : "Guardar favoritos"}
        </button>
      </div>
    </form>
  );
}

function GalleryManager() {
  const { data, loading, error, refresh } = useAdminCollection<GalleryImage>(
    "gallery_images",
    "position",
  );
  const { refresh: refreshSite } = useContent();
  const [editing, setEditing] = useState<GalleryImage | "new" | null>(null);
  return (
    <>
      <div className="admin-subheading">
        <div>
          <h2>Momentos que se quedan</h2>
          <p>Las fotografías que forman nuestra galería de Inicio.</p>
        </div>
        <button
          className="admin-btn"
          onClick={() => setEditing("new")}
          disabled={data.length >= 21}
        >
          <Plus size={15} /> Agregar imagen
        </button>
      </div>
      <CollectionState
        loading={loading}
        error={error}
        empty={!data.length}
        onRetry={() => void refresh()}
      >
        <div className="admin-gallery-grid">
          {data.map((item) => (
            <button
              className="admin-gallery-tile"
              key={item.id}
              onClick={() => setEditing(item)}
            >
              <img
                src={imageUrl(item.image_url)}
                alt={item.caption || "Imagen de la galería"}
              />
              <span className="admin-gallery-tile__top">
                0{item.position + 1}
                <span>{item.active ? "Visible" : "Oculta"}</span>
              </span>
              <span className="admin-gallery-tile__bottom">
                {item.caption || "Un momento Ocheto"}
                <Pencil size={15} />
              </span>
            </button>
          ))}
        </div>
      </CollectionState>
      {editing && (
        <GalleryEditor
          key={editing === "new" ? "new" : editing.id}
          item={editing === "new" ? undefined : editing}
          position={
            Array.from({ length: 21 }, (_, i) => i).find(
              (position) => !data.some((item) => item.position === position),
            ) ?? 20
          }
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

function GalleryEditor({
  item,
  position,
  onClose,
  onSaved,
}: {
  item?: GalleryImage;
  position: number;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const initial = {
    image_url: item?.image_url ?? "",
    caption: item?.caption ?? "",
    position: item?.position ?? position,
    active: item?.active ?? true,
  };
  const [form, setForm] = useState(initial);
  const [pending, setPending] = useState(false);
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!form.image_url) {
      toast.error("Elige una imagen.");
      return;
    }
    setPending(true);
    try {
      await saveRow("gallery_images", item?.id, form);
      toast.success("Galería actualizada.");
      await onSaved();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setPending(false);
    }
  }
  return (
    <AdminDialog
      title="Un momento para compartir"
      onClose={onClose}
      dirty={JSON.stringify(form) !== JSON.stringify(initial)}
    >
      <form onSubmit={save} className="admin-simple-form">
        <ImageField
          value={form.image_url}
          onChange={(image_url) =>
            setForm((current) => ({ ...current, image_url }))
          }
        />
        <Field label="Descripción de la imagen">
          <input
            required
            maxLength={180}
            value={form.caption}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                caption: event.target.value,
              }))
            }
          />
        </Field>
        <Field
          label="Posición en la galería"
          hint="0 es la primera imagen. Cada posición debe ser diferente."
        >
          <input
            required
            type="number"
            min={0}
            max={20}
            value={form.position}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                position: Number(event.target.value),
              }))
            }
          />
        </Field>
        <Toggle
          checked={form.active}
          onChange={(active) => setForm((current) => ({ ...current, active }))}
          label="Mostrar en la galería"
        />
        <div className="admin-form-actions">
          <button className="admin-btn admin-btn--primary" disabled={pending}>
            {pending ? "Guardando…" : "Guardar imagen"}
          </button>
        </div>
      </form>
    </AdminDialog>
  );
}

function TeamManager() {
  const { data, loading, error, refresh } = useAdminCollection<TeamRow>(
    "team_members",
    "position",
  );
  const { refresh: refreshSite } = useContent();
  const [editing, setEditing] = useState<TeamRow | "new" | null>(null);
  return (
    <>
      <div className="admin-subheading">
        <div>
          <h2>Las personas detrás del cariño</h2>
          <p>Los equipos que se presentan en la página Nosotros.</p>
        </div>
        <button className="admin-btn" onClick={() => setEditing("new")}>
          <Plus size={15} /> Agregar equipo
        </button>
      </div>
      <CollectionState
        loading={loading}
        error={error}
        empty={!data.length}
        onRetry={() => void refresh()}
      >
        <div className="admin-team-grid">
          {data.map((member) => (
            <article className="admin-team-card" key={member.id}>
              <img src={imageUrl(member.avatar_url)} alt={member.name} />
              <span
                className={`admin-status ${member.active ? "admin-status--green" : ""}`}
              >
                {member.active ? "Visible" : "Oculto"}
              </span>
              <h3>{member.name}</h3>
              <span className="admin-eyebrow">{member.role}</span>
              <p>{member.bio}</p>
              <button
                className="admin-text-btn"
                onClick={() => setEditing(member)}
              >
                <Pencil size={14} /> Editar detalles
              </button>
            </article>
          ))}
        </div>
      </CollectionState>
      {editing && (
        <TeamEditor
          key={editing === "new" ? "new" : editing.id}
          member={editing === "new" ? undefined : editing}
          position={Math.max(-1, ...data.map((member) => member.position)) + 1}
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

function TeamEditor({
  member,
  position,
  onClose,
  onSaved,
}: {
  member?: TeamRow;
  position: number;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const initial = {
    name: member?.name ?? "",
    role: member?.role ?? "",
    bio: member?.bio ?? "",
    avatar_url: member?.avatar_url ?? "",
    favorite: member?.favorite ?? "",
    position: member?.position ?? position,
    active: member?.active ?? true,
  };
  const [form, setForm] = useState(initial);
  const [pending, setPending] = useState(false);
  const update = (key: keyof typeof form, value: string | boolean | number) =>
    setForm((current) => ({ ...current, [key]: value }));
  async function save(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    try {
      await saveRow("team_members", member?.id, form);
      toast.success("Equipo actualizado.");
      await onSaved();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setPending(false);
    }
  }
  return (
    <AdminDialog
      title="El cariño tiene un equipo"
      onClose={onClose}
      dirty={JSON.stringify(form) !== JSON.stringify(initial)}
    >
      <form onSubmit={save} className="admin-simple-form">
        <Field label="Nombre del equipo o integrante">
          <input
            required
            maxLength={100}
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
          />
        </Field>
        <Field label="Rol">
          <input
            required
            maxLength={100}
            value={form.role}
            onChange={(event) => update("role", event.target.value)}
          />
        </Field>
        <Field label="Su historia">
          <textarea
            required
            rows={4}
            value={form.bio}
            onChange={(event) => update("bio", event.target.value)}
          />
        </Field>
        <ImageField
          value={form.avatar_url}
          onChange={(value) => update("avatar_url", value)}
          label="Fotografía del equipo"
        />
        <Field label="Su favorito de Ocheto">
          <input
            value={form.favorite}
            onChange={(event) => update("favorite", event.target.value)}
          />
        </Field>
        <Field label="Orden">
          <input
            required
            type="number"
            min={0}
            value={form.position}
            onChange={(event) => update("position", Number(event.target.value))}
          />
        </Field>
        <Toggle
          checked={form.active}
          onChange={(value) => update("active", value)}
          label="Mostrar en Nosotros"
        />
        <div className="admin-form-actions">
          <button className="admin-btn admin-btn--primary" disabled={pending}>
            {pending ? "Guardando…" : "Guardar equipo"}
          </button>
        </div>
      </form>
    </AdminDialog>
  );
}
