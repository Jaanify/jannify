"use client";

import { useEffect, useMemo, useState } from "react";
import BlogCard from "./blog-card";

const PAGE_SIZE = 6;

export default function BlogListingControls({ posts, categories }) {
  const [activeCategory, setActiveCategory] = useState("All stories");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    const parameters = new URLSearchParams(window.location.search);
    const requestedCategory = parameters.get("category");
    const requestedSearch = parameters.get("search");

    if (categories.includes(requestedCategory)) {
      setActiveCategory(requestedCategory);
    }
    if (requestedSearch) setQuery(requestedSearch);
  }, [categories]);

  const filteredPosts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCategory =
        activeCategory === "All stories" || post.category === activeCategory;
      const searchableText = [
        post.title,
        post.description,
        post.category,
        ...post.tags,
        post.authorName,
      ]
        .join(" ")
        .toLowerCase();
      return (
        matchesCategory &&
        (!normalizedQuery || searchableText.includes(normalizedQuery))
      );
    });
  }, [activeCategory, posts, query]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);

  const changeCategory = (category) => {
    setActiveCategory(category);
    setVisibleCount(PAGE_SIZE);
  };

  const changeQuery = (value) => {
    setQuery(value);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <section className="blog-latest" aria-labelledby="latest-stories">
      <div className="blog-latest-heading">
        <div>
          <span className="eyebrow">The latest</span>
          <h2 id="latest-stories">Stories for feeling closer</h2>
        </div>
        <p>Thoughtful reads for the people who make life feel like yours.</p>
      </div>

      <div className="blog-toolbar">
        <div className="blog-category-list" aria-label="Filter by category">
          {categories.map((category) => (
            <button
              className={`blog-filter-chip${activeCategory === category ? " is-active" : ""}`}
              type="button"
              aria-pressed={activeCategory === category}
              key={category}
              onClick={() => changeCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
        <label className="blog-search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4.2 4.2" />
          </svg>
          <span className="visually-hidden">Search stories</span>
          <input
            type="search"
            value={query}
            onChange={(event) => changeQuery(event.target.value)}
            placeholder="Search stories"
          />
          {query && (
            <button
              className="blog-search-clear"
              type="button"
              onClick={() => changeQuery("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </label>
      </div>

      <p className="blog-results-count" aria-live="polite">
        {filteredPosts.length === 1
          ? "1 story"
          : `${filteredPosts.length} stories`}
        {query && ` for “${query.trim()}”`}
      </p>

      {visiblePosts.length > 0 ? (
        <>
          <div className="blog-card-grid">
            {visiblePosts.map((post) => (
              <BlogCard post={post} key={post.slug} />
            ))}
          </div>
          {visibleCount < filteredPosts.length && (
            <div className="blog-load-more-wrap">
              <button
                className="btn sec"
                type="button"
                onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
              >
                Load more stories
                <span aria-hidden="true"> ↓</span>
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="blog-empty-state">
          <span className="blog-empty-heart" aria-hidden="true">
            ♡
          </span>
          <h3>No stories found just yet</h3>
          <p>Try another search or choose a different topic to explore.</p>
          <button
            className="btn sec sm"
            type="button"
            onClick={() => {
              changeQuery("");
              changeCategory("All stories");
            }}
          >
            See all stories
          </button>
        </div>
      )}
    </section>
  );
}
