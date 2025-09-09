import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { timeSlots, weekDays } from '@/data/testData';
import { ScheduleSlot } from '@/hooks/useEnrollment';
import { Clock, MapPin } from 'lucide-react';

interface ScheduleGridProps {
  scheduleSlots: ScheduleSlot[];
  onDrop: (day: string, time: string) => void;
  draggedSubject: any;
}

const ScheduleGrid = ({ scheduleSlots, onDrop, draggedSubject }: ScheduleGridProps) => {
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, day: string, time: string) => {
    e.preventDefault();
    onDrop(day, time);
  };

  const getSlotContent = (day: string, time: string) => {
    const slot = scheduleSlots.find(slot => 
      slot.day === day && 
      slot.startTime <= time && 
      slot.endTime > time
    );
    return slot;
  };

  const timeToMinutes = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const getSlotHeight = (slot: ScheduleSlot) => {
    const startMinutes = timeToMinutes(slot.startTime);
    const endMinutes = timeToMinutes(slot.endTime);
    const durationHours = (endMinutes - startMinutes) / 60;
    return `${durationHours * 4}rem`; // 4rem por hora
  };

  const getSlotPosition = (slot: ScheduleSlot, timeIndex: number) => {
    const slotStartMinutes = timeToMinutes(slot.startTime);
    const gridTimeMinutes = timeToMinutes(timeSlots[timeIndex]);
    const offsetHours = (slotStartMinutes - gridTimeMinutes) / 60;
    return `${offsetHours * 4}rem`;
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          Horario Semanal
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <div className="grid grid-cols-7 gap-1 min-w-[800px]">
            {/* Header con días de la semana */}
            <div className="p-2 text-center font-semibold text-sm bg-primary text-primary-foreground rounded-t-md">
              Hora
            </div>
            {weekDays.map(day => (
              <div key={day} className="p-2 text-center font-semibold text-sm bg-primary text-primary-foreground rounded-t-md">
                {day}
              </div>
            ))}

            {/* Grid de horarios */}
            {timeSlots.map((time, timeIndex) => (
              <div key={`time-${time}`} className="contents">
                {/* Columna de tiempo */}
                <div className="p-2 text-center text-sm font-medium bg-accent/50 border-r border-border">
                  {time}
                </div>
                
                {/* Celdas de cada día */}
                {weekDays.map(day => {
                  const slot = getSlotContent(day, time);
                  const isDropZone = draggedSubject && !slot;
                  
                  return (
                    <div
                      key={`${day}-${time}`}
                      className={`relative min-h-16 border border-border transition-colors duration-200 ${
                        isDropZone 
                          ? 'bg-primary/10 border-primary border-dashed' 
                          : 'bg-background hover:bg-accent/30'
                      }`}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, day, time)}
                    >
                      {slot && slot.startTime === time && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="absolute inset-1 z-10"
                          style={{ height: getSlotHeight(slot) }}
                        >
                          <div className="h-full bg-gradient-to-br from-primary to-primary-dark text-primary-foreground rounded-md p-2 shadow-sm flex flex-col justify-between">
                            <div>
                              <p className="font-semibold text-xs leading-tight">
                                {slot.subject?.code}
                              </p>
                              <p className="text-xs opacity-90 leading-tight">
                                {slot.subject?.name}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 text-xs opacity-75">
                              <MapPin className="h-3 w-3" />
                              <span>{slot.subject?.schedule.find(s => s.day === day)?.classroom}</span>
                            </div>
                            <div className="text-xs opacity-75">
                              {slot.startTime} - {slot.endTime}
                            </div>
                          </div>
                        </motion.div>
                      )}
                      
                      {isDropZone && (
                        <div className="absolute inset-0 flex items-center justify-center text-primary text-xs font-medium">
                          Soltar aquí
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {scheduleSlots.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No tienes materias inscritas</p>
            <p className="text-sm">Arrastra materias desde la lista para inscribirte</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ScheduleGrid;