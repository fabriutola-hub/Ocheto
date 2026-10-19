import { useRef, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Bold,
  Clock3,
  Eye,
  FileText,
  Heading2,
  Italic,
  List,
  Pencil,
  Plus,
  Quote,
  Save,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { BlogPost } from "@/types/content";
import {
  BLOG_CATEGORIES,
  errorMessage,
  formatDate,
  fromLaPazInput,
  imageUrl,
  readingMinutes,
  slugify,
  toLaPazInput,
} from "@/lib/content";
import { requireSupabase } from "@/lib/supabase";
import { useContent } from "@/context/ContentContext";
import {
  AdminDialog,
  AdminHeading,
  CollectionState,
  ConfirmDialog,
  Field,
  ImageField,
  SearchField,
  Toggle,
  saveRow,
  useAdminCollection,
} from "./AdminShared";
import ArticleBody from "@/components/blog/ArticleBody";

export default function BlogManager() {
  const { data, loading, error, refresh } =
    useAdminCollection<BlogPost>("blog_posts");
  const { refresh: refreshSite } = useContent();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState<BlogPost | "new" | null>(null);
  const [deleting, setDeleting] = useState<BlogPost | null>(null);
  const [pendingDelete, setPendingDelete] = useState(false);
  const filtered = data.filter(
    (post) =>
      (filter === "all" || post.status === filter) &&
      `${post.title} ${post.category}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  async function remove() {
    if (!deleting) return;
    setPendingDelete(true);
    try {
      const { error: deleteError } = await requireSupabase()
        .from("blog_posts")
        .delete()
        .eq("id", deleting.id)
        .select("id")
        .single();
      if (deleteError) throw deleteError;
      setDeleting(null);
      toast.success("Historia eliminada.");
      await Promise.all([refresh(), refreshSite()]);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setPendingDelete(false);
    }
  }
  return (
    <>
      <AdminHeading
        eyebrow="Palabras con aroma a café"
        title="El diario de Ocheto"
        description="Historias, recetas y pequeños momentos que vale la pena compartir."
      >
        <button
          className="admin-btn admin-btn--primary"
          onClick={() => setEditing("new")}
        >
          <Plus size={17} /> Escribir una historia
        </button>
      </AdminHeading>
      <div className="admin-toolbar">
        <div className="admin-tabs">
          {[
            ["all", "Todas"],
            ["published", "Publicadas"],
            ["draft", "Borradores"],
          ].map(([key, label]) => (
            <button
              className={filter === key ? "is-active" : ""}
              key={key}
              onClick={() => setFilter(key)}
              aria-pressed={filter === key}
            >
              {label}
              <span>
                {
                  data.filter((post) => key === "all" || post.status === key)
                    .length
                }
              </span>
            </button>
          ))}
        </div>
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Buscar historias..."
        />
      </div>
      <CollectionState
        loading={loading}
        error={error}
        empty={!filtered.length}
        onRetry={() => void refresh()}
      >
        <div className="admin-post-grid">
          {filtered.map((post) => (
            <article
              key={post.id}
              className="admin-post-card"
              data-admin-reveal
            >
              <div className="admin-post-card__image">
                <img src={imageUrl(post.cover_image)} alt="" />
                <span
                  className={`admin-status ${post.status === "published" ? "admin-status--green" : ""}`}
                >
                  {post.status === "draft"
                    ? "Borrador"
                    : post.published_at &&
                        new Date(post.published_at).getTime() > Date.now()
                      ? "Programada"
                      : "Publicada"}
                </span>
                {post.featured && (
                  <span className="admin-post-card__featured">✦ Destacada</span>
                )}
              </div>
              <div className="admin-post-card__body">
                <span className="admin-eyebrow">{post.category}</span>
                <h2>{post.title}</h2>
                <p>
                  {post.excerpt || "Esta historia todavía está tomando forma."}
                </p>
                <div className="admin-post-card__meta">
                  <span>
                    {formatDate(post.published_at ?? post.created_at)}
                  </span>
                  <span>
                    <Clock3 size={12} /> {readingMinutes(post.content)} min
                  </span>
                </div>
                <div className="admin-card-actions">
                  <button
                    className="admin-text-btn"
                    onClick={() => setEditing(post)}
                  >
                    <Pencil size={14} /> Editar historia
                  </button>
                  <div>
                    {post.status === "published" && (
                      <a
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="admin-icon-btn"
                        aria-label={`Ver ${post.title}`}
                      >
                        <ArrowUpRight size={16} />
                      </a>
                    )}
                    <button
                      className="admin-icon-btn admin-icon-btn--danger"
                      aria-label={`Eliminar ${post.title}`}
                      onClick={() => setDeleting(post)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </CollectionState>
      {editing && (
        <BlogEditor
          key={editing === "new" ? "new" : editing.id}
          post={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            await Promise.all([refresh(), refreshSite()]);
          }}
        />
      )}
      <ConfirmDialog
        open={!!deleting}
        title="¿Eliminar esta historia?"
        description={`“${deleting?.title ?? ""}” se eliminará del diario. Esta acción no se puede deshacer.`}
        confirm="Eliminar historia"
        pending={pendingDelete}
        onConfirm={() => void remove()}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}

function BlogEditor({
  post,
  onClose,
  onSaved,
}: {
  post?: BlogPost;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const initial = {
    title: post?.title ?? "",
    slug: post?.slug ?? "",
    excerpt: post?.excerpt ?? "",
    content: post?.content ?? "",
    cover_image: post?.cover_image ?? "/assets/tazas-alfajor.jpg",
    category: post?.category ?? BLOG_CATEGORIES[0],
    author: post?.author ?? "Equipo Ocheto",
    featured: post?.featured ?? false,
    publishDate: toLaPazInput(post?.published_at ?? null),
  };
  const [form, setForm] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(!!post);
  const [pending, setPending] = useState(false);
  const [preview, setPreview] = useState(false);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const dirty = JSON.stringify(initial) !== JSON.stringify(form);
  const update = (key: keyof typeof form, value: string | boolean) =>
    setForm((current) => ({ ...current, [key]: value }));
  function insert(before: string, after = "") {
    const area = bodyRef.current;
    if (!area) return;
    const start = area.selectionStart;
    const end = area.selectionEnd;
    const selected = form.content.slice(start, end) || "Tu texto";
    update(
      "content",
      `${form.content.slice(0, start)}${before}${selected}${after}${form.content.slice(end)}`,
    );
    requestAnimationFrame(() => {
      area.focus();
      area.setSelectionRange(
        start + before.length,
        start + before.length + selected.length,
      );
    });
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const status =
      ((event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)
        ?.value === "published"
        ? "published"
        : "draft";
    if (
      status === "published" &&
      (!form.content.trim() || !form.excerpt.trim())
    ) {
      toast.error(
        "Agrega un resumen y el texto de la historia antes de publicarla.",
      );
      return;
    }
    if (!slugify(form.slug)) {
      toast.error("Escribe un enlace válido para la historia.");
      return;
    }
    setPending(true);
    try {
      const { publishDate, ...values } = form;
      await saveRow("blog_posts", post?.id, {
        ...values,
        title: form.title.trim(),
        slug: slugify(form.slug),
        author: form.author.trim(),
        status,
        published_at:
          status === "published"
            ? fromLaPazInput(publishDate)
            : (post?.published_at ?? null),
      });
      toast.success(
        status === "draft"
          ? "Borrador guardado. Solo el equipo puede verlo."
          : publishDate &&
              new Date(fromLaPazInput(publishDate)!).getTime() > Date.now()
            ? "Historia programada."
            : "Tu historia ya está en el diario.",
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
      title={post ? "Cuidemos esta historia" : "Una nueva historia"}
      description="Escribe, revisa y comparte a tu ritmo."
      onClose={onClose}
      wide
      dirty={dirty}
    >
      <form onSubmit={save} className="admin-blog-form">
        <div className="admin-editor-grid">
          <div
            className={`admin-editor-main ${preview ? "admin-editor-main--preview" : ""}`}
          >
            <div className="admin-editor-view-toggle">
              <button
                type="button"
                className={!preview ? "is-active" : ""}
                onClick={() => setPreview(false)}
              >
                <FileText size={14} /> Escribir
              </button>
              <button
                type="button"
                className={preview ? "is-active" : ""}
                onClick={() => setPreview(true)}
              >
                <Eye size={14} /> Vista previa
              </button>
            </div>
            {preview ? (
              <div className="admin-article-preview">
                <img
                  src={imageUrl(form.cover_image)}
                  alt="Portada de la historia"
                />
                <span className="admin-eyebrow">{form.category}</span>
                <h1>{form.title || "El título de tu historia"}</h1>
                <p>{form.excerpt}</p>
                <ArticleBody
                  content={form.content || "Tu historia comenzará aquí…"}
                />
              </div>
            ) : (
              <>
                <Field label="Título de la historia">
                  <input
                    className="admin-title-input"
                    required
                    maxLength={180}
                    value={form.title}
                    placeholder="Algo lindo está por contarse..."
                    onChange={(event) => {
                      const title = event.target.value;
                      setForm((current) => ({
                        ...current,
                        title,
                        slug: slugTouched ? current.slug : slugify(title),
                      }));
                    }}
                  />
                </Field>
                <Field
                  label="Una pequeña introducción"
                  hint={`${form.excerpt.length}/400 caracteres · Aparece en las tarjetas del blog.`}
                >
                  <textarea
                    value={form.excerpt}
                    onChange={(event) => update("excerpt", event.target.value)}
                    maxLength={400}
                    rows={3}
                    placeholder="Cuéntanos de qué trata esta historia..."
                  />
                </Field>
                <div className="admin-writing">
                  <span className="admin-label" id="article-content-label">
                    Tu historia
                  </span>
                  <div className="admin-format-toolbar">
                    {[
                      [Bold, "**", "**", "Negrita"],
                      [Italic, "*", "*", "Cursiva"],
                      [Heading2, "\n## ", "", "Subtítulo"],
                      [Quote, "\n> ", "", "Cita"],
                      [List, "\n- ", "", "Lista"],
                    ].map(([Icon, before, after, title]) => {
                      const ButtonIcon = Icon as typeof Bold;
                      return (
                        <button
                          key={String(title)}
                          type="button"
                          title={String(title)}
                          aria-label={String(title)}
                          onClick={() => insert(String(before), String(after))}
                        >
                          <ButtonIcon size={16} />
                        </button>
                      );
                    })}
                    <span>Un espacio para tus palabras</span>
                  </div>
                  <textarea
                    ref={bodyRef}
                    aria-labelledby="article-content-label"
                    value={form.content}
                    onChange={(event) => update("content", event.target.value)}
                    maxLength={80000}
                    placeholder={
                      "Todo comienza con un pequeño detalle…\n\n## Un subtítulo para tu historia\n\nEscribe con calma. Puedes agregar **negritas**, *cursivas*, listas y enlaces."
                    }
                    rows={17}
                  />
                  <div className="admin-writing__footer">
                    <span>Subtítulos, listas, citas y mucho cariño</span>
                    <span>{readingMinutes(form.content)} min de lectura</span>
                  </div>
                </div>
              </>
            )}
          </div>
          <aside className="admin-editor-settings">
            <h3>Los pequeños detalles</h3>
            <ImageField
              label="Portada de la historia"
              value={form.cover_image}
              onChange={(value) => update("cover_image", value)}
            />
            <Field label="Categoría">
              <select
                value={form.category}
                onChange={(event) => update("category", event.target.value)}
              >
                {BLOG_CATEGORIES.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </Field>
            <Field label="Firma">
              <input
                required
                value={form.author}
                onChange={(event) => update("author", event.target.value)}
                maxLength={100}
              />
            </Field>
            <Field
              label="Enlace de la historia"
              hint={`ocheto / blog / ${form.slug || "tu-historia"}`}
            >
              <input
                required
                value={form.slug}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                maxLength={100}
                onChange={(event) => {
                  setSlugTouched(true);
                  update("slug", event.target.value);
                }}
              />
            </Field>
            <Toggle
              checked={form.featured}
              onChange={(value) => update("featured", value)}
              label="Destacar historia"
              description="Dale un lugar especial en el diario."
            />
            <Field
              label="Fecha de publicación"
              hint="Opcional. Hora de La Paz (UTC−4). Si la dejas vacía, se publica al instante."
            >
              <input
                type="datetime-local"
                value={form.publishDate}
                onChange={(event) => update("publishDate", event.target.value)}
              />
            </Field>
          </aside>
        </div>
        <div className="admin-editor-footer">
          <span>
            <span className="admin-status-dot" />{" "}
            {dirty
              ? "Cambios sin guardar"
              : post
                ? "Todo está guardado"
                : "Lista para comenzar"}
          </span>
          <div>
            <button
              type="submit"
              value="draft"
              className="admin-btn"
              disabled={pending}
            >
              <Save size={15} /> Guardar borrador
            </button>
            <button
              type="submit"
              value="published"
              className="admin-btn admin-btn--primary"
              disabled={pending}
            >
              {pending
                ? "Guardando…"
                : post?.status === "published"
                  ? "Actualizar publicación"
                  : "Publicar historia"}{" "}
              <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
      </form>
    </AdminDialog>
  );
}
