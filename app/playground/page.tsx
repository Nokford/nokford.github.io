import Graph from "@/components/Graph";
import Training from "@/components/Training";
export const metadata = { title: "Playground" };
export default function Playground() {
  return (
    <div className="wrap inner">
      <div className="eyebrow">Interactive lab</div>
      <h1>Playground</h1>
      <p>
        Edit the expression, then restart either pass to walk through the
        calculation. Select a node to inspect its local slopes. Both demos run
        independent TypeScript calculations in your browser, without the Python
        runtime.
      </p>
      <Graph />
      <Training />
    </div>
  );
}
