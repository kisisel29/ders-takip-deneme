import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import StudentsPage from "./pages/teacher/StudentsPage";
import StudentDetailPage from "./pages/teacher/StudentDetailPage";
import WeeklySchedulePage from "./pages/teacher/WeeklySchedulePage";
import TeacherLessonsPage from "./pages/teacher/TeacherLessonsPage";
import TeacherHomeworksPage from "./pages/teacher/TeacherHomeworksPage";
import TeacherReportsPage from "./pages/teacher/TeacherReportsPage";
import TeacherMessagesPage from "./pages/teacher/TeacherMessagesPage";
import ParentDashboard from "./pages/parent/ParentDashboard";
import ParentLessonsPage from "./pages/parent/ParentLessonsPage";
import ParentHomeworksPage from "./pages/parent/ParentHomeworksPage";
import ParentMessagesPage from "./pages/parent/ParentMessagesPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/auth/reset-password" element={<ResetPassword />} />
            
            {/* Teacher Routes */}
            <Route path="/teacher" element={<TeacherDashboard />} />
            <Route path="/teacher/students" element={<StudentsPage />} />
            <Route path="/teacher/students/:id" element={<StudentDetailPage />} />
            <Route path="/teacher/schedule" element={<WeeklySchedulePage />} />
            <Route path="/teacher/lessons" element={<TeacherLessonsPage />} />
            <Route path="/teacher/homeworks" element={<TeacherHomeworksPage />} />
            <Route path="/teacher/reports" element={<TeacherReportsPage />} />
            <Route path="/teacher/messages" element={<TeacherMessagesPage />} />
            
            {/* Parent Routes */}
            <Route path="/parent" element={<ParentDashboard />} />
            <Route path="/parent/lessons" element={<ParentLessonsPage />} />
            <Route path="/parent/homeworks" element={<ParentHomeworksPage />} />
            <Route path="/parent/messages" element={<ParentMessagesPage />} />
            
            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
