import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GraduationCap, Home, Bell, User, Menu, LogOut, ChevronDown, Lock, FileText, BookOpen, UserCheck, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import logo from '@/assets/logo.png';
import {useUserProfile} from '@/context/UserContext';

interface NavbarProps {
  onResetToHome?: () => void;
  onMobileMenuToggle?: () => void;
  onProfileAction?: (action: string) => void;
  onLogout?: () => void;
}

const ODOO_CONFIG = {
  baseUrl: import.meta.env.VITE_ODOO_BASE_DEV ? '/odoo' : 'http://localhost:8069',
  database: import.meta.env.VITE_ODOO_DATABASE || 'unerg2'
};

const Navbar = ({ onResetToHome, onMobileMenuToggle, onProfileAction, onLogout }: NavbarProps) => {
  const {
    profile,
    notifications,
    notificationsLoading,
    unreadCount,
    fetchNotifications,
    markNotificationAsRead,
    refreshNotifications
  } = useUserProfile();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  
  // Función para cerrar sesión
  const handleLogout = async () => {
    try {
      // Obtener session_id de las cookies
      const getSessionIdFromCookies = () => {
        const cookies = document.cookie.split(';');
        const sessionCookie = cookies.find(cookie => cookie.trim().startsWith('session_id='));
        return sessionCookie ? sessionCookie.split('=')[1].trim() : null;
      };
      
      const sessionId = getSessionIdFromCookies();
      
      if (!sessionId) {
        console.warn('No se encontró session_id en las cookies');
        // Limpiar localStorage de todas formas
        localStorage.clear();
        if (onLogout) onLogout();
        window.location.href = '/auth';
        return;
      }
      
      // Hacer logout en Odoo
      const response = await fetch(`${ODOO_CONFIG.baseUrl}/web/session/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'call',
          params: {}
        })
      });
      
      console.log('Logout response status:', response.status);
      
      // Limpiar localStorage
      localStorage.clear();
      
      // Eliminar cookies de Odoo
      document.cookie = 'session_id=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      document.cookie = 'file_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      document.cookie = 'csrf_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      
      // Ejecutar callback si existe
      if (onLogout) onLogout();
      
      // Redirigir al login
      window.location.href = '/login';
      
    } catch (error) {
      console.error('Error durante logout:', error);
      // Limpiar y redirigir incluso si hay error
      localStorage.clear();
      if (onLogout) onLogout();
      window.location.href = '/login';
    }
  };
  
  // Agregar este useEffect después de handleLogout
  useEffect(() => {
    if (profile) {
      fetchNotifications(10); // Cargar las primeras 10 notificaciones
    }
  }, [profile, fetchNotifications]);
  
  const menuItems = [
    {
      label: 'Inscripción',
      icon: UserCheck,
      submenu: [
        { label: 'Registro de Inscripción', href: '#'},
        { label: 'Consultar/Imprimir Constancias', href: '#'},
      ]
    },
    {
      label: 'Plan de Estudios',
      icon: BookOpen,
      submenu: [
        { label: 'Plan de Estudios', href: '#' },
        { label: 'Ver Pensum', href: '#' },
      ]
    }
  ];
  
  // Variantes de animación para Framer Motion
  const menuItemVariants = {
    hidden: { opacity: 0, y: -10 },
    visible: { opacity: 1, y: 0 }
  };
  
  return (
    <motion.nav
    initial={{ y: -100, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ duration: 0.5, ease: "easeOut" }}
    className="w-full bg-nav text-nav-foreground shadow-lg border-b border-primary/20 relative z-50"
    >
    <div className="flex items-center justify-between px-3 md:px-6 py-3 md:py-4">
    <motion.div
    initial={{ x: -50, opacity: 0 }}
    animate={{ x: 0, opacity: 1 }}
    transition={{ delay: 0.2, duration: 0.5 }}
    className="flex items-center gap-3"
    >
    <Home className="h-7 w-7 mr-3"/>
    <h1 
    className="text-base md:text-lg lg:text-xl font-bold cursor-pointer hover:text-primary-light transition-colors"
    onClick={onResetToHome}
    >
    <span className="hidden sm:inline">Portal Estudiante</span>
    <span className="sm:hidden">Portal</span>
    </h1>
    </motion.div>
    
    {/* Desktop Menu */}
    <div className="hidden lg:flex items-center space-x-2">
    {menuItems.map((item, index) => (
      <DropdownMenu key={index}>
      <DropdownMenuTrigger asChild>
      <Button variant="ghost" className="text-nav-foreground hover:bg-primary-light hover:text-nav-foreground flex items-center space-x-1">
      <item.icon className="h-4 w-4" />
      <span>{item.label}</span>
      <ChevronDown className="h-3 w-3" />
      </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="bg-background border border-border z-50" align="end">
      {item.submenu.map((subItem, subIndex) => (
        <DropdownMenuItem key={subIndex} asChild>
        <a href={subItem.href} className="cursor-pointer">
        {subItem.label}
        </a>
        </DropdownMenuItem>
      ))}
      </DropdownMenuContent>
      </DropdownMenu>
    ))}
    </div>
    
    <motion.div
    initial={{ x: 50, opacity: 0 }}
    animate={{ x: 0, opacity: 1 }}
    transition={{ delay: 0.3, duration: 0.5 }}
    className="flex items-center gap-4"
    >
    {/* Popover de Notificaciones Desktop */}
    <Popover>
    <PopoverTrigger asChild>
    <Button
    variant="ghost"
    size="icon"
    className="text-nav-foreground hover:bg-primary-light hover:text-nav-foreground hidden md:flex relative"
    >
    <Bell className="h-5 w-5" />
    {unreadCount > 0 && (
      <span className="absolute -top-1 -right-1 h-4 w-4 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
      {unreadCount > 99 ? '99+' : unreadCount}
      </span>
    )}
    </Button>
    </PopoverTrigger>
    <PopoverContent className="w-80 p-0" align="end">
    <div className="p-4 border-b flex items-center justify-between">
    <h3 className="font-semibold text-foreground">Notificaciones</h3>
    <button
    onClick={refreshNotifications}
    className="p-1 text-gray-400 hover:text-gray-600 rounded"
    disabled={notificationsLoading}
    >
    <svg className={`w-4 h-4 ${notificationsLoading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
    </button>
    </div>
    <div className="max-h-80 overflow-y-auto">
    {notificationsLoading ? (
      <div className="p-4 text-center">
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
      <p className="text-muted-foreground text-sm mt-2">Cargando...</p>
      </div>
    ) : notifications.length === 0 ? (
      <div className="p-4 text-center text-muted-foreground">
      <Bell className="w-8 h-8 mx-auto text-gray-300 mb-2" />
      <p>No hay notificaciones</p>
      </div>
    ) : (
      notifications.slice(0, 10).map((notification) => (
        <div
        key={notification.id}
        className={`p-4 border-b hover:bg-muted/50 cursor-pointer transition-colors ${
          !notification.is_read ? 'bg-primary/5 border-l-4 border-l-primary' : ''
        }`}
        onClick={() => !notification.is_read && markNotificationAsRead(notification.id)}
        >
        <div className="flex justify-between items-start mb-1">
        <h4 className="font-medium text-sm">{notification.subject}</h4>
        {!notification.is_read && (
          <div className="h-2 w-2 bg-primary rounded-full mt-1"></div>
        )}
        </div>
        <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
        {notification.body ? notification.body.replace(/<[^>]*>/g, '').substring(0, 80) + '...' : 'Sin contenido'}
        </p>
        <div className="flex justify-between items-center text-xs text-muted-foreground">
        <span>Por: {notification.author_name}</span>
        <span>
        {new Date(notification.date).toLocaleDateString('es-ES', {
          day: '2-digit',
          month: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        })}
        </span>
        </div>
        </div>
      ))
    )}
    </div>
    </PopoverContent>
    </Popover>

    {/* Botón de Notificaciones Móvil */}
    <Button
      variant="ghost"
      size="icon"
      className="text-nav-foreground hover:bg-primary-light hover:text-nav-foreground md:hidden relative"
      onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
    >
      <Bell className="h-5 w-5" />
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 h-4 w-4 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </Button>
    
    {/* Avatar con Dropdown de Perfil */}
    <DropdownMenu>
    <DropdownMenuTrigger asChild>
    <Button variant="ghost" className="relative h-8 w-8 rounded-full hidden md:flex">
    <Avatar className="h-8 w-8">
    <AvatarImage src={`${ODOO_CONFIG.baseUrl}/${profile.foto_url}`} alt="Perfil del usuario" />
    <AvatarFallback className="bg-primary text-primary-foreground">
    {profile.primer_nombre?.[0]}{profile.primer_apellido?.[0]}
    </AvatarFallback>
    </Avatar>
    </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent className="w-56 bg-background border border-border z-50" align="end" forceMount>
    <div className="flex items-center justify-start gap-2 p-2">
    <Avatar className="h-10 w-10">
    <AvatarImage src={`${ODOO_CONFIG.baseUrl}/${profile.foto_url}`} alt="Perfil del usuario" />
    <AvatarFallback className="bg-primary text-primary-foreground">
    {profile.primer_nombre?.[0]}{profile.primer_apellido?.[0]}
    </AvatarFallback>
    </Avatar>
    <div className="flex flex-col space-y-1 leading-none">
    <p className="font-medium">{profile.primer_nombre} {profile.primer_apellido}</p>
    <p className="w-[200px] truncate text-sm text-muted-foreground">
    {profile.email}
    </p>
    </div>
    </div>
    <DropdownMenuSeparator />
    <DropdownMenuItem onClick={() => onProfileAction?.('user-profile')}>
    <User className="mr-2 h-4 w-4" />
    <span>Ver/Actualizar Perfil</span>
    </DropdownMenuItem>
    <DropdownMenuSeparator />
    <div className="px-2 py-1.5">
    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
    Configuración
    </p>
    </div>
    <DropdownMenuItem onClick={() => onProfileAction?.('change-password')}>
    <Lock className="mr-2 h-4 w-4" />
    <span>Cambiar Contraseña</span>
    </DropdownMenuItem>
    <DropdownMenuItem onClick={() => onProfileAction?.('user-settings')}>
    <Settings className="mr-2 h-4 w-4" />
    <span>Preferencias</span>
    </DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem className="text-destructive" onClick={handleLogout}>
    <LogOut className="mr-2 h-4 w-4" />
    <span>Cerrar Sesión</span>
    </DropdownMenuItem>
    </DropdownMenuContent>
    </DropdownMenu>
    
    {/* Mobile Menu Button - Sheet con color del navbar */}
    <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
    <SheetTrigger asChild>
    <Button variant="ghost" size="icon" className="lg:hidden text-nav-foreground hover:bg-primary-light">
    <Menu className="h-6 w-6" />
    </Button>
    </SheetTrigger>
    <SheetContent side="right" className="w-80 sm:w-96 bg-nav border-nav/20 text-nav-foreground p-0">
    <motion.div
    initial={{ opacity: 0, x: 50 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.3 }}
    className="h-full flex flex-col"
    >
    <div className="flex items-center justify-between p-4 border-b border-nav-foreground/20">
    <div className="flex items-center gap-3">
    <img src={logo} alt="Portal Estudiantil Logo" className="h-8 w-8" />
    <h2 className="text-xl font-bold text-nav-foreground">Portal Estudiante</h2>
    </div>
    </div>
    
    {/* Contenido del menú con scroll */}
    <div className="flex-1 overflow-y-auto py-4 px-4">
    {/* Sección de perfil móvil */}
    <motion.div 
    variants={menuItemVariants}
    initial="hidden"
    animate="visible"
    transition={{ delay: 0.1 }}
    className="space-y-4 mb-6"
    >
    <h3 className="text-sm font-semibold text-nav-foreground/70 uppercase tracking-wider">
    Mi Cuenta
    </h3>
    <div className="flex items-center space-x-4 p-3 bg-nav-foreground/5 rounded-lg">
    <Avatar className="h-12 w-12 border-2 border-nav-foreground/20">
    <AvatarImage src={profile.foto_url} alt="Perfil del usuario" />
    <AvatarFallback className="bg-nav-foreground/20 text-nav-foreground font-semibold">
    {profile.primer_nombre?.[0]}{profile.primer_apellido?.[0]}
    </AvatarFallback>
    </Avatar>
    <div className="flex-1">
    <p className="font-semibold text-nav-foreground">{profile.primer_nombre} {profile.primer_apellido}</p>
    <p className="text-sm text-nav-foreground/70 truncate">{profile.email}</p>
    </div>
    </div>
    
    <div className="space-y-2">
    <Button 
    className="w-full justify-start hover:bg-nav-foreground/10 text-nav-foreground" 
    variant="ghost"
    onClick={() => {
      onProfileAction?.('user-profile');
      setIsMenuOpen(false);
    }}
    >
    <User className="h-4 w-4 mr-3" />
    Ver/Actualizar Perfil
    </Button>
    <Button 
    className="w-full justify-start hover:bg-nav-foreground/10 text-nav-foreground" 
    variant="ghost"
    onClick={() => {
      onProfileAction?.('change-password');
      setIsMenuOpen(false);
    }}
    >
    <Lock className="h-4 w-4 mr-3" />
    Cambiar Contraseña
    </Button>
    <Button 
    className="w-full justify-start hover:bg-nav-foreground/10 text-nav-foreground" 
    variant="ghost"
    onClick={() => {
      onProfileAction?.('user-settings');
      setIsMenuOpen(false);
    }}
    >
    <Settings className="h-4 w-4 mr-3" />
    Preferencias
    </Button>
    </div>
    </motion.div>
    
    {/* Sección de navegación */}
    <motion.div 
    variants={menuItemVariants}
    initial="hidden"
    animate="visible"
    transition={{ delay: 0.2 }}
    className="space-y-4 mb-6"
    >
    <h3 className="text-sm font-semibold text-nav-foreground/70 uppercase tracking-wider">
    Navegación
    </h3>
    {menuItems.map((item, index) => (
      <motion.div 
      key={index} 
      className="space-y-3"
      variants={menuItemVariants}
      initial="hidden"
      animate="visible"
      transition={{ delay: 0.3 + index * 0.1 }}
      >
      <div className="flex items-center space-x-3 text-nav-foreground font-medium p-2 bg-nav-foreground/10 rounded-lg">
      <item.icon className="h-5 w-5" />
      <span className="text-base">{item.label}</span>
      </div>
      <div className="pl-6 space-y-2">
      {item.submenu.map((subItem, subIndex) => (
        <a
        key={subIndex}
        href={subItem.href}
        className="block text-sm text-nav-foreground/80 hover:text-nav-foreground hover:bg-nav-foreground/10 p-2 rounded transition-colors"
        onClick={() => setIsMenuOpen(false)}
        >
        {subItem.label}
        </a>
      ))}
      </div>
      </motion.div>
    ))}
    </motion.div>
    </div>
    
    {/* Botón de cerrar sesión al final */}
    <motion.div 
    className="p-4 border-t border-nav-foreground/20"
    variants={menuItemVariants}
    initial="hidden"
    animate="visible"
    transition={{ delay: 0.5 }}
    >
    <Button 
    className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground shadow-lg" 
    variant="destructive"
    onClick={handleLogout}
    >
    <LogOut className="h-4 w-4 mr-3" />
    Cerrar Sesión
    </Button>
    </motion.div>
    </motion.div>
    </SheetContent>
    </Sheet>
    </motion.div>

    {/* Panel de Notificaciones Móvil */}
    <AnimatePresence>
      {isNotificationsOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 md:hidden"
        >
          <div className="absolute inset-0 bg-black/30" onClick={() => setIsNotificationsOpen(false)} />
          <div className="absolute top-16 right-4 w-80 max-w-[calc(100vw-2rem)] bg-background rounded-lg shadow-lg border">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-semibold text-foreground">Notificaciones</h3>
              <button
                onClick={refreshNotifications}
                className="p-1 text-gray-400 hover:text-gray-600 rounded"
                disabled={notificationsLoading}
              >
                <svg className={`w-4 h-4 ${notificationsLoading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {notificationsLoading ? (
                <div className="p-4 text-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                  <p className="text-muted-foreground text-sm mt-2">Cargando...</p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground">
                  <Bell className="w-8 h-8 mx-auto text-gray-300 mb-2" />
                  <p>No hay notificaciones</p>
                </div>
              ) : (
                notifications.slice(0, 10).map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 border-b hover:bg-muted/50 cursor-pointer transition-colors ${
                      !notification.is_read ? 'bg-primary/5 border-l-4 border-l-primary' : ''
                    }`}
                    onClick={() => {
                      if (!notification.is_read) {
                        markNotificationAsRead(notification.id);
                      }
                    }}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-medium text-sm">{notification.subject}</h4>
                      {!notification.is_read && (
                        <div className="h-2 w-2 bg-primary rounded-full mt-1"></div>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                      {notification.body ? notification.body.replace(/<[^>]*>/g, '').substring(0, 80) + '...' : 'Sin contenido'}
                    </p>
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <span>Por: {notification.author_name}</span>
                      <span>
                        {new Date(notification.date).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
    </div>
    </motion.nav>
  );
};

export default Navbar;