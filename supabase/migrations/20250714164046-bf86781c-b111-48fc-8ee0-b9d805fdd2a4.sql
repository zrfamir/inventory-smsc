-- Add stock alert enabled flag to item templates table
ALTER TABLE public.item_templates 
ADD COLUMN stock_alert_enabled BOOLEAN NOT NULL DEFAULT true;

-- Update existing rows to have stock alerts enabled by default
UPDATE public.item_templates 
SET stock_alert_enabled = true 
WHERE stock_alert_enabled IS NULL;

-- Add comment to explain the column
COMMENT ON COLUMN public.item_templates.stock_alert_enabled IS 'Controls whether items created from this template trigger low stock alerts.';