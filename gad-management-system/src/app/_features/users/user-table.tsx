import { useEffect, useState } from "react";

import { DataTable } from "@/components/data-table/data-table";

import axios from "axios";
import { columns } from "./column";
import { User } from "@/app/schema";

import { UserTableToolbar } from "./user-table-toolbar";

export default function UserTable() {
  const [userData, setUserData] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  // Fetch users and also listen for a global refresh event so row-actions can trigger reloads
  useEffect(() => {
    let mounted = true;

    async function fetchUsersData() {
      try {
        setIsLoading(true);
        const res = await axios.get(
          `${import.meta.env.VITE_PUBLIC_API_URL}/api/users`,
          { withCredentials: true }
        );

        if (res.status !== 200) {
          throw new Error("Failed to fetch users");
        }

        // Access the nested data field in the response
        if (mounted) setUserData(res.data.data || []);
      } catch (error) {
        console.error("Error fetching users:", error);
        if (mounted) setUserData([]);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }

    fetchUsersData();

    const handler = () => fetchUsersData();
    window.addEventListener("users:refresh", handler as EventListener);

    return () => {
      mounted = false;
      window.removeEventListener("users:refresh", handler as EventListener);
    };
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading users...</div>
      </div>
    );
  }

  return (
    <DataTable
      columns={columns}
      data={userData}
      ToolbarComponent={UserTableToolbar}
    />
  );
}
