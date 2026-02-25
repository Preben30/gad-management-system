import { Button } from "@/components/ui/button";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronsUpDown } from "lucide-react";
import axios from "axios";
import { useEffect } from "react";

type Franchise = {
  id: number;
  name: string;
};

interface FranchiseMenuProps {
  onSelectFranchise?: (id: number) => void;
}

const FranchiseMenu: React.FC<FranchiseMenuProps> = ({ onSelectFranchise }) => {
  const [franchises, setFranchises] = useState<Franchise[]>([]);
  const [selectedFranchise, setSelectedFranchise] = useState<number | null>(
    null
  );

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_PUBLIC_API_URL}/api/outlet`)
      .then((res) => {
        const data = res.data?.success?.data || [];
        setFranchises(
          data.map((item: any) => ({
            id: item.outlet_id,
            name: item.franchise_name,
          }))
        );
      })
      .catch(() => {
        setFranchises([]);
      });
  }, []);

  const handleSelect = (id: number) => {
    setSelectedFranchise(id);
    if (onSelectFranchise) {
      onSelectFranchise(id);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "flex items-center gap-2 px-3 py-2 rounded-lg shadow-none border-none bg-transparent",
            "text-gray-800 dark:text-zinc-100 hover:bg-gray-100 dark:hover:bg-zinc-800"
          )}
        >
          <ChevronsUpDown className="h-4 w-4 text-gray-500 dark:text-zinc-400" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className={cn(
          "w-64 max-h-72 overflow-y-auto rounded-xl shadow-lg border border-gray-100 bg-white p-2",
          "dark:bg-zinc-900 dark:border-zinc-800"
        )}
        align="start"
      >
        <DropdownMenuLabel className="text-lg font-bold text-gray-700 mb-2 dark:text-zinc-100">
          Select Branch
        </DropdownMenuLabel>
        <DropdownMenuGroup>
          {franchises.map((franchise) => (
            <DropdownMenuItem
              key={franchise.id}
              onSelect={() => handleSelect(franchise.id)}
              className={cn(
                "rounded-md px-3 py-2 cursor-pointer hover:bg-gray-100 transition-colors",
                "dark:hover:bg-zinc-800 dark:text-zinc-100",
                selectedFranchise === franchise.id &&
                  "bg-gray-100 font-semibold dark:bg-zinc-800"
              )}
            >
              {franchise.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="my-2 dark:bg-zinc-800" />
        <DropdownMenuLabel className="text-md font-semibold text-gray-600 mb-1 dark:text-zinc-300">
          Franchise Options
        </DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem className="rounded-md px-3 py-2 hover:bg-gray-100 flex justify-between items-center dark:hover:bg-zinc-800 dark:text-zinc-100">
            View All Franchises
            <DropdownMenuShortcut>⌘V</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem className="rounded-md px-3 py-2 hover:bg-gray-100 flex justify-between items-center dark:hover:bg-zinc-800 dark:text-zinc-100">
            Add Franchise
            <DropdownMenuShortcut>⌘A</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="my-2 dark:bg-zinc-800" />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default FranchiseMenu;
