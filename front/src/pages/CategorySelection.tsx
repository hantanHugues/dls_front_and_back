import React from 'react';
import { motion } from 'framer-motion';
import { Gamepad2, Swords, BrainCircuit } from 'lucide-react';
import { Link } from 'react-router-dom';

const categories = [
  {
    name: 'SPORT',
    description: 'Affrontez d\'autres joueurs dans des compétitions sportives.',
    icon: Gamepad2,
    path: '/arena/sport',
    isAvailable: true,
  },
  {
    name: 'STRATÉGIE',
    description: 'Prouvez votre génie tactique dans des jeux de stratégie complexes.',
    icon: BrainCircuit,
    path: '#',
    isAvailable: false,
  },
  {
    name: 'COMBAT',
    description: 'Montrez votre force dans des arènes de combat intenses.',
    icon: Swords,
    path: '#',
    isAvailable: false,
  },
];

const CategorySelection = () => {
  return (
    <div className="min-h-screen w-full bg-gray-50">
      <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 text-gray-800">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tighter mb-2 bg-clip-text text-transparent bg-gradient-to-r from-arena-blue to-arena-orange">
            Choisissez votre Arène
          </h1>
          <p className="text-lg md:text-xl text-gray-500">Chaque catégorie a ses propres règles et défis.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl">
          {categories.map((category, index) => (
            <motion.div
              key={category.name}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 * index }}
              className="h-full"
            >
              {category.isAvailable ? (
                <Link to={category.path} className="block h-full group">
                  <div className={`h-full p-8 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm transition-all duration-300 hover:border-arena-blue hover:shadow-lg transform hover:-translate-y-1 flex flex-col items-center text-center bg-white dark:bg-gray-800`}>
                    <category.icon className="h-20 w-20 mb-6 text-arena-blue transition-all duration-300 group-hover:scale-110" />
                    <h2 className="text-3xl font-bold mb-3 text-gray-900">{category.name}</h2>
                    <p className="text-gray-600 flex-grow">{category.description}</p>
                  </div>
                </Link>
              ) : (
                <div className="relative h-full p-8 rounded-2xl border border-gray-200 shadow-sm flex flex-col items-center text-center bg-gray-100 cursor-not-allowed opacity-70">
                  <div className="absolute top-4 right-4 bg-gray-200 text-gray-500 text-xs font-bold px-3 py-1 rounded-full">
                    Bientôt
                  </div>
                  <category.icon className="h-20 w-20 mb-6 text-gray-400" />
                  <h2 className="text-3xl font-bold mb-3 text-gray-500">{category.name}</h2>
                  <p className="text-gray-400 flex-grow">{category.description}</p>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategorySelection;
