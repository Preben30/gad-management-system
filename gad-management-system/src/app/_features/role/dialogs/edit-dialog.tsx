import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import SelectRole from "../lib/select-role";
import { useState } from "react";

export const userSchema = z.object({
  user_id: z.number(),
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email"),
  address: z.string().nullable(),
  phone: z.string().nullable(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role_id: z.number(),
  is_active: z.boolean(),
  employeeInfo: z.object({
    employee_id: z.number(),
    user_id: z.number(),
    job_title: z.string().min(1, "Job title is required"),
    date_of_joining: z.string(),
    contact_number: z.string().min(1, "Contact number is required"),
    emergency_contact_name: z
      .string()
      .min(1, "Emergency contact name is required"),
    emergency_contact_number: z
      .string()
      .min(1, "Emergency contact number is required"),
  }),
});

export type UserType = z.infer<typeof userSchema>;

type EditProps = {
  user: UserType;
};

export default function UserEditDialog({ user }: EditProps) {
  const [isActive, setIsActive] = useState(user.is_active);
  const form = useForm<UserType>({
    resolver: zodResolver(userSchema),
    defaultValues: user,
  });

  async function onSubmit(data: UserType) {
    const formattedData = {
      user: {
        user_id: data.user_id,
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        phone: data.phone,
        address: data.address,
        password: data.password,
        role_id: data.role_id,
        is_active: isActive, // Use the updated isActive state here
      },
      employeeInfo: {
        employee_id: data.employeeInfo.employee_id,
        user_id: data.employeeInfo.user_id,
        job_title: data.employeeInfo.job_title,
        date_of_joining: data.employeeInfo.date_of_joining,
        contact_number: data.employeeInfo.contact_number,
        emergency_contact_name: data.employeeInfo.emergency_contact_name,
        emergency_contact_number: data.employeeInfo.emergency_contact_number,
      },
    };

    try {
      const response = await axios.put(
        `${import.meta.env.VITE_PUBLIC_API_URL}/api/user/employee/${
          data.user_id
        }`,
        formattedData
      );
      if (response.status === 200) {
        toast.success("Employee details updated successfully");
      } else {
        toast.error("Failed to update employee details");
      }
    } catch (error) {
      toast.error("An error occurred while updating employee details");
      console.error(error);
    }
  }

  return (
    <div>
      <DialogHeader>
        <DialogTitle>Edit Employee Details</DialogTitle>
      </DialogHeader>
      <table className="py-4">
        <tbody>
          <tr>
            <td className=" py-4 whitespace-nowrap">
              <div className="flex items-center">
                <div className="h-10 w-10 flex-shrink-0">
                  <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-blue-600 font-medium text-sm">
                      {user.first_name[0]}
                      {user.last_name[0]}
                    </span>
                  </div>
                </div>
                <div className="ml-4">
                  <div className="text-sm font-medium text-gray-900">
                    {user.first_name + " "} {user.last_name}
                  </div>
                  <div className="text-sm text-gray-600">{user.email}</div>
                </div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-3">
          <FormField
            control={form.control}
            name="role_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Role</FormLabel>
                <FormControl>
                  <SelectRole
                    value={field.value}
                    onChange={(roleId) => field.onChange(roleId)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">
              User Status ({isActive ? "Active" : "Inactive"})
            </span>
            <button
              type="button"
              onClick={() => setIsActive(!isActive)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                isActive ? "bg-blue-600" : "bg-gray-200"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isActive ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
          <Button
            type="submit"
            className="mt-2 w-full bg-primary text-white hover:bg-primary-foreground"
          >
            Update Details
          </Button>
        </form>
      </Form>
    </div>
  );
}
