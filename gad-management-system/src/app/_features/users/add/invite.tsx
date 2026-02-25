import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "../../../../components/ui/form";
import { Input } from "../../../../components/ui/input";
import { Textarea } from "../../../../components/ui/textarea";
import { Button } from "../../../../components/ui/button";
import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../../../components/ui/dialog";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";

const inviteUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  role: z.enum(
    [
      "gad_head",
      "secretariat",
      "tech_work_group",
      "executive_committee",
      "chairperson",
    ],
    {
      required_error: "Please select a role",
    }
  ),
  notes: z.string().optional(),
});

type InviteUserFormValues = z.infer<typeof inviteUserSchema>;

export default function InviteUserForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<InviteUserFormValues>({
    resolver: zodResolver(inviteUserSchema),
    defaultValues: {
      email: "",
      role: "secretariat",
      notes: "",
    },
  });

  const onSubmit = async (data: InviteUserFormValues) => {
    setIsSubmitting(true);
    try {
      // TODO: Replace with actual API endpoint
      console.log("Inviting user:", data);

      // Simulated API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // const response = await fetch(
      //   `${import.meta.env.VITE_PUBLIC_API_URL}/api/users/invite`,
      //   {
      //     method: "POST",
      //     headers: {
      //       "Content-Type": "application/json",
      //     },
      //     body: JSON.stringify({
      //       email: data.email,
      //       role: data.role,
      //       notes: data.notes,
      //     }),
      //   }
      // );

      // if (!response.ok) {
      //   throw new Error("Failed to invite user");
      // }

      // const result = await response.json();

      toast.success("Invitation sent successfully!", {
        duration: 3000,
        description: `An invitation email has been sent to ${data.email}`,
      });

      form.reset();

      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      console.error("Error inviting user:", error);
      toast.error("Failed to send invitation. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <DialogHeader>
        <DialogTitle>Invite User</DialogTitle>
        <DialogDescription>
          Send an invitation email to a new user. They will receive a link to
          set up their account.
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
          {/* Email */}
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email Address *</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="john.doe@example.com"
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  The user will receive an invitation at this email address
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Role */}
          <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Role *</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="gad_head">GAD Head</SelectItem>
                    <SelectItem value="secretariat">Secretariat</SelectItem>
                    <SelectItem value="tech_work_group">
                      Technical Working Group
                    </SelectItem>
                    <SelectItem value="executive_committee">
                      Executive Committee
                    </SelectItem>
                    <SelectItem value="chairperson">Chairperson</SelectItem>
                  </SelectContent>
                </Select>
                <FormDescription>
                  Assign a role for the invited user
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Notes */}
          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Notes (Optional)</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Add any additional notes for this invitation..."
                    className="min-h-[100px]"
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Internal notes about this user (not included in invitation
                  email)
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full md:w-auto"
            >
              {isSubmitting ? "Sending Invitation..." : "Send Invitation"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
