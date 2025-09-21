import { useUnifiedInventoryData } from "./useUnifiedInventoryData";

export const useLayoutData = () => {
  const { data: inventoryData } = useUnifiedInventoryData();
  const totalItems = inventoryData.length;

  return { totalItems };
};