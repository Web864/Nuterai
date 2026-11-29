import { BarChart3, ClipboardList, Settings, Trophy, Users, type LucideIcon } from "lucide-react";

/** The five Profile destinations, shared by the desktop submenu and the /profile page. */
export type ProfileLink = {
  label: string;
  description: string;
  icon: LucideIcon;
  to: "/community" | "/achievements" | "/settings" | "/profile";
  hash?: "your-plan" | "weekly-summary";
};

export const PROFILE_LINKS: ProfileLink[] = [
  { label: "Community", description: "Feed, friends & activity", icon: Users, to: "/community" },
  { label: "Progress", description: "XP, streaks & badges", icon: Trophy, to: "/achievements" },
  { label: "Settings", description: "Profile, goals & account", icon: Settings, to: "/settings" },
  {
    label: "Your Plan",
    description: "Goal, activity & diet",
    icon: ClipboardList,
    to: "/profile",
    hash: "your-plan",
  },
  {
    label: "Weekly Summary",
    description: "Your last 7 days",
    icon: BarChart3,
    to: "/profile",
    hash: "weekly-summary",
  },
];

/** Routes that belong to the Profile tab (it stays highlighted on all of them). */
export const PROFILE_PATHS = ["/profile", "/community", "/achievements", "/settings", "/u/"];

export function isProfileLinkActive(link: ProfileLink, pathname: string, hash: string) {
  if (link.hash) return pathname === link.to && hash === link.hash;
  return pathname === link.to || pathname.startsWith(`${link.to}/`);
}
