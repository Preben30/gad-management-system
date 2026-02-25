import { useState, useEffect } from "react";

type Theme = "light" | "dark" | "system";
type FontSize = "small" | "medium" | "large" | "x-large";
type FontFamily = "inter" | "roboto" | "opensans" | "lato" | "poppins";

interface AppearanceSettings {
  theme: Theme;
  accentColor: string;
  fontSize: FontSize;
  fontFamily: FontFamily;
}

const STORAGE_KEYS = {
  THEME: "theme",
  ACCENT_COLOR: "accentColor",
  FONT_SIZE: "fontSize",
  FONT_FAMILY: "fontFamily",
} as const;

const FONT_SIZE_MAP: Record<FontSize, string> = {
  small: "14px",
  medium: "16px",
  large: "18px",
  "x-large": "20px",
};

const FONT_FAMILY_MAP: Record<FontFamily, string> = {
  inter: "Inter, sans-serif",
  roboto: "Roboto, sans-serif",
  opensans: "Open Sans, sans-serif",
  lato: "Lato, sans-serif",
  poppins: "Poppins, sans-serif",
};

const ACCENT_COLOR_MAP: Record<
  string,
  { hue: number; saturation: number; lightness: number }
> = {
  blue: { hue: 221, saturation: 83, lightness: 53 },
  green: { hue: 142, saturation: 76, lightness: 36 },
  purple: { hue: 262, saturation: 83, lightness: 58 },
  red: { hue: 0, saturation: 72, lightness: 51 },
  orange: { hue: 25, saturation: 95, lightness: 53 },
  pink: { hue: 330, saturation: 81, lightness: 60 },
};

export function useAppearance() {
  const [settings, setSettings] = useState<AppearanceSettings>(() => {
    if (typeof window === "undefined") {
      return {
        theme: "system",
        accentColor: "blue",
        fontSize: "medium",
        fontFamily: "inter",
      };
    }

    return {
      theme: (localStorage.getItem(STORAGE_KEYS.THEME) as Theme) || "system",
      accentColor: localStorage.getItem(STORAGE_KEYS.ACCENT_COLOR) || "blue",
      fontSize:
        (localStorage.getItem(STORAGE_KEYS.FONT_SIZE) as FontSize) || "medium",
      fontFamily:
        (localStorage.getItem(STORAGE_KEYS.FONT_FAMILY) as FontFamily) ||
        "inter",
    };
  });

  // Apply theme
  useEffect(() => {
    const applyTheme = () => {
      if (settings.theme === "system") {
        const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
          .matches
          ? "dark"
          : "light";
        document.body.className = systemTheme;
        localStorage.setItem(STORAGE_KEYS.THEME, "system");
      } else {
        document.body.className = settings.theme;
        localStorage.setItem(STORAGE_KEYS.THEME, settings.theme);
      }
    };

    applyTheme();

    // Listen for system theme changes
    if (settings.theme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handleChange = () => applyTheme();
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }
  }, [settings.theme]);

  // Apply font size
  useEffect(() => {
    document.documentElement.style.fontSize = FONT_SIZE_MAP[settings.fontSize];
    localStorage.setItem(STORAGE_KEYS.FONT_SIZE, settings.fontSize);
  }, [settings.fontSize]);

  // Apply font family
  useEffect(() => {
    document.documentElement.style.fontFamily =
      FONT_FAMILY_MAP[settings.fontFamily];
    localStorage.setItem(STORAGE_KEYS.FONT_FAMILY, settings.fontFamily);
  }, [settings.fontFamily]);

  // Apply accent color
  useEffect(() => {
    const color =
      ACCENT_COLOR_MAP[settings.accentColor] || ACCENT_COLOR_MAP.blue;
    const root = document.documentElement;

    // Update CSS custom properties for primary color
    root.style.setProperty(
      "--primary",
      `${color.hue} ${color.saturation}% ${color.lightness}%`
    );

    localStorage.setItem(STORAGE_KEYS.ACCENT_COLOR, settings.accentColor);
  }, [settings.accentColor]);

  const updateSettings = (newSettings: Partial<AppearanceSettings>) => {
    setSettings((prev) => ({
      ...prev,
      ...newSettings,
    }));
  };

  const resetToDefaults = () => {
    const defaults: AppearanceSettings = {
      theme: "system",
      accentColor: "blue",
      fontSize: "medium",
      fontFamily: "inter",
    };
    setSettings(defaults);
  };

  return {
    settings,
    updateSettings,
    resetToDefaults,
  };
}
