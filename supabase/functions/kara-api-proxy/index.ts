import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { corsHeaders } from '../_shared/cors.ts'

// The endpoint for your Kara SOAP API
const KARA_API_URL = 'http://185.112.38.124:61440/karaapi.asmx';

// This is a standard assumption for the SOAP method to get a product list.
// This might need to be changed if the actual method name is different.
const SOAP_ACTION = 'http://tempuri.org/GetKalaList'; 

// The XML structure for the SOAP request
const SOAP_ENVELOPE = `
<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <GetKalaList xmlns="http://tempuri.org/" />
  </soap:Body>
</soap:Envelope>
`;

serve(async (req) => {
  // This is required to handle CORS preflight requests.
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Call the external SOAP API
    const response = await fetch(KARA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        'SOAPAction': SOAP_ACTION,
      },
      body: SOAP_ENVELOPE,
    });

    if (!response.ok) {
      throw new Error(`Kara API request failed with status: ${response.status}`);
    }

    const xmlText = await response.text();

    // This part is crucial. We parse the XML to find the result.
    // We assume the API returns a JSON string inside a <GetKalaListResult> tag,
    // which is a common pattern for older .NET APIs.
    const resultMatch = xmlText.match(/<GetKalaListResult>(.*?)<\/GetKalaListResult>/s);

    if (!resultMatch || !resultMatch[1]) {
      throw new Error('Could not find GetKalaListResult in the SOAP API response.');
    }

    // The actual data is often inside another <string> tag and needs to be decoded.
    const stringContentMatch = resultMatch[1].match(/<string.*?>(.*?)<\/string>/s);
    
    let productsData;
    if (stringContentMatch && stringContentMatch[1]) {
      const decodedString = stringContentMatch[1]
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&');
      productsData = JSON.parse(decodedString);
    } else {
      // Fallback if the data is not wrapped in a <string> tag
      productsData = JSON.parse(resultMatch[1]);
    }

    // Return the cleaned-up data as JSON
    return new Response(
      JSON.stringify({ products: productsData }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    // Return a structured error if anything goes wrong
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});
