"use client";
import { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { motion } from "motion/react";

function loss(x: number, y: number) {
  return (
    0.09 +
    0.64 * (x * x + y * y) +
    2.25 * Math.exp(-5 * (x + 0.72) ** 2 - 4 * (y - 0.13) ** 2) +
    1.55 * Math.exp(-4 * (x - 0.54) ** 2 - 6 * (y + 0.72) ** 2) +
    0.48 * Math.exp(-10 * (x - 0.83) ** 2 - 6 * (y - 0.58) ** 2)
  );
}
function project(x: number, y: number, z = loss(x, y)) {
  return [330 + 155 * (x - y), 309 + 76 * (x + y) - 84 * z] as const;
}
function descent() {
  let x = -0.68,
    y = 0.12;
  return Array.from({ length: 20 }, () => {
    const z = loss(x, y),
      point = { z, p: project(x, y, z).map((v) => +v.toFixed(3)) };
    const h = 0.00001,
      dx = (loss(x + h, y) - z) / h,
      dy = (loss(x, y + h) - z) / h;
    const step = 0.094 / Math.max(1.05, Math.hypot(dx, dy));
    x -= step * dx;
    y -= step * dy;
    return point;
  });
}
const route = descent();
function draw(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d")!;
  canvas.width = 1980;
  canvas.height = 1440;
  c.scale(3, 3);
  function line(a: readonly number[], b: readonly number[]) {
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.lineTo(b[0], b[1]);
    c.stroke();
  }
  c.lineWidth = 0.85;
  c.strokeStyle = "#39383f";
  for (let i = -1; i <= 1.01; i += 0.2) {
    line(project(i, -1, 0), project(i, 1, 0));
    line(project(-1, i, 0), project(1, i, 0));
  }
  c.setLineDash([3, 5]);
  for (const x of [-1, 1])
    for (const y of [-1, 1]) line(project(x, y, 0), project(x, y, 3.3));
  c.setLineDash([]);
  const n = 68,
    s = 2 / n;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const x = i * s - 1,
        y = j * s - 1,
        z = loss(x, y);
      const light = Math.min(
        1,
        0.17 + 0.28 * z + (0.035 * (loss(x + s, y) - z)) / s,
      );
      c.beginPath();
      for (const [a, b] of [
        [x, y],
        [x + s, y],
        [x + s, y + s],
        [x, y + s],
      ])
        c.lineTo(...project(a, b));
      c.closePath();
      c.fillStyle =
        "rgb(" +
        (15 + light * 31) +
        "," +
        (14 + light * 24) +
        "," +
        (21 + light * 50) +
        ")";
      c.fill();
      c.strokeStyle =
        "rgb(" +
        (90 + light * 125) +
        "," +
        (75 + light * 124) +
        "," +
        (140 + light * 115) +
        ")";
      c.lineWidth = 0.64;
      c.stroke();
    }
}
export default function Landscape() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [step, set] = useState(8),
    [running, run] = useState(false);
  useEffect(() => {
    draw(ref.current!);
  }, []);
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => {
      if (step >= 19) run(false);
      else set(step + 1);
    }, 240);
    return () => clearTimeout(id);
  }, [step, running]);
  const {
    p: [x, y],
    z,
  } = route[step];
  return (
    <figure className="land">
      <div className="relative">
        <canvas ref={ref} aria-hidden="true" />
        <svg
          viewBox="0 0 660 480"
          className="absolute inset-0 w-full"
          aria-label="Descent on an illustrative two-parameter loss surface"
        >
          <g fill="#aaa6ba" fontSize="16" fontFamily="monospace">
            <text x="146" y="406">
              θ₂
            </text>
            <text x="492" y="406">
              θ₁
            </text>
          </g>
          <polyline
            points={route
              .slice(0, step + 1)
              .map((a) => a.p.join(","))
              .join(" ")}
            stroke="white"
            fill="none"
            strokeWidth="2.2"
          />
          {route.slice(0, step).map(({ p }, i) => (
            <circle
              cx={p[0]}
              cy={p[1]}
              key={i}
              r="3.5"
              stroke="#382d53"
              fill="#faf8ff"
            />
          ))}
          <g transform={"translate(" + x + " " + y + ")"}>
            <circle r="10" stroke="white" fill="#fff3" />
            <circle r="5" fill="white" />
            <path d="M7 -7l46 -58h30" fill="none" stroke="#fff" />
            <rect
              x="83"
              y="-82"
              width="124"
              height="34"
              rx="4"
              fill="#14141b"
              stroke="#777084"
            />
            <text
              x="96"
              y="-60"
              fontSize="15"
              fontFamily="monospace"
              fill="white"
            >
              L = {z.toFixed(4)}
            </text>
          </g>
        </svg>
      </div>
      <figcaption className="flex items-center gap-3">
        <span>FIG. 01</span> Gradient descent{" "}
        <motion.button
          whileTap={{ scale: 0.93 }}
          aria-label={
            running
              ? "Pause descent"
              : step === 19
                ? "Replay descent"
                : "Play descent"
          }
          onClick={() => {
            if (step === 19) set(0);
            run(!running);
          }}
        >
          {running ? (
            <Pause size={13} />
          ) : step === 19 ? (
            <RotateCcw size={14} />
          ) : (
            <Play size={12} fill="currentColor" />
          )}
        </motion.button>
        <input
          type="range"
          min="0"
          max="19"
          value={step}
          onChange={(e) => {
            run(false);
            set(+e.target.value);
          }}
          aria-label="Descent step"
        />
      </figcaption>
    </figure>
  );
}
