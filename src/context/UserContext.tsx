// src/context/UserContext.tsx
import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
    ReactNode,
} from "react";

// ---- Tipo del perfil ----
export interface UserProfile {
    id: number
    cedula: string
    tipo_cedula: string
    carrera: string
    sede: string
    carrera_sede: string
    periodo_ingreso: string
    estado_academico: string
    usuario_id: number
    primer_nombre: string
    segundo_nombre: string
    primer_apellido: string
    segundo_apellido: string
    sexo: string
    fecha_nacimiento: string
    telefono_m: string
    telefono_l: string
    email: string
    foto_url: string // ahora URL en vez de base64
    tipo_usuario: string
    etnia: string
    discapacidad: string
}


// ---- Tipos para notificaciones ----
export interface Notification {
    id: number;
    subject: string;
    body: string;
    date: string;
    is_read: boolean;
    notification_type: string;
    model: string;
    res_id: number;
    author_name: string;
    author_avatar?: string;
}

export interface NotificationSummary {
    unread_count: number;
    total_count: number;
    recent_notifications: Notification[];
}

interface UserContextType {
    profile: UserProfile | null;
    loading: boolean;
    error: string | null;
    isAuthenticated: boolean;
    sessionExpired: boolean;
    // Notificaciones
    notifications: Notification[];
    notificationsLoading: boolean;
    notificationsError: string | null;
    unreadCount: number;
    login: (email: string, password: string) => Promise<boolean>;
    logout: () => Promise<void>;
    refresh: () => Promise<void>;
    resetSessionExpired: () => void;
    setProfile: (p: UserProfile | null) => void;
    // Métodos para notificaciones
    fetchNotifications: (limit?: number, offset?: number) => Promise<void>;
    registerNotification: (subject: string, body: string, notification_type: string) => Promise<boolean>;
    markNotificationAsRead: (notificationId: number) => Promise<boolean>;
    markAllNotificationsAsRead: () => Promise<boolean>;
    refreshNotifications: () => Promise<void>;
}

const ODOO_CONFIG = {
    baseUrl: import.meta.env.VITE_ODOO_BASE_DEV ? "/odoo" : "http://localhost:8069",
    database: import.meta.env.VITE_ODOO_DATABASE || "unerg2",
};

const UserContext = createContext<UserContextType | undefined>(undefined);

// Interceptor global para fetch
const setupFetchInterceptor = (onSessionExpired: () => void) => {
    const originalFetch = window.fetch;
    window.fetch = async function (...args) {
        const response = await originalFetch.apply(this, args);
        if (
            response.status === 302 ||
            response.status === 401 ||
            (response.url && response.url.includes("/web/login"))
        ) {
            onSessionExpired();
        }
        return response;
    };
    return () => {
        window.fetch = originalFetch;
    };
};

// Verificador periódico de sesión
const startSessionChecker = (checkInterval: number, onSessionExpired: () => void) => {
    let checkIntervalId: number;
    const checkSession = async () => {
        try {
            const userId = localStorage.getItem("user_id");
            if (!userId) return;
            
            const response = await fetch(
                `${ODOO_CONFIG.baseUrl}/web/session/get_session_info`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        jsonrpc: "2.0",
                        method: "call",
                        params: {},
                    }),
                }
            );
            if (response.status === 401 || response.redirected) {
                onSessionExpired();
            }
        } catch (error) {
            console.error("Error checking session:", error);
        }
    };
    
    const start = () => {
        checkIntervalId = window.setInterval(checkSession, checkInterval);
    };
    const stop = () => {
        if (checkIntervalId) window.clearInterval(checkIntervalId);
    };
    return { start, stop };
};

export const UserProvider = ({ children }: { children: ReactNode }) => {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const [sessionExpired, setSessionExpired] = useState<boolean>(false);
    
    // Estados de notificaciones
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [notificationsLoading, setNotificationsLoading] = useState<boolean>(false);
    const [notificationsError, setNotificationsError] = useState<string | null>(null);
    const [unreadCount, setUnreadCount] = useState<number>(0);
    
    const isSessionExpiredResponse = (response: Response): boolean => {
        return (
            response.status === 302 ||
            response.status === 401 ||
            (response.url && response.url.includes("/web/login"))
        );
    };
    const fetchNotifications = useCallback(
        async (limit: number = 20, offset: number = 0) => {
            if (!isAuthenticated){
                console.warn("Intento de fetchNotifications sin estar autenticado");
                return;
            }
            
            try {
                setNotificationsLoading(true);
                setNotificationsError(null);
                
                // ✅ Asegúrate de obtener el user_id correctamente
                const userIdStr = localStorage.getItem("user_id");
                if (!userIdStr) {
                    console.error("[UserContext] No se encontró user_id en localStorage");
                    setNotificationsError("No se encontró user_id en localStorage");
                    return;
                }
                
                const user_id = parseInt(userIdStr, 10);
                console.log(user_id,'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD');
                console.log("[UserContext] fetchNotifications - Enviando user_id:", user_id);
                
                // ✅ Asegúrate de que el body incluya user_id como número
                const requestBody = {
                    user_id: user_id,  // ✅ Esto debe ser un número, no string
                    limit: limit,
                    offset: offset
                };
                
                console.log("[UserContext] Request body:", requestBody);
                
                const response = await fetch(
                    `${ODOO_CONFIG.baseUrl}/sgu_api/notifications/get`,
                    {
                        method: "POST",
                        credentials: "include",
                        headers: { 
                            "Content-Type": "application/json",
                            "Accept": "application/json"
                        },
                        body: JSON.stringify(requestBody),
                    }
                );
                
                console.log("[UserContext] fetchNotifications - Status HTTP:", response.status);
                
                if (isSessionExpiredResponse(response)) {
                    console.warn("[UserContext] Sesión expirada detectada durante fetchNotifications");
                    setSessionExpired(true);
                    return;
                }
                
                const data = await response.json();
                console.log("[UserContext] fetchNotifications - Respuesta del backend:", data);
                
                if (data.success) {
                    setNotifications(data.data || []);
                    setUnreadCount(data.unread_count || 0);
                    console.log("[UserContext] Notificaciones actualizadas correctamente");
                } else {
                    console.error("[UserContext] Error al cargar notificaciones:", data.error);
                    throw new Error(data.error || "Error al cargar notificaciones");
                }
            } catch (error) {
                console.error("[UserContext] Excepción en fetchNotifications:", error);
                setNotificationsError(error instanceof Error ? error.message : "Error desconocido");
            } finally {
                setNotificationsLoading(false);
            }
        },
        [isAuthenticated]
    );
    
    // Registrar notificación manualmente
    const registerNotification = useCallback(
        async (subject: string, body: string, notification_type: string): Promise<boolean> => {
            try {
                const user_id = localStorage.getItem("user_id");
                if (!user_id) return false;
                
                const response = await fetch(
                    `${ODOO_CONFIG.baseUrl}/sgu_api/notifications/register`,
                    {
                        method: "POST",
                        credentials: "include",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            user_id: parseInt(user_id, 10),
                            subject,
                            body,
                            notification_type,
                        }),
                    }
                );
                
                const data = await response.json();
                if (data.success) {
                    await fetchNotifications();
                    return true;
                }
                return false;
            } catch (error) {
                console.error("Error registering notification:", error);
                return false;
            }
        },
        [fetchNotifications]
    );
    
    // Marcar como leída
    const markNotificationAsRead = useCallback(async (notificationId: number): Promise<boolean> => {
        try {
            const response = await fetch(
                `${ODOO_CONFIG.baseUrl}/sgu_api/notifications/mark_read`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ notification_id: notificationId }),
                }
            );
            
            const data = await response.json();
            if (data.success) {
                setNotifications((prev) =>
                    prev.map((notif) =>
                        notif.id === notificationId ? { ...notif, is_read: true } : notif
            )
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
        return true;
    }
    return false;
} catch (error) {
    console.error("Error marking notification as read:", error);
    return false;
}
}, []);

// Marcar todas como leídas
const markAllNotificationsAsRead = useCallback(async (): Promise<boolean> => {
    if (!isAuthenticated) return false;
    try {
        const user_id = localStorage.getItem("user_id");
        if (!user_id) throw new Error("No se encontró user_id");
        
        const response = await fetch(
            `${ODOO_CONFIG.baseUrl}/sgu_api/notifications/mark_all_read`,
            {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ user_id: parseInt(user_id, 10) }),
            }
        );
        
        if (isSessionExpiredResponse(response)) {
            setSessionExpired(true);
            return false;
        }
        
        const data = await response.json();
        if (data.success) {
            setNotifications((prev) => prev.map((notif) => ({ ...notif, is_read: true })));
            setUnreadCount(0);
            return true;
        } else {
            throw new Error(data.error || "Error al marcar todas como leídas");
        }
    } catch (error) {
        console.error("Error marking all notifications as read:", error);
        setNotificationsError(error instanceof Error ? error.message : "Error desconocido");
        return false;
    }
}, [isAuthenticated]);

// Refrescar notificaciones
const refreshNotifications = useCallback(async () => {
    if (isAuthenticated) await fetchNotifications();
}, [isAuthenticated, fetchNotifications]);

// Login
const login = async (email: string, password: string): Promise<boolean> => {
    try {
        const response = await fetch(`${ODOO_CONFIG.baseUrl}/web/session/authenticate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
                jsonrpc: "2.0",
                method: "call",
                params: {
                    db: ODOO_CONFIG.database,
                    login: email,
                    password: password,
                },
            }),
        });
        
        const data = await response.json();
        if (data.result && data.result.uid) {
            localStorage.setItem("user_id", data.result.uid.toString());
            localStorage.setItem("user_name", data.result.name || "");
            localStorage.setItem("username", data.result.username || "");
            await refresh();
            return true;
        } else {
            setError(data.error?.message || "Error de autenticación");
            return false;
        }
    } catch (error) {
        setError("Error de conexión");
        return false;
    }
};

// Logout
const logout = async (): Promise<void> => {
    try {
        await fetch(`${ODOO_CONFIG.baseUrl}/web/session/logout`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
        }).catch(() => {});
    } finally {
        localStorage.clear();
        sessionStorage.clear();
        document.cookie.split(";").forEach((cookie) => {
            const eqPos = cookie.indexOf("=");
            const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
            document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
        });
        setProfile(null);
        setIsAuthenticated(false);
        setSessionExpired(false);
        setNotifications([]);
        setUnreadCount(0);
        setNotificationsError(null);
    }
};

// Refresh perfil y notificaciones
const refresh = useCallback(async () => {
    try {
        setLoading(true);
        setError(null);
        setSessionExpired(false);
        
        const userIdStr = localStorage.getItem("user_id");
        if (!userIdStr) {
            setIsAuthenticated(false);
            setLoading(false);
            return;
        }
        
        const response = await fetch(`${ODOO_CONFIG.baseUrl}/sgu_api/user_profile`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            credentials: "include",
            body: JSON.stringify({ user_id: parseInt(userIdStr, 10) }),
        });
        
        if (isSessionExpiredResponse(response)) {
            setSessionExpired(true);
            setIsAuthenticated(false);
            setProfile(null);
            localStorage.clear();
            return;
        }
        
        const data = await response.json();
        if (!response.ok || !data.success) {
            throw new Error(data.error || "Error al cargar perfil");
        }
        
        setProfile(data.data as UserProfile);
        setIsAuthenticated(true);
        await fetchNotifications();
    } catch (e) {
        if (e instanceof Error && (e.message.includes("session") || e.message.includes("auth"))) {
            setSessionExpired(true);
        } else if (e instanceof TypeError) {
            setSessionExpired(true);
        }
        setProfile(null);
        setIsAuthenticated(false);
        setError(e instanceof Error ? e.message : "Error desconocido");
    } finally {
        setLoading(false);
    }
}, [fetchNotifications]);

const resetSessionExpired = () => setSessionExpired(false);

// Efectos
useEffect(() => {
    const handleSessionExpired = () => {
        setSessionExpired(true);
        setIsAuthenticated(false);
        setProfile(null);
        setNotifications([]);
        setUnreadCount(0);
        localStorage.clear();
    };
    const cleanupInterceptor = setupFetchInterceptor(handleSessionExpired);
    const sessionChecker = startSessionChecker(300000, handleSessionExpired);
    sessionChecker.start();
    refresh();
    return () => {
        cleanupInterceptor();
        sessionChecker.stop();
    };
}, [refresh]);

useEffect(() => {
    if (!isAuthenticated) return;
    const notificationRefreshInterval = setInterval(() => {
        refreshNotifications();
    }, 120000);
    return () => clearInterval(notificationRefreshInterval);
}, [isAuthenticated, refreshNotifications]);

useEffect(() => {
    const userId = localStorage.getItem("user_id");
    if (userId) {
        refresh();
    } else {
        setLoading(false);
    }
}, [refresh]);

return (
    <UserContext.Provider
    value={{
        profile,
        loading,
        error,
        isAuthenticated,
        sessionExpired,
        notifications,
        notificationsLoading,
        notificationsError,
        unreadCount,
        login,
        logout,
        refresh,
        resetSessionExpired,
        setProfile,
        fetchNotifications,
        registerNotification,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        refreshNotifications,
    }}
    >
    {children}
    </UserContext.Provider>
);
};

export const useUserProfile = (): UserContextType => {
    const context = useContext(UserContext);
    if (!context) throw new Error("useUserProfile debe usarse dentro de un UserProvider");
    return context;
};
