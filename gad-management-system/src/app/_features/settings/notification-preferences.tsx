import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export function NotificationPreferences() {
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState({
    // Desktop Notifications
    desktopEnabled: true,
    desktopSound: true,
    desktopPreview: true,

    // Email Digest
    dailyDigest: true,
    weeklyDigest: false,
    monthlyDigest: false,

    // Quiet Hours
    quietHoursEnabled: false,
    quietHoursStart: "22:00",
    quietHoursEnd: "08:00",

    // Do Not Disturb
    doNotDisturb: false,
  });

  const handleToggle = (key: keyof typeof settings) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);

    try {
      // TODO: Replace with actual API call
      // await axios.put(
      //   `${import.meta.env.VITE_PUBLIC_API_URL}/api/settings/notification-preferences`,
      //   settings,
      //   { withCredentials: true }
      // );

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast.success("Notification preferences updated successfully");
    } catch (error) {
      console.error("Error updating notification preferences:", error);
      toast.error("Failed to update notification preferences");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Desktop Notifications */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Desktop Notifications</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="desktopEnabled">
                Enable Desktop Notifications
              </Label>
              <p className="text-sm text-muted-foreground">
                Show notifications on your desktop
              </p>
            </div>
            <Switch
              id="desktopEnabled"
              checked={settings.desktopEnabled}
              onCheckedChange={() => handleToggle("desktopEnabled")}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="desktopSound">Notification Sound</Label>
              <p className="text-sm text-muted-foreground">
                Play sound for desktop notifications
              </p>
            </div>
            <Switch
              id="desktopSound"
              checked={settings.desktopSound}
              onCheckedChange={() => handleToggle("desktopSound")}
              disabled={!settings.desktopEnabled}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="desktopPreview">Show Preview</Label>
              <p className="text-sm text-muted-foreground">
                Display message preview in notifications
              </p>
            </div>
            <Switch
              id="desktopPreview"
              checked={settings.desktopPreview}
              onCheckedChange={() => handleToggle("desktopPreview")}
              disabled={!settings.desktopEnabled}
            />
          </div>
        </div>
      </div>

      <Separator className="my-6" />

      {/* Email Digest */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Email Digest</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="dailyDigest">Daily Digest</Label>
              <p className="text-sm text-muted-foreground">
                Receive a daily summary of activities
              </p>
            </div>
            <Switch
              id="dailyDigest"
              checked={settings.dailyDigest}
              onCheckedChange={() => handleToggle("dailyDigest")}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="weeklyDigest">Weekly Digest</Label>
              <p className="text-sm text-muted-foreground">
                Receive a weekly summary every Monday
              </p>
            </div>
            <Switch
              id="weeklyDigest"
              checked={settings.weeklyDigest}
              onCheckedChange={() => handleToggle("weeklyDigest")}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="monthlyDigest">Monthly Digest</Label>
              <p className="text-sm text-muted-foreground">
                Receive a monthly summary at the end of each month
              </p>
            </div>
            <Switch
              id="monthlyDigest"
              checked={settings.monthlyDigest}
              onCheckedChange={() => handleToggle("monthlyDigest")}
            />
          </div>
        </div>
      </div>

      <Separator className="my-6" />

      {/* Quiet Hours */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Quiet Hours</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="quietHoursEnabled">Enable Quiet Hours</Label>
              <p className="text-sm text-muted-foreground">
                Mute notifications during specified hours
              </p>
            </div>
            <Switch
              id="quietHoursEnabled"
              checked={settings.quietHoursEnabled}
              onCheckedChange={() => handleToggle("quietHoursEnabled")}
            />
          </div>

          {settings.quietHoursEnabled && (
            <>
              <Separator />
              <div className="p-4 bg-muted rounded-lg space-y-2">
                <p className="text-sm text-muted-foreground">
                  Quiet hours: {settings.quietHoursStart} -{" "}
                  {settings.quietHoursEnd}
                </p>
                <p className="text-xs text-muted-foreground">
                  Contact your administrator to change quiet hours schedule
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      <Separator className="my-6" />

      {/* Do Not Disturb */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Do Not Disturb</h3>
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="doNotDisturb">Do Not Disturb Mode</Label>
            <p className="text-sm text-muted-foreground">
              Temporarily disable all notifications
            </p>
          </div>
          <Switch
            id="doNotDisturb"
            checked={settings.doNotDisturb}
            onCheckedChange={() => handleToggle("doNotDisturb")}
          />
        </div>
        {settings.doNotDisturb && (
          <div className="mt-4 p-4 bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800 rounded-md">
            <p className="text-sm text-orange-900 dark:text-orange-100">
              All notifications are currently muted. You won't receive any
              alerts until you disable Do Not Disturb mode.
            </p>
          </div>
        )}
      </div>

      {/* Save Button */}
      <div className="flex justify-end pt-4">
        <Button onClick={handleSave} disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Preferences
        </Button>
      </div>
    </div>
  );
}
