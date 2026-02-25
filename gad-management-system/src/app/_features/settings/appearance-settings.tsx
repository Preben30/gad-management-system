import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Loader2, Sun, Moon, Monitor, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useAppearance } from "@/hooks/use-appearance";

export function AppearanceSettings() {
  const [isLoading, setIsLoading] = useState(false);
  const { settings, updateSettings, resetToDefaults } = useAppearance();

  const handleChange = (key: keyof typeof settings, value: string) => {
    updateSettings({ [key]: value });
  };

  const handleSave = async () => {
    setIsLoading(true);

    try {
      // TODO: Replace with actual API call to save to backend
      // await axios.put(
      //   `${import.meta.env.VITE_PUBLIC_API_URL}/api/settings/appearance`,
      //   settings,
      //   { withCredentials: true }
      // );

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500));

      toast.success("Appearance settings saved successfully");
    } catch (error) {
      console.error("Error saving appearance settings:", error);
      toast.error("Failed to save appearance settings");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    resetToDefaults();
    toast.success("Appearance settings reset to defaults");
  };

  return (
    <div className="space-y-6">
      {/* Theme */}
      <div className="space-y-4">
        <div>
          <Label>Theme</Label>
          <p className="text-sm text-muted-foreground mt-1">
            Select your preferred color scheme
          </p>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => handleChange("theme", "light")}
            className={`flex flex-col items-center justify-between rounded-md border-2 p-4 hover:bg-accent hover:text-accent-foreground ${
              settings.theme === "light" ? "border-primary" : "border-muted"
            }`}
          >
            <Sun className="mb-3 h-6 w-6" />
            <span>Light</span>
          </button>
          <button
            type="button"
            onClick={() => handleChange("theme", "dark")}
            className={`flex flex-col items-center justify-between rounded-md border-2 p-4 hover:bg-accent hover:text-accent-foreground ${
              settings.theme === "dark" ? "border-primary" : "border-muted"
            }`}
          >
            <Moon className="mb-3 h-6 w-6" />
            <span>Dark</span>
          </button>
          <button
            type="button"
            onClick={() => handleChange("theme", "system")}
            className={`flex flex-col items-center justify-between rounded-md border-2 p-4 hover:bg-accent hover:text-accent-foreground ${
              settings.theme === "system" ? "border-primary" : "border-muted"
            }`}
          >
            <Monitor className="mb-3 h-6 w-6" />
            <span>System</span>
          </button>
        </div>
      </div>

      <Separator />

      {/* Accent Color */}
      <div className="space-y-4">
        <div>
          <Label>Accent Color</Label>
          <p className="text-sm text-muted-foreground mt-1">
            Choose the accent color for buttons and highlights
          </p>
        </div>
        <div className="grid grid-cols-6 gap-3">
          {[
            { value: "blue", color: "bg-blue-500", label: "Blue" },
            { value: "green", color: "bg-green-500", label: "Green" },
            { value: "purple", color: "bg-purple-500", label: "Purple" },
            { value: "red", color: "bg-red-500", label: "Red" },
            { value: "orange", color: "bg-orange-500", label: "Orange" },
            { value: "pink", color: "bg-pink-500", label: "Pink" },
          ].map((color) => (
            <button
              key={color.value}
              type="button"
              onClick={() => handleChange("accentColor", color.value)}
              className={`group relative flex flex-col items-center gap-2 p-2 rounded-md hover:bg-accent transition-colors ${
                settings.accentColor === color.value ? "bg-accent" : ""
              }`}
              title={color.label}
            >
              <div
                className={`w-10 h-10 rounded-full ${color.color} ${
                  settings.accentColor === color.value
                    ? "ring-2 ring-offset-2 ring-primary"
                    : "ring-1 ring-gray-200 dark:ring-gray-700"
                }`}
              />
              <span className="text-xs">{color.label}</span>
            </button>
          ))}
        </div>
      </div>

      <Separator />

      {/* Font Size */}
      <div className="space-y-2">
        <Label htmlFor="fontSize">Font Size</Label>
        <Select
          value={settings.fontSize}
          onValueChange={(value) => handleChange("fontSize", value)}
        >
          <SelectTrigger id="fontSize">
            <SelectValue placeholder="Select font size" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="small">Small</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="large">Large</SelectItem>
            <SelectItem value="x-large">Extra Large</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">
          Adjust the base font size for better readability
        </p>
      </div>

      <Separator />

      {/* Font Family */}
      <div className="space-y-2">
        <Label htmlFor="fontFamily">Font Family</Label>
        <Select
          value={settings.fontFamily}
          onValueChange={(value) => handleChange("fontFamily", value)}
        >
          <SelectTrigger id="fontFamily">
            <SelectValue placeholder="Select font family" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="inter" style={{ fontFamily: "Inter" }}>
              Inter
            </SelectItem>
            <SelectItem value="roboto" style={{ fontFamily: "Roboto" }}>
              Roboto
            </SelectItem>
            <SelectItem value="opensans" style={{ fontFamily: "Open Sans" }}>
              Open Sans
            </SelectItem>
            <SelectItem value="lato" style={{ fontFamily: "Lato" }}>
              Lato
            </SelectItem>
            <SelectItem value="poppins" style={{ fontFamily: "Poppins" }}>
              Poppins
            </SelectItem>
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">
          Choose your preferred font for the interface
        </p>
      </div>

      {/* Preview */}
      <div className="p-4 border rounded-lg space-y-2 bg-muted/50">
        <h4 className="text-sm font-semibold">Live Preview</h4>
        <p className="text-sm text-muted-foreground">
          Changes are applied instantly. You can see your customizations in
          action.
        </p>
        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Heading</p>
            <h3 className="text-lg font-semibold">Sample Heading</h3>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Body Text</p>
            <p className="text-sm">This is sample body text for preview.</p>
          </div>
        </div>
        <div className="pt-2">
          <Button variant="secondary" size="sm" className="w-full">
            Sample Button
          </Button>
        </div>
      </div>

      {/* Info Alert */}
      <div className="p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-md">
        <p className="text-sm text-blue-900 dark:text-blue-100">
          <strong>Note:</strong> Theme, font size, and font family changes are
          applied instantly. Click "Save Settings" to persist these changes to
          your account.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={handleReset}>
          <RotateCcw className="mr-2 h-4 w-4" />
          Reset to Defaults
        </Button>
        <Button onClick={handleSave} disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Settings
        </Button>
      </div>
    </div>
  );
}
