import { Brain, Leaf, ScanLine } from "lucide-react";
import heroImage from "@/assets/hero-food.jpg";

/**
 * Signature hero visual: the real NutriAI logging loop (snap a meal, get an
 * estimate, see macros, hear from the coach) as a looping CSS animation.
 * No JS, no extra dependency. All text is in the DOM from the first paint and
 * the layout is fixed-size, so nothing shifts. With prefers-reduced-motion the
 * loop is replaced by the finished, static state (see .hero-demo in
 * styles.css). Numbers are illustrative and labelled as such.
 */
const MACROS = [
  { label: "Protein", value: "32g", pct: 72, tone: "var(--nutrient-protein)" },
  { label: "Carbs", value: "48g", pct: 58, tone: "var(--nutrient-carbs)" },
  { label: "Fats", value: "18g", pct: 40, tone: "var(--nutrient-fat)" },
];

const DETECTED = ["Salmon", "Grains", "Avocado", "Greens"];

export function HeroDemo() {
  return (
    <figure className="hero-demo relative mx-auto w-full max-w-xl lg:max-w-none">
      <div aria-hidden="true" className="hero-demo-glow" />
      <div className="hero-demo-frame premium-glass">
        <div className="hero-demo-photo">
          <img
            src={heroImage}
            alt="A salmon grain bowl with greens, tomatoes and avocado being scanned by NutriAI"
            width={1600}
            height={1200}
            fetchPriority="high"
            decoding="async"
          />
          <span aria-hidden="true" className="hero-demo-scan" />
          <span className="hero-demo-badge">
            <ScanLine aria-hidden="true" className="h-3.5 w-3.5" /> Photo log
          </span>
          <ul className="hero-demo-chips" aria-label="Foods detected in the example photo">
            {DETECTED.map((food, i) => (
              <li key={food} style={{ ["--i" as string]: i }}>
                {food}
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-demo-panel">
          <div className="hero-demo-kcal">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Leaf aria-hidden="true" className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xl font-semibold leading-none tabular-nums">520 kcal</p>
              <p className="mt-1 text-xs text-muted-foreground">Estimated, edit before saving</p>
            </div>
          </div>
          <dl className="hero-demo-macros">
            {MACROS.map((m, i) => (
              <div key={m.label} style={{ ["--i" as string]: i }}>
                <dt>{m.label}</dt>
                <dd>{m.value}</dd>
                <span className="hero-demo-bar" aria-hidden="true">
                  <i style={{ ["--pct" as string]: `${m.pct}%`, background: m.tone }} />
                </span>
              </div>
            ))}
          </dl>
          <div className="hero-demo-coach">
            <Brain aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <p>Good protein for lunch. Want a lighter dinner to stay on target?</p>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-muted-foreground">
        Illustrative meal. Example estimates, not exact measurements.
      </figcaption>
    </figure>
  );
}
