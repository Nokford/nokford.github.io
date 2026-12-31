"use client";
import Link from "next/link";
import { pages } from "@/lib/pages";
import { useState } from "react";
import { List } from "lucide-react";
export default function Sidebar({ slug }: { slug: string }) {
  const [open, toggle] = useState(false);
  return (
    <aside aria-label="Documentation" className="side">
      <button
        className="mobile"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        <List size={18} /> Documentation
      </button>
      <div className={open ? "expanded" : ""}>
        {pages.map(([s, t, g], i) => (
          <div key={s}>
            {g !== pages[i - 1]?.[2] && <strong>{g}</strong>}
            <Link
              onClick={() => toggle(false)}
              href={"/docs/" + s}
              aria-current={slug === s ? "page" : undefined}
            >
              {t}
            </Link>
          </div>
        ))}
      </div>
    </aside>
  );
}
