
import { useState } from "react";
import { type CheckInFormData, initialFormData } from "@/types/checkInForm";

export const useCheckInFormState = () => {
  const [formData, setFormData] = useState<CheckInFormData>(initialFormData);

  const resetForm = () => {
    setFormData(initialFormData);
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return {
    formData,
    setFormData,
    resetForm,
    updateField
  };
};
