import { useState, type FormEvent } from "react";
import { ArrowUpRight, Pencil, Plus, Search, Star } from "lucide-react";
import { toast } from "sonner";
import { CATEGORIES } from "@/data";
import { errorMessage, imageUrl, slugify } from "@/lib/content";
import type { ProductRow } from "@/types/content";
import { useContent } from "@/context/ContentContext";
import {
  AdminDialog,
  AdminHeading,
  CollectionState,
  Field,
  ImageField,
  SearchField,
  Toggle,
  saveRow,
  useAdminCollection,
} from "./AdminShared";

export default function ProductManager() {
  const { data, loading, error, refresh } = useAdminCollection<ProductRow>(
    "products",
    "updated_at",
    true,
  );
  const { refresh: refreshSite } = useContent();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [visibility, setVisibility] = useState("all");
  const [editing, setEditing] = useState<ProductRow | "new" | null>(null);
  const filtered = data.filter(
    (product) =>
      (category === "all" || product.category === category) &&
      (visibility === "all" || product.active === (visibility === "active")) &&
      product.name.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <AdminHeading
        eyebrow="La carta, al día"
        title="Todo lo que preparamos"
        description="Cuida los sabores, las imágenes y los precios del menú y la tienda."
      >
        <a
          href="/menu"
          target="_blank"
          rel="noopener noreferrer"
          className="admin-btn"
        >
          Ver menú <ArrowUpRight size={15} />
        </a>
        <button
          className="admin-btn admin-btn--primary"
          onClick={() => setEditing("new")}
        >
          <Plus size={16} /> Agregar producto
        </button>
      </AdminHeading>
      <div className="admin-toolbar">
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Buscar un producto..."
        />
        <div className="admin-filter-selects">
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filtrar por categoría"
          >
            <option value="all">Todas las categorías</option>
            {Object.values(CATEGORIES).map((item) => (
              <option value={item.id} key={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            value={visibility}
            onChange={(event) => setVisibility(event.target.value)}
            aria-label="Filtrar por visibilidad"
          >
            <option value="all">Todos los estados</option>
            <option value="active">Visibles</option>
            <option value="hidden">Ocultos</option>
          </select>
        </div>
      </div>
      <CollectionState
        loading={loading}
        error={error}
        empty={!filtered.length}
        onRetry={() => void refresh()}
      >
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>
                  Producto{" "}
                  <span className="admin-table-count">{filtered.length}</span>
                </th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>En la web</th>
                <th>
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="admin-product-cell">
                      <img src={imageUrl(product.image_url)} alt="" />
                      <div>
                        <strong>
                          {product.name}{" "}
                          {product.bestseller && (
                            <Star size={11} fill="currentColor" />
                          )}
                        </strong>
                        <small>{product.description}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="admin-category-tag">
                      {CATEGORIES[product.category]?.name ?? product.category}
                    </span>
                  </td>
                  <td className="admin-price">
                    {product.price > 0 ? (
                      `Bs ${(product.price / 100).toLocaleString("es-BO", { maximumFractionDigits: 2 })}`
                    ) : (
                      <span className="admin-hint">Por consultar</span>
                    )}
                  </td>
                  <td>
                    <span
                      className={`admin-status ${product.active ? "admin-status--green" : ""}`}
                    >
                      <span className="admin-status-dot" />
                      {product.active ? "Visible" : "Oculto"}
                    </span>
                  </td>
                  <td>
                    <button
                      className="admin-icon-btn"
                      onClick={() => setEditing(product)}
                      aria-label={`Editar ${product.name}`}
                    >
                      <Pencil size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CollectionState>
      <p className="admin-table-note">
        <Search size={13} /> Los precios se muestran en bolivianos. Un precio de
        0 se presenta como “Consulta el precio”.
      </p>
      {editing && (
        <ProductEditor
          key={editing === "new" ? "new" : editing.id}
          product={editing === "new" ? undefined : editing}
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

function ProductEditor({
  product,
  onClose,
  onSaved,
}: {
  product?: ProductRow;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const initial = {
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    category: product?.category ?? "cafe",
    description: product?.description ?? "",
    long_description: product?.long_description ?? "",
    price: String((product?.price ?? 0) / 100),
    image_url: product?.image_url ?? "",
    color: product?.color ?? "#D4A574",
    tags: product?.tags.join(", ") ?? "",
    origin: product?.origin ?? "",
    roast: product?.roast ?? "",
    notes: product?.notes?.join(", ") ?? "",
    caffeine: product?.caffeine ?? "",
    temperature: product?.temperature ?? "hot",
    bestseller: product?.bestseller ?? false,
    new: product?.new ?? false,
    vegan: product?.vegan ?? false,
    active: product?.active ?? true,
  };
  const [form, setForm] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(!!product);
  const [pending, setPending] = useState(false);
  const update = (key: keyof typeof form, value: string | boolean) =>
    setForm((current) => ({ ...current, [key]: value }));
  async function save(event: FormEvent) {
    event.preventDefault();
    const price = Number(form.price);
    if (!Number.isFinite(price) || price < 0) {
      toast.error("Escribe un precio válido.");
      return;
    }
    setPending(true);
    try {
      await saveRow("products", product?.id, {
        ...form,
        name: form.name.trim(),
        slug: slugify(form.slug),
        catalog_version: "current",
        price: Math.round(price * 100),
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        notes: form.notes
          .split(",")
          .map((note) => note.trim())
          .filter(Boolean),
        origin: form.origin || null,
        roast: form.roast || null,
        caffeine: form.caffeine || null,
        temperature: form.temperature || null,
      });
      toast.success("Producto actualizado en el catálogo.");
      await onSaved();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setPending(false);
    }
  }
  return (
    <AdminDialog
      title={
        product ? "Un sabor, todos sus detalles" : "Algo nuevo en la carta"
      }
      description="Los cambios se comparten con el menú y la tienda al guardar."
      onClose={onClose}
      wide
      dirty={JSON.stringify(form) !== JSON.stringify(initial)}
    >
      <form onSubmit={save}>
        <div className="admin-product-editor">
          <div>
            <Field label="Nombre del producto">
              <input
                required
                maxLength={140}
                value={form.name}
                onChange={(event) => {
                  const name = event.target.value;
                  setForm((current) => ({
                    ...current,
                    name,
                    slug: slugTouched ? current.slug : slugify(name),
                  }));
                }}
              />
            </Field>
            <div className="admin-field-grid">
              <Field label="Categoría">
                <select
                  value={form.category}
                  onChange={(event) => update("category", event.target.value)}
                >
                  {Object.values(CATEGORIES).map((item) => (
                    <option value={item.id} key={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field
                label="Precio en Bs"
                hint="0 para mostrar “Consulta el precio”."
              >
                <input
                  type="number"
                  min="0"
                  max="1000000"
                  step="0.01"
                  required
                  value={form.price}
                  onChange={(event) => update("price", event.target.value)}
                />
              </Field>
            </div>
            <Field label="Descripción breve">
              <textarea
                rows={2}
                maxLength={500}
                required
                value={form.description}
                onChange={(event) => update("description", event.target.value)}
              />
            </Field>
            <Field label="La historia del producto">
              <textarea
                rows={4}
                maxLength={5000}
                value={form.long_description}
                onChange={(event) =>
                  update("long_description", event.target.value)
                }
              />
            </Field>
            <Field label="Enlace del producto">
              <input
                required
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                maxLength={100}
                value={form.slug}
                onChange={(event) => {
                  setSlugTouched(true);
                  update("slug", event.target.value);
                }}
              />
            </Field>
            <Field label="Etiquetas" hint="Separa cada etiqueta con una coma.">
              <input
                value={form.tags}
                onChange={(event) => update("tags", event.target.value)}
                placeholder="Cremoso, artesanal, favorito"
              />
            </Field>
            <div className="admin-field-grid">
              <Field label="Temperatura">
                <select
                  value={form.temperature}
                  onChange={(event) =>
                    update("temperature", event.target.value)
                  }
                >
                  <option value="hot">Caliente</option>
                  <option value="iced">Frío</option>
                  <option value="both">Ambas / No aplica</option>
                </select>
              </Field>
              <Field label="Cafeína">
                <select
                  value={form.caffeine}
                  onChange={(event) => update("caffeine", event.target.value)}
                >
                  <option value="">Sin especificar</option>
                  <option value="none">Sin cafeína</option>
                  <option value="low">Baja</option>
                  <option value="normal">Regular</option>
                  <option value="high">Alta</option>
                </select>
              </Field>
            </div>
            <details className="admin-details">
              <summary>Detalles para granos de café</summary>
              <Field label="Origen">
                <input
                  value={form.origin}
                  onChange={(event) => update("origin", event.target.value)}
                />
              </Field>
              <Field label="Tostado">
                <select
                  value={form.roast}
                  onChange={(event) => update("roast", event.target.value)}
                >
                  <option value="">Sin especificar</option>
                  <option value="light">Claro</option>
                  <option value="medium">Medio</option>
                  <option value="medium-dark">Medio oscuro</option>
                  <option value="dark">Oscuro</option>
                </select>
              </Field>
              <Field label="Notas de sabor" hint="Separadas con comas.">
                <input
                  value={form.notes}
                  onChange={(event) => update("notes", event.target.value)}
                />
              </Field>
            </details>
          </div>
          <aside>
            <ImageField
              value={form.image_url}
              onChange={(value) => update("image_url", value)}
              product
              label="Imagen del producto"
            />
            <Field label="Color del producto">
              <input
                type="color"
                value={form.color}
                onChange={(event) => update("color", event.target.value)}
              />
            </Field>
            <Toggle
              checked={form.active}
              onChange={(value) => update("active", value)}
              label="Visible en la web"
              description="Ocúltalo sin perder su información."
            />
            <Toggle
              checked={form.bestseller}
              onChange={(value) => update("bestseller", value)}
              label="Favorito de la casa"
              description="Muestra la etiqueta de favorito."
            />
            <Toggle
              checked={form.new}
              onChange={(value) => update("new", value)}
              label="Recién llegado"
              description="Destaca que es una novedad."
            />
            <Toggle
              checked={form.vegan}
              onChange={(value) => update("vegan", value)}
              label="Opción vegana"
            />
          </aside>
        </div>
        <div className="admin-editor-footer">
          <span className="admin-hint">Menú y tienda, siempre al día.</span>
          <button className="admin-btn admin-btn--primary" disabled={pending}>
            {pending ? "Guardando…" : "Guardar producto"}
          </button>
        </div>
      </form>
    </AdminDialog>
  );
}
