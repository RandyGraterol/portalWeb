// Datos de prueba para inscripción de estudiantes
// Preparado para integración con Odoo18 backend

export interface Subject {
  id: string;
  code: string;
  name: string;
  credits: number;
  professor: string;
  schedule: {
    day: string;
    startTime: string;
    endTime: string;
    classroom: string;
  }[];
  capacity: number;
  enrolled: number;
  prerequisites: string[];
  semester: number;
  department: string;
}

export interface EnrolledSubject extends Subject {
  enrollmentDate: string;
  status: 'enrolled' | 'pending' | 'waitlist';
}

export interface Student {
  id: string;
  name: string;
  studentId: string;
  semester: number;
  program: string;
  email: string;
}

// Datos de prueba del estudiante actual
export const currentStudent: Student = {
  id: "1",
  name: "Juan Pérez",
  studentId: "2024001",
  semester: 5,
  program: "Ingeniería de Sistemas",
  email: "juan.perez@universidad.edu"
};

// Datos de prueba de materias disponibles
export const availableSubjects: Subject[] = [
  {
    id: "1",
    code: "IS501",
    name: "Ingeniería de Software",
    credits: 4,
    professor: "Dr. María González",
    schedule: [
      { day: "Lunes", startTime: "08:00", endTime: "10:00", classroom: "Lab 201" },
      { day: "Miércoles", startTime: "08:00", endTime: "10:00", classroom: "Lab 201" }
    ],
    capacity: 30,
    enrolled: 25,
    prerequisites: ["IS301", "IS302"],
    semester: 5,
    department: "Ingeniería de Sistemas"
  },
  {
    id: "2",
    code: "IS502",
    name: "Base de Datos Avanzadas",
    credits: 3,
    professor: "Dr. Carlos Ruiz",
    schedule: [
      { day: "Martes", startTime: "10:00", endTime: "12:00", classroom: "Aula 305" },
      { day: "Jueves", startTime: "10:00", endTime: "12:00", classroom: "Aula 305" }
    ],
    capacity: 25,
    enrolled: 20,
    prerequisites: ["IS401"],
    semester: 5,
    department: "Ingeniería de Sistemas"
  },
  {
    id: "3",
    code: "IS503",
    name: "Desarrollo Web",
    credits: 3,
    professor: "Ing. Ana Torres",
    schedule: [
      { day: "Lunes", startTime: "14:00", endTime: "16:00", classroom: "Lab 102" },
      { day: "Viernes", startTime: "08:00", endTime: "10:00", classroom: "Lab 102" }
    ],
    capacity: 20,
    enrolled: 18,
    prerequisites: ["IS201"],
    semester: 5,
    department: "Ingeniería de Sistemas"
  },
  {
    id: "4",
    code: "MT501",
    name: "Matemáticas Discretas II",
    credits: 4,
    professor: "Dr. Roberto Mendez",
    schedule: [
      { day: "Martes", startTime: "08:00", endTime: "10:00", classroom: "Aula 201" },
      { day: "Jueves", startTime: "08:00", endTime: "10:00", classroom: "Aula 201" }
    ],
    capacity: 35,
    enrolled: 30,
    prerequisites: ["MT301"],
    semester: 5,
    department: "Matemáticas"
  },
  {
    id: "5",
    code: "IS504",
    name: "Arquitectura de Software",
    credits: 3,
    professor: "Dr. Luis Vargas",
    schedule: [
      { day: "Miércoles", startTime: "14:00", endTime: "17:00", classroom: "Lab 301" }
    ],
    capacity: 25,
    enrolled: 22,
    prerequisites: ["IS501"],
    semester: 5,
    department: "Ingeniería de Sistemas"
  },
  {
    id: "6",
    code: "IS505",
    name: "Seguridad Informática",
    credits: 3,
    professor: "Ing. Patricia Silva",
    schedule: [
      { day: "Viernes", startTime: "10:00", endTime: "13:00", classroom: "Lab 205" }
    ],
    capacity: 20,
    enrolled: 15,
    prerequisites: ["IS401"],
    semester: 5,
    department: "Ingeniería de Sistemas"
  }
];

// Datos de prueba de materias ya inscritas
export const enrolledSubjects: EnrolledSubject[] = [
  {
    ...availableSubjects[0],
    enrollmentDate: "2024-01-15",
    status: "enrolled"
  }
];

// Horarios disponibles para la vista de calendario
export const timeSlots = [
  "06:00", "07:00", "08:00", "09:00", "10:00", "11:00", 
  "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", 
  "18:00", "19:00", "20:00", "21:00"
];

export const weekDays = [
  "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"
];

// Función para simular llamada al backend de Odoo18
export const odooApiEndpoints = {
  subjects: "/api/v1/subjects",
  enrollment: "/api/v1/enrollment",
  student: "/api/v1/student",
  schedule: "/api/v1/schedule"
};

// Función simulada para obtener materias del backend
export const fetchSubjectsFromOdoo = async (): Promise<Subject[]> => {
  // Simula una llamada fetch que en producción sería:
  // const response = await fetch(`${ODOO_BASE_URL}${odooApiEndpoints.subjects}`);
  // return response.json();
  
  return new Promise((resolve) => {
    setTimeout(() => resolve(availableSubjects), 1000);
  });
};

// Función simulada para inscribir materia
export const enrollSubjectInOdoo = async (studentId: string, subjectId: string): Promise<boolean> => {
  // Simula una llamada fetch que en producción sería:
  // const response = await fetch(`${ODOO_BASE_URL}${odooApiEndpoints.enrollment}`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ student_id: studentId, subject_id: subjectId })
  // });
  // return response.ok;
  
  return new Promise((resolve) => {
    setTimeout(() => resolve(true), 500);
  });
};