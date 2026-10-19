import ReactMarkdown from "react-markdown";
import { imageUrl, safeHref } from "@/lib/content";

export default function ArticleBody({ content }: { content: string }) {
  return (
    <div className="journal-prose">
      <ReactMarkdown
        skipHtml
        components={{
          a: ({ href, children }) => (
            <a
              href={safeHref(href ?? "", "/blog")}
              target={href?.startsWith("https:") ? "_blank" : undefined}
              rel="noopener noreferrer"
            >
              {children}
            </a>
          ),
          img: ({ src, alt }) => (
            <figure>
              <img
                src={imageUrl(typeof src === "string" ? src : "")}
                alt={alt ?? ""}
                loading="lazy"
              />
              {alt && <figcaption>{alt}</figcaption>}
            </figure>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
