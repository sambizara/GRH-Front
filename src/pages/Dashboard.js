import React, { useEffect, useState, useCallback } from 'react';
import api from '../api/axiosConfig';

const Dashboard = () => {
  const [stats, setStats] = useState([
    { label: 'Employés total', value: '0', color: 'bg-blue-500', key: 'totalUsers' },
    { label: 'Congés en cours', value: '0', color: 'bg-orange-500', key: 'enConge' },
    { label: 'Stagiaires', value: '0', color: 'bg-green-500', key: 'stagiaires' },
    { label: 'Contrats en cours', value: '0', color: 'bg-purple-500', key: 'contrats' },
  ]);
  
  const [recentActivities, setRecentActivities] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState(null);

  // États pour les modals
  const [showActivitiesModal, setShowActivitiesModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [activeTab, setActiveTab] = useState('activities'); // 'activities' ou 'notifications'

  // Nouvelles données pour les diagrammes
  const [userStats, setUserStats] = useState({
    total: 0,
    salarie: 0,
    stagiaire: 0,
    adminRh: 0
  });

  const [contratStats, setContratStats] = useState({
    total: 0,
    cdi: 0,
    cdd: 0,
    alternance: 0,
    autres: 0
  });

  // Fonction pour calculer "il y a X temps"
  const calculateTimeAgo = (date) => {
    const now = new Date();
    const diffInHours = Math.floor((now - new Date(date)) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      const diffInMinutes = Math.floor((now - new Date(date)) / (1000 * 60));
      return `${diffInMinutes}min`;
    } else if (diffInHours < 24) {
      return `${diffInHours}h`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}j`;
    }
  };

  // Récupérer le rôle de l'utilisateur connecté
  const fetchCurrentUser = useCallback(async () => {
    try {
      const response = await api.get("/users/me");
      setUserRole(response.data.role);
      return response.data.role;
    } catch (error) {
      return null;
    }
  }, []);

  // 🔹 STATISTIQUES UTILISATEURS POUR DIAGRAMMES
  const fetchUserStatistics = useCallback(async () => {
    try {
      const usersResponse = await api.get("/users");
      const allUsers = usersResponse.data;
      
      const stats = {
        total: allUsers.length,
        salarie: allUsers.filter(user => user.role === 'SALARIE').length,
        stagiaire: allUsers.filter(user => user.role === 'STAGIAIRE').length,
        adminRh: allUsers.filter(user => user.role === 'ADMIN_RH').length
      };
      
      setUserStats(stats);
    } catch (error) {
      // Gestion silencieuse des erreurs
    }
  }, []);

  // 🔹 STATISTIQUES CONTRATS POUR DIAGRAMMES
  const fetchContratStatistics = useCallback(async () => {
    try {
      const contratsResponse = await api.get("/contrats");
      const allContrats = contratsResponse.data.contrats || contratsResponse.data;
      
      const stats = {
        total: allContrats.length,
        cdi: allContrats.filter(contrat => contrat.typeContrat === 'CDI').length,
        cdd: allContrats.filter(contrat => contrat.typeContrat === 'CDD').length,
        alternance: allContrats.filter(contrat => contrat.typeContrat === 'Alternance').length,
        autres: allContrats.filter(contrat => 
          !['CDI', 'CDD', 'Stage', 'Intérim'].includes(contrat.typeContrat)
        ).length
      };
      
      setContratStats(stats);
    } catch (error) {
      // Gestion silencieuse des erreurs
    }
  }, []);

  // 🔹 STATISTIQUES POUR ADMIN_RH
  const fetchAdminStats = useCallback(async () => {
    try {
      const usersResponse = await api.get("/users");
      const allUsers = usersResponse.data;
      
      const totalUsers = allUsers.length;
      const stagiairesCount = allUsers.filter(user => user.role === 'STAGIAIRE').length;

      // Récupérer les congés approuvés
      let enCongeCount = 0;
      try {
        const congesResponse = await api.get("/conges/admin/tous");
        const tousLesConges = congesResponse.data.conges || congesResponse.data || [];
        
        const congesApprouves = tousLesConges.filter(conge => {
          const estApprouve = conge.statut === 'Approuvé' || conge.statut === 'APPROUVE';
          const estEnCours = new Date(conge.dateFin) >= new Date();
          return estApprouve && estEnCours;
        });
        
        enCongeCount = congesApprouves.length;
        
      } catch (error) {
        enCongeCount = 0;
      }

      // Récupérer les contrats actifs
      let contratsCount = 0;
      try {
        const contratsResponse = await api.get("/contrats");
        const allContrats = contratsResponse.data.contrats || contratsResponse.data;
        const contratsActifs = allContrats.filter(contrat => {
          const aujourdHui = new Date();
          const dateFin = contrat.dateFin ? new Date(contrat.dateFin) : null;
          return contrat.statut === "Actif" && (!dateFin || dateFin >= aujourdHui);
        });
        contratsCount = contratsActifs.length;
      } catch (error) {
        contratsCount = 0;
      }

      setStats([
        { label: 'Employés total', value: totalUsers.toString(), color: 'bg-blue-500', key: 'totalUsers' },
        { label: 'Congés en cours', value: enCongeCount.toString(), color: 'bg-orange-500', key: 'enConge' },
        { label: 'Stagiaires', value: stagiairesCount.toString(), color: 'bg-green-500', key: 'stagiaires' },
        { label: 'Contrats en cours', value: contratsCount.toString(), color: 'bg-purple-500', key: 'contrats' },
      ]);

      await fetchUserStatistics();
      await fetchContratStatistics();

    } catch (error) {
      // Gestion silencieuse des erreurs
    }
  }, [fetchUserStatistics, fetchContratStatistics]);

  // 🔹 STATISTIQUES POUR SALARIÉ
  const fetchSalarieStats = useCallback(async () => {
    try {
      const results = {
        mesCongesCount: 0,
        soldeConges: 0,
        mesContratsCount: 0,
        mesAttestationsCount: 0
      };

      // 1. Chargement des congés
      try {
        const congesResponse = await api.get("/conges/mes-conges");
        let congesData = [];
        if (congesResponse.data.success !== false) {
          congesData = congesResponse.data.conges || congesResponse.data || [];
        }
        
        results.mesCongesCount = congesData.filter(conge => {
          const estApprouve = conge.statut === 'Approuvé' || conge.statut === 'APPROUVE';
          const estEnCours = new Date(conge.dateFin) >= new Date();
          return estApprouve && estEnCours;
        }).length;
      } catch (error) {}

      // 2. Chargement des soldes
      try {
        const soldesResponse = await api.get("/conges/mes-soldes");
        const soldesData = soldesResponse.data;
        
        if (soldesData.success !== false) {
          if (soldesData.soldes) {
            results.soldeConges = soldesData.soldes.annuel || 0;
          } else if (soldesData.soldesDetails) {
            results.soldeConges = soldesData.soldesDetails.annuel?.restant || 0;
          } else if (soldesData.annuel !== undefined) {
            results.soldeConges = soldesData.annuel;
          } else if (typeof soldesData === 'number') {
            results.soldeConges = soldesData;
          } else {
            results.soldeConges = soldesData.solde || 0;
          }
        }
      } catch (error) {}

      // 3. Chargement des contrats
      try {
        const contratsResponse = await api.get("/contrats/mes/contrats");
        let contratsData = [];
        if (contratsResponse.data.success !== false) {
          contratsData = contratsResponse.data.contrats || contratsResponse.data || [];
        }
        
        results.mesContratsCount = contratsData.filter(contrat => 
          contrat.statut === "Actif"
        ).length;
      } catch (error) {}

      // 4. Chargement des attestations
      try {
        const attestationsResponse = await api.get("/attestations/mes-attestations");
        let attestationsData = [];
        if (attestationsResponse.data.success !== false) {
          attestationsData = attestationsResponse.data.attestations || attestationsResponse.data || [];
        }
        
        results.mesAttestationsCount = attestationsData.filter(attestation => 
          attestation.statut === "Générée" || 
          attestation.statut === "Actif" || 
          attestation.statut === "Approuvé" ||
          attestation.statut === "APPROUVE"
        ).length;
      } catch (error) {}

      setStats([
        { 
          label: 'Congés en cours', 
          value: results.mesCongesCount.toString(), 
          color: 'bg-orange-500', 
          key: 'mesConges'
        },
        { 
          label: 'Jours congés restants', 
          value: results.soldeConges.toString(), 
          color: 'bg-green-500', 
          key: 'soldeConges'
        },
        { 
          label: 'Contrats actifs', 
          value: results.mesContratsCount.toString(), 
          color: 'bg-purple-500', 
          key: 'mesContrats'
        },
        { 
          label: 'Attestations', 
          value: results.mesAttestationsCount.toString(), 
          color: 'bg-blue-500', 
          key: 'attestations'
        },
      ]);

    } catch (error) {
      // Gestion silencieuse des erreurs
    }
  }, []);

  // 🔹 STATISTIQUES POUR STAGIAIRE
  const fetchStagiaireStats = useCallback(async () => {
    try {
      // Mes rapports
      let mesRapportsCount = 0;
      try {
        const rapportsResponse = await api.get("/rapports/mes-rapports");
        mesRapportsCount = rapportsResponse.data.length || 0;
      } catch (error) {}

      // Attestations
      let mesAttestationsCount = 0;
      try {
        const attestationsResponse = await api.get("/attestations/mes-attestations");
        mesAttestationsCount = attestationsResponse.data.length || 0;
      } catch (error) {}

      // Jours restants de stage
      let joursRestants = "0";
      try {
        const stageResponse = await api.get("/stages/mon-stage");
        if (stageResponse.data.success && stageResponse.data.stage) {
          const stage = stageResponse.data.stage;
          if (stage.dateFin) {
            const dateFin = new Date(stage.dateFin);
            const aujourdHui = new Date();
            const diffTime = dateFin - aujourdHui;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            joursRestants = Math.max(0, diffDays).toString();
          }
        }
      } catch (error) {}

      // Tâches en cours (rapports à corriger)
      let rapportsACorriger = 0;
      try {
        const rapportsResponse = await api.get("/rapports/mes-rapports");
        const rapportsData = rapportsResponse.data || [];
        rapportsACorriger = rapportsData.filter(rapport => 
          rapport.statut === 'Correction demandée'
        ).length;
      } catch (error) {}

      setStats([
        { label: 'Mes rapports', value: mesRapportsCount.toString(), color: 'bg-green-500', key: 'rapports' },
        { label: 'Mes attestations', value: mesAttestationsCount.toString(), color: 'bg-blue-500', key: 'attestations' },
        { label: 'Jours restants', value: joursRestants, color: 'bg-orange-500', key: 'joursRestants' },
        { label: 'Corrections', value: rapportsACorriger.toString(), color: 'bg-purple-500', key: 'corrections' },
      ]);

    } catch (error) {
      // Gestion silencieuse des erreurs
    }
  }, []);

  // 🔹 ACTIVITÉS RÉCENTES POUR TOUS
  const fetchRecentActivities = useCallback(async (role) => {
    try {
      let activities = [];

      if (role === 'ADMIN_RH') {
        const usersResponse = await api.get("/users");
        const recentUsers = usersResponse.data
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 10); // Récupérer plus d'activités pour le modal
        
        activities = recentUsers.map(user => ({
          id: user._id,
          text: `${user.role === 'STAGIAIRE' ? 'Nouveau stagiaire' : 'Nouvel employé'} - ${user.prenom} ${user.nom}`,
          time: calculateTimeAgo(user.createdAt),
          type: 'user'
        }));

      } else if (role === 'SALARIE') {
        try {
          const congesResponse = await api.get("/conges/mes-conges");
          const congesData = congesResponse.data.conges || congesResponse.data || [];
          const recentConges = congesData
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 10);
          
          activities = recentConges.map(conge => ({
            id: conge._id,
            text: `Congé ${conge.statut.toLowerCase()} - ${conge.typeConge || conge.type}`,
            time: calculateTimeAgo(conge.createdAt),
            type: 'conge'
          }));
        } catch (error) {}

        if (activities.length < 10) {
          activities.push({
            id: 'contrat-1',
            text: 'Contrat en cours - Vérification',
            time: 'Aujourd\'hui',
            type: 'contrat'
          });
        }

      } else if (role === 'STAGIAIRE') {
        try {
          const rapportsResponse = await api.get("/rapports/mes-rapports");
          const recentRapports = rapportsResponse.data
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 10);
          
          activities = recentRapports.map(rapport => ({
            id: rapport._id,
            text: `Rapport ${rapport.statut.toLowerCase()} - ${rapport.titre}`,
            time: calculateTimeAgo(rapport.createdAt),
            type: 'rapport'
          }));
        } catch (error) {}

        if (activities.length < 10) {
          activities.push({
            id: 'stage-1',
            text: 'Stage en cours - Période active',
            time: 'En cours',
            type: 'stage'
          });
        }
      }

      if (activities.length === 0) {
        activities = [
          { id: 'system-1', text: 'Système chargé avec succès', time: 'Maintenant', type: 'system' },
          { id: 'system-2', text: 'Données mises à jour', time: 'Récemment', type: 'system' }
        ];
      }

      setRecentActivities(activities);

    } catch (error) {
      setRecentActivities([
        { id: 'system-1', text: 'Système chargé avec succès', time: 'Maintenant', type: 'system' },
        { id: 'system-2', text: 'Données mises à jour', time: 'Récemment', type: 'system' }
      ]);
    }
  }, []);

  // 🔹 NOTIFICATIONS SPÉCIALES POUR ADMIN_RH
  const fetchAdminNotifications = useCallback(async () => {
    try {
      let adminNotifications = [];
      
      // 1. Rapports validés récents
      try {
        const rapportsResponse = await api.get("/rapports/all");
        const rapportsValides = rapportsResponse.data.filter(rapport => 
          rapport.statut === 'Validé' && 
          new Date(rapport.dateValidation) > new Date(Date.now() - 24 * 60 * 60 * 1000)
        ).slice(0, 5);
        
        rapportsValides.forEach(rapport => {
          adminNotifications.push({
            id: `rapport-${rapport._id}`,
            titre: 'Rapport validé',
            text: `${rapport.user?.prenom} ${rapport.user?.nom} a validé un rapport: "${rapport.titre}"`,
            type: 'success',
            time: calculateTimeAgo(rapport.dateValidation),
            lien: '/rapports/all',
            estLu: false
          });
        });
      } catch (error) {}

      // 2. Demandes d'attestation en attente
      try {
        const attestationsResponse = await api.get("/attestations/historique");
        const attestationsEnAttente = attestationsResponse.data.filter(attestation => 
          attestation.statut === 'En Attente'
        ).slice(0, 5);
        
        attestationsEnAttente.forEach(attestation => {
          adminNotifications.push({
            id: `attestation-${attestation._id}`,
            titre: 'Demande attestation',
            text: `${attestation.user?.prenom} ${attestation.user?.nom} demande une attestation ${attestation.typeAttestation}`,
            type: 'info',
            time: calculateTimeAgo(attestation.createdAt),
            lien: '/attestations/historique',
            estLu: false
          });
        });
      } catch (error) {}

      // 3. Congés en attente de validation
      try {
        const congesResponse = await api.get("/conges/admin/tous");
        const congesEnAttente = (congesResponse.data.conges || congesResponse.data).filter(conge => 
          conge.statut === 'En Attente'
        ).slice(0, 5);
        
        congesEnAttente.forEach(conge => {
          adminNotifications.push({
            id: `conge-${conge._id}`,
            titre: 'Congé en attente',
            text: `${conge.user?.prenom} ${conge.user?.nom} demande un congé ${conge.typeConge}`,
            type: 'warning',
            time: calculateTimeAgo(conge.createdAt),
            lien: '/conges/admin/tous',
            estLu: false
          });
        });
      } catch (error) {}

      // 4. Nouveaux stagiaires récents
      try {
        const usersResponse = await api.get("/users");
        const nouveauxStagiaires = usersResponse.data.filter(user => 
          user.role === 'STAGIAIRE' && 
          new Date(user.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        ).slice(0, 5);
        
        nouveauxStagiaires.forEach(stagiaire => {
          adminNotifications.push({
            id: `stagiaire-${stagiaire._id}`,
            titre: 'Nouveau stagiaire',
            text: `${stagiaire.prenom} ${stagiaire.nom} a rejoint l'entreprise`,
            type: 'info',
            time: calculateTimeAgo(stagiaire.createdAt),
            lien: '/users',
            estLu: false
          });
        });
      } catch (error) {}

      adminNotifications.sort((a, b) => new Date(b.time) - new Date(a.time));
      
      return adminNotifications;

    } catch (error) {
      return [];
    }
  }, []);

  // 🔹 NOTIFICATIONS POUR TOUS LES UTILISATEURS
  const fetchNotifications = useCallback(async () => {
    try {
      let notificationsFormatted = [];

      if (userRole === 'ADMIN_RH') {
        const [systemNotifications, adminSpecialNotifications] = await Promise.all([
          api.get("/notifications/mes-notifications").then(res => res.data.notifications || []).catch(() => []),
          fetchAdminNotifications()
        ]);

        const systemFormatted = systemNotifications.map(notif => ({
          id: notif._id,
          text: notif.message,
          type: getNotificationType(notif.type),
          action: 'Voir',
          lien: notif.lien || '#',
          estLu: notif.estLu,
          time: calculateTimeAgo(notif.createdAt),
          titre: notif.titre
        }));

        notificationsFormatted = [...systemFormatted, ...adminSpecialNotifications]
          .sort((a, b) => new Date(b.time) - new Date(a.time));

      } else {
        const response = await api.get("/notifications/mes-notifications");
        const notificationsData = response.data.notifications || [];
        
        notificationsFormatted = notificationsData.map(notif => ({
          id: notif._id,
          text: notif.message,
          type: getNotificationType(notif.type),
          action: 'Voir',
          lien: notif.lien || '#',
          estLu: notif.estLu,
          time: calculateTimeAgo(notif.createdAt),
          titre: notif.titre
        }));
      }
      
      setNotifications(notificationsFormatted);
    } catch (error) {
      setNotifications([]);
    }
  }, [userRole, fetchAdminNotifications]);

  // Helper pour mapper les types de notification
  const getNotificationType = (type) => {
    const typeMap = {
      'CONGE_APPROUVE': 'success',
      'CONGE_REFUSE': 'warning',
      'CONGE_EN_ATTENTE': 'info',
      'ATTESTATION_PRETE': 'success', 
      'ATTESTATION_DEMANDE': 'info',
      'CONTRAT_RENOUVELE': 'success',
      'RAPPORT_VALIDE': 'success',
      'RAPPORT_CORRECTION': 'warning',
      'RAPPORT_RECU': 'info',
      'STAGE_CONFIRME': 'success',
      'STAGE_REJETE': 'warning',
      'STAGE_TERMINE': 'info',
      'NOUVEAU_STAGIAIRE': 'info',
      'SYSTEME': 'info',
      'ALERTE': 'warning',
      'SUCCES': 'success',
      'WARNING': 'warning'
    };
    return typeMap[type] || 'info';
  };

  // Marquer une notification comme lue
  const marquerNotificationLue = async (notificationId) => {
    try {
      await api.patch(`/notifications/${notificationId}/marquer-lu`);
      setNotifications(prev => 
        prev.map(notif => 
          notif.id === notificationId ? { ...notif, estLu: true } : notif
        )
      );
    } catch (error) {
      // Gestion silencieuse des erreurs
    }
  };

  // Marquer toutes les notifications comme lues
  const marquerToutesNotificationsLues = async () => {
    try {
      await api.patch("/notifications/marquer-toutes-lues");
      setNotifications(prev => 
        prev.map(notif => ({ ...notif, estLu: true }))
      );
    } catch (error) {
      // Gestion silencieuse des erreurs
    }
  };

  // 🔹 CHARGEMENT PRINCIPAL
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const role = await fetchCurrentUser();
        
        if (!role) {
          return;
        }

        // Charger les stats selon le rôle
        if (role === 'ADMIN_RH') {
          await fetchAdminStats();
        } else if (role === 'SALARIE') {
          await fetchSalarieStats();
        } else if (role === 'STAGIAIRE') {
          await fetchStagiaireStats();
        }

        await fetchRecentActivities(role);
        await fetchNotifications();

      } catch (error) {
        // Gestion silencieuse des erreurs
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [fetchCurrentUser, fetchAdminStats, fetchSalarieStats, fetchStagiaireStats, fetchRecentActivities, fetchNotifications]);

  const getNotificationStyles = (type) => {
    const styles = {
      success: {
        bg: 'bg-green-50',
        border: 'border-green-200',
        text: 'text-green-800',
        button: 'text-green-600 hover:text-green-700'
      },
      warning: {
        bg: 'bg-yellow-50',
        border: 'border-yellow-200',
        text: 'text-yellow-800',
        button: 'text-yellow-600 hover:text-yellow-700'
      },
      info: {
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        text: 'text-blue-800',
        button: 'text-blue-600 hover:text-blue-700'
      }
    };
    return styles[type] || styles.info;
  };

  // Composant pour le diagramme des utilisateurs
  const UserDistributionChart = () => {
    const total = userStats.total || 1;
    const percentages = {
      salarie: (userStats.salarie / total) * 100,
      stagiaire: (userStats.stagiaire / total) * 100,
      adminRh: (userStats.adminRh / total) * 100
    };

    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <h3 className="text-lg font-semibold text-gray-900">Répartition des Utilisateurs</h3>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="text-sm font-medium text-gray-700">Salariés</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">{userStats.salarie}</span>
              <div className="w-24 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full" 
                  style={{ width: `${percentages.salarie}%` }}
                ></div>
              </div>
              <span className="text-xs text-gray-500 w-10">{percentages.salarie.toFixed(1)}%</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
              </svg>
              <span className="text-sm font-medium text-gray-700">Stagiaires</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">{userStats.stagiaire}</span>
              <div className="w-24 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full" 
                  style={{ width: `${percentages.stagiaire}%` }}
                ></div>
              </div>
              <span className="text-xs text-gray-500 w-10">{percentages.stagiaire.toFixed(1)}%</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-sm font-medium text-gray-700">Admin RH</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">{userStats.adminRh}</span>
              <div className="w-24 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-500 h-2 rounded-full" 
                  style={{ width: `${percentages.adminRh}%` }}
                ></div>
              </div>
              <span className="text-xs text-gray-500 w-10">{percentages.adminRh.toFixed(1)}%</span>
            </div>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex justify-between text-sm">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
              <span className="text-gray-600">Total utilisateurs</span>
            </div>
            <span className="font-semibold text-gray-900">{userStats.total}</span>
          </div>
        </div>
      </div>
    );
  };

  // Composant pour le diagramme des contrats
  const ContratTypeChart = () => {
    const total = contratStats.total || 1;
    const types = [
      { label: 'CDI', value: contratStats.cdi, color: 'bg-green-500' },
      { label: 'CDD', value: contratStats.cdd, color: 'bg-blue-500' },
      { label: 'Alternance', value: contratStats.alternance, color: 'bg-orange-500' },
      { label: 'Autres', value: contratStats.autres, color: 'bg-gray-500' }
    ];

    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="text-lg font-semibold text-gray-900">Types de Contrats</h3>
        </div>
        <div className="space-y-3">
          {types.map((type, index) => {
            const percentage = total > 0 ? (type.value / total) * 100 : 0;
            return (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-700">{type.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">{type.value}</span>
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${type.color}`} 
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-500 w-8">{percentage.toFixed(1)}%</span>
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex justify-between text-sm">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <span className="text-gray-600">Total contrats</span>
            </div>
            <span className="font-semibold text-gray-900">{contratStats.total}</span>
          </div>
        </div>
      </div>
    );
  };

  // Composant Modal pour afficher toutes les activités et notifications
  const ActivitiesNotificationsModal = () => {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
          {/* En-tête du modal avec onglets */}
          <div className="bg-gray-600 text-white px-6 py-4">
            <div className="flex justify-between items-center">
              <div className="flex space-x-4">
                <button
                  onClick={() => setActiveTab('activities')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    activeTab === 'activities' 
                      ? 'bg-white text-gray-600' 
                      : 'text-white hover:bg-white hover:bg-opacity-20'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                    Activités récentes ({recentActivities.length})
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab('notifications')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    activeTab === 'notifications' 
                      ? 'bg-white text-gray-600' 
                      : 'text-white hover:bg-white hover:bg-opacity-20'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM10.24 8.56a5.97 5.97 0 01-3.78-4.26A2 2 0 114 4.75a9.97 9.97 0 015.24 8.56 2 2 0 111.52 0 9.97 9.97 0 015.24-8.56 2 2 0 11-2.46 2.35 5.97 5.97 0 01-3.78 4.26L10 14l-.76-5.44z" />
                    </svg>
                    Mes notifications ({notifications.length})
                  </div>
                </button>
              </div>
              <button
                onClick={() => {
                  setShowActivitiesModal(false);
                  setShowNotificationsModal(false);
                }}
                className="text-white hover:text-gray-200 text-2xl font-bold"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Contenu du modal */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
            {activeTab === 'activities' ? (
              <div className="space-y-4">
                {recentActivities.map((activity, index) => (
                  <div 
                    key={activity.id} 
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-3 h-3 bg-blue-500 rounded-full flex-shrink-0"></div>
                      <span className="text-gray-700">{activity.text}</span>
                    </div>
                    <span className="text-sm text-gray-500 whitespace-nowrap">{activity.time}</span>
                  </div>
                ))}
                
                {recentActivities.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    Aucune activité récente
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm text-gray-600">
                    {notifications.filter(n => !n.estLu).length} notification(s) non lue(s)
                  </span>
                  {notifications.filter(n => !n.estLu).length > 0 && (
                    <button 
                      onClick={marquerToutesNotificationsLues}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
                    >
                      Tout marquer comme lu
                    </button>
                  )}
                </div>
                
                {notifications.map((notification) => {
                  const styles = getNotificationStyles(notification.type);
                  return (
                    <div 
                      key={notification.id}
                      className={`flex items-center justify-between p-4 rounded-lg border transition-all duration-200 ${
                        notification.estLu 
                          ? 'bg-gray-50 border-gray-200 text-gray-600' 
                          : `${styles.bg} ${styles.border} ${styles.text} font-medium`
                      }`}
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium">{notification.titre}</p>
                        <p className="text-sm mt-1">{notification.text}</p>
                        <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => window.location.href = notification.lien}
                          className={`ml-3 text-sm font-medium transition-colors ${styles.button}`}
                        >
                          {notification.action}
                        </button>
                        {!notification.estLu && (
                          <button 
                            onClick={() => marquerNotificationLue(notification.id)}
                            className="text-gray-400 hover:text-gray-600 text-sm transition-colors"
                            title="Marquer comme lu"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                
                {notifications.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    Aucune notification pour le moment
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
          <span className="text-sm text-gray-500">
            Aujourd'hui, {new Date().toLocaleDateString('fr-FR', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </span>
        </div>
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-800"></div>
          <span className="ml-3 text-gray-600">Chargement des données...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Tableau de bord {userRole && `- ${userRole === 'ADMIN_RH' ? 'Administration' : userRole === 'SALARIE' ? 'Espace Salarié' : 'Espace Stagiaire'}`}
        </h1>
        <span className="text-sm text-gray-500 whitespace-nowrap">
          Aujourd'hui, {new Date().toLocaleDateString('fr-FR', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </span>
      </div>

      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat, index) => (
          <div 
            key={stat.key}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center">
              <div className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0`}>
                <div className="text-white">
                  {index === 0 && (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                    </svg>
                  )}
                  {index === 1 && (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  )}
                  {index === 2 && (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                    </svg>
                  )}
                  {index === 3 && (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  )}
                </div>
              </div>
              <div className="ml-4">
                <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                <p className="text-sm text-gray-600">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Section diagrammes (uniquement pour ADMIN_RH) */}
      {userRole === 'ADMIN_RH' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <UserDistributionChart />
          <ContratTypeChart />
        </div>
      )}

      {/* Section activités récentes et notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activités récentes - Version limitée à 3 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              <h2 className="text-xl font-semibold text-gray-900">
                {userRole === 'ADMIN_RH' ? 'Activités récentes' : 
                 userRole === 'SALARIE' ? 'Mes dernières activités' : 'Mes rapports récents'}
              </h2>
            </div>
            {recentActivities.length > 3 && (
              <button 
                onClick={() => {
                  setActiveTab('activities');
                  setShowActivitiesModal(true);
                }}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
              >
                Voir tout ({recentActivities.length})
              </button>
            )}
          </div>
          <div className="space-y-4">
            {recentActivities.slice(0, 3).map((activity, index) => (
              <div 
                key={activity.id} 
                className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors duration-150"
              >
                <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div>
                <span className="text-gray-700 flex-1">{activity.text}</span>
                <span className="text-xs text-gray-500 whitespace-nowrap">{activity.time}</span>
              </div>
            ))}
            
            {recentActivities.length === 0 && (
              <div className="text-center py-4 text-gray-500">
                Aucune activité récente
              </div>
            )}
          </div>
        </div>

        {/* NOTIFICATIONS - Version limitée à 3 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM10.24 8.56a5.97 5.97 0 01-3.78-4.26A2 2 0 114 4.75a9.97 9.97 0 015.24 8.56 2 2 0 111.52 0 9.97 9.97 0 015.24-8.56 2 2 0 11-2.46 2.35 5.97 5.97 0 01-3.78 4.26L10 14l-.76-5.44z" />
              </svg>
              <h2 className="text-xl font-semibold text-gray-900">Mes notifications</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                {notifications.filter(n => !n.estLu).length} non lues
              </span>
              {notifications.length > 3 && (
                <button 
                  onClick={() => {
                    setActiveTab('notifications');
                    setShowNotificationsModal(true);
                  }}
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
                >
                  Voir tout ({notifications.length})
                </button>
              )}
            </div>
          </div>
          
          <div className="space-y-3">
            {notifications.slice(0, 3).map((notification) => {
              const styles = getNotificationStyles(notification.type);
              return (
                <div 
                  key={notification.id}
                  className={`flex items-center justify-between p-3 rounded-lg border transition-all duration-200 ${
                    notification.estLu 
                      ? 'bg-gray-50 border-gray-200 text-gray-600' 
                      : `${styles.bg} ${styles.border} ${styles.text} font-medium`
                  }`}
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium">{notification.titre}</p>
                    <p className="text-sm mt-1">{notification.text}</p>
                    <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => window.location.href = notification.lien}
                      className={`ml-3 text-sm font-medium transition-colors ${styles.button}`}
                    >
                      {notification.action}
                    </button>
                    {!notification.estLu && (
                      <button 
                        onClick={() => marquerNotificationLue(notification.id)}
                        className="text-gray-400 hover:text-gray-600 text-sm transition-colors"
                        title="Marquer comme lu"
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            
            {notifications.length === 0 && (
              <div className="text-center py-4 text-gray-500">
                Aucune notification pour le moment
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal pour afficher toutes les activités et notifications */}
      {(showActivitiesModal || showNotificationsModal) && (
        <ActivitiesNotificationsModal />
      )}
    </div>
  );
};

export default Dashboard;