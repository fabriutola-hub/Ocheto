import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useId,
  cloneElement,
  isValidElement,
  type ReactNode,
  type ReactElement,
} from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { ImagePlus, LoaderCircle, Search, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { requireSupabase } from "@/lib/supabase";
import { errorMessage, imageUrl, safeHref } from "@/lib/content";

export function useAdminCollection<T>(
  table: string,
  order = "updated_at",
  catalog = false,
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const mounted = useRef(true);
  const refresh = useCallback(async () => {
    try {
      let query = requireSupabase()
        .from(table)
        .select("*")
        .order(order, { ascending: order === "position" || order === "name" });
      if (catalog) query = query.eq("catalog_version", "current");
      const result = await query;
      if (result.error) throw result.error;
      if (mounted.current) {
        setData(result.data as T[]);
        setError("");
      }
    } catch (err) {
      if (mounted.current) setError(errorMessage(err));
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [table, order, catalog]);
  useEffect(() => {
    mounted.current = true;
    void refresh();
    return () => {
      mounted.current = false;
    };
  }, [refresh]);
  return { data, loading, error, refresh };
}

export function AdminHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="admin-heading" data-admin-reveal>
      <div>
        <span className="admin-eyebrow">{eyebrow ?? "El estudio Ocheto"}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children && <div className="admin-heading__actions">{children}</div>}
    </div>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder = "Buscar...",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="admin-search">
      <Search size={16} />
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export function CollectionState({
  loading,
  error,
  empty,
  onRetry,
  children,
}: {
  loading: boolean;
  error: string;
  empty: boolean;
  onRetry: () => void;
  children: ReactNode;
}) {
  if (loading)
    return (
      <div className="admin-empty" role="status">
        <LoaderCircle size={25} className="animate-spin" />
        <p>Preparando tu espacio…</p>
      </div>
    );
  if (error)
    return (
      <div className="admin-empty" role="alert">
        <h3>No pudimos cargar este contenido.</h3>
        <p>{error}</p>
        <button className="admin-btn" onClick={onRetry}>
          Volver a intentar
        </button>
      </div>
    );
  if (empty)
    return (
      <div className="admin-empty">
        <span className="admin-empty__spark">✳</span>
        <h3>Aquí empieza algo lindo.</h3>
        <p>Crea el primer contenido o prueba otra búsqueda.</p>
      </div>
    );
  return children;
}

export function AdminDialog({
  title,
  description,
  onClose,
  children,
  wide = false,
  dirty = false,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
  dirty?: boolean;
}) {
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  return (
    <>
      <Dialog.Root
        open
        onOpenChange={(open) => {
          if (!open) {
            if (dirty) setConfirmDiscard(true);
            else onClose();
          }
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="admin-overlay" />
          <Dialog.Content
            className={`admin-dialog ${wide ? "admin-dialog--wide" : ""}`}
            onSubmitCapture={(event) => {
              if (
                event.currentTarget.querySelector('[data-uploading="true"]')
              ) {
                event.preventDefault();
                event.stopPropagation();
                toast.info(
                  "Espera a que termine de subir la imagen antes de guardar.",
                );
              }
            }}
            aria-describedby={
              description ? "admin-dialog-description" : undefined
            }
          >
            <div className="admin-dialog__heading">
              <div>
                <Dialog.Title>{title}</Dialog.Title>
                {description && (
                  <Dialog.Description id="admin-dialog-description">
                    {description}
                  </Dialog.Description>
                )}
              </div>
              <Dialog.Close
                className="admin-icon-btn"
                aria-label="Cerrar editor"
              >
                <X size={21} />
              </Dialog.Close>
            </div>
            {children}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <ConfirmDialog
        open={confirmDiscard}
        title="¿Salir sin guardar?"
        description="Tus cambios todavía no se han guardado. Puedes volver al editor y conservarlos."
        confirm="Salir sin guardar"
        onCancel={() => setConfirmDiscard(false)}
        onConfirm={onClose}
      />
    </>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirm,
  onConfirm,
  onCancel,
  pending = false,
}: {
  open: boolean;
  title: string;
  description: string;
  confirm: string;
  onConfirm: () => void;
  onCancel: () => void;
  pending?: boolean;
}) {
  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(value) => {
        if (!value && !pending) onCancel();
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="admin-overlay" />
        <AlertDialog.Content className="admin-confirm">
          <AlertDialog.Title>{title}</AlertDialog.Title>
          <AlertDialog.Description>{description}</AlertDialog.Description>
          <div className="admin-form-actions">
            <AlertDialog.Cancel className="admin-btn" disabled={pending}>
              Volver
            </AlertDialog.Cancel>
            <button
              className="admin-btn admin-btn--danger"
              onClick={onConfirm}
              disabled={pending}
            >
              {pending ? "Guardando…" : confirm}
            </button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

export function ImageField({
  value,
  onChange,
  label = "Imagen",
  product = false,
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  product?: boolean;
}) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  async function upload(file: File | undefined) {
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 2 * 1024 * 1024
    ) {
      toast.error("Elige una imagen JPG, PNG o WebP de hasta 2 MB.");
      return;
    }
    setUploading(true);
    try {
      const db = requireSupabase();
      const bucket = product ? "product-images" : "site-images";
      const extension =
        file.type === "image/jpeg"
          ? "jpg"
          : file.type === "image/png"
            ? "png"
            : "webp";
      const path = `editor/${crypto.randomUUID()}.${extension}`;
      const { error } = await db.storage
        .from(bucket)
        .upload(path, file, { contentType: file.type, upsert: false });
      if (error) throw error;
      onChange(db.storage.from(bucket).getPublicUrl(path).data.publicUrl);
      toast.success("Imagen lista. Guarda el contenido para publicarla.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }
  return (
    <div
      className="admin-image-field"
      data-uploading={uploading}
      aria-busy={uploading}
    >
      <span className="admin-label">{label}</span>
      <div className="admin-image-field__preview">
        {value ? (
          <img src={imageUrl(value)} alt="Vista previa de la imagen" />
        ) : (
          <ImagePlus size={28} />
        )}
        <button
          type="button"
          className="admin-btn"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? (
            <LoaderCircle size={15} className="animate-spin" />
          ) : (
            <Upload size={15} />
          )}
          {uploading ? "Subiendo…" : "Subir imagen"}
        </button>
      </div>
      <input
        ref={inputRef}
        className="sr-only"
        type="file"
        aria-label={`Subir ${label.toLowerCase()}`}
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => void upload(event.target.files?.[0])}
      />
      <label className="admin-field">
        <span className="sr-only">Dirección de la imagen</span>
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={() => {
            if (value && safeHref(value, "") === "")
              toast.error(
                "Usa una dirección HTTPS o una ruta que empiece por /.",
              );
          }}
          placeholder="O pega una dirección HTTPS o /assets/..."
        />
      </label>
      <small>
        JPG, PNG o WebP · Hasta 2 MB. Las imágenes cargadas son públicas.
      </small>
    </div>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  const id = useId();
  const control = isValidElement(children)
    ? cloneElement(
        children as ReactElement<{
          "aria-labelledby"?: string;
          "aria-describedby"?: string;
        }>,
        {
          "aria-labelledby": `${id}-label`,
          "aria-describedby": hint ? `${id}-hint` : undefined,
        },
      )
    : children;
  return (
    <label className="admin-field">
      <span id={`${id}-label`}>{label}</span>
      {control}
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </label>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}) {
  const id = useId();
  return (
    <label className="admin-toggle-row">
      <span>
        <strong id={`${id}-label`}>{label}</strong>
        {description && <small id={`${id}-description`}>{description}</small>}
      </span>
      <input
        type="checkbox"
        role="switch"
        aria-labelledby={`${id}-label`}
        aria-describedby={description ? `${id}-description` : undefined}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="admin-toggle" aria-hidden="true" />
    </label>
  );
}

export async function saveRow(
  table: string,
  id: string | undefined,
  values: object,
) {
  const db = requireSupabase();
  const query = id
    ? db.from(table).update(values).eq("id", id)
    : db.from(table).insert(values);
  const { error } = await query.select("id").single();
  if (error) throw error;
}
