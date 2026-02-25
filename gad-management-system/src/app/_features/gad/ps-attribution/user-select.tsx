import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import axios from "axios";

const API_URL = import.meta.env.VITE_PUBLIC_API_URL;

export interface User {
  id: number;
  firstName: string;
  middleName: string | null;
  lastName: string;
  email: string;
  roleId: number;
  role: {
    name: string;
  } | null;
}

interface UserSelectProps {
  value?: string;
  onValueChange: (value: string) => void;
  onUserSelect?: (user: User) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
}

export function UserSelect({
  value,
  onValueChange,
  onUserSelect,
  label = "Personnel",
  placeholder = "Select personnel...",
  required = false,
}: UserSelectProps) {
  console.log(
    "UserSelect component rendered with onUserSelect:",
    !!onUserSelect
  );

  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      console.log("UserSelect - Fetching users...");
      setIsLoading(true);
      try {
        const response = await axios.get(`${API_URL}/api/users`, {
          withCredentials: true,
        });
        console.log("UserSelect - Users fetched:", response.data.data);
        setUsers(response.data.data || []);
      } catch (error) {
        console.error("Failed to fetch users:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handleValueChange = (newValue: string) => {
    console.log("UserSelect - handleValueChange called with:", newValue);
    console.log("UserSelect - onUserSelect callback exists:", !!onUserSelect);
    console.log("UserSelect - users array:", users);

    onValueChange(newValue);

    // If callback provided, pass the full user object
    if (onUserSelect) {
      const selectedUser = users.find((u) => u.id.toString() === newValue);
      console.log("UserSelect - selectedUser found:", selectedUser);
      console.log(
        "UserSelect - selectedUser keys:",
        selectedUser ? Object.keys(selectedUser) : "none"
      );
      if (selectedUser) {
        console.log("UserSelect - calling onUserSelect with:", selectedUser);
        onUserSelect(selectedUser);
      } else {
        console.log("UserSelect - No user found with id:", newValue);
      }
    } else {
      console.log("UserSelect - onUserSelect callback not provided");
    }
  };

  return (
    <div className="space-y-2">
      <Label>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <Select
        value={value}
        onValueChange={handleValueChange}
        disabled={isLoading}
      >
        <SelectTrigger>
          <SelectValue placeholder={isLoading ? "Loading..." : placeholder} />
        </SelectTrigger>
        <SelectContent>
          {users.map((user) => (
            <SelectItem key={user.id} value={user.id.toString()}>
              <div className="flex flex-col">
                <span className="font-medium">
                  {user.firstName} {user.lastName}
                </span>
                <span className="text-xs text-muted-foreground">
                  {user.email} {user.role?.name && `• ${user.role.name}`}
                </span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
