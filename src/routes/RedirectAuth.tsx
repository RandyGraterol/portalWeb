import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUserProfile } from "@/context/UserContext";

const AuthRedirect = () => {
  const navigate = useNavigate();
  const { profile, loading } = useUserProfile(); // 👈 usamos contexto

  useEffect(() => {
    if (loading) return; // esperamos a que termine la carga inicial del contexto

    if (profile?.id) {
      navigate("/"); // Usuario autenticado → Dashboard principal
    } else {
      navigate("/auth"); // Usuario no autenticado → Login
    }
  }, [profile, loading, navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  );
};

export default AuthRedirect;
