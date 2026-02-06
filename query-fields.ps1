$headers = @{
    'Authorization' = "Basic $([Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$env:AZDO_PAT")))"
    'Content-Type' = 'application/json'
}

$org = 'trintech-coe'
$project = 'Cadency'

Write-Host " Querying Azure DevOps REST API for Test Case work item rules..."

try {
    # Get work item type definition via REST API
    $url = "https://dev.azure.com/$org/$project/_apis/wit/workitemtypes/Test%20Case?api-version=6.0"
    $response = Invoke-RestMethod -Uri $url -Headers $headers -Method Get
    
    Write-Host " Got work item type definition"
    
    Write-Host "`n REQUIRED FIELDS:"
    Write-Host "==================="
    
    foreach ($field in $response.fields) {
        if ($field.alwaysRequired) {
            Write-Host " $($field.referenceName) ($($field.name))"
            if ($field.name -like "*time*" -or $field.name -like "*estimated*" -or $field.referenceName -like "*time*" -or $field.referenceName -like "*estimated*") {
                Write-Host "    TIME FIELD FOUND: $($field.referenceName)" -ForegroundColor Green
                if ($field.allowedValues) {
                    Write-Host "    Allowed values: $($field.allowedValues -join ', ')"
                }
                if ($field.defaultValue) {
                    Write-Host "    Default: $($field.defaultValue)"
                }
            }
        }
    }
    
    Write-Host "`n  ALL TIME-RELATED FIELDS:"
    Write-Host "============================="
    
    foreach ($field in $response.fields) {
        if ($field.name -like "*time*" -or $field.name -like "*estimated*" -or $field.referenceName -like "*time*" -or $field.referenceName -like "*estimated*") {
            Write-Host " $($field.referenceName) ($($field.name)) - Required: $($field.alwaysRequired)"
            if ($field.allowedValues) {
                Write-Host "    Allowed values: $($field.allowedValues -join ', ')"
            }
            if ($field.defaultValue) {
                Write-Host "    Default: $($field.defaultValue)"
            }
        }
    }
    
} catch {
    Write-Host " Error querying REST API: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Falling back to direct field testing..."
}
