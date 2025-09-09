import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Clock, FileCheck, Calendar as CalendarIcon, User, Settings, GraduationCap, Users, Award } from 'lucide-react';
import { useTypewriter } from '@/hooks/useTypewriter';
import { useClickSound } from '@/hooks/useClickSound';
import ScheduleCalendar from './ScheduleCalendar';
import Footer from './Footer';
import EnrollmentSection from './enrollment/EnrollmentSection';
import UserProfileComponent from '../user/UserProfile';
import UserSettings from '../user/UserSettings';
import ChangePassword from '../user/ChangePassword';
import universityImage from '@/assets/university-building.jpg';
import logo from '@/assets/logo.png';
import {usePensum} from '@/hooks/UsePensum';
import {useUserProfile} from '@/context/UserContext';
interface MainContentProps {
  activeSection: string;
}

const MainContent = ({ activeSection }: MainContentProps) => {
  const {profile} = useUserProfile();
  const { data, loading, error } = usePensum();
  const { playClickSound } = useClickSound();
  const welcomeText = useTypewriter({
    text: "Bienvenido al Portal Estudiantil",
    speed: 80,
    startDelay: 300
  });
  
  const handleButtonClick = () => {
    playClickSound();
  };
  
  const renderContent = () => {
    switch (activeSection) {
      case 'horario-clases':
      return (
        <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6"
        >
        <Card>
        <CardHeader>
        <CardTitle className="flex items-center gap-2">
        <CalendarIcon className="h-5 w-5 text-primary" />
        Horario de Clases
        </CardTitle>
        <CardDescription>
        Tu horario académico semanal organizado por días y horas
        </CardDescription>
        </CardHeader>
        <CardContent>
        <ScheduleCalendar />
        </CardContent>
        </Card>
        </motion.div>
      );
      
      case 'pensum':  
      return (
        <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6"
        >
        <Card>
        <CardHeader>
        <CardTitle className="flex items-center gap-2">
        <Download className="h-5 w-5 text-primary" />
        Pénsum Académico
        </CardTitle>
        <CardDescription>
        Descarga tu plan de estudios actualizado
        </CardDescription>
        </CardHeader>
        
        <CardContent>
        {loading && (
          <p className="text-sm text-muted-foreground">Cargando pensum...</p>
        )}
        
        {error && (
          <p className="text-sm text-red-500">
          ❌ Error: {error}
          </p>
        )}
        
        {data && (
          <div className="space-y-6">
          {/* Carrera y Área */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border rounded-xl shadow-sm bg-white">
          <h3 className="font-bold text-lg mb-2">🎓 Carrera</h3>
          <p>{data.carrera.name} ({data.carrera.codigo})</p>
          {data.carrera.descripcion && <p className="text-sm text-muted-foreground">{data.carrera.descripcion}</p>}
          </div>
          <div className="p-4 border rounded-xl shadow-sm bg-white">
          <h3 className="font-bold text-lg mb-2">🏢 Área</h3>
          <p>{data.area.name} ({data.area.codigo})</p>
          <p className="text-sm text-muted-foreground">{data.area.descripcion || "Sin descripción"}</p>
          <p className="text-sm mt-1"><strong>Teléfono:</strong> {data.area.telefono || "-"}</p>
          {data.area.carreras.length > 0 && (
            <div className="mt-3">
            <p className="font-semibold text-sm">Carreras asociadas:</p>
            <ul className="list-disc list-inside text-sm">
            {data.area.carreras.map(c => (
              <li key={c.id}>{c.name} ({c.codigo})</li>
            ))}
            </ul>
            </div>
          )}
          </div>
          </div>
          
          {/* Pensum */}
          <div className="p-4 border rounded-xl shadow-sm bg-white">
          <h3 className="font-bold text-lg mb-3">📚 Pensum</h3>
          <ul className="text-sm space-y-1">
          <li><strong>Código:</strong> {data.pensum.codigo_principal}</li>
          <li><strong>Estado:</strong> {data.pensum.estado_version}</li>
          <li><strong>Versión:</strong> {data.pensum.version_number}</li>
          <li><strong>Períodos:</strong> {data.pensum.period_count}</li>
          <li><strong>Nivel académico:</strong> {data.pensum.nivel_academico?.nivel || "-"}</li>
          <li><strong>Modalidad:</strong> {data.pensum.modalidad?.modalidad || "-"}</li>
          <li><strong>Trimestre:</strong> {data.pensum.is_trimestre_mode ? "Sí" : "No"}</li>
          <li><strong>Introductorio:</strong> {data.pensum.tiene_introductorio ? "Sí" : "No"}</li>
          </ul>
          </div>
          
          {/* Asignaturas */}
          <div className="p-4 border rounded-xl shadow-sm bg-white">
          <h3 className="font-bold text-lg mb-3">📖 Asignaturas</h3>
          {data.pensum.asignaturas.length === 0 ? (
            <p className="text-sm text-muted-foreground">No se encontraron asignaturas.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm border-collapse">
            <thead className="bg-gray-100">
            <tr>
            <th className="px-3 py-2 border">División</th>
            <th className="px-3 py-2 border">Código</th>
            <th className="px-3 py-2 border">Asignatura</th>
            <th className="px-3 py-2 border">UC</th>
            <th className="px-3 py-2 border">HT</th>
            <th className="px-3 py-2 border">HP</th>
            <th className="px-3 py-2 border">Tot</th>
            <th className="px-3 py-2 border">Área</th>
            <th className="px-3 py-2 border">Trimestres</th>
            <th className="px-3 py-2 border">Prelación</th>
            </tr>
            </thead>
            <tbody>
            {data.pensum.asignaturas.map((a) => (
              <tr key={a.id} className="hover:bg-gray-50">
              <td className="px-3 py-2 border">{a.division}</td>
              <td className="px-3 py-2 border">{a.codigo}</td>
              <td className="px-3 py-2 border">{a.asignatura}</td>
              <td className="px-3 py-2 border">{a.uc}</td>
              <td className="px-3 py-2 border">{a.ht}</td>
              <td className="px-3 py-2 border">{a.hp}</td>
              <td className="px-3 py-2 border">{a.tot}</td>
              <td className="px-3 py-2 border">{a.area_conocimiento || "-"}</td>
              <td className="px-3 py-2 border">{a.trayectos || "-"}</td>
              <td className="px-3 py-2 border">
              {a.prel_asigs_list?.length ? a.prel_asigs_list.join(", ") : "-"}
              {a.prel_uc ? <span className="text-muted-foreground"> · UC: {a.prel_uc}</span> : null}
              {a.prel_gaceta ? <span className="text-muted-foreground"> · Gaceta: {a.prel_gaceta}</span> : null}
              </td>
              </tr>
            ))}
            </tbody>
            </table>
            </div>
          )}
          </div>
          </div>
        )}
        
        </CardContent>
        </Card>
        </motion.div>
      );
      case 'constancia-estudio':
      case 'constancia-estudio-f':
      case 'constancia-notas':
      case 'constancia-inscripcion':
      return (
        <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6"
        >
        <Card>
        <CardHeader>
        <CardTitle className="flex items-center gap-2">
        <FileCheck className="h-5 w-5 text-primary" />
        {activeSection === 'constancia-estudio' && 'Constancia de Estudio'}
        {activeSection === 'constancia-estudio-f' && 'Constancia de Estudio (F)'}
        {activeSection === 'constancia-notas' && 'Constancia de Notas'}
        {activeSection === 'constancia-inscripcion' && 'Constancia de Inscripción'}
        </CardTitle>
        <CardDescription>
        Genera tu constancia oficial
        </CardDescription>
        </CardHeader>
        <CardContent>
        <div className="space-y-4">
        <motion.div
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.2 }}
        >
        <Button className="w-full md:w-auto" size="lg" onClick={handleButtonClick}>
        <FileCheck className="mr-2 h-4 w-4" />
        Generar Constancia
        </Button>
        </motion.div>
        <p className="text-sm text-muted-foreground">
        La constancia será generada en formato PDF y estará disponible para descarga inmediatamente.
        </p>
        </div>
        </CardContent>
        </Card>
        </motion.div>
      );
      
      case 'inscripciones':
      return <EnrollmentSection />;
      
      case 'user-profile':
      return <UserProfileComponent />;
      
      case 'user-settings':
      return <UserSettings />;
      
      case 'change-password':
      return <ChangePassword />;
      
      case 'cronograma':
      case 'periodo-activo':
      case 'adicion-retiro':
      case 'solicitud-profesor':
      case 'cambio-mutuo':
      return (
        <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6"
        >
        <Card>
        <CardHeader>
        <CardTitle className="flex items-center gap-2">
        <User className="h-5 w-5 text-primary" />
        {activeSection === 'cronograma' && 'Cronograma Académico'}
        {activeSection === 'periodo-activo' && 'Período Activo'}
        {activeSection === 'adicion-retiro' && 'Adición y Retiro de Materias'}
        {activeSection === 'solicitud-profesor' && 'Solicitud de Adición al Profesor'}
        {activeSection === 'cambio-mutuo' && 'Cambio Mutuo'}
        </CardTitle>
        <CardDescription>
        Gestiona tus procesos académicos
        </CardDescription>
        </CardHeader>
        <CardContent>
        <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.2 }}
        className="p-4 border rounded-lg bg-accent/20"
        >
        <h4 className="font-semibold text-primary mb-2">Estado Actual</h4>
        <p className="text-sm text-green-600 font-medium">Activo</p>
        </motion.div>
        <motion.div
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.2 }}
        className="p-4 border rounded-lg bg-accent/20"
        >
        <h4 className="font-semibold text-primary mb-2">Período</h4>
        <p className="text-sm text-muted-foreground">2024-1</p>
        </motion.div>
        </div>
        <Button className="w-full md:w-auto" size="lg" onClick={handleButtonClick}>
        <User className="mr-2 h-4 w-4" />
        Ver Detalles
        </Button>
        </div>
        </CardContent>
        </Card>
        </motion.div>
      );
      
      
      default:
      return (
        <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
        >
        {/* Hero Section */}
        <div className="text-center py-6 md:py-12">
        <div className="mb-6 md:mb-8">
        <img 
        src='https://unerg.edu.ve/wp-content/uploads/2025/02/6-1024x576.png' 
        alt="Universidad"
        className="w-full max-w-4xl h-32 md:h-48 lg:h-64 object-cover rounded-xl mx-auto shadow-2xl"
        />
        </div>
        
        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-primary mb-4">
        {welcomeText.displayText}
        {!welcomeText.isComplete && (
          <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.8, repeat: Infinity }}
          className="inline-block ml-1"
          >
          |
          </motion.span>
        )}
        </h1>
        
        <p className="text-sm md:text-base lg:text-lg text-muted-foreground mb-6 md:mb-8 max-w-2xl mx-auto px-4">
        Tu plataforma integral para gestionar todos los aspectos de tu vida académica. 
        Accede a tu horario, descarga constancias, gestiona inscripciones y mucho más.
        </p>
        </div>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 px-2 md:px-0">
        <div className="text-center p-4 md:p-6 bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg border border-primary/20 hover:scale-105 transition-transform duration-200">
        <GraduationCap className="h-8 md:h-12 w-8 md:w-12 text-primary mx-auto mb-3 md:mb-4" />
        <h3 className="text-lg md:text-xl font-semibold text-foreground mb-2">Excelencia Académica</h3>
        <p className="text-sm md:text-base text-muted-foreground">
        Accede a todas tus herramientas académicas en un solo lugar
        </p>
        </div>
        
        <div className="text-center p-4 md:p-6 bg-gradient-to-br from-accent/10 to-secondary/10 rounded-lg border border-accent/20 hover:scale-105 transition-transform duration-200">
        <Users className="h-8 md:h-12 w-8 md:w-12 text-primary mx-auto mb-3 md:mb-4" />
        <h3 className="text-lg md:text-xl font-semibold text-foreground mb-2">Comunidad Estudiantil</h3>
        <p className="text-sm md:text-base text-muted-foreground">
        Conecta con profesores y compañeros de manera eficiente
        </p>
        </div>
        
        <div className="text-center p-4 md:p-6 bg-gradient-to-br from-secondary/10 to-primary/10 rounded-lg border border-secondary/20 hover:scale-105 transition-transform duration-200 md:col-span-2 lg:col-span-1">
        <Award className="h-8 md:h-12 w-8 md:w-12 text-primary mx-auto mb-3 md:mb-4" />
        <h3 className="text-lg md:text-xl font-semibold text-foreground mb-2">Gestión Completa</h3>
        <p className="text-sm md:text-base text-muted-foreground">
        Administra constancias, horarios e inscripciones fácilmente
        </p>
        </div>
        </div>
        
        {/* Quick Actions */}
        <div className="text-center px-4 flex  flex-col items-center">
        <h2 className="text-xl md:text-2xl font-semibold text-foreground mb-4 md:mb-6">
        Comienza Explorando
        </h2>
        <p className="text-sm md:text-base text-muted-foreground mb-6 md:mb-8">
        Selecciona una opción del menú lateral para comenzar a gestionar tu información académica
        </p>
        <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="text-3xl md:text-4xl"
        >
        <img className="w-20 h-20" src={logo} alt="logo de la unerg" />
        </motion.div>
        </div>
        </motion.div>
      );
    }
  };
  
  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
    <main className="flex-1 p-3 md:p-6 bg-background overflow-y-auto">
    <div className="pb-4">
    {renderContent()}
    </div>
    <Footer />
    </main>
    </div>
  );
};

export default MainContent;