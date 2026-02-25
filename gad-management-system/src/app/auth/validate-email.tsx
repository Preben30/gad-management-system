import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import axios from "axios";
import { LoaderIcon } from "@/components/loader-icon";

const ValidateEmail = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(
        `${import.meta.env.VITE_PUBLIC_API_URL}/api/user/validate-email`,
        { email }
      );
      setMessage("Success! Please check your email for further instructions.");
    } catch (error: any) {
      if (error.response && error.response.data && error.response.data.error) {
        const { details } = error.response.data.error;
        setMessage(` ${details}`);
      } else {
        console.error("An unexpected error occurred:", error);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center h-screen">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Find Your Account</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">
                Please enter your email to search for your account:
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-2"
              />
            </div>
            <Button type="submit" className="w-full text-white">
              Submit
            </Button>
          </form>
          {message && !loading && <p className="mt-4 text-center">{message}</p>}
          {loading && (
            <div className="mt-4 flex justify-center">
              <LoaderIcon /> {/* Replace with your actual loader component */}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ValidateEmail;
