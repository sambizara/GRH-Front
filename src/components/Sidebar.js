import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import api from '../api/axiosConfig';

const Sidebar = ({ userRole }) => {
  const [notificationCounts, setNotificationCounts] = useState({
    CONGE: 0,
    STAGE: 0,
    ATTESTATION: 0,
    RAPPORT: 0,
    UTILISATEUR: 0,
    CONTRAT: 0,
    AUTRE: 0,
    total: 0
  });

  // Récupérer les compteurs de notifications
  // Récupérer les compteurs de notifications
useEffect(() => {
  let isMounted = true;

  const fetchNotificationCounts = async () => {
    try {
      const response = await api.get('/notifications/counts');
      if (isMounted && response.data) {
        setNotificationCounts(response.data.counts || response.data);
      }
    } catch (error) {
      if (error.response?.status === 404) {
        console.log('Endpoint /notifications/counts non disponible, utilisation des counts simulés');
      } else {
        console.error('Erreur lors du chargement des compteurs de notifications:', error);
      }
      
      // Fallback: générer des compteurs simulés basés sur le rôle
      if (isMounted) {
        setNotificationCounts(generateFallbackCounts(userRole));
      }
    }
  };

  // Fonction de fallback améliorée
  const generateFallbackCounts = (role) => {
    const baseCounts = {
      CONGE: 0,
      STAGE: 0,
      ATTESTATION: 0,
      RAPPORT: 0,
      UTILISATEUR: 0,
      CONTRAT: 0,
      AUTRE: 0,
      total: 0
    };

    if (role === 'ADMIN_RH') {
      baseCounts.CONGE = 2; // Exemple: 2 congés en attente
      baseCounts.RAPPORT = 1; // Exemple: 1 rapport en attente
    } else if (role === 'SALARIE') {
      baseCounts.STAGE = 1; // Exemple: 1 stage à encadrer
    } else if (role === 'STAGIAIRE') {
      baseCounts.RAPPORT = 1; // Exemple: 1 rapport à compléter
    }

    // Calcul du total
    baseCounts.total = Object.values(baseCounts).reduce((sum, count) => 
      typeof count === 'number' ? sum + count : sum, 0
    );

    return baseCounts;
  };

  fetchNotificationCounts();
  
  // Réduire le polling à 60 secondes pour éviter trop de requêtes
  const interval = setInterval(fetchNotificationCounts, 60000);

  return () => {
    isMounted = false;
    clearInterval(interval);
  };
}, [userRole]);

  const menuItems = {
    ADMIN_RH: [
      { path: '/admin/dashboard', label: 'Dashboard', icon: '📊', notification: 0 },
      { path: '/admin/users', label: 'Utilisateurs', icon: '👥', notification: notificationCounts.UTILISATEUR },
      { path: '/admin/contrats', label: 'Contrats', icon: '📝', notification: notificationCounts.CONTRAT },
      { path: '/admin/service', label: 'Services', icon: '🏢', notification: 0 },
      { path: '/admin/conges', label: 'Congés', icon: '🌴', notification: notificationCounts.CONGE },
      { path: '/admin/stage', label: 'Stages', icon: '🎓', notification: notificationCounts.STAGE },
      { path: '/admin/attestations', label: 'Attestations', icon: '📄', notification: notificationCounts.ATTESTATION },
      { path: '/admin/rapports', label: 'Rapports', icon: '📈', notification: notificationCounts.RAPPORT },
    ],
    SALARIE: [
      { path: '/salarie/dashboard', label: 'Dashboard', icon: '📊', notification: 0 },
      { path: '/salarie/profil', label: 'Mon Profil', icon: '👤', notification: 0 },
      { path: '/salarie/conges', label: 'Mes Congés', icon: '🌴', notification: notificationCounts.CONGE },
      { path: '/salarie/messtagesencadres', label: 'Mes Stages Encadrés', icon: '⏰', notification: notificationCounts.STAGE },
      { path: '/salarie/rapportsEncadres', label: 'Mes Rapports Encadrés', icon: '📈', notification: notificationCounts.RAPPORT },
      { path: '/salarie/attestations', label: 'Mes Attestations', icon: '📄', notification: notificationCounts.ATTESTATION },
      { path: '/salarie/contrats', label: 'Mes Contrats', icon: '📝', notification: notificationCounts.CONTRAT },
    ],
    STAGIAIRE: [
      { path: '/stagiaire/dashboard', label: 'Dashboard', icon: '📊', notification: 0 },
      { path: '/stagiaire/profil', label: 'Mon Profil', icon: '👤', notification: 0 },
      { path: '/stagiaire/monstage', label: 'Mon Stage', icon: '🎓', notification: notificationCounts.STAGE },
      { path: '/stagiaire/attestations', label: 'Mes Attestations', icon: '📄', notification: notificationCounts.ATTESTATION },
      { path: '/stagiaire/rapports', label: 'Mes Rapports', icon: '📈', notification: notificationCounts.RAPPORT },
    ]
  };

  const getIcon = (iconName, isActive = false) => {
    const iconClass = `w-5 h-5 ${isActive ? 'text-blue-700' : 'text-gray-600'}`;
    // Simplification pour utiliser un span pour emoji
    return <span className={iconClass}>{iconName}</span>;
  };

  const NotificationBadge = ({ count }) => {
    if (!count || count === 0) return null;
    
    return (
      <span className="bg-red-500 text-white text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5 ml-auto animate-pulse shadow-sm">
        {count > 99 ? '99+' : count}
      </span>
    );
  };

  const items = menuItems[userRole] || [];

  return (
    <div className="w-64 bg-white shadow-sm border-r border-gray-200 h-full flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Navigation</h2>
        {notificationCounts.total > 0 && (
          <div className="mt-2 flex items-center text-sm text-gray-600">
            <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
              {notificationCounts.total} notification(s)
            </span>
          </div>
        )}
      </div>
      
      <nav className="px-4 space-y-2 flex-1 py-4">
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 group relative ${
                isActive 
                  ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700 shadow-sm' 
                  : 'text-gray-700 hover:bg-gray-50 hover:shadow-sm'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`flex items-center justify-center w-8 h-8 rounded-lg ${
                  isActive ? 'bg-blue-100' : 'bg-gray-100 group-hover:bg-gray-200'
                }`}>
                  {getIcon(item.icon, isActive)}
                </div>
                <span className="font-medium flex-1">{item.label}</span>
                <NotificationBadge count={item.notification} />
                
                {/* Effet de hover subtil */}
                {!isActive && (
                  <div className="absolute inset-0 rounded-lg bg-blue-500 opacity-0 group-hover:opacity-5 transition-opacity duration-200 pointer-events-none"></div>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Panel des notifications totales en bas */}
      {notificationCounts.total > 0 && (
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-900">Notifications en attente</span>
              </div>
              <span className="bg-red-500 text-white text-xs font-bold rounded-full min-w-[24px] h-6 flex items-center justify-center px-2 shadow-sm">
                {notificationCounts.total > 99 ? '99+' : notificationCounts.total}
              </span>
            </div>
            
            {/* Détail des notifications par type (optionnel) */}
            <div className="mt-2 grid grid-cols-2 gap-1 text-xs text-gray-600">
              {notificationCounts.CONGE > 0 && (
                <div className="flex items-center space-x-1">
                  <span>🌴</span>
                  <span>{notificationCounts.CONGE} congé(s)</span>
                </div>
              )}
              {notificationCounts.RAPPORT > 0 && (
                <div className="flex items-center space-x-1">
                  <span>📈</span>
                  <span>{notificationCounts.RAPPORT} rapport(s)</span>
                </div>
              )}
              {notificationCounts.ATTESTATION > 0 && (
                <div className="flex items-center space-x-1">
                  <span>📄</span>
                  <span>{notificationCounts.ATTESTATION} attestation(s)</span>
                </div>
              )}
              {notificationCounts.STAGE > 0 && (
                <div className="flex items-center space-x-1">
                  <span>🎓</span>
                  <span>{notificationCounts.STAGE} stage(s)</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Version minimaliste si pas de notifications */}
      {notificationCounts.total === 0 && (
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="text-center text-sm text-gray-500 py-2">
            <span className="text-green-500">✓</span>
            <span className="ml-2">Tout est à jour</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;