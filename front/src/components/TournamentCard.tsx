import { Trophy, Calendar, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export type TournamentStatus = "open" | "in-progress" | "complete" | "upcoming";

export interface TournamentCardProps {
  id: string;
  title: string;
  description: string;
  prize: string;
  players?: number;
  maxPlayers?: number;
  date: string;
  status: TournamentStatus;
  image?: string;
  isRegistered?: boolean;
  showDetails?: boolean;
  nextMatch?: {
    date: string;
    opponent: string;
    code: string;
  };
}

const statusLabels: Record<TournamentStatus, string> = {
  "open": "Ouvert",
  "in-progress": "En cours",
  "complete": "Complet",
  "upcoming": "À venir"
};

const statusClasses: Record<TournamentStatus, string> = {
  "open": "badge-open",
  "in-progress": "badge-in-progress",
  "complete": "badge-complete",
  "upcoming": "badge-upcoming"
};

const TournamentCard = ({
  id,
  title,
  description,
  prize,
  date,
  status,
  image,
  isRegistered,
  showDetails,
  nextMatch
}: TournamentCardProps) => {
  return (
    <div className="bg-card/80 backdrop-blur-lg rounded-2xl border border-border/50 overflow-hidden shadow-lg hover:shadow-xl transition-all flex flex-col">
      <div className="relative">
        <div className="h-40 bg-gradient-to-r from-primary/70 to-accent/70 flex items-center justify-center">
          {image ? (
            <img src={image} alt={title} className="w-full h-full object-cover" />
          ) : (
            <img src="/Arena_whithout_background.png" alt="ARENA Logo" className="h-20 opacity-80" />
          )}
        </div>
        <span className={`absolute top-4 right-4 ${statusClasses[status]}`}>
          {statusLabels[status]}
        </span>
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="font-bold text-lg mb-2 text-foreground">{title}</h3>
        <p className="text-muted-foreground text-sm mb-4 line-clamp-2 flex-grow">{description}</p>
        
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="flex items-center gap-1.5">
            <Trophy className="h-4 w-4 text-accent" />
            <span className="text-sm text-foreground/80">{prize}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-primary" />
            <span className="text-sm text-foreground/80">{date}</span>
          </div>
        </div>

        <div className="mt-auto">
          {showDetails && isRegistered && nextMatch ? (
            <div className="space-y-4 mt-4 border-t pt-4">
              <div className="flex justify-between items-center">
                <h4 className="font-semibold text-foreground">Prochain match</h4>
                <span className="text-sm text-muted-foreground">{nextMatch.date}</span>
              </div>
              <div className="bg-background/50 p-3 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-foreground/90">vs {nextMatch.opponent}</span>
                  <span className="text-sm font-mono text-muted-foreground">Code: {nextMatch.code}</span>
                </div>
              </div>
            </div>
          ) : (
            <Link to={`/tournament/details/${id}`}>
              <Button className={`w-full ${status === 'open' ? 'bg-primary hover:bg-primary/90' : 'bg-accent hover:bg-accent/90'} text-white`}>
                {status === "open" ? "S'inscrire" : 
                 status === "in-progress" ? "Voir le match" :
                 status === "upcoming" ? "Rappel" : "Détails"}
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default TournamentCard;
