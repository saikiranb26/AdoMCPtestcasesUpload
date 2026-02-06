# Create Test Case 189675 TC006: Verify Integration and API Functionality
# This script uses the exact JSON payload from last-create-testcase.json

param(
    [string]$JsonFile = "last-create-testcase.json"
)

Write-Host "🚀 Creating Test Case from JSON payload..." -ForegroundColor Green

# Set up authentication and environment
. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv
$PAT = $ado.Pat
$org = $ado.Org
$project = $ado.Project

Write-Host "Organization: $org" -ForegroundColor Yellow
Write-Host "Project: $project" -ForegroundColor Yellow

# Setup authentication headers
$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$PAT"))
$headers = @{
    Authorization = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json'
}

# Read the JSON payload
if (-not (Test-Path $JsonFile)) {
    Write-Host "❌ ERROR: JSON file '$JsonFile' not found!" -ForegroundColor Red
    exit 1
}

$jsonPayload = Get-Content $JsonFile -Raw
Write-Host "📄 Loaded JSON payload from: $JsonFile" -ForegroundColor Cyan

# Extract title for display
try {
    $payloadObj = $jsonPayload | ConvertFrom-Json
    $titleField = $payloadObj | Where-Object { $_.path -eq "/fields/System.Title" }
    $testTitle = if ($titleField) { $titleField.value } else { "Test Case" }
    Write-Host "📝 Creating: $testTitle" -ForegroundColor Magenta
} catch {
    Write-Host "⚠️  Could not parse title from JSON" -ForegroundColor Yellow
}

# Create the test case
$createUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/`$Test Case?api-version=7.0"

Write-Host "`n🔨 Sending request to Azure DevOps..." -ForegroundColor Yellow

try {
    $createResponse = Invoke-RestMethod -Uri $createUri -Method POST -Headers $headers -Body $jsonPayload -ErrorAction Stop
    
    Write-Host "`n✅ SUCCESS! Test Case Created:" -ForegroundColor Green
    Write-Host "   📋 ID: $($createResponse.id)" -ForegroundColor White
    Write-Host "   📝 Title: $($createResponse.fields.'System.Title')" -ForegroundColor Cyan
    Write-Host "   🏷️  Type: $($createResponse.fields.'System.WorkItemType')" -ForegroundColor Cyan
    Write-Host "   📍 Area: $($createResponse.fields.'System.AreaPath')" -ForegroundColor Cyan
    Write-Host "   🔄 Iteration: $($createResponse.fields.'System.IterationPath')" -ForegroundColor Cyan
    Write-Host "   ⭐ Priority: $($createResponse.fields.'Microsoft.VSTS.Common.Priority')" -ForegroundColor Cyan
    
    Write-Host "`n🔗 Quick Access Links:" -ForegroundColor Yellow
    Write-Host "   📋 Work Item: $($createResponse._links.html.href)" -ForegroundColor Blue
    Write-Host "   🌐 Direct Link: https://dev.azure.com/$org/$project/_workitems/edit/$($createResponse.id)" -ForegroundColor Blue
    
    # Check if test steps were added
    if ($createResponse.fields.'Microsoft.VSTS.TCM.Steps') {
        Write-Host "`n📋 Test Steps: Successfully added test steps" -ForegroundColor Green
    }
    
    # Check if linked to story
    if ($createResponse.relations -and $createResponse.relations.Count -gt 0) {
        Write-Host "🔗 Work Item Links: Successfully linked to Story 189675" -ForegroundColor Green
    }
    
    Write-Host "`n🎉 Test case creation completed successfully!" -ForegroundColor Green
    
} catch {
    Write-Host "`n❌ FAILED to create test case!" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    
    if ($_.Exception.Response) {
        try {
            $responseStream = $_.Exception.Response.GetResponseStream()
            $reader = New-Object System.IO.StreamReader($responseStream)
            $responseText = $reader.ReadToEnd()
            Write-Host "`n🔍 Detailed Error Response:" -ForegroundColor Gray
            Write-Host $responseText -ForegroundColor Gray
            
            # Try to parse and display specific field errors
            try {
                $errorObj = $responseText | ConvertFrom-Json
                if ($errorObj.message) {
                    Write-Host "`n📝 Error Message: $($errorObj.message)" -ForegroundColor Yellow
                }
            } catch {
                # Could not parse error response
            }
            
        } catch {
            Write-Host "🔍 Could not read detailed error response" -ForegroundColor Gray
        }
    }
    
    Write-Host "`n💡 Troubleshooting suggestions:" -ForegroundColor Yellow
    Write-Host "   1. Check if PAT token has correct permissions (Work Items: Read & write)" -ForegroundColor White
    Write-Host "   2. Verify organization and project names are correct" -ForegroundColor White
    Write-Host "   3. Ensure JSON payload format is valid for Azure DevOps" -ForegroundColor White
    Write-Host "   4. Check if Story 189675 exists and is accessible" -ForegroundColor White
    
    exit 1
}
