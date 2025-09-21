import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { type InventoryItem } from "@/services/inventoryDataService";

export const useDashboardActions = () => {
  const navigate = useNavigate();
  
  // Check in/out dialog state
  const [showCheckInOutDialog, setShowCheckInOutDialog] = useState(false);
  const [checkInOutItem, setCheckInOutItem] = useState<{
    id: number;
    name: string;
    quantity: number;
    location: string;
    subLocation?: string;
  } | null>(null);
  const [checkInOutAction, setCheckInOutAction] = useState<'check-in' | 'check-out'>('check-in');

  const handleQuickCheckIn = (item: InventoryItem) => {
    setCheckInOutItem({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      location: item.location,
      subLocation: item.subLocation
    });
    setCheckInOutAction('check-in');
    setShowCheckInOutDialog(true);
  };

  const handleQuickCheckOut = (item: InventoryItem) => {
    setCheckInOutItem({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      location: item.location,
      subLocation: item.subLocation
    });
    setCheckInOutAction('check-out');
    setShowCheckInOutDialog(true);
  };

  const handleEditItem = (item: InventoryItem) => {
    navigate(`/editor?itemId=${encodeURIComponent(item.itemId)}`);
  };

  return {
    showCheckInOutDialog,
    setShowCheckInOutDialog,
    checkInOutItem,
    checkInOutAction,
    handleQuickCheckIn,
    handleQuickCheckOut,
    handleEditItem
  };
};