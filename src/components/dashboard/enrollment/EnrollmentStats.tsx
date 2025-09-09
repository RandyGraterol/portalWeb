import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { BookOpen, Clock, Users, GraduationCap } from 'lucide-react';

interface EnrollmentStatsProps {
  totalCredits: number;
  availableCredits: number;
  enrolledSubjects: number;
  maxSubjects?: number;
}

const EnrollmentStats = ({ 
  totalCredits, 
  availableCredits, 
  enrolledSubjects, 
  maxSubjects = 6 
}: EnrollmentStatsProps) => {
  const maxCredits = 18;
  const creditProgress = (totalCredits / maxCredits) * 100;
  const subjectProgress = (enrolledSubjects / maxSubjects) * 100;

  const stats = [
    {
      title: "Créditos Inscritos",
      value: `${totalCredits}/${maxCredits}`,
      progress: creditProgress,
      icon: BookOpen,
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-950",
      description: `${availableCredits} créditos disponibles`
    },
    {
      title: "Materias Inscritas",
      value: `${enrolledSubjects}/${maxSubjects}`,
      progress: subjectProgress,
      icon: GraduationCap,
      color: "text-green-600",
      bgColor: "bg-green-50 dark:bg-green-950",
      description: `${maxSubjects - enrolledSubjects} materias disponibles`
    },
    {
      title: "Horas Semanales",
      value: `${totalCredits * 3}h`,
      progress: (totalCredits * 3 / 54) * 100,
      icon: Clock,
      color: "text-orange-600",
      bgColor: "bg-orange-50 dark:bg-orange-950",
      description: "Tiempo estimado de clases"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
        >
          <Card className="h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <div className="text-right">
                  <CardTitle className="text-2xl font-bold text-foreground">
                    {stat.value}
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <CardDescription className="text-sm font-medium">
                    {stat.title}
                  </CardDescription>
                  <span className="text-xs text-muted-foreground">
                    {Math.round(stat.progress)}%
                  </span>
                </div>
                <Progress 
                  value={stat.progress} 
                  className="h-2"
                />
                <CardDescription className="text-xs">
                  {stat.description}
                </CardDescription>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
};

export default EnrollmentStats;