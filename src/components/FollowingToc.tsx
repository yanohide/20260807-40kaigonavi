"use client";

import { useEffect, useRef, useState } from "react";

type Item = { id: string; text: string };

/**
 * スクロールに追随する目次。
 * - 広い画面（1180px 以上）: 本文の左に固定
 * - それより狭い画面: ヘッダー直下の細いバー（タップで開閉）
 * 記事本文（.prose-blog）の中の h2 を見て、読んでいる章を強調する。
 */
export function FollowingToc({ items }: { items: Item[] }) {
  const [activeId, setActiveId] = useState("");
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const sideRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const header = document.querySelector<HTMLElement>(".site-header");
    const body = document.querySelector<HTMLElement>(".article-shell .prose-blog");
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    const update = () => {
      const headerBottom = header?.getBoundingClientRect().bottom ?? 0;
      root.style.setProperty("--toc-header-height", `${headerBottom}px`);

      const line = headerBottom + window.innerHeight * 0.2;
      let current = "";
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= line) current = heading.id;
      }
      setActiveId(current);

      const rect = body?.getBoundingClientRect();
      const reading =
        !!rect &&
        rect.top < headerBottom &&
        rect.bottom > window.innerHeight * 0.4;
      setVisible(reading);
      if (!reading) setOpen(false);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    // スクロール時にヘッダーが縮むため、高さの変化にも合わせる
    const headerObserver = new ResizeObserver(update);
    if (header) headerObserver.observe(header);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      headerObserver.disconnect();
      root.style.removeProperty("--toc-header-height");
    };
  }, [items]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!barRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // 章が多く目次自体がスクロールするとき、現在の章を見える位置に保つ
  useEffect(() => {
    const side = sideRef.current;
    const active = side?.querySelector<HTMLElement>("li.is-active");
    if (!side || !active || side.scrollHeight <= side.clientHeight) return;
    side.scrollTo({
      top: active.offsetTop - side.clientHeight / 2 + active.clientHeight / 2,
      behavior: "smooth",
    });
  }, [activeId]);

  const currentText =
    items.find((item) => item.id === activeId)?.text ?? items[0]?.text;

  const list = (onNavigate?: () => void) => (
    <ol>
      {items.map((item, index) => (
        <li
          key={item.id}
          className={item.id === activeId ? "is-active" : undefined}
        >
          <a
            href={`#${item.id}`}
            aria-current={item.id === activeId ? "location" : undefined}
            onClick={onNavigate}
          >
            <span className="following-toc-number">{index + 1}</span>
            <span>{item.text}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <aside ref={sideRef} className="side-toc" aria-label="追随する目次">
        <p className="side-toc-title">目次</p>
        {list()}
      </aside>
      <div
        ref={barRef}
        className={[
          "header-toc",
          visible && "header-toc--visible",
          open && "header-toc--open",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <button
          type="button"
          className="header-toc-toggle"
          aria-expanded={open}
          aria-controls="header-toc-list"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="header-toc-label">目次</span>
          <span className="header-toc-current">{currentText}</span>
          <span className="header-toc-caret" aria-hidden="true" />
        </button>
        <nav
          id="header-toc-list"
          className="header-toc-panel"
          aria-label="追随する目次"
          hidden={!open}
        >
          {list(() => setOpen(false))}
        </nav>
      </div>
    </>
  );
}
