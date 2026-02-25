# GAD Management System - API Reference

Complete API endpoint reference for the GAD Management System backend.

**Base URL**: `http://localhost:3000/api`

**Authentication**: Most endpoints require JWT token in cookies. Public endpoints are marked with 🌐.

---

## Table of Contents

- [Authentication](#authentication)
- [Users](#users)
- [Roles](#roles)
- [Agencies](#agencies)
- [Office Units](#office-units)
- [Budget](#budget)
- [Budget Sources](#budget-sources)
- [GAD Plans](#gad-plans)
- [GAD Activities](#gad-activities)
- [GAD Budget Plans](#gad-budget-plans)
- [GAD Plan Reviews](#gad-plan-reviews)
- [Documents](#documents)
- [Assessments](#assessments)
- [Events](#events)
- [Event Attendance](#event-attendance)
- [Personnel Services Attribution](#personnel-services-attribution)
- [Reports](#reports)
- [Report History](#report-history)
- [Analytics](#analytics)
- [Surveys](#surveys)
- [Chat](#chat)
- [Dashboard](#dashboard)

---

## Authentication

Base Path: `/api/auth`

### Login
```http
POST /api/auth/login
```

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": { "id": 1, "name": "Admin" }
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5..."
  }
}
```

**Status Codes**:
- `200` - Login successful
- `401` - Invalid credentials
- `400` - Validation error

---

### Refresh Token
```http
POST /api/auth/refresh-token
```

**Request Body**:
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5..."
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5..."
  }
}
```

---

### Logout
```http
DELETE /api/auth/logout
```

**Response**:
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### Get Auth Info
```http
GET /api/auth/info
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": { "id": 1, "name": "Admin" }
  }
}
```

---

## Users

Base Path: `/api/users`

### Get All Users
```http
GET /api/users
```

**Query Parameters**:
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status (Active, Inactive, Pending, Suspended)
- `roleId` (optional): Filter by role ID
- `search` (optional): Search by name or email

**Response**:
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": 1,
        "email": "user@example.com",
        "firstName": "John",
        "middleName": "M",
        "lastName": "Doe",
        "suffix": null,
        "roleId": 1,
        "status": "Active",
        "createdAt": "2026-01-01T00:00:00.000Z",
        "role": { "id": 1, "name": "Admin" }
      }
    ],
    "pagination": {
      "total": 50,
      "page": 1,
      "limit": 10,
      "totalPages": 5
    }
  }
}
```

---

### Get User by ID
```http
GET /api/users/:id
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": { "id": 1, "name": "Admin" }
  }
}
```

---

### Create User
```http
POST /api/users
```

**Request Body**:
```json
{
  "email": "newuser@example.com",
  "password": "SecurePassword123!",
  "firstName": "Jane",
  "middleName": "A",
  "lastName": "Smith",
  "suffix": "Jr.",
  "roleId": 2,
  "status": "Active"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": 2,
    "email": "newuser@example.com",
    "firstName": "Jane",
    "lastName": "Smith"
  },
  "message": "User created successfully"
}
```

---

### Update User
```http
PUT /api/users/:id
```

**Request Body**: Same as Create User (password optional)

---

### Delete User
```http
DELETE /api/users/:id
```

**Response**:
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

---

## Roles

Base Path: `/api/roles`

### Standard CRUD Operations
- `GET /api/roles` - Get all roles
- `GET /api/roles/:id` - Get role by ID
- `POST /api/roles` - Create role
- `PUT /api/roles/:id` - Update role
- `DELETE /api/roles/:id` - Delete role

**Role Object**:
```json
{
  "id": 1,
  "name": "Admin",
  "description": "System administrator with full access",
  "createdAt": "2026-01-01T00:00:00.000Z"
}
```

---

## Agencies

Base Path: `/api/agencies`

### Standard CRUD Operations
- `GET /api/agencies` - Get all agencies
- `GET /api/agencies/:id` - Get agency by ID
- `POST /api/agencies` - Create agency
- `PUT /api/agencies/:id` - Update agency
- `DELETE /api/agencies/:id` - Delete agency

**Agency Object**:
```json
{
  "id": 1,
  "name": "Department of Education",
  "description": "Government agency responsible for education",
  "status": "Active",
  "createdAt": "2026-01-01T00:00:00.000Z"
}
```

---

## Office Units

Base Path: `/api/office-units`

### Standard CRUD Operations
- `GET /api/office-units` - Get all office units
- `GET /api/office-units/:id` - Get office unit by ID
- `POST /api/office-units` - Create office unit
- `PUT /api/office-units/:id` - Update office unit
- `DELETE /api/office-units/:id` - Delete office unit

**Office Unit Object**:
```json
{
  "id": 1,
  "name": "Human Resource Office",
  "description": "Manages personnel and employee welfare",
  "type": "Office",
  "status": "Active"
}
```

**Types**: `Office`, `Unit`

---

## Budget

Base Path: `/api/budget`

### Get Budget
```http
GET /api/budget
```

### Update Budget
```http
PUT /api/budget/:id
```

**Request Body**:
```json
{
  "totalAmount": 5000000.00,
  "description": "Annual GAD budget for 2026"
}
```

---

## Budget Sources

Base Path: `/api/budget-sources`

### Standard CRUD Operations
- `GET /api/budget-sources` - Get all budget sources
- `GET /api/budget-sources/:id` - Get budget source by ID
- `POST /api/budget-sources` - Create budget source
- `PUT /api/budget-sources/:id` - Update budget source
- `DELETE /api/budget-sources/:id` - Delete budget source

**Budget Source Object**:
```json
{
  "id": 1,
  "name": "General Fund",
  "description": "Primary funding source",
  "status": "Active"
}
```

---

## GAD Plans

Base Path: `/api/gad-plans`

### Get All GAD Plans
```http
GET /api/gad-plans
```

**Query Parameters**:
- `year` (optional): Filter by year
- `status` (optional): Filter by status
- `createdBy` (optional): Filter by creator ID
- `assignedTo` (optional): Filter by assignee ID

---

### Get GAD Plan by ID
```http
GET /api/gad-plans/:id
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "2026 GAD Plan for Education Department",
    "description": "Comprehensive GAD plan focusing on gender equality in education",
    "year": 2026,
    "status": "Approved",
    "createdBy": 1,
    "assignedTo": 2,
    "approvedBy": 3,
    "approvalDate": "2026-02-15T00:00:00.000Z",
    "isAiGenerated": false,
    "feedback": "Well-structured plan addressing key issues",
    "creator": { "id": 1, "firstName": "John", "lastName": "Doe" },
    "assignee": { "id": 2, "firstName": "Jane", "lastName": "Smith" },
    "approver": { "id": 3, "firstName": "Admin", "lastName": "User" },
    "gadActivities": [/* array of activities */],
    "gadBudgetPlans": { "totalAmount": 1000000.00 },
    "documents": [/* array of documents */]
  }
}
```

---

### Create GAD Plan
```http
POST /api/gad-plans
```

**Request Body**:
```json
{
  "title": "2026 GAD Plan",
  "description": "Annual GAD plan",
  "year": 2026,
  "status": "Draft"
}
```

---

### Update GAD Plan
```http
PUT /api/gad-plans/:id
```

---

### Delete GAD Plan
```http
DELETE /api/gad-plans/:id
```

---

### Get Plans by Status
```http
GET /api/gad-plans/status/:status
```

**Status Values**: `Draft`, `ForApproval`, `Approved`, `ReturnForImprovement`

---

### AI Generate GAD Plan (v1)
```http
POST /api/gad-plans/ai/generate-one
```

**Request Body**:
```json
{
  "year": 2026,
  "context": "Focus on education sector",
  "objectives": ["Promote gender equality in classrooms"]
}
```

---

### AI Generate GAD Plan (v2)
```http
POST /api/gad-plans/ai/generate-one-v2
```

**Request Body**:
```json
{
  "year": 2026,
  "department": "Department of Education",
  "focusAreas": ["Training", "Policy Development"],
  "budgetRange": { "min": 500000, "max": 1000000 }
}
```

---

## GAD Activities

Base Path: `/api/gad-activities`

### Standard CRUD Operations
- `GET /api/gad-activities` - Get all activities
- `GET /api/gad-activities/:id` - Get activity by ID
- `POST /api/gad-activities` - Create activity
- `PUT /api/gad-activities/:id` - Update activity
- `DELETE /api/gad-activities/:id` - Delete activity

### Get Activities by GAD Plan
```http
GET /api/gad-activities/plan/:gadPlanId
```

**GAD Activity Object**:
```json
{
  "id": 1,
  "gadPlanId": 1,
  "activity": "Gender Sensitivity Training",
  "gadIssueOrMandates": "RA 9710 - Magna Carta of Women",
  "indicatorTarget": "80% of employees trained",
  "objective": "Enhance gender awareness among staff",
  "timeline": "Q1-Q2 2026",
  "budget": 150000.00,
  "budgetSourceId": 1,
  "aiGenerated": false,
  "status": "Pending",
  "focusType": "Organization_Focused",
  "relevantLguProgramOrProject": "Gender Mainstreaming Program",
  "relevantAgencies": [
    { "id": 1, "name": "Department of Education" }
  ],
  "responsibleOfficeUnits": [
    { "id": 1, "name": "Human Resource Office" }
  ]
}
```

**Focus Types**: `Client_Focused`, `Organization_Focused`
**Status**: `Pending`, `Completed`, `Rejected`, `Canceled`

---

## GAD Budget Plans

Base Path: `/api/gad-budget-plans`

### Standard CRUD Operations
- `GET /api/gad-budget-plans` - Get all budget plans
- `GET /api/gad-budget-plans/:id` - Get budget plan by ID
- `POST /api/gad-budget-plans` - Create budget plan
- `PUT /api/gad-budget-plans/:id` - Update budget plan
- `DELETE /api/gad-budget-plans/:id` - Delete budget plan

### Get by GAD Plan
```http
GET /api/gad-budget-plans/plan/:gadPlanId
```

**GAD Budget Plan Object**:
```json
{
  "id": 1,
  "gadPlanId": 1,
  "totalAmount": 1000000.00,
  "remarks": "Budget allocated from general fund"
}
```

---

## GAD Plan Reviews

Base Path: `/api/gad-plan-review`

Handles the review and approval workflow for GAD plans.

- `GET /api/gad-plan-review` - Get all reviews
- `GET /api/gad-plan-review/:id` - Get review by ID
- `POST /api/gad-plan-review` - Submit review
- `PUT /api/gad-plan-review/:id` - Update review

---

## Documents

Base Path: `/api/documents`

### Upload Document
```http
POST /api/documents
```

**Request**: Multipart/form-data
- `file`: File to upload
- `gadPlanId`: ID of associated GAD plan
- `name`: Document name

**Response**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "gadPlanId": 1,
    "name": "Budget Breakdown",
    "filePath": "/uploads/documents/file-123.pdf",
    "fileType": "application/pdf",
    "uploadedBy": 1,
    "uploadedAt": "2026-02-25T10:30:00.000Z"
  }
}
```

### Get Documents
- `GET /api/documents` - Get all documents
- `GET /api/documents/:id` - Get document by ID
- `GET /api/documents/plan/:gadPlanId` - Get documents for a GAD plan

### Delete Document
```http
DELETE /api/documents/:id
```

---

## Assessments

Base Path: `/api/assessments`

### Standard CRUD Operations
- `GET /api/assessments` - Get all assessments
- `GET /api/assessments/:id` - Get assessment by ID
- `POST /api/assessments` - Create assessment
- `PUT /api/assessments/:id` - Update assessment
- `DELETE /api/assessments/:id` - Delete assessment

### Get Assessments by GAD Plan
```http
GET /api/assessments/plan/:gadPlanId
```

**Assessment Object**:
```json
{
  "id": 1,
  "gadPlanId": 1,
  "reviewerId": 3,
  "remarks": "Comprehensive and well-aligned with GAD objectives",
  "rating": 5,
  "createdAt": "2026-02-20T00:00:00.000Z"
}
```

---

## Events

Base Path: `/api/events`

### Get All Events
```http
GET /api/events
```

**Query Parameters**:
- `status` (optional): Filter by status
- `startDate` (optional): Filter by start date
- `endDate` (optional): Filter by end date
- `gadPlanId` (optional): Filter by GAD plan
- `gadActivityId` (optional): Filter by GAD activity

---

### Get Event by ID
```http
GET /api/events/:id
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Gender Sensitivity Training Workshop",
    "description": "2-day training on gender mainstreaming",
    "gadPlanId": 1,
    "gadActivityId": 1,
    "location": "Conference Room A",
    "startDateTime": "2026-03-01T09:00:00.000Z",
    "endDateTime": "2026-03-02T17:00:00.000Z",
    "durationHours": 16,
    "createdBy": 1,
    "maxAttendees": 50,
    "status": "Scheduled",
    "remarks": null,
    "allowGuestRegistration": true,
    "registrationLink": "evt-abc123def",
    "attendances": [/* array of attendances */]
  }
}
```

---

### Create Event
```http
POST /api/events
```

**Request Body**:
```json
{
  "title": "Gender Sensitivity Training",
  "description": "Training workshop",
  "gadPlanId": 1,
  "gadActivityId": 1,
  "location": "Conference Room A",
  "startDateTime": "2026-03-01T09:00:00.000Z",
  "endDateTime": "2026-03-02T17:00:00.000Z",
  "durationHours": 16,
  "maxAttendees": 50,
  "allowGuestRegistration": true
}
```

---

### Update Event
```http
PUT /api/events/:id
```

---

### Update Event Status
```http
PATCH /api/events/:id/status
```

**Request Body**:
```json
{
  "status": "Ongoing"
}
```

**Status Values**: `Scheduled`, `Ongoing`, `Completed`, `Cancelled`

---

### Delete Event
```http
DELETE /api/events/:id
```

---

### Get Event Statistics
```http
GET /api/events/statistics
```

**Response**:
```json
{
  "success": true,
  "data": {
    "totalEvents": 150,
    "scheduledEvents": 25,
    "ongoingEvents": 3,
    "completedEvents": 120,
    "cancelledEvents": 2,
    "totalAttendees": 2500,
    "averageAttendance": 16.67
  }
}
```

---

## Event Attendance

Base Path: `/api/event-attendance`

### Register for Event (User)
```http
POST /api/event-attendance/register
```

**Request Body**:
```json
{
  "eventId": 1,
  "userId": 5,
  "role": "Participant"
}
```

---

### Register for Event (Guest) 🌐
```http
POST /api/event-attendance/guest-register
```

**Request Body**:
```json
{
  "eventId": 1,
  "guestName": "Maria Santos",
  "guestEmail": "maria@example.com",
  "guestPhone": "+63912345678",
  "guestOrganization": "NGO for Women",
  "role": "Guest Participant"
}
```

---

### Get Attendance Records
```http
GET /api/event-attendance
```

**Query Parameters**:
- `eventId` (optional): Filter by event
- `userId` (optional): Filter by user
- `status` (optional): Filter by attendance status
- `isGuest` (optional): Filter guests only

---

### Get Attendance by ID
```http
GET /api/event-attendance/:id
```

---

### Mark Attendance
```http
PATCH /api/event-attendance/:id/mark
```

**Request Body**:
```json
{
  "status": "Attended",
  "hoursAttended": 16,
  "remarks": "Participated actively in all sessions"
}
```

**Status Values**: `Registered`, `Attended`, `Absent`, `Cancelled`

---

### Get Attendance by Event
```http
GET /api/event-attendance/event/:eventId
```

---

### Delete Attendance
```http
DELETE /api/event-attendance/:id
```

---

## Personnel Services Attribution

Base Path: `/api/ps-attributions`

### Standard CRUD Operations
- `GET /api/ps-attributions` - Get all PS attributions
- `GET /api/ps-attributions/:id` - Get PS attribution by ID
- `POST /api/ps-attributions` - Create PS attribution
- `PUT /api/ps-attributions/:id` - Update PS attribution
- `DELETE /api/ps-attributions/:id` - Delete PS attribution

### Get by GAD Activity
```http
GET /api/ps-attributions/activity/:gadActivityId
```

### Get by Personnel
```http
GET /api/ps-attributions/personnel/:personnelId
```

**PS Attribution Object**:
```json
{
  "id": 1,
  "personnelId": 5,
  "gadActivityId": 1,
  "eventAttendanceId": null,
  "periodStart": "2026-01-01T00:00:00.000Z",
  "periodEnd": "2026-03-31T00:00:00.000Z",
  "role": "Training Facilitator",
  "allocationRate": 0.25,
  "monthlyCost": 15000.00,
  "hourlyRate": 500.00,
  "hoursWorked": 16,
  "isEventBased": false,
  "totalCompensation": 45000.00,
  "status": "Active",
  "remarks": "Quarterly allocation"
}
```

**Status**: `Active`, `Inactive`, `Completed`

---

## Reports

Base Path: `/api/reports`

### Generate Generic Report
```http
POST /api/reports/generate
```

**Request Body**:
```json
{
  "reportType": "annual_plan",
  "format": "excel",
  "filters": {
    "year": 2026,
    "agencyIds": [1, 2],
    "status": "Approved"
  }
}
```

---

### Annual Plan Report (Data)
```http
POST /api/reports/annual-plan
```

**Request Body**:
```json
{
  "year": 2026,
  "agencyIds": [1, 2, 3]
}
```

**Response**: JSON data for preview

---

### Annual Plan Report (Download)
```http
POST /api/reports/annual-plan/download
```

**Request Body**:
```json
{
  "year": 2026,
  "format": "excel"
}
```

**Response**: Binary file (Excel/PDF/Word)

---

### Accomplishment Report (Data)
```http
POST /api/reports/accomplishment
```

---

### Accomplishment Report (Download)
```http
POST /api/reports/accomplishment/download
```

---

### Budget Utilization Report (Data)
```http
POST /api/reports/budget-utilization
```

---

### Budget Utilization Report (Download)
```http
POST /api/reports/budget-utilization/download
```

---

### Quarterly Progress Report (Data)
```http
POST /api/reports/quarterly-progress
```

---

### Quarterly Progress Report (Download)
```http
POST /api/reports/quarterly-progress/download
```

---

### Activity Implementation Report (Data)
```http
POST /api/reports/activity-implementation
```

---

### Activity Implementation Report (Download)
```http
POST /api/reports/activity-implementation/download
```

---

## Report History

Base Path: `/api/report-history`

### Get All Report History
```http
GET /api/report-history
```

**Query Parameters**:
- `reportType` (optional): Filter by report type
- `status` (optional): Filter by status
- `generatedBy` (optional): Filter by generator ID

---

### Get Report History by ID
```http
GET /api/report-history/:id
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "reportName": "2026 Annual GAD Plan Report",
    "reportType": "annual_plan",
    "format": "excel",
    "status": "Completed",
    "filePath": "/reports/annual-plan-2026.xlsx",
    "fileSize": 524288,
    "filters": "{\"year\": 2026}",
    "generatedBy": 1,
    "errorMessage": null,
    "createdAt": "2026-02-25T10:00:00.000Z",
    "downloadAt": "2026-02-25T10:05:00.000Z"
  }
}
```

---

### Download Report
```http
GET /api/report-history/:id/download
```

**Response**: Binary file

---

## Analytics

Base Path: `/api/analytics`

### Dashboard Overview
```http
GET /api/analytics/dashboard
```

**Response**:
```json
{
  "success": true,
  "data": {
    "totalPlans": 50,
    "approvedPlans": 35,
    "totalActivities": 250,
    "completedActivities": 180,
    "totalBudget": 5000000.00,
    "utilizedBudget": 3500000.00,
    "upcomingEvents": 12,
    "activeSurveys": 5
  }
}
```

---

### Training Needs Analysis
```http
GET /api/analytics/training-needs
```

**Query Parameters**:
- `year` (optional): Filter by year
- `agencyId` (optional): Filter by agency

---

### Program Evaluation
```http
GET /api/analytics/program-evaluation
```

**Query Parameters**:
- `programId` (optional): Filter by program
- `startDate` (optional): Filter by date range
- `endDate` (optional): Filter by date range

---

### Resource Allocation Analysis
```http
GET /api/analytics/resource-allocation
```

---

### Get Recommendations
```http
GET /api/analytics/recommendations
```

**Response**:
```json
{
  "success": true,
  "data": {
    "recommendations": [
      {
        "id": 1,
        "type": "training",
        "priority": "high",
        "title": "Increase Gender Audit Training",
        "description": "Survey responses indicate low awareness...",
        "suggestedActions": ["Schedule quarterly training", "Create online modules"]
      }
    ]
  }
}
```

---

### Comprehensive Report
```http
GET /api/analytics/report
```

**Query Parameters**:
- `year` (optional): Year filter
- `includeCharts` (optional): Include visualization data

---

## Surveys

Base Path: `/api/surveys`

### Get All Surveys
```http
GET /api/surveys
```

**Query Parameters**:
- `status` (optional): Filter by status
- `surveyType` (optional): Filter by type

---

### Get Survey by ID
```http
GET /api/surveys/:id
```

---

### Get Survey by Share Link 🌐
```http
GET /api/surveys/share/:shareLink
```

**Public endpoint** - No authentication required

---

### Create Survey
```http
POST /api/surveys
```

**Request Body**:
```json
{
  "title": "2026 Training Needs Assessment",
  "description": "Annual TNA for GAD focal points",
  "surveyType": "TrainingNeedsAssessment",
  "status": "Draft",
  "startDate": "2026-03-01T00:00:00.000Z",
  "endDate": "2026-03-31T23:59:59.000Z",
  "settings": "{\"allowAnonymous\": true}"
}
```

**Survey Types**: 
- `TrainingNeedsAssessment`
- `ProgramEvaluation`
- `FocalPointAssessment`
- `GenderAudit`
- `CustomSurvey`

---

### Update Survey
```http
PUT /api/surveys/:id
```

---

### Update Survey Status
```http
PATCH /api/surveys/:id/status
```

**Request Body**:
```json
{
  "status": "Active"
}
```

**Status Values**: `Draft`, `Active`, `Closed`, `Archived`

---

### Delete Survey
```http
DELETE /api/surveys/:id
```

---

### Get Survey Statistics
```http
GET /api/surveys/stats/overview
```

**Response**:
```json
{
  "success": true,
  "data": {
    "totalSurveys": 25,
    "activeSurveys": 5,
    "totalResponses": 1250,
    "averageResponseRate": 0.75,
    "byType": {
      "TrainingNeedsAssessment": 10,
      "ProgramEvaluation": 8,
      "GenderAudit": 5,
      "CustomSurvey": 2
    }
  }
}
```

---

### Get Survey Analytics
```http
GET /api/surveys/:surveyId/analytics
```

**Response**: Detailed analytics including response distribution, demographics, etc.

---

### Create Question Bank
```http
POST /api/surveys/question-bank
```

**Request Body**:
```json
{
  "question": "How would you rate your understanding of gender mainstreaming?",
  "questionType": "Rating",
  "category": "GenderSensitivity",
  "options": "{\"scale\": 5}",
  "isTemplate": true
}
```

**Question Types**:
- `MultipleChoice`, `Checkbox`, `ShortText`, `LongText`
- `Rating`, `Scale`, `YesNo`, `Dropdown`, `RankingOrder`

**Categories**:
- `Demographics`, `Training`, `WorkEnvironment`
- `GenderSensitivity`, `PolicyAwareness`, `ResourceAllocation`
- `Impact`, `Satisfaction`, `Custom`

---

### Get All Question Banks
```http
GET /api/surveys/question-bank/all
```

**Query Parameters**:
- `category` (optional): Filter by category
- `questionType` (optional): Filter by type

---

### Get Question Bank by ID
```http
GET /api/surveys/question-bank/:id
```

---

### Update Question Bank
```http
PUT /api/surveys/question-bank/:id
```

---

### Delete Question Bank
```http
DELETE /api/surveys/question-bank/:id
```

---

### Submit Survey Response 🌐
```http
POST /api/surveys/:surveyId/responses
```

**Request Body**:
```json
{
  "respondentId": null,
  "isAnonymous": true,
  "answers": [
    {
      "questionId": 1,
      "answerText": "Strongly Agree"
    },
    {
      "questionId": 2,
      "answerText": "Training on gender budgeting"
    }
  ]
}
```

---

### Get Survey Responses
```http
GET /api/surveys/:surveyId/responses
```

---

## Chat

Base Path: `/api/chat`

### Send Message
```http
POST /api/chat/messages
```

**Request Body**:
```json
{
  "receiverId": 5,
  "content": "Hello, can we discuss the GAD plan?"
}
```

---

### Get Messages
```http
GET /api/chat/messages
```

**Query Parameters**:
- `userId` (optional): Get conversation with specific user
- `unread` (optional): Get only unread messages

---

### Mark as Read
```http
PATCH /api/chat/messages/:id/read
```

---

### Get Conversations
```http
GET /api/chat/conversations
```

**Response**: List of users with latest message

---

## Dashboard

Base Path: `/api/dashboard`

### Get Dashboard Data
```http
GET /api/dashboard
```

**Response**: Summary statistics and recent activities

---

## Error Responses

All endpoints follow a consistent error response format:

```json
{
  "success": false,
  "error": "Error message",
  "details": {
    "field": "Specific field error"
  },
  "statusCode": 400
}
```

### Common Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

---

## Rate Limiting

Currently no rate limiting implemented. Consider adding for production.

---

## Pagination

List endpoints support pagination:

**Query Parameters**:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)

**Response Format**:
```json
{
  "data": [ /* items */ ],
  "pagination": {
    "total": 250,
    "page": 1,
    "limit": 10,
    "totalPages": 25,
    "hasNext": true,
    "hasPrev": false
  }
}
```

---

**Last Updated**: February 25, 2026
