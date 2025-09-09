import { Trophy, Star, Users, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <div className="relative overflow-hidden bg-white dark:bg-black py-16 md:py-24 before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_10s_ease-in-out_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/10 dark:before:via-gray-800/10 before:to-transparent">
      <div className="container px-4 md:px-6">
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 items-center">
          <div className="flex flex-col justify-center space-y-4 animate-fade-in">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter text-gray-900 dark:text-white">
              La Compétition Vous Attend
              <span className="text-blue-500 block">ARENA</span>
            </h1>
            <p className="max-w-[600px] text-gray-500 dark:text-gray-400 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              Rejoignez la première plateforme de tournois Dream League Soccer créée par des fans Africains, pour les Africains.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/register">
                <Button>Commencer</Button>
              </Link>
              <Link to="/tournaments-info">
                <Button variant="outline">
                  Voir les Tournois
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative flex items-center justify-center">
            <div className="absolute w-2 h-4 bg-orange-500 rounded-full animate-[flame-sparkle_2.5s_ease-out_infinite]" style={{ top: '15%', left: '15%', animationDelay: '0s' }}></div>
            <div className="absolute w-3 h-5 bg-blue-500 rounded-full animate-[flame-sparkle_2.5s_ease-out_infinite]" style={{ top: '25%', left: '85%', animationDelay: '0.6s' }}></div>
            <div className="absolute w-2 h-3 bg-orange-500 rounded-full animate-[flame-sparkle_2.5s_ease-out_infinite]" style={{ top: '85%', left: '20%', animationDelay: '1.2s' }}></div>
            <div className="absolute w-3 h-6 bg-blue-500 rounded-full animate-[flame-sparkle_2.5s_ease-out_infinite]" style={{ top: '75%', left: '90%', animationDelay: '1.8s' }}></div>
            <img src="/Arena_whithout_background.png" alt="ARENA Logo" className="relative z-10 h-56 w-56" />
          </div>
        </div>

        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
          <div className="flex flex-col items-center text-center p-4 rounded-lg bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow animate-fade-in" style={{ animationDelay: "0.1s" }}>
            <Trophy className="h-10 w-10 text-orange-500 mb-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Prix Attractifs</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Jusqu'à 5M FCFA à gagner</p>
          </div>
          <div className="flex flex-col items-center text-center p-4 rounded-lg bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow animate-fade-in" style={{ animationDelay: "0.2s" }}>
            <Users className="h-10 w-10 text-blue-500 mb-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Communauté</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Connectez-vous avec des joueurs africains</p>
          </div>
          <div className="flex flex-col items-center text-center p-4 rounded-lg bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <Star className="h-10 w-10 text-orange-500 mb-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Parrainage</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Système de récompenses attractif</p>
          </div>
          <div className="flex flex-col items-center text-center p-4 rounded-lg bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow animate-fade-in" style={{ animationDelay: "0.4s" }}>
            <Award className="h-10 w-10 text-blue-500 mb-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Évolution</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Progressez de Esclave à Légende ASC </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
