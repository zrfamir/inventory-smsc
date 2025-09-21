
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface CheckInTransactionFieldsProps {
  formData: {
    user: string;
    reason: string;
  };
  onChange: (field: string, value: string) => void;
}

export const CheckInTransactionFields = ({ formData, onChange }: CheckInTransactionFieldsProps) => {
  return (
    <div className="border-t pt-4">
      <h4 className="font-medium mb-3">Check-in Details</h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="new-user">User/Employee *</Label>
          <Input
            id="new-user"
            value={formData.user}
            onChange={(e) => onChange('user', e.target.value)}
            placeholder="Enter your name"
            className="bg-background border-border"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="new-reason">Reason for Check-in</Label>
          <Input
            id="new-reason"
            value={formData.reason}
            onChange={(e) => onChange('reason', e.target.value)}
            placeholder="e.g., New inventory arrival"
            className="bg-background border-border"
          />
        </div>
      </div>
    </div>
  );
};
