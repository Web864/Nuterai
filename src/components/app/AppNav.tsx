import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Camera,
  ChevronRight,
  CirclePlus,
  ClipboardList,
  Droplets,
  Dumbbell,
  History,
  House,
  Leaf,
  MessageCircle,
  PenLine,
  UserRound,
  Utensils,
  type LucideProps,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { PROFILE_LINKS, PROFILE_PATHS, isProfileLinkActive } from "@/components/app/profile-links";
import { cn } from "@/lib/utils";

/**
 * Primary app navigation: the same five destinations on every screen size.
 * - Below `lg` (mobile + tablet): icon-only bottom bar; Profile opens /profile.
 * - From `lg` up (desktop): left sidebar with labels; Profile expands an inline submenu.
 * Exactly one of the two is visible at any width. Every destination is an existing
 * route or flow; this component only links to them.
 */

type Icon = ComponentType<LucideProps>;

type SheetAction = {
  label: string;
  description: string;
  icon: Icon;
  go: () => void;
};

const ADD_PATHS = ["/log", "/scan"];

// The Workout page's three existing tabs, shown as the sidebar's Workout submenu.
const WORKOUT_LINKS = [
  { tab: "plans", label: "Plans", icon: ClipboardList },
  { tab: "log", label: "Log", icon: PenLine },
  { tab: "history", label: "History", icon: History },
] as const;

function matches(pathname: string, prefixes: string[]) {
  return prefixes.some((p) =>
    p.endsWith("/") ? pathname.startsWith(p) : pathname === p || pathname.startsWith(`${p}/`),
  );
}

export function AppNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const hash = useRouterState({ select: (s) => s.location.hash });
  const navigate = useNavigate();
  const searchTab = useRouterState({
    select: (s) => (s.location.search as { tab?: string }).tab,
  });
  const logTab = searchTab;
  const [addOpen, setAddOpen] = useState(false);
  useKeyboardOpen();

  const onAdd = matches(pathname, ADD_PATHS);
  // Desktop sidebar: Add expands inline like Profile (the bottom bar keeps its sheet).
  const [addMenuOpen, setAddMenuOpen] = useState(onAdd);
  useEffect(() => {
    if (onAdd) setAddMenuOpen(true);
  }, [onAdd]);

  const onProfile = matches(pathname, PROFILE_PATHS);
  const [profileOpen, setProfileOpen] = useState(onProfile);
  // Opening a Profile destination from anywhere keeps its submenu visible.
  useEffect(() => {
    if (onProfile) setProfileOpen(true);
  }, [onProfile]);

  const onWorkout = matches(pathname, ["/workout"]);
  const [workoutMenuOpen, setWorkoutMenuOpen] = useState(onWorkout);
  useEffect(() => {
    if (onWorkout) setWorkoutMenuOpen(true);
  }, [onWorkout]);

  // Onboarding is a focused, full-screen wizard; keep it free of app navigation.
  if (pathname.startsWith("/onboarding")) return null;

  const homeActive = pathname === "/dashboard";
  const addActive = addOpen || onAdd;
  const addSubActive = {
    meal: pathname === "/log" && logTab !== "water" && logTab !== "weight",
    water: pathname === "/log" && logTab === "water",
    scan: matches(pathname, ["/scan"]),
  };
  const workoutActive = onWorkout;
  const workoutTab = searchTab === "log" || searchTab === "history" ? searchTab : "plans";
  const coachActive = matches(pathname, ["/coach"]);

  const addActions: SheetAction[] = [
    {
      label: "Add Meal",
      description: "Log what you ate",
      icon: Utensils,
      go: () => navigate({ to: "/log" }),
    },
    {
      label: "Add Water",
      description: "Track your hydration",
      icon: Droplets,
      go: () => navigate({ to: "/log", search: { tab: "water" } }),
    },
    {
      label: "Scan Food",
      description: "Photo or barcode",
      icon: Camera,
      go: () => navigate({ to: "/scan" }),
    },
  ];

  return (
    <>
      {/* Mobile + tablet: icon-only bottom bar, attached to the bottom edge */}
      <nav aria-label="Primary" className="app-bottom-nav lg:hidden">
        <div className="app-bottom-nav-bar">
          <BarLink to="/dashboard" label="Home" icon={House} active={homeActive} />
          <button
            type="button"
            aria-label="Add"
            aria-haspopup="dialog"
            aria-expanded={addOpen}
            className={cn("app-bottom-nav-item", addActive && "is-active")}
            onClick={() => setAddOpen(true)}
          >
            <BarIcon icon={CirclePlus} />
          </button>
          <BarLink to="/workout" label="Workout" icon={Dumbbell} active={workoutActive} />
          <BarLink to="/coach" label="Coach" icon={MessageCircle} active={coachActive} />
          <BarLink to="/profile" label="Profile" icon={UserRound} active={onProfile} />
        </div>
      </nav>

      {/* Desktop: left sidebar with labels */}
      <nav aria-label="Primary" className="app-sidebar hidden lg:flex">
        <div className="app-sidebar-brand">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Leaf className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-[1.05rem] font-semibold tracking-tight">NutriAI</span>
        </div>
        <div className="app-sidebar-scroll mt-6 flex flex-col gap-1">
          <SideLink to="/dashboard" label="Home" icon={House} active={homeActive} />
          <button
            type="button"
            aria-expanded={addMenuOpen}
            aria-controls="app-sidebar-add-menu"
            className={cn("app-sidebar-item", onAdd && "is-active")}
            onClick={() => setAddMenuOpen((v) => !v)}
          >
            <CirclePlus className="h-5 w-5 shrink-0" strokeWidth={1.9} aria-hidden="true" />
            <span className="flex-1">Add</span>
            <ChevronRight
              className={cn("app-sidebar-chevron h-4 w-4 shrink-0", addMenuOpen && "is-open")}
              aria-hidden="true"
            />
          </button>
          <div
            id="app-sidebar-add-menu"
            className={cn("app-sidebar-submenu", addMenuOpen && "is-open")}
            inert={!addMenuOpen}
          >
            <ul className="app-sidebar-submenu-inner">
              <li>
                <Link
                  to="/log"
                  search={{ tab: "meal" }}
                  activeOptions={{ includeSearch: true }}
                  aria-current={addSubActive.meal ? "page" : undefined}
                  className={cn("app-sidebar-subitem", addSubActive.meal && "is-active")}
                >
                  <Utensils className="h-4 w-4 shrink-0" strokeWidth={1.9} aria-hidden />
                  <span>Add Meal</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/log"
                  search={{ tab: "water" }}
                  activeOptions={{ includeSearch: true }}
                  aria-current={addSubActive.water ? "page" : undefined}
                  className={cn("app-sidebar-subitem", addSubActive.water && "is-active")}
                >
                  <Droplets className="h-4 w-4 shrink-0" strokeWidth={1.9} aria-hidden />
                  <span>Add Water</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/scan"
                  aria-current={addSubActive.scan ? "page" : undefined}
                  className={cn("app-sidebar-subitem", addSubActive.scan && "is-active")}
                >
                  <Camera className="h-4 w-4 shrink-0" strokeWidth={1.9} aria-hidden />
                  <span>Scan Food</span>
                </Link>
              </li>
            </ul>
          </div>
          <button
            type="button"
            aria-expanded={workoutMenuOpen}
            aria-controls="app-sidebar-workout-menu"
            className={cn("app-sidebar-item", workoutActive && "is-active")}
            onClick={() => setWorkoutMenuOpen((v) => !v)}
          >
            <Dumbbell className="h-5 w-5 shrink-0" strokeWidth={1.9} aria-hidden="true" />
            <span className="flex-1">Workout</span>
            <ChevronRight
              className={cn("app-sidebar-chevron h-4 w-4 shrink-0", workoutMenuOpen && "is-open")}
              aria-hidden="true"
            />
          </button>
          <div
            id="app-sidebar-workout-menu"
            className={cn("app-sidebar-submenu", workoutMenuOpen && "is-open")}
            inert={!workoutMenuOpen}
          >
            <ul className="app-sidebar-submenu-inner">
              {WORKOUT_LINKS.map(({ tab, label, icon: ItemIcon }) => {
                const active = onWorkout && workoutTab === tab;
                return (
                  <li key={tab}>
                    <Link
                      to="/workout"
                      search={{ tab }}
                      aria-current={active ? "page" : undefined}
                      className={cn("app-sidebar-subitem", active && "is-active")}
                    >
                      <ItemIcon className="h-4 w-4 shrink-0" strokeWidth={1.9} aria-hidden />
                      <span>{label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          <SideLink to="/coach" label="Coach" icon={MessageCircle} active={coachActive} />

          <button
            type="button"
            aria-expanded={profileOpen}
            aria-controls="app-sidebar-profile-menu"
            className={cn("app-sidebar-item", onProfile && "is-active")}
            onClick={() => setProfileOpen((v) => !v)}
          >
            <UserRound className="h-5 w-5 shrink-0" strokeWidth={1.9} aria-hidden="true" />
            <span className="flex-1">Profile</span>
            <ChevronRight
              className={cn("app-sidebar-chevron h-4 w-4 shrink-0", profileOpen && "is-open")}
              aria-hidden="true"
            />
          </button>
          <div
            id="app-sidebar-profile-menu"
            className={cn("app-sidebar-submenu", profileOpen && "is-open")}
            inert={!profileOpen}
          >
            <ul className="app-sidebar-submenu-inner">
              {PROFILE_LINKS.map((item) => {
                const active = isProfileLinkActive(item, pathname, hash);
                const ItemIcon = item.icon;
                return (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      hash={item.hash}
                      activeOptions={{ includeHash: true }}
                      aria-current={active ? "page" : undefined}
                      className={cn("app-sidebar-subitem", active && "is-active")}
                    >
                      <ItemIcon className="h-4 w-4 shrink-0" strokeWidth={1.9} aria-hidden />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </nav>

      <ActionSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add"
        description="Log a meal, water or scan food."
        actions={addActions}
      />
    </>
  );
}

type TabPath = "/dashboard" | "/workout" | "/coach" | "/profile";

function BarLink({
  to,
  label,
  icon,
  active,
}: {
  to: TabPath;
  label: string;
  icon: Icon;
  active: boolean;
}) {
  return (
    <Link
      to={to}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={cn("app-bottom-nav-item", active && "is-active")}
    >
      <BarIcon icon={icon} />
    </Link>
  );
}

function BarIcon({ icon: IconCmp }: { icon: Icon }) {
  return (
    <span className="app-bottom-nav-icon">
      <IconCmp className="h-[22px] w-[22px]" strokeWidth={1.9} aria-hidden="true" />
    </span>
  );
}

function SideLink({
  to,
  label,
  icon: IconCmp,
  active,
}: {
  to: TabPath;
  label: string;
  icon: Icon;
  active: boolean;
}) {
  return (
    <Link
      to={to}
      aria-current={active ? "page" : undefined}
      className={cn("app-sidebar-item", active && "is-active")}
    >
      <IconCmp className="h-5 w-5 shrink-0" strokeWidth={1.9} aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
}

function ActionSheet({
  open,
  onClose,
  title,
  description,
  actions,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description: ReactNode;
  actions: SheetAction[];
}) {
  return (
    <Sheet open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <SheetContent side="bottom" className="app-action-sheet">
        <div
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-muted-foreground/25 lg:hidden"
          aria-hidden
        />
        <SheetHeader className="text-left">
          <SheetTitle className="text-lg">{title}</SheetTitle>
          <SheetDescription className="truncate">{description}</SheetDescription>
        </SheetHeader>
        <ul className="mt-4 space-y-1.5">
          {actions.map(({ label, description: desc, icon: IconCmp, go }) => (
            <li key={label}>
              <button
                type="button"
                className="app-action-row"
                onClick={() => {
                  onClose();
                  go();
                }}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                  <IconCmp className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 text-left">
                  <span className="block font-medium text-foreground">{label}</span>
                  <span className="block truncate text-xs text-muted-foreground">{desc}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  );
}

/**
 * Flags `<html data-keyboard="open">` while the on-screen keyboard is up, so the bottom
 * bar can step aside. Uses Capacitor's Keyboard plugin events in the Android app
 * (resize: "body" keeps the visual viewport unchanged there) and the visual viewport
 * in mobile browsers. Presentation only.
 */
function useKeyboardOpen() {
  useEffect(() => {
    const root = document.documentElement;
    const vv = window.visualViewport;
    let nativeOpen = false;
    const apply = () => {
      const vvOpen = vv ? window.innerHeight - vv.height > 150 : false;
      if (nativeOpen || vvOpen) root.dataset.keyboard = "open";
      else delete root.dataset.keyboard;
    };
    const onShow = () => {
      nativeOpen = true;
      apply();
    };
    const onHide = () => {
      nativeOpen = false;
      apply();
    };
    window.addEventListener("keyboardWillShow", onShow);
    window.addEventListener("keyboardWillHide", onHide);
    vv?.addEventListener("resize", apply);
    return () => {
      window.removeEventListener("keyboardWillShow", onShow);
      window.removeEventListener("keyboardWillHide", onHide);
      vv?.removeEventListener("resize", apply);
      delete root.dataset.keyboard;
    };
  }, []);
}
