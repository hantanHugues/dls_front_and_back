import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CircleCheck, XCircle, Loader } from 'lucide-react';
import api from '@/services/api'; // Votre instance axios
import { useAuth } from '@/contexts/AuthContext';

const EmailVerificationPage = () => {
  const { token } = useParams<{ token: string }>();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const { setAuthData } = useAuth();

  useEffect(() => {
    const verifyEmail = async () => {
      if (!token) {
        setStatus('error');
        setMessage('Aucun token de vérification fourni.');
        return;
      }

      try {
        const response = await api.get(`/auth/verify-email/${token}`);
        setStatus('success');
        setMessage(response.data.message);
        
        // Connecter automatiquement l'utilisateur après la vérification
        if (response.data.token && response.data.user) {
          setAuthData(response.data.user, response.data.token);
        }

      } catch (error: any) {
        setStatus('error');
        setMessage(error.response?.data?.message || 'Une erreur est survenue lors de la vérification.');
      }
    };

    verifyEmail();
  }, [token, setAuthData]);

  const renderContent = () => {
    switch (status) {
      case 'loading':
        return (
          <div className="flex flex-col items-center gap-4">
            <Loader className="h-12 w-12 animate-spin text-primary" />
            <p className="text-lg">Vérification en cours...</p>
          </div>
        );
      case 'success':
        return (
          <div className="flex flex-col items-center gap-4 text-center">
            <CircleCheck className="h-16 w-16 text-green-500" />
            <p className="text-xl font-semibold">Vérification réussie !</p>
            <p>{message}</p>
            <Button asChild>
              <Link to="/dashboard">Aller au tableau de bord</Link>
            </Button>
          </div>
        );
      case 'error':
        return (
          <div className="flex flex-col items-center gap-4 text-center">
            <XCircle className="h-16 w-16 text-red-500" />
            <p className="text-xl font-semibold">Échec de la vérification</p>
            <p>{message}</p>
            <Button asChild>
              <Link to="/login">Retour à la page de connexion</Link>
            </Button>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader>
          <CardTitle className="text-center text-2xl">Vérification du compte</CardTitle>
        </CardHeader>
        <CardContent>
          {renderContent()}
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailVerificationPage; 