// Datos de perfil de usuario preparados para integración con Odoo18
// Test data para el perfil que se muestra como CV

export interface UserProfile {
  id: string;
  personalInfo: {
    firstName: string;
    lastName: string;
    fullName: string;
    email: string;
    phone: string;
    birthDate: string;
    address: string;
    city: string;
    country: string;
    profileImage?: string;
  };
  academicInfo: {
    studentId: string;
    program: string;
    currentSemester: number;
    admissionDate: string;
    expectedGraduation: string;
    gpa: number;
    totalCredits: number;
    completedCredits: number;
    academicStatus: 'Activo' | 'Suspendido' | 'Graduado';
  };
  achievements: Array<{
    id: string;
    title: string;
    description: string;
    date: string;
    type: 'academic' | 'extracurricular' | 'recognition';
  }>;
  skills: Array<{
    id: string;
    name: string;
    level: 'Básico' | 'Intermedio' | 'Avanzado' | 'Experto';
    category: 'technical' | 'language' | 'soft';
  }>;
  experience: Array<{
    id: string;
    position: string;
    company: string;
    startDate: string;
    endDate?: string;
    description: string;
    isInternship: boolean;
  }>;
  projects: Array<{
    id: string;
    title: string;
    description: string;
    technologies: string[];
    startDate: string;
    endDate?: string;
    url?: string;
  }>;
  languages: Array<{
    id: string;
    language: string;
    level: 'Básico' | 'Intermedio' | 'Avanzado' | 'Nativo';
  }>;
}

// Datos de prueba del perfil de usuario
export const mockUserProfile: UserProfile = {
  id: "1",
  personalInfo: {
    firstName: "Juan Carlos",
    lastName: "Pérez González",
    fullName: "Juan Carlos Pérez González",
    email: "juan.perez@universidad.edu",
    phone: "+57 300 123 4567",
    birthDate: "1999-03-15",
    address: "Calle 123 #45-67, Apartamento 8B",
    city: "Bogotá",
    country: "Colombia",
    profileImage: "/placeholder.svg"
  },
  academicInfo: {
    studentId: "2020001234",
    program: "Ingeniería de Sistemas",
    currentSemester: 8,
    admissionDate: "2020-02-01",
    expectedGraduation: "2024-12-15",
    gpa: 4.2,
    totalCredits: 160,
    completedCredits: 128,
    academicStatus: "Activo"
  },
  achievements: [
    {
      id: "1",
      title: "Mejor Promedio del Semestre",
      description: "Reconocimiento por obtener el promedio más alto del semestre 2023-2",
      date: "2023-12-15",
      type: "academic"
    },
    {
      id: "2",
      title: "Ganador Hackathon Universitario",
      description: "Primer lugar en el hackathon de innovación tecnológica 2023",
      date: "2023-10-20",
      type: "extracurricular"
    },
    {
      id: "3",
      title: "Beca de Excelencia Académica",
      description: "Otorgada por mantener promedio superior a 4.0 durante 4 semestres consecutivos",
      date: "2023-02-01",
      type: "recognition"
    }
  ],
  skills: [
    { id: "1", name: "JavaScript", level: "Avanzado", category: "technical" },
    { id: "2", name: "React", level: "Avanzado", category: "technical" },
    { id: "3", name: "Python", level: "Intermedio", category: "technical" },
    { id: "4", name: "SQL", level: "Intermedio", category: "technical" },
    { id: "5", name: "Git", level: "Avanzado", category: "technical" },
    { id: "6", name: "Inglés", level: "Avanzado", category: "language" },
    { id: "7", name: "Trabajo en Equipo", level: "Experto", category: "soft" },
    { id: "8", name: "Liderazgo", level: "Intermedio", category: "soft" }
  ],
  experience: [
    {
      id: "1",
      position: "Desarrollador Frontend Junior",
      company: "TechStart Solutions",
      startDate: "2023-06-01",
      endDate: "2023-12-15",
      description: "Desarrollo de interfaces de usuario usando React y TypeScript. Colaboración en proyectos ágiles con equipos multidisciplinarios.",
      isInternship: true
    },
    {
      id: "2",
      position: "Asistente de Investigación",
      company: "Universidad - Laboratorio de IA",
      startDate: "2023-01-15",
      endDate: "2023-05-30",
      description: "Apoyo en investigación sobre algoritmos de machine learning aplicados a análisis de datos educativos.",
      isInternship: false
    }
  ],
  projects: [
    {
      id: "1",
      title: "Sistema de Gestión Académica",
      description: "Aplicación web completa para gestión de estudiantes, profesores y materias. Incluye autenticación, reportes y dashboard administrativo.",
      technologies: ["React", "Node.js", "PostgreSQL", "TypeScript"],
      startDate: "2023-08-01",
      endDate: "2023-11-30",
      url: "https://github.com/juanperez/academic-system"
    },
    {
      id: "2",
      title: "App Móvil de Finanzas Personales",
      description: "Aplicación móvil para seguimiento de gastos e ingresos personales con gráficos interactivos y categorización automática.",
      technologies: ["React Native", "Firebase", "Chart.js"],
      startDate: "2023-03-01",
      endDate: "2023-06-15"
    }
  ],
  languages: [
    { id: "1", language: "Español", level: "Nativo" },
    { id: "2", language: "Inglés", level: "Avanzado" },
    { id: "3", language: "Francés", level: "Básico" }
  ]
};

// Función simulada para obtener perfil del backend Odoo18
export const fetchUserProfileFromOdoo = async (userId: string): Promise<UserProfile> => {
  // En producción sería:
  // const response = await fetch(`${ODOO_BASE_URL}/api/v1/user/profile/${userId}`);
  // return response.json();
  
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockUserProfile), 1000);
  });
};

// Función simulada para actualizar perfil
export const updateUserProfileInOdoo = async (userId: string, profileData: Partial<UserProfile>): Promise<boolean> => {
  // En producción sería:
  // const response = await fetch(`${ODOO_BASE_URL}/api/v1/user/profile/${userId}`, {
  //   method: 'PUT',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(profileData)
  // });
  // return response.ok;
  
  return new Promise((resolve) => {
    setTimeout(() => resolve(true), 500);
  });
};