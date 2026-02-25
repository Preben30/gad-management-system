# Review Feature

A modular and maintainable review and approval system for GAD Plans.

## 📁 Structure

```
review/
├── components/              # Reusable UI components
│   ├── review-summary-cards.tsx    # Summary statistics cards (pending/approved/returned)
│   ├── plan-status-badge.tsx       # Status badge component
│   ├── plan-card.tsx               # Individual plan card with actions
│   ├── empty-plan-state.tsx        # Empty state when no plans found
│   ├── review-tabs.tsx             # Tabs for filtering plans
│   ├── review-dialog.tsx           # Approve/Return dialog
│   └── review-notification.tsx     # Notification bell for navbar
├── types.ts                 # TypeScript interfaces
├── mock-data.ts             # Mock plans and utility functions
├── utils.ts                 # Utility functions (getStatusCounts, filterPlansByTab)
├── use-review.ts            # Custom React hook for review logic
└── index.ts                 # Barrel export for clean imports
```

## 🎯 Key Features

### Components

- **ReviewSummaryCards**: Displays 3 metric cards (Pending, Approved, Returned)
- **ReviewTabs**: Tabbed interface to filter plans by status
- **PlanCard**: Detailed plan card with metadata and action buttons
- **ReviewDialog**: Modal for approving or returning plans with feedback
- **ReviewNotification**: Bell icon with badge count for navbar
- **PlanStatusBadge**: Colored badges for plan status
- **EmptyPlanState**: Empty state UI when no plans are found

### Hook: `useReview`

Centralized state management for:

- Selected plan for review
- Review dialog state
- Review action (approve/return)
- Feedback comments
- Active tab filter
- Action handlers (handleReview, handleSubmitReview)

### Utilities

- `getStatusCounts`: Get counts of plans by status
- `filterPlansByTab`: Filter plans by active tab
- `getPendingReviewCount`: Get count for notification badge

## 💡 Usage

### Basic Implementation

```tsx
import {
  ReviewSummaryCards,
  ReviewTabs,
  ReviewDialog,
  useReview,
  mockPlans,
  getStatusCounts,
  filterPlansByTab,
} from "@/app/_features/gad/review";

const Review = () => {
  const navigate = useNavigate();

  const {
    selectedPlan,
    reviewDialogOpen,
    reviewAction,
    comments,
    activeTab,
    setComments,
    setActiveTab,
    handleReview,
    handleSubmitReview,
    closeReviewDialog,
  } = useReview(mockPlans);

  const { pending, approved, returned } = getStatusCounts(mockPlans);
  const filteredPlans = filterPlansByTab(mockPlans, activeTab);

  const handleViewPlan = (planId: string) => {
    navigate(`/gad/plans/${planId}/activities`);
  };

  return (
    <div>
      <ReviewSummaryCards
        pendingCount={pending}
        approvedCount={approved}
        returnedCount={returned}
      />

      <ReviewTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        filteredPlans={filteredPlans}
        pendingCount={pending}
        approvedCount={approved}
        returnedCount={returned}
        onViewPlan={handleViewPlan}
        onReview={handleReview}
      />

      <ReviewDialog
        open={reviewDialogOpen}
        onOpenChange={closeReviewDialog}
        selectedPlan={selectedPlan}
        reviewAction={reviewAction}
        comments={comments}
        onCommentsChange={setComments}
        onSubmit={handleSubmitReview}
      />
    </div>
  );
};
```

### Notification in Navbar

```tsx
import { ReviewNotification } from "@/app/_features/gad/review";

export function Navbar() {
  return (
    <header>
      <div>
        <ReviewNotification />
        {/* other navbar items */}
      </div>
    </header>
  );
}
```

### Using Individual Components

```tsx
import { PlanStatusBadge, PlanCard } from "@/app/_features/gad/review";

// Status badge
<PlanStatusBadge status="for_approval" />

// Plan card
<PlanCard
  plan={plan}
  onViewPlan={handleViewPlan}
  onReview={handleReview}
/>
```

## 🔔 Notification System

The `ReviewNotification` component:

- Shows bell icon with badge count in navbar
- Only displays when there are pending reviews
- Dropdown shows pending plans count
- Click navigates to review page
- Automatically updates when count changes

## 📊 Plan Status Flow

```
draft → for_approval → approved ✓
                     → return_for_improvement → (back to draft)
```

Status types:

- `draft` - Plan is being created
- `for_approval` - Submitted for review
- `approved` - Plan is approved
- `return_for_improvement` - Returned with feedback

## 🔄 API Integration (Future)

To integrate with a real backend:

1. **Replace `mock-data.ts`** with API calls
2. **Update `useReview` hook** to use API endpoints
3. **Add real-time updates** for notification count

Example:

```tsx
// Replace mockPlans with API call
const { data: plans, refetch } = useQuery({
  queryKey: ["plans", "review"],
  queryFn: fetchPlansForReview,
});

// Update review action
const handleSubmitReview = async () => {
  await reviewPlanMutation.mutateAsync({
    planId: selectedPlan.id,
    action: reviewAction,
    comments,
  });
  refetch(); // Refresh plans list
};
```

## 🎨 Customization

### Status Badge Colors

```tsx
// In plan-status-badge.tsx
draft: "secondary" (gray)
for_approval: "default" (blue)
approved: "default" with green icon
return_for_improvement: "destructive" (red)
```

### Summary Card Icons

```tsx
Pending: Clock icon (orange)
Approved: CheckCircle icon (green)
Returned: XCircle icon (red)
```

## 📦 Dependencies

- React 18+
- React Router DOM (navigation)
- shadcn/ui (Card, Badge, Button, Dialog, Tabs, DropdownMenu)
- Lucide React (Icons)
- date-fns (Date formatting)
- Tailwind CSS

## 🚀 Future Enhancements

- [ ] Real-time notifications via WebSocket
- [ ] Email notifications for plan creators
- [ ] Review history tracking
- [ ] Bulk approve/reject actions
- [ ] Review assignment to specific users
- [ ] Comment threading
- [ ] Review deadline reminders
- [ ] Export review reports
- [ ] Approval workflow customization
- [ ] Role-based review permissions

## 🔑 Key Differences from Chat Feature

Unlike the chat feature, the review feature:

- Uses forms for feedback (Dialog with Textarea)
- Has multiple status states and workflows
- Includes notification system for pending items
- Integrates with navbar for global visibility
- Has metric summary cards for overview
- Uses tab-based filtering instead of search
