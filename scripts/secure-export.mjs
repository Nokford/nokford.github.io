import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Bind each document to its own Next.js bootstrap scripts. Never ship a shared
// static nonce, and never permit arbitrary inline scripts or string evaluation.
const paths = readdirSync("out", { recursive: true }).filter((p) =>
  p.endsWith(".html"),
);
if (!paths.includes("index.html") || !paths.includes("404.html"))
  throw Error("Missing export");
for (const file of paths) {
  const path = join("out", file);
  const html = readFileSync(path, "utf8");
  const hashes = new Set();
  for (const [, attrs, body] of html.matchAll(
    /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
  )) {
    if (/\bsrc\s*=/i.test(attrs)) {
      if (!/\bsrc="\/_next\/static\//.test(attrs))
        throw Error("Unexpected script source in " + file);
      continue;
    }
    hashes.add(
      "'sha256-" +
        createHash("sha256")
          .update(body.replace(/\r\n?/g, "\n"))
          .digest("base64") +
        "'",
    );
  }
  if (!hashes.size || !html.includes("<head>"))
    throw Error("Review bootstrap format in " + file);
  const policy = [
    "default-src 'self'",
    "script-src 'self' " + [...hashes].join(" "),
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "frame-src 'none'",
    "form-action 'none'",
  ].join("; ");
  const meta =
    '<meta http-equiv="Content-Security-Policy" content="' + policy + '">';
  // Preserve early charset detection even when many hashes are present.
  const head = html.match(/<head>(?:<meta charset="utf-8"\s*\/?>)?/i)[0];
  writeFileSync(path, html.replace(head, head + meta));
}
console.log(
  "Added per-page script hashes to " + paths.length + " HTML documents.",
);
