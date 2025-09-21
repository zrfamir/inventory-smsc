-- Create item_templates table for shared item details
CREATE TABLE public.item_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  item_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  part_number TEXT,
  category TEXT NOT NULL,
  brand TEXT,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create item_locations table for location-specific data
CREATE TABLE public.item_locations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  item_template_id UUID NOT NULL REFERENCES public.item_templates(id) ON DELETE CASCADE,
  location TEXT NOT NULL,
  sub_location TEXT,
  quantity INTEGER NOT NULL DEFAULT 0,
  low_stock_threshold INTEGER DEFAULT 10,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(item_template_id, location, sub_location)
);

-- Enable RLS
ALTER TABLE public.item_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_locations ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Allow all operations on item_templates" 
ON public.item_templates 
FOR ALL 
USING (true);

CREATE POLICY "Allow all operations on item_locations" 
ON public.item_locations 
FOR ALL 
USING (true);

-- Create indexes for better performance
CREATE INDEX idx_item_templates_item_id ON public.item_templates(item_id);
CREATE INDEX idx_item_templates_category ON public.item_templates(category);
CREATE INDEX idx_item_locations_template_id ON public.item_locations(item_template_id);
CREATE INDEX idx_item_locations_location ON public.item_locations(location);

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_item_templates_updated_at
BEFORE UPDATE ON public.item_templates
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_item_locations_updated_at
BEFORE UPDATE ON public.item_locations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Migrate existing data from inventory_items to new schema
INSERT INTO public.item_templates (item_id, name, part_number, category, brand, description, created_at, updated_at)
SELECT DISTINCT item_id, name, part_number, category, brand, description, created_at, updated_at 
FROM public.inventory_items;

INSERT INTO public.item_locations (item_template_id, location, sub_location, quantity, low_stock_threshold, created_at, updated_at)
SELECT 
  t.id,
  i.location,
  i.sub_location,
  i.quantity,
  i.low_stock_threshold,
  i.created_at,
  i.updated_at
FROM public.inventory_items i
JOIN public.item_templates t ON i.item_id = t.item_id;

-- Update inventory_logs to reference item_locations instead of inventory_items
ALTER TABLE public.inventory_logs ADD COLUMN item_location_id UUID REFERENCES public.item_locations(id);

-- Update existing log entries to reference the new schema
UPDATE public.inventory_logs 
SET item_location_id = (
  SELECT il.id 
  FROM public.item_locations il
  JOIN public.item_templates it ON il.item_template_id = it.id
  JOIN public.inventory_items i ON it.item_id = i.item_id 
    AND il.location = i.location 
    AND (il.sub_location = i.sub_location OR (il.sub_location IS NULL AND i.sub_location IS NULL))
  WHERE i.id = inventory_logs.inventory_item_id
  LIMIT 1
);

-- Update inventory_adjustments to reference item_locations
ALTER TABLE public.inventory_adjustments ADD COLUMN item_location_id UUID REFERENCES public.item_locations(id);

-- Update existing adjustment entries
UPDATE public.inventory_adjustments 
SET item_location_id = (
  SELECT il.id 
  FROM public.item_locations il
  JOIN public.item_templates it ON il.item_template_id = it.id
  JOIN public.inventory_items i ON it.item_id = i.item_id 
    AND il.location = i.location 
    AND (il.sub_location = i.sub_location OR (il.sub_location IS NULL AND i.sub_location IS NULL))
  WHERE i.id = inventory_adjustments.inventory_item_id
  LIMIT 1
);

-- Update checklist_items to reference item_locations
ALTER TABLE public.checklist_items ADD COLUMN item_location_id UUID REFERENCES public.item_locations(id);

-- Update existing checklist entries
UPDATE public.checklist_items 
SET item_location_id = (
  SELECT il.id 
  FROM public.item_locations il
  JOIN public.item_templates it ON il.item_template_id = it.id
  JOIN public.inventory_items i ON it.item_id = i.item_id 
    AND il.location = i.location 
    AND (il.sub_location = i.sub_location OR (il.sub_location IS NULL AND i.sub_location IS NULL))
  WHERE i.id = checklist_items.inventory_item_id
  LIMIT 1
);