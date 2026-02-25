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
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Shield,
  Smartphone,
  Monitor,
  MapPin,
  Clock,
  LogOut,
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

interface Session {
  id: string;
  device: string;
  deviceType: "desktop" | "mobile" | "tablet";
  location: string;
  ipAddress: string;
  lastActive: Date;
  current: boolean;
}

interface LoginHistory {
  id: string;
  device: string;
  location: string;
  ipAddress: string;
  timestamp: Date;
  status: "success" | "failed";
}

export function SecuritySettings() {
  const [isLoading, setIsLoading] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  // Mock data - replace with actual API calls
  const [activeSessions] = useState<Session[]>([
    {
      id: "1",
      device: "Chrome on Windows",
      deviceType: "desktop",
      location: "Manila, Philippines",
      ipAddress: "192.168.1.1",
      lastActive: new Date(),
      current: true,
    },
    {
      id: "2",
      device: "Safari on iPhone",
      deviceType: "mobile",
      location: "Quezon City, Philippines",
      ipAddress: "192.168.1.2",
      lastActive: new Date(Date.now() - 3600000),
      current: false,
    },
  ]);

  const [loginHistory] = useState<LoginHistory[]>([
    {
      id: "1",
      device: "Chrome on Windows",
      location: "Manila, Philippines",
      ipAddress: "192.168.1.1",
      timestamp: new Date(),
      status: "success",
    },
    {
      id: "2",
      device: "Safari on iPhone",
      location: "Quezon City, Philippines",
      ipAddress: "192.168.1.2",
      timestamp: new Date(Date.now() - 3600000),
      status: "success",
    },
    {
      id: "3",
      device: "Firefox on Windows",
      location: "Makati, Philippines",
      ipAddress: "192.168.1.3",
      timestamp: new Date(Date.now() - 7200000),
      status: "failed",
    },
  ]);

  const handleToggleTwoFactor = async () => {
    setIsLoading(true);

    try {
      // TODO: Replace with actual API call
      // if (!twoFactorEnabled) {
      //   // Start 2FA setup flow
      //   await axios.post(
      //     `${import.meta.env.VITE_PUBLIC_API_URL}/api/auth/2fa/enable`,
      //     {},
      //     { withCredentials: true }
      //   );
      // } else {
      //   // Disable 2FA
      //   await axios.post(
      //     `${import.meta.env.VITE_PUBLIC_API_URL}/api/auth/2fa/disable`,
      //     {},
      //     { withCredentials: true }
      //   );
      // }

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setTwoFactorEnabled(!twoFactorEnabled);
      toast.success(
        twoFactorEnabled
          ? "Two-factor authentication disabled"
          : "Two-factor authentication enabled"
      );
    } catch (error) {
      console.error("Error toggling 2FA:", error);
      toast.error("Failed to update two-factor authentication");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTerminateSession = async (sessionId: string) => {
    try {
      // TODO: Replace with actual API call
      // await axios.delete(
      //   `${import.meta.env.VITE_PUBLIC_API_URL}/api/auth/sessions/${sessionId}`,
      //   { withCredentials: true }
      // );

      // Simulate API call
      console.log("Terminating session:", sessionId);
      await new Promise((resolve) => setTimeout(resolve, 500));

      toast.success("Session terminated successfully");
    } catch (error) {
      console.error("Error terminating session:", error);
      toast.error("Failed to terminate session");
    }
  };

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType) {
      case "mobile":
        return <Smartphone className="h-4 w-4" />;
      case "tablet":
        return <Smartphone className="h-4 w-4" />;
      default:
        return <Monitor className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Two-Factor Authentication */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <CardTitle>Two-Factor Authentication</CardTitle>
          </div>
          <CardDescription>
            Add an extra layer of security to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="2fa">Enable Two-Factor Authentication</Label>
              <p className="text-sm text-muted-foreground">
                Require a verification code in addition to your password
              </p>
            </div>
            <Switch
              id="2fa"
              checked={twoFactorEnabled}
              onCheckedChange={handleToggleTwoFactor}
              disabled={isLoading}
            />
          </div>

          {twoFactorEnabled && (
            <div className="mt-4 p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-md">
              <p className="text-sm text-green-900 dark:text-green-100 flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Two-factor authentication is active and protecting your account
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Active Sessions */}
      <Card>
        <CardHeader>
          <CardTitle>Active Sessions</CardTitle>
          <CardDescription>
            Manage your active sessions across devices
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activeSessions.map((session) => (
              <div
                key={session.id}
                className="flex items-start justify-between p-4 border rounded-lg"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-1">
                    {getDeviceIcon(session.deviceType)}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{session.device}</p>
                      {session.current && (
                        <Badge variant="secondary" className="text-xs">
                          Current
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {session.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {format(session.lastActive, "MMM d, yyyy 'at' h:mm a")}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      IP: {session.ipAddress}
                    </p>
                  </div>
                </div>
                {!session.current && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleTerminateSession(session.id)}
                  >
                    <LogOut className="h-4 w-4 mr-1" />
                    Terminate
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Login History */}
      <Card>
        <CardHeader>
          <CardTitle>Login History</CardTitle>
          <CardDescription>
            Recent login attempts to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Device</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loginHistory.map((login) => (
                <TableRow key={login.id}>
                  <TableCell className="font-medium">{login.device}</TableCell>
                  <TableCell>{login.location}</TableCell>
                  <TableCell>{login.ipAddress}</TableCell>
                  <TableCell>
                    {format(login.timestamp, "MMM d, yyyy h:mm a")}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        login.status === "success" ? "default" : "destructive"
                      }
                    >
                      {login.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Security Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Security Recommendations</CardTitle>
          <CardDescription>Tips to keep your account secure</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <div className="mt-0.5">
                <div className="h-1.5 w-1.5 rounded-full bg-primary" />
              </div>
              <span>Use a strong, unique password for your account</span>
            </li>
            <li className="flex items-start gap-2">
              <div className="mt-0.5">
                <div className="h-1.5 w-1.5 rounded-full bg-primary" />
              </div>
              <span>Enable two-factor authentication for extra security</span>
            </li>
            <li className="flex items-start gap-2">
              <div className="mt-0.5">
                <div className="h-1.5 w-1.5 rounded-full bg-primary" />
              </div>
              <span>Regularly review your active sessions</span>
            </li>
            <li className="flex items-start gap-2">
              <div className="mt-0.5">
                <div className="h-1.5 w-1.5 rounded-full bg-primary" />
              </div>
              <span>Never share your password with anyone</span>
            </li>
            <li className="flex items-start gap-2">
              <div className="mt-0.5">
                <div className="h-1.5 w-1.5 rounded-full bg-primary" />
              </div>
              <span>Sign out of sessions you don't recognize immediately</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
