import { UserNav } from "@/components/admin-panel/user-nav";
import { SheetMenu } from "@/components/admin-panel/sheet-menu";
import { ModeToggle } from "./mode-toggle";
import { ReviewNotification } from "@/app/_features/gad/review";
import { CommandMenu } from "../command-menu";
import { useState, useEffect } from "react";
import axios from "axios";

// interface NavbarProps {
//   title: string;
// }

export function Navbar() {
  const [userRole, setUserRole] = useState<string>("");

  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_PUBLIC_API_URL}/api/auth/info`,
          { withCredentials: true }
        );
        if (res.data.success) {
          setUserRole(res.data.data.role_name || "");
        }
      } catch (error) {
        console.error("Failed to fetch user role:", error);
      }
    };

    fetchUserRole();
  }, []);

  return (
    <header className="sticky top-0 z-10 w-full bg-primary/90 shadow-lg backdrop-blur-md supports-[backdrop-filter]:bg-primary/85">
      <div className="mx-4 sm:mx-8 flex h-14 items-center">
        <div className="flex items-center space-x-4 lg:space-x-0">
          <SheetMenu />
          <CommandMenu />
        </div>

        <div className="flex flex-1 items-center justify-end space-x-3">
          <ReviewNotification userRole={userRole} />

          <ModeToggle />
          <UserNav />
        </div>
      </div>
    </header>
  );
}
