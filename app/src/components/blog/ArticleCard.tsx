import { ArrowUpRight, Clock3 } from "lucide-react";
import { Link } from "react-router";
import type { BlogPost } from "@/types/content";
import { formatDate, imageUrl, readingMinutes } from "@/lib/content";

export default function ArticleCard({
  post,
  featured = false,
}: {
  post: BlogPost;
  featured?: boolean;
}) {
  return (
    <article
      className={`journal-card ${featured ? "journal-card--featured" : ""}`}
      data-journal-reveal
    >
      <Link
        to={`/blog/${post.slug}`}
        className="journal-card__image"
        aria-label={`Leer ${post.title}`}
      >
        <img
          src={imageUrl(post.cover_image)}
          alt={post.title}
          loading={featured ? "eager" : "lazy"}
        />
        <span className="journal-card__category">{post.category}</span>
        <span className="journal-card__arrow">
          <ArrowUpRight size={23} />
        </span>
      </Link>
      <div className="journal-card__copy">
        <div className="journal-meta">
          <span>{formatDate(post.published_at)}</span>
          <span>
            <Clock3 size={13} /> {readingMinutes(post.content)} min de lectura
          </span>
        </div>
        <Link to={`/blog/${post.slug}`}>
          <h2>{post.title}</h2>
        </Link>
        <p>{post.excerpt}</p>
        <Link to={`/blog/${post.slug}`} className="journal-read">
          Leer la historia <ArrowUpRight size={17} />
        </Link>
      </div>
    </article>
  );
}
