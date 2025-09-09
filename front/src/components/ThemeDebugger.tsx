import { useEffect, useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

/**
 * Composant de débogage pour diagnostiquer les problèmes de thème
 * À utiliser temporairement pour identifier les problèmes
 */
export const ThemeDebugger = () => {
  const { theme } = useTheme();
  const [domTheme, setDomTheme] = useState<string>('');

  useEffect(() => {
    const checkDomTheme = () => {
      const root = document.documentElement;
      const hasLight = root.classList.contains('light');
      const hasDark = root.classList.contains('dark');
      
      if (hasLight && hasDark) {
        setDomTheme('both (conflict!)');
      } else if (hasLight) {
        setDomTheme('light');
      } else if (hasDark) {
        setDomTheme('dark');
      } else {
        setDomTheme('none');
      }
    };

    checkDomTheme();
    
    // Observer les changements de classe sur l'élément racine
    const observer = new MutationObserver(checkDomTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });

    return () => observer.disconnect();
  }, []);

  // Seulement en mode développement
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: '10px',
      right: '10px',
      background: 'rgba(0,0,0,0.8)',
      color: 'white',
      padding: '8px 12px',
      borderRadius: '4px',
      fontSize: '12px',
      zIndex: 9999,
      fontFamily: 'monospace'
    }}>
      Theme Context: {theme} | DOM: {domTheme}
      {theme !== domTheme && ' ⚠️ MISMATCH!'}
    </div>
  );
};
