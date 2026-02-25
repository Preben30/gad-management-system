import { useState } from "react";
import RoleTable from "./role-table";
import { useEffect } from "react";
import axios from "axios";
import UserEditDialog from "./dialogs/edit-dialog";
import { Dialog, DialogContent } from "@/components/ui/dialog";
// import { Button } from "@/components/ui/button";
// import { Plus } from "lucide-react";
// import AddNewRole from "./dialogs/add-dialog";
import { User } from "./lib/user-role";

const AssignRole = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [dialogContent, setDialogContent] = useState<React.ReactNode | null>(
    null
  );
  // const [addRoleDialog, setAddRoleDialog] = useState<React.ReactNode | null>(
  //   null
  // );

  // const handleAddNewRole = () => {
  //   setAddRoleDialog(<AddNewRole />);
  // };

  useEffect(() => {
    async function fetchInventoryData() {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_PUBLIC_API_URL}/api/user/employee`,
          { withCredentials: true }
        );

        if (res.status !== 200) {
          throw new Error("Failed to fetch data");
        }

        // Transform the API response to match the User interface
        const transformedData = res.data.map((item: any) => ({
          user_id: item.user_id,
          first_name: item.first_name,
          last_name: item.last_name,
          name: `${item.first_name} ${item.last_name}`,
          role: item.Role?.role_name || "Unknown",
          status: item.is_active ? "Active" : "Inactive",
          initials: `${item.first_name[0]}${item.last_name[0]}`,
          email: item.email,
          address: item.address,
          phone: item.phone,
          password: item.password,
          gender: item.gender,
          date_of_birth: item.date_of_birth,
          role_id: item.role_id,
          created_at: item.created_at,
          updated_at: item.updated_at,
          is_active: item.is_active,
          franchise_outlet_id: item.franchise_outlet_id,
          employeeInfo: {
            employee_id: item.employeeInfo.employee_id,
            user_id: item.employeeInfo.user_id,
            job_title: item.employeeInfo.job_title,
            date_of_joining: item.employeeInfo.date_of_joining,
            contact_number: item.employeeInfo.contact_number,
            emergency_contact_name: item.employeeInfo.emergency_contact_name,
            emergency_contact_number:
              item.employeeInfo.emergency_contact_number,
            created_at: item.employeeInfo.created_at,
            updated_at: item.employeeInfo.updated_at,
          },
          Role: {
            role_id: item.Role.role_id,
            role_name: item.Role.role_name,
          },
        }));

        setUsers(transformedData);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    }

    fetchInventoryData();
  }, []);

  const handleEdit = (user: {
    user_id: number;
    role: string;
    status: string;
  }): void => {
    const updateSelectedUser = users.find((u) => u.user_id === user.user_id);
    if (updateSelectedUser) {
      setDialogContent(<UserEditDialog user={updateSelectedUser} />);
    } else {
      console.error("User not found:", user);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
            Users Count
            <span className="ml-2 px-2.5 py-0.5 text-sm bg-primary-50 dark:bg-primary-900 text-primary dark:text-primary-100 rounded-full">
              {users.length}
            </span>
          </h2>
          <div>
            {/* <Dialog>
              <DialogTrigger asChild onClick={handleAddNewRole}>
                <Button
                  variant="ghost"
                  className=" px-6 text-sm text-primary-foreground dark:text-white "
                >
                  <Plus className="w-4 h-4 mr-2 text-primary" /> Add Role
                </Button>
              </DialogTrigger>
              {addRoleDialog && <DialogContent>{addRoleDialog}</DialogContent>}
            </Dialog> */}
            {/* <Button
                variant="ghost"
                className=" px-6 text-sm text-primary-foreground dark:text-white "
              >
                <UserPen className="w-4 h-4 mr-2 text-primary" /> Permission
              </Button> */}
          </div>
        </div>
      </div>

      <RoleTable
        data={users.map((user) => ({
          user_id: user.user_id,
          initials: `${user.first_name[0]}${user.last_name[0]}`,
          name: `${user.first_name} ${user.last_name}`,
          email: user.email,
          role: user.Role?.role_name || "Unknown",
          status: user.is_active ? "Active" : "Inactive",
        }))}
        onEdit={handleEdit}
      />
      {dialogContent && (
        <Dialog
          modal={false}
          open={Boolean(dialogContent)}
          onOpenChange={() => setDialogContent(null)}
        >
          <DialogContent className="dark:bg-gray-900 dark:text-gray-100">
            {dialogContent}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default AssignRole;
