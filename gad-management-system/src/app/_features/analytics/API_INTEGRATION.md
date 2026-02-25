# Survey & Question Bank API Integration

## Quick Start

### 1. Switch Between Mock and Real API

**File**: `store.ts`

```typescript
// Set to TRUE for mock data (when backend is not available)
// Set to FALSE to use real backend API at http://localhost:3000
const USE_MOCK_API = false; // ⬅️ Change this
```

### 2. Backend Server

Make sure the backend server is running at:

```
http://localhost:3000
```

### 3. Authentication

All API calls automatically include credentials (JWT cookie: `accessToken`):

```typescript
// Already configured in api.ts
withCredentials: true;
```

---

## API Endpoints

### Surveys

| Method | Endpoint                  | Description                    |
| ------ | ------------------------- | ------------------------------ |
| GET    | `/api/surveys`            | Get all surveys (with filters) |
| GET    | `/api/surveys/:id`        | Get single survey              |
| POST   | `/api/surveys`            | Create new survey              |
| PUT    | `/api/surveys/:id`        | Update survey                  |
| PATCH  | `/api/surveys/:id/status` | Update survey status           |
| DELETE | `/api/surveys/:id`        | Delete survey                  |

### Question Banks

| Method | Endpoint                         | Description                           |
| ------ | -------------------------------- | ------------------------------------- |
| GET    | `/api/surveys/question-bank/all` | Get all question banks (with filters) |
| GET    | `/api/surveys/question-bank/:id` | Get single question bank              |
| POST   | `/api/surveys/question-bank`     | Create question bank                  |
| PUT    | `/api/surveys/question-bank/:id` | Update question bank                  |
| DELETE | `/api/surveys/question-bank/:id` | Delete question bank                  |

### Survey Questions

| Method | Endpoint                                       | Description                  |
| ------ | ---------------------------------------------- | ---------------------------- |
| GET    | `/api/surveys/:surveyId/questions`             | Get all questions for survey |
| POST   | `/api/surveys/:surveyId/questions`             | Add single question          |
| POST   | `/api/surveys/:surveyId/questions/bulk`        | Add multiple questions       |
| PUT    | `/api/surveys/:surveyId/questions/:questionId` | Update question              |
| DELETE | `/api/surveys/:surveyId/questions/:questionId` | Delete question              |

---

## Response Format

All endpoints return:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    /* response data */
  }
}
```

---

## Usage Examples

### Create Survey

```typescript
import { useAnalyticsStore } from "./store";

const { createSurvey } = useAnalyticsStore();

const newSurvey = await createSurvey({
  title: "2024 Training Needs Assessment",
  description: "Identify training needs for gender mainstreaming",
  surveyType: "TrainingNeedsAssessment",
  startDate: "2024-01-01T00:00:00Z",
  endDate: "2024-12-31T23:59:59Z",
  settings: {
    allowAnonymous: true,
    requireAuth: false,
    allowMultiple: false,
    showResults: false,
  },
});
```

### Get Surveys with Filters

```typescript
const { fetchSurveys, surveys } = useAnalyticsStore();

// Fetch all surveys
await fetchSurveys();

// Surveys are filtered through the store's filters
// To add filtering, use updateFilters first
updateFilters("surveys", {
  status: "Active",
  surveyType: "TrainingNeedsAssessment",
});
await fetchSurveys();
```

### Create Question Bank

```typescript
const { createQuestionBank } = useAnalyticsStore();

const question = await createQuestionBank({
  question: "What is your department?",
  questionType: "Dropdown",
  category: "Demographics",
  options: ["HR", "Finance", "Operations", "IT", "Other"],
  isTemplate: true,
});
```

### Add Questions to Survey

```typescript
const { addQuestion } = useAnalyticsStore();

await addQuestion({
  surveyId: 1,
  questionText: "Rate your understanding of GAD concepts",
  questionType: "Scale",
  category: "GenderSensitivity",
  isRequired: true,
  orderIndex: 1,
  settings: {
    min: 1,
    max: 10,
    minLabel: "No understanding",
    maxLabel: "Expert level",
  },
});
```

---

## Enumerations

### Survey Types

- `TrainingNeedsAssessment`
- `ProgramEvaluation`
- `FocalPointAssessment`
- `GenderAudit`
- `CustomSurvey`

### Survey Status

- `Draft`
- `Active`
- `Closed`
- `Archived`

### Question Types

- `MultipleChoice` (requires options)
- `Checkbox` (requires options)
- `ShortText`
- `LongText`
- `Rating`
- `Scale`
- `YesNo`
- `Dropdown` (requires options)
- `RankingOrder` (requires options)

### Question Categories

- `Demographics`
- `Training`
- `WorkEnvironment`
- `GenderSensitivity`
- `PolicyAwareness`
- `ResourceAllocation`
- `Impact`
- `Satisfaction`
- `Custom`

---

## Error Handling

The store automatically handles errors and updates the `error` state:

```typescript
const { error, clearError } = useAnalyticsStore();

if (error) {
  console.error("API Error:", error);
  clearError();
}
```

---

## Testing

### With Mock API (Development)

1. Set `USE_MOCK_API = true` in `store.ts`
2. Mock data includes 2 sample surveys and 12 question templates
3. All CRUD operations work in-memory

### With Real API (Production)

1. Set `USE_MOCK_API = false` in `store.ts`
2. Ensure backend is running at `http://localhost:3000`
3. Ensure you're logged in (JWT cookie is set)
4. Test accounts:
   - GAD Head: `gadhead@example.com` / `password123`
   - Secretariat: `secretariat@example.com` / `password123`

---

## Files

- `api.ts` - API endpoint functions
- `store.ts` - Zustand state management with actions
- `mock-api.ts` - Mock API for development/testing
- `types.ts` - TypeScript interfaces
- `components/` - React components using the store

---

## Notes

- All API calls include `credentials: 'include'` for cookie-based auth
- Survey endpoint changed from `/api/surveys/:id` (PATCH) to PUT
- Question Bank endpoints use `/api/surveys/question-bank/*` prefix
- Response data is nested under `data` property
- Mock API provides realistic delays (300-500ms)
