
import { type CheckInFormData } from "@/types/checkInForm";

export interface ValidationError {
  title: string;
  description: string;
}

export const validateCheckInForm = (formData: CheckInFormData): ValidationError | null => {
  if (!formData.itemId || !formData.name || !formData.category || !formData.quantity || !formData.location || !formData.user) {
    return {
      title: "Validation Error",
      description: "Please fill in all required fields including user for check-in."
    };
  }

  const quantityNum = parseInt(formData.quantity);
  if (isNaN(quantityNum) || quantityNum <= 0) {
    return {
      title: "Validation Error",
      description: "Please enter a valid quantity greater than 0."
    };
  }

  return null;
};
