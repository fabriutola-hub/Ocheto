import { useMemo, useRef, useState } from "react";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import { Link } from "react-router";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useContent } from "@/context/ContentContext";
import { BLOG_CATEGORIES } from "@/lib/content";
import JournalIllustration from "@/components/illustrations/JournalIllustration";
import ArticleCard from "@/components/blog/ArticleCard";
import "@/styles/journal.css";

gsap.registerPlugin(useGSAP);

export default function Blog() {
  const { posts, loading, error, refresh } = useContent();
  const [category, setCategory] = useState("Todas");
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const filtered = useMemo(
    () =>
      posts.filter(
        (post) =>
          (category === "Todas" || post.category === category) &&
          `${post.title} ${post.excerpt}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [posts, category, search],
  );
  const featured =
    category === "Todas" && !search
      ? (filtered.find((post) => post.featured) ?? filtered[0])
      : undefined;
  const rest = filtered.filter((post) => post.id !== featured?.id);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          gsap.from("[data-journal-reveal]", {
            y: 24,
            autoAlpha: 0,
            duration: 0.65,
            stagger: 0.07,
            ease: "power3.out",
          });
        },
        ref,
      );
      return () => media.revert();
    },
    {
      scope: ref,
      dependencies: [category, search, posts.length],
      revertOnUpdate: true,
    },
  );

  return (
    <div className="ocheto-journal" ref={ref}>
      <section className="journal-hero">
        <div className="journal-hero__inner">
          <div data-journal-reveal>
            <span className="journal-eyebrow">
              <Sparkles size={15} /> El diario de Ocheto
            </span>
            <h1>
              Historias que se
              <br />
              sirven <em>con cariño.</em>
            </h1>
            <p>
              Un poquito de café, algo dulce y mucho por contar.
              <br className="journal-desktop-break" /> Pasa, ponte cómodo. Esta
              también es tu mesa.
            </p>
            <a href="#historias" className="journal-text-link">
              Descubre nuestras historias <ArrowRight size={18} />
            </a>
          </div>
          <div className="journal-hero__art">
            <span className="journal-handwritten">
              para leer con un cafecito
            </span>
            <JournalIllustration />
            <span className="journal-art-note">
              La Paz, Bolivia · Hecho con cariño
            </span>
          </div>
        </div>
        <div className="journal-paper-edge" aria-hidden="true" />
      </section>
      <section
        className="journal-stories"
        id="historias"
        aria-label="Historias de Ocheto"
      >
        <div className="journal-section-heading">
          <span className="journal-eyebrow">
            Pequeñas pausas, grandes historias
          </span>
          <span className="journal-handwritten">
            Nuestro rincón para compartir
          </span>
        </div>
        <div className="journal-toolbar">
          <div className="journal-filters" aria-label="Filtrar historias">
            {["Todas", ...BLOG_CATEGORIES].map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                aria-pressed={item === category}
                className={item === category ? "is-active" : ""}
              >
                {item}
              </button>
            ))}
          </div>
          <label className="journal-search">
            <Search size={17} />
            <input
              aria-label="Buscar historias"
              placeholder="Busca una historia..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>
        {loading ? (
          <div className="journal-empty" role="status">
            Estamos preparando las historias…
          </div>
        ) : error && posts.length === 0 ? (
          <div className="journal-empty">
            <h2>No pudimos traer las historias.</h2>
            <p>Vuelve a intentarlo en un momento.</p>
            <button className="journal-button" onClick={() => void refresh()}>
              Volver a intentar
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="journal-empty">
            <JournalIllustration compact />
            <h2>
              {posts.length
                ? "Esta historia aún está por escribirse."
                : "Las buenas historias toman su tiempo."}
            </h2>
            <p>
              {posts.length
                ? "Prueba otra categoría o una búsqueda diferente."
                : "Muy pronto compartiremos novedades, recetas y pequeños momentos de Ocheto."}
            </p>
            <Link className="journal-button" to="/menu">
              Mientras tanto, un cafecito <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <>
            {featured && <ArticleCard post={featured} featured />}
            <div className="journal-grid">
              {rest.map((post) => (
                <ArticleCard post={post} key={post.id} />
              ))}
            </div>
          </>
        )}
      </section>
      <section className="journal-invitation">
        <span className="journal-handwritten">
          Las mejores conversaciones empiezan así...
        </span>
        <h2>
          Una historia más.
          <br />
          <em>Un café contigo.</em>
        </h2>
        <Link to="/contacto" className="journal-button journal-button--light">
          Encuentra tu Ocheto <ArrowRight size={18} />
        </Link>
        <span className="journal-invitation__star" aria-hidden="true">
          ✳
        </span>
      </section>
    </div>
  );
}
