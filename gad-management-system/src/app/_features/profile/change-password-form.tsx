import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2, CheckCircle2 } from "lucide-react";
import { PasswordInput } from "@/components/password-input";

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number")
      .regex(
        /[^A-Za-z0-9]/,
        "Password must contain at least one special character"
      ),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  });

type PasswordFormValues = z.infer<typeof passwordSchema>;

export function ChangePasswordForm() {
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const newPassword = form.watch("newPassword");

  // Password strength checker
  const getPasswordStrength = (password: string) => {
    if (!password) return null;

    let strength = 0;
    const checks = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
    };

    strength = Object.values(checks).filter(Boolean).length;

    if (strength <= 2) return { label: "Weak", color: "text-red-500" };
    if (strength <= 4) return { label: "Medium", color: "text-yellow-500" };
    return { label: "Strong", color: "text-green-500" };
  };

  const passwordStrength = getPasswordStrength(newPassword);

  const onSubmit = async (data: PasswordFormValues) => {
    setIsLoading(true);

    try {
      // TODO: Replace with actual API call
      // await axios.post(
      //   `${import.meta.env.VITE_PUBLIC_API_URL}/api/auth/change-password`,
      //   {
      //     currentPassword: data.currentPassword,
      //     newPassword: data.newPassword,
      //   },
      //   { withCredentials: true }
      // );

      // Simulate API call
      console.log("Changing password:", {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast.success("Password changed successfully");
      form.reset();
    } catch (error: any) {
      if (error.response?.status === 401) {
        toast.error("Current password is incorrect");
        form.setError("currentPassword", {
          message: "Current password is incorrect",
        });
      } else {
        toast.error("Failed to change password");
      }
      console.error("Error changing password:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Info Alert */}
      <div className="p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-md">
        <p className="text-sm text-blue-900 dark:text-blue-100">
          Choose a strong password to protect your account. Your password should
          be at least 8 characters long and include uppercase letters, lowercase
          letters, numbers, and special characters.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Current Password */}
          <FormField
            control={form.control}
            name="currentPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Current Password *</FormLabel>
                <FormControl>
                  <PasswordInput
                    placeholder="Enter current password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* New Password */}
          <FormField
            control={form.control}
            name="newPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>New Password *</FormLabel>
                <FormControl>
                  <PasswordInput placeholder="Enter new password" {...field} />
                </FormControl>
                <FormDescription>
                  Must be at least 8 characters with uppercase, lowercase,
                  numbers, and special characters
                </FormDescription>
                {passwordStrength && (
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-sm">Password Strength:</span>
                    <span
                      className={`text-sm font-medium ${passwordStrength.color}`}
                    >
                      {passwordStrength.label}
                    </span>
                  </div>
                )}
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Password Requirements Checklist */}
          {newPassword && (
            <div className="space-y-2 p-4 bg-muted rounded-md">
              <p className="text-sm font-medium">Password Requirements:</p>
              <div className="space-y-1">
                <PasswordRequirement
                  met={newPassword.length >= 8}
                  text="At least 8 characters"
                />
                <PasswordRequirement
                  met={/[A-Z]/.test(newPassword)}
                  text="One uppercase letter"
                />
                <PasswordRequirement
                  met={/[a-z]/.test(newPassword)}
                  text="One lowercase letter"
                />
                <PasswordRequirement
                  met={/[0-9]/.test(newPassword)}
                  text="One number"
                />
                <PasswordRequirement
                  met={/[^A-Za-z0-9]/.test(newPassword)}
                  text="One special character"
                />
              </div>
            </div>
          )}

          {/* Confirm Password */}
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm New Password *</FormLabel>
                <FormControl>
                  <PasswordInput
                    placeholder="Confirm new password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Submit Button */}
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => form.reset()}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Change Password
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

// Helper component for password requirements
function PasswordRequirement({ met, text }: { met: boolean; text: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <CheckCircle2
        className={`h-4 w-4 ${
          met ? "text-green-500" : "text-muted-foreground"
        }`}
      />
      <span className={met ? "text-green-700 dark:text-green-400" : ""}>
        {text}
      </span>
    </div>
  );
}
