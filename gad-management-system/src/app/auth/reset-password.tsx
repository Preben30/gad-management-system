import React, { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [countdown, setCountdown] = useState(10);

  // Extract user_id and token from the URL parameters
  const [searchParams] = useSearchParams();
  const userId = searchParams.get("id");
  const token = searchParams.get("token");

  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check if passwords match
    if (password !== newPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    // Ensure user_id and token are present
    if (!userId || !token) {
      toast.error("Invalid or missing reset credentials.");
      return;
    }

    try {
      setLoading(true);

      const data = {
        user_id: userId,
        token: token,
        new_password: password,
      };

      // Send the reset request to the API
      const response = await axios.put(
        `${import.meta.env.VITE_PUBLIC_API_URL}/api/user/reset-password`,
        data
      );

      toast.success(response.data.message || "Password reset successfully!");

      // Reset the form
      setPassword("");
      setNewPassword("");
      setSuccess(true);

      // Start countdown for redirection
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            navigate("/");
          }
          return prev - 1;
        });
      }, 1000);
    } catch (error) {
      const err = error as any;
      const errorMessage =
        err.response?.data?.error?.details ||
        err.response?.data?.error?.message ||
        "Failed to reset password. Please try again.";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="container">
          <div className="flex flex-col items-center">
            <div className="wrapper">
              <svg
                className="checkmark"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 52 52"
              >
                <circle
                  className="checkmark__circle"
                  cx="26"
                  cy="26"
                  r="25"
                  fill="none"
                />
                <path
                  className="checkmark__check"
                  fill="none"
                  d="M14.1 27.2l7.1 7.2 16.7-16.8"
                />
              </svg>
            </div>

            <div className="mt-3 text-xl font-semibold uppercase text-green-500">
              Password Reset Success!
            </div>
            <div className="text-lg font-semibold text-gray-500">
              Redirecting in {countdown} seconds...
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-12 p-6 container ">
      <h1 className="text-2xl font-bold mb-4">Reset Password</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="password">New Password</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter new password"
            required
          />
        </div>
        <div>
          <Label htmlFor="newPassword">Confirm New Password</Label>
          <Input
            id="newPassword"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Confirm new password"
            required
          />
        </div>

        <Button type="submit" className="w-full text-white" disabled={loading}>
          {loading ? "Resetting..." : "Reset Password"}
        </Button>
      </form>
    </div>
  );
};

export default ResetPassword;
