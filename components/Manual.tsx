import "katex/dist/katex.min.css";
import "./manual.css";
import { readFileSync } from "node:fs";
import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import Link from "next/link";
import { pages } from "@/lib/pages";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Code from "./Code";
import Graph from "./Graph";
import type { ReactElement } from "react";
import Sidebar from "./Sidebar";
export default async function Manual({ slug }: { slug: string }) {
  const source = readFileSync("content/" + slug + ".mdx", "utf8");
  const { default: Content } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex, rehypeSlug],
  });
  const i = pages.findIndex((p) => p[0] === slug),
    arch = i < 0;
  const prev = pages[i - 1],
    next = pages[i + 1];
  const toc = source
    .split(/^## /m)
    .slice(1)
    .map((t) => t.split("\n")[0]);
  return (
    <div className={"wrap manual " + (arch ? "architecture" : "")}>
      {!arch && <Sidebar slug={slug} />}
      <article>
        <div className="eyebrow">
          {arch ? "Design notes" : pages[i][2]} / v0.2.0
        </div>
        <h1>{arch ? "Architecture" : pages[i][1]}</h1>
        <Content
          components={{
            Graph,
            a: ({ href, children }) => (
              <a
                href={href}
                {...(href?.startsWith("https://")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                {children}
              </a>
            ),
            pre: ({ children }) => {
              const props = (
                children as ReactElement<{
                  className?: string;
                  children: string;
                }>
              ).props;
              return (
                <Code
                  source={props.children}
                  lang={props.className?.slice(9)}
                />
              );
            },
          }}
        />
        <div className="pager">
          {prev && (
            <Link href={"/docs/" + prev[0]}>
              <small>Previous</small>
              <span>
                <ArrowLeft size={15} />
                {prev[1]}
              </span>
            </Link>
          )}
          {next && (
            <Link href={"/docs/" + next[0]}>
              <small>{arch ? "Documentation" : "Next"}</small>
              <span>
                {next[1]}
                <ArrowRight size={15} />
              </span>
            </Link>
          )}
        </div>
      </article>
      <aside aria-label="On this page" className="toc">
        <strong>On this page</strong>
        {toc.map((t) => (
          <a key={t} href={"#" + t.toLowerCase().replaceAll(" ", "-")}>
            {t}
          </a>
        ))}
      </aside>
    </div>
  );
}
