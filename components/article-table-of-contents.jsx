export default function ArticleTableOfContents({ sections }) {
  return (
    <nav className="article-toc" aria-label="On this page">
      <span className="article-toc-eyebrow">On this page</span>
      <ol>
        {sections.map((section, index) => (
          <li key={section.id}>
            <a href={`#${section.id}`}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              {section.heading}
            </a>
          </li>
        ))}
      </ol>
      <a className="article-toc-top" href="#article-top">
        Back to the beginning ↑
      </a>
    </nav>
  );
}
