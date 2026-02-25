import { useEffect, useState } from "react";
import axios from "axios";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Role = {
  id: number;
  name: string;
  description?: string;
};

interface RoleSelectProps {
  value?: number | null;
  onChange?: (value: number) => void;
  disabled?: boolean;
  placeholder?: string;
  defaultValue?: number;
}

export function RoleSelect({
  value,
  onChange,
  disabled,
  placeholder,
  defaultValue,
}: RoleSelectProps) {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchRoles = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_PUBLIC_API_URL}/api/roles`,
          { withCredentials: true }
        );
        if (mounted && res?.data?.data) {
          setRoles(res.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch roles:", error);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchRoles();
    return () => {
      mounted = false;
    };
  }, []);

  const selected = value ?? defaultValue ?? roles[0]?.id ?? 0;

  return (
    <Select
      onValueChange={(v) => onChange?.(Number(v))}
      defaultValue={selected?.toString()}
      disabled={disabled}
    >
      <SelectTrigger>
        <SelectValue placeholder={placeholder ?? "Select a role"} />
      </SelectTrigger>
      <SelectContent>
        {roles.length > 0 ? (
          roles.map((r) => (
            <SelectItem key={r.id} value={r.id.toString()}>
              {r.name}
            </SelectItem>
          ))
        ) : (
          <SelectItem value="0">
            {loading ? "Loading roles..." : "No roles"}
          </SelectItem>
        )}
      </SelectContent>
    </Select>
  );
}

export default RoleSelect;
