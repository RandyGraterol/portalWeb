// components/AuthHandler.jsx
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

const AuthHandler = ({ onAuthSuccess, onAuthError, children }) => {
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const handleAuthentication = async () => {
      try {
        const token = searchParams.get('token');
        const userId = searchParams.get('user_id');
        const email = searchParams.get('email');
        
        if (token && userId) {
          localStorage.setItem('odoo_token', token);
          localStorage.setItem('odoo_user_id', userId);
          localStorage.setItem('odoo_email', email || '');
          
          const isAuthenticated = await verifyAuth(token, userId);
          if (isAuthenticated) {
            onAuthSuccess && onAuthSuccess({ token, userId, email });
          } else {
            onAuthError && onAuthError("Error de autenticación");
          }
        } else {
          const savedToken = localStorage.getItem('odoo_token');
          const savedUserId = localStorage.getItem('odoo_user_id');
          
          if (savedToken && savedUserId) {
            const isAuthenticated = await verifyAuth(savedToken, savedUserId);
            if (isAuthenticated) {
              onAuthSuccess && onAuthSuccess({ 
                token: savedToken, 
                userId: savedUserId, 
                email: localStorage.getItem('odoo_email') 
              });
            } else {
              localStorage.removeItem('odoo_token');
              localStorage.removeItem('odoo_user_id');
              localStorage.removeItem('odoo_email');
              onAuthError && onAuthError("Sesión expirada");
            }
          } else {
            onAuthError && onAuthError("No autenticado");
          }
        }
      } catch (error) {
        console.error('Error en autenticación:', error);
        onAuthError && onAuthError("Error de conexión");
      }
    };

    handleAuthentication();
  }, [searchParams, onAuthSuccess, onAuthError]);

  const verifyAuth = async (token, userId) => {
    try {
      const response = await fetch('http://localhost:8069/api/react-auth/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: token,
          user_id: userId
        })
      });
      
      const data = await response.json();
      return data.success;
    } catch (error) {
      console.error('Error verifying auth:', error);
      return false;
    }
  };

  return children;
};

export default AuthHandler;