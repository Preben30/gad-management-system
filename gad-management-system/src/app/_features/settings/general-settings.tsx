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

export function GeneralSettings() {
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState({
    language: "en",
    timezone: "Asia/Manila",
    dateFormat: "MM/DD/YYYY",
    timeFormat: "12h",
    autoSave: true,
    confirmBeforeDelete: true,
    showOnboarding: false,
  });

  const handleToggle = (key: keyof typeof settings) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSelectChange = (key: keyof typeof settings, value: string) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);

    try {
      // TODO: Replace with actual API call
      // await axios.put(
      //   `${import.meta.env.VITE_PUBLIC_API_URL}/api/settings/general`,
      //   settings,
      //   { withCredentials: true }
      // );

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast.success("General settings updated successfully");
    } catch (error) {
      console.error("Error updating general settings:", error);
      toast.error("Failed to update general settings");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Language */}
      <div className="space-y-2">
        <Label htmlFor="language">Language</Label>
        <Select
          value={settings.language}
          onValueChange={(value) => handleSelectChange("language", value)}
        >
          <SelectTrigger id="language">
            <SelectValue placeholder="Select language" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="en">English</SelectItem>
            <SelectItem value="fil">Filipino</SelectItem>
            <SelectItem value="es">Spanish</SelectItem>
            <SelectItem value="zh">Chinese</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">
          Select your preferred language for the application
        </p>
      </div>

      <Separator />

      {/* Timezone */}
      <div className="space-y-2">
        <Label htmlFor="timezone">Timezone</Label>
        <Select
          value={settings.timezone}
          onValueChange={(value) => handleSelectChange("timezone", value)}
        >
          <SelectTrigger id="timezone">
            <SelectValue placeholder="Select timezone" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Asia/Manila">Asia/Manila (PHT)</SelectItem>
            <SelectItem value="Asia/Tokyo">Asia/Tokyo (JST)</SelectItem>
            <SelectItem value="Asia/Singapore">Asia/Singapore (SGT)</SelectItem>
            <SelectItem value="UTC">UTC</SelectItem>
            <SelectItem value="America/New_York">
              America/New York (EST)
            </SelectItem>
            <SelectItem value="America/Los_Angeles">
              America/Los Angeles (PST)
            </SelectItem>
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">
          Set your local timezone for accurate time displays
        </p>
      </div>

      <Separator />

      {/* Date Format */}
      <div className="space-y-2">
        <Label htmlFor="dateFormat">Date Format</Label>
        <Select
          value={settings.dateFormat}
          onValueChange={(value) => handleSelectChange("dateFormat", value)}
        >
          <SelectTrigger id="dateFormat">
            <SelectValue placeholder="Select date format" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
            <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
            <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
            <SelectItem value="MMM DD, YYYY">MMM DD, YYYY</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">
          Choose how dates are displayed throughout the application
        </p>
      </div>

      <Separator />

      {/* Time Format */}
      <div className="space-y-2">
        <Label htmlFor="timeFormat">Time Format</Label>
        <Select
          value={settings.timeFormat}
          onValueChange={(value) => handleSelectChange("timeFormat", value)}
        >
          <SelectTrigger id="timeFormat">
            <SelectValue placeholder="Select time format" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="12h">12-hour (AM/PM)</SelectItem>
            <SelectItem value="24h">24-hour</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">
          Choose between 12-hour or 24-hour time format
        </p>
      </div>

      <Separator />

      {/* Auto Save */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="autoSave">Auto-save</Label>
          <p className="text-sm text-muted-foreground">
            Automatically save your work as you type
          </p>
        </div>
        <Switch
          id="autoSave"
          checked={settings.autoSave}
          onCheckedChange={() => handleToggle("autoSave")}
        />
      </div>

      <Separator />

      {/* Confirm Before Delete */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="confirmBeforeDelete">Confirm Before Delete</Label>
          <p className="text-sm text-muted-foreground">
            Show confirmation dialog before deleting items
          </p>
        </div>
        <Switch
          id="confirmBeforeDelete"
          checked={settings.confirmBeforeDelete}
          onCheckedChange={() => handleToggle("confirmBeforeDelete")}
        />
      </div>

      <Separator />

      {/* Show Onboarding */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="showOnboarding">Show Onboarding</Label>
          <p className="text-sm text-muted-foreground">
            Display onboarding guides for new features
          </p>
        </div>
        <Switch
          id="showOnboarding"
          checked={settings.showOnboarding}
          onCheckedChange={() => handleToggle("showOnboarding")}
        />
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
