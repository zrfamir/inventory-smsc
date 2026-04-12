

## Redesign Item ID System: Custom ID per Item

### Problem
The current category-based prefix system (e.g., ELC001, TLE042) is complex and the "ID Prefixes" tab showing prefix mappings is unnecessary for users. You want users to either type their own custom ID or get a simple auto-generated one.

### New Approach
- Users can **type any custom ID** they want (e.g., "ARDUINO-001", "PUMP-A1", "12345")
- If left blank, the system **auto-generates a simple sequential number**: `A001`, `A002`, `A003`... (single prefix "A", no category logic)
- Remove the entire Category Prefix system and its settings tab

### Changes

**1. Simplify ID generation (`src/hooks/useMultiLocationEditor.ts`)**
- Replace the `generateItemId` function to use a single "A" prefix with sequential numbering (gap-filling)
- Remove dependency on `categoryPrefixService`
- Remove the category requirement for ID generation — just scan all existing IDs starting with "A"

**2. Update `BasicInfoSection.tsx` UI**
- Change the placeholder text to: `"Enter custom ID or click Auto-generate"`
- Make the Item ID field always editable (not just in add mode)
- Remove the note about category-based format

**3. Remove Category Prefix Settings tab from Editor page (`src/pages/Editor.tsx`)**
- Remove the "ID Prefixes" tab from the Tabs component
- Remove the `CategoryPrefixSettings` import and `Hash` icon

**4. Add duplicate ID validation**
- When user types a custom ID, validate on blur that it doesn't already exist
- Show error if duplicate found

**5. Cleanup (optional, non-breaking)**
- The `categoryPrefixService.ts` and `CategoryPrefixSettings.tsx` files can remain but won't be referenced. No breakage.

### What stays the same
- Existing item IDs are untouched
- ID reuse after deletion still works
- The Item ID field is still required

