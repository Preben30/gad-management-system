import { useAppearance } from "@/hooks/use-appearance";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { Moon, Sun } from "lucide-react";

export function ModeToggle() {
  const { settings, updateSettings } = useAppearance();

  const toggleTheme = () => {
    // Cycle through: light -> dark -> system
    if (settings.theme === "light") {
      updateSettings({ theme: "dark" });
    } else if (settings.theme === "dark") {
      updateSettings({ theme: "system" });
    } else {
      updateSettings({ theme: "light" });
    }
  };

  const isDark =
    settings.theme === "dark" ||
    (settings.theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  return (
    <TooltipProvider disableHoverableContent>
      <Tooltip delayDuration={100}>
        <TooltipTrigger asChild>
          <Button
            className="rounded-full w-8 h-8 bg-primary-foreground/10 text-primary-foreground border-primary-foreground/20 hover:bg-primary-foreground/20"
            variant="outline"
            size="icon"
            onClick={toggleTheme}
          >
            <Sun
              className={`w-[1.2rem] h-[1.2rem] transition-transform ease-in-out duration-500 ${
                isDark ? "rotate-0 scale-100" : "rotate-90 scale-0"
              }`}
            />
            <Moon
              className={`absolute w-[1.2rem] h-[1.2rem] transition-transform ease-in-out duration-500 ${
                isDark ? "-rotate-90 scale-0" : "rotate-0 scale-100"
              }`}
            />
            <span className="sr-only">Switch Theme ({settings.theme})</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          Theme:{" "}
          {settings.theme === "system"
            ? "System"
            : settings.theme === "dark"
            ? "Dark"
            : "Light"}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
