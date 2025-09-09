import React from 'react';
import { motion } from 'framer-motion';
import { Link, useParams } from 'react-router-dom';

// Mock data for games, to be replaced with API data later
const gamesByCategory = {
  sport: [
    {
      id: 'dls25',
      name: 'Dream League Soccer 2025',
      imageUrl: '/assets/dls_background.jpg',
      description: 'Le jeu de football mobile de référence.',
      isAvailable: true,
    },
    {
      id: 'fifa25',
      name: 'EA FC 25',
      imageUrl: '/assets/fifa_background.jpg',
      description: 'La simulation de football la plus populaire au monde.',
      isAvailable: false,
    },
  ],
  action: [],
  strategy: [],
};

const GameSelection = () => {
  const { category } = useParams();
  const safeCategory = category as keyof typeof gamesByCategory || 'sport';
  const games = gamesByCategory[safeCategory] || [];

  return (
    <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900">
      <div className="w-full flex flex-col items-center justify-center p-4 text-gray-800 dark:text-gray-100">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tighter mb-2 bg-clip-text text-transparent bg-gradient-to-r from-arena-blue to-arena-orange capitalize">
            Arène {category}
          </h1>
          <p className="text-lg md:text-xl text-gray-500 dark:text-gray-400">Choisissez votre champ de bataille.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">
          {games.map((game, index) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 * index }}
              className="h-full"
            >
              {game.isAvailable ? (
                <Link to={`/arena/${category}/${game.id}/register`} className="block h-full group">
                  <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-arena-blue transform hover:-translate-y-1 h-full flex flex-col">
                    <img src={game.imageUrl} alt={game.name} className="w-full h-48 object-cover" />
                    <div className="p-6 flex flex-col flex-grow">
                      <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-gray-100">{game.name}</h2>
                      <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 flex-grow">{game.description}</p>
                      <span className="font-semibold text-arena-blue group-hover:underline self-start">ENTRER DANS L'ARÈNE &rarr;</span>
                    </div>
                  </div>
                </Link>
              ) : (
                <div className="bg-gray-100 dark:bg-gray-700 rounded-2xl border border-gray-200 dark:border-gray-600 shadow-sm overflow-hidden h-full flex flex-col relative opacity-70 cursor-not-allowed">
                  <div className="absolute top-4 right-4 bg-gray-200 dark:bg-gray-600 text-gray-500 dark:text-gray-400 text-xs font-bold px-3 py-1 rounded-full z-10">Bientôt</div>
                  <img src={game.imageUrl} alt={game.name} className="w-full h-48 object-cover grayscale" />
                  <div className="p-6 flex flex-col flex-grow">
                    <h2 className="text-2xl font-bold mb-2 text-gray-500 dark:text-gray-400">{game.name}</h2>
                    <p className="text-gray-400 dark:text-gray-500 text-sm flex-grow">{game.description}</p>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GameSelection;
