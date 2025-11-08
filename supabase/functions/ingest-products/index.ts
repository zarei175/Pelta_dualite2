import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

// Define the expected structure of a product from the incoming request
interface KaraProduct {
  KalaCode: string;
  KalaName: string;
  SellPrice: number;
}

serve(async (req) => {
  // 1. Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // 2. Check for the secret token
    const ingestToken = Deno.env.get('INGEST_SECRET_TOKEN');
    if (!ingestToken) {
      throw new Error('INGEST_SECRET_TOKEN is not set in Supabase secrets.');
    }
    const authHeader = req.headers.get('Authorization');
    if (authHeader !== `Bearer ${ingestToken}`) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    // 3. Get the product data from the request body
    if (req.headers.get('content-type') !== 'application/json') {
        throw new Error('Request body must be JSON.');
    }
    const productsData: KaraProduct[] = await req.json();
    if (!Array.isArray(productsData) || productsData.length === 0) {
      throw new Error('Request body must be a non-empty array of products.');
    }

    // 4. Create a Supabase admin client to bypass RLS
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // 5. Map the incoming data to our database schema
    const productsToUpsert = productsData.map((p) => ({
      kara_product_code: p.KalaCode,
      name: p.KalaName,
      price: p.SellPrice,
      // Generate a placeholder image URL
      image_url: `https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://placehold.co/400x400/DBEAFE/1E3A8A?text=${encodeURIComponent(String(p.KalaName).substring(0, 12))}`
    }));

    // 6. Upsert the data into the 'products' table
    const { count, error: upsertError } = await supabaseAdmin
      .from('products')
      .upsert(productsToUpsert, { onConflict: 'kara_product_code', count: 'exact' });

    if (upsertError) throw upsertError;

    // 7. Return a success response
    return new Response(
      JSON.stringify({ message: `Successfully synced ${count ?? 0} products.` }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );

  } catch (error) {
    // 8. Return an error response if anything fails
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
})
