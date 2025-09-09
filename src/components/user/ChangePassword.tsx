import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { 
  Lock, 
  Eye, 
  EyeOff, 
  Shield, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Key,
  Clock,
  Info
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PasswordRequirement {
  met: boolean;
  text: string;
}

interface PasswordStrength {
  score: number;
  text: string;
  color: string;
}

// Interfaz para la respuesta del servidor
interface ChangePasswordResponse {
  success: boolean;
  message?: string;
  error?: string;
  error_type?: "validation" | "invalid_password" | "server";
}

// --- Función de API para cambiar contraseña en Odoo ---
const changePasswordInOdoo = async (
  currentPassword: string, 
  newPassword: string
): Promise<ChangePasswordResponse> => {
  try {
    const response = await fetch('/odoo/sgu_api/change_password',{
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      credentials: 'include', // mantiene la sesión
      body: JSON.stringify({
        current_password: currentPassword,
        new_password: newPassword
      }),
    });
    
    if (!response.ok) {
      // Si el servidor devuelve un error, intentamos parsear la respuesta JSON
      try {
        const errorData = await response.json();
        return errorData;
      } catch (e) {
        throw new Error(`Error HTTP: ${response.status}`);
      }
    }
    
    const data = await response.json();
    return data;
    
  } catch(error) {
    console.error('Error en changePasswordInOdoo:', error);
    throw error instanceof Error 
    ? error 
    : new Error('Error al conectar con el servidor');
  }
};

const ChangePassword = () => {
  console.log("🔵 [Mount] Componente ChangePassword montado");
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { toast } = useToast();
  
  // Requisitos de contraseña
  const getPasswordRequirements = (password: string): PasswordRequirement[] => [
    { met: password.length >= 8, text: 'Al menos 8 caracteres' },
    { met: /[A-Z]/.test(password), text: 'Al menos una letra mayúscula' },
    { met: /[a-z]/.test(password), text: 'Al menos una letra minúscula' },
    { met: /\d/.test(password), text: 'Al menos un número' },
    { met: /[!@#$%^&*(),.?":{}|<>]/.test(password), text: 'Al menos un carácter especial' }
  ];
  
  // Fortaleza de contraseña
  const getPasswordStrength = (password: string): PasswordStrength => {
    const requirements = getPasswordRequirements(password);
    const metRequirements = requirements.filter(req => req.met).length;
    const score = (metRequirements / requirements.length) * 100;
    
    if (score < 40) return { score, text: 'Débil', color: 'bg-red-500' };
    if (score < 70) return { score, text: 'Media', color: 'bg-yellow-500' };
    if (score < 90) return { score, text: 'Fuerte', color: 'bg-blue-500' };
    return { score, text: 'Muy fuerte', color: 'bg-green-500' };
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("🟡 [handleSubmit] Iniciando envío...");
    setError('');
    
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Todos los campos son obligatorios');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Las contraseñas nuevas no coinciden');
      return;
    }
    if (currentPassword === newPassword) {
      setError('La nueva contraseña debe ser diferente a la actual');
      return;
    }
    
    const requirements = getPasswordRequirements(newPassword);
    if (requirements.some(req => !req.met)) {
      setError('La nueva contraseña no cumple con todos los requisitos de seguridad');
      return;
    }
    
    try {
      setLoading(true);
      
      const result = await changePasswordInOdoo(currentPassword, newPassword);
      console.log("✅ [handleSubmit] Resultado del servidor:", result);
      
      if (result.success) {
        toast({
          title: "Contraseña actualizada",
          description: result.message || "Tu contraseña ha sido cambiada exitosamente.",
          variant: "default"
        });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        let errorMessage = result.error || "Error desconocido al cambiar la contraseña";
        
        // Manejo más específico de errores
        switch (result.error_type) {
          case "invalid_password":
          errorMessage = "La contraseña actual es incorrecta.";
          break;
          case "validation":
          errorMessage = result.error || "Los datos ingresados no son válidos.";
          break;
          case "server":
          errorMessage = "Error interno del servidor. Inténtalo más tarde.";
          break;
          default:
          errorMessage = result.error || "Error desconocido al cambiar la contraseña";
        }
        
        setError(errorMessage);
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive"
        });
      }
    } catch (err) {
      console.error("❌ [handleSubmit] Error:", err);
      const errorMessage = err instanceof Error ? err.message : 'Error al cambiar la contraseña';
      setError(errorMessage);
      toast({
        title: "Error de conexión",
        description: "No se pudo conectar con el servidor. Verifica tu conexión.",
        variant: "destructive"
      });
    } finally {
      console.log("🔴 [handleSubmit] Finalizado");
      setLoading(false);
    }
  };
  
  const passwordStrength = getPasswordStrength(newPassword);
  const requirements = getPasswordRequirements(newPassword);
  const isFormValid = currentPassword && newPassword && confirmPassword && 
  newPassword === confirmPassword && requirements.every(req => req.met);
  
  return (
    <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    className="space-y-6"
    >
    {/* Header */}
    <div>
    <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
    Cambiar Contraseña
    </h1>
    <p className="text-muted-foreground">
    Actualiza tu contraseña para mantener tu cuenta segura
    </p>
    </div>
    
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
    {/* Formulario principal */}
    <div className="lg:col-span-2">
    <Card>
    <CardHeader>
    <CardTitle className="flex items-center gap-2">
    <Key className="h-5 w-5 text-primary" />
    Nueva Contraseña
    </CardTitle>
    <CardDescription>
    Ingresa tu contraseña actual y define una nueva contraseña segura
    </CardDescription>
    </CardHeader>
    <CardContent>
    <form onSubmit={handleSubmit} className="space-y-4">
    {/* Contraseña actual */}
    <div className="space-y-2">
    <Label htmlFor="currentPassword">Contraseña actual</Label>
    <div className="relative">
    <Input
    id="currentPassword"
    type={showCurrentPassword ? 'text' : 'password'}
    value={currentPassword}
    onChange={(e) => setCurrentPassword(e.target.value)}
    className="pr-10"
    placeholder="Ingresa tu contraseña actual"
    />
    <Button
    type="button"
    variant="ghost"
    size="sm"
    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
    >
    {showCurrentPassword ? (
      <EyeOff className="h-4 w-4 text-muted-foreground" />
    ) : (
      <Eye className="h-4 w-4 text-muted-foreground" />
    )}
    </Button>
    </div>
    </div>
    
    {/* Nueva contraseña */}
    <div className="space-y-2">
    <Label htmlFor="newPassword">Nueva contraseña</Label>
    <div className="relative">
    <Input
    id="newPassword"
    type={showNewPassword ? 'text' : 'password'}
    value={newPassword}
    onChange={(e) => setNewPassword(e.target.value)}
    className="pr-10"
    placeholder="Ingresa tu nueva contraseña"
    />
    <Button
    type="button"
    variant="ghost"
    size="sm"
    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
    onClick={() => setShowNewPassword(!showNewPassword)}
    >
    {showNewPassword ? (
      <EyeOff className="h-4 w-4 text-muted-foreground" />
    ) : (
      <Eye className="h-4 w-4 text-muted-foreground" />
    )}
    </Button>
    </div>
    
    {newPassword && (
      <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">Fortaleza:</span>
      <span className={`font-medium ${
        passwordStrength.score < 40 ? 'text-red-600' :
        passwordStrength.score < 70 ? 'text-yellow-600' :
        passwordStrength.score < 90 ? 'text-blue-600' : 'text-green-600'
      }`}>
      {passwordStrength.text}
      </span>
      </div>
      <Progress 
      value={passwordStrength.score} 
      className={`h-2 ${passwordStrength.color}`}
      />
      </div>
    )}
    </div>
    
    {/* Confirmar contraseña */}
    <div className="space-y-2">
    <Label htmlFor="confirmPassword">Confirmar nueva contraseña</Label>
    <div className="relative">
    <Input
    id="confirmPassword"
    type={showConfirmPassword ? 'text' : 'password'}
    value={confirmPassword}
    onChange={(e) => setConfirmPassword(e.target.value)}
    className="pr-10"
    placeholder="Confirma tu nueva contraseña"
    />
    <Button
    type="button"
    variant="ghost"
    size="sm"
    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
    >
    {showConfirmPassword ? (
      <EyeOff className="h-4 w-4 text-muted-foreground" />
    ) : (
      <Eye className="h-4 w-4 text-muted-foreground" />
    )}
    </Button>
    </div>
    
    {confirmPassword && (
      <div className="flex items-center gap-2 text-sm">
      {newPassword === confirmPassword ? (
        <>
        <CheckCircle className="h-4 w-4 text-green-600" />
        <span className="text-green-600">Las contraseñas coinciden</span>
        </>
      ) : (
        <>
        <XCircle className="h-4 w-4 text-red-600" />
        <span className="text-red-600">Las contraseñas no coinciden</span>
        </>
      )}
      </div>
    )}
    </div>
    
    {/* Error message */}
    {error && (
      <Alert variant="destructive">
      <AlertCircle className="h-4 w-4" />
      <AlertDescription>{error}</AlertDescription>
      </Alert>
    )}
    
    {/* Submit button */}
    <Button 
    type="submit" 
    className="w-full" 
    disabled={!isFormValid || loading}
    >
    {loading ? (
      <>
      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
      Cambiando contraseña...
      </>
    ) : (
      <>
      <Lock className="h-4 w-4 mr-2" />
      Cambiar contraseña
      </>
    )}
    </Button>
    </form>
    </CardContent>
    </Card>
    </div>
    
    {/* Sidebar */}
    <div className="space-y-6">
    <Card>
    <CardHeader>
    <CardTitle className="flex items-center gap-2">
    <Shield className="h-5 w-5 text-primary" />
    Requisitos de Seguridad
    </CardTitle>
    </CardHeader>
    <CardContent className="space-y-3">
    {requirements.map((requirement, index) => (
      <div key={index} className="flex items-center gap-2">
      {requirement.met ? (
        <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
      ) : (
        <XCircle className="h-4 w-4 text-muted-foreground flex-shrink-0" />
      )}
      <span className={`text-sm ${requirement.met ? 'text-green-600' : 'text-muted-foreground'}`}>
      {requirement.text}
      </span>
      </div>
    ))}
    </CardContent>
    </Card>
    
    <Card>
    <CardHeader>
    <CardTitle className="flex items-center gap-2">
    <Info className="h-5 w-5 text-primary" />
    Consejos de Seguridad
    </CardTitle>
    </CardHeader>
    <CardContent className="space-y-3 text-sm text-muted-foreground">
    <div className="flex items-start gap-2">
    <Clock className="h-4 w-4 mt-0.5 flex-shrink-0" />
    <span>Cambia tu contraseña cada 3-6 meses</span>
    </div>
    <div className="flex items-start gap-2">
    <Shield className="h-4 w-4 mt-0.5 flex-shrink-0" />
    <span>No uses la misma contraseña en múltiples sitios</span>
    </div>
    <div className="flex items-start gap-2">
    <Eye className="h-4 w-4 mt-0.5 flex-shrink-0" />
    <span>No compartas tu contraseña con nadie</span>
    </div>
    <div className="flex items-start gap-2">
    <Key className="h-4 w-4 mt-0.5 flex-shrink-0" />
    <span>Considera usar un gestor de contraseñas</span>
    </div>
    </CardContent>
    </Card>
    
    <Card>
    <CardHeader>
    <CardTitle className="flex items-center gap-2">
    <Clock className="h-5 w-5 text-primary" />
    Historial
    </CardTitle>
    </CardHeader>
    <CardContent>
    <div className="text-sm text-muted-foreground">
    <p>Última actualización: Nunca</p>
    <p className="mt-2 text-xs">
    Por seguridad, se recomienda cambiar la contraseña regularmente.
    </p>
    </div>
    </CardContent>
    </Card>
    </div>
    </div>
    </motion.div>
  );
};

export default ChangePassword;