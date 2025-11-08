# ==============================================================================
# Pelta Store - Product Synchronization Script for Windows Server
# ==============================================================================
#
# Description:
# This script fetches product data from the local Kara API and "pushes" it
# to the Supabase backend for the Pelta online store.
#
# Instructions:
# 1. SET THE SECRET TOKEN: Replace "YOUR_SUPER_SECRET_TOKEN_HERE" with the
#    secret token you created in your Supabase project settings.
# 2. RUN THE SCRIPT: Execute this script in PowerShell on your Windows Server.
# 3. AUTOMATE: Use Windows Task Scheduler to run this script periodically
#    (e.g., every hour) to keep the online store's inventory in sync.
#
# ==============================================================================

# --- CONFIGURATION ---
# IMPORTANT: Replace this with the secret token you created in Supabase Edge Functions settings.
$secretToken = "YOUR_SUPER_SECRET_TOKEN_HERE"

# The URL of your Supabase "ingest-products" function.
# IMPORTANT: Replace "vfxbgeeblccfzslwpauz" with your actual Supabase project ID.
$supabaseIngestUrl = "https://vfxbgeeblccfzslwpauz.supabase.co/functions/v1/ingest-products"

# The local URL of your Kara SOAP API.
$karaApiUrl = "http://185.112.38.124:61440/karaapi.asmx"
$soapAction = "http://tempuri.org/GetKalaList"

# The XML body for the SOAP request.
$soapEnvelope = @"
<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <GetKalaList xmlns="http://tempuri.org/" />
  </soap:Body>
</soap:Envelope>
"@

# --- SCRIPT LOGIC ---
Write-Host "Starting product synchronization for Pelta Store..."

try {
    # Step 1: Call the local Kara SOAP API to get product data.
    Write-Host "Fetching products from Kara API at $karaApiUrl..."
    $headers = @{
        "Content-Type" = "text/xml; charset=utf-8"
        "SOAPAction"   = $soapAction
    }

    $responseXml = Invoke-WebRequest -Uri $karaApiUrl -Method Post -Body $soapEnvelope -Headers $headers -UseBasicParsing
    
    # Convert the XML response to an XML object.
    [xml]$xmlDoc = $responseXml.Content

    # Navigate through the SOAP XML structure to find the result string.
    # This path might need adjustment if the API's response structure is different.
    $resultString = $xmlDoc.Envelope.Body.GetKalaListResponse.GetKalaListResult.string

    if (-not $resultString) {
        throw "Could not find product data string in Kara API response. Please check the API."
    }

    # The result is an XML-encoded string containing JSON. We need to decode it.
    $decodedJsonString = [System.Web.HttpUtility]::HtmlDecode($resultString)
    Write-Host "Successfully fetched and decoded product data from Kara API."

    # Step 2: Push the JSON data to the Supabase ingest function.
    Write-Host "Sending product data to Supabase at $supabaseIngestUrl..."
    $supabaseHeaders = @{
        "Content-Type"  = "application/json"
        "Authorization" = "Bearer $secretToken"
    }

    $supabaseResponse = Invoke-RestMethod -Uri $supabaseIngestUrl -Method Post -Body $decodedJsonString -Headers $supabaseHeaders
    
    Write-Host "Synchronization complete!"
    Write-Host "Supabase response: $($supabaseResponse | ConvertTo-Json)"

}
catch {
    Write-Error "An error occurred during synchronization: $_"
    # You can add more robust error handling here, like writing to a log file.
}

Write-Host "Script finished."
