import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { BarChart3, ChevronRight, ClipboardList, Settings, UserRound } from "lucide-react";

import { Route as AuthedRoute } from "./route";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { goalsQueryOptions } from "@/features/goals/queries";
import { dateDaysBefore, mealsDateRangeQueryOptions, todayISO } from "@/features/logging/queries";
import { summarizeNutritionWeek } from "@/features/logging/nutrition-summary";
import { PROFILE_LINKS } from "@/components/app/profile-links";

/**
 * Profile hub. Links to the existing Community, Progress and Settings pages, and shows
 * the "Your plan" and "Weekly summary" cards that previously lived on the dashboard
 * (same queries and the same summary helper; only their location changed).
 */
export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [{ title: "Profile — NutriAI" }, { name: "robots", content: "noindex" }],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { userId, user } = AuthedRoute.useRouteContext();
  const goals = useQuery(goalsQueryOptions(userId));
  const today = useMemo(() => todayISO(), []);
  const weekStart = useMemo(() => dateDaysBefore(today, 6), [today]);
  const weeklyMeals = useQuery(mealsDateRangeQueryOptions(userId, weekStart, today));
  const weeklySummary = useMemo(
    () => summarizeNutritionWeek(weeklyMeals.data ?? [], today),
    [today, weeklyMeals.data],
  );
  const g = goals.data;

  // Sidebar/menu links target #your-plan and #weekly-summary; those cards render once
  // goals load, so scroll after that (deferred so router scroll restoration can't win).
  const hash = useRouterState({ select: (s) => s.location.hash });
  const hasGoals = Boolean(g);
  useEffect(() => {
    if (!hasGoals || (hash !== "your-plan" && hash !== "weekly-summary")) return;
    const id = window.setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
    return () => window.clearTimeout(id);
  }, [hash, hasGoals]);

  const pageLinks = PROFILE_LINKS.filter((l) => !l.hash);

  return (
    <div className="min-h-dvh bg-background">
      <header className="safe-top sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-4 sm:px-6">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
            <UserRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl tracking-tight">Profile</h1>
            {user.email ? (
              <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl min-w-0 space-y-5 px-4 py-6 sm:px-6">
        <Card className="overflow-hidden p-1.5">
          <ul>
            {pageLinks.map(({ label, description, icon: Icon, to }) => (
              <li key={label}>
                <Link to={to} className="app-action-row">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                    <Icon className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block font-medium text-foreground">{label}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {description}
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        {g ? (
          <>
            <Card id="your-plan" className="dashboard-panel dashboard-plan-panel app-anchor">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 font-display text-lg">
                  <ClipboardList className="h-5 w-5 text-accent" />
                  Your plan
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <Row label="Goal" value={humanizeGoal(g.fitness_goal)} />
                <Row label="Activity level" value={humanizeActivity(g.activity_level)} />
                <Row label="Diet" value={humanizeDiet(g.diet_preference)} />
                <Row label="Basal metabolic rate" value={`${g.bmr_kcal ?? 0} kcal`} />
              </CardContent>
            </Card>

            <Card
              id="weekly-summary"
              className="dashboard-panel dashboard-plan-panel dashboard-weekly-panel app-anchor"
            >
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 font-display text-lg">
                  <BarChart3 className="h-5 w-5 text-accent" />
                  Weekly summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {weeklySummary.daysLogged > 0 ? (
                  <>
                    <p className="text-sm text-muted-foreground">
                      Average on {weeklySummary.daysLogged} logged{" "}
                      {weeklySummary.daysLogged === 1 ? "day" : "days"}.
                    </p>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      <Row
                        label="Calories"
                        value={`${Math.round(weeklySummary.average.calories)} kcal`}
                      />
                      <Row
                        label="Protein"
                        value={`${Math.round(weeklySummary.average.protein)} g`}
                      />
                      <Row label="Carbs" value={`${Math.round(weeklySummary.average.carbs)} g`} />
                      <Row label="Fat" value={`${Math.round(weeklySummary.average.fat)} g`} />
                    </div>
                    {weeklySummary.mostLoggedFood ? (
                      <Row label="Most logged" value={weeklySummary.mostLoggedFood.name} />
                    ) : null}
                    {weeklySummary.mostLoggedRecipe ? (
                      <Row label="Top recipe" value={weeklySummary.mostLoggedRecipe.name} />
                    ) : null}
                  </>
                ) : (
                  <p className="dashboard-eyebrow">
                    Your weekly nutrition summary will appear after you log a meal.
                  </p>
                )}
                <Button asChild variant="outline" className="rounded-xl">
                  <Link to="/settings">
                    <Settings className="mr-2 h-4 w-4" />
                    Adjust goals
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </>
        ) : goals.isLoading ? null : (
          <Card className="p-6 text-center text-sm text-muted-foreground">
            Your plan and weekly summary appear once onboarding is complete.{" "}
            <Link
              to="/onboarding"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Continue onboarding
            </Link>
          </Card>
        )}
      </main>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-wrap justify-between gap-x-3 gap-y-1 border-b border-border/40 pb-2 last:border-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}

function humanizeGoal(g: string | null): string {
  return (
    {
      lose_weight: "Lose weight",
      maintain: "Maintain weight",
      gain_weight: "Gain weight",
      build_muscle: "Build muscle",
      improve_health: "Improve health",
      boost_energy: "Boost energy",
    }[g ?? ""] ?? "—"
  );
}
function humanizeActivity(a: string | null): string {
  return (
    {
      sedentary: "Sedentary",
      light: "Lightly active",
      moderate: "Moderately active",
      active: "Active",
      very_active: "Very active",
    }[a ?? ""] ?? "—"
  );
}
function humanizeDiet(d: string | null): string {
  return (
    {
      omnivore: "Omnivore",
      vegetarian: "Vegetarian",
      vegan: "Vegan",
      pescatarian: "Pescatarian",
      halal: "Halal",
      kosher: "Kosher",
      keto: "Keto",
      mediterranean: "Mediterranean",
      low_carb: "Low carb",
      high_protein: "High protein",
    }[d ?? ""] ?? "—"
  );
}
