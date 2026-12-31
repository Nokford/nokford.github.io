"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, useEffect } from "react";
import { ArrowUpRight, Search, Menu, X, Command } from "lucide-react";
import { docs, github } from "@/lib/pages";
export function Brand() {
  return (
    <Link className="brand flex items-center gap-2.5" href="/">
      <span aria-hidden="true" />
      Glassbox
    </Link>
  );
}
export function Git() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38v-1.49c-2.23.48-2.7-.95-2.7-.95-.36-.93-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.65-.89-3.65-3.96 0-.88.31-1.59.82-2.15-.08-.2-.35-1.02.08-2.12 0 0 .67-.21 2.2.82a7.7 7.7 0 0 1 4 0c1.53-1.03 2.2-.82 2.2-.82.43 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.08-1.88 3.75-3.66 3.95.29.25.55.74.55 1.49v2.2c0 .21.14.46.55.38A8 8 0 0 0 8 0Z" />
    </svg>
  );
}
export function Header({
  entries,
}: {
  entries: { title: string; href: string; body: string }[];
}) {
  const [menu, toggle] = useState(false),
    [query, set] = useState(""),
    dialog = useRef<HTMLDialogElement>(null),
    path = usePathname();
  function open() {
    set("");
    toggle(false);
    dialog.current?.showModal();
    dialog.current?.querySelector("input")?.focus();
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open();
      }
      if (e.key === "Escape") toggle(false);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const q = query.trim().toLowerCase();
  const hits = entries
    .filter((e) =>
      q
        ? (e.title + " " + e.body).toLowerCase().includes(q)
        : !e.href.includes("#"),
    )
    .sort(
      (a, b) =>
        Number(b.title.toLowerCase().includes(q)) -
        Number(a.title.toLowerCase().includes(q)),
    );
  return (
    <header>
      <div className="wrap flex items-center gap-6">
        <div onClick={() => toggle(false)}>
          <Brand />
        </div>
        <nav className={menu ? "open" : ""}>
          {[
            [docs, "Documentation"],
            ["/playground", "Playground"],
            ["/architecture", "Architecture"],
          ].map(([url, name]) => (
            <Link
              aria-current={
                path.startsWith("/" + url.split("/")[1]) ? "page" : undefined
              }
              href={url}
              key={url}
              onClick={() => toggle(false)}
            >
              {name}
            </Link>
          ))}
          <a
            className="mobile"
            href={github}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub ↗
          </a>
        </nav>
        <button
          className="find flex items-center gap-2 ml-auto"
          onClick={open}
          title="Search docs"
          aria-keyshortcuts="Control+k Meta+k"
        >
          <Search size={16} />
          <span>Search docs</span>
          <span className="sr-only mobile">Search docs</span>
          <kbd aria-hidden="true">
            <Command size={11} /> K
          </kbd>
        </button>
        <a
          className="git flex items-center gap-2"
          href={github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Glassbox on GitHub"
        >
          <Git />
          GitHub
          <ArrowUpRight size={15} />
        </a>
        <button
          className="mobile"
          aria-label="Toggle navigation"
          aria-expanded={menu}
          onClick={() => toggle(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </div>
      <dialog
        ref={dialog}
        aria-label="Search documentation"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="flex items-center gap-3 p-5">
          <Search />
          <input
            aria-label="Search"
            placeholder="Search documentation…"
            className="grow min-w-0"
            value={query}
            onChange={(e) => set(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                // Prevent the restored focus from activating the search launcher.
                e.preventDefault();
                dialog.current?.querySelector("a")?.click();
              }
            }}
          />
          <button
            onClick={() => dialog.current?.close()}
            aria-label="Close search"
          >
            <X />
          </button>
        </div>
        <section>
          {hits.map((e) => {
            const i = Math.max(0, e.body.toLowerCase().indexOf(q) - 30);
            return (
              <Link
                key={e.href}
                onClick={() => dialog.current?.close()}
                href={e.href}
              >
                {e.title}
                <small className="block truncate">
                  {e.body.slice(i, i + 130)}
                </small>
              </Link>
            );
          })}
          {!hits.length && (
            <p className="p-6">No matches. Try “grad” or “Recorder”.</p>
          )}
        </section>
      </dialog>
    </header>
  );
}
