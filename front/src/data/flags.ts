export interface Flag {
  id: string;
  name: string;
  description: string;
  price: number; 
  backgroundType: 'gradient' | 'image' | 'mixed' | 'animated';
  gradientFrom?: string;
  gradientTo?: string;
  imageUrl?: string; 
  overlayOpacity?: number;
  isAnimated?: boolean;
  animationUrl?: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  isNew?: boolean;
  isPopular?: boolean;
  category: 'gradient' | 'pattern' | 'sports' | 'abstract' | 'country' | 'special' | 'animated';
}

// Les flags de l'utilisateur - ceux qu'il a déjà achetés
// Ceci sera remplacé par un appel API au backend plus tard
export const userFlags: string[] = ['flag-001'];

// Flags disponibles à l'achat - optimisés pour une bonne qualité visuelle
// et compatibles avec le format d'affichage du profil
export const flags: Flag[] = [
  {
    id: 'flag-001',
    name: 'Dégradé Violet-Bleu',
    description: 'Un dégradé élégant de violet à bleu, le look par défaut de l\'application.',
    price: 500,
    backgroundType: 'gradient',
    gradientFrom: 'indigo-600',
    gradientTo: 'purple-700',
    rarity: 'common',
    category: 'gradient',
  },
  {
    id: 'flag-002',
    name: 'Nuit Étoilée',
    description: 'Un magnifique ciel nocturne avec des étoiles scintillantes.',
    price: 1000,
    backgroundType: 'mixed',
    gradientFrom: 'indigo-900',
    gradientTo: 'purple-900',
    imageUrl: 'https://images.unsplash.com/photo-1475274047050-1d0c0975c63e?q=80&w=1280&fit=crop',
    overlayOpacity: 0.4,
    rarity: 'rare',
    category: 'abstract',
    isPopular: true
  },
  {
    id: 'flag-animated-001',
    name: 'Vagues Animées',
    description: 'Un arrière-plan animé avec des vagues fluides en mouvement.',
    price: 2500,
    backgroundType: 'animated',
    isAnimated: true,
    animationUrl: 'https://i.giphy.com/media/xT8qBfjJhOmNPTVWU0/giphy.webp',
    gradientFrom: 'blue-600',
    gradientTo: 'purple-700',
    overlayOpacity: 0.3,
    rarity: 'epic',
    category: 'animated',
    isNew: true,
    isPopular: true
  },
  {
    id: 'flag-003',
    name: 'Champion de Football',
    description: 'Pour les véritables champions du football.',
    price: 1200,
    backgroundType: 'mixed',
    gradientFrom: 'green-700',
    gradientTo: 'green-900',
    imageUrl: 'https://images.unsplash.com/photo-1508098682722-e99c643e7f0b?q=80&w=1280&fit=crop',
    overlayOpacity: 0.3,
    rarity: 'rare',
    category: 'sports',
  },
  {
    id: 'flag-004',
    name: 'Galaxie Infinie',
    description: 'Une vue spectaculaire sur l\'espace profond et ses galaxies lointaines.',
    price: 2000,
    backgroundType: 'mixed',
    gradientFrom: 'blue-900',
    gradientTo: 'purple-900',
    imageUrl: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=1280&fit=crop',
    overlayOpacity: 0.3,
    rarity: 'epic',
    category: 'abstract',
    isNew: true,
    isPopular: true
  },
  {
    id: 'flag-005',
    name: 'Drapeau du Bénin',
    description: 'Représentez votre pays avec fierté.',
    price: 800,
    backgroundType: 'mixed',
    gradientFrom: 'green-600',
    gradientTo: 'yellow-500',
    imageUrl: 'https://images.unsplash.com/photo-1489493887464-892be6d1daae?q=80&w=1280&fit=crop',
    overlayOpacity: 0.3,
    rarity: 'common',
    category: 'country'
  },
  {
    id: 'flag-006',
    name: 'Luxe Doré',
    description: 'Un dégradé luxueux de tons dorés pour un profil premium.',
    price: 3000,
    backgroundType: 'gradient',
    gradientFrom: 'yellow-400',
    gradientTo: 'amber-600',
    rarity: 'legendary',
    category: 'special',
    isPopular: true
  },
  {
    id: 'flag-007',
    name: 'Vagues Océaniques',
    description: 'La sérénité des vagues de l\'océan pour un profil apaisant.',
    price: 1500,
    backgroundType: 'mixed',
    gradientFrom: 'blue-400',
    gradientTo: 'blue-700',
    imageUrl: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?q=80&w=1280&fit=crop',
    overlayOpacity: 0.3,
    rarity: 'rare',
    category: 'abstract'
  },
  {
    id: 'flag-008',
    name: 'Dégradé Vert-Émeraude',
    description: 'Un magnifique dégradé de tons verts inspiré de la nature.',
    price: 1000,
    backgroundType: 'gradient',
    gradientFrom: 'green-400',
    gradientTo: 'emerald-700',
    rarity: 'common',
    category: 'gradient'
  },
  {
    id: 'flag-009',
    name: 'Basketball',
    description: 'Pour les passionnés de basketball.',
    price: 1200,
    backgroundType: 'mixed',
    gradientFrom: 'orange-500',
    gradientTo: 'red-700',
    imageUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=1280&fit=crop',
    overlayOpacity: 0.3,
    rarity: 'rare',
    category: 'sports'
  },
  {
    id: 'flag-010',
    name: 'Dégradé Rose-Pourpre',
    description: 'Un dégradé élégant et dynamique de rose à pourpre.',
    price: 1000,
    backgroundType: 'gradient',
    gradientFrom: 'pink-400',
    gradientTo: 'purple-700',
    rarity: 'common',
    category: 'gradient'
  },
  {
    id: 'flag-011',
    name: 'Sénégal',
    description: 'Affichez les couleurs du Sénégal sur votre profil.',
    price: 800,
    backgroundType: 'mixed',
    gradientFrom: 'green-600',
    gradientTo: 'green-700',
    imageUrl: 'https://images.unsplash.com/photo-1516733725897-1aa73b87c8e8?q=80&w=1280&fit=crop',
    overlayOpacity: 0.3,
    rarity: 'common',
    category: 'country'
  },
  {
    id: 'flag-012',
    name: 'Champion Premium',
    description: 'Une bannière exclusive pour les vrais champions.',
    price: 5000,
    backgroundType: 'mixed',
    gradientFrom: 'amber-400',
    gradientTo: 'red-700',
    imageUrl: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=1280&fit=crop',
    overlayOpacity: 0.3,
    rarity: 'legendary',
    category: 'special',
    isNew: true
  },
  {
    id: 'flag-animated-002',
    name: 'Particules Cosmiques',
    description: 'Des particules lumineuses qui dansent dans l\'espace.',
    price: 3000,
    backgroundType: 'animated',
    isAnimated: true,
    animationUrl: 'https://i.giphy.com/media/l378w1ftTEhgHLlfi/giphy.webp',
    gradientFrom: 'indigo-800',
    gradientTo: 'purple-900',
    overlayOpacity: 0.4,
    rarity: 'epic',
    category: 'animated'
  },
  {
    id: 'flag-animated-003',
    name: 'Aurore Boréale',
    description: 'Une magnifique aurore boréale en mouvement sur votre profil.',
    price: 3500,
    backgroundType: 'animated',
    isAnimated: true,
    animationUrl: 'https://i.giphy.com/media/3ov9jZ0V6gOO0yzF9m/giphy.webp',
    gradientFrom: 'green-400',
    gradientTo: 'blue-800',
    overlayOpacity: 0.3,
    rarity: 'epic',
    category: 'animated',
    isNew: true
  },
  {
    id: 'flag-animated-004',
    name: 'Vortex Doré',
    description: 'Un vortex doré scintillant réservé aux joueurs d\'élite.',
    price: 8000,
    backgroundType: 'animated',
    isAnimated: true,
    animationUrl: 'https://i.giphy.com/media/xUA7aXQ3lRNwehSqoo/giphy.webp',
    gradientFrom: 'amber-500',
    gradientTo: 'yellow-300',
    overlayOpacity: 0.2,
    rarity: 'legendary',
    category: 'animated',
    isPopular: true
  }
];
