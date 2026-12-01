import {
  Brain,
  Check,
  Dumbbell,
  HelpCircle,
  Leaf,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Tag,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import heroImage from "@/assets/hero-food.jpg";

/**
 * Animated, decorative graphics for the public pages. Everything is CSS-only
 * (see "Public page visuals" in styles.css): no JS timers, no dependency, and
 * fixed-size boxes so nothing shifts. Each loop is defined so its resting
 * state is the finished picture, which is what reduced-motion users get.
 * Content shown inside is illustrative and labelled as an example.
 */
const idx = (i: number) => ({ ["--i" as string]: i }) as CSSProperties;

/** Slow drifting colour field behind a page header. Purely decorative. */
export function PageAurora() {
  return (
    <div aria-hidden="true" className="pv-aurora">
      <i />
      <i />
      <i />
    </div>
  );
}

function VisualFrame({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div aria-hidden="true" className="pv-frame premium-glass">
      {children}
      <p className="pv-caption">{label ?? "Illustrative example"}</p>
    </div>
  );
}

const MEALS = [
  { name: "Breakfast", item: "Veg omelette and toast", kcal: "380" },
  { name: "Lunch", item: "Daal, rice and salad", kcal: "520" },
  { name: "Dinner", item: "Grilled chicken plate", kcal: "540" },
];

function MealPlanVisual() {
  return (
    <VisualFrame label="Example day. Ask the AI Coach to plan yours.">
      <div className="pv-stack">
        {MEALS.map((m, i) => (
          <div key={m.name} className="pv-row" style={idx(i)}>
            <span className="pv-icon">
              <Utensils className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <b>{m.name}</b>
              <small>{m.item}</small>
            </span>
            <span className="pv-num">{m.kcal} kcal</span>
          </div>
        ))}
      </div>
      <div className="pv-meter">
        <span>Daily target</span>
        <span className="pv-bar">
          <i style={{ ["--pct" as string]: "86%" }} />
        </span>
      </div>
    </VisualFrame>
  );
}

function CalorieVisual() {
  return (
    <VisualFrame label="Example estimate. Review and edit before saving.">
      <div className="pv-photo">
        <img src={heroImage} alt="" width={640} height={480} loading="lazy" decoding="async" />
        <span className="pv-scan" />
        <span className="pv-tag">
          <ScanLine className="h-3.5 w-3.5" /> Photo log
        </span>
      </div>
      <div className="pv-row pv-row-static">
        <span className="pv-icon">
          <Leaf className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <b>520 kcal</b>
          <small>Protein 32g · Carbs 48g · Fat 18g</small>
        </span>
      </div>
    </VisualFrame>
  );
}

function CoachVisual() {
  return (
    <VisualFrame label="Example chat. Coach replies are general guidance.">
      <div className="pv-chat">
        <p className="pv-bubble pv-bubble-user" style={idx(0)}>
          Plan me a high-protein dinner
        </p>
        <p className="pv-typing" style={idx(1)}>
          <i />
          <i />
          <i />
        </p>
        <p className="pv-bubble pv-bubble-coach" style={idx(2)}>
          <Brain className="h-4 w-4 shrink-0 text-primary" />
          Chicken and chana plate with raita. It fits your remaining protein for today.
        </p>
      </div>
    </VisualFrame>
  );
}

const MOVES = ["Goblet squat · 3 × 10", "Push-ups · 3 × 12", "Plank · 3 × 30 s"];

function WorkoutVisual() {
  return (
    <VisualFrame label="Example session. Plans adapt to your equipment.">
      <div className="pv-stack">
        {MOVES.map((m, i) => (
          <div key={m} className="pv-row" style={idx(i)}>
            <span className="pv-icon">
              <Dumbbell className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <b>{m}</b>
              <span className="pv-bar pv-bar-thin">
                <i style={{ ["--pct" as string]: "100%" }} />
              </span>
            </span>
            <span className="pv-check">
              <Check className="h-3.5 w-3.5" />
            </span>
          </div>
        ))}
      </div>
    </VisualFrame>
  );
}

const DESI = ["Roti", "Paratha", "Biryani", "Daal chawal", "Chicken karahi", "Chana", "Raita"];

function DesiVisual() {
  return (
    <VisualFrame label="Familiar foods you can log or plan around.">
      <div className="pv-chips">
        {DESI.map((f, i) => (
          <span key={f} style={idx(i)}>
            {f}
          </span>
        ))}
      </div>
    </VisualFrame>
  );
}

const ORBIT: LucideIcon[] = [Utensils, ScanLine, Brain, Dumbbell, Sparkles];

/** Hub graphic for /features: the five features orbiting one app. */
export function FeaturesOrbit() {
  return (
    <div aria-hidden="true" className="pv-orbit">
      <span className="pv-orbit-core">
        <Leaf className="h-7 w-7" />
      </span>
      {ORBIT.map((Icon, i) => (
        <span key={i} className="pv-orbit-arm" style={idx(i)}>
          <span className="pv-orbit-node">
            <Icon className="h-4 w-4" />
          </span>
        </span>
      ))}
    </div>
  );
}

/** Five-step track for /how-it-works. */
export function StepsTrack({ count = 5 }: { count?: number }) {
  return (
    <div aria-hidden="true" className="pv-track">
      <span className="pv-track-line">
        <i />
      </span>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="pv-track-dot" style={idx(i)}>
          {i + 1}
        </span>
      ))}
    </div>
  );
}

const GLYPHS = { pricing: Tag, faq: HelpCircle, about: Leaf, legal: ShieldCheck };

/** Pulsing icon with rings for pages without a product screen of their own. */
export function PageGlyph({ kind }: { kind: keyof typeof GLYPHS }) {
  const Icon = GLYPHS[kind];
  return (
    <div aria-hidden="true" className="pv-glyph">
      <i />
      <i />
      <span>
        <Icon className="h-8 w-8" />
      </span>
    </div>
  );
}

const FEATURE_VISUALS: Record<string, () => ReactNode> = {
  "ai-meal-planner": MealPlanVisual,
  "ai-calorie-tracker": CalorieVisual,
  "ai-nutrition-coach": CoachVisual,
  "ai-workout-planner": WorkoutVisual,
  "desi-food-calorie-tracker": DesiVisual,
};

export function FeatureVisual({ slug }: { slug: string }) {
  const Visual = FEATURE_VISUALS[slug];
  return Visual ? <Visual /> : null;
}
