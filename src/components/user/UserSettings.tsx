import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  Settings, 
  Bell, 
  Shield, 
  Palette, 
  Globe, 
  Monitor,
  Moon,
  Sun,
  Mail,
  MessageSquare,
  Calendar,
  GraduationCap,
  Save,
  AlertCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface UserSettings {
  id: string;
  preferences: {
    theme: 'light' | 'dark' | 'system';
    language: 'es' | 'en' | 'fr';
    timezone: string;
    dateFormat: 'dd/mm/yyyy' | 'mm/dd/yyyy' | 'yyyy-mm-dd';
  };
  notifications: {
    email: {
      grades: boolean;
      enrollment: boolean;
      deadlines: boolean;
      announcements: boolean;
    };
    push: {
      grades: boolean;
      enrollment: boolean;
      deadlines: boolean;
      announcements: boolean;
    };
    frequency: 'immediate' | 'daily' | 'weekly';
  };
  privacy: {
    profileVisibility: 'public' | 'students' | 'private';
    showEmail: boolean;
    showPhone: boolean;
    allowMessages: boolean;
  };
  academic: {
    defaultView: 'calendar' | 'list';
    showWeekends: boolean;
    hideCompletedTasks: boolean;
    reminderTime: number; // minutes before
  };
}

const mockSettings: UserSettings = {
  id: "1",
  preferences: {
    theme: 'system',
    language: 'es',
    timezone: 'America/Bogota',
    dateFormat: 'dd/mm/yyyy'
  },
  notifications: {
    email: {
      grades: true,
      enrollment: true,
      deadlines: true,
      announcements: true
    },
    push: {
      grades: true,
      enrollment: true,
      deadlines: false,
      announcements: false
    },
    frequency: 'immediate'
  },
  privacy: {
    profileVisibility: 'students',
    showEmail: false,
    showPhone: false,
    allowMessages: true
  },
  academic: {
    defaultView: 'calendar',
    showWeekends: false,
    hideCompletedTasks: false,
    reminderTime: 30
  }
};

// Función simulada para cargar configuración desde Odoo18
const fetchUserSettingsFromOdoo = async (userId: string): Promise<UserSettings> => {
  // En producción sería:
  // const response = await fetch(`${ODOO_BASE_URL}/api/v1/user/settings/${userId}`);
  // return response.json();
  
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockSettings), 800);
  });
};

// Función simulada para guardar configuración
const saveUserSettingsToOdoo = async (userId: string, settings: UserSettings): Promise<boolean> => {
  // En producción sería:
  // const response = await fetch(`${ODOO_BASE_URL}/api/v1/user/settings/${userId}`, {
  //   method: 'PUT',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(settings)
  // });
  // return response.ok;
  
  return new Promise((resolve) => {
    setTimeout(() => resolve(true), 1000);
  });
};

const UserSettings = () => {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        const userSettings = await fetchUserSettingsFromOdoo("1");
        setSettings(userSettings);
      } catch (error) {
        console.error('Error loading settings:', error);
        setSettings(mockSettings);
        toast({
          title: "Error",
          description: "No se pudieron cargar las configuraciones. Usando valores por defecto.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, [toast]);

  const handleSave = async () => {
    if (!settings) return;
    
    try {
      setSaving(true);
      const success = await saveUserSettingsToOdoo(settings.id, settings);
      
      if (success) {
        toast({
          title: "Configuración guardada",
          description: "Tus preferencias han sido actualizadas correctamente."
        });
      } else {
        throw new Error('Failed to save settings');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: "Error",
        description: "No se pudieron guardar las configuraciones. Inténtalo de nuevo.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const updateSettings = (path: string, value: any) => {
    if (!settings) return;
    
    setSettings(prev => {
      if (!prev) return prev;
      
      const keys = path.split('.');
      const newSettings = { ...prev };
      let current: any = newSettings;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] };
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newSettings;
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Error cargando la configuración</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Configuración
          </h1>
          <p className="text-muted-foreground">
            Personaliza tu experiencia en el portal estudiantil
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="w-full md:w-auto mt-4 md:mt-0">
          {saving ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Guardando...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Guardar cambios
            </>
          )}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Preferencias generales */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-primary" />
              Preferencias Generales
            </CardTitle>
            <CardDescription>
              Configura la apariencia y el idioma de la aplicación
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="theme">Tema</Label>
              <Select 
                value={settings.preferences.theme} 
                onValueChange={(value: 'light' | 'dark' | 'system') => updateSettings('preferences.theme', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">
                    <div className="flex items-center gap-2">
                      <Sun className="h-4 w-4" />
                      Claro
                    </div>
                  </SelectItem>
                  <SelectItem value="dark">
                    <div className="flex items-center gap-2">
                      <Moon className="h-4 w-4" />
                      Oscuro
                    </div>
                  </SelectItem>
                  <SelectItem value="system">
                    <div className="flex items-center gap-2">
                      <Monitor className="h-4 w-4" />
                      Sistema
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="language">Idioma</Label>
              <Select 
                value={settings.preferences.language} 
                onValueChange={(value: 'es' | 'en' | 'fr') => updateSettings('preferences.language', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="es">Español</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="fr">Français</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dateFormat">Formato de fecha</Label>
              <Select 
                value={settings.preferences.dateFormat} 
                onValueChange={(value: 'dd/mm/yyyy' | 'mm/dd/yyyy' | 'yyyy-mm-dd') => updateSettings('preferences.dateFormat', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dd/mm/yyyy">DD/MM/YYYY</SelectItem>
                  <SelectItem value="mm/dd/yyyy">MM/DD/YYYY</SelectItem>
                  <SelectItem value="yyyy-mm-dd">YYYY-MM-DD</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Notificaciones */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              Notificaciones
            </CardTitle>
            <CardDescription>
              Controla qué notificaciones quieres recibir y cómo
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-sm font-medium">Notificaciones por email</Label>
              <div className="space-y-3 mt-2">
                {Object.entries(settings.notifications.email).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {key === 'grades' && <GraduationCap className="h-4 w-4 text-muted-foreground" />}
                      {key === 'enrollment' && <Calendar className="h-4 w-4 text-muted-foreground" />}
                      {key === 'deadlines' && <AlertCircle className="h-4 w-4 text-muted-foreground" />}
                      {key === 'announcements' && <MessageSquare className="h-4 w-4 text-muted-foreground" />}
                      <span className="text-sm">
                        {key === 'grades' && 'Calificaciones'}
                        {key === 'enrollment' && 'Inscripciones'}
                        {key === 'deadlines' && 'Fechas límite'}
                        {key === 'announcements' && 'Anuncios'}
                      </span>
                    </div>
                    <Switch
                      checked={value}
                      onCheckedChange={(checked) => updateSettings(`notifications.email.${key}`, checked)}
                    />
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label htmlFor="frequency">Frecuencia de notificaciones</Label>
              <Select 
                value={settings.notifications.frequency} 
                onValueChange={(value: 'immediate' | 'daily' | 'weekly') => updateSettings('notifications.frequency', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="immediate">Inmediata</SelectItem>
                  <SelectItem value="daily">Diaria</SelectItem>
                  <SelectItem value="weekly">Semanal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Privacidad */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Privacidad
            </CardTitle>
            <CardDescription>
              Controla quién puede ver tu información personal
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="profileVisibility">Visibilidad del perfil</Label>
              <Select 
                value={settings.privacy.profileVisibility} 
                onValueChange={(value: 'public' | 'students' | 'private') => updateSettings('privacy.profileVisibility', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Público</SelectItem>
                  <SelectItem value="students">Solo estudiantes</SelectItem>
                  <SelectItem value="private">Privado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Mostrar email en perfil</span>
                </div>
                <Switch
                  checked={settings.privacy.showEmail}
                  onCheckedChange={(checked) => updateSettings('privacy.showEmail', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Permitir mensajes de otros estudiantes</span>
                </div>
                <Switch
                  checked={settings.privacy.allowMessages}
                  onCheckedChange={(checked) => updateSettings('privacy.allowMessages', checked)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Configuraciones académicas */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              Configuraciones Académicas
            </CardTitle>
            <CardDescription>
              Personaliza tu experiencia académica
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="defaultView">Vista predeterminada del horario</Label>
              <Select 
                value={settings.academic.defaultView} 
                onValueChange={(value: 'calendar' | 'list') => updateSettings('academic.defaultView', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="calendar">Calendario</SelectItem>
                  <SelectItem value="list">Lista</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reminderTime">Tiempo de recordatorio (minutos antes)</Label>
              <Input
                type="number"
                value={settings.academic.reminderTime}
                onChange={(e) => updateSettings('academic.reminderTime', parseInt(e.target.value))}
                min={5}
                max={1440}
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Mostrar fines de semana en horario</span>
                <Switch
                  checked={settings.academic.showWeekends}
                  onCheckedChange={(checked) => updateSettings('academic.showWeekends', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm">Ocultar tareas completadas</span>
                <Switch
                  checked={settings.academic.hideCompletedTasks}
                  onCheckedChange={(checked) => updateSettings('academic.hideCompletedTasks', checked)}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Estado de sincronización */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Última sincronización: {new Date().toLocaleString()}
              </span>
            </div>
            <Badge variant="secondary" className="text-xs">
              Conectado a Odoo18
            </Badge>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default UserSettings;