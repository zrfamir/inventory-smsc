
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { type InventoryItem } from "@/services/inventoryDataService";
import { useUnifiedInventoryData } from "@/hooks/useUnifiedInventoryData";

export const useInventoryTable = () => {
  const { data: inventoryData, isLoading, error, updateItem, deleteItem } = useUnifiedInventoryData();
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<InventoryItem | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (error) {
      toast({
        title: "Error Loading Data",
        description: error.message,
        variant: "destructive",
      });
    }
  }, [error, toast]);

  const handleEditItem = (item: InventoryItem) => {
    console.log('InventoryTable: Starting edit for item:', item);
    setEditingItem(item);
  };

  const handleUpdateItem = async (updatedItem: InventoryItem) => {
    try {
      console.log('InventoryTable: Updating item:', updatedItem);
      await updateItem(updatedItem);
      
      setEditingItem(null);
      toast({
        title: "Item Updated",
        description: `${updatedItem.name} has been updated successfully.`,
      });
    } catch (error) {
      console.error("Error updating item:", error);
      toast({
        title: "Error",
        description: "Failed to update item",
        variant: "destructive",
      });
    }
  };

  const handleDeleteItem = (item: InventoryItem) => {
    setDeletingItem(item);
  };

  const handleConfirmDelete = async () => {
    if (deletingItem) {
      try {
        await deleteItem(deletingItem.id);
        
        toast({
          title: "Item Deleted",
          description: `${deletingItem.name} has been removed from inventory.`,
          variant: "destructive",
        });
        setDeletingItem(null);
      } catch (error) {
        console.error("Error deleting item:", error);
        toast({
          title: "Error",
          description: "Failed to delete item",
          variant: "destructive",
        });
      }
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Electronic":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "Mechanical":
        return "bg-green-500/10 text-green-400 border-green-500/20";
      case "Tool":
        return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      default:
        return "bg-gray-500/10 text-gray-400 border-gray-500/20";
    }
  };

  const getLocationDisplayName = (locationId: string) => {
    // For now, just return the location ID as display name
    // This can be enhanced with a location service lookup later
    return locationId || 'Unknown Location';
  };

  const filterData = (data: InventoryItem[], searchTerm: string, selectedLocation: string) => {
    return data.filter(item => {
      try {
        const matchesSearch = searchTerm === "" || 
          (item.name && item.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (item.itemId && item.itemId.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (item.partNumber && item.partNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (item.brand && item.brand.toLowerCase().includes(searchTerm.toLowerCase()));
        
        const matchesLocation = selectedLocation === "all" || item.location === selectedLocation;
        
        return matchesSearch && matchesLocation;
      } catch (error) {
        console.error("Error filtering item:", item, error);
        return false;
      }
    });
  };

  return {
    inventoryData,
    isLoading,
    error,
    editingItem,
    deletingItem,
    setEditingItem,
    setDeletingItem,
    handleEditItem,
    handleUpdateItem,
    handleDeleteItem,
    handleConfirmDelete,
    getCategoryColor,
    getLocationDisplayName,
    filterData
  };
};
