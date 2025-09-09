import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Trophy, User, BarChart2, AlertTriangle, Gift, Users, LineChart, Shield, Menu, LogOut, X, Sword, LayoutDashboard, UserCircle, Wallet, Medal, LayoutGrid, Sun, Moon } from "lucide-react";
import { Button } from "./ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { ConfirmDialog } from "./ui/confirm-dialog";

const menuSections = [
  {
    title: 'Arène',
    items: [
      { title: "Jouer", icon: <Sword className="h-5 w-5" />, href: "/modes" },
      { title: "Mes Tournois", icon: <Trophy className="h-5 w-5" />, href: "/tournaments" },
      { title: "Classement", icon: <BarChart2 className="h-5 w-5" />, href: "/leaderboard" },
    ]
  },
  {
    title: 'Espace Joueur',
    items: [
      { title: "Tableau de bord", icon: <LayoutGrid className="h-5 w-5" />, href: "/dashboard" },
      { title: "Profil", icon: <User className="h-5 w-5" />, href: "/profile" },
      { title: "Statistiques", icon: <LineChart className="h-5 w-5" />, href: "/statistics" },
      { title: "Portefeuille", icon: <Gift className="h-5 w-5" />, href: "/wallet" },
      { title: "Récompenses", icon: <Gift className="h-5 w-5" />, href: "/rewards" },
    ]
  },
  {
    title: 'Support & Communauté',
    items: [
      { title: "Soumissions", icon: <AlertTriangle className="h-5 w-5" />, href: "/disputes" },
      { title: "Parrainage", icon: <Users className="h-5 w-5" />, href: "/sponsorship" },
    ]
  }
];

export function AuthenticatedSidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth <= 768) {
        setIsOpen(false);
      } else {
        setIsOpen(true);
      }
    };

    // Vérifier au chargement
    handleResize();
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    logout();
    navigate('/');
    window.location.reload();
  };

  return (
    <>
      {/* Bouton hamburger visible uniquement sur mobile avec animation */}
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className={`md:hidden fixed top-4 left-4 z-50 p-2 rounded-full bg-white dark:bg-arena-gray-800 shadow-lg hover:shadow-xl transition-all duration-300 ${isOpen ? 'left-[250px]' : 'left-4'}`}
      >
        {isOpen ? 
          <X size={20} className="text-arena-blue" /> : 
          <Menu size={20} className="text-arena-blue" />
        }
      </button>

      {/* Overlay semi-transparent sur mobile quand la sidebar est ouverte */}
      {isOpen && isMobile && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 md:hidden transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div className={`
        fixed h-screen bg-white dark:bg-arena-gray-900 shadow-lg transition-all duration-300 ease-in-out z-40 
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} 
        ${isMobile ? 'w-[250px]' : 'w-64'} 
        border-r border-gray-200 dark:border-arena-gray-800
      `}>
        {/* Éléments décoratifs de flou */}
                        
        <div className="flex w-full flex-col overflow-y-auto h-full">
          <div className="flex h-20 items-center justify-center border-b border-gray-200 dark:border-arena-gray-800 px-5">
            <img src="/Arena_whithout_background.png" alt="ARENA Logo" className="h-12" />
          </div>
          
          {/* Profil utilisateur simplifié */}
          <div className="px-4 py-3">
            <div className="bg-gray-100 dark:bg-arena-gray-800 rounded-lg p-2">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-arena-blue flex items-center justify-center overflow-hidden">
                  {user?.avatar ? (
                    <img 
                      src={user.avatar} 
                      alt={`Avatar de ${user.username}`} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        console.error("Erreur de chargement de l'avatar dans la sidebar:", e);
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.parentElement.innerHTML = `<div class="flex items-center justify-center w-full h-full"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4 text-white"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg></div>`;
                      }}
                    />
                  ) : (
                  <User className="h-4 w-4 text-white" />
                  )}
                </div>
                <div className="ml-3">
                  <div className="text-gray-800 dark:text-white font-medium text-sm">{user?.username || 'Joueur'}</div>
                  <div className="text-indigo-600 text-xs">{user?.sponsorship?.level || 'Paysan ASC'}</div>
                </div>
              </div>
            </div>
          </div>
          
          <nav className="flex-1 space-y-4 px-4 py-6">
            {menuSections.map((section, sectionIndex) => (
              <div key={sectionIndex}>
                <h3 className="px-4 mb-2 text-xs font-semibold text-gray-400 dark:text-arena-gray-500 uppercase tracking-wider">{section.title}</h3>
                <div className="space-y-2">
                  {section.items.map((item, itemIndex) => {
                    const isActive = location.pathname === item.href;
                    return (
                      <Link
                        key={`${sectionIndex}-${itemIndex}`}
                        to={item.href}
                        className={`flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                          isActive
                            ? "bg-arena-blue/10 text-arena-blue font-semibold"
                            : "text-gray-600 dark:text-arena-gray-300 hover:bg-gray-100 dark:hover:bg-arena-gray-800"
                        }`}
                        onClick={() => isMobile && setIsOpen(false)}
                      >
                        {item.icon}
                        <span className="ml-4">{item.title}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
            {user?.role === 'validator' && (
              <div>
                <h3 className="px-4 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Validation</h3>
                <div className="space-y-2">
                  <Link
                    to="/validator-dashboard"
                    className={`flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                      location.pathname.startsWith('/validator-dashboard')
                        ? "bg-arena-blue/10 text-arena-blue font-semibold"
                        : "text-gray-600 dark:text-arena-gray-300 hover:bg-gray-100 dark:hover:bg-arena-gray-800"
                    }`}
                    onClick={() => isMobile && setIsOpen(false)}
                  >
                    <Shield className="h-5 w-5" />
                    <span className="ml-4">Espace Validateur</span>
                  </Link>
                </div>
              </div>
            )}
          </nav>
          
          {/* Bouton de déconnexion et toggle de thème */}
          <div className="px-3 py-4 border-t border-gray-200 dark:border-arena-gray-800 mt-auto space-y-2">
            {/* Toggle de thème */}
            <button
              onClick={toggleTheme}
              className="flex w-full items-center rounded-lg px-3 py-2 text-sm transition-all duration-200
                text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              <span className="ml-4">{theme === 'dark' ? 'Mode clair' : 'Mode sombre'}</span>
            </button>
            
            {/* Bouton de déconnexion */}
            <button
              onClick={handleLogout}
              className="flex w-full items-center rounded-lg px-3 py-2 text-sm transition-all duration-200
                text-red-600 dark:text-red-500 hover:bg-red-500/10"
            >
              <LogOut className="h-5 w-5" />
              <span className="ml-4">Déconnexion</span>
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={confirmLogout}
        title="Confirmer la déconnexion"
        description="Êtes-vous sûr de vouloir vous déconnecter ?"
        confirmText="Déconnexion"
      />
    </>
  );
}
