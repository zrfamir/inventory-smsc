
export interface CheckInFormData {
  itemId: string;
  name: string;
  partNumber: string;
  brand: string;
  category: string;
  quantity: string;
  location: string;
  subLocation: string;
  description: string;
  user: string;
  reason: string;
  images?: string[];
}

export const initialFormData: CheckInFormData = {
  itemId: "",
  name: "",
  partNumber: "",
  brand: "",
  category: "",
  quantity: "",
  location: "",
  subLocation: "",
  description: "",
  user: "",
  reason: "",
  images: []
};
