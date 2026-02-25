import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export function NotificationSettings() {
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState({
    // Email Notifications
    emailReports: true,
    emailActivities: true,
    emailReviews: false,
    emailComments: true,
    emailUpdates: true,

    // Push Notifications
    pushReports: false,
    pushActivities: false,
    pushReviews: false,
    pushComments: false,

    // System Notifications
    systemUpdates: true,
    maintenanceAlerts: true,
    securityAlerts: true,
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
      //   `${import.meta.env.VITE_PUBLIC_API_URL}/api/user/notification-settings`,
      //   settings,
      //   { withCredentials: true }
      // );

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast.success("Notification settings updated successfully");
    } catch (error) {
      console.error("Error updating notification settings:", error);
      toast.error("Failed to update notification settings");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Email Notifications */}
      <Card>
        <CardHeader>
          <CardTitle>Email Notifications</CardTitle>
          <CardDescription>
            Manage your email notification preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="emailReports">GAD Reports</Label>
              <p className="text-sm text-muted-foreground">
                Receive notifications when new GAD reports are uploaded
              </p>
            </div>
            <Switch
              id="emailReports"
              checked={settings.emailReports}
              onCheckedChange={() => handleToggle("emailReports")}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="emailActivities">Activities & Plans</Label>
              <p className="text-sm text-muted-foreground">
                Get updates on activity and plan submissions
              </p>
            </div>
            <Switch
              id="emailActivities"
              checked={settings.emailActivities}
              onCheckedChange={() => handleToggle("emailActivities")}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="emailReviews">Reviews & Approvals</Label>
              <p className="text-sm text-muted-foreground">
                Notifications when items need your review
              </p>
            </div>
            <Switch
              id="emailReviews"
              checked={settings.emailReviews}
              onCheckedChange={() => handleToggle("emailReviews")}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="emailComments">Comments & Mentions</Label>
              <p className="text-sm text-muted-foreground">
                Get notified when someone comments or mentions you
              </p>
            </div>
            <Switch
              id="emailComments"
              checked={settings.emailComments}
              onCheckedChange={() => handleToggle("emailComments")}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="emailUpdates">Product Updates</Label>
              <p className="text-sm text-muted-foreground">
                Receive emails about new features and improvements
              </p>
            </div>
            <Switch
              id="emailUpdates"
              checked={settings.emailUpdates}
              onCheckedChange={() => handleToggle("emailUpdates")}
            />
          </div>
        </CardContent>
      </Card>

      {/* Push Notifications */}
      <Card>
        <CardHeader>
          <CardTitle>Push Notifications</CardTitle>
          <CardDescription>
            Manage browser push notification preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="pushReports">GAD Reports</Label>
              <p className="text-sm text-muted-foreground">
                Real-time notifications for new reports
              </p>
            </div>
            <Switch
              id="pushReports"
              checked={settings.pushReports}
              onCheckedChange={() => handleToggle("pushReports")}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="pushActivities">Activities & Plans</Label>
              <p className="text-sm text-muted-foreground">
                Instant updates on activity submissions
              </p>
            </div>
            <Switch
              id="pushActivities"
              checked={settings.pushActivities}
              onCheckedChange={() => handleToggle("pushActivities")}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="pushReviews">Reviews & Approvals</Label>
              <p className="text-sm text-muted-foreground">
                Get notified immediately for review requests
              </p>
            </div>
            <Switch
              id="pushReviews"
              checked={settings.pushReviews}
              onCheckedChange={() => handleToggle("pushReviews")}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="pushComments">Comments & Mentions</Label>
              <p className="text-sm text-muted-foreground">
                Real-time alerts for comments and mentions
              </p>
            </div>
            <Switch
              id="pushComments"
              checked={settings.pushComments}
              onCheckedChange={() => handleToggle("pushComments")}
            />
          </div>
        </CardContent>
      </Card>

      {/* System Notifications */}
      <Card>
        <CardHeader>
          <CardTitle>System Notifications</CardTitle>
          <CardDescription>Important system alerts and updates</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="systemUpdates">System Updates</Label>
              <p className="text-sm text-muted-foreground">
                Notifications about system updates and changes
              </p>
            </div>
            <Switch
              id="systemUpdates"
              checked={settings.systemUpdates}
              onCheckedChange={() => handleToggle("systemUpdates")}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="maintenanceAlerts">Maintenance Alerts</Label>
              <p className="text-sm text-muted-foreground">
                Get notified about scheduled maintenance
              </p>
            </div>
            <Switch
              id="maintenanceAlerts"
              checked={settings.maintenanceAlerts}
              onCheckedChange={() => handleToggle("maintenanceAlerts")}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="securityAlerts">Security Alerts</Label>
              <p className="text-sm text-muted-foreground">
                Critical security notifications (recommended)
              </p>
            </div>
            <Switch
              id="securityAlerts"
              checked={settings.securityAlerts}
              onCheckedChange={() => handleToggle("securityAlerts")}
            />
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Settings
        </Button>
      </div>
    </div>
  );
}
