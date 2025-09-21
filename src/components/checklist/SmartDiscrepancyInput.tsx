import { useState, useEffect } from "react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, Plus } from "lucide-react";
import { localChecklistService as checklistService } from "@/services/localStorage/localChecklistService";
import { DiscrepancyReason } from "@/types/database-checklist";

interface SmartDiscrepancyInputProps {
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
}

export const SmartDiscrepancyInput = ({ value, onValueChange, placeholder = "Select or type a reason..." }: SmartDiscrepancyInputProps) => {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [reasons, setReasons] = useState<DiscrepancyReason[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadReasons();
  }, [searchTerm]);

  const loadReasons = async () => {
    try {
      setLoading(true);
      const data = await checklistService.getDiscrepancyReasons(searchTerm);
      setReasons(data);
    } catch (error) {
      console.error('Failed to load discrepancy reasons:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (reason: string) => {
    onValueChange(reason);
    setOpen(false);
  };

  const handleAddCustomReason = async () => {
    if (searchTerm.trim() && !reasons.find(r => r.reason === searchTerm.trim())) {
      try {
        await checklistService.addDiscrepancyReason(searchTerm.trim());
        handleSelect(searchTerm.trim());
        setSearchTerm("");
      } catch (error) {
        console.error('Failed to add custom reason:', error);
      }
    }
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      location: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      damage: 'bg-red-500/10 text-red-400 border-red-500/20',
      usage: 'bg-green-500/10 text-green-400 border-green-500/20',
      supply: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      loss: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
      error: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
      general: 'bg-gray-500/10 text-gray-400 border-gray-500/20'
    };
    return colors[category as keyof typeof colors] || colors.general;
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between bg-background border-border"
        >
          {value ? (
            <span className="truncate">{value}</span>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0 bg-card border-border">
        <Command>
          <CommandInput
            placeholder="Search reasons..."
            value={searchTerm}
            onValueChange={setSearchTerm}
          />
          <CommandEmpty>
            {searchTerm ? (
              <div className="flex flex-col items-center gap-2 p-4">
                <p className="text-sm text-muted-foreground">No reasons found</p>
                <Button
                  size="sm"
                  onClick={handleAddCustomReason}
                  className="bg-accent text-accent-foreground hover:bg-accent/90"
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Add "{searchTerm}"
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground p-4">No reasons available</p>
            )}
          </CommandEmpty>
          <CommandGroup>
            {reasons.map((reason) => (
              <CommandItem
                key={reason.id}
                value={reason.reason}
                onSelect={() => handleSelect(reason.reason)}
                className="flex items-center justify-between cursor-pointer"
              >
                <span className="flex-1 truncate">{reason.reason}</span>
                <div className="flex items-center gap-2 ml-2">
                  <Badge className={`text-xs ${getCategoryColor(reason.category)}`}>
                    {reason.category}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {reason.usage_count}x
                  </Badge>
                </div>
              </CommandItem>
            ))}
            {searchTerm && !reasons.find(r => r.reason === searchTerm) && (
              <CommandItem
                value={searchTerm}
                onSelect={handleAddCustomReason}
                className="border-t border-border"
              >
                <Plus className="h-3 w-3 mr-2" />
                Add "{searchTerm}" as new reason
              </CommandItem>
            )}
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
};