-- Create inventory_adjustments table
CREATE TABLE public.inventory_adjustments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  inventory_item_id BIGINT NOT NULL REFERENCES public.inventory_items(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  old_quantity INTEGER NOT NULL,
  new_quantity INTEGER NOT NULL,
  adjustment_type TEXT NOT NULL CHECK (adjustment_type IN ('increase', 'decrease', 'correction')),
  reason TEXT NOT NULL,
  notes TEXT,
  session_id UUID REFERENCES public.checklist_sessions(id),
  checklist_item_id UUID REFERENCES public.checklist_items(id),
  adjusted_by TEXT NOT NULL,
  requires_approval BOOLEAN NOT NULL DEFAULT false,
  approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
  approved_by TEXT,
  approved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create inventory_logs table
CREATE TABLE public.inventory_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  inventory_item_id BIGINT NOT NULL REFERENCES public.inventory_items(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  old_quantity INTEGER NOT NULL,
  new_quantity INTEGER NOT NULL,
  user_id TEXT,
  session_id UUID REFERENCES public.checklist_sessions(id),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.inventory_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Allow all operations on inventory_adjustments" 
ON public.inventory_adjustments 
FOR ALL 
USING (true);

CREATE POLICY "Allow all operations on inventory_logs" 
ON public.inventory_logs 
FOR ALL 
USING (true);

-- Create indexes for better performance
CREATE INDEX idx_inventory_adjustments_item_id ON public.inventory_adjustments(inventory_item_id);
CREATE INDEX idx_inventory_adjustments_session_id ON public.inventory_adjustments(session_id);
CREATE INDEX idx_inventory_adjustments_approval_status ON public.inventory_adjustments(approval_status);
CREATE INDEX idx_inventory_logs_item_id ON public.inventory_logs(inventory_item_id);
CREATE INDEX idx_inventory_logs_session_id ON public.inventory_logs(session_id);
CREATE INDEX idx_inventory_logs_created_at ON public.inventory_logs(created_at);