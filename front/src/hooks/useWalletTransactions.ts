import { useState, useEffect, useCallback } from 'react';
import { walletService, Transaction as ApiTransaction } from '@/services/wallet';
import { useToast } from '@/components/ui/use-toast';

export const useWalletTransactions = () => {
  const { toast } = useToast();
  const [transactions, setTransactions] = useState<ApiTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const loadTransactions = useCallback(async (page: number) => {
    setIsLoading(true);
    try {
      const response = await walletService.getTransactions(page, 20);
      const newTransactions = response.transactions;
      
      setTransactions(prev => {
        if (page === 1) return newTransactions;
        const existingIds = new Set(prev.map(t => t._id));
        const uniqueNew = newTransactions.filter(t => !existingIds.has(t._id));
        return [...prev, ...uniqueNew];
      });

      setHasMore(page < response.pagination.pages);
    } catch (error) {
      console.error('Erreur lors du chargement des transactions:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger l'historique des transactions",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadTransactions(1);
  }, [loadTransactions]);

  const fetchMore = () => {
    if (hasMore && !isLoading) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      loadTransactions(nextPage);
    }
  };

  const refresh = () => {
    setCurrentPage(1);
    loadTransactions(1);
  };

  return { transactions, isLoading, hasMore, fetchMore, refresh };
};
