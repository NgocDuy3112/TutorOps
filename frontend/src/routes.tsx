import { Navigate, createBrowserRouter } from "react-router-dom"
import AppLayout from "./components/layout/AppLayout"
import DashboardPage from "./pages/DashboardPage"
import StudentsPage from "./pages/StudentsPage"
import StudentDetailPage from "./pages/StudentDetailPage"
import TutorsPage from "./pages/TutorsPage"
import TutorDetailPage from "./pages/TutorDetailPage"
import ClassesPage from "./pages/ClassesPage"
import ClassDetailPage from "./pages/ClassDetailPage"
import ClassFormPage from "./pages/ClassFormPage"
import NotFoundPage from "./pages/NotFoundPage"

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <Navigate to="/dashboard" replace /> },
      { path: "/dashboard", element: <DashboardPage /> },
      { path: "/classes", element: <ClassesPage /> },
      { path: "/classes/new", element: <ClassFormPage /> },
      { path: "/classes/:id", element: <ClassDetailPage /> },
      { path: "/classes/:id/edit", element: <ClassFormPage /> },
      { path: "/students", element: <StudentsPage /> },
      { path: "/students/:id", element: <StudentDetailPage /> },
      { path: "/tutors", element: <TutorsPage /> },
      { path: "/tutors/:id", element: <TutorDetailPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
])
