#!/usr/bin/env pwsh

# Manual Story Data Input Script for Azure DevOps Story 182659
# This script helps you provide real story details when MCP authentication fails

param(
    [Parameter(Mandatory=$true, HelpMessage="Story Title")]
    [string]$Title,
    
    [Parameter(Mandatory=$true, HelpMessage="Story Description")]
    [string]$Description,
    
    [Parameter(HelpMessage="Acceptance Criteria (separated by |)")]
    [string]$AcceptanceCriteria = "",
    
    [Parameter(HelpMessage="Assigned To")]
    [string]$AssignedTo = "Development Team",
    
    [Parameter(HelpMessage="Story State")]
    [string]$State = "Active",
    
    [Parameter(HelpMessage="Area Path")]
    [string]$AreaPath = "Product",
    
    [Parameter(HelpMessage="Tags (comma separated)")]
    [string]$Tags = ""
)

Write-Host ""
Write-Host "MANUAL STORY DATA INPUT" -ForegroundColor Green
Write-Host "======================" -ForegroundColor Green
Write-Host ""

Write-Host "Setting environment variables for Story 182659..." -ForegroundColor Yellow

# Set environment variables for the workflow
$env:STORY_TITLE = $Title
$env:STORY_DESCRIPTION = $Description
$env:STORY_ACCEPTANCE_CRITERIA = $AcceptanceCriteria
$env:STORY_ASSIGNED_TO = $AssignedTo
$env:STORY_STATE = $State
$env:STORY_AREA_PATH = $AreaPath
$env:STORY_TAGS = $Tags

Write-Host "Story Details Set:" -ForegroundColor Cyan
Write-Host "  Title: $Title" -ForegroundColor White
Write-Host "  Description: $($Description.Substring(0, [Math]::Min(60, $Description.Length)))..." -ForegroundColor White
Write-Host "  Acceptance Criteria: $($AcceptanceCriteria.Split('|').Length) items" -ForegroundColor White
Write-Host "  Assigned To: $AssignedTo" -ForegroundColor White

Write-Host ""
Write-Host "Now run the workflow:" -ForegroundColor Yellow
Write-Host "  .\quick-start-testcase-workflow-clean.ps1 -StoryId 182659 -TestPlanId 178798 -SuiteId 186925" -ForegroundColor White
Write-Host ""
Write-Host "Or directly:" -ForegroundColor Yellow  
Write-Host "  npx ts-node master-testcase-workflow.ts 182659 178798 186925" -ForegroundColor White