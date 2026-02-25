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

interface Agency {
  id: number;
  name: string;
  description: string;
  status: string;
}

interface AgencyMultiSelectProps {
  value: number[];
  onValueChange: (value: number[]) => void;
  disabled?: boolean;
}

export function AgencyMultiSelect({
  value = [],
  onValueChange,
  disabled,
}: AgencyMultiSelectProps) {
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    async function fetchAgencies() {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_PUBLIC_API_URL}/api/agencies`,
          { withCredentials: true }
        );

        if (res.data.success) {
          // Filter only active agencies
          const activeAgencies = res.data.data.filter(
            (agency: Agency) => agency.status === "Active"
          );
          setAgencies(activeAgencies);
        }
      } catch (error) {
        console.error("Error fetching agencies:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchAgencies();
  }, []);

  const toggleSelection = (id: number) => {
    const newValue = value.includes(id)
      ? value.filter((v) => v !== id)
      : [...value, id];
    onValueChange(newValue);
  };

  const getSelectedNames = () => {
    return agencies
      .filter((agency) => value.includes(agency.id))
      .map((agency) => agency.name);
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
                ? "Select relevant agencies..."
                : `${value.length} selected`}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0">
          <Command>
            <CommandInput placeholder="Search agencies..." />
            <CommandEmpty>No agency found.</CommandEmpty>
            <CommandGroup className="max-h-64 overflow-auto">
              {agencies.map((agency) => (
                <CommandItem
                  key={agency.id}
                  onSelect={() => toggleSelection(agency.id)}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value.includes(agency.id) ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <div className="flex-1">
                    <div>{agency.name}</div>
                    {agency.description && (
                      <div className="text-xs text-muted-foreground truncate">
                        {agency.description}
                      </div>
                    )}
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
