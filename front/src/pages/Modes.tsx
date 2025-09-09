import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Swords, Crown, Star, Users, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const modes = [
  {
    name: 'ARÈNE',
    description: 'Participez à des tournois officiels organisés par ARENA et grimpez dans le classement.',
    icon: Crown,
    path: '/arena/categories',
    color: 'from-purple-500/20 to-indigo-600/20 dark:from-purple-400/30 dark:to-indigo-500/30',
    borderColor: 'border-purple-200 dark:border-purple-700',
    iconColor: 'text-purple-600 dark:text-purple-400',
    isAvailable: true,
    stats: '120+ tournois actifs',
    reward: '💰 Récompenses garanties'
  },
  {
    name: 'ARÈNE LIBRE',
    description: 'Créez et gérez vos propres tournois. Invitez vos amis et la communauté.',
    icon: Shield,
    path: '#',
    color: 'from-green-500/20 to-teal-600/20 dark:from-green-400/30 dark:to-teal-500/30',
    borderColor: 'border-green-200 dark:border-green-700',
    iconColor: 'text-green-600 dark:text-green-400',
    isAvailable: false,
    stats: 'Bientôt disponible',
    reward: '🎮 Tournois personnalisés'
  },
  {
    name: 'VERSUS',
    description: 'Défiez d\'autres joueurs en 1v1 pour des confrontations rapides et intenses.',
    icon: Swords,
    path: '#',
    color: 'from-red-500/20 to-orange-600/20 dark:from-red-400/30 dark:to-orange-500/30',
    borderColor: 'border-red-200 dark:border-red-700',
    iconColor: 'text-red-600 dark:text-red-400',
    isAvailable: false,
    stats: 'En développement',
    reward: '⚔️ Duels instantanés'
  },
];

const Modes = () => {
  return (
    <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900">
      <div className="w-full flex flex-col items-center justify-center p-4 sm:p-6 md:p-8 text-gray-800 dark:text-gray-100">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12 md:mb-16"
        >
          <div className="relative mb-6">
            <div className="absolute -inset-1 bg-gradient-to-r from-arena-blue to-arena-orange rounded-full blur-xl opacity-30"></div>
            <div className="relative bg-white dark:bg-gray-800 rounded-full p-4 mx-auto w-20 h-20 flex items-center justify-center border border-gray-200 dark:border-gray-700">
              <Crown className="h-10 w-10 text-arena-blue" />
            </div>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tighter mb-4 bg-clip-text text-transparent bg-gradient-to-r from-arena-blue to-arena-orange">
            Bienvenue dans l'Arène
          </h1>
          <p className="text-lg md:text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            Choisissez votre mode de jeu et montrez vos talents dans l'arène digitale
          </p>
        </motion.div>

        <div className="w-full max-w-7xl mx-auto space-y-8">
          {/* Mode Principal - ARÈNE */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Link to={modes[0].path} className="block">
              <Card className="group relative bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg hover:shadow-xl transition-all duration-300 hover:border-arena-blue transform hover:-translate-y-2 overflow-hidden">
                <div className={`absolute inset-0 bg-gradient-to-br ${modes[0].color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
                <CardContent className="relative p-8 md:p-10">
                  <div className="flex flex-col lg:flex-row items-center lg:items-start space-y-6 lg:space-y-0 lg:space-x-8">
                    <div className="relative">
                      <div className="absolute -inset-2 bg-gradient-to-r from-purple-400 to-indigo-500 rounded-full blur-md opacity-50"></div>
                      <div className="relative bg-white dark:bg-gray-800 rounded-full p-6 border border-gray-200 dark:border-gray-700">
                        <Crown className="h-16 w-16 text-arena-blue transition-transform duration-300 group-hover:scale-110" />
                      </div>
                    </div>
                    
                    <div className="flex-1 text-center lg:text-left">
                      <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                        ARÈNE OFFICIELLE
                      </h2>
                      <p className="text-gray-600 dark:text-gray-300 text-lg mb-6 max-w-3xl">
                        Participez à des tournois organisés par ARENA, gagnez des récompenses exceptionnelles 
                        et grimpez dans le classement mondial pour devenir une légende.
                      </p>
                      
                      <div className="flex flex-wrap justify-center lg:justify-start gap-4 mb-6">
                        <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-full">
                          <Users className="h-4 w-4 text-arena-blue" />
                          <span className="text-sm font-medium">120+ tournois actifs</span>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-full">
                          <Star className="h-4 w-4 text-arena-orange" />
                          <span className="text-sm font-medium">Récompenses garanties</span>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-full">
                          <Calendar className="h-4 w-4 text-green-500" />
                          <span className="text-sm font-medium">Disponible 24/7</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="absolute top-4 right-4">
                      <span className="bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-300 text-xs font-bold py-2 px-4 rounded-full flex items-center gap-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        Disponible
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>

          {/* Autres Modes */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {modes.slice(1).map((mode, index) => (
              <motion.div
                key={mode.name}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 + index * 0.1 }}
              >
                <Card className={`group relative h-full border-2 ${mode.borderColor} bg-white dark:bg-gray-800 shadow-md hover:shadow-lg transition-all duration-300 ${!mode.isAvailable ? 'opacity-75' : ''}`}>
                  <CardContent className="p-6 h-full flex flex-col">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-3 rounded-xl bg-gradient-to-br ${mode.color} border ${mode.borderColor}`}>
                        <mode.icon className={`h-8 w-8 ${mode.iconColor}`} />
                      </div>
                      <span className={`text-xs font-bold py-1 px-3 rounded-full ${
                        mode.isAvailable 
                          ? 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-300'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                      }`}>
                        {mode.isAvailable ? 'Disponible' : 'Bientôt'}
                      </span>
                    </div>
                    
                    <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                      {mode.name}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 flex-1">
                      {mode.description}
                    </p>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <div className={`w-2 h-2 rounded-full ${mode.isAvailable ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                        <span className="text-gray-600 dark:text-gray-400">{mode.stats}</span>
                      </div>
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {mode.reward}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modes;
