
import { useState } from "react";
import { type InventoryItem } from "@/services/inventoryDataService";

export const useEditorFormState = () => {
  const [searchItemId, setSearchItemId] = useState("");
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [isNewItem, setIsNewItem] = useState(true);
  
  const [itemId, setItemId] = useState("");
  const [itemName, setItemName] = useState("");
  const [partNumber, setPartNumber] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [quantity, setQuantity] = useState("");
  const [lowStockThreshold, setLowStockThreshold] = useState(5); // Default threshold
  const [location, setLocation] = useState("");
  const [subLocation, setSubLocation] = useState("");
  const [description, setDescription] = useState("");

  const clearForm = () => {
    setEditingItem(null);
    setIsNewItem(true);
    setSearchItemId("");
    setItemId("");
    setItemName("");
    setPartNumber("");
    setBrand("");
    setCategory("");
    setQuantity("");
    setLowStockThreshold(5); // Reset to default
    setLocation("");
    setSubLocation("");
    setDescription("");
  };

  const populateForm = (item: InventoryItem) => {
    console.log('populateForm: Populating form with item:', item);
    setEditingItem(item);
    setIsNewItem(false);
    setSearchItemId(item.itemId);
    setItemId(item.itemId);
    setItemName(item.name);
    setPartNumber(item.partNumber);
    setBrand(item.brand || "");
    setCategory(item.category);
    setQuantity(item.quantity.toString());
    setLowStockThreshold(item.lowStockThreshold); // Set the item's threshold
    setLocation(item.location);
    setSubLocation(item.subLocation || "");
    setDescription(item.description);
  };

  return {
    searchItemId,
    setSearchItemId,
    editingItem,
    setEditingItem,
    isNewItem,
    setIsNewItem,
    itemId,
    setItemId,
    itemName,
    setItemName,
    partNumber,
    setPartNumber,
    brand,
    setBrand,
    category,
    setCategory,
    quantity,
    setQuantity,
    lowStockThreshold,
    setLowStockThreshold,
    location,
    setLocation,
    subLocation,
    setSubLocation,
    description,
    setDescription,
    clearForm,
    populateForm
  };
};
