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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export function AccountSettings() {
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState({
    emailVisibility: "private",
    profileVisibility: "team",
    showActivity: true,
    allowSearch: true,
    dataCollection: true,
    marketingEmails: false,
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
      //   `${import.meta.env.VITE_PUBLIC_API_URL}/api/settings/account`,
      //   settings,
      //   { withCredentials: true }
      // );

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast.success("Account settings updated successfully");
    } catch (error) {
      console.error("Error updating account settings:", error);
      toast.error("Failed to update account settings");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeactivateAccount = async () => {
    try {
      // TODO: Replace with actual API call
      // await axios.post(
      //   `${import.meta.env.VITE_PUBLIC_API_URL}/api/account/deactivate`,
      //   {},
      //   { withCredentials: true }
      // );

      toast.success("Account deactivated. You will be logged out.");
      // Redirect to login after deactivation
    } catch (error) {
      console.error("Error deactivating account:", error);
      toast.error("Failed to deactivate account");
    }
  };

  const handleDeleteAccount = async () => {
    try {
      // TODO: Replace with actual API call
      // await axios.delete(
      //   `${import.meta.env.VITE_PUBLIC_API_URL}/api/account`,
      //   { withCredentials: true }
      // );

      toast.success("Account deleted successfully");
      // Redirect to login after deletion
    } catch (error) {
      console.error("Error deleting account:", error);
      toast.error("Failed to delete account");
    }
  };

  return (
    <div className="space-y-6">
      {/* Email Visibility */}
      <div className="space-y-2">
        <Label htmlFor="emailVisibility">Email Visibility</Label>
        <Select
          value={settings.emailVisibility}
          onValueChange={(value) =>
            handleSelectChange("emailVisibility", value)
          }
        >
          <SelectTrigger id="emailVisibility">
            <SelectValue placeholder="Select visibility" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="public">Public</SelectItem>
            <SelectItem value="team">Team Only</SelectItem>
            <SelectItem value="private">Private</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">
          Control who can see your email address
        </p>
      </div>

      <Separator />

      {/* Profile Visibility */}
      <div className="space-y-2">
        <Label htmlFor="profileVisibility">Profile Visibility</Label>
        <Select
          value={settings.profileVisibility}
          onValueChange={(value) =>
            handleSelectChange("profileVisibility", value)
          }
        >
          <SelectTrigger id="profileVisibility">
            <SelectValue placeholder="Select visibility" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="public">Public</SelectItem>
            <SelectItem value="team">Team Only</SelectItem>
            <SelectItem value="private">Private</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">
          Control who can view your profile information
        </p>
      </div>

      <Separator />

      {/* Show Activity */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="showActivity">Show Activity Status</Label>
          <p className="text-sm text-muted-foreground">
            Display your online/offline status to other users
          </p>
        </div>
        <Switch
          id="showActivity"
          checked={settings.showActivity}
          onCheckedChange={() => handleToggle("showActivity")}
        />
      </div>

      <Separator />

      {/* Allow Search */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="allowSearch">Allow Search</Label>
          <p className="text-sm text-muted-foreground">
            Allow others to find you using search
          </p>
        </div>
        <Switch
          id="allowSearch"
          checked={settings.allowSearch}
          onCheckedChange={() => handleToggle("allowSearch")}
        />
      </div>

      <Separator />

      {/* Data Collection */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="dataCollection">Usage Data Collection</Label>
          <p className="text-sm text-muted-foreground">
            Help improve the app by sharing anonymous usage data
          </p>
        </div>
        <Switch
          id="dataCollection"
          checked={settings.dataCollection}
          onCheckedChange={() => handleToggle("dataCollection")}
        />
      </div>

      <Separator />

      {/* Marketing Emails */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="marketingEmails">Marketing Emails</Label>
          <p className="text-sm text-muted-foreground">
            Receive emails about new features and updates
          </p>
        </div>
        <Switch
          id="marketingEmails"
          checked={settings.marketingEmails}
          onCheckedChange={() => handleToggle("marketingEmails")}
        />
      </div>

      {/* Save Button */}
      <div className="flex justify-end pt-4">
        <Button onClick={handleSave} disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Settings
        </Button>
      </div>

      <Separator className="my-8" />

      {/* Danger Zone */}
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-destructive flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Danger Zone
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            Irreversible actions that affect your account
          </p>
        </div>

        {/* Deactivate Account */}
        <div className="flex items-center justify-between p-4 border border-destructive/50 rounded-lg">
          <div>
            <h4 className="font-medium">Deactivate Account</h4>
            <p className="text-sm text-muted-foreground">
              Temporarily disable your account. You can reactivate it later.
            </p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Deactivate</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Are you sure?</DialogTitle>
                <DialogDescription>
                  Your account will be deactivated and you will be logged out.
                  You can reactivate your account by logging in again.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" type="button">
                  Cancel
                </Button>
                <Button onClick={handleDeactivateAccount}>
                  Deactivate Account
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Delete Account */}
        <div className="flex items-center justify-between p-4 border border-destructive rounded-lg bg-destructive/5">
          <div>
            <h4 className="font-medium text-destructive">Delete Account</h4>
            <p className="text-sm text-muted-foreground">
              Permanently delete your account and all associated data. This
              action cannot be undone.
            </p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="destructive">Delete</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete Account?</DialogTitle>
                <DialogDescription>
                  This action cannot be undone. This will permanently delete
                  your account and remove all your data from our servers.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" type="button">
                  Cancel
                </Button>
                <Button variant="destructive" onClick={handleDeleteAccount}>
                  Delete Account
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
