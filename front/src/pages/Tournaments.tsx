import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import TournamentCard, { TournamentStatus } from "@/components/TournamentCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, X, Loader2, Trophy, Calendar, Users, CheckCircle, Info } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { tournamentService, Tournament as TournamentType } from "../services/tournament";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { formatCurrency, convertCurrencySync } from "@/config/currency";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// Interface de tournoi local
interface Tournament {
  id: string;
  title: string;
  description: string;
  prize: string;
  date: string;
  status: TournamentStatus;
  image?: string;
  isRegistered?: boolean;
}

const Tournaments = () => {
  const { user } = useAuth();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const gameId = queryParams.get('game');
  const [activeTab, setActiveTab] = useState("all");
  const [gameFilter, setGameFilter] = useState(gameId || "all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [prizeFilter, setPrizeFilter] = useState("");
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userTournaments, setUserTournaments] = useState<TournamentType[]>([]);
  const [availableGames, setAvailableGames] = useState<{ id: string; name: string }[]>([]);

  // Charger les tournois depuis l'API
  useEffect(() => {
    // Mock available games (in a real app, this would come from an API)
    const fetchAvailableGames = async () => {
      const availableGamesData = [
        { id: 'dls25', name: 'Dream League Soccer 2025' },
        // Ajouter d'autres jeux ici
      ];
      setAvailableGames(availableGamesData);
    };
    fetchAvailableGames();
  }, []);

  useEffect(() => {
    const fetchTournaments = async () => {
      setIsLoading(true);
      try {
        const gameIdParam = gameFilter === 'all' ? undefined : gameFilter;

        // Récupérer tous les tournois
        const apiTournaments = await tournamentService.getAllTournaments({ gameId: gameIdParam });
        
        // Récupérer les tournois auxquels l'utilisateur est inscrit
        let userTournamentsData: TournamentType[] = [];
        try {
          userTournamentsData = await tournamentService.getUserTournaments(gameIdParam);
          setUserTournaments(userTournamentsData);
        } catch (error) {
          console.error("Erreur lors de la récupération des tournois utilisateur:", error);
        }
        
        // Convertir les tournois de l'API au format local
        const formattedTournaments: Tournament[] = apiTournaments.map(tournament => ({
          id: tournament._id,
          title: tournament.title,
          description: tournament.description,
          prize: formatPrize(tournament.prize, user?.preferredCurrency),
          date: new Date(tournament.date).toLocaleDateString(),
          status: mapApiStatusToLocal(tournament.status),
          image: tournament.image,
          isRegistered: userTournamentsData.some(t => t._id === tournament._id)
        }));
        
        setTournaments(formattedTournaments);
      } catch (error) {
        console.error("Erreur lors du chargement des tournois:", error);
        toast.error("Impossible de charger les tournois");
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchTournaments();
  }, [user?.preferredCurrency, gameFilter]);
  
  // Fonction pour convertir le statut API vers le statut local
  const mapApiStatusToLocal = (apiStatus: string): TournamentStatus => {
    const statusMap: Record<string, TournamentStatus> = {
      'upcoming': 'upcoming',
      'open': 'open',
      'in-progress': 'in-progress',
      'complete': 'complete'
    };
    return statusMap[apiStatus] || 'upcoming';
  };
  
  // Fonction pour formater le prix avec la devise préférée de l'utilisateur
  const formatPrize = (prize: number, preferredCurrency?: string): string => {
    if (!preferredCurrency || preferredCurrency === 'XOF') {
      return `${prize} FCFA`;
    }
    
    try {
      const convertedPrize = convertCurrencySync(prize, 'XOF', preferredCurrency);
      return formatCurrency(convertedPrize, preferredCurrency);
    } catch (error) {
      console.error("Erreur lors de la conversion du prix:", error);
      return `${prize} FCFA`;
    }
  };

  const filterTournaments = (status: TournamentStatus | "all") => {
    return tournaments.filter(tournament => {
      const matchesStatus = status === "all" || tournament.status === status;
      const matchesSearch = tournament.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            tournament.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPrize = !prizeFilter ||
      parseInt(tournament.prize.replace(/\D/g, "")) >= parseInt(prizeFilter);
      return matchesStatus && matchesSearch && matchesPrize;
    });
  };

  const sortTournaments = (tournaments: Tournament[]) => {
    return [...tournaments].sort((a, b) => {
      if (sortBy === "prize") {
        const prizeA = parseInt(a.prize.replace(/\D/g, ""));
        const prizeB = parseInt(b.prize.replace(/\D/g, ""));
        return prizeB - prizeA;
      } else if (sortBy === "date") {
        const statusPriority: Record<TournamentStatus, number> = {
          "in-progress": 0,
          "open": 1,
          "upcoming": 2,
          "complete": 3
        };
        return statusPriority[a.status] - statusPriority[b.status];
      }
      return 0;
    });
  };

  const allFiltered = sortTournaments(filterTournaments("all"));
  const openFiltered = sortTournaments(filterTournaments("open"));
  const inProgressFiltered = sortTournaments(filterTournaments("in-progress"));
  const upcomingFiltered = sortTournaments(filterTournaments("upcoming"));
  const completeFiltered = sortTournaments(filterTournaments("complete"));
  
  const myTournaments = sortTournaments(tournaments.filter(tournament => 
    userTournaments.some(t => t._id === tournament.id)
  ));

  const renderTournamentCards = (tournamentsList: Tournament[]) => {
    if (tournamentsList.length === 0) {
      return (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Trophy className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-lg font-medium text-gray-900">Aucun tournoi trouvé</h3>
          <p className="mt-1 text-sm text-gray-500 mb-4">
            Essayez d'ajuster vos filtres de recherche.
          </p>
          <Button onClick={() => {setSearchQuery(""); setPrizeFilter("")}}>Réinitialiser les filtres</Button>
        </div>
      );
    }
    
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tournamentsList.map(tournament => (
          <Card key={tournament.id} className="overflow-hidden transition-all duration-300 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-lg hover:-translate-y-1">
            <div 
              className={`relative h-40 flex items-center justify-center p-4 bg-gray-100 ${
                tournament.status === 'upcoming' ? 'bg-gradient-to-r from-purple-500 to-blue-500' : 
                tournament.status === 'open' ? 'bg-gradient-to-r from-green-500 to-teal-400' : 
                tournament.status === 'in-progress' ? 'bg-gradient-to-r from-pink-500 to-rose-400' : 
                'bg-gradient-to-r from-gray-500 to-slate-400'
              }`}
            >
              {/* Badge de statut en haut à droite */}
              <div className="absolute top-3 right-3">
                <Badge className={`border-0 font-medium px-3 py-1 ${
                  tournament.status === 'upcoming' ? 'bg-blue-100 text-blue-800 hover:bg-blue-200' : 
                  tournament.status === 'open' ? 'bg-green-100 text-green-800 hover:bg-green-200' : 
                  tournament.status === 'in-progress' ? 'bg-pink-100 text-pink-800 hover:bg-pink-200' : 
                  'bg-gray-100 text-gray-800 hover:bg-gray-200'
                }`}>
                  {tournament.status === 'upcoming' ? 'À venir' : 
                   tournament.status === 'open' ? 'Inscriptions' : 
                   tournament.status === 'in-progress' ? 'En cours' : 
                   'Terminé'}
                </Badge>
              </div>
              
              {/* Badge Inscrit en haut à gauche */}
              {tournament.isRegistered && (
                <div className="absolute top-3 left-3">
                  <Badge className="border-0 font-medium px-3 py-1 bg-green-100 text-green-800 hover:bg-green-200">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Inscrit
                  </Badge>
                </div>
              )}
              
              {/* Icône de trophée centrée */}
              <Trophy className="h-16 w-16 text-gray-400" />
            </div>
            
            <CardContent className="p-5">
              <h3 className="font-bold text-xl mb-2 line-clamp-1 text-gray-900">{tournament.title}</h3>
              
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                {tournament.description || "Aucune description disponible"}
              </p>
              
              <div className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{tournament.date}</span>
                </div>
                
                <div className="flex gap-1">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                  <Button 
                          variant="ghost" 
                          size="sm" 
                          asChild
                          className="h-8 w-8 p-0 rounded-full"
                        >
                          <Link to={`/tournament/details/${tournament.id}`}>
                            <Info className="h-4 w-4" />
                            <span className="sr-only">Détails</span>
                          </Link>
                  </Button>
                      </TooltipTrigger>
                      <TooltipContent>Voir les détails</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  // Afficher un indicateur de chargement pendant le chargement des données
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-arena-blue mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-700">Chargement des tournois...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-arena-gray-900 text-gray-900 dark:text-white">
      <main className="py-8 px-4">
        <div className="w-full px-2 sm:max-w-5xl sm:mx-auto">
          <div className="mb-8 text-center sm:text-left">
            <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-arena-blue via-gray-500 to-arena-orange">Liste des Tournois</h1>
            <p className="mt-2 text-lg text-gray-600 dark:text-gray-300">Découvrez et participez aux compétitions {gameFilter !== 'all' ? `pour ${availableGames.find(g => g.id === gameFilter)?.name || gameFilter}` : ''}</p>
          </div>

          <Card className="p-4 mb-6 bg-white border border-gray-200 rounded-lg">
            <div className="flex flex-col gap-3">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
                <Input
                  placeholder="Rechercher un tournoi..."
                  className="pl-9 w-full"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Select value={gameFilter} onValueChange={setGameFilter}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Filtrer par jeu" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les jeux</SelectItem>
                    {availableGames.map(game => (
                      <SelectItem key={game.id} value={game.id}>{game.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Trier par" />
                  </SelectTrigger>
                  <SelectContent className="z-50">
                    <SelectItem value="date">Date</SelectItem>
                    <SelectItem value="prize">Prix</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  placeholder="Prix minimum"
                  className="w-full"
                  value={prizeFilter}
                  onChange={(e) => setPrizeFilter(e.target.value)}
                />
              </div>
              {(searchQuery || prizeFilter) && (
                <Button variant="ghost" onClick={() => { setSearchQuery(""); setPrizeFilter(""); }} className="w-full sm:w-auto self-end">
                  Réinitialiser
                  <X className="h-4 w-4 ml-2" />
                </Button>
              )}
            </div>
          </Card>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="w-full mb-4 overflow-x-auto pb-2">
              <TabsList className="inline-flex w-max gap-2 p-1 bg-gray-100 rounded-lg">
                <TabsTrigger value="all" className="data-[state=active]:bg-white data-[state=active]:text-arena-blue data-[state=active]:shadow-sm rounded-md text-sm h-9 px-4 whitespace-nowrap text-gray-600">
                  Tous ({allFiltered.length})
                </TabsTrigger>
                <TabsTrigger value="my-tournaments" className="data-[state=active]:bg-white data-[state=active]:text-arena-blue data-[state=active]:shadow-sm rounded-md text-sm h-9 px-4 whitespace-nowrap text-gray-600">
                  Mes tournois
                </TabsTrigger>
                <TabsTrigger value="open" className="data-[state=active]:bg-white data-[state=active]:text-arena-blue data-[state=active]:shadow-sm rounded-md text-sm h-9 px-4 whitespace-nowrap text-gray-600">
                  Ouverts ({openFiltered.length})
                </TabsTrigger>
                <TabsTrigger value="in-progress" className="data-[state=active]:bg-white data-[state=active]:text-arena-blue data-[state=active]:shadow-sm rounded-md text-sm h-9 px-4 whitespace-nowrap text-gray-600">
                  En cours ({inProgressFiltered.length})
                </TabsTrigger>
                <TabsTrigger value="upcoming" className="data-[state=active]:bg-white data-[state=active]:text-arena-blue data-[state=active]:shadow-sm rounded-md text-sm h-9 px-4 whitespace-nowrap text-gray-600">
                  À venir ({upcomingFiltered.length})
                </TabsTrigger>
                <TabsTrigger value="complete" className="data-[state=active]:bg-white data-[state=active]:text-arena-blue data-[state=active]:shadow-sm rounded-md text-sm h-9 px-4 whitespace-nowrap text-gray-600">
                  Terminés ({completeFiltered.length})
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="all" className="mt-6">
              {renderTournamentCards(allFiltered)}
            </TabsContent>

            <TabsContent value="open" className="mt-6">
              {openFiltered.length > 0 ? renderTournamentCards(openFiltered) : (
                <div className="text-center py-12">
                  <p className="text-gray-500 mb-4">
                    Aucun tournoi ouvert trouvé.
                  </p>
                  <Link to="/all">
                    <Button variant="outline">Voir tous les tournois</Button>
                  </Link>
                </div>
              )}
            </TabsContent>

            <TabsContent value="in-progress" className="mt-6">
              {inProgressFiltered.length > 0 ? renderTournamentCards(inProgressFiltered) : (
                <div className="text-center py-12">
                  <p className="text-gray-500 mb-4">
                    Aucun tournoi en cours pour le moment.
                  </p>
                  <Link to="/upcoming">
                    <Button variant="outline">Voir les tournois à venir</Button>
                  </Link>
                </div>
              )}
            </TabsContent>

            <TabsContent value="upcoming" className="mt-6">
              {upcomingFiltered.length > 0 ? renderTournamentCards(upcomingFiltered) : (
                <div className="text-center py-12">
                  <p className="text-gray-500 mb-4">
                    Aucun tournoi à venir pour le moment.
                  </p>
                  <Link to="/open">
                    <Button variant="outline">Voir les tournois ouverts</Button>
                  </Link>
                </div>
              )}
            </TabsContent>

            <TabsContent value="my-tournaments" className="mt-6">
              {myTournaments.length > 0 ? renderTournamentCards(myTournaments) : (
                <div className="text-center py-12">
                  <p className="text-gray-500 mb-4">
                    Vous n'êtes inscrit à aucun tournoi pour le moment.
                  </p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="complete" className="mt-6">
              {completeFiltered.length > 0 ? renderTournamentCards(completeFiltered) : (
                <div className="text-center py-12">
                  <p className="text-gray-500 mb-4">
                    Aucun tournoi terminé trouvé.
                  </p>
                  <Button variant="outline" onClick={() => {setActiveTab("all"); setPrizeFilter("")}}>
                    Voir tous les tournois
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default Tournaments;