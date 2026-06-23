## Make Editor Table Fill Available Space Without Horizontal Scroll

### Problem
In the Editor page's "Edit/Delete" tab, the item management table is constrained by a `max-w-4xl` wrapper and lacks fixed column widths. With 10 columns (Item ID, Name, Images, Part Number, Brand, Category, Quantity, Location, Sub-Location, Actions), the table overflows horizontally and requires left/right scrolling.

### Solution
1. **Remove width constraint** in `src/pages/Editor.tsx` — delete the `max-w-4xl mx-auto` wrapper around `<ItemManagement />` so the table can expand to the full page width.

2. **Add fixed column widths** in `src/components/inventory/InventoryTableHeader.tsx` — assign compact `w-[...]` classes to each `<TableHead>` so the browser can lay out the table with `table-fixed` without content-driven expansion.

3. **Switch to `table-fixed` and truncate text** in `src/components/editor/ItemManagement.tsx`:
   - Change `<table className="...">` to include `table-fixed`
   - Add matching `w-[...]` classes to each `<TableCell>`
   - Wrap long text fields (name, part number, brand, location, sub-location) with `truncate whitespace-nowrap` so they clip instead of pushing columns wider
   - Keep the action buttons column narrow and fixed

### Result
The table will stretch to fill the entire available content area. Each column gets a proportional, fixed share of the width. Long text truncates with ellipsis instead of causing overflow. Users see all columns at once with no horizontal scrollbar.
