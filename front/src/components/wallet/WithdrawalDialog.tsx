import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- TYPES --- //

export type WithdrawalProvider = 'wave' | 'orange_money' | 'moneroo';

interface CountryOption {
  name: string;
  prefix: string;
  code: string;
}

interface WithdrawalDialogProps {
  isOpen: boolean;
  onClose: () => void;
  withdrawalStep: number;
  setWithdrawalStep: (step: number) => void;
  selectedWithdrawProvider: WithdrawalProvider | null;
  setSelectedWithdrawProvider: (provider: WithdrawalProvider | null) => void;
  withdrawalAmount: string;
  setWithdrawalAmount: (amount: string) => void;
  withdrawalPhone: string;
  setWithdrawalPhone: (phone: string) => void;
  withdrawalCountryPrefix: string;
  setWithdrawalCountryPrefix: (prefix: string) => void;
  countryOptions: CountryOption[];
  isWithdrawLoading: boolean;
  handleWithdrawal: () => void;
  walletBalance: number;
}

const ProviderButton: React.FC<{ provider: WithdrawalProvider, name: string, logo: string, onClick: (provider: WithdrawalProvider) => void }> = ({ provider, name, logo, onClick }) => (
  <Button variant="outline" className="w-full h-20 flex justify-start items-center gap-4 p-4" onClick={() => onClick(provider)}>
    <img src={logo} alt={name} className="h-10 w-10 object-contain" />
    <span className="font-semibold text-lg">{name}</span>
  </Button>
);

const WithdrawalDialog: React.FC<WithdrawalDialogProps> = ({ 
  isOpen, 
  onClose, 
  withdrawalStep, 
  setWithdrawalStep, 
  selectedWithdrawProvider, 
  setSelectedWithdrawProvider,
  withdrawalAmount,
  setWithdrawalAmount,
  withdrawalPhone,
  setWithdrawalPhone,
  withdrawalCountryPrefix,
  setWithdrawalCountryPrefix,
  countryOptions,
  isWithdrawLoading,
  handleWithdrawal,
  walletBalance
}) => {

  const resetWithdrawal = () => {
    setWithdrawalStep(1);
    setSelectedWithdrawProvider(null);
    setWithdrawalAmount('');
    setWithdrawalPhone('');
  };

  const handleClose = () => {
    resetWithdrawal();
    onClose();
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-white dark:bg-gray-900">
        <DialogHeader>
          <DialogTitle>Effectuer un retrait</DialogTitle>
          <DialogDescription>
            Transférez vos gains vers votre compte mobile money.
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          <motion.div
            key={withdrawalStep}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.2 }}
          >
            {withdrawalStep === 1 && (
              <div className="space-y-4 py-4">
                <p className="font-semibold">Choisissez un fournisseur :</p>
                <ProviderButton provider="wave" name="Wave" logo="/assets/wave_logo.svg" onClick={(p) => { setSelectedWithdrawProvider(p); setWithdrawalStep(2); }} />
                <ProviderButton provider="orange_money" name="Orange Money" logo="/assets/om_logo.svg" onClick={(p) => { setSelectedWithdrawProvider(p); setWithdrawalStep(2); }} />
              </div>
            )}

            {withdrawalStep === 2 && selectedWithdrawProvider && (
              <div className="space-y-4 py-4">
                <div className="flex items-center gap-2 mb-4">
                  <Button variant="ghost" size="sm" onClick={() => setWithdrawalStep(1)}><ArrowLeft className="h-4 w-4 mr-2" /> Retour</Button>
                  <h3 className="font-semibold">Retrait via {selectedWithdrawProvider.replace('_', ' ')}</h3>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="withdraw-amount">Montant (XOF)</Label>
                  <Input id="withdraw-amount" type="number" placeholder={`Solde: ${walletBalance} XOF`} value={withdrawalAmount} onChange={(e) => setWithdrawalAmount(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="withdraw-phone">Numéro de téléphone</Label>
                  <div className="flex gap-2">
                    <Select value={withdrawalCountryPrefix} onValueChange={setWithdrawalCountryPrefix}>
                      <SelectTrigger className="w-[100px]"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {countryOptions.map((c) => (
                          <SelectItem key={c.prefix} value={c.prefix}>+{c.prefix}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input id="withdraw-phone" type="tel" placeholder="Numéro sans indicatif" value={withdrawalPhone} onChange={(e) => setWithdrawalPhone(e.target.value)} />
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>Annuler</Button>
          {withdrawalStep === 2 && (
            <Button onClick={handleWithdrawal} disabled={isWithdrawLoading || !withdrawalAmount || !withdrawalPhone}>
              {isWithdrawLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirmer le retrait
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default WithdrawalDialog;
