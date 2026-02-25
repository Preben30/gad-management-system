# Survey API - Delete Survey

Delete a survey from the system.

**Base URL:** `/api/survey`

---

## Delete Survey

**DELETE** `/api/survey/:id`

Permanently deletes a survey and all associated data (questions, responses, etc.).

### Request Headers

```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Path Parameters

| Parameter | Type   | Required | Description             |
| --------- | ------ | -------- | ----------------------- |
| `id`      | number | Yes      | The survey ID to delete |

### Example Request

```bash
DELETE /api/survey/5
```

### Success Response - 200 OK

```json
{
  "success": true,
  "message": "Survey deleted successfully"
}
```

### Error Responses

**400 - Bad Request**

```json
{
  "success": false,
  "message": "Failed to delete survey",
  "error": "Survey not found or has dependencies"
}
```

**401 - Unauthorized**

```json
{
  "success": false,
  "message": "Authentication required",
  "error": "Invalid or missing token"
}
```

**404 - Not Found**

```json
{
  "success": false,
  "message": "Failed to delete survey",
  "error": "Survey with ID 5 does not exist"
}
```

---

## Important Notes

⚠️ **Cascade Delete:**

- Deleting a survey will also delete:
  - All associated questions
  - All survey responses
  - All response answers
  - Related statistics

⚠️ **Permanent Action:**

- This action cannot be undone
- Consider archiving the survey instead (using PATCH `/api/survey/:id/status` with status "Archived")

⚠️ **Authorization:**

- Requires valid JWT token
- Only authenticated users can delete surveys

---

## Testing Examples

### cURL

```bash
curl -X DELETE http://localhost:3000/api/survey/5 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### JavaScript (Fetch)

```javascript
const deleteSurvey = async (surveyId) => {
  const response = await fetch(`http://localhost:3000/api/survey/${surveyId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const data = await response.json();

  if (data.success) {
    console.log("Survey deleted successfully");
  } else {
    console.error("Delete failed:", data.error);
  }
};

deleteSurvey(5);
```

### Axios

```javascript
import axios from "axios";

const deleteSurvey = async (surveyId) => {
  try {
    const response = await axios.delete(
      `http://localhost:3000/api/survey/${surveyId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log(response.data.message); // "Survey deleted successfully"
  } catch (error) {
    console.error("Error:", error.response?.data?.error);
  }
};

deleteSurvey(5);
```

### Postman

1. **Method:** DELETE
2. **URL:** `http://localhost:3000/api/survey/5`
3. **Headers:**
   - `Authorization`: `Bearer YOUR_JWT_TOKEN`
   - `Content-Type`: `application/json`
4. **Click Send**

---

## Alternative: Archive Instead of Delete

To preserve data while hiding the survey from active use:

**PATCH** `/api/survey/:id/status`

```json
{
  "status": "Archived"
}
```

This keeps all data intact while marking the survey as archived.

---

## Related Endpoints

| Method | Endpoint                 | Description          |
| ------ | ------------------------ | -------------------- |
| GET    | `/api/survey`            | Get all surveys      |
| GET    | `/api/survey/:id`        | Get single survey    |
| POST   | `/api/survey`            | Create survey        |
| PUT    | `/api/survey/:id`        | Update survey        |
| PATCH  | `/api/survey/:id/status` | Update survey status |
| DELETE | `/api/survey/:id`        | **Delete survey**    |

---

## Workflow Example

### Safe Delete Workflow

```javascript
// 1. First, get the survey to confirm
const survey = await fetch(`/api/survey/${surveyId}`, {
  headers: { Authorization: `Bearer ${token}` },
}).then((r) => r.json());

console.log("About to delete:", survey.data.title);

// 2. Show confirmation dialog
if (confirm(`Delete survey "${survey.data.title}"? This cannot be undone.`)) {
  // 3. Delete the survey
  const result = await fetch(`/api/survey/${surveyId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  }).then((r) => r.json());

  if (result.success) {
    console.log("Survey deleted successfully");
    // Redirect or refresh list
  }
}
```

---

## Common Use Cases

### 1. Delete Draft Survey

```javascript
// Delete a survey that was never activated
await deleteSurvey(draftSurveyId);
```

### 2. Bulk Delete

```javascript
// Delete multiple surveys
const surveyIds = [1, 2, 3, 4, 5];

for (const id of surveyIds) {
  await fetch(`/api/survey/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
}
```

### 3. Delete with Error Handling

```javascript
const deleteSurveyWithValidation = async (surveyId) => {
  try {
    // Check if survey exists
    const survey = await fetch(`/api/survey/${surveyId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!survey.ok) {
      throw new Error("Survey not found");
    }

    // Delete
    const result = await fetch(`/api/survey/${surveyId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await result.json();

    if (!data.success) {
      throw new Error(data.error);
    }

    return data;
  } catch (error) {
    console.error("Delete failed:", error.message);
    throw error;
  }
};
```

---

## Response Codes

| Code | Meaning      | Description                             |
| ---- | ------------ | --------------------------------------- |
| 200  | OK           | Survey deleted successfully             |
| 400  | Bad Request  | Invalid survey ID or deletion failed    |
| 401  | Unauthorized | Missing or invalid authentication token |
| 404  | Not Found    | Survey with specified ID not found      |
| 500  | Server Error | Internal server error                   |

---

## Security Considerations

✅ **Authentication Required:** Only authenticated users can delete surveys

⚠️ **No Authorization Check:** Currently, any authenticated user can delete any survey. Consider adding:

- Owner-only deletion
- Role-based permissions (admin/creator only)
- Soft delete for audit trail

### Recommended Enhancement

Add authorization check in controller:

```typescript
delete: async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const userId = req.auth?.user_id;

    // Get survey to check ownership
    const survey = await surveyService.getById(id);

    if (!survey) {
      return res.status(404).json(
        errorResponse("Survey not found", "No record found")
      );
    }

    // Check if user is the creator or admin
    if (survey.createdBy !== userId && req.auth?.role_name !== 'Admin') {
      return res.status(403).json(
        errorResponse("Forbidden", "Only the creator or admin can delete this survey")
      );
    }

    await surveyService.delete(id);
    res.json(successResponse("Survey deleted successfully"));
  } catch (error) {
    res.status(400).json(errorResponse("Failed to delete survey", error));
  }
}
```

---

**Last Updated:** December 10, 2025  
**API Version:** 1.0  
**Status:** ✅ Complete
