import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useEnrollment } from '@/hooks/useEnrollment';
import { useState } from 'react';
import { Search, Filter, RefreshCw, Calendar, BookOpen } from 'lucide-react';
import SubjectCard from './SubjectCard';
import ScheduleGrid from './ScheduleGrid';
import EnrollmentStats from './EnrollmentStats';

const EnrollmentSection = () => {
  const {
    availableSubjects,
    enrolledSubjects,
    selectedSubjects,
    loading,
    draggedSubject,
    scheduleSlots,
    selectSubject,
    unselectSubject,
    finalizeEnrollment,
    unenrollSubject,
    isSubjectSelected,
    isSubjectEnrolled,
    hasScheduleConflict,
    hasScheduleConflictWithSelected,
    handleDragStart,
    handleDragEnd,
    handleDrop,
    getTotalCredits,
    getSelectedCredits,
    getAvailableCredits,
    loadAvailableSubjects
  } = useEnrollment();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('all');

  // Filtrar materias
  const filteredSubjects = availableSubjects.filter(subject => {
    const matchesSearch = subject.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         subject.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         subject.professor.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDepartment = filterDepartment === 'all' || subject.department === filterDepartment;
    
    return matchesSearch && matchesDepartment;
  });

  // Obtener departamentos únicos
  const departments = [...new Set(availableSubjects.map(subject => subject.department))];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                Proceso de Inscripciones
              </CardTitle>
              <CardDescription>
                Gestiona tu inscripción de materias para el semestre actual
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadAvailableSubjects()}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Actualizar
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Estadísticas */}
      <EnrollmentStats
        totalCredits={getTotalCredits()}
        availableCredits={getAvailableCredits()}
        enrolledSubjects={enrolledSubjects.length}
      />

      {/* Filtros y búsqueda */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nombre, código o profesor..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full md:w-48">
              <Select value={filterDepartment} onValueChange={setFilterDepartment}>
                <SelectTrigger>
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Departamento" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los departamentos</SelectItem>
                  {departments.map(department => (
                    <SelectItem key={department} value={department}>
                      {department}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Materias seleccionadas */}
      {selectedSubjects.length > 0 && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-primary">Materias Seleccionadas ({selectedSubjects.length})</CardTitle>
                <CardDescription>
                  Créditos seleccionados: {getSelectedCredits()} (Mínimo requerido: 12)
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {selectedSubjects.map(subject => (
                <div key={subject.id} className="flex items-center justify-between p-2 bg-background rounded border">
                  <div>
                    <p className="font-medium text-foreground">
                      {subject.code} - {subject.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {subject.credits} créditos • {subject.professor}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => unselectSubject(subject.id)}
                    className="border-destructive/30 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                  >
                    Quitar
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de materias */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loading ? (
          // Skeleton loading
          Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="animate-pulse">
              <Card>
                <CardHeader>
                  <div className="h-6 bg-muted rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="h-4 bg-muted rounded w-full"></div>
                  <div className="h-4 bg-muted rounded w-2/3"></div>
                  <div className="h-10 bg-muted rounded w-full"></div>
                </CardContent>
              </Card>
            </div>
          ))
        ) : (
          filteredSubjects.map(subject => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              isEnrolled={isSubjectEnrolled(subject.id)}
              isSelected={isSubjectSelected(subject.id)}
              hasConflict={hasScheduleConflictWithSelected(subject)}
              onEnroll={selectSubject}
              onUnenroll={unselectSubject}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              loading={loading}
            />
          ))
        )}
      </div>

      {filteredSubjects.length === 0 && !loading && (
        <Card>
          <CardContent className="py-12 text-center">
            <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg font-semibold text-foreground mb-2">
              No se encontraron materias
            </p>
            <p className="text-muted-foreground">
              Intenta ajustar los filtros de búsqueda
            </p>
          </CardContent>
        </Card>
      )}

      {/* Sección del horario */}
      {selectedSubjects.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Preview del Horario
            </CardTitle>
            <CardDescription>
              Vista previa de tu horario con las materias seleccionadas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScheduleGrid
              scheduleSlots={scheduleSlots}
              onDrop={handleDrop}
              draggedSubject={draggedSubject}
            />
          </CardContent>
        </Card>
      )}

      {/* Materias inscritas existentes */}
      {enrolledSubjects.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Materias Ya Inscritas ({enrolledSubjects.length})</CardTitle>
            <CardDescription>
              Total de créditos inscritos: {getTotalCredits()}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {enrolledSubjects.map(subject => (
                <div key={subject.id} className="flex items-center justify-between p-3 border rounded-lg bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                      <BookOpen className="h-4 w-4 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-green-800 dark:text-green-200">
                        {subject.code} - {subject.name}
                      </p>
                      <p className="text-sm text-green-600 dark:text-green-400">
                        {subject.credits} créditos • {subject.professor}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm text-green-600 dark:text-green-400 font-medium px-3 py-1 bg-green-100 dark:bg-green-900 rounded-full">
                    Inscrito
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Botón de finalizar inscripción */}
      {selectedSubjects.length > 0 && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-primary">
                  Finalizar Proceso de Inscripción
                </p>
                <p className="text-sm text-muted-foreground">
                  {selectedSubjects.length} materias seleccionadas • {getSelectedCredits()} créditos
                  {getSelectedCredits() < 12 && ' • Faltan ' + (12 - getSelectedCredits()) + ' créditos para el mínimo'}
                </p>
              </div>
              <Button
                onClick={finalizeEnrollment}
                disabled={loading || getSelectedCredits() < 12}
                size="lg"
                className="bg-primary hover:bg-primary/90"
              >
                {loading ? 'Procesando...' : 'Finalizar Inscripción'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
};

export default EnrollmentSection;