import React, { useState, useEffect } from "react";
import { ChevronRight, Laptop, Moon, Sun, Search } from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "./ui/scroll-area";
import { useNavigate, useLocation } from "react-router-dom";
import { getMenuList } from "@/lib/menu-list";

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Replace this with your real user role source if available
  const userRole = "Admin";

  // Get menu list with icons
  const menuGroups = React.useMemo(() => {
    return getMenuList(location.pathname, userRole);
  }, [location.pathname, userRole]);

  // Keyboard shortcut to open command menu
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const runCommand = React.useCallback((command: () => unknown) => {
    setOpen(false);
    command();
  }, []);

  // Theme management
  const [, setThemeState] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("theme") || "light";
    }
    return "light";
  });

  const setTheme = (newTheme: string) => {
    setThemeState(newTheme);
    document.body.className = newTheme;
    localStorage.setItem("theme", newTheme);
  };

  return (
    <>
      {/* Trigger Button for Navbar */}
      <Button
        variant="outline"
        className="relative h-9 w-9 p-0 xl:h-10 xl:w-60 xl:justify-start xl:px-3 xl:py-2 bg-primary-foreground/10 text-primary-foreground border-primary-foreground/20 hover:bg-primary-foreground/20"
        onClick={() => setOpen(true)}
      >
        <Search className="h-4 w-4 xl:mr-2" aria-hidden="true" />
        <span className="hidden xl:inline-flex">Search menu...</span>
        <span className="sr-only">Search menu</span>
        <kbd className="pointer-events-none absolute right-1.5 top-2 hidden h-6 select-none items-center gap-1 rounded border border-primary-foreground/30 bg-primary-foreground/20 px-1.5 font-mono text-[10px] font-medium opacity-100 xl:flex text-primary-foreground">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>

      {/* Command Dialog */}
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <ScrollArea className="h-[400px]">
            <CommandEmpty>No results found.</CommandEmpty>

            {/* Menu Groups */}
            {menuGroups.map((group) => (
              <CommandGroup key={group.groupLabel} heading={group.groupLabel}>
                {group.menus.map((menu) => {
                  const IconComponent = menu.icon;

                  // Menu without submenus
                  if (!menu.submenus || menu.submenus.length === 0) {
                    return (
                      <CommandItem
                        key={menu.href}
                        value={menu.label}
                        onSelect={() => {
                          runCommand(() => navigate(menu.href));
                        }}
                      >
                        <IconComponent className="mr-2 h-4 w-4" />
                        <span>{menu.label}</span>
                      </CommandItem>
                    );
                  }

                  // Menu with submenus
                  return (
                    <React.Fragment key={menu.href}>
                      {menu.submenus.map((submenu) => (
                        <CommandItem
                          key={submenu.href}
                          value={`${menu.label} ${submenu.label}`}
                          onSelect={() => {
                            runCommand(() => navigate(submenu.href));
                          }}
                        >
                          <IconComponent className="mr-2 h-4 w-4" />
                          <span>{menu.label}</span>
                          <ChevronRight className="mx-2 h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">
                            {submenu.label}
                          </span>
                        </CommandItem>
                      ))}
                    </React.Fragment>
                  );
                })}
              </CommandGroup>
            ))}

            <CommandSeparator />

            {/* Theme Switcher */}
            <CommandGroup heading="Theme">
              <CommandItem onSelect={() => runCommand(() => setTheme("light"))}>
                <Sun className="mr-2 h-4 w-4" />
                <span>Light</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => setTheme("dark"))}>
                <Moon className="mr-2 h-4 w-4" />
                <span>Dark</span>
              </CommandItem>
              <CommandItem
                onSelect={() => runCommand(() => setTheme("system"))}
              >
                <Laptop className="mr-2 h-4 w-4" />
                <span>System</span>
              </CommandItem>
            </CommandGroup>
          </ScrollArea>
        </CommandList>
      </CommandDialog>
    </>
  );
}
