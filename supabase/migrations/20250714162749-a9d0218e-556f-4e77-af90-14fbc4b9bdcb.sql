-- Add stock alert enabled flag to inventory items
ALTER TABLE public.inventory_items 
ADD COLUMN stock_alert_enabled BOOLEAN NOT NULL DEFAULT true;

-- Update existing rows to have stock alerts enabled by default
UPDATE public.inventory_items 
SET stock_alert_enabled = true 
WHERE stock_alert_enabled IS NULL;

-- Add comment to explain the column
COMMENT ON COLUMN public.inventory_items.stock_alert_enabled IS 'Controls whether this item triggers low stock alerts. Users can disable alerts for tools/equipment that naturally have low quantities.';