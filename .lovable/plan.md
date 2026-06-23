## Location Photos Feature

### Goal
Editors can attach a single photo to each location and each sub-location from the Manage tab. Users browsing inventory can click a location/sub-location name in the inventory table to view that photo in a popup.

### Data model

Extend the `Location` type (`src/types/inventory.ts`):
- `photo?: string` — data URL (max 500KB, JPG/PNG), single image
- `subLocationPhotos?: Record<string, string>` — map of sub-location name → data URL

Backward compatible: existing locations without these fields just show "No photo".

### Storage

Photos persist with locations in `inventory_locations` localStorage key (same pattern as item images). Update `src/services/cache/locationService.ts` with:
- `setLocationPhoto(id, dataUrl | null)`
- `getLocationPhoto(id): string | undefined`
- `setSubLocationPhoto(locationId, subLocationName, dataUrl | null)`
- `getSubLocationPhoto(locationId, subLocationName): string | undefined`

Mirror the public methods through `inventoryDataService` (`src/services/inventoryDataService.ts`) so the UI keeps using a single service.

### Editor UI — `src/components/settings/LocationsCategories.tsx`

For each location row in the Locations tab:
- Add a small thumbnail / placeholder next to the location icon
- Add "Upload photo" / "Replace" / "Remove" controls
- Reuse compression/validation pattern from existing `ImageUpload` component (max 500KB, downscale to data URL)

For each sub-location row:
- Same thumbnail + upload/remove controls, scoped to that sub-location

### Viewer UI — Inventory table

In `src/components/inventory/InventoryTableRow.tsx` and `src/components/editor/ItemManagement.tsx` (ItemManagementRow):
- Wrap the location name in a button that opens a `LocationPhotoDialog` showing the location's photo
- Wrap the sub-location text in a similar button for the sub-location photo
- Show a small camera icon next to the name when a photo is available; clicking the name (or icon) opens the dialog
- If no photo is set, show a graceful empty state in the dialog ("No photo available for this location")

New shared component: `src/components/ui/location-photo-dialog.tsx`
- Props: `locationId`, `subLocationName?`, `open`, `onOpenChange`
- Reads photo from `inventoryDataService`
- Displays full-size image with location/sub-location name as the title

### Cleanup on delete

When a location is removed, its photo and all sub-location photos are dropped with it (already handled by removing the whole entry). When a sub-location is removed, also delete its entry in `subLocationPhotos`.

### Files touched
- `src/types/inventory.ts` — extend Location type
- `src/services/cache/locationService.ts` — photo getters/setters + cleanup on sub-location remove
- `src/services/inventoryDataService.ts` — expose photo methods
- `src/components/settings/LocationsCategories.tsx` — upload/remove UI for locations and sub-locations
- `src/components/ui/location-photo-dialog.tsx` — new viewer dialog
- `src/components/inventory/InventoryTableRow.tsx` — clickable location/sub-location with camera indicator
- `src/components/editor/ItemManagement.tsx` — same change in ItemManagementRow

### Out of scope
- Multiple photos per location (single photo per the user's choice)
- Photos for categories or brands
- Migrating photos to cloud storage (kept in localStorage as data URLs like item images)
