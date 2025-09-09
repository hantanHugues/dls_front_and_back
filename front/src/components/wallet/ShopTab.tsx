import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Loader2, ShoppingBag, Repeat, Plus, Minus, Trash2, X } from 'lucide-react';
import { formatCurrency, convertCurrencySync } from '@/config/currency';

// --- TYPES --- //
export interface ShopItem {
  id: string;
  name: string;
  description: string;
  priceZgeg: number;
  pointsForExchange?: number;
  ticketYield: number;
  imagePlaceholderIcon: React.ElementType;
  category: "ticket";
}

interface ShopTabProps {
  shopItems: ShopItem[];
  walletData: { zgeg: number; points: number; tickets: number };
  cartItems: { id: string; quantity: number }[];
  showCart: boolean;
  isCheckoutLoading: boolean;
  selectedCurrency: string;
  addToCart: (itemId: string) => void;
  removeFromCart: (itemId: string) => void;
  checkoutCart: () => void;
  exchangePointsForTicket: (itemId: string) => void;
  setShowCart: (show: boolean) => void;
}

const ShopTab: React.FC<ShopTabProps> = ({ 
  shopItems, 
  walletData, 
  cartItems, 
  showCart, 
  isCheckoutLoading, 
  selectedCurrency,
  addToCart, 
  removeFromCart, 
  checkoutCart, 
  exchangePointsForTicket,
  setShowCart
}) => {

  const cartTotalZgeg = cartItems.reduce((total, cartItem) => {
    const item = shopItems.find(i => i.id === cartItem.id);
    return total + (item ? item.priceZgeg * cartItem.quantity : 0);
  }, 0);

  return (
    <div className="relative">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {shopItems.map((item) => (
          <Card key={item.id} className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-sm flex flex-col">
            <CardHeader className="flex-grow">
              <div className="flex items-center gap-4 mb-3">
                <item.imagePlaceholderIcon className="h-8 w-8 text-primary" />
                <div>
                  <CardTitle className="text-lg">{item.name}</CardTitle>
                  <p className="text-sm text-gray-500 dark:text-gray-400">+{item.ticketYield} ticket(s)</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 min-h-[40px]">{item.description}</p>
            </CardHeader>
            <CardContent className="flex-grow">
              <Separator className="my-4" />
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-800">Acheter avec Zgeg:</span>
                  <Badge variant="secondary" className="text-base">{formatCurrency(item.priceZgeg, 'XOF')}</Badge>
                </div>
                {item.pointsForExchange && (
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-800">Échanger avec Points:</span>
                    <Badge variant="outline" className="text-base border-yellow-500 text-yellow-600">{item.pointsForExchange} pts</Badge>
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row gap-2">
              <Button onClick={() => addToCart(item.id)} disabled={walletData.zgeg < item.priceZgeg} className="w-full">
                <ShoppingBag className="h-4 w-4 mr-2" />
                Acheter
              </Button>
              {item.pointsForExchange && (
                <Button 
                  onClick={() => exchangePointsForTicket(item.id)} 
                  disabled={walletData.points < item.pointsForExchange} 
                  variant="outline"
                  className="w-full"
                >
                  <Repeat className="h-4 w-4 mr-2" />
                  Échanger
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>

      <AnimatePresence>
        {showCart && cartItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed bottom-4 right-4 w-full max-w-md z-50"
          >
            <Card className="bg-white dark:bg-gray-800 shadow-2xl rounded-lg border-gray-200 dark:border-gray-700">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Panier</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setShowCart(false)}><X className="h-4 w-4" /></Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                  {cartItems.map(cartItem => {
                    const item = shopItems.find(i => i.id === cartItem.id);
                    if (!item) return null;
                    return (
                      <div key={item.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{item.name}</p>
                          <p className="text-sm text-gray-500">{formatCurrency(item.priceZgeg, 'XOF')}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="icon" variant="outline" onClick={() => removeFromCart(item.id)}><Minus className="h-4 w-4" /></Button>
                          <span className="font-bold w-6 text-center">{cartItem.quantity}</span>
                          <Button size="icon" variant="outline" onClick={() => addToCart(item.id)}><Plus className="h-4 w-4" /></Button>
                          <Button size="icon" variant="ghost" className="text-red-500 hover:text-red-600" onClick={() => removeFromCart(item.id)}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <Separator className="my-4" />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total:</span>
                  <span>{formatCurrency(cartTotalZgeg, 'XOF')} ({formatCurrency(convertCurrencySync(cartTotalZgeg, 'XOF', selectedCurrency), selectedCurrency)})</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={checkoutCart} disabled={isCheckoutLoading} className="w-full">
                  {isCheckoutLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <ShoppingBag className="h-4 w-4 mr-2" />}
                  Valider la commande
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ShopTab;
