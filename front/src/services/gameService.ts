import api from './api';

export interface Game {
  _id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
}

const getGames = async (): Promise<Game[]> => {
  const response = await api.get('/games');
  return response.data;
};

export const gameService = {
  getGames,
};
