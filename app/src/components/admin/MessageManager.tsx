import { useState } from "react";
import { Check, Mail, MailOpen } from "lucide-react";
import { toast } from "sonner";
import type { ContactMessage } from "@/types/content";
import { errorMessage, formatDate } from "@/lib/content";
import { requireSupabase } from "@/lib/supabase";
import {
  AdminDialog,
  AdminHeading,
  CollectionState,
  SearchField,
  useAdminCollection,
} from "./AdminShared";

export default function MessageManager() {
  const { data, loading, error, refresh } = useAdminCollection<ContactMessage>(
    "contact_messages",
    "created_at",
  );
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [search, setSearch] = useState("");
  const [unread, setUnread] = useState(false);
  const [pending, setPending] = useState(false);
  const filtered = data.filter(
    (message) =>
      (!unread || !message.read) &&
      `${message.nombre} ${message.email} ${message.asunto}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  async function markRead() {
    if (!selected) return;
    setPending(true);
    try {
      const { error } = await requireSupabase()
        .from("contact_messages")
        .update({ read: true })
        .eq("id", selected.id)
        .select("id")
        .single();
      if (error) throw error;
      setSelected((current) => (current ? { ...current, read: true } : null));
      await refresh();
      toast.success("Mensaje marcado como leído.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <AdminHeading
        eyebrow="La conversación sigue"
        title="El buzón de la casa"
        description="Los mensajes que llegan desde el formulario de contacto de la web."
      />
      <div className="admin-toolbar">
        <div className="admin-tabs">
          <button
            className={!unread ? "is-active" : ""}
            onClick={() => setUnread(false)}
            aria-pressed={!unread}
          >
            Todos <span>{data.length}</span>
          </button>
          <button
            className={unread ? "is-active" : ""}
            onClick={() => setUnread(true)}
            aria-pressed={unread}
          >
            Por leer{" "}
            <span>{data.filter((message) => !message.read).length}</span>
          </button>
        </div>
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Buscar mensajes..."
        />
      </div>
      <CollectionState
        loading={loading}
        error={error}
        empty={!filtered.length}
        onRetry={() => void refresh()}
      >
        <div className="admin-message-list">
          {filtered.map((message) => (
            <button
              key={message.id}
              className={`admin-message ${message.read ? "" : "admin-message--unread"}`}
              onClick={() => setSelected(message)}
            >
              <span className="admin-message__icon">
                {message.read ? <MailOpen size={19} /> : <Mail size={19} />}
              </span>
              <span>
                <strong>{message.nombre}</strong>
                <span>{message.asunto}</span>
                <small>{message.mensaje}</small>
              </span>
              <time>{formatDate(message.created_at)}</time>
              {!message.read && <span className="admin-message__dot" />}
            </button>
          ))}
        </div>
      </CollectionState>
      {selected && (
        <AdminDialog
          title={selected.asunto}
          description={`${selected.nombre} · ${selected.email}`}
          onClose={() => setSelected(null)}
        >
          <div className="admin-simple-form">
            <p className="admin-hint">{formatDate(selected.created_at)}</p>
            <p className="admin-message-body">{selected.mensaje}</p>
            <div className="admin-form-actions">
              {!selected.read && (
                <button
                  className="admin-btn"
                  disabled={pending}
                  onClick={() => void markRead()}
                >
                  <Check size={15} />
                  {pending ? "Guardando…" : "Marcar como leído"}
                </button>
              )}
              <a
                className="admin-btn admin-btn--primary"
                href={`mailto:${encodeURIComponent(selected.email)}?subject=${encodeURIComponent(`Re: ${selected.asunto}`)}`}
              >
                <Mail size={15} /> Responder por correo
              </a>
            </div>
          </div>
        </AdminDialog>
      )}
    </>
  );
}
