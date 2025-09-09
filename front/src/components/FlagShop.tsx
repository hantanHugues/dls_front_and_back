import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/use-toast";
import { flags, userFlags, Flag } from "@/data/flags";
import { Sparkles, User, Flag as FlagIcon, ChevronDown, Filter, Search, ShoppingCart, Check, Crown, Flame, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface FlagShopProps {
  userBalance: number;
  selectedCurrency: string;
  formatCurrency: (amount: number, currencyCode: string) => string;
  convertCurrency: (amount: number, from: string, to: string) => number;
  onPurchase: (flagId: string, price: number) => void;
  user: any;
}

const FlagShop: React.FC<FlagShopProps> = ({
  userBalance,
  selectedCurrency,
  formatCurrency,
  convertCurrency,
  onPurchase,
  user
}) => {
  // État pour stocker les flags de l'utilisateur
  const [myFlags, setMyFlags] = useState<string[]>(userFlags);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedRarity, setSelectedRarity] = useState<string>("all");
  const [selectedFlag, setSelectedFlag] = useState<Flag | null>(null);
  const [previewDialogOpen, setPreviewDialogOpen] = useState<boolean>(false);
  const [equipDialogOpen, setEquipDialogOpen] = useState<boolean>(false);
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [currentEquippedFlag, setCurrentEquippedFlag] = useState<string | null>("flag-001");

  // Filtrer les flags en fonction des filtres sélectionnés
  const filteredFlags = flags.filter((flag) => {
    const matchesSearch = flag.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         flag.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === "all" || flag.category === activeCategory;
    const matchesRarity = selectedRarity === "all" || flag.rarity === selectedRarity;
    
    return matchesSearch && matchesCategory && matchesRarity;
  });

  // Gérer l'achat d'un flag
  const handlePurchase = (flag: Flag) => {
    setSelectedFlag(flag);
    setPurchaseDialogOpen(true);
  };

  // Finaliser l'achat
  const completePurchase = () => {
    if (!selectedFlag) return;
    
    setIsProcessing(true);
    
    // Simuler un délai d'achat
    setTimeout(() => {
      // Vérifier si l'utilisateur a assez d'argent
      if (userBalance < selectedFlag.price) {
        toast({
          title: "Solde insuffisant",
          description: "Vous n'avez pas assez d'argent pour acheter ce flag",
          variant: "destructive"
        });
        setIsProcessing(false);
        setPurchaseDialogOpen(false);
        return;
      }
      
      // Ajouter le flag à la collection de l'utilisateur
      setMyFlags((prev) => [...prev, selectedFlag.id]);
      
      // Appeler la fonction de callback pour mettre à jour le solde
      onPurchase(selectedFlag.id, selectedFlag.price);
      
      setIsProcessing(false);
      setPurchaseDialogOpen(false);
      
      toast({
        title: "Flag acheté",
        description: `Vous avez acheté "${selectedFlag.name}" avec succès!`,
        variant: "default"
      });
      
      // Demander à l'utilisateur s'il souhaite équiper le flag
      setEquipDialogOpen(true);
    }, 1500);
  };

  // Équiper un flag
  const equipFlag = (flagId: string) => {
    setCurrentEquippedFlag(flagId);
    setEquipDialogOpen(false);
    toast({
      title: "Flag équipé",
      description: "Flag équipé avec succès!",
      variant: "default"
    });
  };

  // Prévisualiser un flag
  const previewFlag = (flag: Flag) => {
    setSelectedFlag(flag);
    setPreviewDialogOpen(true);
  };

  // Convertir le prix en devise sélectionnée
  const convertPrice = (price: number) => {
    return formatCurrency(convertCurrency(price, 'XOF', selectedCurrency), selectedCurrency);
  };

  // Rendu du background d'un flag selon son type - optimisé pour correspondre à l'affichage du profil
  const renderFlagBackground = (flag: Flag, heightClass: string = "h-24") => {
    if (flag.backgroundType === 'gradient') {
      return (
        <div className={`${heightClass} relative overflow-hidden rounded-t-lg`}>
          <div className={`absolute inset-0 bg-gradient-to-r from-${flag.gradientFrom} to-${flag.gradientTo}`}></div>
          <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-black/30 to-transparent"></div>
        </div>
      );
    } else if (flag.backgroundType === 'image') {
      return (
        <div className={`${heightClass} relative overflow-hidden rounded-t-lg`}>
          <img src={flag.imageUrl} alt={flag.name} className="w-full h-full object-cover" />
          <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-black/30 to-transparent"></div>
        </div>
      );
    } else if (flag.backgroundType === 'animated') {
      return (
        <div className={`${heightClass} relative overflow-hidden rounded-t-lg`}>
          <div className={`absolute inset-0 bg-gradient-to-r from-${flag.gradientFrom} to-${flag.gradientTo}`}></div>
          {flag.animationUrl && (
            <div className="absolute inset-0 w-full h-full overflow-hidden">
              <img 
                src={flag.animationUrl} 
                alt={flag.name} 
                className="w-full h-full object-cover"
                style={{ opacity: flag.overlayOpacity || 0.7 }}
              />
            </div>
          )}
          <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-black/30 to-transparent"></div>
        </div>
      );
    } else { // mixed
      return (
        <div className={`${heightClass} relative overflow-hidden rounded-t-lg`}>
          <div className={`absolute inset-0 bg-gradient-to-r from-${flag.gradientFrom} to-${flag.gradientTo}`}></div>
          {flag.imageUrl && (
            <div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ 
                backgroundImage: `url('${flag.imageUrl}')`,
                opacity: flag.overlayOpacity || 0.3,
                mixBlendMode: 'overlay'
              }}
            ></div>
          )}
          <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-black/30 to-transparent"></div>
        </div>
      );
    }
  };

  // Prévisualisation du profil avec le flag sélectionné - fidèle à l'affichage réel du profil
  const renderProfilePreview = (flag: Flag) => {
    return (
      <div className="rounded-lg overflow-hidden shadow-xl">
        {/* Header avec l'arrière-plan du flag */}
        <div className="h-56 relative overflow-hidden">
          {/* Arrière-plan du flag */}
          {flag.backgroundType === 'gradient' && (
            <div className={`absolute inset-0 bg-gradient-to-r from-${flag.gradientFrom} to-${flag.gradientTo}`}></div>
          )}
          
          {flag.backgroundType === 'mixed' && (
            <>
              <div className={`absolute inset-0 bg-gradient-to-r from-${flag.gradientFrom} to-${flag.gradientTo}`}></div>
              {flag.imageUrl && (
                <div 
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ 
                    backgroundImage: `url('${flag.imageUrl}')`,
                    opacity: flag.overlayOpacity || 0.3,
                    mixBlendMode: 'overlay'
                  }}
                ></div>
              )}
            </>
          )}
          
          {flag.backgroundType === 'animated' && (
            <>
              <div className={`absolute inset-0 bg-gradient-to-r from-${flag.gradientFrom} to-${flag.gradientTo}`}></div>
              {flag.animationUrl && (
                <div className="absolute inset-0 w-full h-full overflow-hidden">
                  <img 
                    src={flag.animationUrl} 
                    alt={flag.name} 
                    className="w-full h-full object-cover"
                    style={{ opacity: flag.overlayOpacity || 0.7 }}
                  />
                </div>
              )}
            </>
          )}
          
          {flag.backgroundType === 'image' && flag.imageUrl && (
            <img src={flag.imageUrl} alt={flag.name} className="absolute inset-0 w-full h-full object-cover" />
          )}
          
          {/* Dégradé en bas pour le texte */}
          <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-black/40 to-transparent"></div>
        </div>

        {/* Avatar et nom */}
        <div className="px-6 -mt-16 pb-6 bg-white dark:bg-gray-800 relative z-10">
          <div className="flex items-end gap-4">
            <div className="relative">
              <div className="w-24 h-24 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl flex items-center justify-center text-white shadow-lg ring-4 ring-white dark:ring-gray-800 overflow-hidden">
                {user?.avatar ? (
                  <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="h-12 w-12" />
                )}
              </div>
            </div>
            <div className="pb-2">
              <h3 className="text-lg font-bold">{user?.username || "Utilisateur"}</h3>
              <div className="flex items-center gap-2">
                <span className="inline-block w-2 h-2 bg-green-500 rounded-full"></span>
                <span className="text-sm text-gray-500">En ligne</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Fonction pour obtenir la couleur du badge en fonction de la rareté
  const getRarityColor = (rarity: string) => {
    switch(rarity) {
      case 'common': return 'bg-gray-500';
      case 'rare': return 'bg-blue-600';
      case 'epic': return 'bg-purple-600';
      case 'legendary': return 'bg-orange-600';
      default: return 'bg-gray-500';
    }
  };

  const getRarityText = (rarity: string) => {
    switch(rarity) {
      case 'common': return 'Commun';
      case 'rare': return 'Rare';
      case 'epic': return 'Épique';
      case 'legendary': return 'Légendaire';
      default: return 'Commun';
    }
  };

  return (
    <div className="space-y-6">
      {/* En-tête et introduction */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 rounded-xl shadow-md text-white">
        <div className="flex justify-between items-start flex-col sm:flex-row gap-4">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2 mb-2">
              <Sparkles className="h-5 w-5" /> Bannières de Profil
            </h2>
            <p className="text-purple-100 max-w-2xl">
              Personnalisez l'arrière-plan de votre profil avec des designs exclusifs. Choisissez un style qui vous représente !
            </p>
          </div>
          
          {/* Flag actuellement équipé */}
          <div className="bg-black/30 p-3 rounded-lg backdrop-blur-sm w-full sm:w-auto">
            <p className="text-xs text-purple-200 mb-1">Bannière équipée:</p>
            <div className="flex items-center gap-2">
              {currentEquippedFlag ? (
                <>
                  <div className="w-12 h-8 rounded-md overflow-hidden relative">
                    {renderFlagBackground(flags.find(f => f.id === currentEquippedFlag) || flags[0], "h-full")}
                  </div>
                  <div>
                    <p className="text-xs font-semibold">{flags.find(f => f.id === currentEquippedFlag)?.name || "Bannière par défaut"}</p>
                    <p className="text-xs text-purple-200">
                      {getRarityText(flags.find(f => f.id === currentEquippedFlag)?.rarity || 'common')}
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-xs italic">Aucune bannière équipée</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500 dark:text-gray-400" />
          <Input
            type="text"
            placeholder="Rechercher une bannière..."
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1">
                <Filter className="h-4 w-4" />
                Rareté
                <ChevronDown className="h-3 w-3 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSelectedRarity("all")}>
                Toutes les raretés
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSelectedRarity("common")}>
                Commun
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSelectedRarity("rare")}>
                Rare
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSelectedRarity("epic")}>
                Épique
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSelectedRarity("legendary")}>
                Légendaire
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Catégories */}
      <div className="flex overflow-x-auto pb-2 gap-2">
        <Button
          variant={activeCategory === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveCategory("all")}
          className="min-w-max"
        >
          Tous
        </Button>
        <Button
          variant={activeCategory === "gradient" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveCategory("gradient")}
          className="min-w-max"
        >
          Dégradés
        </Button>
        <Button
          variant={activeCategory === "animated" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveCategory("animated")}
          className="min-w-max bg-gradient-to-r from-indigo-600 to-purple-700 text-white hover:text-white"
        >
          Animés
        </Button>
        <Button
          variant={activeCategory === "abstract" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveCategory("abstract")}
          className="min-w-max"
        >
          Abstraits
        </Button>
        <Button
          variant={activeCategory === "country" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveCategory("country")}
          className="min-w-max"
        >
          Pays
        </Button>
        <Button
          variant={activeCategory === "sports" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveCategory("sports")}
          className="min-w-max"
        >
          Sports
        </Button>
        <Button
          variant={activeCategory === "special" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveCategory("special")}
          className="min-w-max"
        >
          Spéciaux
        </Button>
      </div>

      {/* Grille de flags */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredFlags.map((flag) => (
          <motion.div
            key={flag.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="overflow-hidden hover:shadow-lg transition-all cursor-pointer group" onClick={() => previewFlag(flag)}>
              <div className="relative">              {renderFlagBackground(flag)}
              
              {/* Indicateur discret (uniquement pour les flags spéciaux) */}
              {(flag.isAnimated || flag.rarity === 'legendary') && (
                <div className="absolute top-2 right-2">
                  {flag.isAnimated ? (
                    <Badge variant="secondary" className="bg-purple-600/80 text-white text-xs backdrop-blur-sm">
                      Animé
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="bg-amber-500/80 text-white text-xs backdrop-blur-sm">
                      Légendaire
                    </Badge>
                  )}
                </div>
              )}

              {/* Effet de prévisualisation au survol */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                <Button
                  size="icon"
                  variant="secondary"
                  className="h-10 w-10 rounded-full bg-white/90 text-gray-900 backdrop-blur-sm hover:bg-white"
                >
                  <Eye className="h-5 w-5" />
                </Button>
              </div>
              </div>
              
              <div className="p-4">
                <h3 className="font-medium text-base mb-1">
                  {flag.name}
                </h3>
                
                <div className="flex justify-between items-center mt-2">
                  <p className="font-bold text-lg">
                    {convertPrice(flag.price)}
                  </p>
                  
                  {myFlags.includes(flag.id) ? (
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant={currentEquippedFlag === flag.id ? "default" : "outline"}
                        className="px-3"
                        onClick={(e) => {
                          e.stopPropagation();
                          equipFlag(flag.id);
                        }}
                      >
                        {currentEquippedFlag === flag.id ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          "Équiper"
                        )}
                      </Button>
                    </div>
                  ) : (
                    <Button 
                      size="sm" 
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePurchase(flag);
                      }}
                      disabled={userBalance < flag.price}
                    >
                      Acheter
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {filteredFlags.length === 0 && (
        <div className="text-center p-8 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <FlagIcon className="h-10 w-10 mx-auto text-gray-400 mb-3" />
          <h3 className="text-lg font-medium">Aucune bannière trouvée</h3>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Essayez de modifier vos filtres ou votre recherche.
          </p>
        </div>
      )}

      {/* Dialog de prévisualisation */}
      <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">{selectedFlag?.name}</DialogTitle>
            <DialogDescription>
              {selectedFlag?.description}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Prévisualisation du profil avec le flag */}
            {selectedFlag && renderProfilePreview(selectedFlag)}
            
            <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg flex justify-between items-center">
              <div className="space-y-1">
                <p className="text-sm text-gray-500">
                  {selectedFlag?.isAnimated ? 'Bannière animée' : 'Bannière statique'}
                  {selectedFlag?.rarity === 'legendary' || selectedFlag?.rarity === 'epic' ? ` • ${getRarityText(selectedFlag?.rarity || 'common')}` : ''}
                </p>
                <p className="text-xs text-gray-400">ID: {selectedFlag?.id}</p>
              </div>
              <p className="font-bold text-xl">
                {selectedFlag && convertPrice(selectedFlag.price)}
              </p>
            </div>
          </div>
          <DialogFooter className="flex justify-end gap-3 pt-2">
            {selectedFlag && !myFlags.includes(selectedFlag.id) && (
              <Button 
                className="bg-gradient-to-r from-indigo-600 to-purple-700 hover:from-indigo-700 hover:to-purple-800 shadow-md"
                onClick={() => {
                  setPreviewDialogOpen(false);
                  handlePurchase(selectedFlag);
                }}
                disabled={userBalance < (selectedFlag?.price || 0)}
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                Acheter
              </Button>
            )}
            {selectedFlag && myFlags.includes(selectedFlag.id) && currentEquippedFlag !== selectedFlag.id && (
              <Button 
                className="bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 shadow-md"
                onClick={() => {
                  setPreviewDialogOpen(false);
                  equipFlag(selectedFlag.id);
                }}
              >
                <Check className="h-4 w-4 mr-2" />
                Équiper
              </Button>
            )}
            {selectedFlag && myFlags.includes(selectedFlag.id) && currentEquippedFlag === selectedFlag.id && (
              <Button 
                variant="outline"
                className="border-green-500 text-green-700 dark:text-green-400"
                disabled
              >
                <Check className="h-4 w-4 mr-2" />
                Déjà équipé
              </Button>
            )}
            <Button variant="outline" onClick={() => setPreviewDialogOpen(false)}>
              Fermer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog d'achat */}
      <Dialog open={purchaseDialogOpen} onOpenChange={setPurchaseDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmer l'achat</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir acheter cette bannière ? Le montant sera débité de votre compte.
            </DialogDescription>
          </DialogHeader>
          
          {selectedFlag && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-md">
                {renderFlagBackground(selectedFlag)}
              </div>
              
              <div>
                <h4 className="font-medium">{selectedFlag.name}</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {selectedFlag.description}
                </p>
                <div className="mt-1 flex items-center gap-1">
                  <Badge className={getRarityColor(selectedFlag.rarity)}>
                    {getRarityText(selectedFlag.rarity)}
                  </Badge>
                  {selectedFlag.isNew && <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">Nouveau</Badge>}
                </div>
              </div>
            </div>
          )}
          
          <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-md">
            <div className="flex justify-between items-center">
              <span>Prix:</span>
              <span className="font-bold">{selectedFlag && convertPrice(selectedFlag.price)}</span>
            </div>
            <div className="flex justify-between items-center mt-1">
              <span>Votre solde:</span>
              <span className="font-bold">{formatCurrency(userBalance, selectedCurrency)}</span>
            </div>
            <div className="flex justify-between items-center mt-1 border-t border-gray-200 dark:border-gray-700 pt-1">
              <span>Solde après achat:</span>
              <span className="font-bold">{formatCurrency(userBalance - (selectedFlag?.price || 0), selectedCurrency)}</span>
            </div>
          </div>
          
          <DialogFooter className="flex justify-end gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setPurchaseDialogOpen(false)} disabled={isProcessing}>
              Annuler
            </Button>
            <Button 
              onClick={completePurchase} 
              disabled={isProcessing || userBalance < (selectedFlag?.price || 0)}
            >
              {isProcessing ? (
                <>
                  <div className="spinner mr-2"></div>
                  Traitement...
                </>
              ) : (
                "Confirmer l'achat"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog pour équiper après achat */}
      <Dialog open={equipDialogOpen} onOpenChange={setEquipDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Équiper cette bannière ?</DialogTitle>
            <DialogDescription>
              Voulez-vous équiper cette bannière dès maintenant pour l'afficher sur votre profil ?
            </DialogDescription>
          </DialogHeader>
          
          {selectedFlag && (
            <div className="space-y-4">
              {renderProfilePreview(selectedFlag)}
            </div>
          )}
          
          <DialogFooter className="flex justify-end gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setEquipDialogOpen(false)}>
              Plus tard
            </Button>
            <Button 
              onClick={() => selectedFlag && equipFlag(selectedFlag.id)}
            >
              Équiper maintenant
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Ajouter du CSS pour le spinner */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .spinner {
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top: 2px solid white;
          width: 16px;
          height: 16px;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `
      }} />
    </div>
  );
};

export default FlagShop;
