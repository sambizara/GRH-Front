import React, { useEffect, useState, useCallback } from "react";
import api from "../../api/axiosConfig";

export default function MesConges() {
  const [conges, setConges] = useState([]);
  const [congesAValider, setCongesAValider] = useState([]);
  const [soldes, setSoldes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingValidation, setLoadingValidation] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('soldes');
  const [currentPage, setCurrentPage] = useState(1);
  const [currentPageValidation, setCurrentPageValidation] = useState(1);
  const [congesPerPage] = useState(10);
  const [showModal, setShowModal] = useState(false);
  const [estResponsable, setEstResponsable] = useState(false);

  const [form, setForm] = useState({
    typeConge: "",
    dateDebut: "",
    dateFin: "",
    motif: ""
  });

  const [verificationLoading, setVerificationLoading] = useState(false);
  const [disponibilite, setDisponibilite] = useState({
    disponible: null,
    message: "",
    congesExistants: []
  });

  // Fonction pour générer les icônes Tailwind
  const getIcon = (iconName, isLarge = false) => {
    const iconClass = `w-5 h-5 ${isLarge ? 'w-6 h-6' : ''}`;
    
    switch(iconName) {
      case '📅': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
      case '🔍': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      );
      case '➕': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      );
      case '💰': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
        </svg>
      );
      case '📨': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
        </svg>
      );
      case '📊': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      );
      case '⏱️': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
      case '◀': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      );
      case '▶': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      );
      case '✕': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      );
      case '⚠️': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      );
      case '✅': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
      case '❌': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
      case '👑': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
      );
      case '🏥': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      );
      case '👶': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
        </svg>
      );
      case '👨': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      );
      case '📋': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      );
      case '📄': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      );
      case '🔄': return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      );
      default: return <span className={iconClass}>•</span>;
    }
  };

  // Charger les congés à valider
  const fetchCongesAValider = useCallback(async () => {
    if (!estResponsable) return;
    
    try {
      setLoadingValidation(true);
      console.log("🌐 Appel API /conges/a-valider...");
      
      const response = await api.get("/conges/a-valider");
      console.log("✅ Réponse congés à valider:", response.data);
      
      if (response.data.success) {
        setCongesAValider(response.data.conges || []);
        console.log(`📋 ${response.data.conges?.length || 0} congés à valider chargés`);
      } else {
        console.warn("⚠️ Réponse sans succès:", response.data);
      }
    } catch (error) {
      console.error("❌ Erreur chargement congés à valider:", error);
      if (error.response) {
        console.error("📋 Détails erreur:", error.response.data);
      }
    } finally {
      setLoadingValidation(false);
    }
  }, [estResponsable]);

  // Vérifier si l'utilisateur est responsable
  const verifierStatutResponsable = useCallback(async () => {
    try {
      console.log("🔍 Début vérification statut responsable...");
      
      // 1. Récupérer les données utilisateur
      let userData;
      try {
        const response = await api.get("/users/me");
        userData = response.data;
        console.log("✅ Données utilisateur:", {
          id: userData._id || userData.id,
          nom: userData.nom,
          prenom: userData.prenom,
          role: userData.role
        });
      } catch (error) {
        console.error("❌ Impossible de récupérer les données utilisateur:", error);
        return;
      }

      if (!userData) {
        console.error("❌ Aucune donnée utilisateur récupérée");
        return;
      }

      // 2. Récupérer l'ID utilisateur de manière sécurisée
      const userId = (userData._id || userData.id).toString();
      console.log("🔑 ID Utilisateur à rechercher:", userId);

      // 3. Récupérer tous les services
      let allServices = [];
      try {
        const servicesResponse = await api.get("/services");
        allServices = servicesResponse.data.services || [];
        console.log(`🏢 ${allServices.length} services chargés`);
      } catch (error) {
        console.error("❌ Erreur chargement services:", error);
        return;
      }

      // 4. Vérification des services
      console.log("🔍 Analyse détaillée des services:");
      
      const servicesResponsable = allServices.filter(service => {
        if (!service.responsable) {
          console.log(`   ❌ ${service.nomService}: PAS DE RESPONSABLE`);
          return false;
        }

        // Gérer les différents formats de responsable
        let responsableId;
        
        if (typeof service.responsable === 'object' && service.responsable._id) {
          // Cas 1: Responsable peuplé (objet avec _id)
          responsableId = service.responsable._id.toString();
          console.log(`   📋 ${service.nomService}: Responsable objet -> ${responsableId}`);
        } else if (typeof service.responsable === 'string') {
          // Cas 2: Responsable comme string ID
          responsableId = service.responsable;
          console.log(`   📋 ${service.nomService}: Responsable string -> ${responsableId}`);
        } else {
          console.log(`   ❓ ${service.nomService}: Format responsable inconnu:`, service.responsable);
          return false;
        }

        const isResponsable = responsableId === userId;
        
        if (isResponsable) {
          console.log(`   🎯 ${service.nomService}: JE SUIS RESPONSABLE !`);
        } else {
          console.log(`   ❌ ${service.nomService}: Responsable ID ${responsableId} ≠ Mon ID ${userId}`);
        }
        
        return isResponsable;
      });

      const estResponsableService = servicesResponsable.length > 0;
      
      console.log("🎯 RÉSULTAT FINAL - Est responsable:", estResponsableService);
      console.log("📋 Services où je suis responsable:", servicesResponsable.map(s => s.nomService));
      
      setEstResponsable(estResponsableService);

      // 5. Si responsable, charger les congés à valider
      if (estResponsableService) {
        console.log("📥 Chargement des congés à valider...");
        await fetchCongesAValider();
      } else {
        console.log("👤 Je ne suis responsable d'aucun service");
      }

    } catch (error) {
      console.error("❌ Erreur vérification statut responsable:", error);
      console.error("📋 Stack trace:", error.stack);
    }
  }, [fetchCongesAValider]);

  // Valider ou rejeter un congé
  const traiterConge = async (congeId, statut) => {
    try {
      console.log(`🔄 Traitement congé ${congeId} -> ${statut}`);
      
      await api.put(`/conges/${congeId}/statut`, { statut });
      alert(`Congé ${statut.toLowerCase()} avec succès`);
      
      // Recharger les données
      await fetchConges();
      await fetchCongesAValider();
      await fetchSoldes();
      
    } catch (error) {
      console.error(`❌ Erreur ${statut} congé:`, error);
      const errorMessage = error.response?.data?.message || error.message;
      
      if (errorMessage.includes("conflit") || errorMessage.includes("Conflit")) {
        alert(`❌ Impossible d'approuver : ${errorMessage}\n\nL'employé a déjà un congé sur cette période.`);
      } else {
        alert(`Erreur lors de la mise à jour: ${errorMessage}`);
      }
    }
  };

  // Vérifier la disponibilité des dates
  const verifierDisponibiliteDates = async (dateDebut, dateFin) => {
    if (!dateDebut || !dateFin) {
      setDisponibilite({
        disponible: null,
        message: "",
        congesExistants: []
      });
      return;
    }
    
    if (new Date(dateDebut) > new Date(dateFin)) {
      setDisponibilite({
        disponible: false,
        message: "La date de début ne peut pas être après la date de fin",
        congesExistants: []
      });
      return;
    }

    setVerificationLoading(true);
    try {
      const response = await api.post("/conges/verifier-disponibilite", {
        dateDebut,
        dateFin
      });
      
      setDisponibilite({
        disponible: response.data.disponible,
        message: response.data.message,
        congesExistants: response.data.congesExistants || []
      });
    } catch (error) {
      console.error("❌ Erreur vérification disponibilité:", error);
      setDisponibilite({
        disponible: null,
        message: "Erreur lors de la vérification des dates",
        congesExistants: []
      });
    } finally {
      setVerificationLoading(false);
    }
  };

  const fetchConges = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log("🌐 Chargement des congés salarié...");
      const res = await api.get("/conges/mes-conges");
      
      console.log("✅ Réponse salarié:", res.data);
      
      if (res.data.success) {
        setConges(res.data.conges || []);
        setSoldes(res.data.soldes);
      } else {
        throw new Error(res.data.message || "Erreur de chargement");
      }
      
    } catch (err) {
      console.error("❌ Erreur chargement congés:", err);
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSoldes = useCallback(async () => {
    try {
      console.log("🔄 Chargement des soldes...");
      const res = await api.get("/conges/mes-soldes");
      setSoldes(res.data);
      console.log("✅ Soldes chargés:", res.data);
    } catch (err) {
      console.error("❌ Erreur chargement soldes:", err);
    }
  }, []);

  // EFFETS
  useEffect(() => { 
    console.log("🚀 Composant MesConges monté");
    verifierStatutResponsable();
  }, [verifierStatutResponsable]);

  useEffect(() => {
    console.log("🔄 Mise à jour statut responsable:", estResponsable);
  }, [estResponsable]);

  useEffect(() => { 
    fetchConges();
    fetchSoldes();
  }, [fetchConges, fetchSoldes]);

  useEffect(() => {
    if (form.dateDebut && form.dateFin) {
      const timer = setTimeout(() => {
        verifierDisponibiliteDates(form.dateDebut, form.dateFin);
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [form.dateDebut, form.dateFin]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const calculerJoursDemandes = () => {
    if (form.dateDebut && form.dateFin) {
      const debut = new Date(form.dateDebut);
      const fin = new Date(form.dateFin);
      const diffTime = Math.abs(fin - debut);
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }
    return 0;
  };

  const demanderConge = async (e) => {
    e.preventDefault();
    
    if (!form.typeConge || !form.dateDebut || !form.dateFin) {
      alert("Veuillez remplir tous les champs obligatoires");
      return;
    }

    if (new Date(form.dateDebut) >= new Date(form.dateFin)) {
      alert("La date de fin doit être après la date de début");
      return;
    }

    if (disponibilite.disponible === false) {
      alert("Impossible de soumettre : conflit de dates détecté");
      return;
    }

    const joursDemandes = calculerJoursDemandes();
    console.log("📅 Jours demandés:", joursDemandes);

    try {
      const response = await api.post("/conges", form);
      console.log("✅ Réponse création congé:", response.data);
      
      alert("Demande de congé envoyée avec succès");
      
      setForm({
        typeConge: "",
        dateDebut: "",
        dateFin: "",
        motif: ""
      });
      
      setShowModal(false);
      fetchConges();
      fetchSoldes();
    } catch (err) {
      console.error("❌ Erreur demande congé:", err);
      
      const errorMessage = err.response?.data?.message || "Erreur lors de la demande de congé";
      
      if (errorMessage.includes("Conflit de dates") || errorMessage.includes("conflit")) {
        alert(`${errorMessage}\n\nVeuillez vérifier vos congés existants.`);
      } else {
        alert(`Erreur: ${errorMessage}`);
      }
    }
  };

  const getStatutClass = (statut) => {
    switch(statut) {
      case 'Approuvé': return 'bg-green-100 text-green-800 border border-green-200';
      case 'Rejeté': return 'bg-red-100 text-red-800 border border-red-200';
      case 'En Attente': return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getTypeCongeClass = (type) => {
    switch(type) {
      case 'Annuel': return 'bg-blue-100 text-blue-800 border border-blue-200';
      case 'Maladie': return 'bg-purple-100 text-purple-800 border border-purple-200';
      case 'Sans Solde': return 'bg-orange-100 text-orange-800 border border-orange-200';
      case 'Maternité': return 'bg-pink-100 text-pink-800 border border-pink-200';
      case 'Paternité': return 'bg-blue-100 text-blue-800 border border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getSoldeColor = (restant, initial) => {
    const pourcentage = (restant / initial) * 100;
    if (pourcentage > 50) return 'text-green-600';
    if (pourcentage > 25) return 'text-yellow-600';
    return 'text-red-600';
  };

  // Pagination pour les congés personnels
  const indexOfLastConge = currentPage * congesPerPage;
  const indexOfFirstConge = indexOfLastConge - congesPerPage;
  const currentConges = conges.slice(indexOfFirstConge, indexOfLastConge);
  const totalPages = Math.ceil(conges.length / congesPerPage);

  // Pagination pour les congés à valider
  const indexOfLastCongeValidation = currentPageValidation * congesPerPage;
  const indexOfFirstCongeValidation = indexOfLastCongeValidation - congesPerPage;
  const currentCongesAValider = congesAValider.slice(indexOfFirstCongeValidation, indexOfLastCongeValidation);
  const totalPagesValidation = Math.ceil(congesAValider.length / congesPerPage);

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleNextPageValidation = () => {
    if (currentPageValidation < totalPagesValidation) setCurrentPageValidation(currentPageValidation + 1);
  };

  const handlePreviousPageValidation = () => {
    if (currentPageValidation > 1) setCurrentPageValidation(currentPageValidation - 1);
  };

  const handlePageChangeValidation = (pageNumber) => {
    setCurrentPageValidation(pageNumber);
  };

  const openModal = () => {
    setShowModal(true);
    setDisponibilite({
      disponible: null,
      message: "",
      congesExistants: []
    });
  };

  const closeModal = () => {
    setShowModal(false);
    setForm({
      typeConge: "",
      dateDebut: "",
      dateFin: "",
      motif: ""
    });
    setDisponibilite({
      disponible: null,
      message: "",
      congesExistants: []
    });
  };

  if (error) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto text-center">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8">
            <div className="text-red-500 text-4xl mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Erreur</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button 
              onClick={() => {
                setError(null);
                fetchConges();
              }}
              className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg transition-colors flex items-center gap-2 mx-auto"
            >
              {getIcon('🔄')}
              Réessayer
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* En-tête principal */}
        <div className="flex items-center gap-3 mb-6">
          {getIcon('📅', true)}
          <h1 className="text-2xl font-bold text-gray-800">Gestion des Congés</h1>
          {estResponsable && (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
              {getIcon('👑')}
              Responsable
            </span>
          )}
        </div>

        {/* Navigation par onglets */}
        <div className="bg-white rounded-lg p-1 mb-6 border border-gray-200 shadow-sm">
          <div className="flex flex-wrap gap-1">
            {[
              { key: 'soldes', label: 'Mes soldes', icon: '💰' },
              { key: 'historique', label: 'Historique', icon: '📊' },
              ...(estResponsable ? [{ key: 'validation', label: 'À valider', icon: '👑' }] : [])
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 min-w-[200px] px-4 py-3 rounded-md transition-all ${
                  activeTab === tab.key 
                    ? 'bg-gray-600 text-white shadow-sm' 
                    : 'text-gray-600 hover:bg-gray-100'
                } font-medium flex items-center justify-center gap-2`}
              >
                {getIcon(tab.icon)}
                {tab.label}
                {tab.key === 'validation' && congesAValider.length > 0 && (
                  <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                    {congesAValider.length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Bouton pour ouvrir la modal de demande */}
        <div className="mb-6">
          <button
            onClick={openModal}
            className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            {getIcon('➕')}
            Demander un congé
          </button>
        </div>

        {/* Modal de demande de congé */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg border border-gray-200 shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center p-6 border-b border-gray-200">
                <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                  {getIcon('➕')}
                  Nouvelle demande de congé
                </h3>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {getIcon('✕')}
                </button>
              </div>
              
              <form onSubmit={demanderConge} className="p-6">
                {disponibilite.disponible !== null && (
                  <div className={`mb-4 p-4 rounded-lg border ${
                    disponibilite.disponible 
                      ? 'bg-green-50 border-green-200 text-green-800' 
                      : 'bg-red-50 border-red-200 text-red-800'
                  }`}>
                    <div className="flex items-center gap-2 font-medium">
                      {disponibilite.disponible ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                      )}
                      {disponibilite.message}
                    </div>
                    
                    {!disponibilite.disponible && disponibilite.congesExistants.length > 0 && (
                      <div className="mt-3">
                        <p className="text-sm font-medium mb-2">Congés existants en conflit :</p>
                        <div className="space-y-2 max-h-32 overflow-y-auto">
                          {disponibilite.congesExistants.map((conge, index) => (
                            <div key={index} className="text-sm bg-white bg-opacity-50 p-2 rounded border">
                              <div className="flex justify-between">
                                <span className="font-medium">{conge.type}</span>
                                <span className={`px-2 py-1 rounded text-xs ${getStatutClass(conge.statut)}`}>
                                  {conge.statut}
                                </span>
                              </div>
                              <div className="text-gray-600">
                                {new Date(conge.dateDebut).toLocaleDateString('fr-FR')} - {new Date(conge.dateFin).toLocaleDateString('fr-FR')}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Type de congé *
                    </label>
                    <select 
                      name="typeConge"
                      value={form.typeConge}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    >
                      <option value="">Choisir un type</option>
                      <option value="Annuel">Annuel ({soldes?.annuel || 0} jours restants)</option>
                      <option value="Maladie">Maladie ({soldes?.maladie || 0} jours restants)</option>
                      <option value="Sans Solde">Sans solde</option>
                      <option value="Maternité">Maternité ({soldes?.maternite || 0} jours restants)</option>
                      <option value="Paternité">Paternité ({soldes?.paternite || 0} jours restants)</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    {form.dateDebut && form.dateFin && (
                      <div className="bg-blue-50 p-3 rounded-lg w-full border border-blue-200">
                        <div className="text-sm text-blue-700 flex items-center gap-2">
                          {getIcon('⏱️')}
                          <strong>{calculerJoursDemandes()} jour(s)</strong>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date de début *
                    </label>
                    <input
                      type="date"
                      name="dateDebut"
                      value={form.dateDebut}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date de fin *
                    </label>
                    <input
                      type="date"
                      name="dateFin"
                      value={form.dateFin}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Motif (optionnel)
                  </label>
                  <textarea
                    name="motif"
                    value={form.motif}
                    onChange={handleInputChange}
                    placeholder="Raison de votre demande de congé..."
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-vertical"
                  />
                </div>

                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={verificationLoading || disponibilite.disponible === false}
                    className={`px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                      verificationLoading || disponibilite.disponible === false
                        ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                        : 'bg-gray-600 hover:bg-gray-700 text-white'
                    }`}
                  >
                    {verificationLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Vérification...
                      </div>
                    ) : (
                      <>
                        {getIcon('📨')}
                        Envoyer la demande
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Onglet Soldes */}
        {activeTab === 'soldes' && soldes && (
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              {getIcon('💰')}
              Mes soldes de congé
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Carte Congés Annuels */}
              <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mr-4">
                    {getIcon('📅')}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Congés Annuels</h4>
                    <p className="text-gray-500 text-sm">Solde annuel</p>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Solde restant:</span>
                    <span className={`font-bold text-lg ${getSoldeColor(soldes.annuel || 0, 30)}`}>
                      {soldes.annuel || 0} jours
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    Sur 30 jours annuels
                  </div>
                </div>
              </div>

              {/* Carte Congés Maladie */}
              <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 mr-4">
                    {getIcon('🏥')}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Congés Maladie</h4>
                    <p className="text-gray-500 text-sm">Arrêts maladie</p>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Solde restant:</span>
                    <span className={`font-bold text-lg ${getSoldeColor(soldes.maladie || 0, 15)}`}>
                      {soldes.maladie || 0} jours
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    Sur 15 jours maladie
                  </div>
                </div>
              </div>

              {/* Carte Maternité */}
              <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center text-pink-600 mr-4">
                    {getIcon('👶')}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Maternité</h4>
                    <p className="text-gray-500 text-sm">Congé maternité</p>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Solde restant:</span>
                    <span className="font-bold text-lg text-gray-800">
                      {soldes.maternite || 0} jours
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    Sur 112 jours de maternité
                  </div>
                </div>
              </div>

              {/* Carte Paternité */}
              <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mr-4">
                    {getIcon('👨')}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Paternité</h4>
                    <p className="text-gray-500 text-sm">Congé paternité</p>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Solde restant:</span>
                    <span className="font-bold text-lg text-gray-800">
                      {soldes.paternite || 0} jours
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    Sur 14 jours de paternité
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Onglet Historique */}
        {activeTab === 'historique' && (
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                {getIcon('📋')}
                Historique de mes congés
              </h3>
            </div>
            
            {loading ? (
              <div className="text-center py-10">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Chargement de vos congés...</p>
              </div>
            ) : conges.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <div className="text-4xl mb-4">📭</div>
                <p className="text-lg">Aucune demande de congé pour le moment</p>
              </div>
            ) : (
              <>
                {/* Pagination */}
                {conges.length > 0 && (
                  <div className="bg-gray-50 p-4 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-gray-600 text-sm flex items-center gap-2">
                      {getIcon('📊')}
                      Affichage de {indexOfFirstConge + 1} à {Math.min(indexOfLastConge, conges.length)} sur {conges.length} congé(s)
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handlePreviousPage}
                        disabled={currentPage === 1}
                        className={`px-3 py-1 border border-gray-300 rounded text-sm flex items-center gap-1 ${
                          currentPage === 1 
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                            : 'bg-white text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {getIcon('◀')}
                        Précédent
                      </button>

                      <div className="flex gap-1">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                          <button
                            key={page}
                            onClick={() => handlePageChange(page)}
                            className={`px-3 py-1 border border-gray-300 rounded text-sm min-w-[40px] ${
                              currentPage === page 
                                ? 'bg-gray-600 text-white' 
                                : 'bg-white text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                      </div>

                      <button
                        onClick={handleNextPage}
                        disabled={currentPage === totalPages}
                        className={`px-3 py-1 border border-gray-300 rounded text-sm flex items-center gap-1 ${
                          currentPage === totalPages 
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                            : 'bg-white text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        Suivant
                        {getIcon('▶')}
                      </button>
                    </div>
                  </div>
                )}

                {/* Tableau des congés */}
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-600 text-white">
                        <th className="px-4 py-3 text-left text-sm font-semibold">Type</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Période</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Durée</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold">Statut</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Motif</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Date demande</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentConges.map((conge, index) => {
                        const duree = Math.ceil((new Date(conge.dateFin) - new Date(conge.dateDebut)) / (1000 * 60 * 60 * 24)) + 1;
                        
                        return (
                          <tr 
                            key={conge._id}
                            className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}
                          >
                            <td className="px-4 py-3">
                              <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getTypeCongeClass(conge.typeConge)}`}>
                                {conge.typeConge}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-sm text-gray-900">
                                {new Date(conge.dateDebut).toLocaleDateString('fr-FR')}
                              </div>
                              <div className="text-sm text-gray-500">
                                au {new Date(conge.dateFin).toLocaleDateString('fr-FR')}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-gray-600">
                              {duree} jour{duree > 1 ? 's' : ''}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatutClass(conge.statut)}`}>
                                {conge.statut}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-gray-600 max-w-xs">
                              {conge.motif || (
                                <span className="italic text-gray-400">
                                  Aucun motif
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-sm text-gray-600">
                                {new Date(conge.createdAt).toLocaleDateString('fr-FR')}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* Onglet Validation (pour les responsables) */}
        {activeTab === 'validation' && estResponsable && (
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                {getIcon('👑')}
                Congés à valider ({congesAValider.length})
              </h3>
              <p className="text-gray-600 mt-2">
                Demandes de congé en attente de validation de vos collaborateurs
              </p>
            </div>
            
            {loadingValidation ? (
              <div className="text-center py-10">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Chargement des congés à valider...</p>
              </div>
            ) : congesAValider.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <div className="flex justify-center mb-4">
                  <svg className="w-16 h-16 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-lg">Aucun congé en attente de validation</p>
                <p className="text-sm mt-2">Toutes les demandes de vos collaborateurs ont été traitées</p>
              </div>
            ) : (
              <>
                {/* Pagination */}
                {congesAValider.length > 0 && (
                  <div className="bg-gray-50 p-4 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-gray-600 text-sm flex items-center gap-2">
                      {getIcon('📊')}
                      Affichage de {indexOfFirstCongeValidation + 1} à {Math.min(indexOfLastCongeValidation, congesAValider.length)} sur {congesAValider.length} congé(s) à valider
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handlePreviousPageValidation}
                        disabled={currentPageValidation === 1}
                        className={`px-3 py-1 border border-gray-300 rounded text-sm flex items-center gap-1 ${
                          currentPageValidation === 1 
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                            : 'bg-white text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {getIcon('◀')}
                        Précédent
                      </button>

                      <div className="flex gap-1">
                        {Array.from({ length: totalPagesValidation }, (_, i) => i + 1).map(page => (
                          <button
                            key={page}
                            onClick={() => handlePageChangeValidation(page)}
                            className={`px-3 py-1 border border-gray-300 rounded text-sm min-w-[40px] ${
                              currentPageValidation === page 
                                ? 'bg-gray-600 text-white' 
                                : 'bg-white text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                      </div>

                      <button
                        onClick={handleNextPageValidation}
                        disabled={currentPageValidation === totalPagesValidation}
                        className={`px-3 py-1 border border-gray-300 rounded text-sm flex items-center gap-1 ${
                          currentPageValidation === totalPagesValidation 
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                            : 'bg-white text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        Suivant
                        {getIcon('▶')}
                      </button>
                    </div>
                  </div>
                )}

                {/* Tableau des congés à valider */}
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-600 text-white">
                        <th className="px-4 py-3 text-left text-sm font-semibold">Employé</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Type</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Période</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Durée</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Motif</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Date demande</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentCongesAValider.map((conge, index) => {
                        const duree = Math.ceil((new Date(conge.dateFin) - new Date(conge.dateDebut)) / (1000 * 60 * 60 * 24)) + 1;
                        
                        return (
                          <tr 
                            key={conge._id}
                            className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}
                          >
                            <td className="px-4 py-3">
                              <div className="font-medium text-gray-900">
                                {conge.user ? `${conge.user.nom} ${conge.user.prenom}` : "-"}
                              </div>
                              <div className="text-xs text-gray-500 mt-1">
                                {conge.user?.poste || "Poste non défini"}
                                {conge.user?.service?.nomService && ` • ${conge.user.service.nomService}`}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getTypeCongeClass(conge.typeConge)}`}>
                                {conge.typeConge}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-sm text-gray-900">
                                {new Date(conge.dateDebut).toLocaleDateString('fr-FR')}
                              </div>
                              <div className="text-sm text-gray-500">
                                au {new Date(conge.dateFin).toLocaleDateString('fr-FR')}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-gray-600">
                              {duree} jour{duree > 1 ? 's' : ''}
                            </td>
                            <td className="px-4 py-3 text-gray-600 max-w-xs">
                              {conge.motif || (
                                <span className="italic text-gray-400">
                                  Aucun motif
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-sm text-gray-600">
                                {new Date(conge.createdAt).toLocaleDateString('fr-FR')}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex gap-2 justify-center">
                                <button
                                  onClick={() => traiterConge(conge._id, "Approuvé")}
                                  className="bg-green-100 hover:bg-green-200 text-green-700 border border-green-300 px-3 py-1 rounded text-sm flex items-center gap-1 transition-colors"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                  Approuver
                                </button>
                                <button
                                  onClick={() => traiterConge(conge._id, "Rejeté")}
                                  className="bg-red-100 hover:bg-red-200 text-red-700 border border-red-300 px-3 py-1 rounded text-sm flex items-center gap-1 transition-colors"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                  Rejeter
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}