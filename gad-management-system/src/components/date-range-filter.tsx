import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar, X } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DateRangeFilterProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  onClear?: () => void;
  label?: string;
}

export function DateRangeFilter({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onClear,
  label = "Date Range",
}: DateRangeFilterProps) {
  const [isOpen, setIsOpen] = useState(false);

  const hasFilters = startDate || endDate;

  const handleClear = () => {
    onStartDateChange("");
    onEndDateChange("");
    onClear?.();
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={hasFilters ? "default" : "outline"}
          size="sm"
          className="gap-2"
        >
          <Calendar className="h-4 w-4" />
          {label}
          {hasFilters && (
            <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-xs">
              {startDate && endDate ? "2" : "1"}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="start">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-sm">Filter by Date Range</h4>
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClear}
                className="h-8 px-2"
              >
                <X className="h-4 w-4" />
                Clear
              </Button>
            )}
          </div>

          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="start-date" className="text-sm">
                Start Date
              </Label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => onStartDateChange(e.target.value)}
                max={endDate || undefined}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="end-date" className="text-sm">
                End Date
              </Label>
              <Input
                id="end-date"
                type="date"
                value={endDate}
                onChange={(e) => onEndDateChange(e.target.value)}
                min={startDate || undefined}
              />
            </div>
          </div>

          {hasFilters && (
            <div className="text-xs text-muted-foreground pt-2 border-t">
              <p>
                Showing data from{" "}
                {startDate
                  ? new Date(startDate).toLocaleDateString()
                  : "beginning"}{" "}
                to {endDate ? new Date(endDate).toLocaleDateString() : "now"}
              </p>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
