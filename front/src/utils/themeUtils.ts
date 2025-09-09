/**
 * Classes CSS standardisées pour le thème sombre/clair
 * Utilisez ces constantes pour assurer la cohérence à travers l'application
 */

export const themeClasses = {
  // Backgrounds principaux
  background: {
    primary: 'bg-white dark:bg-gray-900',
    secondary: 'bg-gray-50 dark:bg-gray-800',
    tertiary: 'bg-gray-100 dark:bg-gray-700',
    accent: 'bg-gray-200 dark:bg-gray-600',
  },

  // Textes
  text: {
    primary: 'text-gray-900 dark:text-gray-100',
    secondary: 'text-gray-700 dark:text-gray-300',
    muted: 'text-gray-500 dark:text-gray-400',
    disabled: 'text-gray-400 dark:text-gray-500',
  },

  // Bordures
  border: {
    primary: 'border-gray-200 dark:border-gray-700',
    secondary: 'border-gray-300 dark:border-gray-600',
    accent: 'border-gray-400 dark:border-gray-500',
  },

  // Cards
  card: {
    default: 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700',
    elevated: 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-lg',
    disabled: 'bg-gray-100 dark:bg-gray-700 border-gray-200 dark:border-gray-600 opacity-70',
  },

  // Inputs et form elements
  input: {
    default: 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100',
    focus: 'focus:border-arena-blue focus:ring-arena-blue',
  },

  // Hover states
  hover: {
    background: 'hover:bg-gray-100 dark:hover:bg-gray-800',
    backgroundAccent: 'hover:bg-gray-200 dark:hover:bg-gray-700',
  },
};

/**
 * Fonction utilitaire pour combiner les classes de thème
 * @param baseClasses - Classes de base
 * @param themeKey - Clé du thème à appliquer
 * @param additionalClasses - Classes supplémentaires
 */
export const withTheme = (
  baseClasses: string,
  themeKey: keyof typeof themeClasses,
  subKey?: string,
  additionalClasses?: string
): string => {
  const themeClass = subKey 
    ? themeClasses[themeKey]?.[subKey as keyof typeof themeClasses[typeof themeKey]]
    : themeClasses[themeKey];
  
  return [baseClasses, themeClass, additionalClasses].filter(Boolean).join(' ');
};

/**
 * Classes communes pour les éléments récurrents
 */
export const commonThemeClasses = {
  page: 'min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100',
  container: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700',
  loadingScreen: 'flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900',
  activityItem: 'flex items-center gap-4 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer',
} as const;
