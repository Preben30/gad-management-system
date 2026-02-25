import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const roleSchema = z.object({
  role_name: z
    .string()
    .min(1, "Role name is required")
    .max(100, "Role name cannot exceed 100 characters"),
});

type RoleSchemaType = z.infer<typeof roleSchema>;

export default function AddNewRole() {
  const form = useForm<RoleSchemaType>({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      role_name: "",
    },
  });

  const onSubmit = async (data: RoleSchemaType) => {
    console.log("Form Values:", data);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_PUBLIC_API_URL}/api/role`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to add role");
      }

      toast.success("New Role Successfully Added", {
        duration: 5000,
      });
      setTimeout(() => {
        window.location.reload();
      }, 1000);
      form.reset();
    } catch (err) {
      console.log(err);
      throw Error("An error occurred while adding the role.");
    }
  };

  return (
    <div className="h-auto">
      <DialogHeader>
        <DialogTitle className="mb-2">Add New Role</DialogTitle>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="role_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  {form.formState.errors.role_name && <FormMessage />}
                </FormItem>
              )}
            />
          </div>
          <div className="flex justify-end">
            <Button
              type="submit"
              className="mt-4 bg-primary hover:bg-primary-700 text-white"
            >
              Submit
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
