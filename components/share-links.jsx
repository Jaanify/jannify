"use client";

import { useEffect, useState } from "react";

export default function ShareLinks({ title }) {
  const [articleUrl, setArticleUrl] = useState("");

  useEffect(() => {
    setArticleUrl(window.location.href);
  }, []);

  const encodedUrl = encodeURIComponent(articleUrl);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="article-share" aria-label="Share this story">
      <span>Share this story</span>
      <div className="article-share-links">
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Share on Facebook"
        >
          f
        </a>
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Share on LinkedIn"
        >
          in
        </a>
        <a
          href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Share on WhatsApp"
        >
          wa
        </a>
        <a
          href={`mailto:?subject=${encodedTitle}&body=${encodedUrl}`}
          aria-label="Share by email"
        >
          @
        </a>
      </div>
    </div>
  );
}
