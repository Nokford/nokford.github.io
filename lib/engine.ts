export type Scalar = {
  label: string;
  value: number;
  parents: number[];
  local: number[];
  level: number;
};
export function parse(expression: string, a: number, b: number) {
  const tokens = expression.match(/(?:\d+\.?\d*|\.\d+)|[a-z]+|\S/g) ?? [];
  if (tokens.length > 80 || expression.length > 160)
    throw Error("Use a shorter expression.");
  const nodes: Scalar[] = [],
    vars = new Map<string, number>();
  let pos = 0;
  function add(
    label: string,
    value: number,
    parents: number[] = [],
    local: number[] = [],
  ) {
    if (![value, ...local].every(Number.isFinite))
      throw Error("Value or slope is outside the finite real domain.");
    if (nodes.length >= 18) throw Error("This viewer supports up to 18 nodes.");
    nodes.push({
      label,
      value,
      parents,
      local,
      level: Math.max(-1, ...parents.map((i) => nodes[i].level)) + 1,
    });
    return nodes.length - 1;
  }
  function atom(): number {
    const s = tokens[pos++];
    if (s === "a" || s === "b") {
      if (!vars.has(s)) vars.set(s, add(s, s === "a" ? a : b));
      return vars.get(s)!;
    }
    if (s === "-") {
      const i = atom();
      return add("neg", -nodes[i].value, [i], [-1]);
    }
    if (Number.isFinite(Number(s))) return add(s, +s);
    if (s === "(" || ["relu", "tanh", "exp", "log"].includes(s)) {
      if (s !== "(" && tokens[pos++] !== "(")
        throw Error("Add parentheses after " + s + ".");
      const i = expr(0),
        x = nodes[i].value;
      if (tokens[pos++] !== ")") throw Error("Missing closing parenthesis.");
      if (s === "(") return i;
      if (s === "log" && x <= 0) throw Error("log needs a positive input.");
      const y =
        s === "tanh"
          ? Math.tanh(x)
          : s === "relu"
            ? Math.max(0, x)
            : s === "exp"
              ? Math.exp(x)
              : Math.log(x);
      return add(
        s,
        y,
        [i],
        [
          s === "tanh"
            ? 1 - y * y
            : s === "relu"
              ? Number(x > 0)
              : s === "exp"
                ? y
                : 1 / x,
        ],
      );
    }
    throw Error("Expected a, b, a number or a supported function.");
  }
  function expr(min: number): number {
    let i = atom();
    while (true) {
      const op = tokens[pos],
        p = op === "+" || op === "-" ? 1 : op === "*" || op === "/" ? 2 : 0;
      if (p <= min) return i;
      pos++;
      const j = expr(p),
        x = nodes[i].value,
        y = nodes[j].value;
      if (op === "/" && y === 0) throw Error("Cannot divide by zero.");
      i =
        op === "+"
          ? add("+", x + y, [i, j], [1, 1])
          : op === "-"
            ? add("−", x - y, [i, j], [1, -1])
            : op === "*"
              ? add("×", x * y, [i, j], [y, x])
              : add("÷", x / y, [i, j], [1 / y, -x / (y * y)]);
    }
  }
  expr(0);
  if (pos < tokens.length)
    throw Error(
      "Unexpected token “" + tokens[pos] + "”. Use * for multiplication.",
    );
  return nodes;
}
export function reverse(nodes: Scalar[], steps = nodes.length) {
  const grad = nodes.map(() => 0);
  if (steps) grad[nodes.length - 1] = 1;
  for (let i = nodes.length - 1; i >= nodes.length - steps; i--) {
    const node = nodes[i];
    node.parents.forEach((p, k) => {
      grad[p] += grad[i] * node.local[k];
    });
  }
  return grad;
}
export function fmt(x: number) {
  return Number.isFinite(x) ? String(+x.toPrecision(5)) : "overflow";
}

// Full-batch SGD for y = tanh(wx + b) * v + c.
export function train(rate: number) {
  const xs = [-1, -0.5, 0, 0.5, 1];
  let w = 0.4,
    b = 0.1,
    v = 0.2,
    c = -0.3;
  return Array.from({ length: 101 }, (_, step) => {
    const pred = (x: number) => v * Math.tanh(w * x + b) + c;
    let dw = 0,
      db = 0,
      dv = 0,
      dc = 0,
      loss = 0;
    for (const x of xs) {
      const t = Math.tanh(w * x + b),
        e = pred(x) - x,
        d = (2 * e) / xs.length;
      loss += (e * e) / xs.length;
      dw += d * v * (1 - t * t) * x;
      db += d * v * (1 - t * t);
      dv += d * t;
      dc += d;
    }
    const frame = { step, w, b, v, c, loss, outputs: xs.map(pred) };
    w -= rate * dw;
    b -= rate * db;
    v -= rate * dv;
    c -= rate * dc;
    return frame;
  });
}
