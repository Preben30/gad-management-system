import { BrowserRouter, Route, Routes } from "react-router-dom";

import NotFoundPage from "./app/pages/404";
import Login from "./app/auth/Login";
import { Toaster } from "./components/ui/sonner";
import {
  NonLoggedInPage,
  LoggedInPageProtection,
} from "./components/routes-protection/routes-protection";
import { AuthProvider } from "./contexts/AuthContext";

import Auth from "./app/auth/auth";

import ResetPassword from "./app/auth/reset-password";
import ValidateEmail from "./app/auth/validate-email";

import { Dashboard } from "./app/pages/gad/Dashboard";
import Layout from "./app/pages/gad/layout";
import Users from "./app/pages/gad/User";
import Budget from "./app/pages/gad/Budget";
import BudgetSources from "./app/pages/gad/BudgetSources";
import GadPlans from "./app/pages/gad/GadPlan";
import OfficesUnits from "./app/pages/gad/OfficesUnits";
import Agency from "./app/pages/gad/Agency";
import Activities from "./app/pages/gad/Activities";
import AIGenerate from "./app/pages/gad/AIGenerate";
import Review from "./app/pages/gad/Review";
import Chats from "./app/pages/gad/Chats";
import Documents from "./app/_features/document/document";
import ReportAutomation from "./app/pages/gad/ReportAutomation";
import Assessment from "./app/pages/gad/Assessment";
import Profile from "./app/pages/profile";
import Settings from "./app/pages/settings";
import PersonnelPage from "./app/pages/gad/personnel";
import PSAttributionPage from "./app/pages/gad/ps-attribution";
import EventsPage from "./app/pages/gad/events";
import MyEventAttendancesPage from "./app/pages/gad/my-event-attendances";
import ProposalsPage from "./app/pages/gad/proposals";
import EvaluationPage from "./app/pages/gad/evaluation";
import GuestRegistration from "./app/pages/guest-registration";

// Analytics pages
import {
  AnalyticsDashboard,
  AssessmentsList,
  TrainingNeedsAnalysisPage,
  ProgramEvaluation,
  SurveyBuilder,
  SurveyEditor,
  QuestionBankManagement,
  SurveyResponses,
  PublicSurvey,
} from "./app/_features/analytics";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route
            path="/identity/forgot-password"
            element={
              <NonLoggedInPage>
                <ValidateEmail />
              </NonLoggedInPage>
            }
          />
          <Route
            path="/resetpassword"
            element={
              <NonLoggedInPage>
                <ResetPassword />
              </NonLoggedInPage>
            }
          />
          <Route
            path="/"
            element={
              <LoggedInPageProtection>
                <Layout />
              </LoggedInPageProtection>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="assessments" element={<Assessment />} />
            <Route path="users" element={<Users />} />
            <Route path="documents" element={<Documents />} />
            <Route path="chats" element={<Chats />} />
            <Route path="settings/account" element={<Profile />} />
            <Route path="settings" element={<Settings />} />
            <Route path="gad/budget" element={<Budget />} />
            <Route path="gad/budget-sources" element={<BudgetSources />} />
            <Route path="gad/plans" element={<GadPlans />} />
            <Route path="gad/plans/:id/activities" element={<Activities />} />
            <Route path="gad/offices-units" element={<OfficesUnits />} />
            <Route path="gad/agencies" element={<Agency />} />
            <Route path="gad/personnel" element={<PersonnelPage />} />
            <Route path="gad/ps-attribution" element={<PSAttributionPage />} />
            <Route path="gad/events" element={<EventsPage />} />
            <Route
              path="gad/my-event-attendances"
              element={<MyEventAttendancesPage />}
            />
            <Route path="gad/proposals" element={<ProposalsPage />} />
            <Route path="gad/evaluation" element={<EvaluationPage />} />
            <Route path="gad/analytics" element={<AnalyticsDashboard />} />
            <Route path="gad/assessments" element={<AssessmentsList />} />
            <Route path="gad/assessments/create" element={<SurveyBuilder />} />
            <Route path="gad/assessments/:id/edit" element={<SurveyEditor />} />
            <Route
              path="gad/assessments/:id/responses"
              element={<SurveyResponses />}
            />
            <Route
              path="gad/question-bank"
              element={<QuestionBankManagement />}
            />
            <Route
              path="gad/analytics/training-needs/:id"
              element={<TrainingNeedsAnalysisPage />}
            />
            <Route
              path="gad/analytics/program-evaluation/:id"
              element={<ProgramEvaluation />}
            />
            <Route path="gad/ai-generate" element={<AIGenerate />} />
            <Route path="gad/reports" element={<ReportAutomation />} />
            <Route path="gad/review" element={<Review />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Public Survey Route - No Authentication Required */}
          <Route path="/survey/:shareLink" element={<PublicSurvey />} />
          
          {/* Public Event Guest Registration - No Authentication Required */}
          <Route path="/register/:registrationLink" element={<GuestRegistration />} />

          <Route path="/auth" element={<Auth />}></Route>
          <Route
            path="login"
            element={
              <NonLoggedInPage>
                <Login />
              </NonLoggedInPage>
            }
          />
        </Routes>
        <Toaster />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
