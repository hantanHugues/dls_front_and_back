import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { gameService, Game } from '../services/gameService';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Sun, Moon, ShieldCheck, ShieldOff } from 'lucide-react';

const Arena = () => {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchGames = async () => {
      try {
        const gamesData = await gameService.getGames();
        setGames(gamesData);
      } catch (err) {
        setError('Impossible de charger les arènes.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchGames();
  }, []);

  const cardVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.5,
        ease: 'easeOut',
      },
    }),
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
        <Loader2 className="h-16 w-16 animate-spin text-arena-blue" />
      </div>
    );
  }

  if (error) {
    return <div className="text-center text-red-500 mt-10 text-xl">{error}</div>;
  }

  return (
    <>
      <motion.div 
        className="text-center mb-12 md:mb-16"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
      >
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-arena-blue to-arena-orange pb-2">
          L'Arène Vous Attend
        </h1>
        <p className="mt-4 text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
          Chaque jeu est un nouveau défi. Choisissez votre discipline et prouvez votre valeur.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {games.map((game, i) => (
          <motion.div
            key={game._id}
            custom={i}
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            whileHover={{ y: -8, scale: 1.02, boxShadow: '0px 20px 30px rgba(0, 0, 0, 0.1)' }}
            className="h-full"
          >
            <Card className={`overflow-hidden h-full flex flex-col rounded-xl shadow-sm transition-all duration-300 border border-gray-200 dark:border-gray-700 hover:border-arena-blue hover:shadow-lg transform hover:-translate-y-1 ${game.isActive ? 'bg-white dark:bg-gray-800' : 'bg-gray-100 dark:bg-gray-700'}`}>
              <div className="relative">
                <img src={game.image} alt={game.name} className={`w-full h-52 object-cover ${!game.isActive ? 'grayscale' : ''}`} />
                <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${game.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {game.isActive ? <ShieldCheck className="h-4 w-4"/> : <ShieldOff className="h-4 w-4"/>}
                  {game.isActive ? 'Ouvert' : 'Fermé'}
                </div>
              </div>
              <CardContent className="p-5 flex-grow flex flex-col">
                <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-gray-100">{game.name}</h2>
                <p className="text-gray-600 dark:text-gray-300 flex-grow mb-4 text-sm">{game.description}</p>
                <Link to={`/dashboard?gameId=${game._id}&gameName=${encodeURIComponent(game.name)}`} className="mt-auto">
                  <Button 
                    className={`w-full font-bold text-base py-3 rounded-lg transition-all duration-300 ${game.isActive ? 'bg-arena-blue hover:bg-arena-blue/90 text-white' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                    disabled={!game.isActive}
                    aria-label={`Entrer dans l'arène ${game.name}`}
                  >
                    Entrer
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </>
  );
};

export default Arena;
