// hooks/usePensum.ts
import { useEffect, useState } from "react";

export interface Carrera {
  id: number;
  name: string;
  codigo: string;
  descripcion?: string;
  active?: boolean;
}

export interface Area {
  id: number;
  name: string;
  codigo: string;
  descripcion?: string;
  telefono?: string;
  active: boolean;
  logo?: boolean; // ⚡ ahora es booleano según el backend
  carreras?: Carrera[]; // opcional, puede venir vacío
}

export interface Asignatura {
  id: number;
  division: number;
  codigo: string;
  asignatura: string;
  uc: number;
  ht: number;
  hp: number;
  tot: number;
  trayectos?: string | null;
  prel_asigs: string;
  prel_asigs_list: string[];
  prel_uc: number;
  prel_gaceta: string;
  area_conocimiento_id?: number | null;
  area_conocimiento?: string | null;
}

export interface Pensum {
  id: number;
  name: string;
  codigo_principal: string;
  estado_version: string;
  version_number: number;
  period_count: number;
  nivel_academico?: { id: number; nivel: string } | null;
  modalidad?: { id: number; modalidad: string } | null;
  is_trimestre_mode: boolean;
  tiene_introductorio: boolean;
  asignaturas: Asignatura[];
}

export function usePensum() {
  const ODOO_CONFIG = {
    baseUrl: "/odoo",
    database: import.meta.env.VITE_ODOO_DATABASE || "unerg4",
  };

  const [data, setData] = useState<{ carrera: Carrera; area: Area; pensum: Pensum } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPensum = async () => {
      try {
        const url = `${ODOO_CONFIG.baseUrl}/api/estudiante/pensum`;
        console.log("🔎 Fetching pensum desde:", url);

        const res = await fetch(url, {
          method: "GET",
          credentials: "include",
          headers: { Accept: "application/json" },
        });

        const json = await res.json();

        if (!res.ok || !json.success) {
          throw new Error(json.error || `Error ${res.status}`);
        }

        // ⚡ Normalizamos el área para que siempre tenga carreras aunque venga vacío
        const area: Area = {
          ...json.carrera.area,
          carreras: json.carrera.area?.carreras || [],
        };

        setData({
          carrera: json.carrera,
          area,
          pensum: json.pensum,
        });
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPensum();
  }, []);

  return { data, loading, error };
}
