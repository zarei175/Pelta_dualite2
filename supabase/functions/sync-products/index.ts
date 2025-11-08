import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

interface KaraProduct {
  KalaCode: string;
  KalaName: string;
  SellPrice: number;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Create a Supabase client with the service role key to bypass RLS
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Invoke the proxy function to get product data from Kara API
    const { data: proxyData, error: proxyError } = await supabaseAdmin.functions.invoke('kara-api-proxy');

    if (proxyError) throw proxyError;
    if (proxyData.error) throw new Error(proxyData.error);
    if (!proxyData.products || !Array.isArray(proxyData.products)) {
        throw new Error('Invalid product data received from proxy function.');
    }

    const karaProducts: KaraProduct[] = proxyData.products;

    if (karaProducts.length === 0) {
      return new Response(
        JSON.stringify({ message: 'No products found in Kara API to sync.' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    // Map the data from the Kara API to our `products` table schema
    const productsToUpsert = karaProducts.map((p: KaraProduct) => ({
      kara_product_code: p.KalaCode,
      name: p.KalaName,
      price: p.SellPrice,
      image_url: `https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://placehold.co/400x400/DBEAFE/1E3A8A?text=${encodeURIComponent(String(p.KalaName).substring(0, 12))}`
    }));

    // Upsert the products into the public.products table
    // `onConflict` ensures that if a product with the same `kara_product_code` exists, it gets updated.
    const { count, error: upsertError } = await supabaseAdmin
      .from('products')
      .upsert(productsToUpsert, { onConflict: 'kara_product_code', count: 'exact' });

    if (upsertError) throw upsertError;

    return new Response(
      JSON.stringify({ message: `Successfully synced ${count ?? 0} products.` }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
})
