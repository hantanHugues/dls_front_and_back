import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, Plus, ArrowUpRight } from 'lucide-react';

interface OverviewTabProps {
  onRecharge: () => void;
  onWithdraw: () => void;
  onSimulateTournament: () => void;
}

const OverviewTab: React.FC<OverviewTabProps> = ({ onRecharge, onWithdraw, onSimulateTournament }) => {
  return (
    <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-sm">
      <CardContent className="p-6 space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Actions Rapides</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Button onClick={onRecharge} className="w-full justify-start p-4 h-auto text-left bg-green-50 hover:bg-green-100 text-green-800 border border-green-200">
              <div className="flex items-center">
                <Plus className="h-6 w-6 mr-3" />
                <div>
                  <p className="font-semibold">Recharger le solde</p>
                  <p className="text-xs font-normal">Ajoutez des fonds à votre portefeuille.</p>
                </div>
              </div>
            </Button>
            <Button onClick={onWithdraw} className="w-full justify-start p-4 h-auto text-left bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200">
              <div className="flex items-center">
                <ArrowUpRight className="h-6 w-6 mr-3" />
                <div>
                  <p className="font-semibold">Effectuer un retrait</p>
                  <p className="text-xs font-normal">Transférez vos gains vers votre compte.</p>
                </div>
              </div>
            </Button>
          </div>
        </div>
        
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Gagner des Points</h3>
          <div className="p-4 rounded-lg bg-yellow-50 border border-yellow-200 flex items-center justify-between">
            <div>
              <p className="font-semibold text-yellow-800">Participez à un tournoi !</p>
              <p className="text-sm text-yellow-700">Gagnez des points de fidélité pour chaque participation.</p>
            </div>
            <Button onClick={onSimulateTournament} variant="outline" className="border-yellow-500 text-yellow-600 hover:bg-yellow-100">
              <Sparkles className="h-4 w-4 mr-2" />
              Simuler
            </Button>
          </div>
        </div>

      </CardContent>
    </Card>
  );
};

export default OverviewTab;
