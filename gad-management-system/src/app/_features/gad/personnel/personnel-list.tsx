import { useState } from "react";
import { Plus, Search, Download, Edit, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PersonnelFormDialog } from "./personnel-form-dialog";

interface Personnel {
  id: number;
  employeeId: string;
  firstName: string;
  lastName: string;
  position: string;
  department: string;
  monthlySalary: number;
  employmentType: "Permanent" | "Contractual" | "COS" | "JO";
  isActive: boolean;
  officeUnit?: {
    id: number;
    name: string;
  };
}

export function PersonnelList() {
  const [searchQuery, setSearchQuery] = useState("");
  const [employmentTypeFilter, setEmploymentTypeFilter] =
    useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("active");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedPersonnel, setSelectedPersonnel] = useState<Personnel | null>(
    null
  );

  // Mock data - replace with actual API call
  const personnel: Personnel[] = [
    {
      id: 1,
      employeeId: "EMP-2025-001",
      firstName: "Juan",
      lastName: "Dela Cruz",
      position: "GAD Focal Person",
      department: "Planning and Development Office",
      monthlySalary: 35000.0,
      employmentType: "Permanent",
      isActive: true,
      officeUnit: { id: 1, name: "Planning Office" },
    },
    {
      id: 2,
      employeeId: "EMP-2025-002",
      firstName: "Maria",
      lastName: "Santos",
      position: "Senior Planner",
      department: "Planning and Development Office",
      monthlySalary: 28000.0,
      employmentType: "Permanent",
      isActive: true,
      officeUnit: { id: 1, name: "Planning Office" },
    },
    {
      id: 3,
      employeeId: "EMP-2025-003",
      firstName: "Pedro",
      lastName: "Reyes",
      position: "GAD Specialist",
      department: "Human Resource Management Office",
      monthlySalary: 22000.0,
      employmentType: "Contractual",
      isActive: true,
      officeUnit: { id: 2, name: "HRMO" },
    },
  ];

  const filteredPersonnel = personnel.filter((person) => {
    const matchesSearch =
      person.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      person.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      person.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      person.position.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType =
      employmentTypeFilter === "all" ||
      person.employmentType === employmentTypeFilter;

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && person.isActive) ||
      (statusFilter === "inactive" && !person.isActive);

    return matchesSearch && matchesType && matchesStatus;
  });

  const handleEdit = (person: Personnel) => {
    setSelectedPersonnel(person);
    setIsFormOpen(true);
  };

  const handleAdd = () => {
    setSelectedPersonnel(null);
    setIsFormOpen(true);
  };

  const getEmploymentTypeBadge = (type: string) => {
    const variants: Record<string, "default" | "secondary" | "outline"> = {
      Permanent: "default",
      Contractual: "secondary",
      COS: "outline",
      JO: "outline",
    };
    return <Badge variant={variants[type] || "default"}>{type}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Personnel Management
          </h2>
          <p className="text-muted-foreground">
            Manage personnel information for PS attribution tracking
          </p>
        </div>
        <Button onClick={handleAdd} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Personnel
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Personnel
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{personnel.length}</div>
            <p className="text-xs text-muted-foreground">Active employees</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Permanent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {personnel.filter((p) => p.employmentType === "Permanent").length}
            </div>
            <p className="text-xs text-muted-foreground">Regular employees</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Contractual</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                personnel.filter((p) => p.employmentType === "Contractual")
                  .length
              }
            </div>
            <p className="text-xs text-muted-foreground">Contract employees</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Avg. Monthly Salary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₱
              {(
                personnel.reduce((sum, p) => sum + p.monthlySalary, 0) /
                personnel.length
              ).toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>
            <p className="text-xs text-muted-foreground">Per employee</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Personnel Directory</CardTitle>
          <CardDescription>Search and filter personnel records</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, employee ID, or position..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select
              value={employmentTypeFilter}
              onValueChange={setEmploymentTypeFilter}
            >
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Employment Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Permanent">Permanent</SelectItem>
                <SelectItem value="Contractual">Contractual</SelectItem>
                <SelectItem value="COS">COS</SelectItem>
                <SelectItem value="JO">Job Order</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Personnel Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Position</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Employment Type</TableHead>
                <TableHead className="text-right">Monthly Salary</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPersonnel.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-8 text-muted-foreground"
                  >
                    No personnel found matching your filters.
                  </TableCell>
                </TableRow>
              ) : (
                filteredPersonnel.map((person) => (
                  <TableRow key={person.id}>
                    <TableCell className="font-medium">
                      {person.employeeId}
                    </TableCell>
                    <TableCell>
                      {person.firstName} {person.lastName}
                    </TableCell>
                    <TableCell>{person.position}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {person.department}
                    </TableCell>
                    <TableCell>
                      {getEmploymentTypeBadge(person.employmentType)}
                    </TableCell>
                    <TableCell className="text-right">
                      ₱{person.monthlySalary.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={person.isActive ? "default" : "secondary"}
                      >
                        {person.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            Actions
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEdit(person)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem>View PS History</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Deactivate
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Form Dialog */}
      <PersonnelFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        personnel={selectedPersonnel}
      />
    </div>
  );
}
