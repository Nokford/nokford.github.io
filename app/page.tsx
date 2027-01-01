import Link from "next/link";
import { ArrowRight, ArrowUpRight, Terminal } from "lucide-react";
import { docs, github } from "@/lib/pages";
import { Git } from "@/components/Nav";
import Landscape from "@/components/Landscape";
import Graph from "@/components/Graph";
import { Copier } from "@/components/Code";
import Code from "@/components/Code";
import Reveal from "@/components/Reveal";
export default function Home() {
  return (
    <>
      <Reveal select=".note, .story > div > *, .story > :not(div)" />
      <div className="hero">
        <div className="wrap">
          <div className="intro">
            <Link href="/docs/installation" className="eyebrow">
              <i /> Glassbox v0.2.0 <em /> Python ≥ 3.9
            </Link>
            <h1>
              Machine learning,
              <br />
              without the
              <br />
              <span>black box.</span>
            </h1>
            <p>
              Glassbox makes the internal mechanics of machine learning easier
              to understand, explore, and inspect.
            </p>
            <div className="actions">
              <Link className="btn primary" href={docs}>
                Read the docs <ArrowRight size={17} />
              </Link>
              <a
                className="btn"
                href={github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Git />
                GitHub
                <ArrowUpRight size={15} />
              </a>
            </div>
            <div className="install">
              <Terminal size={16} /> <code>python -m pip install .</code>
              <Copier text="python -m pip install ." />
              <Link href="/docs/installation">From source</Link>
            </div>
          </div>
          <Landscape />
        </div>
      </div>
      <div className="wrap">
        <Graph compact />
        <p className="note">
          Select a node to inspect it. The graph mirrors the Python example in
          TypeScript. The landscape illustrates descent on a synthetic loss
          function.
        </p>
        <section className="story">
          <div>
            <div className="eyebrow">01 / Reverse mode</div>
            <h2>Follow a gradient back to its inputs.</h2>
            <p>
              Each scalar remembers its parents and the slope along each edge.
              Use the same input twice and both paths contribute to its
              gradient.
            </p>
            <Link className="go" href="/architecture">
              Explore the architecture <ArrowRight size={16} />
            </Link>
          </div>
          <Code
            source={
              "from glassbox import Value\n\nx = Value(3.0)\ny = x * x + x\ny.backward()\n\nprint(x.grad)  # 3 + 3 + 1 = 7"
            }
          />
        </section>
        <section className="story">
          <div>
            <div className="eyebrow">02 / Training</div>
            <h2>Replay a run. Try another learning rate.</h2>
            <p>
              Save a model state, restore it at an earlier step and record a
              second timeline. Compare both runs in a single HTML file.
            </p>
            <Link className="go" href="/docs/recording">
              Learn about recording <ArrowRight size={16} />
            </Link>
          </div>
          <svg
            className="w-full max-w-full h-auto"
            viewBox="0 0 480 185"
            aria-label="Three timelines branching from one checkpoint"
            role="img"
          >
            <path
              stroke="#bca7ff"
              fill="none"
              strokeWidth="2"
              d="M25 92H438M163 92C254 92 218 30 302 30H438M163 92C254 92 218 154 302 154H438"
            />
            {[25, 71, 117, 163, 302, 348, 394, 438].map((x) => (
              <circle
                key={x}
                cx={x}
                cy="92"
                r={x === 163 ? 9 : 5}
                fill="#dccfff"
              />
            ))}
            {[30, 154].map((y) => (
              <g key={y}>
                {[302, 348, 394, 438].map((x) => (
                  <circle key={x} cx={x} cy={y} r={5} fill="#bca7ff" />
                ))}
              </g>
            ))}
            <text x="120" y="130" fill="#aaa4b9" fontFamily="monospace">
              checkpoint
            </text>
          </svg>
        </section>
        <section className="story">
          <div>
            <div className="eyebrow">03 / Recordings</div>
            <h2>Open a real recording.</h2>
            <p>
              These pages were written by the Python examples, unchanged. Move
              through training step by step and click a number to see where its
              gradient comes from.
            </p>
            <Link className="go" href="/docs/examples">
              How they were made <ArrowRight size={16} />
            </Link>
          </div>
          <div className="recordings">
            {[
              ["moons", "Two moons", "5 neurons, the whole calculation drawn"],
              [
                "digits",
                "Handwritten digits",
                "26 neurons reading 8 by 8 images",
              ],
              [
                "timetravel",
                "Going back",
                "a run that goes wrong, and two other ways on",
              ],
            ].map(([file, name, about]) => (
              <a key={file} href={"/recordings/" + file + ".html"}>
                <b>{name}</b>
                <span>{about}</span>
                <ArrowUpRight size={16} />
              </a>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
