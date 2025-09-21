
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface ChecklistSearchProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

const ChecklistSearch = ({ searchTerm, onSearchChange }: ChecklistSearchProps) => {
  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle>Inventory Checklist</CardTitle>
        <CardDescription>
          Compare physical counts with system records for each location
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search items by name or part number..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 bg-background border-border"
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default ChecklistSearch;
