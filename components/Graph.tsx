"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Workflow,
  ArrowUpRight,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { parse, reverse, fmt } from "@/lib/engine";
import Code from "./Code";
const Diagram = dynamic(() => import("./Diagram"), {
  ssr: false,
  loading: () => <p className="p-6">Loading graph…</p>,
});
export default function Graph({ compact = false }: { compact?: boolean }) {
  const [formula, edit] = useState("a * b + 1"),
    [a, A] = useState("2"),
    [b, B] = useState("-3"),
    [back, flip] = useState(false),
    [step, go] = useState(99),
    [picked, pick] = useState(-1);
  let graph, err;
  try {
    if (!a || !b) throw Error("Enter both input values.");
    graph = parse(formula, +a, +b);
  } catch (e) {
    err = (e as Error).message;
  }
  function reset() {
    go(99);
    pick(-1);
  }
  const nodes = graph ?? [],
    n = nodes.length,
    t = Math.min(n, step),
    index = back ? n - t : t - 1,
    active = nodes[picked] ? picked : index,
    node = nodes[active],
    grad = back ? reverse(nodes, t) : null;
  const mode = (
    <div className="segment">
      {["Forward", "Backward"].map((s, i) => (
        <button
          key={s}
          onClick={() => {
            flip(!!i);
            reset();
          }}
          aria-pressed={back === !!i}
        >
          {s}
        </button>
      ))}
    </div>
  );
  return (
    <section className="panel graph">
      <div className="bar">
        <Workflow size={19} />
        <h2>Computational graph</h2>
        {mode}
        {compact && (
          <Link href="/playground" className="go">
            Open playground <ArrowUpRight size={16} />
          </Link>
        )}
      </div>
      <div className="split">
        {compact ? (
          <div className="sample">
            <div className="mono">Python · glassbox</div>
            <Code
              source={
                "from glassbox import Value\n\na, b = Value(2.0), Value(-3.0)\nout = a * b + 1\n" +
                (back
                  ? "out.backward()\nprint(a.grad, b.grad)  # -3.0 2.0"
                  : "print(out.data)  # -5.0")
              }
            />
          </div>
        ) : (
          <div className="editor">
            <label>
              Expression
              <input
                value={formula}
                spellCheck={false}
                maxLength={160}
                onChange={(e) => {
                  edit(e.target.value);
                  reset();
                }}
              />
            </label>
            <small>
              Use a, b, numbers, + − * /, parentheses, tanh, relu, exp and log.
            </small>
            <div className="flex gap-4">
              {[a, b].map((s, i) => (
                <label key={i}>
                  {i ? "b" : "a"}
                  <input
                    type="number"
                    step="any"
                    value={s}
                    onChange={(e) => {
                      (i ? B : A)(e.target.value);
                      reset();
                    }}
                  />
                </label>
              ))}
            </div>
            <label>
              Inspect node
              <select
                value={active}
                disabled={!node}
                onChange={(e) => pick(+e.target.value)}
              >
                {nodes.map((v, i) => (
                  <option value={i} key={i}>
                    {i + 1} · {v.label}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="go"
              onClick={() => {
                A("2");
                B("-3");
                edit("a * b + 1");
                flip(false);
                reset();
              }}
            >
              <RotateCcw size={15} /> Reset example
            </button>
          </div>
        )}
        <div className="flex flex-col min-w-0">
          {node ? (
            <>
              <Diagram
                nodes={nodes}
                count={back ? n : t}
                active={active}
                select={pick}
                grads={grad}
              />
              <div className="inspect" aria-live="polite">
                <strong>
                  #{active + 1} {node.label}
                </strong>{" "}
                {active < t || back ? "value " + fmt(node.value) : "pending"}{" "}
                {grad && " · grad " + fmt(grad[active])}{" "}
                {node.parents.length > 0 &&
                  (back || active < t) &&
                  " · slopes " + node.local.map(fmt).join(", ")}
              </div>
            </>
          ) : (
            <p role="alert" className="m-auto p-6">
              {err}
            </p>
          )}
        </div>
      </div>
      {!compact && node && (
        <div className="steps">
          <button
            aria-label="Restart pass"
            onClick={() => {
              go(1);
              pick(-1);
            }}
          >
            <RotateCcw size={16} />
          </button>
          <button
            disabled={t === 1}
            onClick={() => {
              go(t - 1);
              pick(-1);
            }}
            aria-label="Previous step"
          >
            <ArrowLeft size={16} />
          </button>
          <span>
            Step {t} / {n}
          </span>
          <button
            aria-label="Next step"
            disabled={t === n}
            onClick={() => {
              go(t + 1);
              pick(-1);
            }}
          >
            <ArrowRight size={16} />
          </button>
          <p aria-live="polite">
            {back
              ? "#" +
                (index + 1) +
                " · " +
                (nodes[index].parents
                  .map(
                    (p, k) =>
                      "grad #" +
                      (p + 1) +
                      " += " +
                      fmt(grad![index]) +
                      " × " +
                      fmt(nodes[index].local[k]),
                  )
                  .join(", ") || "Leaf gradient = " + fmt(grad![index]))
              : "#" +
                t +
                " · " +
                nodes[index].label +
                "(" +
                nodes[index].parents
                  .map((i) => fmt(nodes[i].value))
                  .join(", ") +
                ") = " +
                fmt(nodes[index].value)}
          </p>
        </div>
      )}
    </section>
  );
}
