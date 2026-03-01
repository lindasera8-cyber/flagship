import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HomePage from "@/pages/HomePage";
import TrackingResultPage from "@/pages/TrackingResultPage";
import ContactPage from "@/pages/ContactPage";
import AdminPage from "@/pages/AdminPage";
import LoginPage from "@/pages/LoginPage";
import { ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";

// Admin Protected Route Component - requires admin role
function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-secondary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-500">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <AccessDenied />;
  }

  return children;
}

// Access Denied Component
function AccessDenied() {
  const { logout } = useAuth();
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldX className="w-10 h-10 text-red-500" />
        </div>
        <h1 className="font-heading text-2xl font-bold text-slate-800 mb-3">
          Access Denied
        </h1>
        <p className="text-slate-600 mb-6">
          You don't have admin privileges to access this page. Only authorized administrators can manage shipments.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            onClick={() => window.location.href = "/"}
            variant="outline"
            className="border-slate-300"
            data-testid="go-home-btn"
          >
            Go to Homepage
          </Button>
          <Button
            onClick={logout}
            variant="destructive"
            data-testid="logout-btn-denied"
          >
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>
      {/* Login route */}
      <Route path="/login" element={<LoginPage />} />
      
      {/* Admin Protected route - requires admin role */}
      <Route
        path="/admin/*"
        element={
          <AdminRoute>
            <AdminPage />
          </AdminRoute>
        }
      />
      
      {/* Public routes with header/footer */}
      <Route
        path="*"
        element={
          <>
            <Header />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/track/:trackingNumber" element={<TrackingResultPage />} />
                <Route path="/contact" element={<ContactPage />} />
              </Routes>
            </main>
            <Footer />
          </>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <div className="App min-h-screen flex flex-col bg-background">
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
          <Toaster position="top-right" />
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
