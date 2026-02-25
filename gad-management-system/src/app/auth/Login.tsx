import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  // Get the return URL from location state, default to dashboard
  const from = (location.state as any)?.from?.pathname || "/";

  const handleLogin = async (evt: React.FormEvent) => {
    evt.preventDefault();
    setIsLoading(true);

    try {
      await login(email, password);
      toast.success("Login successful!");
      // Navigate to the page user was trying to access, or dashboard
      navigate(from, { replace: true });
    } catch (error: any) {
      const errMsg =
        error?.message ||
        error?.error ||
        "An error occurred while signing you in.";
      toast.error(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-50">
      <form
        onSubmit={handleLogin}
        className="grid gap-3 w-full max-w-md p-6 bg-white rounded-lg shadow"
      >
        <h2 className="text-2xl font-bold mb-2 text-gray-800 text-center font-poppin">
          Welcome Back
        </h2>

        <img
          src="/images/gad.png"
          alt="Logo"
          className="mx-auto mb-4 h-32 w-auto"
        />

        <div>
          <label
            className="block text-gray-700 text-sm font-medium mb-2"
            htmlFor="email"
          >
            Email
          </label>
          <Input
            id="email"
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border-gray-300 w-full py-2 px-4 text-gray-700 focus:ring-primary focus:border-primary"
            required
            disabled={isLoading}
          />
        </div>

        <div className="relative">
          <label
            className="block text-gray-700 text-sm font-medium mb-2"
            htmlFor="password"
          >
            Password
          </label>
          <Input
            id="password"
            type="password"
            placeholder="********"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-lg border-gray-300 w-full py-2 px-4 text-gray-700 focus:ring-primary focus:border-primary"
            autoComplete="password"
            required
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={() => navigate("/identity/forgot-password")}
            className="text-primary absolute end-0 -top-0.5 text-sm font-medium hover:underline"
            disabled={isLoading}
          >
            Forgot password?
          </button>
        </div>

        <Button
          variant={"default"}
          type="submit"
          className="mt-2 bg-primary hover:bg-primary-dark text-white font-medium py-2 px-4 rounded-lg w-full transition duration-300"
          disabled={isLoading}
        >
          {isLoading ? "Logging in..." : "Login"}
        </Button>

        <div className="relative my-2">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white text-gray-500 px-2"></span>
          </div>
        </div>

        <div className="text-center text-sm text-gray-600">
          Accounts are available by invitation only. Please contact your
          administrator to request access.
        </div>

        <div className="mt-6 text-center text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} All rights reserved.
        </div>
      </form>
    </div>
  );
};

export default Login;
