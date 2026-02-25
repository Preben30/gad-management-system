import { useEffect, useState } from "react";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface Role {
    role_id: number;
    role_name: string;
}

interface SelectRoleProps {
    value?: number;
    onChange: (roleId: number) => void;
}

const SelectRole = ({ value, onChange }: SelectRoleProps) => {
    const [roles, setRoles] = useState<Role[]>([]);

    useEffect(() => {
        const fetchRoles = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_PUBLIC_API_URL}/api/role`);
                const data = await response.json();
                // setRoles(data);
                setRoles(data.filter((role: Role) => role.role_name !== "Admin"));
            } catch (error) {
                console.error("Error fetching roles:", error);
            }
        };

        fetchRoles();
    }, []);

    return (
        <Select onValueChange={(selectedValue) => onChange(Number(selectedValue))} value={value?.toString()}>
            <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select a role" />
            </SelectTrigger>
            <SelectContent>
                <SelectGroup>
                    <SelectLabel>Roles</SelectLabel>
                    {roles.map((role) => (
                        <SelectItem key={role.role_id} value={role.role_id.toString()}>
                            {role.role_name}
                        </SelectItem>
                    ))}
                </SelectGroup>
            </SelectContent>
        </Select>
    );
};

export default SelectRole;
