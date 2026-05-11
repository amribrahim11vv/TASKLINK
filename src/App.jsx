import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Toaster } from "sonner"
import { AnimatePresence } from "framer-motion"

import { Navbar } from "@/components/Navbar"
import Home from "@/pages/Home"
import Services from "@/pages/Services"
import CustomerDashboard from "@/pages/CustomerDashboard"
import ProviderDashboard from "@/pages/ProviderDashboard"
import AdminDashboard from "@/pages/AdminDashboard"
import OrderTracking from "@/pages/OrderTracking"
import UserManagement from "@/pages/UserManagement"
import AuthPortal from "@/pages/AuthPortal"
import { Navigate } from "react-router-dom"

const ProtectedRoute = ({ children, requireRole }) => {
  const session = JSON.parse(localStorage.getItem('tasklink_session'));
  if (!session) return <Navigate to="/auth" />;
  if (requireRole && session.role !== requireRole) return <Navigate to="/" />;
  return children;
};

const queryClient = new QueryClient()

function AnimatedRoutes() {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/auth" element={<AuthPortal />} />
        <Route path="/customer" element={<ProtectedRoute requireRole="customer"><CustomerDashboard /></ProtectedRoute>} />
        <Route path="/provider" element={<ProtectedRoute requireRole="provider"><ProviderDashboard /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute requireRole="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/users" element={<ProtectedRoute requireRole="admin"><UserManagement /></ProtectedRoute>} />
        <Route path="/tracking" element={<OrderTracking />} />
      </Routes>
    </AnimatePresence>
  );
}

function AppLayout() {
  const location = useLocation();
  const hideNavbar = location.pathname === '/auth';

  return (
    <div className="min-h-screen flex flex-col font-sans bg-background text-foreground">
      {!hideNavbar && <Navbar />}
      <main className="flex-1 w-full flex flex-col">
        <AnimatedRoutes />
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AppLayout />
      </Router>
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  )
}

export default App

