function Import-AdoEnv {
    param(
        [string]$EnvPath = (Join-Path (Split-Path -Parent $PSScriptRoot) ".env")
    )

    if (-not (Test-Path $EnvPath)) {
        return
    }

    Get-Content $EnvPath | ForEach-Object {
        if ($_ -match '^([^#][^=]+)=(.*)$') {
            $name = $matches[1].Trim()
            $value = $matches[2].Trim().Trim('"').Trim("'")
            [System.Environment]::SetEnvironmentVariable($name, $value, "Process")
        }
    }
}

function Get-AdoEnv {
    Import-AdoEnv

    $org = $env:AZDO_ORG
    if (-not $org) { $org = $env:ADO_MCP_ORG }

    $project = $env:AZDO_PROJECT
    if (-not $project) { $project = $env:ADO_MCP_PROJECT }

    $pat = $env:AZDO_PAT
    if (-not $pat) { $pat = $env:ADO_MCP_AUTH_TOKEN }

    return @{
        Org     = $org
        Project = $project
        Pat     = $pat
        TestPlanId = $env:AZDO_TESTPLAN_ID
        SuiteId    = $env:AZDO_SUITE_ID
    }
}

function Assert-AdoEnv {
    param(
        [switch]$RequirePlanAndSuite
    )
    $envValues = Get-AdoEnv

    $missing = @()
    if (-not $envValues.Org) { $missing += "AZDO_ORG (or ADO_MCP_ORG)" }
    if (-not $envValues.Project) { $missing += "AZDO_PROJECT (or ADO_MCP_PROJECT)" }
    if (-not $envValues.Pat) { $missing += "AZDO_PAT (or ADO_MCP_AUTH_TOKEN)" }
    if ($RequirePlanAndSuite) {
        if (-not $envValues.TestPlanId) { $missing += "AZDO_TESTPLAN_ID" }
        if (-not $envValues.SuiteId) { $missing += "AZDO_SUITE_ID" }
    }

    if ($missing.Count -gt 0) {
        throw "Missing Azure DevOps environment variables: $($missing -join ', ')"
    }

    return $envValues
}
