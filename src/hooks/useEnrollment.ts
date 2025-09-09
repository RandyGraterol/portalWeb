import { useState, useEffect } from 'react';
import { Subject, EnrolledSubject, currentStudent, fetchSubjectsFromOdoo, enrollSubjectInOdoo } from '@/data/testData';
import { toast } from 'sonner';

export interface ScheduleSlot {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  subject?: Subject;
}

export const useEnrollment = () => {
  const [availableSubjects, setAvailableSubjects] = useState<Subject[]>([]);
  const [enrolledSubjects, setEnrolledSubjects] = useState<EnrolledSubject[]>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(false);
  const [draggedSubject, setDraggedSubject] = useState<Subject | null>(null);
  const [scheduleSlots, setScheduleSlots] = useState<ScheduleSlot[]>([]);

  // Cargar materias disponibles
  useEffect(() => {
    loadAvailableSubjects();
  }, []);

  const loadAvailableSubjects = async () => {
    setLoading(true);
    try {
      const subjects = await fetchSubjectsFromOdoo();
      setAvailableSubjects(subjects);
    } catch (error) {
      toast.error('Error al cargar las materias disponibles');
      console.error('Error loading subjects:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectSubject = (subject: Subject) => {
    if (isSubjectSelected(subject.id)) {
      toast.warning('Esta materia ya está seleccionada');
      return;
    }

    if (isSubjectEnrolled(subject.id)) {
      toast.warning('Ya estás inscrito en esta materia');
      return;
    }

    if (hasScheduleConflictWithSelected(subject)) {
      toast.error('Conflicto de horario con otra materia seleccionada');
      return;
    }

    if (!hasPrerequisites(subject)) {
      toast.error('No cumples con los prerrequisitos para esta materia');
      return;
    }

    setSelectedSubjects(prev => [...prev, subject]);
    addToSelectedSchedule(subject);
    toast.success(`Materia ${subject.name} seleccionada`);
  };

  const unselectSubject = (subjectId: string) => {
    const subject = selectedSubjects.find(s => s.id === subjectId);
    if (subject) {
      setSelectedSubjects(prev => prev.filter(s => s.id !== subjectId));
      removeFromSelectedSchedule(subject);
      toast.success(`Materia ${subject.name} deseleccionada`);
    }
  };

  const finalizeEnrollment = async () => {
    if (selectedSubjects.length === 0) {
      toast.error('Debes seleccionar al menos una materia');
      return;
    }

    const selectedCredits = getSelectedCredits();
    const minRequiredCredits = 12; // Mínimo de créditos requeridos

    if (selectedCredits < minRequiredCredits) {
      toast.error(`Debes seleccionar al menos ${minRequiredCredits} créditos. Tienes ${selectedCredits} créditos seleccionados.`);
      return;
    }

    setLoading(true);
    try {
      // Enviar todas las materias seleccionadas al backend
      const enrollmentPromises = selectedSubjects.map(subject => 
        enrollSubjectInOdoo(currentStudent.id, subject.id)
      );
      
      const results = await Promise.all(enrollmentPromises);
      const successfulEnrollments = results.filter(Boolean);

      if (successfulEnrollments.length === selectedSubjects.length) {
        // Mover materias seleccionadas a inscritas
        const newEnrolledSubjects: EnrolledSubject[] = selectedSubjects.map(subject => ({
          ...subject,
          enrollmentDate: new Date().toISOString().split('T')[0],
          status: 'enrolled' as const
        }));

        // Limpiar las materias seleccionadas del horario
        selectedSubjects.forEach(subject => removeFromSelectedSchedule(subject));
        
        // Agregar las materias inscritas al horario permanente
        selectedSubjects.forEach(subject => addToSchedule(subject));

        setEnrolledSubjects(prev => [...prev, ...newEnrolledSubjects]);
        setSelectedSubjects([]);
        toast.success(`Inscripción finalizada exitosamente. ${selectedSubjects.length} materias inscritas.`);
      } else {
        toast.error('Error al inscribir algunas materias. Intenta nuevamente.');
      }
    } catch (error) {
      toast.error('Error de conexión al servidor');
      console.error('Error finalizing enrollment:', error);
    } finally {
      setLoading(false);
    }
  };

  const unenrollSubject = (subjectId: string) => {
    // Las materias inscritas no se pueden desinscribir
    toast.error('No es posible desinscribirse de materias ya inscritas');
  };

  const addToSchedule = (subject: Subject) => {
    const newSlots: ScheduleSlot[] = subject.schedule.map((schedule, index) => ({
      id: `${subject.id}-${index}`,
      day: schedule.day,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      subject
    }));
    
    setScheduleSlots(prev => [...prev, ...newSlots]);
  };

  const removeFromSchedule = (subject: Subject) => {
    setScheduleSlots(prev => prev.filter(slot => slot.subject?.id !== subject.id));
  };

  const isSubjectSelected = (subjectId: string): boolean => {
    return selectedSubjects.some(subject => subject.id === subjectId);
  };

  const isSubjectEnrolled = (subjectId: string): boolean => {
    return enrolledSubjects.some(subject => subject.id === subjectId);
  };

  const hasScheduleConflictWithSelected = (subject: Subject): boolean => {
    const allSelectedSlots = selectedSubjects.flatMap(selectedSubject => 
      selectedSubject.schedule.map(schedule => ({ ...schedule, subjectId: selectedSubject.id }))
    );

    return subject.schedule.some(newSchedule => 
      allSelectedSlots.some(slot => 
        slot.day === newSchedule.day &&
        isTimeOverlap(
          newSchedule.startTime, 
          newSchedule.endTime, 
          slot.startTime, 
          slot.endTime
        )
      )
    );
  };

  const addToSelectedSchedule = (subject: Subject) => {
    const newSlots: ScheduleSlot[] = subject.schedule.map((schedule, index) => ({
      id: `selected-${subject.id}-${index}`,
      day: schedule.day,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      subject: {
        ...subject,
        isSelected: true // Marcar como seleccionada para diferente estilo
      }
    }));
    
    setScheduleSlots(prev => [...prev, ...newSlots]);
  };

  const removeFromSelectedSchedule = (subject: Subject) => {
    setScheduleSlots(prev => prev.filter(slot => 
      !slot.id.startsWith(`selected-${subject.id}`)
    ));
  };

  const getSelectedCredits = (): number => {
    return selectedSubjects.reduce((total, subject) => total + subject.credits, 0);
  };

  const hasScheduleConflict = (subject: Subject): boolean => {
    return subject.schedule.some(newSchedule => 
      scheduleSlots.some(slot => 
        slot.day === newSchedule.day &&
        isTimeOverlap(
          newSchedule.startTime, 
          newSchedule.endTime, 
          slot.startTime, 
          slot.endTime
        )
      )
    );
  };

  const isTimeOverlap = (start1: string, end1: string, start2: string, end2: string): boolean => {
    const parseTime = (time: string) => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    };

    const s1 = parseTime(start1);
    const e1 = parseTime(end1);
    const s2 = parseTime(start2);
    const e2 = parseTime(end2);

    return s1 < e2 && s2 < e1;
  };

  const hasPrerequisites = (subject: Subject): boolean => {
    // En un entorno real, esto verificaría contra el historial académico del estudiante
    // Por ahora, asumimos que todos los prerrequisitos están cumplidos
    return true;
  };

  const handleDragStart = (subject: Subject) => {
    setDraggedSubject(subject);
  };

  const handleDragEnd = () => {
    setDraggedSubject(null);
  };

  const handleDrop = (day: string, time: string) => {
    if (draggedSubject) {
      // Verificar si la materia tiene horario en este día y hora
      const hasScheduleAtTime = draggedSubject.schedule.some(schedule => 
        schedule.day === day && 
        schedule.startTime <= time && 
        schedule.endTime > time
      );

      if (hasScheduleAtTime) {
        selectSubject(draggedSubject);
      } else {
        toast.warning('Esta materia no tiene clases en este horario');
      }
    }
  };

  const getTotalCredits = (): number => {
    return enrolledSubjects.reduce((total, subject) => total + subject.credits, 0);
  };

  const getAvailableCredits = (): number => {
    const maxCredits = 18; // Máximo de créditos por semestre
    return maxCredits - getTotalCredits();
  };

  return {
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
  };
};