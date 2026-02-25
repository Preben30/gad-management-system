import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export function DisplaySettings() {
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState({
    density: "comfortable",
    sidebarPosition: "left",
    compactMode: false,
    showBreadcrumbs: true,
    showPageTitles: true,
    animationsEnabled: true,
    tablePageSize: 10,
    zoom: 100,
  });

  const handleToggle = (key: keyof typeof settings) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSelectChange = (
    key: keyof typeof settings,
    value: string | number
  ) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleZoomChange = (value: number[]) => {
    setSettings((prev) => ({
      ...prev,
      zoom: value[0],
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);

    try {
      // TODO: Replace with actual API call
      // await axios.put(
      //   `${import.meta.env.VITE_PUBLIC_API_URL}/api/settings/display`,
      //   settings,
      //   { withCredentials: true }
      // );

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast.success("Display settings updated successfully");
    } catch (error) {
      console.error("Error updating display settings:", error);
      toast.error("Failed to update display settings");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Density */}
      <div className="space-y-2">
        <Label htmlFor="density">Interface Density</Label>
        <Select
          value={settings.density}
          onValueChange={(value) => handleSelectChange("density", value)}
        >
          <SelectTrigger id="density">
            <SelectValue placeholder="Select density" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="compact">Compact</SelectItem>
            <SelectItem value="comfortable">Comfortable</SelectItem>
            <SelectItem value="spacious">Spacious</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">
          Adjust the spacing and padding throughout the interface
        </p>
      </div>

      <Separator />

      {/* Sidebar Position */}
      <div className="space-y-2">
        <Label htmlFor="sidebarPosition">Sidebar Position</Label>
        <Select
          value={settings.sidebarPosition}
          onValueChange={(value) =>
            handleSelectChange("sidebarPosition", value)
          }
        >
          <SelectTrigger id="sidebarPosition">
            <SelectValue placeholder="Select position" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="left">Left</SelectItem>
            <SelectItem value="right">Right</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">
          Choose which side the navigation sidebar appears on
        </p>
      </div>

      <Separator />

      {/* Table Page Size */}
      <div className="space-y-2">
        <Label htmlFor="tablePageSize">Default Table Page Size</Label>
        <Select
          value={settings.tablePageSize.toString()}
          onValueChange={(value) =>
            handleSelectChange("tablePageSize", parseInt(value))
          }
        >
          <SelectTrigger id="tablePageSize">
            <SelectValue placeholder="Select page size" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="5">5 rows</SelectItem>
            <SelectItem value="10">10 rows</SelectItem>
            <SelectItem value="20">20 rows</SelectItem>
            <SelectItem value="50">50 rows</SelectItem>
            <SelectItem value="100">100 rows</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">
          Number of rows to display per page in tables
        </p>
      </div>

      <Separator />

      {/* Zoom Level */}
      <div className="space-y-4">
        <div>
          <Label htmlFor="zoom">Zoom Level: {settings.zoom}%</Label>
          <p className="text-sm text-muted-foreground mt-1">
            Adjust the overall zoom level of the interface
          </p>
        </div>
        <input
          id="zoom"
          type="range"
          min={75}
          max={150}
          step={5}
          value={settings.zoom}
          onChange={(e) => handleZoomChange([parseInt(e.target.value)])}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>75%</span>
          <span>100%</span>
          <span>150%</span>
        </div>
      </div>

      <Separator />

      {/* Compact Mode */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="compactMode">Compact Mode</Label>
          <p className="text-sm text-muted-foreground">
            Reduce spacing for a more condensed view
          </p>
        </div>
        <Switch
          id="compactMode"
          checked={settings.compactMode}
          onCheckedChange={() => handleToggle("compactMode")}
        />
      </div>

      <Separator />

      {/* Show Breadcrumbs */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="showBreadcrumbs">Show Breadcrumbs</Label>
          <p className="text-sm text-muted-foreground">
            Display navigation breadcrumbs at the top of pages
          </p>
        </div>
        <Switch
          id="showBreadcrumbs"
          checked={settings.showBreadcrumbs}
          onCheckedChange={() => handleToggle("showBreadcrumbs")}
        />
      </div>

      <Separator />

      {/* Show Page Titles */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="showPageTitles">Show Page Titles</Label>
          <p className="text-sm text-muted-foreground">
            Display page titles in the content area
          </p>
        </div>
        <Switch
          id="showPageTitles"
          checked={settings.showPageTitles}
          onCheckedChange={() => handleToggle("showPageTitles")}
        />
      </div>

      <Separator />

      {/* Animations Enabled */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="animationsEnabled">Enable Animations</Label>
          <p className="text-sm text-muted-foreground">
            Show smooth transitions and animations
          </p>
        </div>
        <Switch
          id="animationsEnabled"
          checked={settings.animationsEnabled}
          onCheckedChange={() => handleToggle("animationsEnabled")}
        />
      </div>

      {/* Info Box */}
      <div className="p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-md">
        <p className="text-sm text-blue-900 dark:text-blue-100">
          <strong>Note:</strong> Some display settings may require a page
          refresh to take full effect.
        </p>
      </div>

      {/* Save Button */}
      <div className="flex justify-end pt-4">
        <Button onClick={handleSave} disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Settings
        </Button>
      </div>
    </div>
  );
}
