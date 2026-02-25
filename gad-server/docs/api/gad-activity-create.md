# GAD Activity API - Create Activity

**Complete Guide** with solution for focusType enum error

---

## ❌ Common Error - SOLVED!

### The Error:

```json
{
  "success": false,
  "message": "Failed to create activity",
  "error": [
    {
      "field": "(query)",
      "message": "Invalid data passed to Prisma query"
    }
  ]
}
```

**Backend Error Details:**

```
Invalid value for argument `focusType`. Expected FocusType.
focusType: "Client-Focused"  // ❌ WRONG (with hyphen)
           ~~~~~~~~~~~~~~~~
```

### ✅ The Solution:

**Problem:** Prisma schema uses **underscores** (`Client_Focused`), not hyphens (`Client-Focused`)

**Prisma Schema Definition:**

```prisma
enum FocusType {
  Client_Focused       @map("Client-Focused")       // Code uses underscore
  Organization_Focused @map("Organization-Focused") // Database stores hyphen
}
```

**What This Means:**

- ✅ In your JSON request: Use `"Client_Focused"` (underscore)
- ✅ In your JSON request: Use `"Organization_Focused"` (underscore)
- ❌ Don't use: `"Client-Focused"` (hyphen)
- ❌ Don't use: `"Organization-Focused"` (hyphen)

**Why?** Prisma automatically maps underscore to hyphen in the database. You just send the enum name!

---

## ✅ Correct API Usage

### **POST** `/api/gad-activities`

Creates a new GAD activity for a specific GAD plan.

---

## Complete Working Examples

### **Example 1: Client-Focused Activity**

```json
POST /api/gad-activities
{
  "gadPlanId": 1,
  "activity": "Women's Livelihood Skills Training Program",
  "gadIssueOrMandates": "Limited economic opportunities for women in rural communities",
  "indicatorTarget": "At least 150 women trained in livelihood skills; 80% establish micro-enterprises within 6 months",
  "objective": "To enhance economic empowerment of women through skills development and entrepreneurship training",
  "timeline": "January - June 2025",
  "budget": 250000,
  "budgetSourceId": 2,
  "status": "Pending",
  "focusType": "Client_Focused",
  "relevantLguProgramOrProject": "Municipal Women's Economic Empowerment Initiative",
  "responsibleOfficeUnitIds": [1, 3],
  "relevantAgencyIds": [2, 5]
}
```

**What makes it Client-Focused:**

- Direct services to beneficiaries (women in community)
- Target: External clients/citizens
- Outcome: Improved services for target groups

---

### **Example 2: Organization-Focused Activity**

```json
POST /api/gad-activities
{
  "gadPlanId": 1,
  "activity": "Gender-Sensitivity Training for LGU Personnel",
  "gadIssueOrMandates": "Lack of gender mainstreaming capacity among government staff",
  "indicatorTarget": "100% of LGU staff complete gender sensitivity training; 90% demonstrate improved knowledge in post-assessment",
  "objective": "To build institutional capacity for gender-responsive governance and service delivery",
  "timeline": "March - May 2025",
  "budget": 180000,
  "budgetSourceId": 2,
  "status": "Pending",
  "focusType": "Organization_Focused",
  "relevantLguProgramOrProject": "LGU Capacity Building Program",
  "responsibleOfficeUnitIds": [1, 4],
  "relevantAgencyIds": [1, 3]
}
```

**What makes it Organization-Focused:**

- Training for internal staff/organization
- Target: Government employees
- Outcome: Improved organizational capacity

---

## Request Format

### **Endpoint:**

```
POST /api/gad-activities
```

### **Headers:**

```
Authorization: Bearer <YOUR_JWT_TOKEN>
Content-Type: application/json
```

### **Required Fields:**

```typescript
{
  gadPlanId: number,                    // REQUIRED - Must be valid GAD plan ID
  activity: string,                     // REQUIRED - Activity description
  budget: number,                       // REQUIRED - Must be >= 0
}
```

### **Optional Fields:**

```typescript
{
  gadIssueOrMandates: string,           // Optional
  indicatorTarget: string,              // Optional (NOT indicator_target)
  objective: string,                    // Optional
  timeline: string,                     // Optional
  budgetSourceId: number,               // Optional - Must be valid if provided
  status: "Pending" | "Completed" | "Rejected" | "Canceled",  // Optional, default: "Pending"
  focusType: "Client_Focused" | "Organization_Focused",       // Optional, default: "Client_Focused"
  relevantLguProgramOrProject: string,  // Optional
  responsibleOfficeUnitIds: number[],   // Optional - Array of office/unit IDs
  relevantAgencyIds: number[]           // Optional - Array of agency IDs
}
```

---

## ❌ Common Mistakes That Cause Errors

### **Mistake 1: Wrong focusType Value (THE MAIN ISSUE!)**

```json
// ❌ WRONG - Using hyphen
{
  "focusType": "Client-Focused"  // WRONG! Will cause Prisma error
}

// ❌ WRONG - Using hyphen
{
  "focusType": "Organization-Focused"  // WRONG! Will cause Prisma error
}

// ✅ CORRECT - Using underscore
{
  "focusType": "Client_Focused"  // CORRECT! Matches Prisma enum
}

// ✅ CORRECT - Using underscore
{
  "focusType": "Organization_Focused"  // CORRECT! Matches Prisma enum
}
```

### **Mistake 2: Wrong Field Name**

```json
// ❌ WRONG - Uses snake_case
{
  "indicator_target": "Number of staff: 120"  // WRONG!
}

// ✅ CORRECT - Uses camelCase
{
  "indicatorTarget": "Number of staff: 120"   // CORRECT!
}
```

### **Mistake 3: Invalid GAD Plan ID**

```json
// ❌ WRONG - GAD plan doesn't exist
{
  "gadPlanId": 999, // This plan doesn't exist in database
  "activity": "Training",
  "budget": 50000
}

// Error: "GAD Plan does not exist"
```

### **Mistake 4: Invalid Office/Unit IDs**

```json
// ❌ WRONG - Office unit doesn't exist
{
  "gadPlanId": 1,
  "activity": "Training",
  "budget": 50000,
  "responsibleOfficeUnitIds": [999] // This office doesn't exist
}

// Error: "Office/Unit with ID 999 does not exist"
```

### **Mistake 5: Negative Budget**

```json
// ❌ WRONG - Budget must be non-negative
{
  "gadPlanId": 1,
  "activity": "Training",
  "budget": -50000 // Negative!
}

// Error: "Budget must be non-negative"
```

---

## Success Response

### **201 Created**

```json
{
  "success": true,
  "message": "Activity created successfully",
  "data": {
    "id": 15,
    "gadPlanId": 1,
    "activity": "Women's Livelihood Skills Training Program",
    "gadIssueOrMandates": "Limited economic opportunities for women in rural communities",
    "indicatorTarget": "At least 150 women trained; 80% establish micro-enterprises",
    "objective": "To enhance economic empowerment of women",
    "timeline": "January - June 2025",
    "budget": 250000,
    "budgetSourceId": 2,
    "aiGenerated": false,
    "status": "Pending",
    "focusType": "Client_Focused",
    "relevantLguProgramOrProject": "Women's Economic Empowerment Initiative",
    "createdAt": "2024-12-02T08:30:00.000Z",
    "updatedAt": "2024-12-02T08:30:00.000Z",
    "gadPlan": {
      "id": 1,
      "title": "Gender Mainstreaming Plan 2025"
    },
    "budgetSource": {
      "id": 2,
      "name": "GAD Budget"
    },
    "responsibleOfficeUnits": [
      {
        "id": 1,
        "officeUnit": {
          "id": 1,
          "name": "Gender and Development Focal Point"
        }
      }
    ],
    "relevantAgencies": [
      {
        "id": 1,
        "agency": {
          "id": 2,
          "name": "Philippine Commission on Women"
        }
      }
    ]
  }
}
```

---

## Field Name Reference

### ✅ Correct Field Names (camelCase)

```typescript
{
  gadPlanId; // ✅ NOT gad_plan_id
  activity; // ✅ NOT Activity
  gadIssueOrMandates; // ✅ NOT gad_issue_or_mandates
  indicatorTarget; // ✅ NOT indicator_target
  objective; // ✅ NOT Objective
  timeline; // ✅ NOT Timeline
  budget; // ✅ NOT Budget
  budgetSourceId; // ✅ NOT budget_source_id
  aiGenerated; // ✅ NOT ai_generated
  status; // ✅ NOT Status
  focusType; // ✅ NOT focus_type (and must use underscore in value!)
  relevantLguProgramOrProject; // ✅ NOT relevant_lgu_program_or_project
  responsibleOfficeUnitIds; // ✅ NOT responsible_office_unit_ids
  relevantAgencyIds; // ✅ NOT relevant_agency_ids
}
```

---

## Focus Type Guide

### When to Use `Client_Focused`

Activities that **directly serve external beneficiaries/clients:**

**Examples:**

- ✅ Women's livelihood training programs
- ✅ Health services for mothers
- ✅ Support services for GBV victims
- ✅ Scholarships for girls
- ✅ Community-based gender equality programs
- ✅ Public awareness campaigns

**Characteristics:**

- Target: Citizens, community members, specific groups
- Impact: Direct benefit to external stakeholders
- Delivery: Services/programs to the public

---

### When to Use `Organization_Focused`

Activities that **build internal capacity/improve organization:**

**Examples:**

- ✅ Staff gender sensitivity training
- ✅ GAD focal point strengthening
- ✅ Policy development/review
- ✅ Organizational gender audits
- ✅ Internal reporting systems
- ✅ Employee capacity building

**Characteristics:**

- Target: LGU staff, government employees
- Impact: Improved organizational performance
- Delivery: Internal improvements/training

---

## Quick Copy-Paste Examples

### Minimal Client-Focused Activity

```json
{
  "gadPlanId": 1,
  "activity": "Women Empowerment Workshop",
  "budget": 100000,
  "focusType": "Client_Focused"
}
```

### Minimal Organization-Focused Activity

```json
{
  "gadPlanId": 1,
  "activity": "Staff Gender Training",
  "budget": 80000,
  "focusType": "Organization_Focused"
}
```

### Full Client-Focused Example (Copy-Paste Ready)

```json
{
  "gadPlanId": 1,
  "activity": "Handicraft Skills Development Program for Women",
  "gadIssueOrMandates": "Boosting local economies through women's handicrafts",
  "indicatorTarget": "Establish a market for handicrafts created by 50 women artisans by mid-2025",
  "objective": "To provide training in various handicraft techniques that promote creativity and entrepreneurship among women",
  "timeline": "Q1-Q2 2025",
  "budget": 175000,
  "budgetSourceId": 2,
  "status": "Pending",
  "focusType": "Client_Focused",
  "relevantLguProgramOrProject": "Women's Livelihood Development Program",
  "responsibleOfficeUnitIds": [1],
  "relevantAgencyIds": [1]
}
```

### Full Organization-Focused Example (Copy-Paste Ready)

```json
{
  "gadPlanId": 1,
  "activity": "Comprehensive Gender Mainstreaming Training for All LGU Departments",
  "gadIssueOrMandates": "Insufficient understanding of gender issues among government personnel",
  "indicatorTarget": "100% of department heads trained; 85% of line staff complete basic gender training by Q3 2025",
  "objective": "To institutionalize gender-responsive planning, budgeting, and service delivery across all LGU departments",
  "timeline": "February - August 2025",
  "budget": 220000,
  "budgetSourceId": 2,
  "status": "Pending",
  "focusType": "Organization_Focused",
  "relevantLguProgramOrProject": "LGU Institutional Capacity Development Program",
  "responsibleOfficeUnitIds": [1, 4],
  "relevantAgencyIds": [1, 3]
}
```

---

## Validation Rules

### Focus Type

- **Optional** (defaults to "Client_Focused")
- **Allowed values (EXACT spelling with underscore):**
  - `"Client_Focused"` ✅
  - `"Organization_Focused"` ✅
- **Invalid values:**
  - `"Client-Focused"` ❌ (hyphen will cause Prisma error)
  - `"Organization-Focused"` ❌ (hyphen will cause Prisma error)
  - `"ClientFocused"` ❌ (no separator)
  - `"client_focused"` ❌ (lowercase)

### Status

- **Optional** (defaults to "Pending")
- **Allowed values:**
  - `"Pending"`
  - `"Completed"`
  - `"Rejected"`
  - `"Canceled"`

### Budget

- **Required**
- **Must be:** >= 0 (non-negative)
- **Type:** Number (not string)

---

## Testing with cURL

### Client-Focused Example

```bash
curl -X POST http://localhost:3000/api/gad-activities \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "gadPlanId": 1,
    "activity": "Women Empowerment Workshop",
    "budget": 100000,
    "focusType": "Client_Focused",
    "responsibleOfficeUnitIds": [1]
  }'
```

### Organization-Focused Example

```bash
curl -X POST http://localhost:3000/api/gad-activities \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "gadPlanId": 1,
    "activity": "Staff Gender Training",
    "budget": 80000,
    "focusType": "Organization_Focused",
    "responsibleOfficeUnitIds": [1]
  }'
```

---

## Troubleshooting Checklist

If you receive "Invalid data passed to Prisma query":

- [ ] **CHECK focusType VALUE** - Must use underscore: `"Client_Focused"` or `"Organization_Focused"`
- [ ] Check all field names are **camelCase** (not snake_case)
- [ ] Verify `gadPlanId` exists in database
- [ ] Verify all `responsibleOfficeUnitIds` exist (if provided)
- [ ] Verify all `relevantAgencyIds` exist (if provided)
- [ ] Verify `budgetSourceId` exists (if provided)
- [ ] Ensure `budget` is a **number**, not string
- [ ] Ensure `status` is exact enum value
- [ ] Verify JWT token is valid and not expired

---

## Common Error Messages

### ❌ focusType Error

```
Invalid value for argument `focusType`. Expected FocusType.
focusType: "Client-Focused"
           ~~~~~~~~~~~~~~~~
```

**Solution:** Change `"Client-Focused"` to `"Client_Focused"` (underscore, not hyphen)

### ❌ Validation Error

```json
{
  "success": false,
  "message": "Invalid input data",
  "error": [
    {
      "field": "gadPlanId",
      "message": "GAD Plan does not exist"
    }
  ]
}
```

**Solution:** Verify GAD plan exists: `GET /api/gad-plans`

---

**Last Updated:** December 2, 2025  
**Status:** ✅ Complete with focusType Solution
**Key Fix:** Use `Client_Focused` (underscore), not `Client-Focused` (hyphen)

---

## Request Format

### **Endpoint:**

```
POST /api/gad-activities
```

### **Headers:**

```
Authorization: Bearer <YOUR_JWT_TOKEN>
Content-Type: application/json
```

### **Required Fields:**

```typescript
{
  gadPlanId: number,                    // REQUIRED - Must be valid GAD plan ID
  activity: string,                     // REQUIRED - Activity description
  budget: number,                       // REQUIRED - Must be >= 0
  responsibleOfficeUnitIds: number[]    // REQUIRED - At least one office/unit ID
}
```

### **Optional Fields:**

```typescript
{
  gadIssueOrMandates: string,           // Optional
  indicatorTarget: string,              // Optional (NOT indicator_target)
  objective: string,                    // Optional
  timeline: string,                     // Optional
  budgetSourceId: number,               // Optional - Must be valid if provided
  status: "Pending" | "Completed" | "Rejected" | "Canceled",  // Optional, default: "Pending"
  focusType: "Client_Focused" | "Organization_Focused",       // Optional, default: "Client_Focused"
  relevantLguProgramOrProject: string,  // Optional
  relevantAgencyIds: number[]           // Optional - Array of agency IDs
}
```

---

## ✅ Correct Request Example

```json
POST /api/gad-activities
{
  "gadPlanId": 1,
  "activity": "Conduct gender-sensitivity training for frontline staff",
  "gadIssueOrMandates": "Lack of gender mainstreaming in service delivery",
  "indicatorTarget": "Number of staff trained: 120; 90% demonstrate improved knowledge",
  "objective": "Improve staff capacity to integrate gender perspectives into services",
  "timeline": "January - March 2025",
  "budget": 150000,
  "budgetSourceId": 2,
  "status": "Pending",
  "focusType": "Organization_Focused",
  "relevantLguProgramOrProject": "Municipal Gender Resource Center Training Initiative",
  "responsibleOfficeUnitIds": [1, 3],
  "relevantAgencyIds": [2, 5]
}
```

---

## ❌ Common Mistakes That Cause Errors

### **Mistake 1: Wrong Field Name**

```json
// ❌ WRONG - Uses snake_case
{
  "indicator_target": "Number of staff: 120"  // WRONG!
}

// ✅ CORRECT - Uses camelCase
{
  "indicatorTarget": "Number of staff: 120"   // CORRECT!
}
```

### **Mistake 2: Missing Required Fields**

```json
// ❌ WRONG - Missing responsibleOfficeUnitIds
{
  "gadPlanId": 1,
  "activity": "Training",
  "budget": 50000
  // Missing responsibleOfficeUnitIds!
}

// ✅ CORRECT
{
  "gadPlanId": 1,
  "activity": "Training",
  "budget": 50000,
  "responsibleOfficeUnitIds": [1]  // Required!
}
```

### **Mistake 3: Invalid GAD Plan ID**

```json
// ❌ WRONG - GAD plan doesn't exist
{
  "gadPlanId": 999, // This plan doesn't exist in database
  "activity": "Training",
  "budget": 50000,
  "responsibleOfficeUnitIds": [1]
}

// Error: "GAD Plan does not exist"
```

### **Mistake 4: Invalid Office/Unit IDs**

```json
// ❌ WRONG - Office unit doesn't exist
{
  "gadPlanId": 1,
  "activity": "Training",
  "budget": 50000,
  "responsibleOfficeUnitIds": [999] // This office doesn't exist
}

// Error: "Office/Unit with ID 999 does not exist"
```

### **Mistake 5: Invalid Agency IDs**

```json
// ❌ WRONG - Agency doesn't exist
{
  "gadPlanId": 1,
  "activity": "Training",
  "budget": 50000,
  "responsibleOfficeUnitIds": [1],
  "relevantAgencyIds": [888] // This agency doesn't exist
}

// Error: "Agency with ID 888 does not exist"
```

### **Mistake 6: Invalid Budget Source ID**

```json
// ❌ WRONG - Budget source doesn't exist
{
  "gadPlanId": 1,
  "activity": "Training",
  "budget": 50000,
  "budgetSourceId": 777, // This source doesn't exist
  "responsibleOfficeUnitIds": [1]
}

// Error: "Budget source does not exist"
```

### **Mistake 7: Negative Budget**

```json
// ❌ WRONG - Budget must be non-negative
{
  "gadPlanId": 1,
  "activity": "Training",
  "budget": -50000, // Negative!
  "responsibleOfficeUnitIds": [1]
}

// Error: "Budget must be non-negative"
```

### **Mistake 8: Invalid Status Value**

```json
// ❌ WRONG - Invalid status
{
  "gadPlanId": 1,
  "activity": "Training",
  "budget": 50000,
  "status": "InProgress",  // Invalid! Must be exact enum value
  "responsibleOfficeUnitIds": [1]
}

// ✅ CORRECT - Must be one of these exact values:
{
  "status": "Pending"     // or "Completed" or "Rejected" or "Canceled"
}
```

### **Mistake 9: Invalid Focus Type**

```json
// ❌ WRONG - Invalid focusType
{
  "gadPlanId": 1,
  "activity": "Training",
  "budget": 50000,
  "focusType": "Client",  // Invalid!
  "responsibleOfficeUnitIds": [1]
}

// ✅ CORRECT - Must be exact enum value:
{
  "focusType": "Client_Focused"  // or "Organization_Focused"
}
```

### **Mistake 10: Empty responsibleOfficeUnitIds Array**

```json
// ❌ WRONG - Array is empty
{
  "gadPlanId": 1,
  "activity": "Training",
  "budget": 50000,
  "responsibleOfficeUnitIds": []  // Empty array not allowed
}

// ✅ CORRECT - At least one ID
{
  "responsibleOfficeUnitIds": [1]
}
```

---

## Success Response

### **201 Created**

```json
{
  "success": true,
  "message": "Activity created successfully",
  "data": {
    "id": 15,
    "gadPlanId": 1,
    "activity": "Conduct gender-sensitivity training for frontline staff",
    "gadIssueOrMandates": "Lack of gender mainstreaming in service delivery",
    "indicatorTarget": "Number of staff trained: 120; 90% demonstrate improved knowledge",
    "objective": "Improve staff capacity to integrate gender perspectives into services",
    "timeline": "January - March 2025",
    "budget": 150000,
    "budgetSourceId": 2,
    "aiGenerated": false,
    "status": "Pending",
    "focusType": "Organization_Focused",
    "relevantLguProgramOrProject": "Municipal Gender Resource Center Training Initiative",
    "createdAt": "2024-12-02T08:30:00.000Z",
    "updatedAt": "2024-12-02T08:30:00.000Z",
    "gadPlan": {
      "id": 1,
      "title": "Gender Mainstreaming Plan 2025"
    },
    "budgetSource": {
      "id": 2,
      "name": "GAD Budget"
    },
    "responsibleOfficeUnits": [
      {
        "id": 1,
        "name": "Human Resources Office"
      },
      {
        "id": 3,
        "name": "Gender and Development Focal Point"
      }
    ],
    "relevantAgencies": [
      {
        "id": 2,
        "name": "Philippine Commission on Women"
      },
      {
        "id": 5,
        "name": "DILG"
      }
    ]
  }
}
```

---

## Error Responses

### **400 - Invalid Input**

```json
{
  "success": false,
  "message": "Invalid input data",
  "error": [
    {
      "field": "gadPlanId",
      "message": "GAD Plan does not exist"
    }
  ]
}
```

### **400 - Missing Required Field**

```json
{
  "success": false,
  "message": "Invalid input data",
  "error": [
    {
      "field": "activity",
      "message": "Activity is required"
    }
  ]
}
```

### **400 - Invalid Office/Unit**

```json
{
  "success": false,
  "message": "Invalid input data",
  "error": [
    {
      "field": "responsibleOfficeUnitIds",
      "message": "Office/Unit with ID 999 does not exist"
    }
  ]
}
```

### **400 - Invalid Agency**

```json
{
  "success": false,
  "message": "Invalid input data",
  "error": [
    {
      "field": "relevantAgencyIds",
      "message": "Agency with ID 888 does not exist"
    }
  ]
}
```

### **400 - Prisma Query Error**

```json
{
  "success": false,
  "message": "Failed to create activity",
  "error": [
    {
      "field": "(query)",
      "message": "Invalid data passed to Prisma query"
    }
  ]
}
```

**Common causes:**

- Using snake_case field names (e.g., `indicator_target` instead of `indicatorTarget`)
- Passing string where number expected
- Invalid enum values
- Null/undefined for required fields

---

## Field Name Reference

### ✅ Correct Field Names (camelCase)

```typescript
{
  gadPlanId; // ✅ NOT gad_plan_id
  activity; // ✅ NOT Activity
  gadIssueOrMandates; // ✅ NOT gad_issue_or_mandates
  indicatorTarget; // ✅ NOT indicator_target
  objective; // ✅ NOT Objective
  timeline; // ✅ NOT Timeline
  budget; // ✅ NOT Budget
  budgetSourceId; // ✅ NOT budget_source_id
  aiGenerated; // ✅ NOT ai_generated
  status; // ✅ NOT Status
  focusType; // ✅ NOT focus_type
  relevantLguProgramOrProject; // ✅ NOT relevant_lgu_program_or_project
  responsibleOfficeUnitIds; // ✅ NOT responsible_office_unit_ids
  relevantAgencyIds; // ✅ NOT relevant_agency_ids
}
```

---

## Validation Rules

### GAD Plan ID

- **Must exist** in the database
- Query: `SELECT * FROM gad_plans WHERE id = ?`

### Activity

- **Required**
- **Minimum length:** 1 character

### Budget

- **Required**
- **Must be:** >= 0 (non-negative)
- **Type:** Number (not string)

### Responsible Office/Unit IDs

- **Required** (at least one)
- **Each ID must exist** in office_units table
- **Type:** Array of numbers

### Relevant Agency IDs

- **Optional**
- **Each ID must exist** in agencies table
- **Type:** Array of numbers

### Budget Source ID

- **Optional**
- **Must exist** in budget_sources table if provided
- **Type:** Number

### Status

- **Optional** (defaults to "Pending")
- **Allowed values:**
  - `"Pending"`
  - `"Completed"`
  - `"Rejected"`
  - `"Canceled"`

### Focus Type

- **Optional** (defaults to "Client_Focused")
- **Allowed values:**
  - `"Client_Focused"`
  - `"Organization_Focused"`

---

## Pre-Requisites Checklist

Before creating an activity, ensure you have:

- [ ] Valid GAD Plan ID (create GAD plan first)
- [ ] At least one Office/Unit created
- [ ] Optional: Budget Source created
- [ ] Optional: Agencies created
- [ ] Valid JWT token (authenticated user)

---

## Step-by-Step Guide

### Step 1: Get GAD Plan ID

```bash
GET /api/gad-plans

# Response:
{
  "data": [
    {
      "id": 1,
      "title": "Gender Mainstreaming Plan 2025"
    }
  ]
}

# Use id: 1 for gadPlanId
```

### Step 2: Get Office/Unit IDs

```bash
GET /api/office-units

# Response:
{
  "data": [
    { "id": 1, "name": "HR Office" },
    { "id": 2, "name": "Finance Office" },
    { "id": 3, "name": "GAD Focal Point" }
  ]
}

# Use [1, 3] for responsibleOfficeUnitIds
```

### Step 3: Get Budget Source ID (Optional)

```bash
GET /api/budget-sources

# Response:
{
  "data": [
    { "id": 1, "name": "General Fund" },
    { "id": 2, "name": "GAD Budget" }
  ]
}

# Use id: 2 for budgetSourceId
```

### Step 4: Get Agency IDs (Optional)

```bash
GET /api/agencies

# Response:
{
  "data": [
    { "id": 1, "name": "PCW" },
    { "id": 2, "name": "DILG" }
  ]
}

# Use [1, 2] for relevantAgencyIds
```

### Step 5: Create Activity

```bash
POST /api/gad-activities
{
  "gadPlanId": 1,
  "activity": "Gender training workshop",
  "budget": 100000,
  "responsibleOfficeUnitIds": [1, 3],
  "budgetSourceId": 2,
  "relevantAgencyIds": [1, 2]
}
```

---

## Testing with cURL

```bash
curl -X POST http://localhost:3000/api/gad-activities \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "gadPlanId": 1,
    "activity": "Conduct gender-sensitivity training",
    "gadIssueOrMandates": "Lack of gender mainstreaming",
    "indicatorTarget": "120 staff trained; 90% pass",
    "objective": "Improve staff capacity",
    "timeline": "Q1 2025",
    "budget": 150000,
    "budgetSourceId": 2,
    "status": "Pending",
    "focusType": "Organization_Focused",
    "relevantLguProgramOrProject": "Training Program",
    "responsibleOfficeUnitIds": [1, 3],
    "relevantAgencyIds": [2, 5]
  }'
```

---

## Testing with Postman

1. **Method:** POST
2. **URL:** `http://localhost:3000/api/gad-activities`
3. **Headers:**
   - `Authorization`: `Bearer YOUR_JWT_TOKEN`
   - `Content-Type`: `application/json`
4. **Body (raw JSON):**

```json
{
  "gadPlanId": 1,
  "activity": "Conduct gender-sensitivity training",
  "indicatorTarget": "120 staff trained",
  "budget": 150000,
  "responsibleOfficeUnitIds": [1]
}
```

---

## Troubleshooting Checklist

If you receive "Invalid data passed to Prisma query":

- [ ] Check all field names are **camelCase** (not snake_case)
- [ ] Verify `gadPlanId` exists in database
- [ ] Verify all `responsibleOfficeUnitIds` exist
- [ ] Verify all `relevantAgencyIds` exist (if provided)
- [ ] Verify `budgetSourceId` exists (if provided)
- [ ] Ensure `budget` is a **number**, not string
- [ ] Ensure `status` is exact enum value
- [ ] Ensure `focusType` is exact enum value
- [ ] Check no extra unknown fields in request
- [ ] Verify JWT token is valid and not expired

---

## Quick Minimal Example

**Simplest valid request:**

```json
POST /api/gad-activities
{
  "gadPlanId": 1,
  "activity": "Sample activity",
  "budget": 50000,
  "responsibleOfficeUnitIds": [1]
}
```

This will create an activity with:

- Default status: "Pending"
- Default focusType: "Client_Focused"
- All optional fields: null

---

**Last Updated:** December 2, 2025  
**Status:** ✅ Troubleshooting Guide Complete
