-- Create checklist sessions table to track overall inventory check sessions
CREATE TABLE public.checklist_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'cancelled')),
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_by TEXT,
  total_items INTEGER DEFAULT 0,
  verified_items INTEGER DEFAULT 0,
  items_with_discrepancies INTEGER DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create checklist items table to track individual item verifications
CREATE TABLE public.checklist_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES public.checklist_sessions(id) ON DELETE CASCADE,
  inventory_item_id BIGINT NOT NULL REFERENCES public.inventory_items(id) ON DELETE CASCADE,
  location_id TEXT NOT NULL,
  location_name TEXT NOT NULL,
  system_quantity INTEGER NOT NULL DEFAULT 0,
  physical_count INTEGER,
  discrepancy_amount INTEGER GENERATED ALWAYS AS (COALESCE(physical_count, 0) - system_quantity) STORED,
  discrepancy_type TEXT GENERATED ALWAYS AS (
    CASE 
      WHEN physical_count IS NULL THEN 'pending'
      WHEN ABS(COALESCE(physical_count, 0) - system_quantity) = 0 THEN 'match'
      WHEN ABS(COALESCE(physical_count, 0) - system_quantity) <= 2 THEN 'minor'
      ELSE 'major'
    END
  ) STORED,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  verified_at TIMESTAMP WITH TIME ZONE,
  verified_by TEXT,
  confirmation_notes TEXT,
  discrepancy_reason TEXT,
  requires_recount BOOLEAN DEFAULT FALSE,
  photo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create discrepancy reasons table for smart autocomplete
CREATE TABLE public.discrepancy_reasons (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reason TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'general',
  usage_count INTEGER NOT NULL DEFAULT 1,
  last_used_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create analytics view for dashboard insights
CREATE VIEW public.checklist_analytics AS
SELECT 
  s.id as session_id,
  s.session_name,
  s.status,
  s.started_at,
  s.completed_at,
  COUNT(ci.id) as total_items_checked,
  COUNT(CASE WHEN ci.is_verified THEN 1 END) as verified_count,
  COUNT(CASE WHEN ci.discrepancy_type = 'major' THEN 1 END) as major_discrepancies,
  COUNT(CASE WHEN ci.discrepancy_type = 'minor' THEN 1 END) as minor_discrepancies,
  COUNT(CASE WHEN ci.discrepancy_type = 'match' THEN 1 END) as perfect_matches,
  AVG(CASE WHEN ci.physical_count IS NOT NULL THEN ABS(ci.discrepancy_amount) END) as avg_discrepancy,
  STRING_AGG(DISTINCT ci.discrepancy_reason, ', ') as common_reasons
FROM public.checklist_sessions s
LEFT JOIN public.checklist_items ci ON s.id = ci.session_id
GROUP BY s.id, s.session_name, s.status, s.started_at, s.completed_at;

-- Enable Row Level Security
ALTER TABLE public.checklist_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discrepancy_reasons ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (allowing all operations for now - update when auth is implemented)
CREATE POLICY "Allow all operations on checklist_sessions" ON public.checklist_sessions FOR ALL USING (true);
CREATE POLICY "Allow all operations on checklist_items" ON public.checklist_items FOR ALL USING (true);
CREATE POLICY "Allow all operations on discrepancy_reasons" ON public.discrepancy_reasons FOR ALL USING (true);

-- Create indexes for better performance
CREATE INDEX idx_checklist_items_session_id ON public.checklist_items(session_id);
CREATE INDEX idx_checklist_items_inventory_item_id ON public.checklist_items(inventory_item_id);
CREATE INDEX idx_checklist_items_discrepancy_type ON public.checklist_items(discrepancy_type);
CREATE INDEX idx_checklist_items_is_verified ON public.checklist_items(is_verified);
CREATE INDEX idx_discrepancy_reasons_usage_count ON public.discrepancy_reasons(usage_count DESC);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_checklist_sessions_updated_at 
    BEFORE UPDATE ON public.checklist_sessions 
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_checklist_items_updated_at 
    BEFORE UPDATE ON public.checklist_items 
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert some common discrepancy reasons for smart autocomplete
INSERT INTO public.discrepancy_reasons (reason, category) VALUES
('Items misplaced in wrong location', 'location'),
('Damaged items not recorded', 'damage'),
('Items used but not logged', 'usage'),
('Supplier delivery discrepancy', 'supply'),
('Theft or loss', 'loss'),
('Counting error in previous check', 'error'),
('Items in transit between locations', 'transit'),
('Expired items removed', 'expiry'),
('Return to supplier not recorded', 'return'),
('Items allocated but not physically moved', 'allocation');