# Example: Complete Test Case Generation Workflow

This is a real example showing the complete workflow from user story to generated test cases.

## Sample User Story

**Work Item ID:** 12345  
**Title:** User Authentication with Multi-Factor Authentication  
**Sprint:** Sprint 25  
**Priority:** High  

**Description:**
As a user, I want to authenticate using multi-factor authentication so that my account remains secure even if my password is compromised.

**Acceptance Criteria:**
- AC1: User can enter username and password on login page
- AC2: System sends OTP to registered mobile number after password validation
- AC3: User can enter OTP within 5 minutes of receiving it
- AC4: System grants access upon successful OTP validation
- AC5: System locks account temporarily after 3 consecutive failed OTP attempts
- AC6: User receives email notification when account is locked

## Copilot Chat Interaction

**User Input:**
```
I have a user story that needs comprehensive test cases. Please use the generate-testcases-from-story prompt template to create test cases.

User Story ID: 12345
Title: User Authentication with Multi-Factor Authentication
State: Active
Priority: High
Story Points: 8
Sprint: Sprint 25

Story Description:
As a user, I want to authenticate using multi-factor authentication so that my account remains secure even if my password is compromised.

Acceptance Criteria:
- AC1: User can enter username and password on login page
- AC2: System sends OTP to registered mobile number after password validation  
- AC3: User can enter OTP within 5 minutes of receiving it
- AC4: System grants access upon successful OTP validation
- AC5: System locks account temporarily after 3 consecutive failed OTP attempts
- AC6: User receives email notification when account is locked

Generate comprehensive test cases covering positive scenarios, negative scenarios, edge cases, security aspects, and performance considerations.
```

## Generated Test Cases (Copilot Output)

```markdown
# Test Cases for User Story: 12345 - User Authentication with Multi-Factor Authentication

## Story Information
- **Story ID**: 12345
- **Title**: User Authentication with Multi-Factor Authentication
- **Sprint**: Sprint 25
- **Priority**: High

## Acceptance Criteria Summary
1. AC1: User can enter username and password on login page
2. AC2: System sends OTP to registered mobile number after password validation
3. AC3: User can enter OTP within 5 minutes of receiving it
4. AC4: System grants access upon successful OTP validation
5. AC5: System locks account temporarily after 3 consecutive failed OTP attempts
6. AC6: User receives email notification when account is locked

## Generated Test Cases

### TC_12345_001: Valid Username and Password Entry
- **Type**: Functional
- **Priority**: High
- **Preconditions**: 
  - User has valid account with registered mobile number
  - Login page is accessible
- **Test Steps**:
  1. Navigate to login page
  2. Enter valid username in username field
  3. Enter correct password in password field
  4. Click login button
- **Expected Results**: System accepts credentials and proceeds to OTP verification step
- **Test Data**: Valid username/password combination
- **Maps to AC**: AC1, AC2

### TC_12345_002: OTP Generation and Delivery
- **Type**: Integration
- **Priority**: High
- **Preconditions**: 
  - User entered valid credentials
  - Mobile number is registered and active
- **Test Steps**:
  1. Complete valid login (username/password)
  2. Verify OTP generation triggered
  3. Check mobile device for SMS
  4. Verify OTP format and content
- **Expected Results**: 6-digit OTP sent to registered mobile within 30 seconds
- **Test Data**: Valid user with active mobile number
- **Maps to AC**: AC2

### TC_12345_003: Valid OTP Entry Within Time Limit
- **Type**: Functional
- **Priority**: High
- **Preconditions**: 
  - User received OTP via SMS
  - Less than 5 minutes elapsed since OTP generation
- **Test Steps**:
  1. Navigate to OTP entry page
  2. Enter correct 6-digit OTP
  3. Click verify button
- **Expected Results**: User successfully authenticated and redirected to dashboard
- **Test Data**: Valid OTP received within time limit
- **Maps to AC**: AC3, AC4

### TC_12345_004: Invalid Username Entry
- **Type**: Functional
- **Priority**: Medium
- **Preconditions**: 
  - Login page is accessible
- **Test Steps**:
  1. Navigate to login page
  2. Enter non-existent username
  3. Enter any password
  4. Click login button
- **Expected Results**: Error message displayed: "Invalid username or password"
- **Test Data**: Non-existent username
- **Maps to AC**: AC1

### TC_12345_005: Invalid Password Entry
- **Type**: Functional
- **Priority**: Medium
- **Preconditions**: 
  - Login page is accessible
  - Valid username available
- **Test Steps**:
  1. Navigate to login page
  2. Enter valid username
  3. Enter incorrect password
  4. Click login button
- **Expected Results**: Error message displayed: "Invalid username or password"
- **Test Data**: Valid username, invalid password
- **Maps to AC**: AC1

### TC_12345_006: OTP Timeout Validation
- **Type**: Functional
- **Priority**: High
- **Preconditions**: 
  - User received OTP via SMS
  - More than 5 minutes elapsed since OTP generation
- **Test Steps**:
  1. Wait for OTP to expire (>5 minutes)
  2. Navigate to OTP entry page
  3. Enter the expired OTP
  4. Click verify button
- **Expected Results**: Error message: "OTP has expired. Please request a new one."
- **Test Data**: Expired OTP
- **Maps to AC**: AC3

### TC_12345_007: Invalid OTP Entry - Single Attempt
- **Type**: Functional
- **Priority**: Medium
- **Preconditions**: 
  - User received valid OTP
  - Less than 5 minutes elapsed
- **Test Steps**:
  1. Navigate to OTP entry page
  2. Enter incorrect 6-digit OTP
  3. Click verify button
- **Expected Results**: Error message: "Invalid OTP. 2 attempts remaining."
- **Test Data**: Invalid OTP
- **Maps to AC**: AC3, AC5

### TC_12345_008: Account Lockout After 3 Failed OTP Attempts
- **Type**: Functional
- **Priority**: Critical
- **Preconditions**: 
  - User received valid OTP
  - User has made 0 previous failed attempts
- **Test Steps**:
  1. Enter incorrect OTP (1st attempt)
  2. Enter incorrect OTP (2nd attempt)  
  3. Enter incorrect OTP (3rd attempt)
  4. Verify account status
- **Expected Results**: Account locked temporarily, error message displayed
- **Test Data**: 3 different invalid OTPs
- **Maps to AC**: AC5

### TC_12345_009: Email Notification on Account Lock
- **Type**: Integration
- **Priority**: High
- **Preconditions**: 
  - User account just got locked due to failed OTP attempts
  - Valid email address registered
- **Test Steps**:
  1. Trigger account lockout (3 failed OTP attempts)
  2. Check email inbox
  3. Verify email content and sender
- **Expected Results**: Email notification received within 2 minutes of lockout
- **Test Data**: User with valid email address
- **Maps to AC**: AC6

### TC_12345_010: Mobile Number Not Registered
- **Type**: Functional
- **Priority**: Medium
- **Preconditions**: 
  - User account exists but no mobile number registered
- **Test Steps**:
  1. Enter valid username and password
  2. Click login button
- **Expected Results**: Error message: "Please register a mobile number to enable 2FA"
- **Test Data**: User account without mobile number
- **Maps to AC**: AC2

### TC_12345_011: Concurrent Login Attempts
- **Type**: Security
- **Priority**: Medium
- **Preconditions**: 
  - Valid user credentials
  - Multiple browser sessions
- **Test Steps**:
  1. Start login process in Browser 1
  2. Start login process in Browser 2 with same credentials
  3. Complete OTP verification in Browser 1
  4. Try to complete OTP in Browser 2
- **Expected Results**: Second session invalidated, only first session succeeds
- **Test Data**: Same user credentials in multiple sessions
- **Maps to AC**: AC4

### TC_12345_012: OTP Resend Functionality
- **Type**: Functional
- **Priority**: Medium
- **Preconditions**: 
  - User on OTP entry page
  - Previous OTP expired or not received
- **Test Steps**:
  1. Click "Resend OTP" button
  2. Wait for new OTP
  3. Enter new OTP
  4. Click verify
- **Expected Results**: New OTP received, previous OTP invalidated, successful login
- **Test Data**: Valid user account
- **Maps to AC**: AC2, AC3, AC4

## Test Coverage Matrix
| Acceptance Criteria | Test Case IDs | Coverage Type |
|-------------------|---------------|---------------|
| AC1: Username/Password Entry | TC_001, TC_004, TC_005 | Positive, Negative |
| AC2: OTP Generation | TC_001, TC_002, TC_010, TC_012 | Functional, Integration, Edge Case |
| AC3: OTP Time Validation | TC_003, TC_006, TC_007, TC_012 | Positive, Negative, Boundary |
| AC4: Successful Authentication | TC_003, TC_011, TC_012 | Functional, Security |
| AC5: Account Lockout | TC_007, TC_008 | Functional, Security |
| AC6: Email Notification | TC_009 | Integration |

## Test Execution Notes
- **Environment**: Test environment with SMS gateway integration
- **Dependencies**: SMS service, email service, database access
- **Risk Areas**: SMS delivery delays, network timeouts, concurrent user handling
- **Performance**: OTP generation should complete within 30 seconds
- **Security**: Ensure OTPs are cryptographically secure and single-use
```

## Key Benefits Demonstrated

1. **Comprehensive Coverage**: All 6 acceptance criteria covered with multiple test scenarios
2. **Test Types**: Functional, Integration, Security, and Edge cases included
3. **Clear Mapping**: Each test case clearly maps to specific acceptance criteria
4. **Actionable Steps**: Detailed, executable test steps with expected results
5. **Risk-Based**: Critical security scenarios prioritized appropriately
6. **Real-World Scenarios**: Includes edge cases like concurrent logins, resend functionality

## Next Steps

1. **Review with Team**: Share generated test cases with developers and BA
2. **Refine as Needed**: Add team-specific requirements or modify priorities
3. **Execute Tests**: Use test cases for manual testing or automation scripts
4. **Upload to ADO**: Use the upload script to create test cases in Azure DevOps
5. **Link to Story**: Ensure traceability between story and test cases

This example shows how the automated workflow can generate professional, comprehensive test cases that would typically take hours to create manually, completed in just minutes with GitHub Copilot.