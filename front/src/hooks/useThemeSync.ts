import { useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

/**
 * Hook pour forcer la synchronisation du thème avec le DOM
 * Utile pour s'assurer que le thème est correctement appliqué après la navigation
 */
export const useThemeSync = () => {
  const { theme } = useTheme();

  useEffect(() => {
    // Force la synchronisation du thème avec le DOM
    const root = document.documentElement;
    
    // Supprimer toutes les classes de thème
    root.classList.remove('light', 'dark');
    
    // Ajouter la classe de thème appropriée
    root.classList.add(theme);
    
    // Forcer un re-render du body pour que les styles CSS soient appliqués
    document.body.style.display = 'none';
    document.body.offsetHeight; // Trigger reflow
    document.body.style.display = '';
    
  }, [theme]);

  return theme;
};
