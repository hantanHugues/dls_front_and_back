import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Calendar, Star, Users, TrendingUp, Medal, Coins, Loader2, Bell, Gift, Ticket } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import api from "@/services/api";
import { convertCurrencySync, formatCurrency } from "@/config/currency";
import { tournamentService, Tournament } from "../services/tournament";
import { walletService, MonthlyGains } from "../services/wallet";
import type { Reward } from "@/services/reward";
import Countdown from "@/components/Countdown";
import { Skeleton } from "@/components/ui/skeleton";

declare module '@/contexts/AuthContext' {
  interface User {
    level?: number;
    statistics?: {
      tournamentsPlayed?: number;
      tournamentsWon?: number;
      totalWins?: number;
      totalLosses?: number;
      earningsRank?: number;
    };
    sponsorship?: {
      level?: string;
      referralCode?: string;
      referrals?: any[];
      referralRank?: number;
    };
    avatar?: string;
    solde?: number;
    preferredCurrency?: string;
    pointsDeFidelite?: number;
    ticketsDeTournois?: number;
  }
}

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const [communications, setCommunications] = useState<any[]>([]);
  const [isLoadingCommunications, setIsLoadingCommunications] = useState(true);
  const [userUpcomingTournaments, setUserUpcomingTournaments] = useState<Tournament[]>([]);
  const [userActiveTournaments, setUserActiveTournaments] = useState<Tournament[]>([]);
  const [userPastTournaments, setUserPastTournaments] = useState<Tournament[]>([]);
  const [monthlyGains, setMonthlyGains] = useState<MonthlyGains | null>(null);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [isLoadingRewards, setIsLoadingRewards] = useState(true);
  const [userRanks, setUserRanks] = useState<{ earningsRank: number | null; referralsRank: number | null; totalPlayers: number }>({
    earningsRank: null,
    referralsRank: null,
    totalPlayers: 0
  });
  const [nextMatch, setNextMatch] = useState<any>(null);
  const [nextGlobalTournament, setNextGlobalTournament] = useState<Tournament | null>(null);
  const [isCountdownLoading, setIsCountdownLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user?._id) return;

    const fetchData = async () => {
      try {
        const [ranksRes, commsRes, tournaments, gains, rewardsRes] = await Promise.all([
          api.get('/leaderboard/user-ranks'),
          api.get('/communications?status=sent&limit=2'),
          tournamentService.getUserTournaments(),
          walletService.getMonthlyGains(),
          api.get('/rewards/user')
        ]);

        setUserRanks(ranksRes.data);
        
        const fetchedComms = commsRes.data.communications || [];
        setCommunications(fetchedComms);
        const lastViewTime = localStorage.getItem('lastNotificationsViewTime');
        const lastViewTimestamp = lastViewTime ? parseInt(lastViewTime, 10) : 0;
        const newCommsFound = fetchedComms.filter((c: any) => new Date(c.createdAt).getTime() > lastViewTimestamp);
        setUnreadNotificationsCount(newCommsFound.length);
        setIsLoadingCommunications(false);

        setUserUpcomingTournaments(tournaments.filter(t => t.status === 'upcoming' || t.status === 'open'));
        setUserActiveTournaments(tournaments.filter(t => t.status === 'in-progress'));
        setUserPastTournaments(tournaments.filter(t => t.status === 'complete'));
        setMonthlyGains(gains);

        setRewards(rewardsRes.data.rewards.slice(0, 2));
        setIsLoadingRewards(false);

      } catch (error) {
        console.error("Erreur lors du chargement des données du dashboard:", error);
        toast.error("Erreur de chargement des données.");
        setIsLoadingCommunications(false);
        setIsLoadingRewards(false);
      }
    };

    const fetchCountdownData = async () => {
      setIsCountdownLoading(true);
      try {
        const [matchResult, tournamentResult] = await Promise.all([
          tournamentService.getNextMatch(),
          tournamentService.getNextGlobalTournament()
        ]);
        setNextMatch(matchResult);
        if (!matchResult) {
          setNextGlobalTournament(tournamentResult);
        }
      } catch (error) {
        console.error("Failed to fetch countdown data", error);
      } finally {
        setIsCountdownLoading(false);
      }
    };

    fetchData();
    fetchCountdownData();

  }, [user]);

  const formattedSolde = user && typeof user.solde === 'number'
    ? formatCurrency(convertCurrencySync(user.solde, 'XOF', user.preferredCurrency || 'XOF'), user.preferredCurrency || 'XOF')
    : formatCurrency(0, 'XOF');

  const copyReferralCode = () => {
    if (!user?.sponsorship?.referralCode) return toast.error("Code de parrainage non disponible");
    navigator.clipboard.writeText(user.sponsorship.referralCode)
      .then(() => toast.success("Code de parrainage copié"))
      .catch(() => toast.error("Impossible de copier le code"));
  };

  const formatMonthlyGains = () => {
    if (!monthlyGains || typeof monthlyGains.monthlyGains !== 'number') return `+0 ce mois`;
    const amount = convertCurrencySync(monthlyGains.monthlyGains, 'XOF', user?.preferredCurrency || 'XOF');
    return `+${formatCurrency(amount, user?.preferredCurrency || 'XOF')} ce mois`;
  };

  const tournamentsPlayed = user?.statistics?.tournamentsPlayed || 0;
  const totalWins = user?.statistics?.totalWins || 0;
  const totalLosses = user?.statistics?.totalLosses || 0;
  const winPercentage = (totalWins + totalLosses) > 0 ? Math.round((totalWins / (totalWins + totalLosses)) * 100) : 0;
  const tournamentsSummary = `${userPastTournaments.length} terminés, ${userActiveTournaments.length} en cours`;

  function getFullDate(date: string | Date | undefined, time: string | undefined) {
    if (!date || !time) return null;
    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) return null;
    const datePart = dateObj.toISOString().split('T')[0];
    return new Date(`${datePart}T${time}:00Z`);
  }

  function isFuture(dateStr: string | Date | null) {
    if (!dateStr) return false;
    return new Date(dateStr).getTime() > Date.now();
  }

  return (
    <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-100"> 
      <div className="min-h-screen w-full">
        {authLoading || !user ? (
          <div className="flex items-center justify-center min-h-screen">
            <Loader2 className="h-12 w-12 animate-spin text-arena-blue" />
          </div>
        ) : (
          <main className="flex-grow p-4 sm:p-6 md:p-8">
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8"
              >
                <div className="flex items-center gap-4 mb-4 sm:mb-0">
                  <div className="relative">
                     <motion.div whileHover={{ scale: 1.05 }} className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-arena-blue/80 p-1">
                       <img 
                         src={user.avatar || '/assets/default-avatar.png'} 
                         alt={`Avatar de ${user.username}`} 
                         className="w-full h-full object-cover rounded-full"
                       />
                     </motion.div>
                  </div>
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                      Bienvenue, <span className="bg-clip-text text-transparent bg-gradient-to-r from-arena-blue to-arena-orange">{user.username || "Joueur"}</span>
                    </h1>
                    <p className="text-sm text-gray-500">Prêt à dominer l'arène ?</p>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/notifications')}
                  className="relative p-3 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-all duration-300"
                >
                  <Bell className="h-5 w-5 text-gray-600" />
                  {unreadNotificationsCount > 0 && (
                    <motion.div
                      initial={{ scale: 0 }} animate={{ scale: 1 }}
                      className="absolute -top-1 -right-1 bg-arena-orange text-white text-xs rounded-full w-5 h-5 flex items-center justify-center border-2 border-white"
                    >
                      {unreadNotificationsCount}
                    </motion.div>
                  )}
                </motion.button>
              </motion.div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 flex flex-col gap-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard icon={<Coins />} title="Solde Principal" value={formattedSolde} trend={formatMonthlyGains()} color="green" />
                    <StatCard icon={<Star />} title="Points Fidélité" value={user.pointsDeFidelite || 0} trend={`${userActiveTournaments.length} tournois actifs`} color="yellow" />
                    <StatCard icon={<Ticket />} title="Tickets Tournoi" value={user.ticketsDeTournois || 0} trend={`${userUpcomingTournaments.length} à venir`} color="purple" />
                  </div>

                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                    <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 overflow-hidden">
                      <CardHeader><CardTitle className="text-lg font-semibold flex items-center gap-2 text-arena-blue"><Calendar className="h-5 w-5" />Prochain Événement</CardTitle></CardHeader>
                      <CardContent className="flex items-center justify-center p-6 min-h-[120px]">
                        {isCountdownLoading ? <Loader2 className="h-8 w-8 animate-spin text-arena-blue" /> : 
                          (nextMatch && getFullDate(nextMatch.date, nextMatch.time) && isFuture(getFullDate(nextMatch.date, nextMatch.time))) ? (
                            <Countdown targetDate={getFullDate(nextMatch.date, nextMatch.time)!} label={`Match vs ${nextMatch.opponent?.username || 'Adversaire'}`} />
                          ) : (nextGlobalTournament && getFullDate(nextGlobalTournament.date, nextGlobalTournament.matchTime) && isFuture(getFullDate(nextGlobalTournament.date, nextGlobalTournament.matchTime))) ? (
                            <Countdown targetDate={getFullDate(nextGlobalTournament.date, nextGlobalTournament.matchTime || "00:00")!} label={nextGlobalTournament.name} />
                          ) : (
                            <div className="text-center text-gray-500">
                              <p className="text-lg">Aucun défi ne vous attend pour le moment.</p>
                              <Link to="/modes" className="text-arena-orange hover:underline">Explorer l'Arène</Link>
                            </div>
                          )
                        }
                      </CardContent>
                    </Card>
                  </motion.div>

                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                    <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                      <CardHeader><CardTitle className="text-lg font-semibold flex items-center gap-2 text-arena-blue"><TrendingUp className="h-5 w-5" />Activité Récente</CardTitle></CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {isLoadingCommunications ? <Skeleton className="h-12 w-full"/> : communications.length > 0 ? (
                            communications.slice(0, 1).map((comm: any) => <ActivityItem key={comm._id} icon={<Bell />} title={comm.title} description={new Date(comm.createdAt).toLocaleDateString()} />)
                          ) : <p className="text-sm text-gray-400 text-center">Aucune communication.</p>}
                          
                          {isLoadingRewards ? <Skeleton className="h-12 w-full"/> : rewards.length > 0 ? (
                            rewards.slice(0, 1).map((reward) => <ActivityItem key={reward._id} icon={<Gift />} title={reward.description} description={`+ ${reward.amount} ${reward.type === 'cash' ? 'XOF' : 'Points'}`} />)
                          ) : <p className="text-sm text-gray-400 text-center">Aucune récompense récente.</p>}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </div>

                <div className="lg:col-span-1 flex flex-col gap-6">
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                    <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 h-full">
                      <CardHeader><CardTitle className="text-lg font-semibold flex items-center gap-2 text-arena-blue"><Trophy className="h-5 w-5" />Performance</CardTitle></CardHeader>
                      <CardContent className="space-y-4">
                        <PerformanceStat label="Ratio Victoires" value={`${winPercentage}%`} detail={`${totalWins} V / ${totalLosses} D`} />
                        <PerformanceStat label="Tournois Joués" value={tournamentsPlayed} detail={tournamentsSummary} />
                        <PerformanceStat label="Classement Gains" value={userRanks.earningsRank ? `#${userRanks.earningsRank}` : 'N/C'} detail={`sur ${userRanks.totalPlayers} joueurs`} />
                        <PerformanceStat label="Classement Filleuls" value={userRanks.referralsRank ? `#${userRanks.referralsRank}` : 'N/C'} detail={`${user?.sponsorship?.referrals?.length || 0} filleuls`} />
                      </CardContent>
                    </Card>
                  </motion.div>

                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                    <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                      <CardHeader><CardTitle className="text-lg font-semibold flex items-center gap-2 text-arena-blue">Accès Rapide</CardTitle></CardHeader>
                      <CardContent className="flex flex-col gap-3">
                        <ActionButton onClick={() => navigate('/modes')} icon={<Trophy />} text="Entrer dans l'Arène" />
                        <ActionButton onClick={() => navigate('/leaderboard')} icon={<Medal />} text="Voir les Classements" />
                        <ActionButton onClick={copyReferralCode} icon={<Users />} text="Copier Code Parrainage" />
                      </CardContent>
                    </Card>
                  </motion.div>
                </div>
              </div>
            </div>
          </main>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ icon, title, value, trend, color }: { icon: React.ReactNode, title: string, value: string | number, trend: string, color: 'green' | 'yellow' | 'purple' }) => {
  const colorClasses = {
    green: 'text-arena-blue',
    yellow: 'text-arena-orange',
    purple: 'text-arena-blue',
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
      <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 h-full flex flex-col justify-between">
        <div className="flex items-center gap-3 mb-2">
          <div className={`p-2 bg-gray-100 dark:bg-gray-700 rounded-lg ${colorClasses[color]}`}>{icon}</div>
          <CardTitle className="text-sm font-medium text-gray-700 dark:text-gray-300">{title}</CardTitle>
        </div>
        <div>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{trend}</p>
        </div>
      </Card>
    </motion.div>
  );
};

const ActivityItem = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <div className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer">
    <div className="p-3 bg-white dark:bg-gray-800 rounded-full border border-gray-200 dark:border-gray-700 text-arena-blue">{icon}</div>
    <div>
      <p className="font-semibold text-gray-800 dark:text-gray-200">{title}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
    </div>
  </div>
);

const PerformanceStat = ({ label, value, detail }: { label: string, value: string | number, detail: string }) => (
  <div>
    <div className="flex justify-between items-baseline">
      <p className="text-sm text-gray-700">{label}</p>
      <p className="font-bold text-lg text-gray-900">{value}</p>
    </div>
    <p className="text-xs text-gray-500 text-right">{detail}</p>
  </div>
);

const ActionButton = ({ onClick, icon, text }: { onClick: () => void, icon: React.ReactNode, text: string }) => (
  <motion.button
    onClick={onClick}
    whileHover={{ scale: 1.03, backgroundColor: 'rgba(0, 0, 0, 0.03)' }}
    whileTap={{ scale: 0.98 }}
    className="w-full flex items-center gap-3 p-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-left transition-colors text-gray-800 dark:text-gray-200"
  >
    {icon}
    <span>{text}</span>
  </motion.button>
);

export default Dashboard;
