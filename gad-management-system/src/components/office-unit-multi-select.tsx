import { useEffect, useState } from "react";
import axios from "axios";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";

interface OfficeUnit {
  id: number;
  name: string;
  type: string;
  status: string;
}

interface OfficeUnitMultiSelectProps {
  value: number[];
  onValueChange: (value: number[]) => void;
  disabled?: boolean;
}

export function OfficeUnitMultiSelect({
  value = [],
  onValueChange,
  disabled,
}: OfficeUnitMultiSelectProps) {
  const [officeUnits, setOfficeUnits] = useState<OfficeUnit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    async function fetchOfficeUnits() {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_PUBLIC_API_URL}/api/office-units`,
          { withCredentials: true }
        );

        if (res.data.success) {
          // Filter only active office units
          const activeUnits = res.data.data.filter(
            (unit: OfficeUnit) => unit.status === "Active"
          );
          setOfficeUnits(activeUnits);
        }
      } catch (error) {
        console.error("Error fetching office units:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchOfficeUnits();
  }, []);

  const toggleSelection = (id: number) => {
    const newValue = value.includes(id)
      ? value.filter((v) => v !== id)
      : [...value, id];
    onValueChange(newValue);
  };

  const getSelectedNames = () => {
    return officeUnits
      .filter((unit) => value.includes(unit.id))
      .map((unit) => unit.name);
  };

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
            disabled={disabled || isLoading}
          >
            <span className="truncate">
              {isLoading
                ? "Loading..."
                : value.length === 0
                ? "Select office units..."
                : `${value.length} selected`}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0">
          <Command>
            <CommandInput placeholder="Search office units..." />
            <CommandEmpty>No office unit found.</CommandEmpty>
            <CommandGroup className="max-h-64 overflow-auto">
              {officeUnits.map((unit) => (
                <CommandItem
                  key={unit.id}
                  onSelect={() => toggleSelection(unit.id)}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value.includes(unit.id) ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <div className="flex-1">
                    <div>{unit.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {unit.type}
                    </div>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>

      {value.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {getSelectedNames().map((name) => (
            <Badge key={name} variant="secondary" className="text-xs">
              {name}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
