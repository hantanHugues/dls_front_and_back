import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

interface RechargeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  cinetpayAmount: string;
  setCinetpayAmount: (value: string) => void;
  cinetpayCountry: string;
  setCinetpayCountry: (value: string) => void;
  handleCinetpayPayment: () => void;
  isCinetpayLoading: boolean;
}

const RechargeDialog: React.FC<RechargeDialogProps> = ({ 
  isOpen, 
  onClose, 
  cinetpayAmount, 
  setCinetpayAmount, 
  cinetpayCountry, 
  setCinetpayCountry, 
  handleCinetpayPayment, 
  isCinetpayLoading 
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-white dark:bg-gray-900">
        <DialogHeader>
          <DialogTitle>Recharger votre solde</DialogTitle>
          <DialogDescription>
            Entrez le montant que vous souhaitez ajouter à votre portefeuille. Le paiement est sécurisé via CinetPay.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="cinetpay-amount">Montant (XOF)</Label>
            <Input
              id="cinetpay-amount"
              type="number"
              value={cinetpayAmount}
              onChange={(e) => setCinetpayAmount(e.target.value)}
              placeholder="Entrez le montant"
              min="100"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cinetpay-country">Pays</Label>
            <Select value={cinetpayCountry} onValueChange={setCinetpayCountry}>
              <SelectTrigger id="cinetpay-country">
                <SelectValue placeholder="Sélectionnez votre pays" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CI">Côte d'Ivoire</SelectItem>
                <SelectItem value="CM">Cameroun</SelectItem>
                <SelectItem value="SN">Sénégal</SelectItem>
                <SelectItem value="ML">Mali</SelectItem>
                <SelectItem value="TG">Togo</SelectItem>
                <SelectItem value="BJ">Bénin</SelectItem>
                <SelectItem value="BF">Burkina Faso</SelectItem>
                <SelectItem value="GN">Guinée</SelectItem>
                <SelectItem value="CD">RD Congo</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={handleCinetpayPayment} disabled={isCinetpayLoading || parseFloat(cinetpayAmount) < 100}>
            {isCinetpayLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Procéder au paiement
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RechargeDialog;
