import Image from "next/image";
import { resolveBlogImageSrc } from "../lib/blog-utils";

function ArticleImage({ image, alt, caption }) {
  return (
    <figure className="article-inline-figure">
      <div className="article-inline-image">
        <Image
          src={resolveBlogImageSrc(image)}
          alt={alt || ""}
          fill
          sizes="(max-width: 760px) 100vw, 760px"
          unoptimized
        />
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

export default function ArticleContent({ post }) {
  return (
    <div className="article-body">
      <p className="article-intro">{post.intro}</p>
      {post.sections.map((section) => (
        <section
          className="article-section"
          id={section.id}
          key={section.id}
          aria-labelledby={`${section.id}-heading`}
        >
          <h2 id={`${section.id}-heading`}>{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {section.quote && (
            <blockquote className="article-pullquote">
              <span aria-hidden="true">“</span>
              <p>{section.quote}</p>
            </blockquote>
          )}
          {section.list && (
            <div className="article-list-block">
              {section.listTitle && <h3>{section.listTitle}</h3>}
              <ul>
                {section.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
          {section.orderedList && (
            <div className="article-list-block">
              {section.listTitle && <h3>{section.listTitle}</h3>}
              <ol>
                {section.orderedList.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            </div>
          )}
          {section.image && (
            <ArticleImage
              image={section.image}
              alt={section.imageAlt}
              caption={section.caption}
            />
          )}
        </section>
      ))}
      <div className="article-signoff">
        <span aria-hidden="true">♡</span>
        <p>Here&apos;s to making more room for the people who matter.</p>
      </div>
    </div>
  );
}
