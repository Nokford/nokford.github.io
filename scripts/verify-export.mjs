import { strict as assert } from "node:assert";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
const read = (path) => readFileSync(path, "utf8");
const pages = readdirSync("out", { recursive: true }).filter((p) =>
  p.endsWith(".html"),
);
assert(pages.includes("index.html") && pages.includes("404.html"));
for (const file of pages) {
  const body = read("out/" + file);
  const policy = body.match(
    /<meta http-equiv="Content-Security-Policy" content="([^"]+)">/,
  )?.[1];
  assert(policy && body.indexOf(policy) < body.indexOf("<script"), file);
  const scriptPolicy = policy
    .split(";")
    .find((rule) => rule.trim().startsWith("script-src "));
  assert(
    scriptPolicy &&
      !scriptPolicy.includes("unsafe-") &&
      scriptPolicy.includes("'self'"),
    file,
  );
  for (const [, attrs, text] of body.matchAll(
    /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
  )) {
    if (attrs.includes("src=")) assert.match(attrs, /src="\/_next\/static\//);
    else
      assert(
        scriptPolicy.includes(
          "'sha256-" +
            createHash("sha256")
              .update(text.replace(/\r\n?/g, "\n"))
              .digest("base64") +
            "'",
        ),
        file,
      );
  }
  assert(!body.includes('class="katex-error"'), file);
}
assert(read("out/docs/autodiff/index.html").includes('class="katex"'));
const headers = read("out/_headers");
const config = read("Caddyfile");
for (const required of [
  "Strict-Transport-Security",
  "Content-Security-Policy",
  "X-Content-Type-Options",
  "X-Frame-Options",
  "Referrer-Policy",
  "Permissions-Policy",
]) {
  const value = headers
    .split("\n")
    .find((l) => l.trim().startsWith(required + ":"))
    ?.split(": ")[1];
  assert(
    value && config.includes(required) && config.includes(value),
    required,
  );
}
console.log(
  "Verified policies on " +
    pages.length +
    " HTML documents and both header configurations.",
);
