"use client";

import * as React from "react";
import { format, subDays, startOfMonth } from "date-fns";
import { Calendar as CalendarIcon, X } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function DateRangePicker({
  dateRange,
  onChange,
  placeholder = "Pick a date range",
  align = "end",
  className,
  showPresets = true,
  numberOfMonths = 2,
}) {
  const [open, setOpen] = React.useState(false);
  const [openUp, setOpenUp] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(false);
  const containerRef = React.useRef(null);

  React.useEffect(() => {
    const checkWidth = () => setIsMobile(window.innerWidth < 768);
    checkWidth();
    window.addEventListener("resize", checkWidth);
    return () => window.removeEventListener("resize", checkWidth);
  }, []);

  React.useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const toggleOpen = () => {
    if (!open && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setOpenUp(spaceBelow < 380 && spaceAbove > spaceBelow);
    }
    setOpen((o) => !o);
  };

  const label = React.useMemo(() => {
    if (dateRange?.from && dateRange?.to) {
      return `${format(dateRange.from, "LLL dd, y")} - ${format(
        dateRange.to,
        "LLL dd, y"
      )}`;
    }
    if (dateRange?.from) {
      return `${format(dateRange.from, "LLL dd, y")} - ...`;
    }
    return placeholder;
  }, [dateRange, placeholder]);

  const applyPreset = (range) => {
    onChange(range);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className={cn("relative inline-block", className)}>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={toggleOpen}
          className={cn(
            "h-9 px-3 text-xs font-medium justify-start gap-2",
            !dateRange?.from && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="h-3.5 w-3.5 shrink-0 opacity-75" />
          <span className="truncate">{label}</span>
        </Button>

        {dateRange?.from && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onChange(undefined)}
            aria-label="Clear date range"
            className="h-9 w-8 text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {open && (
        <div
          className={cn(
            "absolute z-50 w-max max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-card text-card-foreground shadow-2xl p-2",
            openUp ? "bottom-full mb-2" : "top-full mt-2",
            align === "end" ? "right-0" : "left-0"
          )}
        >
          {showPresets && (
            <div className="flex flex-wrap items-center gap-1.5 px-2 pb-2 mb-2 border-b border-border">
              <Button
                type="button"
                variant={!dateRange?.from ? "secondary" : "ghost"}
                size="sm"
                className="h-7 px-2.5 text-xs"
                onClick={() => applyPreset(undefined)}
              >
                All Time
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2.5 text-xs"
                onClick={() =>
                  applyPreset({ from: subDays(new Date(), 6), to: new Date() })
                }
              >
                Last 7 Days
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2.5 text-xs"
                onClick={() =>
                  applyPreset({ from: subDays(new Date(), 29), to: new Date() })
                }
              >
                Last 30 Days
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2.5 text-xs"
                onClick={() =>
                  applyPreset({
                    from: startOfMonth(new Date()),
                    to: new Date(),
                  })
                }
              >
                This Month
              </Button>
            </div>
          )}

          <Calendar
            mode="range"
            defaultMonth={dateRange?.from || new Date()}
            selected={dateRange}
            onSelect={onChange}
            numberOfMonths={isMobile ? 1 : numberOfMonths}
            className="border-0 p-1 shadow-none"
          />
        </div>
      )}
    </div>
  );
}
