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
-- Handle duplicates by taking the first occurrence for shared details
INSERT INTO public.item_templates (item_id, name, part_number, category, brand, description, created_at, updated_at)
SELECT DISTINCT ON (item_id) item_id, name, part_number, category, brand, description, created_at, updated_at 
FROM public.inventory_items
ORDER BY item_id, created_at;

-- Create location entries for all existing inventory items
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