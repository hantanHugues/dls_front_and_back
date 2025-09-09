import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Calendar, 
  Clock, 
  Trophy, 
  AlertCircle, 
  Gamepad2,
  User,
  Loader2
} from "lucide-react";
import api from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";

interface Match {
  _id: string;
  round: number;
  matchNumber: number;
  players: Array<{
    _id: string;
    username: string;
    avatar?: string;
  }>;
  status: 'pending' | 'in_progress' | 'completed' | 'dispute' | 'bye';
  date?: string;
  time?: string;
  matchCode?: string;
}

interface UserNextMatchProps {
  tournamentId: string;
}

export default function UserNextMatch({ tournamentId }: UserNextMatchProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nextMatch, setNextMatch] = useState<Match | null>(null);
  const [tournamentTitle, setTournamentTitle] = useState<string>("");
  const [tournamentStatus, setTournamentStatus] = useState<string>("");

  useEffect(() => {
    if (tournamentId && user) {
      fetchUserNextMatch();
    }
  }, [tournamentId, user]);

  const fetchUserNextMatch = async () => {
    try {
      setLoading(true);
      setError(null);

      // Récupérer les informations du tournoi
      const tournamentResponse = await api.get(`/tournaments/${tournamentId}`);
      setTournamentTitle(tournamentResponse.data.title);
      setTournamentStatus(tournamentResponse.data.status);

      // Récupérer les matchs du tournoi
      const matchesResponse = await api.get(`/tournaments/${tournamentId}/bracket`);
      const matches: Match[] = matchesResponse.data || [];

      // Trouver le prochain match de l'utilisateur
      const userNextMatch = findUserNextMatch(matches, user._id);
      setNextMatch(userNextMatch);

    } catch (err: any) {
      console.error("Erreur lors de la récupération du prochain match:", err);
      if (err?.response?.status === 404) {
        setError("Aucun match trouvé pour ce tournoi");
      } else {
        setError(err?.response?.data?.message || "Impossible de charger le prochain match");
      }
    } finally {
      setLoading(false);
    }
  };

  const findUserNextMatch = (matches: Match[], userId: string): Match | null => {
    // Trier les matchs par tour et numéro de match
    const sortedMatches = matches.sort((a, b) => {
      if (a.round !== b.round) return a.round - b.round;
      return a.matchNumber - b.matchNumber;
    });

    // Trouver le premier match où l'utilisateur participe et qui est en attente
    for (const match of sortedMatches) {
      const isUserInMatch = match.players.some(player => player._id === userId);
      if (isUserInMatch && match.status === 'pending') {
        return match;
      }
    }

    return null;
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('fr-FR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  };

  const formatTime = (timeString: string) => {
    return timeString || "À déterminer";
  };

  const getRoundLabel = (round: number, totalRounds: number) => {
    if (round === totalRounds) return "Finale";
    if (round === totalRounds - 1) return "Demi-finale";
    if (round === totalRounds - 2) return "Quart de finale";
    return `Tour ${round}`;
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gamepad2 className="h-5 w-5" />
            Prochain Match
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!nextMatch) {
    if (tournamentStatus === 'complete') {
      return (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gamepad2 className="h-5 w-5" />
              Prochain Match
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <Trophy className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
              <p className="text-gray-500 dark:text-gray-400 mb-2">Le tournoi est terminé</p>
              <p className="text-sm text-gray-400 dark:text-gray-500">
                Aucun prochain match dans ce tournoi
              </p>
            </div>
          </CardContent>
        </Card>
      );
    } else {
      return (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gamepad2 className="h-5 w-5" />
              Prochain Match
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <Trophy className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
              <p className="text-gray-500 dark:text-gray-400 mb-2">Aucun match en attente</p>
              <p className="text-sm text-gray-400 dark:text-gray-500">
                Vous n'avez plus de match à jouer dans ce tournoi
              </p>
            </div>
          </CardContent>
        </Card>
      );
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gamepad2 className="h-5 w-5" />
          Prochain Match
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Informations du tournoi */}
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 p-4 rounded-lg">
            <h3 className="font-semibold text-lg mb-1">{tournamentTitle}</h3>
            <Badge variant="outline" className="text-xs">
              {getRoundLabel(nextMatch.round, 4)} {/* Supposons 4 tours max */}
            </Badge>
          </div>

          {/* Date et heure */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <div className="rounded-full bg-blue-100 dark:bg-blue-900/20 p-2">
                <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Date</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {nextMatch.date ? formatDate(nextMatch.date) : "À déterminer"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <div className="rounded-full bg-green-100 dark:bg-green-900/20 p-2">
                <Clock className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Heure</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {nextMatch.time ? `${formatTime(nextMatch.time)} UTC` : "À déterminer"}
                </p>
              </div>
            </div>
          </div>

          {/* Code du match */}
          {nextMatch.matchCode && (
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 p-4 rounded-lg border border-amber-200 dark:border-amber-800">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-amber-100 dark:bg-amber-900/20 p-2">
                  <Gamepad2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Code du match</p>
                  <div className="flex items-center gap-2">
                    <code className="bg-white dark:bg-gray-800 px-3 py-1 rounded-md font-mono text-lg font-bold text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-600">
                      {nextMatch.matchCode}
                    </code>
                    
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Utilisez ce code pour rejoindre votre match dans le jeu
              </p>
            </div>
          )}

          {/* Statut du match */}
          <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="rounded-full bg-blue-100 dark:bg-blue-900/20 p-2">
              <User className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Statut</p>
              <p className="font-medium text-blue-700 dark:text-blue-300">
                En attente de votre adversaire
              </p>
            </div>
          </div>

          {/* Message GMT */}
          <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg border border-yellow-200 dark:border-yellow-700 mb-2">
            <span className="text-xs text-yellow-800 dark:text-yellow-200">
              Pour obtenir l'heure exacte de vos matches et tournois en fonction de votre fuseau horaire, ajoutez votre GMT configuré sur votre profil aux heures affichées
            </span>
          </div>

          {/* Instructions */}
          <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">Instructions</h4>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• Connectez-vous au jeu 5 minutes avant l'heure du match</li>
              <li>• Utilisez le code unique pour rejoindre la partie à l'heure exacte du matche</li>
              <li>• Votre adversaire sera révélé au moment du match</li>
              <li>• Préparez-vous pour une compétition intense !</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
} 
