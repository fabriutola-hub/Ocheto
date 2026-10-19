import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, ArrowUpRight, Clock3 } from "lucide-react";
import { useContent } from "@/context/ContentContext";
import { supabase } from "@/lib/supabase";
import type { BlogPost } from "@/types/content";
import { formatDate, imageUrl, readingMinutes } from "@/lib/content";
import ArticleBody from "@/components/blog/ArticleBody";
import ArticleCard from "@/components/blog/ArticleCard";
import "@/styles/journal.css";

export default function BlogArticle() {
  const { slug } = useParams();
  const { posts, loading } = useContent();
  const [result, setResult] = useState<{
    slug: string;
    post: BlogPost | null;
    error: boolean;
  } | null>(null);
  const cached = posts.find((post) => post.slug === slug);
  useEffect(() => {
    if (cached || !slug || !supabase) return;
    let cancelled = false;
    void supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .lte("published_at", "now")
      .maybeSingle()
      .then(({ data, error }) => {
        if (!cancelled)
          setResult({ slug, post: data as BlogPost | null, error: !!error });
      });
    return () => {
      cancelled = true;
    };
  }, [slug, cached]);
  const post = cached ?? (result?.slug === slug ? result?.post : null);
  useEffect(() => {
    const previous = document.title;
    document.title = post
      ? `${post.title} · El diario de Ocheto`
      : "El diario de Ocheto";
    return () => {
      document.title = previous;
    };
  }, [post]);
  if (!post)
    return (
      <div className="ocheto-journal journal-not-found">
        <span className="journal-eyebrow">El diario de Ocheto</span>
        <h1>
          {loading || (supabase && result?.slug !== slug)
            ? "Preparando tu lectura…"
            : result?.error
              ? "No pudimos cargar esta historia."
              : "Esta historia no está disponible."}
        </h1>
        <Link to="/blog" className="journal-text-link">
          <ArrowLeft size={18} /> Volver a las historias
        </Link>
      </div>
    );
  const related = posts.filter((item) => item.id !== post.id).slice(0, 3);
  return (
    <div className="ocheto-journal">
      <article className="journal-article">
        <Link to="/blog" className="journal-text-link">
          <ArrowLeft size={17} /> Todas las historias
        </Link>
        <header className="journal-article__header">
          <span className="journal-eyebrow">{post.category}</span>
          <h1>{post.title}</h1>
          <p className="journal-article__excerpt">{post.excerpt}</p>
          <div className="journal-meta">
            <span>Por {post.author}</span>
            <span>{formatDate(post.published_at)}</span>
            <span>
              <Clock3 size={14} /> {readingMinutes(post.content)} min de lectura
            </span>
          </div>
        </header>
        <img
          className="journal-article__cover"
          src={imageUrl(post.cover_image)}
          alt={post.title}
        />
        <ArticleBody content={post.content} />
        <footer className="journal-article__footer">
          <span className="journal-handwritten">
            Gracias por compartir esta pausa.
          </span>
          <Link to="/menu" className="journal-text-link">
            ¿Un cafecito? <ArrowUpRight size={18} />
          </Link>
        </footer>
      </article>
      {related.length > 0 && (
        <section className="journal-stories journal-related">
          <div className="journal-section-heading">
            <h2>
              Siempre hay algo más <em>por contar.</em>
            </h2>
            <Link to="/blog" className="journal-text-link">
              Ver todas <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="journal-grid">
            {related.map((item) => (
              <ArticleCard post={item} key={item.id} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
