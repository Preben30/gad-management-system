import AddNewUserForm from "@/app/_features/users/add/add";
import InviteUserForm from "@/app/_features/users/add/invite";
import UserTable from "@/app/_features/users/user-table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { MailPlus, UserPlus } from "lucide-react";
import { useState } from "react";

const Users = () => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  return (
    <div className="container mx-auto">
      <div className="flex items-center justify-between my-2">
        <div className="flex flex-col">
          <h1 className="text-lg font-bold text-primary font-poppin dark:text-white">
            User
          </h1>
          <p className="text-muted-foreground">
            Manage your users and their roles here.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Dialog
            open={isInviteDialogOpen}
            onOpenChange={setIsInviteDialogOpen}
          >
            <DialogTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                className="flex items-center gap-2"
              >
                Invite User
                <MailPlus size={18} />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <InviteUserForm />
            </DialogContent>
          </Dialog>

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button
                size="sm"
                variant="default"
                className="text-white flex items-center gap-2"
              >
                Add User
                <UserPlus size={18} />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
              <AddNewUserForm />
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <div>
        {" "}
        <div>
          <UserTable />
        </div>
      </div>
    </div>
  );
};

export default Users;
