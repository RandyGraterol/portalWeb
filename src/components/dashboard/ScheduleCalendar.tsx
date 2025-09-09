import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';

const ScheduleCalendar = () => {
  const timeSlots = [
    '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', 
    '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM'
  ];
  
  const weekDays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
  
  const schedule = {
    'Lunes': {
      '8:00 AM': { subject: 'Matemáticas', room: 'Aula 101', color: 'bg-blue-500/20 border-blue-500' },
      '10:00 AM': { subject: 'Física', room: 'Lab 201', color: 'bg-green-500/20 border-green-500' },
      '2:00 PM': { subject: 'Química', room: 'Lab 301', color: 'bg-purple-500/20 border-purple-500' }
    },
    'Martes': {
      '9:00 AM': { subject: 'Historia', room: 'Aula 102', color: 'bg-orange-500/20 border-orange-500' },
      '11:00 AM': { subject: 'Literatura', room: 'Aula 103', color: 'bg-pink-500/20 border-pink-500' },
      '3:00 PM': { subject: 'Inglés', room: 'Aula 104', color: 'bg-teal-500/20 border-teal-500' }
    },
    'Miércoles': {
      '8:00 AM': { subject: 'Matemáticas', room: 'Aula 101', color: 'bg-blue-500/20 border-blue-500' },
      '1:00 PM': { subject: 'Educación Física', room: 'Gimnasio', color: 'bg-red-500/20 border-red-500' }
    },
    'Jueves': {
      '9:00 AM': { subject: 'Historia', room: 'Aula 102', color: 'bg-orange-500/20 border-orange-500' },
      '11:00 AM': { subject: 'Literatura', room: 'Aula 103', color: 'bg-pink-500/20 border-pink-500' },
      '4:00 PM': { subject: 'Arte', room: 'Taller', color: 'bg-yellow-500/20 border-yellow-500' }
    },
    'Viernes': {
      '10:00 AM': { subject: 'Física', room: 'Lab 201', color: 'bg-green-500/20 border-green-500' },
      '2:00 PM': { subject: 'Química', room: 'Lab 301', color: 'bg-purple-500/20 border-purple-500' }
    }
  };

  return (
    <div className="bg-background rounded-lg border border-border overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="overflow-x-auto"
      >
        <div className="min-w-[800px]">
          {/* Header */}
          <div className="grid grid-cols-6 bg-muted/50">
            <div className="p-4 font-semibold text-center border-r border-border">
              <Clock className="h-5 w-5 mx-auto mb-1 text-primary" />
              Hora
            </div>
            {weekDays.map((day, index) => (
              <motion.div
                key={day}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.3 }}
                className="p-4 font-semibold text-center border-r border-border text-primary"
              >
                {day}
              </motion.div>
            ))}
          </div>

          {/* Time slots */}
          {timeSlots.map((time, timeIndex) => (
            <motion.div
              key={time}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: timeIndex * 0.05, duration: 0.3 }}
              className="grid grid-cols-6 border-b border-border hover:bg-muted/30 transition-colors"
            >
              <div className="p-3 text-sm font-medium text-center border-r border-border bg-muted/20">
                {time}
              </div>
              {weekDays.map((day, dayIndex) => {
                const classInfo = schedule[day]?.[time];
                return (
                  <motion.div
                    key={`${day}-${time}`}
                    whileHover={{ scale: classInfo ? 1.02 : 1 }}
                    transition={{ duration: 0.2 }}
                    className="p-2 border-r border-border min-h-[60px] relative"
                  >
                    {classInfo && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: (timeIndex + dayIndex) * 0.02, duration: 0.3 }}
                        className={`p-2 rounded-md border-l-4 h-full ${classInfo.color} hover:shadow-md transition-shadow`}
                      >
                        <div className="text-sm font-semibold text-foreground">
                          {classInfo.subject}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {classInfo.room}
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default ScheduleCalendar;