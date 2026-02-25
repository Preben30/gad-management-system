import {
  LayoutDashboard,
  NotebookText,
  Users,
  Layers,
  ShoppingCart,
  Package,
  UserCog,
  ChartLine,
  Sparkles,
  ClipboardCheck,
  LucideIcon,
} from "lucide-react";

// Map of menu paths to their icons
export const menuIconMap: Record<string, LucideIcon> = {
  "/": LayoutDashboard,
  "/users": Users,
  "/documents": NotebookText,
  "/assessments": Layers,
  "/chats": ShoppingCart,
  "/gad": Package,
  "/gad/plans": Package,
  "/gad/activities": Package,
  "/gad/ai-generate": Sparkles,
  "/gad/review": ClipboardCheck,
  "/gad/budget-sources": Package,
  "/gad/offices-units": Package,
  "/settings": UserCog,
  "/settings/account": UserCog,
  "/settings/appearance": UserCog,
  "/settings/notifications": UserCog,
  "/settings/display": UserCog,
  "/help-center": ChartLine,
};

// Get icon component by path
export function getMenuIcon(path: string): LucideIcon | null {
  return menuIconMap[path] || null;
}

// Get icon component with fallback
export function getMenuIconWithFallback(
  path: string,
  fallback: LucideIcon = LayoutDashboard
): LucideIcon {
  return menuIconMap[path] || fallback;
}
