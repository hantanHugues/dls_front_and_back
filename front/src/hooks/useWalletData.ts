import { useState, useEffect, useCallback } from 'react';
import { userService } from '@/services/user';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { User as AuthUser } from '@/services/auth';

export interface WalletData {
  zgeg: number;
  points: number;
  tickets: number;
}

export const useWalletData = () => {
  const { user, updateUserInfo } = useAuth();
  const { toast } = useToast();
  const [walletData, setWalletData] = useState<WalletData>({ zgeg: 0, points: 0, tickets: 0 });
  const [isLoading, setIsLoading] = useState(true);

  const syncUserProfile = useCallback(async () => {
    if (!user?._id) return;

    try {
      const profile = await userService.getUserProfile() as AuthUser;
      const newWalletData = {
        zgeg: profile.solde ?? 0,
        points: profile.pointsDeFidelite ?? 0,
        tickets: profile.ticketsDeTournois ?? 0,
      };
      setWalletData(newWalletData);

      if (updateUserInfo) {
        updateUserInfo(profile);
      }
      return newWalletData;
    } catch (error) {
      console.error('Erreur lors de la synchronisation du profil utilisateur:', error);
      toast({
        title: "Erreur de synchronisation",
        description: "Impossible de mettre à jour les informations du portefeuille",
        variant: "destructive",
      });
      return null;
    }
  }, [user?._id, toast, updateUserInfo]);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await syncUserProfile();
      setIsLoading(false);
    };
    loadData();
  }, [syncUserProfile]);

  return { walletData, isLoading, syncUserProfile, setWalletData };
};
