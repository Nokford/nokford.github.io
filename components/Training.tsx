"use client";
import { useState } from "react";
import { train, fmt } from "@/lib/engine";
import { ChartSpline } from "lucide-react";
export default function Training() {
  const [lr, set] = useState(0.1),
    [step, go] = useState(40);
  const data = train(lr),
    frame = data[step],
    peak = Math.max(...data.map((d) => d.loss));
  const points = data.map((d) => [
    20 + d.step * 6,
    205 - (185 * d.loss) / peak,
  ]);
  return (
    <section className="panel training">
      <div className="bar">
        <ChartSpline />
        <h2>Train a hidden neuron</h2>
      </div>
      <div className="split">
        <div className="editor">
          <p>
            Fit y = x on five points with a 1 → 1 → 1 network. Each step uses
            the full batch.
          </p>
          <code>ŷ = v tanh(wx + b) + c</code>
          <label>
            Learning rate · {lr}
            <input
              type="range"
              min=".01"
              max=".8"
              step=".01"
              value={lr}
              onChange={(e) => set(+e.target.value)}
            />
          </label>
          <label>
            Training step · {step}
            <input
              type="range"
              min={0}
              max={100}
              value={step}
              onChange={(e) => go(+e.target.value)}
            />
          </label>
          <button
            className="go"
            onClick={() => {
              go(0);
              set(0.1);
            }}
          >
            Reset training
          </button>
        </div>
        <div className="p-6 min-w-0">
          <span className="mono">MSE · {fmt(frame.loss)}</span>
          <svg
            className="w-full cursor-crosshair"
            viewBox="0 0 640 230"
            role="img"
            aria-label="Mean squared error over 100 updates"
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              go(
                Math.min(
                  100,
                  Math.max(
                    0,
                    Math.round(
                      (((e.clientX - r.left) * 640) / r.width - 20) / 6,
                    ),
                  ),
                ),
              );
            }}
          >
            {[20, 66, 112, 158, 205].map((y) => (
              <path key={y} stroke="#343439" d={"M20 " + y + "h600"} />
            ))}
            <polyline
              points={points.join(" ")}
              stroke="#bcaafa"
              fill="none"
              strokeWidth="3"
            />
            <path
              d={"M" + points[step][0] + " 20v185"}
              stroke="white"
              strokeDasharray="3 4"
            />
            <circle
              cx={points[step][0]}
              cy={points[step][1]}
              r="6"
              fill="white"
            />
            <text x="20" y="225" fill="#aaa">
              0
            </text>
            <text x="592" y="225" fill="#aaa">
              100
            </text>
          </svg>
          <div className="inspect">
            w {fmt(frame.w)} · b {fmt(frame.b)} · v {fmt(frame.v)} · c{" "}
            {fmt(frame.c)}
          </div>
          <small>Predictions for −1, −0.5, 0, 0.5, 1</small>
          <p className="mono">{frame.outputs.map(fmt).join(" · ")}</p>
        </div>
      </div>
    </section>
  );
}
