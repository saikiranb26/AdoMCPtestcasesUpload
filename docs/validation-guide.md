# 🧪 Dynamic Task Validation System

## 📋 Overview

This validation system follows the `validate-task.prompt.md` instructions and provides dynamic, context-driven task validation with **no hardcoded values**.

## 🎯 Key Features

✅ **Dynamic Input System**: All validation criteria read from context file  
✅ **Acceptance Criteria Verification**: Automated verification of all ACs  
✅ **Test Suite Integration**: Runs and analyzes test results  
✅ **Documentation Checking**: Verifies required and updated docs  
✅ **Go/No-Go Recommendations**: Final validation verdict  

## 🛠️ Usage

### Basic Validation
```powershell
# Use default context file
npm run validate:task

# Use custom context file  
npm run validate:task config/validation-context.json
```

### Create Custom Context
```json
{
  "validation": {
    "taskId": "your-task-id",
    "taskDescription": "Your task description",
    "acceptanceCriteria": [
      {
        "id": "AC1",
        "description": "Your acceptance criteria",
        "expected": "Expected outcome",
        "testCommands": ["npm run test-command"],
        "verificationFiles": ["path/to/verification/files/*.ext"]
      }
    ],
    "relevantFiles": ["scripts/your-script.ts"],
    "testSuite": {
      "command": "npm test",
      "alternativeCommands": ["npm run health:check"]
    },
    "documentation": {
      "required": ["docs/required-doc.md"],
      "updated": ["package.json"]
    }
  },
  "environment": {
    "testStories": ["154746", "182549"],
    "generatedFilesPath": "generated-testcases/",
    "configPath": "config/"
  }
}
```

## 📊 Validation Process

### Step 1: Implementation Check
- ✅ Verifies all relevant files exist
- 📊 Shows file sizes and modification dates
- 🔍 Reports missing implementation files

### Step 2: Acceptance Criteria Verification  
- 🎯 Tests each AC individually
- 🚀 Runs test commands dynamically
- 📁 Checks for verification files (supports glob patterns)
- ✅/⚠️/❌ Marks AC status (met/partial/not-met)

### Step 3: Test Suite Analysis
- 🧪 Runs primary test suite 
- 🔄 Falls back to alternative commands if needed
- 📈 Parses test results (passed/failed/skipped)
- 📊 Reports test coverage and success rates

### Step 4: Documentation Review
- 📚 Checks required documentation exists
- 📝 Verifies updated files are present  
- 📊 Shows file stats and modification dates
- 📋 Reports documentation completeness

### Step 5: Final Recommendation
- ✅ **GO**: All criteria met, tests pass, docs complete
- ⚠️ **CONDITIONAL GO**: >80% criteria met, minor issues
- ❌ **NO-GO**: <80% criteria met, critical issues

## 🎯 Example Validation Report

```
**Validation Report for Task: Complete Test Case Management Solution**

🎯 **Acceptance Criteria:**
✅ AC1: Command executed successfully, 2 verification files found  
✅ AC2: Command executed successfully, 2 verification files found
✅ AC3: Command executed successfully, 2 verification files found
✅ AC4: Command executed successfully, 4 verification files found  
✅ AC5: 1 verification files found - implementation appears complete
✅ AC6: 1 verification files found - implementation appears complete

🧪 **Test Suite:**
1 passed, 0 skipped, 0 failed (1 total)

📚 **Documentation:**  
Required: 4/4 present
Updated: 2/2 present

🎯 **Final Recommendation:**
✅ **GO** - All acceptance criteria met, tests pass, documentation complete

📊 **Metrics:**
   🎯 AC Success: 6/6 (100%)
   🧪 Test Success: 1/1 (100%)  
   📚 Doc Completeness: 4/4 (100%)
```

## 🔧 Configuration

### Context File Structure
- **validation.taskId**: Unique identifier for the task
- **validation.taskDescription**: Human-readable task description
- **validation.acceptanceCriteria**: Array of ACs to verify
- **validation.relevantFiles**: Files to check for implementation
- **validation.testSuite**: Commands to run for testing
- **validation.documentation**: Required and updated docs
- **environment**: Test data and paths

### Acceptance Criteria Format
Each AC includes:
- **id**: Unique identifier (AC1, AC2, etc.)
- **description**: What the AC validates
- **expected**: Expected outcome
- **testCommands**: Commands to run for verification
- **verificationFiles**: Files/patterns that prove AC is met

### File Pattern Support
- ✅ Glob patterns: `generated-testcases/*.xlsx`
- ✅ Wildcards: `TestCases_*_*.xlsx` 
- ✅ Direct paths: `config/specific-file.json`
- ✅ Multiple patterns per AC

## 🚀 Integration with Existing Workflow

### After Task Implementation
```powershell
# 1. Update context file with your task details
# 2. Run validation
npm run validate:task config/your-context.json

# 3. Address any issues found
# 4. Re-run validation until GO recommendation
```

### CI/CD Integration
```yaml
- name: Validate Task Implementation
  run: npm run validate:task config/validation-context.json
```

## 🎉 Benefits

✅ **No Hardcoded Values**: Everything driven by context file  
✅ **Reusable**: Same validator for different tasks  
✅ **Comprehensive**: Covers code, tests, and documentation  
✅ **Automated**: Minimal manual verification needed  
✅ **Actionable**: Clear Go/No-Go recommendations  
✅ **Traceable**: Full audit trail of validation process  

## 📋 Example Context Files

### Simple Task Validation
```json
{
  "validation": {
    "taskId": "simple-feature",
    "taskDescription": "Add new API endpoint",
    "acceptanceCriteria": [
      {
        "id": "AC1", 
        "description": "API endpoint responds correctly",
        "expected": "Endpoint returns 200 status",
        "testCommands": ["curl -f http://localhost:3000/api/test"],
        "verificationFiles": ["src/routes/test.js"]
      }
    ],
    "relevantFiles": ["src/routes/test.js"],
    "testSuite": {"command": "npm test"},
    "documentation": {
      "required": ["docs/api.md"],
      "updated": ["package.json"]
    }
  }
}
```

### Complex Workflow Validation  
```json
{
  "validation": {
    "taskId": "end-to-end-workflow",
    "taskDescription": "Complete user management system", 
    "acceptanceCriteria": [
      {
        "id": "AC1",
        "description": "User creation workflow",
        "expected": "Users can be created via API and UI",
        "testCommands": ["npm run test:user-creation", "npm run test:ui"],
        "verificationFiles": ["src/user/*.js", "tests/user/*.spec.js"]
      }
    ],
    "relevantFiles": ["src/user/", "tests/user/", "docs/"],
    "testSuite": {
      "command": "npm run test:all",
      "alternativeCommands": ["npm run test:unit", "npm run test:integration"]
    }
  }
}
```

**🎯 This validation system ensures every task meets all requirements with zero manual verification and complete traceability!**