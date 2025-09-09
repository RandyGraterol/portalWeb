import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  CheckCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/logo.png";
import loginBg from "@/assets/transfondo2.png";
import { useUserProfile } from "@/context/UserContext"; // 👈 Importa el hook correcto

interface OdooUserData {
  uid: number;
  is_system: boolean;
  is_admin: boolean;
  is_public: boolean;
  is_internal_user: boolean;
  user_context: {
    lang: string;
    tz: string;
    uid: number;
  };
  db: string;
  name: string;
  username: string;
  partner_display_name: string;
  partner_id: number;
}

interface AuthResponse {
  success?: boolean | string;
  userId?: number;
  partnerId?: number;
  userName?: string;
  userEmail?: string;
  userData?: OdooUserData;
}

const LoginForm = () => {
  
  const { refresh } = useUserProfile(); // 👈 Usar refresh del contexto
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    email: "",
  });
  const { toast } = useToast();
  
  // Configuración de conexión a Odoo
  const ODOO_CONFIG = {
    baseUrl: import.meta.env.VITE_ODOO_BASE_DEV ? "/odoo" : "http://localhost:8069",
    database: import.meta.env.VITE_ODOO_DATABASE || "unerg3",
  };
  const playClickSound = () => {
    try {
      const audio = new Audio('/sound/welcome.mp3'); 
      audio.volume = 1;
      audio.play().catch(() => {});
    } catch (error) {
      // Silenciar errores de audio
    }
  };
  // Función para autenticar en Odoo
  const authenticateWithOdoo = async (
    username: string,
    password: string
  ): Promise<AuthResponse> => {
    try {
      const response = await fetch(`${ODOO_CONFIG.baseUrl}/web/session/authenticate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          jsonrpc: "2.0",
          params: {
            db: ODOO_CONFIG.database,
            login: username,
            password: password,
          },
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      console.log("Respuesta de autenticación:", data);
      
      if (data.error) {
        throw new Error(data.error.data?.message || "Error de autenticación");
      }
      
      // Extraer información del usuario
      const userData = data.result as OdooUserData;
      const userId = userData.uid;
      const partnerId = userData.partner_id;
      console.log(`partnerId :${partnerId}`);
      const userName = userData.name;
      const userEmail = userData.username;
      
      // Guardar también en localStorage
      localStorage.setItem("user_id", userId.toString());
      localStorage.setItem("partner_id", partnerId.toString());
      localStorage.setItem("user_name", userName);
      localStorage.setItem("user_email", userEmail);
      localStorage.setItem("user_data", JSON.stringify(userData));
      
      console.log("Datos almacenados en localStorage correctamente");
      playClickSound();
      return {
        success:true,
        userId,
        partnerId,
        userName,
        userEmail,
        userData,
      };
    } catch (error) {
      console.error("Error en autenticación:", error);
      throw error;
    }
  };
  
  // Reset de contraseña por HTTP POST
  const requestPasswordReset = async (login: string) => {
    try {
      const response = await fetch(`${ODOO_CONFIG.baseUrl}/web/reset_password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ login }).toString(),
        credentials: "include",
      });
      
      if (response.ok || response.status === 400) {
        return {
          success: true,
          message:
          "Si el correo existe en nuestro sistema, recibirás instrucciones para restablecer tu contraseña.",
        };
      }
      
      throw new Error(`Error inesperado: ${response.status}`);
    } catch (error) {
      console.error("Error en recuperación:", error);
      return {
        success: true,
        message:
        "Si el correo existe en nuestro sistema, recibirás instrucciones para restablecer tu contraseña.",
      };
    }
  };
  
  // 🔹 Funciones auxiliares
  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };
  
  const handleBackToLogin = () => {
    setShowForgotPassword(false);
    setEmailSent(false);
  };
  
  // 🔹 Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      if (!showForgotPassword) {
        if (!formData.username || !formData.password) {
          toast({
            title: "Error",
            description: "Por favor completa todos los campos",
            variant: "destructive",
          });
          setIsLoading(false);
          return;
        }
        
        const authData = await authenticateWithOdoo(
          formData.username,
          formData.password
        );
        
        // 🔥 Guarda en localStorage (esto dispara el listener en UserContext)
        localStorage.setItem("user_id", authData.userId.toString());
        localStorage.setItem("partner_id", authData.partnerId.toString());
        localStorage.setItem("user_name", authData.userName);
        localStorage.setItem("user_email", authData.userEmail);
        localStorage.setItem("user_data", JSON.stringify(authData.userData));
        
        // 🔥 Fuerza refresh inmediato (sin esperar al listener de localStorage)
        await refresh();
        
        toast({
          title: "Bienvenido",
          description: "Has iniciado sesión correctamente",
        });
        navigate("/dashboard");
      } else {
        // 🔹 Modo recuperar contraseña
        if (!formData.email) {
          toast({
            title: "Error",
            description: "Ingresa un email válido",
            variant: "destructive",
          });
          setIsLoading(false);
          return;
        }
        
        await requestPasswordReset(formData.email);
        setEmailSent(true);
        toast({
          title: "Correo enviado",
          description: "Revisa tu bandeja de entrada para continuar",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Error en autenticación",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background">
    {/* Form Section */}
    <div className="w-full lg:w-[40%] xl:w-[35%] 2xl:w-[30%] flex items-center justify-center p-6 sm:p-8 lg:p-12">
    <div className="w-full max-w-sm sm:max-w-md lg:max-w-lg space-y-6">
    {/* Logo */}
    <div className="text-center space-y-4">
    <div className="flex justify-center mb-4">
    <img className="w-28 h-28" src={logo} alt="Logo UNERG" />
    </div>
    <div className="space-y-2">
    <h1 className="text-2xl font-bold text-foreground">
    {showForgotPassword ? "Recuperar Contraseña" : "Iniciar Sesión"}
    </h1>
    <p className="text-sm text-muted-foreground">
    {showForgotPassword
      ? emailSent
      ? "Revisa tu correo electrónico"
      : "Ingresa tu email para recuperar tu contraseña"
      : "Ingresa tus credenciales para acceder al sistema"}
      </p>
      </div>
      </div>
      
      {/* Form */}
      <AnimatePresence mode="wait">
      {emailSent ? (
        <motion.div
        key="success-message"
        className="space-y-4 text-center py-6"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -20, opacity: 0 }}
        >
        <div className="flex justify-center">
        <CheckCircle className="h-16 w-16 text-green-500" />
        </div>
        <h3 className="text-lg font-medium">Correo enviado</h3>
        <p className="text-sm text-muted-foreground">
        Se ha enviado un enlace de recuperación a tu correo
        electrónico. Revisa tu bandeja de entrada y la carpeta de
        spam.
        </p>
        <Button onClick={handleBackToLogin} className="w-full mt-4">
        Volver al inicio de sesión
        </Button>
        </motion.div>
      ) : (
        <motion.form
        key={showForgotPassword ? "forgot" : "login"}
        onSubmit={handleSubmit}
        className="space-y-4"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -20, opacity: 0 }}
        >
        {showForgotPassword ? (
          <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
          <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
          id="email"
          type="email"
          placeholder="tu@email.com"
          value={formData.email}
          onChange={(e) => handleInputChange("email", e.target.value)}
          className="pl-10 h-10 rounded-lg text-sm"
          required
          />
          </div>
          </div>
        ) : (
          <>
          <div className="space-y-2">
          <Label htmlFor="username">Usuario</Label>
          <div className="relative">
          <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
          id="username"
          type="text"
          placeholder="Nombre de usuario"
          value={formData.username}
          onChange={(e) =>
            handleInputChange("username", e.target.value)
          }
          className="pl-10 h-10 rounded-lg text-sm"
          required
          />
          </div>
          </div>
          
          <div className="space-y-2">
          <Label htmlFor="password">Contraseña</Label>
          <div className="relative">
          <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
          id="password"
          type={showPassword ? "text" : "password"}
          placeholder="Tu contraseña"
          value={formData.password}
          onChange={(e) =>
            handleInputChange("password", e.target.value)
          }
          className="pl-10 pr-10 h-10 rounded-lg text-sm"
          required
          />
          <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-3"
          >
          {showPassword ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
          </button>
          </div>
          </div>
          </>
        )}
        
        <Button
        type="submit"
        className="w-full h-10 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm"
        disabled={isLoading}
        >
        {isLoading
          ? "Procesando..."
          : showForgotPassword
          ? "Enviar instrucciones"
          : "Iniciar Sesión"}
          </Button>
          </motion.form>
        )}
        </AnimatePresence>
        
        {/* Switch Buttons */}
        {!emailSent && (
          <div className="space-y-3 text-center">
          {!showForgotPassword && (
            <button
            type="button"
            onClick={() => setShowForgotPassword(true)}
            className="w-full text-primary text-sm hover:underline"
            >
            ¿Olvidaste tu contraseña?
            </button>
          )}
          
          {showForgotPassword && (
            <button
            type="button"
            onClick={handleBackToLogin}
            className="w-full flex items-center justify-center space-x-2 text-muted-foreground text-sm hover:underline"
            >
            <ArrowLeft className="h-4 w-4" />
            <span>Volver al login</span>
            </button>
          )}
          </div>
        )}
        
        {/* Información de configuración (solo para desarrollo) */}
        {import.meta.env.DEV && (
          <div className="mt-8 p-4 bg-muted rounded-lg text-xs">
          <p className="font-semibold">Configuración Odoo:</p>
          <p>URL: {ODOO_CONFIG.baseUrl}</p>
          <p>Base de datos: {ODOO_CONFIG.database}</p>
          </div>
        )}
        </div>
        </div>
        
        {/* Image Section */}
        <div className="hidden lg:flex lg:w-[60%] xl:w-[65%] 2xl:w-[70%] relative overflow-hidden">
        <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${loginBg})` }}
        />
        <div className="absolute inset-0 bg-primary/20 backdrop-blur-sm" />
        <div className="absolute inset-0 bg-black/30" />
        
        <div className="absolute inset-0 flex items-center justify-center text-center px-6">
        <div className="space-y-6 z-10">
        <h2 className="text-3xl xl:text-4xl font-bold text-white drop-shadow-lg">
        Bienvenido de vuelta
        </h2>
        <p className="text-base md:text-lg text-white/95 max-w-md mx-auto leading-relaxed">
        Ingresa a tu cuenta y mantente conectado con tu equipo
        </p>
        </div>
        </div>
        </div>
        </div>
      );
    };
    
    export default LoginForm;
    