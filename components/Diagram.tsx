"use client";
import {
  ReactFlow,
  Handle,
  Position,
  Background,
  type NodeProps,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { fmt, type Scalar } from "@/lib/engine";
import { useRef, useState, useEffect } from "react";
type Item = Node<
  {
    vertical: boolean;
    inputs: number;
    label: string;
    value: string;
    grad: string;
    active: boolean;
    choose: () => void;
  },
  "scalar"
>;
function Box({ data }: NodeProps<Item>) {
  return (
    <button
      className={"node " + (data.active ? "focusNode" : "")}
      onClick={data.choose}
    >
      {Array.from({ length: data.inputs }, (_, i) => (
        <Handle
          key={i}
          id={String(i)}
          type="target"
          style={{
            [data.vertical ? "left" : "top"]:
              data.inputs === 1 ? "50%" : i ? "70%" : "30%",
          }}
          position={data.vertical ? Position.Top : Position.Left}
        />
      ))}
      <b>{data.label}</b> {data.value}
      <small>grad {data.grad}</small>
      <Handle
        type="source"
        position={data.vertical ? Position.Bottom : Position.Right}
      />
    </button>
  );
}
const types = { scalar: Box };
export default function Diagram({
  nodes,
  grads,
  active,
  select,
  count,
}: {
  nodes: Scalar[];
  grads: number[] | null;
  active: number;
  select: (i: number) => void;
  count: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, resize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const ro = new ResizeObserver(([entry]) =>
      resize({ w: entry.contentRect.width, h: entry.contentRect.height }),
    );
    ro.observe(ref.current!);
    return () => ro.disconnect();
  }, []);
  const vertical = size.w < 530;
  // Align each operand with its earliest consumer, keeping shared leaves unique.
  const levels = nodes.map((n) => n.level);
  for (let i = nodes.length - 2; i >= 0; i--) {
    levels[i] = Math.min(
      ...nodes.flatMap((m, j) =>
        m.parents.includes(i) ? [levels[j] - 1] : [],
      ),
    );
  }
  const items: Item[] = nodes.map((n, i) => {
    const row = nodes.filter((m, j) => levels[j] === levels[i]);
    const offset = row.indexOf(n) - (row.length - 1) / 2;
    const position = vertical
      ? { x: offset * 158, y: levels[i] * 128 }
      : { x: levels[i] * 218, y: offset * 114 };
    return {
      id: String(i),
      type: "scalar",
      position,
      data: {
        vertical,
        inputs: n.parents.length,
        label: n.label,
        value: i < count ? fmt(n.value) : "…",
        grad: grads ? fmt(grads[i]) : "—",
        active: i === active,
        choose: () => select(i),
      },
    };
  });
  const xs = items.map((o) => o.position.x),
    ys = items.map((o) => o.position.y);
  const width = Math.max(...xs) - Math.min(...xs) + 138,
    height = Math.max(...ys) - Math.min(...ys) + 75;
  const zoom = Math.max(
    0.82,
    Math.min(1.13, (size.w - 40) / width, (size.h - 48) / height),
  );
  const w = Math.max(size.w, width * zoom + 38),
    h = Math.max(size.h, height * zoom + 46);
  const viewport = {
    zoom,
    x: (w - width * zoom) / 2 - Math.min(...xs) * zoom,
    y: (h - height * zoom) / 2 - Math.min(...ys) * zoom,
  };
  const edges = nodes.flatMap((n, i) =>
    n.parents.map((p, k) => ({
      id: i + "-" + k,
      source: String(p),
      target: String(i),
      targetHandle: String(k),
      animated: i === active || p === active,
      style: {
        stroke: i === active || p === active ? "#cebbff" : "#80788e",
        strokeWidth: 1.6,
      },
      ...(grads ? { markerStart: "reverse" } : { markerEnd: "arrow" }),
    })),
  );
  return (
    <div ref={ref} className={grads ? "flow back" : "flow"}>
      <svg width="0" height="0">
        <defs>
          {["arrow", "reverse"].map((id, i) => (
            <marker
              id={id}
              key={id}
              markerWidth="7"
              markerHeight="7"
              refX={i ? 0 : 6}
              refY="3"
              orient="auto"
            >
              <path d={i ? "M6 0L0 3L6 6" : "M0 0L6 3L0 6"} fill="#c6b5ec" />
            </marker>
          ))}
        </defs>
      </svg>
      {size.w > 0 && (
        <div style={{ width: w, height: h }}>
          <ReactFlow
            key={
              String(vertical) + nodes.map((n) => n.parents.join()).join(";")
            }
            nodes={items}
            edges={edges}
            viewport={viewport}
            preventScrolling={false}
            minZoom={0.12}
            maxZoom={1.18}
            nodeTypes={types}
            nodesDraggable={false}
            nodesConnectable={false}
            nodesFocusable={false}
            edgesFocusable={false}
            zoomOnScroll={false}
            panOnDrag={false}
            zoomOnPinch={false}
            zoomOnDoubleClick={false}
            elementsSelectable={false}
            proOptions={{ hideAttribution: true }}
          >
            <Background gap={17} color="#44414e" size={1} />
          </ReactFlow>
        </div>
      )}
    </div>
  );
}
