import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
// Import du logo
import logoSPAT from '../assets/images/logos/logo_spat.jpg';

const Sidebar = ({ userRole }) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const menuItems = {
    ADMIN_RH: [
      { path: '/admin/dashboard', label: 'Dashboard', icon: 'dashboard' },
      { path: '/admin/users', label: 'Utilisateurs', icon: 'users' },
      { path: '/admin/contrats', label: 'Contrats', icon: 'contrats' },
      { path: '/admin/service', label: 'Services', icon: 'services' },
      { path: '/admin/conges', label: 'Congés', icon: 'conges' },
      { path: '/admin/stage', label: 'Stages', icon: 'stages' },
      { path: '/admin/attestations', label: 'Attestations', icon: 'attestations' },
      { path: '/admin/rapports', label: 'Rapports', icon: 'rapports' },
    ],
    SALARIE: [
      { path: '/salarie/dashboard', label: 'Dashboard', icon: 'dashboard' },
      { path: '/salarie/profil', label: 'Mon Profil', icon: 'profil' },
      { path: '/salarie/conges', label: 'Mes Congés', icon: 'conges' },
      { path: '/salarie/messtagesencadres', label: 'Mes Stages Encadrés', icon: 'encadrement' },
      { path: '/salarie/mesrapportsencadres', label: 'Mes Rapports Encadrés', icon: 'rapports' },
      { path: '/salarie/attestations', label: 'Mes Attestations', icon: 'attestations' },
      { path: '/salarie/contrats', label: 'Mes Contrats', icon: 'contrats' },
    ],
    STAGIAIRE: [
      { path: '/stagiaire/dashboard', label: 'Dashboard', icon: 'dashboard' },
      { path: '/stagiaire/profil', label: 'Mon Profil', icon: 'profil' },
      { path: '/stagiaire/monstage', label: 'Mon Stage', icon: 'stages' },
            { path: '/stagiaire/rapports', label: 'Mes Rapports', icon: 'rapports' },
      { path: '/stagiaire/attestations', label: 'Mes Attestations', icon: 'attestations' },
    ]
  };

  // Fonction pour générer les icônes Tailwind
  const getIcon = (iconName, isActive = false) => {
    const iconClass = `w-6 h-6 ${isActive ? 'text-blue-700' : 'text-gray-600'}`;
    
    switch(iconName) {
      case 'dashboard':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10" />
          </svg>
        );
      case 'users':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
          </svg>
        );
      case 'contrats':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        );
      case 'services':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 8v-5m0 5h4" />
          </svg>
        );
      case 'encadrement':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'conges':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        );
      case 'stages':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
          </svg>
        );
      case 'attestations':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        );
      case 'rapports':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        );
      case 'profil':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        );
      default:
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" />
          </svg>
        );
    }
  };

  const items = menuItems[userRole] || [];

  // Composant du contenu de la sidebar
  const SidebarContent = () => (
    <>
      {/* Header avec logo */}
      <div className="p-6 border-b-2 border-gray-300 bg-white">
        <div className="flex items-center space-x-4">
          <div className="flex-shrink-0">
            <div className="bg-white p-2 rounded-lg shadow-sm border border-gray-200">
              <img 
                src={logoSPAT} 
                alt="SPAT - Société du Port à Gestion Autonome de Toamasina" 
                className="h-12 w-auto object-contain"
                onError={(e) => {
                  e.target.style.display = 'none';
                  const fallback = e.target.parentNode;
                  fallback.innerHTML = `
                    <div class="text-blue-600 font-bold text-lg">SPAT</div>
                  `;
                }}
              />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-gray-900 truncate">GRH System</h1>
            <p className="text-sm text-gray-600 truncate">
              Société du Port à Gestion Autonome de Toamasina
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Navigation</h2>
          
          <nav className="space-y-2">
            {items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center space-x-4 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 border-r-4 border-blue-700 shadow-sm'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }`
                }
                onClick={() => setIsMobileOpen(false)}
              >
                {({ isActive }) => (
                  <>
                    {getIcon(item.icon, isActive)}
                    <span className="font-medium text-base">{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      {/* Footer avec rôle utilisateur */}
      <div className="p-6 border-t-2 border-gray-300 bg-gray-50">
        <div className="text-sm">
          <p className="font-semibold text-gray-700 mb-1">Connecté en tant que</p>
          <p className="text-gray-600 capitalize font-medium">
            {userRole === 'ADMIN_RH' ? 'Administrateur RH' : 
             userRole === 'SALARIE' ? 'Salarié' : 'Stagiaire'}
          </p>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Bouton menu mobile */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="p-3 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Overlay mobile */}
      {isMobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Desktop */}
      <div className="hidden lg:flex lg:w-80 lg:flex-col lg:fixed lg:inset-y-0 lg:z-30">
        <div className="flex flex-col flex-1 min-h-0 bg-white border-r-2 border-gray-300 shadow-lg">
          <SidebarContent />
        </div>
      </div>

      {/* Sidebar Mobile */}
      <div className={`
        lg:hidden fixed inset-y-0 left-0 z-40 w-80 transform transition-transform duration-300 ease-in-out
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col flex-1 h-full bg-white border-r-2 border-gray-300 shadow-2xl">
          <SidebarContent />
        </div>
      </div>

      {/* Espace pour le sidebar sur desktop */}
      <div className="hidden lg:block lg:w-80 flex-shrink-0" />
    </>
  );
};

export default Sidebar;