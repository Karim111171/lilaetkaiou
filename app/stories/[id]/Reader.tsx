"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Header from "../../../components/Header";
import type { STORIES } from "../../../lib/stories";
import styles from "./reader.module.css";

export default function Reader({ story }: { story: (typeof STORIES)[number] }) {
  const [page, setPage] = useState(1);
  const touchX = useRef<number | null>(null);

  const turn = useCallback(
    (step: number) => setPage((p) => Math.min(story.pages, Math.max(1, p + step))),
    [story.pages]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") turn(1);
      if (e.key === "ArrowLeft") turn(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [turn]);

  const src = (n: number) => `/histoires/pages/${story.id}/${n}.jpg`;

  return (
    <div className={`container ${styles.screen}`}>
      <Header />

      <div
        className={styles.page}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const move = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(move) > 50) turn(move < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        {/* plain img: the pictures are already sized for the screen */}
        <img className={styles.picture} src={src(page)} alt={`${story.title}, page ${page}`} />
        {/* load the next page in advance */}
        {page < story.pages && <link rel="preload" as="image" href={src(page + 1)} />}
      </div>

      <div className={styles.controls}>
        <button onClick={() => turn(-1)} disabled={page === 1} aria-label="Page précédente">◀</button>
        <span>{page} / {story.pages}</span>
        <button onClick={() => turn(1)} disabled={page === story.pages} aria-label="Page suivante">▶</button>
        <Link href="/stories">Les histoires</Link>
        <a href={story.pdf} download>Télécharger</a>
      </div>
    </div>
  );
}
