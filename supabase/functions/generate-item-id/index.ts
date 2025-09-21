import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Generate Item ID function called');

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Extract prefix from request body or default to 'A'
    const body = await req.json().catch(() => ({}));
    const prefix = body.prefix || 'A';
    
    console.log(`Generating ID with prefix: ${prefix}`);

    // Get all existing item IDs with the same prefix
    const { data: existingItems, error: fetchError } = await supabaseClient
      .from('inventory_items')
      .select('item_id')
      .like('item_id', `${prefix}%`);

    if (fetchError) {
      console.error('Error fetching existing items:', fetchError);
      throw new Error(`Failed to fetch existing items: ${fetchError.message}`);
    }

    console.log(`Found ${existingItems?.length || 0} existing items with prefix ${prefix}`);

    // Extract numeric parts and find gaps or get the next number
    const usedNumbers = new Set<number>();
    let maxNumber = 0;

    if (existingItems && existingItems.length > 0) {
      for (const item of existingItems) {
        const itemId = item.item_id;
        // Extract numeric part after the prefix
        const numericPart = itemId.substring(prefix.length);
        const number = parseInt(numericPart, 10);
        
        if (!isNaN(number)) {
          usedNumbers.add(number);
          maxNumber = Math.max(maxNumber, number);
        }
      }
    }

    console.log(`Max existing number: ${maxNumber}, Used numbers count: ${usedNumbers.size}`);

    // Find the next available number (fill gaps first)
    let nextNumber = 1;
    while (usedNumbers.has(nextNumber)) {
      nextNumber++;
    }

    // Ensure we don't go below the max + 1 if there are no gaps
    if (nextNumber <= maxNumber) {
      // Found a gap, use it
      console.log(`Found gap at number: ${nextNumber}`);
    } else {
      // No gaps, use next sequential number
      nextNumber = maxNumber + 1;
      console.log(`No gaps found, using next sequential: ${nextNumber}`);
    }

    // Format the number with leading zeros (minimum 3 digits)
    const formattedNumber = nextNumber.toString().padStart(3, '0');
    const newItemId = `${prefix}${formattedNumber}`;

    console.log(`Generated new item ID: ${newItemId}`);

    // Double-check uniqueness before returning
    const { data: conflictCheck, error: conflictError } = await supabaseClient
      .from('inventory_items')
      .select('item_id')
      .eq('item_id', newItemId)
      .single();

    if (conflictError && conflictError.code !== 'PGRST116') {
      // PGRST116 means no rows found, which is what we want
      console.error('Error checking for conflicts:', conflictError);
      throw new Error(`Failed to verify uniqueness: ${conflictError.message}`);
    }

    if (conflictCheck) {
      console.error(`Conflict detected: ${newItemId} already exists`);
      throw new Error(`Generated ID ${newItemId} already exists`);
    }

    return new Response(
      JSON.stringify({ 
        itemId: newItemId,
        nextNumber: nextNumber,
        prefix: prefix,
        gapFilled: nextNumber <= maxNumber
      }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    );

  } catch (error) {
    console.error('Error in generate-item-id function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Internal server error',
        details: 'Failed to generate unique item ID'
      }),
      { 
        status: 500, 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    );
  }
});