import { useEffect, useRef, useState } from "react";
import {
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
} from "react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Coffee,
  FileText,
  Heart,
  LayoutDashboard,
  LayoutTemplate,
  LoaderCircle,
  LogOut,
  Mail,
  MapPin,
  Megaphone,
  Plus,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { Toaster, toast } from "sonner";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  AdminAuthProvider,
  AdminLogin,
  useAdminAuth,
} from "@/components/admin/AdminAuth";
import {
  AdminHeading,
  useAdminCollection,
} from "@/components/admin/AdminShared";
import BlogManager from "@/components/admin/BlogManager";
import PromotionManager from "@/components/admin/PromotionManager";
import ProductManager from "@/components/admin/ProductManager";
import LocationManager from "@/components/admin/LocationManager";
import ContentManager from "@/components/admin/ContentManager";
import MessageManager from "@/components/admin/MessageManager";
import JournalIllustration from "@/components/illustrations/JournalIllustration";
import { useContent } from "@/context/ContentContext";
import {
  errorMessage,
  formatDate,
  imageUrl,
  promotionStatus,
} from "@/lib/content";
import { requireSupabase } from "@/lib/supabase";
import type { BlogPost, Promotion } from "@/types/content";
import "@/styles/admin.css";
import "@/styles/journal.css";

gsap.registerPlugin(useGSAP);

const navigation = [
  { to: "/admin", label: "Vista general", icon: LayoutDashboard },
  { to: "/admin/productos", label: "Productos", icon: Coffee },
  { to: "/admin/blog", label: "Diario & blog", icon: BookOpen },
  { to: "/admin/promociones", label: "Promociones", icon: Megaphone },
  { to: "/admin/contenido", label: "Contenido web", icon: LayoutTemplate },
  { to: "/admin/tiendas", label: "Nuestras tiendas", icon: MapPin },
  { to: "/admin/mensajes", label: "Mensajes", icon: Mail },
];

export default function Admin() {
  return (
    <AdminAuthProvider>
      <AdminAccess />
      <Toaster position="top-right" richColors closeButton />
    </AdminAuthProvider>
  );
}

function AdminAccess() {
  const { admin, checking } = useAdminAuth();
  if (checking)
    return (
      <div className="admin-checking" role="status">
        <img src="/assets/logo-ocheto.png" alt="Ocheto" />
        <LoaderCircle size={24} className="animate-spin" />
        <span>Preparando tu espacio…</span>
      </div>
    );
  if (!admin) return <AdminLogin />;
  return <AdminLayout />;
}

function AdminLayout() {
  const { session } = useAdminAuth();
  const { refresh } = useContent();
  const location = useLocation();
  const ref = useRef<HTMLDivElement>(null);
  const [pendingLogout, setPendingLogout] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const current =
    navigation.find(
      (item) => item.to === location.pathname.replace(/\/$/, ""),
    ) ?? navigation[0];
  useEffect(() => {
    const previous = document.title;
    document.title = `${current.label} · Estudio Ocheto`;
    return () => {
      document.title = previous;
    };
  }, [current.label]);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          gsap.from("[data-admin-reveal]", {
            y: 16,
            autoAlpha: 0,
            duration: 0.5,
            stagger: 0.06,
            ease: "power3.out",
          });
        },
        ref,
      );
      return () => media.revert();
    },
    { scope: ref, dependencies: [location.pathname], revertOnUpdate: true },
  );
  async function logout() {
    setPendingLogout(true);
    try {
      const { error } = await requireSupabase().auth.signOut();
      if (error) throw error;
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setPendingLogout(false);
    }
  }
  return (
    <div className="ocheto-admin" ref={ref}>
      <a className="admin-skip" href="#admin-main">
        Ir al contenido
      </a>
      <aside className="admin-sidebar">
        <Link to="/admin" className="admin-brand">
          <img src="/assets/logo-ocheto.png" alt="Ocheto Coffee" />
          <span>EL ESTUDIO</span>
        </Link>
        <span className="admin-nav-label">TU ESPACIO CREATIVO</span>
        <nav className="admin-nav" aria-label="Administración">
          {navigation.map((item) => (
            <NavLink
              end={item.to === "/admin"}
              to={item.to}
              key={item.to}
              className={({ isActive }) => (isActive ? "is-active" : "")}
            >
              <item.icon size={18} strokeWidth={1.6} />
              <span>{item.label}</span>
              <span className="admin-nav__dot" />
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-note">
          <Heart size={17} />
          <p>
            Los pequeños detalles
            <br />
            también se cuidan aquí.
          </p>
          <span>con cariño, Ocheto</span>
        </div>
        <div className="admin-sidebar-bottom">
          <a href="/" target="_blank" rel="noopener noreferrer">
            <ArrowUpRight size={16} /> Visitar la web
          </a>
          <button onClick={() => void logout()} disabled={pendingLogout}>
            <LogOut size={16} />
            {pendingLogout ? "Saliendo…" : "Cerrar sesión"}
          </button>
        </div>
      </aside>
      <div className="admin-workspace">
        <header className="admin-topbar">
          <div>
            <span>El estudio</span>
            <span>/</span>
            <strong>{current.label}</strong>
          </div>
          <div>
            <button
              className="admin-icon-btn"
              aria-label="Actualizar contenido de la web"
              disabled={refreshing}
              onClick={async () => {
                setRefreshing(true);
                await refresh();
                setRefreshing(false);
                toast.success("Contenido de la web actualizado.");
              }}
            >
              <RefreshCw
                size={15}
                className={refreshing ? "animate-spin" : ""}
              />
            </button>
            <span className="admin-topbar__divider" />
            <button
              className="admin-icon-btn admin-mobile-logout"
              aria-label="Cerrar sesión"
              onClick={() => void logout()}
              disabled={pendingLogout}
            >
              <LogOut size={16} />
            </button>
            <div className="admin-account">
              <span>
                Equipo Ocheto<small>{session?.user.email}</small>
              </span>
              <span className="admin-account__avatar">OC</span>
            </div>
          </div>
        </header>
        <main id="admin-main" className="admin-main" tabIndex={-1}>
          <Routes>
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/admin/productos" element={<ProductManager />} />
            <Route path="/admin/blog" element={<BlogManager />} />
            <Route path="/admin/promociones" element={<PromotionManager />} />
            <Route path="/admin/contenido" element={<ContentManager />} />
            <Route path="/admin/tiendas" element={<LocationManager />} />
            <Route path="/admin/mensajes" element={<MessageManager />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
          <footer className="admin-footer">
            <span>Ocheto Coffee · El estudio</span>
            <span>
              Hecho de pequeños detalles <Heart size={11} />
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}

function Dashboard() {
  const { products, locations, loading, error, refresh } = useContent();
  const posts = useAdminCollection<BlogPost>("blog_posts");
  const promotions = useAdminCollection<Promotion>("promotions");
  const [refreshing, setRefreshing] = useState(false);
  const activePromotions = promotions.data.filter(
    (promotion) => promotionStatus(promotion) === "Activa",
  );
  const draftCount = posts.data.filter(
    (post) => post.status === "draft",
  ).length;
  const failed = error || posts.error || promotions.error;
  const isLoading = loading || posts.loading || promotions.loading;
  return (
    <>
      <AdminHeading
        eyebrow="Hola, equipo Ocheto"
        title="Tu rincón, bien cuidado."
        description="Todo lo que necesitas para compartir la esencia de Ocheto."
      >
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="admin-btn"
        >
          Ver mi web <ArrowUpRight size={16} />
        </a>
      </AdminHeading>
      {failed && (
        <div className="admin-error admin-dashboard-error" role="alert">
          <span>
            No pudimos actualizar parte del contenido. Los datos pueden estar
            incompletos.
          </span>
          <button
            className="admin-text-btn"
            disabled={refreshing}
            onClick={async () => {
              setRefreshing(true);
              await Promise.all([
                refresh(),
                posts.refresh(),
                promotions.refresh(),
              ]);
              setRefreshing(false);
            }}
          >
            Volver a intentar
          </button>
        </div>
      )}
      <section className="admin-welcome" data-admin-reveal>
        <div>
          <span className="admin-eyebrow">
            <Sparkles size={13} /> Crea algo bonito hoy
          </span>
          <h2>
            Detrás de cada taza,
            <br />
            <em>hay una historia.</em>
          </h2>
          <p>
            Cuéntala, dale vida a una promoción o haz que tu carta
            <br className="admin-desktop-break" /> se sienta tan especial como
            una visita a Ocheto.
          </p>
          <Link to="/admin/blog" className="admin-btn admin-btn--primary">
            Vamos a contarla <ArrowRight size={16} />
          </Link>
        </div>
        <div className="admin-welcome__art">
          <span className="admin-welcome__note">hecho con cariño</span>
          <JournalIllustration />
        </div>
        <span className="admin-welcome__stamp">
          PEQUEÑOS
          <br />
          <span>✳</span>
          <br />
          DETALLES
        </span>
      </section>
      <div className="admin-metrics" data-admin-reveal>
        {[
          {
            label: "Productos en la web",
            value: products.length,
            note: "El sabor de la casa",
            icon: Coffee,
            link: "/admin/productos",
            color: "green",
          },
          {
            label: "Historias del diario",
            value: posts.data.length,
            note: draftCount
              ? `${draftCount} ${draftCount === 1 ? "borrador por compartir" : "borradores por compartir"}`
              : "Palabras con cariño",
            icon: FileText,
            link: "/admin/blog",
            color: "caramel",
          },
          {
            label: "Promociones activas",
            value: activePromotions.length,
            note: "Sorpresas para tu comunidad",
            icon: Megaphone,
            link: "/admin/promociones",
            color: "berry",
          },
          {
            label: "Tiendas que nos unen",
            value: locations.length,
            note: "Rincones de La Paz",
            icon: MapPin,
            link: "/admin/tiendas",
            color: "sage",
          },
        ].map((metric) => (
          <Link
            key={metric.label}
            to={metric.link}
            className={`admin-metric admin-metric--${metric.color}`}
          >
            <div>
              <span className="admin-metric__icon">
                <metric.icon size={18} strokeWidth={1.6} />
              </span>
              <ArrowUpRight size={14} />
            </div>
            <strong>
              {isLoading ? "—" : metric.value.toString().padStart(2, "0")}
            </strong>
            <span>{metric.label}</span>
            <small>{metric.note}</small>
          </Link>
        ))}
      </div>
      <section className="admin-quick-section" data-admin-reveal>
        <div className="admin-section-title">
          <h2>
            Un pequeño cambio, <em>un gran detalle.</em>
          </h2>
          <span>¿Por dónde empezamos?</span>
        </div>
        <div className="admin-quick-grid">
          {[
            {
              to: "/admin/blog",
              icon: BookOpen,
              title: "Escribe una historia",
              text: "Una receta, una novedad o un momento que compartir.",
              color: "sage",
            },
            {
              to: "/admin/promociones",
              icon: Megaphone,
              title: "Prepara una sorpresa",
              text: "Dale la bienvenida a tu próxima promoción o evento.",
              color: "caramel",
            },
            {
              to: "/admin/productos",
              icon: Coffee,
              title: "Pon al día la carta",
              text: "Sabores, precios y productos, tal como en tu barra.",
              color: "rose",
            },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`admin-quick admin-quick--${item.color}`}
            >
              <span className="admin-quick__icon">
                <item.icon size={24} strokeWidth={1.4} />
              </span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
              <Plus size={18} />
            </Link>
          ))}
        </div>
      </section>
      <div className="admin-bottom-grid">
        <section className="admin-panel" data-admin-reveal>
          <div className="admin-panel-heading">
            <h2>Del diario de la casa</h2>
            <Link to="/admin/blog">
              Ver todas <ArrowUpRight size={14} />
            </Link>
          </div>
          {posts.loading ? (
            <p className="admin-empty-inline">Cargando historias…</p>
          ) : posts.error ? (
            <p className="admin-empty-inline">
              No pudimos cargar las historias.
            </p>
          ) : posts.data.length ? (
            posts.data.slice(0, 3).map((post) => (
              <Link
                className="admin-recent-post"
                to="/admin/blog"
                key={post.id}
              >
                <img src={imageUrl(post.cover_image)} alt="" />
                <div>
                  <span>{post.category}</span>
                  <strong>{post.title}</strong>
                  <small>{formatDate(post.updated_at)}</small>
                </div>
                <span
                  className={`admin-status ${post.status === "published" ? "admin-status--green" : ""}`}
                >
                  {post.status === "published" ? "Publicada" : "Borrador"}
                </span>
              </Link>
            ))
          ) : (
            <p className="admin-empty-inline">
              Tu primera historia está por comenzar.
            </p>
          )}
        </section>
        <section className="admin-campaign-panel" data-admin-reveal>
          <span className="admin-eyebrow">
            <Megaphone size={13} /> Tu próxima bienvenida
          </span>
          <h2>
            Un detalle que
            <br />
            <em>les saque una sonrisa.</em>
          </h2>
          <p>
            {activePromotions.length
              ? `Tienes ${activePromotions.length} ${activePromotions.length === 1 ? "campaña lista" : "campañas listas"} para recibir a tus visitantes.`
              : "Un nuevo sabor, una fecha especial o una buena excusa para vernos."}
          </p>
          <Link to="/admin/promociones" className="admin-text-btn">
            Cuidar mis promociones <ArrowRight size={16} />
          </Link>
          <span aria-hidden="true" className="admin-campaign-panel__flower">
            ✳
          </span>
        </section>
      </div>
    </>
  );
}
