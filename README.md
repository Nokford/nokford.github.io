# Glassbox web

A static Next.js App Router site documenting Glassbox 0.1.0. The Python package and the website are independent. There is no backend, telemetry client, external font service or secret configuration required.

## Run locally

Use Node.js 24 LTS and npm. In the directory containing this README run

~~~sh
npm ci
npm run dev
~~~

Open http://localhost:3000. Use Ctrl+K or Cmd+K for documentation search. The install command in the homepage hero is for the separate **Python framework** and requires a copy of that project's source.

## Verify and deploy

~~~sh
npm run audit:dependencies
npm run lint
npm run typecheck
npm test
npm run build
npm run test:export
~~~

The build statically exports to `out/`. Serve the contents at the root of an HTTPS static host with directory indexes and a 404 page. Preserve `_next/`, all route directories, and the .txt navigation payloads. A provider with Node 24 build support can use `npm ci`, build command `npm run build` and publish directory `out`. No Next server is required. Do not use next start or open the HTML over file://.

To test a built site on Windows, run `py -m http.server 3000 --directory out` in the project directory and visit http://localhost:3000. On Linux and macOS use python3 in place of py. If using the static-only archive, run the web server from the extracted web root without the --directory argument.

## Security and production hosting

The Python preview server above is only for local testing. For a public installation use the supplied Caddyfile with a current Caddy 2 release. Run it from the project root after the build. Set SITE_DOMAIN to the bare hostname you control, without a scheme, port or path. The default root is ./out. Set SITE_ROOT to its absolute path when running as a service. Keep the source, credentials and Caddy configuration outside that root.

~~~sh
export SITE_DOMAIN=docs.example.org
caddy validate --config Caddyfile
caddy run --config Caddyfile
~~~

Point the hostname to the host before starting Caddy. Allow inbound ports 80 and 443 and keep Caddy’s certificate storage persistent. Caddy provisions and renews certificates, redirects HTTP to HTTPS and sends HSTS for one year for this hostname. Only enable that policy on a domain that can continue serving HTTPS. Check a normal page and a missing page over HTTPS after deployment. Confirm that HTTP returns a redirect to the same path over HTTPS.

For a managed static host, enable its HTTPS redirect and certificate management. The export includes an _headers file for providers that support this format. On other providers configure the same response headers explicitly. Verify the actual response headers, including on error pages. The static ZIP has no active server configuration of its own.

Use npm run build to include the postbuild step. It hashes the Next.js bootstrap scripts into each page’s Content Security Policy. The response headers add framing restrictions. Inline styles remain enabled for graph layout and math. Avoid host-side HTML rewriting, script injection or automatic optimization that changes scripts after hashing. Run npm run test:export after a build to check the policies and math output.

## Automated checks

Keep .github at the repository root. Enable Actions and Dependabot version updates there. Dependabot proposes weekly npm and GitHub Actions updates for review. The workflow runs on pushes, pull requests, manual dispatches and Mondays. It audits the full lockfile at low severity and above, installs with lifecycle scripts disabled and runs the quality and export checks. The workflow uses read-only repository permissions and does not deploy. Review every dependency change. The npm override keeps the Markdown plugins on the direct KaTeX version. Verify formulas when upgrading and remove the override once upstream versions allow it.

## Maintenance

- Edit the ordered documentation registry and profile URL in `lib/pages.ts`. If a public project URL becomes available, update link labels and the contributing page too. The profile was supplied by the owner. It does not imply a public release or a package on PyPI.
- Add a matching `content/<slug>.mdx` file for each guide. The architecture route uses `content/architecture.mdx`. Use a short opening paragraph and unique level-two headings with plain letters, spaces and hyphens. The sidebar, table of contents, static routes, previous/next links and search index derive from the registry and headings. Rebuild after edits.
- Only compile trusted, locally reviewed MDX. MDX can execute code at build time. Fenced python and bash blocks get highlighting and copying. KaTeX supports inline dollar math and double-dollar display blocks.
- Check examples against the actual Glassbox release before changing version labels or API claims. The documentation tracks the 0.1.0 source in the project repository. No reproducible benchmark suite was supplied.
- Global tokens, fonts and responsive rules live in `app/globals.css`. Reading layouts use `components/manual.css`. Run `npx prettier --write app components lib tests` for formatting.
- `lib/engine.ts` contains an independent expression parser with bounded inputs and reverse-mode derivatives, plus full-batch SGD for a single tanh hidden unit and a linear readout. It accepts a subset of Glassbox operations. It never evaluates user code. The slider indexes the model state before the next update. `components/Diagram.tsx` renders the nodes with React Flow. The hero uses an illustrative analytic surface and finite-difference descent in `components/Landscape.tsx`.
- After changing the graph, test both directions, repeated operands, invalid expressions, restart and individual steps. Check keyboard focus, copy controls, Ctrl+K, mobile navigation, table of contents links, long equations and both training sliders. Use a secure context or localhost for the Clipboard API.

## Dependencies

Next.js, React, strict TypeScript, Tailwind CSS, MDX, KaTeX, React Flow, Motion, Lucide, Prism and locally bundled Geist fonts. Keep package-lock.json under version control. The Glassbox framework is not under an open licence: all rights are reserved. Check dependency licenses when distributing the site.
