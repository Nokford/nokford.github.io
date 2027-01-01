import "@fontsource-variable/geist";
import "@fontsource/geist-mono/400.css";
import "./globals.css";
import { Header, Brand } from "@/components/Nav";
import { docs, github } from "@/lib/pages";
import Link from "next/link";
import { readFileSync } from "node:fs";
import { pages } from "@/lib/pages";
export const metadata = {
  title: {
    default: "Glassbox — Machine learning, without the black box.",
    template: "%s · Glassbox",
  },
  description:
    "Explore reverse-mode differentiation, inspect scalar computation graphs and replay training in Glassbox, a small Python framework.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  const entries = pages.flatMap(([slug, title]) =>
    readFileSync("content/" + slug + ".mdx", "utf8")
      .split(/^## /m)
      .map((text, i) => {
        const [heading, ...rest] = text.trim().split("\n");
        return {
          title: i ? title + " / " + heading : title,
          href:
            "/docs/" +
            slug +
            (i ? "#" + heading.toLowerCase().replaceAll(" ", "-") : ""),
          body: (i ? rest.join(" ") : text).replace(/[`#$*]/g, "").trim(),
        };
      }),
  );
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <Header entries={entries} />
        <main id="main">{children}</main>
        <footer>
          <div className="wrap flex items-center flex-wrap gap-6">
            <Brand />
            <span className="mono mr-auto">v0.2.0</span>
            <Link href={docs}>Docs</Link>
            <Link href="/playground">Playground</Link>
            <a href={github} target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}
