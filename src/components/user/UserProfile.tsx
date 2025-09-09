import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  IdCard,
  GraduationCap,
  Loader2,
  AlertTriangle,
  RefreshCw,
  User
} from 'lucide-react';
import { useUserProfile } from '@/context/UserContext'; // hook del contexto
const ODOO_CONFIG = {
    baseUrl: import.meta.env.VITE_ODOO_BASE_DEV ? "/odoo" : "http://localhost:8069",
    database: import.meta.env.VITE_ODOO_DATABASE || "unerg2",
};
const UserProfileComponent = () => {
  const { profile, loading, error, refresh } = useUserProfile();
  const [imgError, setImgError] = useState(false);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <AlertTriangle className="h-10 w-10 text-destructive mx-auto mb-3" />
        <p className="text-destructive">{error}</p>
        <Button onClick={refresh} className="mt-3">
          <RefreshCw className="h-4 w-4 mr-2" />
          Reintentar
        </Button>
      </div>
    );
  }

  if (!profile) return <p>No se encontraron datos</p>;
  console.log(`IMAGEN DE PERFIL : ${profile.foto_url}`);
  return (
    <div className="space-y-6 max-w-5xl mx-auto p-4">
      {/*Header*/}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-center gap-4">
          {profile.foto_url && !imgError ? (
            <img
              src={`${ODOO_CONFIG.baseUrl}/${profile.foto_url}`} // URL generada desde Odoo
              alt="Foto de perfil"
              className="w-24 h-24 rounded-full border object-cover"
              onError={() => setImgError(true)} // fallback al icono si falla
            />
          ) : (
            <User className="w-24 h-24 text-muted-foreground" />
          )}

          <div>
            <h1 className="text-2xl font-bold">
              {profile.primer_nombre} {profile.segundo_nombre} {profile.primer_apellido} {profile.segundo_apellido}
            </h1>
            <p className="text-muted-foreground">
              Cédula: {profile.tipo_cedula} {profile.cedula}
            </p>
            <p className="text-muted-foreground">Email: {profile.email}</p>
          </div>
        </CardHeader>
      </Card>

      {/* Académico */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" />
            Información Académica
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <p><strong>Programa:</strong> {profile.carrera}</p>
          <p><strong>Sede:</strong> {profile.sede}</p>
          <p><strong>Carrera-Sede:</strong> {profile.carrera_sede}</p>
          <p><strong>Periodo de Ingreso:</strong> {profile.periodo_ingreso}</p>
          <p><strong>Estado Académico:</strong> {profile.estado_academico}</p>
        </CardContent>
      </Card>

      {/* Datos personales */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IdCard className="h-5 w-5 text-primary" />
            Información Personal
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <p><strong>Sexo:</strong> {profile.sexo}</p>
          <p><strong>Fecha de nacimiento:</strong> {profile.fecha_nacimiento}</p>
          <p><strong>Teléfono móvil:</strong> {profile.telefono_m}</p>
          <p><strong>Teléfono fijo:</strong> {profile.telefono_l}</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserProfileComponent;
