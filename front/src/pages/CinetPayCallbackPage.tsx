import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '@/contexts/AuthContext';

const CinetPayCallbackPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [status, setStatus] = useState<'loading' | 'success' | 'failed'>('loading');
  const [message, setMessage] = useState('Vérification du paiement en cours...');

  const transactionId = searchParams.get('transaction_id');
  const paymentStatus = searchParams.get('status');

  useEffect(() => {
    const verifyPayment = async () => {
      if (!transactionId) {
        setStatus('failed');
        setMessage('ID de transaction manquant');
        return;
      }

      try {
        // Vérifier le statut du paiement
        const response = await fetch(`/api/payments/cinetpay/status/${transactionId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          }
        });

        const data = await response.json();

        if (response.ok && data.status === 'completed') {
          setStatus('success');
          setMessage('Paiement confirmé avec succès ! Votre solde a été mis à jour.');
          toast.success('Paiement confirmé ! Votre portefeuille a été rechargé.');
        } else {
          setStatus('failed');
          setMessage(data.message || 'Échec de la vérification du paiement');
          toast.error('Échec de la vérification du paiement');
        }
      } catch (error) {
        console.error('Erreur lors de la vérification:', error);
        setStatus('failed');
        setMessage('Erreur lors de la vérification du paiement');
        toast.error('Erreur lors de la vérification du paiement');
      }
    };

    // Si le statut est ACCEPTED dans l'URL, vérifier immédiatement
    if (paymentStatus === 'ACCEPTED') {
      verifyPayment();
    } else if (paymentStatus === 'REFUSED') {
      setStatus('failed');
      setMessage('Paiement refusé');
      toast.error('Paiement refusé');
    } else {
      // Vérifier le statut après un délai
      setTimeout(verifyPayment, 3000);
    }
  }, [transactionId, paymentStatus]);

  const handleRetry = () => {
    setStatus('loading');
    setMessage('Vérification du paiement en cours...');
    // Recharger la page pour réessayer
    window.location.reload();
  };

  const handleGoToWallet = () => {
    navigate('/wallet');
  };

  const handleGoToDashboard = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-gray-800">
            Statut du Paiement
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Statut du paiement */}
          <div className="text-center">
            {status === 'loading' && (
              <div className="flex flex-col items-center space-y-4">
                <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
                <p className="text-gray-600">{message}</p>
              </div>
            )}
            
            {status === 'success' && (
              <div className="flex flex-col items-center space-y-4">
                <CheckCircle className="h-12 w-12 text-green-500" />
                <p className="text-green-600 font-medium">{message}</p>
              </div>
            )}
            
            {status === 'failed' && (
              <div className="flex flex-col items-center space-y-4">
                <XCircle className="h-12 w-12 text-red-500" />
                <p className="text-red-600 font-medium">{message}</p>
              </div>
            )}
          </div>

          {/* Informations de la transaction */}
          {transactionId && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">
                <span className="font-medium">ID Transaction:</span> {transactionId}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col space-y-3">
            {status === 'success' && (
              <>
                <Button 
                  onClick={handleGoToWallet}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  Voir mon portefeuille
                </Button>
                <Button 
                  onClick={handleGoToDashboard}
                  variant="outline"
                  className="w-full"
                >
                  Retour au tableau de bord
                </Button>
              </>
            )}
            
            {status === 'failed' && (
              <>
                <Button 
                  onClick={handleRetry}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  Réessayer
                </Button>
                <Button 
                  onClick={handleGoToWallet}
                  variant="outline"
                  className="w-full"
                >
                  Retour au portefeuille
                </Button>
              </>
            )}
            
            {status === 'loading' && (
              <Button 
                onClick={handleGoToDashboard}
                variant="outline"
                className="w-full"
              >
                Retour au tableau de bord
              </Button>
            )}
          </div>

          {/* Informations supplémentaires */}
          <div className="text-xs text-gray-500 text-center space-y-1">
            <p>Si vous avez des questions, contactez notre support.</p>
            <p>Transaction sécurisée par CinetPay</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CinetPayCallbackPage; 