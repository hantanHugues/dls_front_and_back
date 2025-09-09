import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

const GameRegistration = () => {
  const { category, gameId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [teamName, setTeamName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // This will be replaced by a real API call
  const handleRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Mock API call to check for team name
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock logic: check if team name is 'taken'
    if (teamName.toLowerCase() === 'taken') {
      setError('Ce nom d\'équipe est déjà pris. Veuillez en choisir un autre.');
      setIsLoading(false);
    } else {
      toast({
        title: 'Inscription réussie !',
        description: `Bienvenue dans l'arène ${gameId}, ${teamName} !`,
      });
      // Redirect to the game's dashboard or tournament list
      navigate(`/dashboard?game=${gameId}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-50 text-gray-800">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-8 w-full max-w-md"
      >
        <h1 className="text-4xl font-bold mb-2 text-gray-900">Rejoindre l'Arène</h1>
        <p className="text-lg text-gray-600">Inscrivez votre équipe pour <span className="font-semibold text-arena-blue">{gameId}</span></p>
      </motion.div>

      <motion.form
        onSubmit={handleRegistration}
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="w-full max-w-md p-8 rounded-2xl border border-gray-200 bg-white shadow-lg"
      >
        <div className="mb-6">
          <label htmlFor="teamName" className="block text-lg font-medium mb-2 text-gray-700">Nom de votre équipe</label>
          <Input
            id="teamName"
            type="text"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            placeholder="Ex: Les Champions"
            required
            className="bg-white border-gray-300 focus:ring-arena-blue"
          />
          {error && <p className="text-red-600 mt-2">{error}</p>}
        </div>
        <Button type="submit" className="w-full bg-arena-blue hover:bg-arena-blue/90 text-white font-bold text-lg" disabled={isLoading}>
          {isLoading ? 'Inscription...' : 'Valider'}
        </Button>
      </motion.form>
    </div>
  );
};

export default GameRegistration;
