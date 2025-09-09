import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import LoginForm from "./components/LoginForm";
import ProtectedRoute from "./routes/ProtectedRoute";
import RedirectAuth from "@/routes/RedirectAuth";
import {UserProvider} from "@/context/UserContext";
import SessionExpiredModal from './components/SessionExpiredModal';
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <UserProvider>
      <BrowserRouter>
        <Routes>
          {/* Ruta raíz - redirige según autenticación */}
          <Route path="/" element={<RedirectAuth />} />
          
          {/* Ruta de dashboard protegida */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Index />
            </ProtectedRoute>
          } />
          
          {/* Ruta de login - solo accesible si NO está autenticado */}
          <Route path="/auth" element={
            !localStorage.getItem('user_id') ? 
            <LoginForm /> : 
            <Navigate to="/dashboard" replace />
          } />
          
          {/* Ruta por defecto para usuarios autenticados */}
          <Route path="/home" element={
            <ProtectedRoute>
              <Index />
            </ProtectedRoute>
          } />
          
          {/* Ruta de catch-all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <SessionExpiredModal />
      </BrowserRouter>
      </UserProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;