import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Info, DollarSign, ShoppingBag, Gift, Repeat } from 'lucide-react';
import { Transaction as ApiTransaction } from '@/services/wallet';
import { formatCurrency, convertCurrencySync } from '@/config/currency';

interface HistoryTabProps {
  transactions: ApiTransaction[];
  isLoading: boolean;
  hasMoreTransactions: boolean;
  loadMoreTransactions: () => void;
  selectedCurrency: string;
}

const HistoryTab: React.FC<HistoryTabProps> = ({ 
  transactions, 
  isLoading, 
  hasMoreTransactions, 
  loadMoreTransactions, 
  selectedCurrency 
}) => {

  const getTransactionIcon = (transaction: ApiTransaction) => {
    switch (transaction.type) {
      case "deposit": return <DollarSign className="h-4 w-4 text-green-500" />;
      case "purchase_zgeg": return <ShoppingBag className="h-4 w-4 text-red-500" />;
      case "reward_points": return <Gift className="h-4 w-4 text-yellow-500" />;
      case "exchange_points_ticket": return <Repeat className="h-4 w-4 text-purple-500" />;
      default: return <Info className="h-4 w-4 text-gray-500" />;
    }
  };

  const getTransactionColorClass = (transaction: ApiTransaction) => {
     switch (transaction.type) {
      case "deposit": return "text-green-600";
      case "reward_points": return "text-yellow-600";
      case "purchase_zgeg": return "text-red-600";
      case "exchange_points_ticket": return "text-red-600";
      default: return "text-gray-800";
    }
  }

   const getTransactionSign = (transaction: ApiTransaction) => {
    switch (transaction.type) {
      case "deposit":
      case "reward_points":
        return "+";
      case "purchase_zgeg":
      case "exchange_points_ticket":
        return "-";
      default:
        return "";
    }
  };

  const formatTransactionAmount = (transaction: ApiTransaction): string => {
    if (transaction.currency === 'zgeg') {
      const convertedAmount = convertCurrencySync(
        transaction.amount, 
        'XOF', 
        selectedCurrency
      );
      return `${getTransactionSign(transaction)}${formatCurrency(convertedAmount, selectedCurrency)}`;
    } else if (transaction.currency === 'points') {
        return `${getTransactionSign(transaction)}${transaction.amount} pts`;
    } else {
        return `${getTransactionSign(transaction)}${formatCurrency(transaction.amount, transaction.currency.toUpperCase())}`;
    }
  };

  return (
    <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-sm">
      <CardHeader>
        <CardTitle>Historique des transactions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {transactions.length > 0 ? (
            transactions.map((tx) => (
              <motion.div
                key={tx._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-gray-200 dark:bg-gray-600 rounded-full">
                    {getTransactionIcon(tx)}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 dark:text-gray-200">{tx.description}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(tx.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })} - {new Date(tx.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
                <div className={`font-bold text-lg ${getTransactionColorClass(tx)}`}>
                  {formatTransactionAmount(tx)}
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-8">
              <Info className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-lg font-medium text-gray-800">Aucune transaction</h3>
              <p className="mt-1 text-sm text-gray-500">Votre historique de transactions est vide.</p>
            </div>
          )}
        </div>
        {hasMoreTransactions && (
          <div className="mt-6 text-center">
            <Button onClick={loadMoreTransactions} disabled={isLoading} variant="outline">
              {isLoading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Chargement...</>
              ) : (
                'Charger plus'
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default HistoryTab;
