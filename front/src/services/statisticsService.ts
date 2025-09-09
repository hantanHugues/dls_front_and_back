import api from './api';

// Define interfaces for the expected API responses

export interface UserGameStats {
  totalWins: number;
  totalLosses: number;
  totalMatchesPlayed: number;
  ranking: string | number;
  tournamentsWon: number;
  totalTournamentsPlayed: number;
}

export interface UserOverallStats {
  totalWins: number;
  totalLosses: number;
  totalMatchesPlayed: number;
  ranking: number | null; // Ranking might not always be available
  tournamentsWon: number;
  totalTournamentsPlayed: number;
  currentMonthStats: {
    wins: number;
    losses: number;
    lossesThisMonth: number;
    matchesPlayed: number;
    rankingChange: number | null;
    tournamentsWonThisMonth: number;
    tournamentsPlayedThisMonth: number;
  };
}

export interface MatchHistoryItem {
  _id: string; // Assuming MongoDB ObjectId
  opponentName: string;
  tournamentName?: string;
  result: 'win' | 'loss' | 'draw'; // More specific than just "Victoire"
  score?: string; // e.g., "3-1"
  date: string; // ISO date string
}

export interface MonthlyPerformanceItem {
  month: string; // e.g., "Jan", "Fév"
  year: number;
  matchesPlayed: number;
  wins: number;
}

// Service functions

const getUserOverallStats = async (gameId?: string): Promise<UserOverallStats> => {
  const url = gameId 
    ? `/users/me/statistics?gameId=${gameId}` 
    : '/users/me/statistics';
  const response = await api.get<UserOverallStats>(url);
  return response.data;
};

const getUserGameStats = async (gameId: string): Promise<UserGameStats> => {
  const response = await api.get<UserGameStats>(`/users/me/statistics/${gameId}`);
  return response.data;
};

const getMatchHistory = async (gameId?: string, limit: number = 10): Promise<MatchHistoryItem[]> => {
  const params = new URLSearchParams();
  params.append('limit', String(limit));
  if (gameId) {
    params.append('gameId', gameId);
  }
  const response = await api.get<MatchHistoryItem[]>(`/users/me/match-history?${params.toString()}`);
  return response.data;
};

const getMonthlyPerformance = async (gameId?: string): Promise<MonthlyPerformanceItem[]> => {
  const url = gameId
    ? `/users/me/monthly-performance?gameId=${gameId}`
    : '/users/me/monthly-performance';
  const response = await api.get<MonthlyPerformanceItem[]>(url);
  return response.data;
};

export const statisticsService = {
  getUserOverallStats,
  getUserGameStats,
  getMatchHistory,
  getMonthlyPerformance,
}; 