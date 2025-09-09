import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Sun, Moon } from 'lucide-react';

export const AuthenticatedHeader = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="flex justify-end items-center p-4">
      <Button onClick={toggleTheme} variant="ghost" size="icon" className="text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700">
        {theme === 'light' ? <Moon className="h-6 w-6" /> : <Sun className="h-6 w-6" />}
        <span className="sr-only">Changer de thème</span>
      </Button>
    </header>
  );
};
