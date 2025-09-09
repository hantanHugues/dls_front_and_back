import React, { useState, useEffect } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import api from '@/services/api';
import { toast } from 'sonner';
import { MailWarning, Loader2 } from 'lucide-react';

export const UnverifiedAccountDialog = () => {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    // Si l'utilisateur est connecté mais non vérifié, on configure un intervalle
    // pour afficher le popup de manière répétée.
    if (isAuthenticated && user && !user.isVerified) {
      const intervalId = setInterval(() => {
        setIsOpen(true);
      }, 5000); // Réaffiche le popup toutes les 5 secondes

      // Nettoyer l'intervalle lorsque le composant est démonté ou que le statut de l'utilisateur change
      return () => clearInterval(intervalId);
    } else {
      // S'assurer que le popup est fermé si l'utilisateur est vérifié ou déconnecté
      setIsOpen(false);
    }
  }, [isAuthenticated, user]);

  const handleResendEmail = async () => {
    setIsSending(true);
    try {
      const response = await api.post('/auth/resend-verification');
      toast.success(response.data.message || "E-mail de vérification renvoyé avec succès !");
      setIsOpen(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Une erreur est survenue lors du renvoi de l'e-mail.");
    } finally {
      setIsSending(false);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex justify-center mb-4">
            <MailWarning className="h-16 w-16 text-yellow-500" />
          </div>
          <AlertDialogTitle className="text-center text-2xl">Vérifiez votre compte</AlertDialogTitle>
          <AlertDialogDescription className="text-center">
            Votre compte n'est pas encore vérifié. Pour accéder à toutes les fonctionnalités de la plateforme, veuillez confirmer votre adresse e-mail.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex flex-col sm:flex-row justify-center gap-2">
          <AlertDialogCancel asChild>
             <Button variant="outline" onClick={() => setIsOpen(false)}>Plus tard</Button>
          </AlertDialogCancel>
          <Button onClick={handleResendEmail} disabled={isSending}>
            {isSending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Envoi en cours...
              </>
            ) : (
              "Renvoyer l'e-mail de vérification"
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}; 