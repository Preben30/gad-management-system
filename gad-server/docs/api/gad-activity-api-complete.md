# GAD Activity API - Complete Reference

Complete API documentation for GAD Activity CRUD operations and AI generation.

**Base URL:** `/api/gad-activities`

---

## Table of Contents

1. [Create Activity](#1-create-activity)
2. [Get All Activities](#2-get-all-activities)
3. [Get Activities by GAD Plan](#3-get-activities-by-gad-plan)
4. [Get Activity by ID](#4-get-activity-by-id)
5. [Update Activity](#5-update-activity)
6. [Update Activity Status](#6-update-activity-status)
7. [Delete Activity](#7-delete-activity)
8. [AI Generate One Activity (v1)](#8-ai-generate-one-activity-v1)
9. [AI Generate Multiple Activities (v1)](#9-ai-generate-multiple-activities-v1)
10. [AI Generate One Activity (v2)](#10-ai-generate-one-activity-v2)
11. [AI Generate Multiple Activities (v2)](#11-ai-generate-multiple-activities-v2)

---

## 1. Create Activity

**POST** `/api/gad-activities`

Creates a new GAD activity for a specific GAD plan.

### Request Headers

```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Request Body

**Required Fields:**

```typescript
{
  gadPlanId: number,        // Must exist in database
  activity: string,         // Activity description (min 1 char)
  budget: number           // Must be >= 0
}
```

**Optional Fields:**

```typescript
{
  gadIssueOrMandates?: string,
  indicatorTarget?: string,
  objective?: string,
  timeline?: string,
  budgetSourceId?: number,
  status?: "Pending" | "Completed" | "Rejected" | "Canceled",  // Default: "Pending"
  focusType?: "Client_Focused" | "Organization_Focused",      // Default: "Client_Focused"
  relevantLguProgramOrProject?: string,
  responsibleOfficeUnitIds?: number[],  // Array of office/unit IDs
  relevantAgencyIds?: number[]          // Array of agency IDs
}
```

### Example Request - Client-Focused

```json
POST /api/gad-activities
{
  "gadPlanId": 1,
  "activity": "Women's Livelihood Skills Training Program",
  "gadIssueOrMandates": "Limited economic opportunities for women in rural communities",
  "indicatorTarget": "At least 150 women trained; 80% establish micro-enterprises within 6 months",
  "objective": "To enhance economic empowerment of women through skills development",
  "timeline": "January - June 2025",
  "budget": 250000,
  "budgetSourceId": 2,
  "status": "Pending",
  "focusType": "Client_Focused",
  "relevantLguProgramOrProject": "Women's Economic Empowerment Initiative",
  "responsibleOfficeUnitIds": [1, 3],
  "relevantAgencyIds": [2, 5]
}
```

### Example Request - Organization-Focused

```json
POST /api/gad-activities
{
  "gadPlanId": 1,
  "activity": "Gender-Sensitivity Training for LGU Personnel",
  "gadIssueOrMandates": "Lack of gender mainstreaming capacity among staff",
  "indicatorTarget": "100% of LGU staff complete training; 90% pass assessment",
  "objective": "Build institutional capacity for gender-responsive governance",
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

### Success Response - 201 Created

```json
{
  "success": true,
  "message": "Activity created successfully",
  "data": {
    "id": 15,
    "gadPlanId": 1,
    "activity": "Women's Livelihood Skills Training Program",
    "gadIssueOrMandates": "Limited economic opportunities for women",
    "indicatorTarget": "At least 150 women trained; 80% establish micro-enterprises",
    "objective": "To enhance economic empowerment of women",
    "timeline": "January - June 2025",
    "budget": 250000,
    "budgetSourceId": 2,
    "aiGenerated": false,
    "status": "Pending",
    "focusType": "Client_Focused",
    "relevantLguProgramOrProject": "Women's Economic Empowerment Initiative",
    "createdAt": "2024-12-03T08:30:00.000Z",
    "updatedAt": "2024-12-03T08:30:00.000Z",
    "gadPlan": {
      "id": 1,
      "title": "Gender Mainstreaming Plan 2025",
      "year": 2025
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
          "name": "Gender and Development Focal Point",
          "type": "Office"
        }
      },
      {
        "id": 2,
        "officeUnit": {
          "id": 3,
          "name": "Social Welfare Office",
          "type": "Office"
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
      },
      {
        "id": 2,
        "agency": {
          "id": 5,
          "name": "Department of Social Welfare and Development"
        }
      }
    ]
  }
}
```

### Error Responses

**400 - Validation Error**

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

**400 - Prisma Query Error**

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

### Important Notes

⚠️ **Focus Type Values:**

- ✅ Use `"Client_Focused"` (underscore)
- ✅ Use `"Organization_Focused"` (underscore)
- ❌ Don't use `"Client-Focused"` (hyphen) - causes Prisma error

⚠️ **Field Names:**

- Use **camelCase**: `indicatorTarget`, `gadPlanId`, `budgetSourceId`
- Don't use snake_case: `indicator_target`, `gad_plan_id`

⚠️ **Auto Status Change:**

- When first activity is added to a Draft GAD plan, the plan status automatically changes to "ForApproval"

---

## 2. Get All Activities

**GET** `/api/gad-activities`

Retrieves all GAD activities across all plans.

### Request Headers

```
Authorization: Bearer <JWT_TOKEN>
```

### Success Response - 200 OK

```json
{
  "success": true,
  "message": "Fetched activities successfully",
  "data": [
    {
      "id": 1,
      "gadPlanId": 1,
      "activity": "Gender-sensitivity training for staff",
      "gadIssueOrMandates": "Lack of gender awareness",
      "indicatorTarget": "100% staff trained",
      "objective": "Improve gender mainstreaming",
      "timeline": "Q1 2025",
      "budget": 150000,
      "budgetSourceId": 2,
      "aiGenerated": false,
      "status": "Pending",
      "focusType": "Organization_Focused",
      "relevantLguProgramOrProject": "Training Program",
      "createdAt": "2024-12-01T10:00:00.000Z",
      "updatedAt": "2024-12-01T10:00:00.000Z",
      "gadPlan": {
        "id": 1,
        "title": "Gender Mainstreaming Plan 2025",
        "year": 2025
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
            "name": "HR Office",
            "type": "Office"
          }
        }
      ],
      "relevantAgencies": [
        {
          "id": 1,
          "agency": {
            "id": 1,
            "name": "PCW"
          }
        }
      ]
    }
  ]
}
```

### Error Response - 500

```json
{
  "success": false,
  "message": "Failed to fetch activities",
  "error": "Internal server error"
}
```

---

## 3. Get Activities by GAD Plan

**GET** `/api/gad-activities/gad-plan/:gadPlanId`

Retrieves all activities for a specific GAD plan.

### Path Parameters

- `gadPlanId` (number) - The GAD plan ID

### Example Request

```
GET /api/gad-activities/gad-plan/1
```

### Success Response - 200 OK

```json
{
  "success": true,
  "message": "Fetched activities by GAD plan successfully",
  "data": [
    {
      "id": 5,
      "gadPlanId": 1,
      "activity": "Women's health workshop",
      "budget": 75000,
      "status": "Pending",
      "focusType": "Client_Focused",
      "gadPlan": {
        "id": 1,
        "title": "Gender Mainstreaming Plan 2025"
      },
      "budgetSource": {
        "id": 2,
        "name": "GAD Budget"
      },
      "responsibleOfficeUnits": [...],
      "relevantAgencies": [...]
    }
  ]
}
```

---

## 4. Get Activity by ID

**GET** `/api/gad-activities/:id`

Retrieves a single activity by its ID.

### Path Parameters

- `id` (number) - The activity ID

### Example Request

```
GET /api/gad-activities/15
```

### Success Response - 200 OK

```json
{
  "success": true,
  "message": "Fetched activity successfully",
  "data": {
    "id": 15,
    "gadPlanId": 1,
    "activity": "Women's Livelihood Skills Training",
    "gadIssueOrMandates": "Limited economic opportunities",
    "indicatorTarget": "150 women trained",
    "objective": "Enhance economic empowerment",
    "timeline": "January - June 2025",
    "budget": 250000,
    "budgetSourceId": 2,
    "aiGenerated": false,
    "status": "Pending",
    "focusType": "Client_Focused",
    "relevantLguProgramOrProject": "Women's Empowerment Initiative",
    "createdAt": "2024-12-03T08:30:00.000Z",
    "updatedAt": "2024-12-03T08:30:00.000Z",
    "gadPlan": {...},
    "budgetSource": {...},
    "responsibleOfficeUnits": [...],
    "relevantAgencies": [...]
  }
}
```

### Error Response - 404 Not Found

```json
{
  "success": false,
  "message": "Activity not found",
  "error": "No record found"
}
```

---

## 5. Update Activity

**PUT** `/api/gad-activities/:id`

Updates an existing activity. All fields are optional.

### Path Parameters

- `id` (number) - The activity ID

### Request Body (All Optional)

```typescript
{
  gadPlanId?: number,
  activity?: string,
  gadIssueOrMandates?: string,
  indicatorTarget?: string,
  objective?: string,
  timeline?: string,
  budget?: number,
  budgetSourceId?: number,
  aiGenerated?: boolean,
  status?: "Pending" | "Completed" | "Rejected" | "Canceled",
  focusType?: "Client_Focused" | "Organization_Focused",
  relevantLguProgramOrProject?: string,
  responsibleOfficeUnitIds?: number[],
  relevantAgencyIds?: number[]
}
```

### Example Request

```json
PUT /api/gad-activities/15
{
  "activity": "Updated: Women's Livelihood Skills Training Program",
  "budget": 275000,
  "timeline": "January - July 2025",
  "status": "Completed",
  "responsibleOfficeUnitIds": [1, 3, 5]
}
```

### Success Response - 200 OK

```json
{
  "success": true,
  "message": "Activity updated successfully",
  "data": {
    "id": 15,
    "activity": "Updated: Women's Livelihood Skills Training Program",
    "budget": 275000,
    "timeline": "January - July 2025",
    "status": "Completed",
    "updatedAt": "2024-12-03T10:15:00.000Z",
    "gadPlan": {...},
    "budgetSource": {...},
    "responsibleOfficeUnits": [...],
    "relevantAgencies": [...]
  }
}
```

### Error Response - 400

```json
{
  "success": false,
  "message": "Failed to update activity",
  "error": [...]
}
```

### Important Notes

⚠️ **Updating Relations:**

- When updating `responsibleOfficeUnitIds` or `relevantAgencyIds`, the system will:
  1. Delete all existing relations
  2. Create new relations with provided IDs
- To keep existing relations, include all IDs (old + new)

---

## 6. Update Activity Status

**PATCH** `/api/gad-activities/:id/status`

Updates only the status of an activity.

### Path Parameters

- `id` (number) - The activity ID

### Request Body

```typescript
{
  status: "Pending" | "Completed" | "Rejected" | "Canceled"; // REQUIRED
}
```

### Example Request

```json
PATCH /api/gad-activities/15/status
{
  "status": "Completed"
}
```

### Success Response - 200 OK

```json
{
  "success": true,
  "message": "Activity status updated successfully",
  "data": {
    "id": 15,
    "status": "Completed",
    "updatedAt": "2024-12-03T10:30:00.000Z",
    "gadPlan": {...},
    "budgetSource": {...},
    "responsibleOfficeUnits": [...],
    "relevantAgencies": [...]
  }
}
```

### Error Response - 400

```json
{
  "success": false,
  "message": "Failed to update activity status",
  "error": "Invalid status value"
}
```

---

## 7. Delete Activity

**DELETE** `/api/gad-activities/:id`

Deletes an activity by its ID.

### Path Parameters

- `id` (number) - The activity ID

### Example Request

```
DELETE /api/gad-activities/15
```

### Success Response - 200 OK

```json
{
  "success": true,
  "message": "Activity deleted successfully"
}
```

### Error Response - 400

```json
{
  "success": false,
  "message": "Failed to delete activity",
  "error": "Activity not found or has dependencies"
}
```

---

## 8. AI Generate One Activity (v1)

**POST** `/api/gad-activities/ai/generate-one`

Generates a single GAD activity using AI (OpenAI GPT-4o-mini).

### Request Body

```typescript
{
  gadPlanId: number,      // Required
  activity?: string,      // Optional - AI will generate if not provided
  focusType?: "Client_Focused" | "Organization_Focused",
  // ... other activity fields
}
```

### Example Request

```json
POST /api/gad-activities/ai/generate-one
{
  "gadPlanId": 1,
  "activity": "Gender-responsive budgeting workshop"
}
```

### Success Response - 201 Created

```json
{
  "success": true,
  "message": "AI-generated GAD activity created",
  "data": {
    "id": 20,
    "gadPlanId": 1,
    "activity": "Gender-responsive budgeting workshop",
    "gadIssueOrMandates": "Lack of gender considerations in budget planning processes",
    "indicatorTarget": "75% of budget officers demonstrate proficiency in gender-responsive budgeting",
    "objective": "To integrate gender perspectives into municipal budget planning and execution",
    "timeline": "April - June 2025",
    "budget": 125000,
    "aiGenerated": true,
    "status": "Pending",
    "focusType": "Organization_Focused",
    ...
  }
}
```

---

## 9. AI Generate Multiple Activities (v1)

**POST** `/api/gad-activities/ai/generate-multiple`

Generates multiple GAD activities using AI.

### Request Body

```typescript
{
  gadPlanId: number,      // Required
  count?: number,         // Number of activities to generate (default: 5)
  focusType?: "Client_Focused" | "Organization_Focused"
}
```

### Example Request

```json
POST /api/gad-activities/ai/generate-multiple
{
  "gadPlanId": 1,
  "count": 3,
  "focusType": "Client_Focused"
}
```

### Success Response - 201 Created

```json
{
  "success": true,
  "message": "3 AI-generated GAD activities created",
  "data": [
    {
      "id": 21,
      "activity": "Women's entrepreneurship training",
      "budget": 180000,
      "aiGenerated": true,
      ...
    },
    {
      "id": 22,
      "activity": "Gender-based violence prevention program",
      "budget": 220000,
      "aiGenerated": true,
      ...
    },
    {
      "id": 23,
      "activity": "Women's health and wellness campaign",
      "budget": 150000,
      "aiGenerated": true,
      ...
    }
  ]
}
```

---

## 10. AI Generate One Activity (v2)

**POST** `/api/gad-activities/ai/generate-one-v2`

Enhanced AI generation with **historical data reference** for better quality outputs.

### What's New in v2?

- ✅ References historical activities from database
- ✅ Learns from approved past examples
- ✅ More realistic budgets based on history
- ✅ Better quality indicators and objectives

### Request Body

```typescript
{
  gadPlanId: number,      // Required
  activity?: string,      // Optional seed activity
  focusType?: "Client_Focused" | "Organization_Focused"
}
```

### Example Request

```json
POST /api/gad-activities/ai/generate-one-v2
{
  "gadPlanId": 1,
  "activity": "Leadership training for women",
  "focusType": "Client_Focused"
}
```

### Success Response - 201 Created

```json
{
  "success": true,
  "message": "AI-generated GAD activity created",
  "data": {
    "id": 25,
    "gadPlanId": 1,
    "activity": "Leadership and Empowerment Training for Women in Governance",
    "gadIssueOrMandates": "Limited representation of women in local decision-making bodies",
    "indicatorTarget": "At least 100 women complete leadership training; 40% pursue leadership roles within 1 year",
    "objective": "To develop leadership competencies among women for increased participation in governance",
    "timeline": "March - August 2025",
    "budget": 195000,
    "aiGenerated": true,
    "status": "Pending",
    "focusType": "Client_Focused",
    ...
  }
}
```

### How v2 Works

1. **Fetches Historical Data**: Retrieves 3 relevant activities from database
2. **Smart Filtering**: Filters by focus type and search keywords
3. **Token Management**: Limits examples to 2000 tokens to avoid OpenAI limits
4. **AI Generation**: Uses historical context for better quality outputs
5. **Saves Activity**: Creates activity in database with `aiGenerated: true`

---

## 11. AI Generate Multiple Activities (v2)

**POST** `/api/gad-activities/ai/generate-multiple-v2`

Enhanced bulk AI generation with historical data reference.

### Request Body

```typescript
{
  gadPlanId: number,      // Required
  count?: number,         // Number of activities (default: 5, max: 10)
  focusType?: "Client_Focused" | "Organization_Focused"
}
```

### Example Request

```json
POST /api/gad-activities/ai/generate-multiple-v2
{
  "gadPlanId": 1,
  "count": 5,
  "focusType": "Client_Focused"
}
```

### Success Response - 201 Created

```json
{
  "success": true,
  "message": "5 AI-generated GAD activities created",
  "data": [
    {
      "id": 30,
      "activity": "Women's Skills Development and Entrepreneurship Program",
      "budget": 285000,
      "focusType": "Client_Focused",
      "aiGenerated": true,
      ...
    },
    {
      "id": 31,
      "activity": "Gender-Based Violence Prevention and Response Training",
      "budget": 175000,
      "focusType": "Client_Focused",
      "aiGenerated": true,
      ...
    },
    {
      "id": 32,
      "activity": "Reproductive Health Education for Women and Girls",
      "budget": 145000,
      "focusType": "Client_Focused",
      "aiGenerated": true,
      ...
    },
    {
      "id": 33,
      "activity": "Women's Legal Rights Awareness Campaign",
      "budget": 120000,
      "focusType": "Client_Focused",
      "aiGenerated": true,
      ...
    },
    {
      "id": 34,
      "activity": "Financial Literacy Program for Women Beneficiaries",
      "budget": 165000,
      "focusType": "Client_Focused",
      "aiGenerated": true,
      ...
    }
  ]
}
```

### Smart Features in v2

- **Budget Filtering**: Fetches examples with realistic budgets (50K - 500K PHP)
- **Focus Type Match**: Only uses examples matching requested focus type
- **Search Context**: Extracts keywords from GAD plan title for relevant examples
- **Token Budget**: Limits historical examples to 2000 tokens
- **Fallback**: Works even without historical data

---

## Common Error Messages

### ❌ Invalid Focus Type

```json
{
  "error": "Invalid value for argument `focusType`. Expected FocusType."
}
```

**Solution:** Use `"Client_Focused"` or `"Organization_Focused"` (underscore, not hyphen)

### ❌ GAD Plan Not Found

```json
{
  "error": [
    {
      "field": "gadPlanId",
      "message": "GAD Plan does not exist"
    }
  ]
}
```

**Solution:** Verify GAD plan exists: `GET /api/gad-plans`

### ❌ Invalid Office/Unit

```json
{
  "error": [
    {
      "field": "responsibleOfficeUnitIds",
      "message": "Office/Unit with ID 999 does not exist"
    }
  ]
}
```

**Solution:** Verify office/unit exists: `GET /api/office-units`

### ❌ Field Name Error

```json
{
  "error": "Invalid data passed to Prisma query"
}
```

**Solution:** Use **camelCase** field names, not snake_case

---

## Field Name Reference

```typescript
// ✅ CORRECT (camelCase)
{
  gadPlanId: 1,
  budgetSourceId: 2,
  indicatorTarget: "100 staff trained",
  gadIssueOrMandates: "Lack of awareness",
  relevantLguProgramOrProject: "Training Program",
  responsibleOfficeUnitIds: [1, 2],
  relevantAgencyIds: [3, 4],
  focusType: "Client_Focused"
}

// ❌ WRONG (snake_case)
{
  gad_plan_id: 1,
  budget_source_id: 2,
  indicator_target: "100 staff trained",
  gad_issue_or_mandates: "Lack of awareness"
}
```

---

## Testing Examples

### cURL - Create Activity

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

### cURL - Get All Activities

```bash
curl -X GET http://localhost:3000/api/gad-activities \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### cURL - Update Status

```bash
curl -X PATCH http://localhost:3000/api/gad-activities/15/status \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "Completed"}'
```

### cURL - AI Generate v2

```bash
curl -X POST http://localhost:3000/api/gad-activities/ai/generate-one-v2 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "gadPlanId": 1,
    "activity": "Leadership training for women",
    "focusType": "Client_Focused"
  }'
```

---

## Quick Reference

| Method | Endpoint                                      | Description                  |
| ------ | --------------------------------------------- | ---------------------------- |
| POST   | `/api/gad-activities`                         | Create activity              |
| GET    | `/api/gad-activities`                         | Get all activities           |
| GET    | `/api/gad-activities/gad-plan/:gadPlanId`     | Get activities by plan       |
| GET    | `/api/gad-activities/:id`                     | Get single activity          |
| PUT    | `/api/gad-activities/:id`                     | Update activity              |
| PATCH  | `/api/gad-activities/:id/status`              | Update status only           |
| DELETE | `/api/gad-activities/:id`                     | Delete activity              |
| POST   | `/api/gad-activities/ai/generate-one`         | AI generate one (v1)         |
| POST   | `/api/gad-activities/ai/generate-multiple`    | AI generate multiple (v1)    |
| POST   | `/api/gad-activities/ai/generate-one-v2`      | AI generate one (v2) ⭐      |
| POST   | `/api/gad-activities/ai/generate-multiple-v2` | AI generate multiple (v2) ⭐ |

**⭐ Recommended:** v2 endpoints use historical data for better quality

---

**Last Updated:** December 3, 2025  
**API Version:** 2.0  
**Status:** ✅ Complete
