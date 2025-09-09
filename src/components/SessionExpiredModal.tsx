// src/components/SessionExpiredModal.tsx
import { useUserProfile } from '@/context/UserContext';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { AlertCircle } from 'lucide-react';

const SessionExpiredModal = () => {
  const { sessionExpired, resetSessionExpired } = useUserProfile();

  const handleRedirectToLogin = () => {
    resetSessionExpired();
    window.location.href = '/auth';
  };

  const handleClose = () => {
    resetSessionExpired();
    window.location.href = '/auth';
  };

  return (
    <Dialog open={sessionExpired} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <AlertCircle className="h-6 w-6 text-destructive" />
            <DialogTitle>Sesión Expirada</DialogTitle>
          </div>
          <DialogDescription className="pt-2">
            Tu sesión ha expirado por inactividad. Por favor, inicia sesión nuevamente para continuar.
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={handleClose}>
            Cerrar
          </Button>
          <Button onClick={handleRedirectToLogin}>
            Ir a Login
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SessionExpiredModal;