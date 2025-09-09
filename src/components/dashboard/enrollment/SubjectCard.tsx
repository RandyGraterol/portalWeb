import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Subject } from '@/data/testData';
import { Clock, Users, BookOpen, MapPin, UserCheck } from 'lucide-react';

interface SubjectCardProps {
  subject: Subject;
  isEnrolled: boolean;
  isSelected?: boolean;
  hasConflict: boolean;
  onEnroll: (subject: Subject) => void;
  onUnenroll: (subjectId: string) => void;
  onDragStart: (subject: Subject) => void;
  onDragEnd: () => void;
  loading?: boolean;
}

const SubjectCard = ({ 
  subject, 
  isEnrolled, 
  isSelected = false,
  hasConflict, 
  onEnroll, 
  onUnenroll, 
  onDragStart, 
  onDragEnd,
  loading = false 
}: SubjectCardProps) => {
  const availableSpots = subject.capacity - subject.enrolled;
  const isFullCapacity = availableSpots <= 0;

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', subject.id);
    onDragStart(subject);
  };

  const getStatusBadge = () => {
    if (isEnrolled) {
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">Inscrito</Badge>;
    }
    if (isSelected) {
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">Seleccionado</Badge>;
    }
    if (hasConflict) {
      return <Badge variant="destructive">Conflicto de horario</Badge>;
    }
    if (isFullCapacity) {
      return <Badge variant="secondary">Cupo lleno</Badge>;
    }
    return <Badge variant="outline" className="border-primary text-primary">{availableSpots} cupos</Badge>;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        className={`cursor-grab active:cursor-grabbing transition-all duration-200 ${
          isEnrolled ? 'border-green-500 bg-green-50 dark:bg-green-950' : 
          isSelected ? 'border-blue-500 bg-blue-50 dark:bg-blue-950' :
          hasConflict ? 'border-destructive bg-destructive/5' : 
          'hover:border-primary hover:shadow-md'
        }`}
        draggable={!isEnrolled && !loading}
        onDragStart={handleDragStart}
        onDragEnd={onDragEnd}
      >
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-lg font-semibold text-foreground">
                {subject.code} - {subject.name}
              </CardTitle>
              <CardDescription className="flex items-center gap-2 mt-1">
                <UserCheck className="h-4 w-4" />
                {subject.professor}
              </CardDescription>
            </div>
            {getStatusBadge()}
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Información básica */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" />
              <span>{subject.credits} créditos</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <span>{subject.enrolled}/{subject.capacity} estudiantes</span>
            </div>
          </div>

          {/* Horarios */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-foreground">Horarios:</h4>
            {subject.schedule.map((schedule, index) => (
              <div key={index} className="flex items-center gap-2 text-sm bg-accent/30 p-2 rounded-md">
                <Clock className="h-4 w-4 text-primary" />
                <span className="font-medium">{schedule.day}</span>
                <span>{schedule.startTime} - {schedule.endTime}</span>
                <div className="flex items-center gap-1 ml-auto">
                  <MapPin className="h-3 w-3 text-muted-foreground" />
                  <span className="text-muted-foreground">{schedule.classroom}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Prerrequisitos */}
          {subject.prerequisites.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-foreground">Prerrequisitos:</h4>
              <div className="flex flex-wrap gap-1">
                {subject.prerequisites.map((prereq, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {prereq}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Botón de acción */}
          <div className="pt-2">
            {isEnrolled ? (
              <div className="flex items-center justify-center py-2">
                <span className="text-sm text-green-600 font-medium flex items-center gap-1">
                  <UserCheck className="h-4 w-4" />
                  Inscrito
                </span>
              </div>
            ) : isSelected ? (
              <Button 
                variant="outline" 
                className="w-full border-blue-500 text-blue-600 hover:bg-blue-500 hover:text-white"
                onClick={() => onUnenroll(subject.id)}
                disabled={loading}
              >
                Quitar Selección
              </Button>
            ) : (
              <Button 
                className="w-full"
                onClick={() => onEnroll(subject)}
                disabled={loading || hasConflict || isFullCapacity}
              >
                {loading ? 'Seleccionando...' : 'Seleccionar'}
              </Button>
            )}
          </div>

          {/* Hint de drag and drop */}
          {!isEnrolled && !isSelected && !hasConflict && !isFullCapacity && (
            <p className="text-xs text-muted-foreground text-center mt-2">
              💡 Arrastra esta materia al horario para seleccionarla
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default SubjectCard;