import { createBrowserRouter, Navigate } from "react-router";
import Layout from "./pages/Layout";
import LandingPage from "./pages/LandingPage";
import NotFound from "./pages/NotFound";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import { useAuth } from "./context/AuthContext";

import Dashboard from "./pages/dashboard/Dashboard";
import Transactions from "./pages/transactions/Transactions";
import LoanCalculator from "./pages/loan/LoanCalculator";
import AdminUsers from "./pages/admin/AdminUsers";

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (requireAdmin && !isAdmin) return <Navigate to="/dashboard" replace />;
  
  return children;
};

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        path: "",
        index: true,
        element: <LandingPage />,
      },
      {
        path: "login",
        element: <Login />,
      },
      {
        path: "register",
        element: <Register />,
      },
      {
        path: "dashboard",
        element: (
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: "transactions",
        children: [
          {
            index: true,
            element: (
              <ProtectedRoute>
                <Transactions />
              </ProtectedRoute>
            )
          },
          {
            path: "deposit",
            element: <ProtectedRoute><Transactions /></ProtectedRoute>
          },
          {
            path: "withdraw",
            element: <ProtectedRoute><Transactions /></ProtectedRoute>
          },
          {
            path: "transfer",
            element: <ProtectedRoute><Transactions /></ProtectedRoute>
          }
        ]
      },
      {
        path: "loan-calculator",
        element: (
          <ProtectedRoute>
            <LoanCalculator />
          </ProtectedRoute>
        )
      },
      {
        path: "admin/users",
        element: (
          <ProtectedRoute requireAdmin={true}>
            <AdminUsers />
          </ProtectedRoute>
        ),
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
]);

export default router;
