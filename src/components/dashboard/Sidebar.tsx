import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, FileText, Award, BookOpen, Settings, ChevronLeft, ChevronRight, X, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useClickSound } from '@/hooks/useClickSound';

interface SidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  collapsed: boolean;
  onToggleCollapsed: (collapsed: boolean) => void;
  isMobile?: boolean;
}

const menuGroups = [
  {
    title: 'Documentos y Constancias',
    items: [
      { id: 'pensum', label: 'Pénsum', icon: FileText },
      { id: 'constancia-estudio', label: 'Constancia de Estudio', icon: Award },
      { id: 'constancia-estudio-f', label: 'Constancia de Estudio (F)', icon: Award },
      { id: 'constancia-notas', label: 'Constancia de Notas', icon: FileText },
      { id: 'constancia-inscripcion', label: 'Constancia de Inscripción', icon: FileText },
    ]
  },
  {
    title: 'Gestión Académica',
    items: [
      { id: 'inscripciones', label: 'Inscripciones', icon: BookOpen },
      { id: 'adicion-retiro', label: 'Adición y Retiro', icon: FileText },
      { id: 'solicitud-profesor', label: 'Solicitud al Profesor', icon: FileText },
      { id: 'cambio-mutuo', label: 'Cambio Mutuo', icon: FileText },
    ]
  },
  {
    title: 'Horarios y Calendario',
    items: [
      { id: 'horario-clases', label: 'Horario de Clases', icon: Calendar },
      { id: 'cronograma', label: 'Cronograma', icon: Calendar },
      { id: 'periodo-activo', label: 'Período Activo', icon: Calendar },
    ]
  },
];

const Sidebar = ({ activeSection, onSectionChange, collapsed, onToggleCollapsed, isMobile = false }: SidebarProps) => {
  const { playClickSound, playHoverSound } = useClickSound();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobileScreen, setIsMobileScreen] = useState(false);

  // Detectar si es móvil
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobileScreen(window.innerWidth < 768);
    };
    
    // Verificar al montar
    checkIsMobile();
    
    // Escuchar cambios de tamaño
    window.addEventListener('resize', checkIsMobile);
    
    return () => {
      window.removeEventListener('resize', checkIsMobile);
    };
  }, []);

  const handleSectionClick = (sectionId: string) => {
    playClickSound();
    onSectionChange(sectionId);
    // Cerrar menú móvil cuando se selecciona una opción
    if (isMobileScreen) {
      setMobileMenuOpen(false);
    }
  };

  const handleToggleCollapsed = () => {
    playClickSound();
    if (isMobileScreen) {
      setMobileMenuOpen(!mobileMenuOpen);
    } else {
      onToggleCollapsed(!collapsed);
    }
  };

  const handleCloseMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  // Sidebar para escritorio
  const DesktopSidebar = () => (
    <motion.aside
      animate={{ 
        width: collapsed ? 80 : 400,
        transition: { duration: 0.3, ease: "easeInOut" }
      }}
      className="h-full bg-gradient-sidebar border-r border-sidebar-border relative flex flex-col overflow-y-auto scrollbar-hide"
      style={{
        scrollbarWidth: 'none',
        msOverflowStyle: 'none'
      }}
    >
      <div className="flex-1 flex flex-col p-6">
        {/* Toggle button */}
        <div className="flex justify-end mb-6">
          <Button
            variant="ghost"
            size="icon"
            className="bg-background/80 border shadow-sm hover:bg-accent h-8 w-8"
            onClick={handleToggleCollapsed}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>

        {!collapsed && (
          <div className="mb-8 p-4 bg-accent/50 rounded-lg border border-accent">
            <h2 className="text-lg font-bold text-foreground mb-2">
              Portal Estudiante
            </h2>
            <p className="text-sm text-muted-foreground">
              Gestiona tu información académica
            </p>
          </div>
        )}

        <nav className="space-y-6 flex-1">
          {menuGroups.map((group, groupIndex) => (
            <div key={groupIndex} className="space-y-3">
              {!collapsed && (
                <div className="px-3 py-2">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {group.title}
                  </h3>
                  <div className="mt-2 h-px bg-border"></div>
                </div>
              )}
              
              <div className="space-y-2">
                {group.items.map((item) => (
                  <Button
                    key={item.id}
                    variant="ghost"
                    className={`w-full min-h-[44px] text-left transition-all duration-200 text-sm font-medium ${
                      collapsed ? 'justify-center px-2' : 'justify-start px-4 py-3'
                    } ${
                      activeSection === item.id
                        ? 'bg-primary text-primary-foreground shadow-md'
                        : 'hover:bg-accent hover:text-accent-foreground'
                    }`}
                    onClick={() => handleSectionClick(item.id)}
                    onMouseEnter={() => playHoverSound()}
                    title={collapsed ? item.label : undefined}
                  >
                    <item.icon className={`flex-shrink-0 h-4 w-4 ${collapsed ? '' : 'mr-3'}`} />
                    {!collapsed && (
                      <span className="flex-1 text-left overflow-hidden">
                        {item.label}
                      </span>
                    )}
                    {!collapsed && activeSection === item.id && (
                      <div className="w-2 h-2 bg-primary-foreground rounded-full ml-2"></div>
                    )}
                  </Button>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {!collapsed && (
          <div className="mt-6 p-3 bg-accent/50 rounded-lg border border-accent">
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                Configuración
              </span>
            </div>
          </div>
        )}
      </div>
    </motion.aside>
  );

  // Botón flotante para móvil
  const MobileToggleButton = () => (
    <Button
      variant="ghost"
      size="icon"
      className="fixed top-20 left-4 z-40 bg-background/90 backdrop-blur-sm border shadow-lg hover:bg-accent h-10 w-10 md:hidden"
      onClick={handleToggleCollapsed}
    >
      {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
    </Button>
  );

  // Sidebar móvil como overlay
  const MobileSidebar = () => (
    <AnimatePresence>
      {mobileMenuOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={handleCloseMobileMenu}
          />
          
          {/* Sidebar overlay */}
          <motion.aside
            initial={{ x: -320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -320, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="fixed top-0 left-0 h-full w-80 bg-gradient-sidebar border-r border-sidebar-border z-50 flex flex-col overflow-y-auto scrollbar-hide md:hidden"
            style={{
              scrollbarWidth: 'none',
              msOverflowStyle: 'none'
            }}
          >
            <div className="flex-1 flex flex-col p-4">
              {/* Header con botón de cerrar */}
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-border">
                <div>
                  <h2 className="text-lg font-bold text-foreground">
                    Portal Estudiante
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Gestiona tu información académica
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="bg-background/80 border shadow-sm hover:bg-accent h-8 w-8"
                  onClick={handleCloseMobileMenu}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <nav className="space-y-6 flex-1">
                {menuGroups.map((group, groupIndex) => (
                  <div key={groupIndex} className="space-y-3">
                    <div className="px-3 py-2">
                      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        {group.title}
                      </h3>
                      <div className="mt-2 h-px bg-border"></div>
                    </div>
                    
                    <div className="space-y-2">
                      {group.items.map((item) => (
                        <Button
                          key={item.id}
                          variant="ghost"
                          className={`w-full min-h-[44px] text-left transition-all duration-200 text-sm font-medium justify-start px-4 py-3 ${
                            activeSection === item.id
                              ? 'bg-primary text-primary-foreground shadow-md'
                              : 'hover:bg-accent hover:text-accent-foreground'
                          }`}
                          onClick={() => handleSectionClick(item.id)}
                          onMouseEnter={() => playHoverSound()}
                        >
                          <item.icon className="flex-shrink-0 h-4 w-4 mr-3" />
                          <span className="flex-1 text-left overflow-hidden">
                            {item.label}
                          </span>
                          {activeSection === item.id && (
                            <div className="w-2 h-2 bg-primary-foreground rounded-full ml-2"></div>
                          )}
                        </Button>
                      ))}
                    </div>
                  </div>
                ))}
              </nav>

              {/* Footer del sidebar móvil */}
              <div className="mt-6 p-3 bg-accent/50 rounded-lg border border-accent">
                <div className="flex items-center gap-2">
                  <Settings className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    Configuración
                  </span>
                </div>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );

  return (
    <>
      {/* Sidebar para escritorio - solo visible en desktop */}
      {!isMobileScreen && <DesktopSidebar />}

      {/* Botón flotante para móvil - solo visible en móvil */}
      {isMobileScreen && <MobileToggleButton />}

      {/* Sidebar móvil como overlay - solo visible en móvil */}
      {isMobileScreen && <MobileSidebar />}
    </>
  );
};

export default Sidebar;