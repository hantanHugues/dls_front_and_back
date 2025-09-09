
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Menu, X, Sun, Moon } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const navLinkClasses = "text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-primary font-medium transition-colors";

  return (
    <header className="bg-white/30 dark:bg-gray-900/30 backdrop-blur-lg border-b border-white/20 dark:border-gray-800/50 sticky top-0 z-50">
      <div className="container flex items-center justify-between py-4">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative">
            <div className="absolute -inset-1.5 bg-gradient-to-r from-blue-500 to-orange-500 rounded-full blur-md group-hover:blur-lg transition-all duration-300 opacity-75 group-hover:opacity-100"></div>
            <img src="/Arena_whithout_background.png" alt="ARENA Logo" className="relative h-10" />
          </div>
          <span className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">ARENA</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <Link to="/" className={navLinkClasses}>Accueil</Link>
          <Link to="/tournaments-info" className={navLinkClasses}>Tournois</Link>
          <Link to="/sponsorship-info" className={navLinkClasses}>Parrainage</Link>
          <Link to="/about" className={navLinkClasses}>À propos</Link>
        </nav>

        {/* Auth Buttons & Theme Toggle */}
        <div className="hidden md:flex items-center gap-4">
          <Link to="/login">
            <Button variant="outline">
              Se connecter
            </Button>
          </Link>
          <Link to="/register">
            <Button>S'inscrire</Button>
          </Link>
          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun className="h-6 w-6 text-accent" /> : <Moon className="h-6 w-6 text-primary" />}
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <button className="md:hidden text-gray-900 dark:text-white" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-t border-white/20 dark:border-gray-800/50 py-4 animate-fade-in">
          <nav className="container flex flex-col space-y-4">
            <Link to="/" className={navLinkClasses} onClick={() => setIsMenuOpen(false)}>Accueil</Link>
            <Link to="/tournaments-info" className={navLinkClasses} onClick={() => setIsMenuOpen(false)}>Tournois</Link>
            <Link to="/sponsorship-info" className={navLinkClasses} onClick={() => setIsMenuOpen(false)}>Parrainage</Link>
            <Link to="/about" className={navLinkClasses} onClick={() => setIsMenuOpen(false)}>À propos</Link>
            <div className="flex flex-col gap-2 pt-2">
              <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                <Button variant="outline" className="w-full">
                  Se connecter
                </Button>
              </Link>
              <Link to="/register" onClick={() => setIsMenuOpen(false)}>
                <Button className="w-full">S'inscrire</Button>
              </Link>
              <Button variant="ghost" onClick={() => { toggleTheme(); setIsMenuOpen(false); }} className="mt-2 flex items-center justify-center gap-2">
                {theme === 'dark' ? <Sun className="h-6 w-6 text-accent" /> : <Moon className="h-6 w-6 text-primary" />}
                <span>Changer de thème</span>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
