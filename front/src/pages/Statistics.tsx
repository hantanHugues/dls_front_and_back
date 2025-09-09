import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Trophy, TrendingUp, Users, Medal, Calendar, Loader2, AlertTriangle, XCircle, Info } from "lucide-react"
import { motion } from "framer-motion"
import { useAuth } from '@/contexts/AuthContext';
import { statisticsService, UserOverallStats, MatchHistoryItem, MonthlyPerformanceItem } from '@/services/statisticsService';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Helper to format date, you might want to move this to a utils file
const formatDate = (isoDate: string) => {
  return new Date(isoDate).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export default function Statistics() {
  const { user } = useAuth();
  const [overallStats, setOverallStats] = useState<UserOverallStats | null>(null);
  const [matchHistory, setMatchHistory] = useState<MatchHistoryItem[]>([]);
  const [monthlyPerformance, setMonthlyPerformance] = useState<MonthlyPerformanceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [gameFilter, setGameFilter] = useState('all');

  // Mock available games (in a real app, this would come from an API)
  const availableGames = [
    { id: 'dls25', name: 'Dream League Soccer 2025' },
  ];

  const fetchData = async () => {
    if (!user) {
      setError("Utilisateur non connecté. Impossible de charger les statistiques.");
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const gameId = gameFilter === 'all' ? undefined : gameFilter;
      const [statsData, historyData, performanceData] = await Promise.all([
        statisticsService.getUserOverallStats(gameId),
        statisticsService.getMatchHistory(gameId),
        statisticsService.getMonthlyPerformance(gameId),
      ]);
      setOverallStats(statsData);
      setMatchHistory(historyData);
      setMonthlyPerformance(performanceData);
    } catch (err: any) {
      console.error("Error fetching statistics:", err);
      setError(err.response?.data?.message || err.message || "Une erreur est survenue lors du chargement des statistiques.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user, gameFilter]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-arena-blue mx-auto mb-4" />
          <p className="text-lg text-gray-700 dark:text-gray-300">Chargement des statistiques...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 p-4 text-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-200 dark:border-gray-700 max-w-md w-full">
          <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-red-600 dark:text-red-400 mb-2">Erreur de chargement</h2>
          <p className="text-gray-700 dark:text-gray-300 mb-6">{error}</p>
          <Button onClick={fetchData} className="w-full">Réessayer</Button>
        </div>
      </div>
    );
  }
  
  if (!overallStats) {
     return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 p-4 text-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-200 dark:border-gray-700 max-w-md w-full">
          <Info className="h-16 w-16 text-gray-500 dark:text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">Aucune donnée</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Aucune statistique n'est disponible pour le moment.</p>
          <Button onClick={fetchData} variant="outline" className="w-full">Actualiser</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <main className="py-8 px-4 sm:px-6 md:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-6">
              <div className="text-center lg:text-left">
                <div className="flex items-center justify-center lg:justify-start gap-3 mb-4">
                  <div className="relative">
                    <div className="absolute -inset-1 bg-gradient-to-r from-arena-orange to-arena-blue rounded-full blur-sm opacity-60"></div>
                    <div className="relative bg-white dark:bg-gray-800 rounded-full p-3 border border-gray-200 dark:border-gray-700">
                      <TrendingUp className="h-8 w-8 text-arena-blue" />
                    </div>
                  </div>
                  <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-arena-orange to-arena-blue">
                    Mes Statistiques
                  </h1>
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-lg">
                  {gameFilter === 'all' 
                    ? 'Performances globales sur tous les jeux'
                    : `Performances sur ${availableGames.find(g => g.id === gameFilter)?.name}`}
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <Select value={gameFilter} onValueChange={setGameFilter}>
                  <SelectTrigger className="w-full sm:w-[220px] bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
                    <SelectValue placeholder="Filtrer par jeu" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
                    <SelectItem value="all">Statistiques globales</SelectItem>
                    {availableGames.map(game => (
                      <SelectItem key={game.id} value={game.id}>{game.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={fetchData} variant="outline" disabled={isLoading} className="w-full sm:w-auto bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700">
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Actualiser
                </Button>
              </div>
            </div>
          </motion.div>
          
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-arena-blue/10 dark:bg-arena-blue/20 rounded-lg">
                      <Trophy className="h-8 w-8 text-arena-blue" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Total Victoires</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{overallStats.totalWins}</p>
                      {overallStats.currentMonthStats.wins > 0 && (
                        <p className="text-xs text-arena-blue">+{overallStats.currentMonthStats.wins} ce mois</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-red-500/10 rounded-lg">
                      <XCircle className="h-8 w-8 text-red-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Défaites</p>
                      <p className="text-2xl font-bold">{overallStats?.totalLosses || 0}</p>
                      {overallStats?.currentMonthStats?.lossesThisMonth > 0 && (
                        <p className="text-xs text-red-500">
                          +{overallStats.currentMonthStats.lossesThisMonth} ce mois-ci
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-arena-orange/10 rounded-lg">
                      <TrendingUp className="h-8 w-8 text-arena-orange" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Performance</p>
                      <p className="text-2xl font-bold">
                        {overallStats.totalMatchesPlayed > 0 
                          ? `${Math.round((overallStats.totalWins / overallStats.totalMatchesPlayed) * 100)}%`
                          : '0%'
                        }
                      </p>
                      {overallStats.currentMonthStats.matchesPlayed > 0 && (
                        <p className="text-xs text-arena-orange">
                          {Math.round((overallStats.currentMonthStats.wins / overallStats.currentMonthStats.matchesPlayed) * 100)}% ce mois
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gray-100 rounded-lg">
                      <Users className="h-8 w-8 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Matchs Joués</p>
                      <p className="text-2xl font-bold">{overallStats.totalMatchesPlayed}</p>
                      {overallStats.currentMonthStats.matchesPlayed > 0 && (
                        <p className="text-xs text-gray-500">+{overallStats.currentMonthStats.matchesPlayed} ce mois</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-arena-blue" />
                    Derniers Matchs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {matchHistory.length > 0 ? (
                    <div className="space-y-4">
                      {matchHistory.map((match) => (
                        <div 
                          key={match._id} 
                          className="p-4 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-gray-800 dark:text-gray-200">{match.opponentName}</p>
                              <p className="text-sm text-gray-500 dark:text-gray-400">{match.tournamentName || 'Match amical'}</p>
                            </div>
                            <div className="text-right">
                              <p className={`font-semibold ${
                                match.result === "win" ? "text-arena-blue" 
                                : match.result === "loss" ? "text-red-500" 
                                : "text-gray-600" // Draw or other
                              }`}>
                                {match.result === "win" ? "Victoire" : match.result === "loss" ? "Défaite" : "Nul"}
                              </p>
                              <p className="text-sm text-gray-500">{match.score || '-'}</p>
                            </div>
                          </div>
                          <p className="text-xs text-gray-400 mt-2">{formatDate(match.date)}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-gray-500 py-4">Aucun historique de match disponible.</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-arena-orange" />
                    Performance Mensuelle
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {monthlyPerformance.length > 0 ? (
                    <div className="h-[300px] relative flex items-end justify-around px-2 pb-8 border-b border-gray-200">
                      {monthlyPerformance.map((data, index) => {
                        const losses = data.matchesPlayed - data.wins;
                        const winHeight = Math.max(data.wins * 6, 2); // Min height for visibility
                        const lossHeight = Math.max(losses * 6, 2); // Min height for visibility
                        return (
                          <div key={`${data.month}-${data.year}`} className="flex flex-col items-center gap-1 w-12 text-center group">
                            <div className="flex items-end h-[220px]">
                               <div
                                title={`${data.wins} victoires`}
                                className="w-5 bg-arena-blue hover:bg-arena-blue/90 rounded-t-md transition-all relative group"
                                style={{ height: `${winHeight}px` }}
                              >
                                <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs opacity-0 group-hover:opacity-100 transition-opacity bg-gray-700 text-white px-1 rounded">
                                  {data.wins}
                                </span>
                               </div>
                               <div
                                title={`${losses} défaites`}
                                className="w-5 bg-red-500 hover:bg-red-600 rounded-t-md transition-all relative group"
                                style={{ height: `${lossHeight}px` }}
                              >
                                 <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs opacity-0 group-hover:opacity-100 transition-opacity bg-gray-700 text-white px-1 rounded">
                                  {losses}
                                </span>
                              </div>
                            </div>
                            <p className="text-xs font-medium text-gray-700 mt-1">{data.month}</p>
                            <p className="text-xs text-gray-500">{data.year}</p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-center text-gray-500 py-4 h-[300px] flex items-center justify-center">
                      Aucune donnée de performance mensuelle disponible.
                    </p>
                  )}
                  {monthlyPerformance.length > 0 && (
                    <div className="mt-4 flex justify-center gap-4">
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 bg-arena-blue rounded-sm"></div>
                        <span className="text-xs text-gray-600">Victoires</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 bg-red-500 rounded-sm"></div>
                        <span className="text-xs text-gray-600">Défaites</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  )
}
