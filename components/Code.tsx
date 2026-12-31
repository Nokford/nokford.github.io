"use client";
import { Highlight, themes } from "prism-react-renderer";
import { Copy, Check } from "lucide-react";
import { useState } from "react";
export function Copier({ text }: { text: string }) {
  const [state, set] = useState("");
  return (
    <button
      className="copy"
      aria-label="Copy code"
      title="Copy code"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          set("Copied");
        } catch {
          set("Select text to copy");
        }
        setTimeout(() => set(""), 1800);
      }}
    >
      {state ? (
        <span role="status">
          {state} <Check size={14} />
        </span>
      ) : (
        <Copy size={16} />
      )}
    </button>
  );
}
export default function Code({
  source,
  lang = "python",
}: {
  source: string;
  lang?: string;
}) {
  return (
    <div className="code">
      <Copier text={source.trimEnd()} />
      <Highlight code={source.trimEnd()} language={lang} theme={themes.vsDark}>
        {({ tokens, getTokenProps }) => (
          <pre tabIndex={0} role="group" aria-label={lang + " code"}>
            {tokens.map((line, i) => (
              <div key={i}>
                {line.map((token, k) => (
                  <span key={k} {...getTokenProps({ token })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  );
}
