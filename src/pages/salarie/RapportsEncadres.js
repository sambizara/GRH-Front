import React, { useEffect, useState } from "react";
import api from "../../api/axiosConfig";

export default function RapportsEncadres() {
  const [rapports, setRapports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState('nonLus');
  const [selectedRapport, setSelectedRapport] = useState(null);
  const [commentaire, setCommentaire] = useState("");
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [showRemarqueModal, setShowRemarqueModal] = useState(false);
  const [remarqueMessage, setRemarqueMessage] = useState("");
  const [remarqueType, setRemarqueType] = useState("remarque");

  const [stats, setStats] = useState({
    recus: 0,
    nonLus: 0,
    lus: 0,
    valides: 0,
    corrections: 0
  });

  const getIcon = (iconName) => {
    const iconClass = "w-5 h-5";
    
    switch(iconName) {
      case '📨':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
        );
      case '🔍':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        );
      case '📥':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        );
      case '✅':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case '👤':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        );
      case '💬':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
          </svg>
        );
      default:
        return <span className={iconClass}>•</span>;
    }
  };

  useEffect(() => {
    fetchRapportsRecus();
    fetchStats();
  }, []);

  const fetchRapportsRecus = async () => {
    setLoading(true);
    try {
      const response = await api.get("/rapports/recus");
      setRapports(response.data);
    } catch (error) {
      console.error("Erreur chargement rapports reçus:", error);
      alert("Erreur lors du chargement des rapports reçus");
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get("/rapports/stats");
      setStats(response.data);
    } catch (error) {
      console.error("Erreur chargement stats:", error);
    }
  };

  const marquerCommeLu = async (rapportId) => {
    try {
      await api.put(`/rapports/${rapportId}/lu`);
      
      setRapports(prevRapports => 
        prevRapports.map(rapport => 
          rapport._id === rapportId 
            ? { ...rapport, statut: 'Lu', dateLecture: new Date() }
            : rapport
        )
      );
      
      setStats(prev => ({
        ...prev,
        nonLus: prev.nonLus - 1,
        lus: prev.lus + 1
      }));
      
    } catch (error) {
      console.error("Erreur marquer comme lu:", error);
      alert("Erreur lors du marquage du rapport");
    }
  };

  const ouvrirValidationModal = (rapport) => {
    setSelectedRapport(rapport);
    setCommentaire("");
    setShowValidationModal(true);
  };

  const validerRapport = async () => {
    if (!selectedRapport) return;

    try {
      await api.put(`/rapports/${selectedRapport._id}/valider`, {
        commentaire: commentaire
      });
      
      setRapports(prevRapports => 
        prevRapports.map(rapport => 
          rapport._id === selectedRapport._id 
            ? { 
                ...rapport, 
                statut: 'Validé', 
                commentaireEncadrant: commentaire,
                dateValidation: new Date()
              }
            : rapport
        )
      );
      
      setStats(prev => ({
        ...prev,
        valides: prev.valides + 1,
        lus: prev.lus - 1
      }));
      
      setShowValidationModal(false);
      setSelectedRapport(null);
      setCommentaire("");
      
      alert("Rapport validé avec succès!");
    } catch (error) {
      console.error("Erreur validation:", error);
      alert("Erreur lors de la validation du rapport");
    }
  };

  const ouvrirRemarqueModal = (rapport) => {
    setSelectedRapport(rapport);
    setRemarqueMessage("");
    setRemarqueType("remarque");
    setShowRemarqueModal(true);
  };

  const ajouterRemarque = async () => {
    if (!remarqueMessage.trim()) {
      alert("Veuillez saisir un message");
      return;
    }

    try {
      await api.post(`/rapports/${selectedRapport._id}/remarques`, {
        message: remarqueMessage,
        type: remarqueType
      });

      alert("Remarque ajoutée avec succès");
      setShowRemarqueModal(false);
      setSelectedRapport(null);
      setRemarqueMessage("");
      
      // Recharger les rapports
      fetchRapportsRecus();
      
    } catch (error) {
      console.error("Erreur ajout remarque:", error);
      alert(error.response?.data?.message || "Erreur lors de l'ajout de la remarque");
    }
  };

  const telechargerRapport = async (rapportId, fileName) => {
    try {
      const response = await api.get(`/rapports/download/${rapportId}`, {
        responseType: 'blob'
      });
      
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName || 'rapport.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Erreur téléchargement:", error);
      alert("Erreur lors du téléchargement du rapport");
    }
  };

  const getFilteredRapports = () => {
    let filtered = rapports.filter(rapport =>
      rapport.user?.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rapport.user?.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rapport.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rapport.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (activeTab === 'nonLus') {
      filtered = filtered.filter(rapport => rapport.statut === 'Envoyé');
    } else if (activeTab === 'lus') {
      filtered = filtered.filter(rapport => rapport.statut === 'Lu');
    } else if (activeTab === 'valides') {
      filtered = filtered.filter(rapport => rapport.statut === 'Validé');
    } else if (activeTab === 'corrections') {
      filtered = filtered.filter(rapport => rapport.statut === 'Correction demandée');
    }

    return filtered;
  };

  const filteredRapports = getFilteredRapports();

  const getStatutClass = (statut) => {
    switch (statut) {
      case "Envoyé":
        return "bg-blue-100 text-blue-800 border border-blue-200";
      case "Lu":
        return "bg-green-100 text-green-800 border border-green-200";
      case "Validé":
        return "bg-emerald-100 text-emerald-800 border border-emerald-200";
      case "Correction demandée":
        return "bg-red-100 text-red-800 border border-red-200";
      case "Corrigé":
        return "bg-purple-100 text-purple-800 border border-purple-200";
      case "Archivé":
        return "bg-gray-100 text-gray-800 border border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border border-gray-200";
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center gap-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-800"></div>
              <span>Chargement...</span>
            </div>
          </div>
        </div>
      )}

      {/* En-tête */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          {getIcon('📨')}
          <h1 className="text-2xl font-bold text-gray-800">Rapports Reçus</h1>
        </div>
        
        <div className="relative">
          <input
            type="text"
            placeholder="Rechercher par stagiaire, titre..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full sm:w-80 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            {getIcon('🔍')}
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
          <div className="text-sm text-gray-600 flex items-center gap-2">
            {getIcon('📨')}
            Total reçus
          </div>
          <div className="text-2xl font-bold text-gray-800">{stats.recus}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-blue-200 shadow-sm border-2">
          <div className="text-sm text-blue-600 flex items-center gap-2">
            {getIcon('🔔')}
            Non lus
          </div>
          <div className="text-2xl font-bold text-blue-800">{stats.nonLus}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
          <div className="text-sm text-gray-600 flex items-center gap-2">
            {getIcon('👁️')}
            Lus
          </div>
          <div className="text-2xl font-bold text-gray-800">{stats.lus}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
          <div className="text-sm text-gray-600 flex items-center gap-2">
            {getIcon('✅')}
            Validés
          </div>
          <div className="text-2xl font-bold text-gray-800">{stats.valides}</div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
          <div className="text-sm text-gray-600 flex items-center gap-2">
            {getIcon('💬')}
            Corrections
          </div>
          <div className="text-2xl font-bold text-gray-800">{stats.corrections}</div>
        </div>
      </div>

      {/* Onglets */}
      <div className="bg-white rounded-lg p-1 mb-6 border border-gray-200 shadow-sm">
        <div className="flex flex-wrap gap-1">
          {[
            { key: 'nonLus', label: 'Non lus', count: stats.nonLus, color: 'blue' },
            { key: 'lus', label: 'Lus', count: stats.lus, color: 'green' },
            { key: 'valides', label: 'Validés', count: stats.valides, color: 'emerald' },
            { key: 'corrections', label: 'Corrections', count: stats.corrections, color: 'red' },
            { key: 'tous', label: 'Tous', count: stats.recus, color: 'gray' }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 min-w-[150px] px-4 py-3 rounded-md transition-all ${
                activeTab === tab.key 
                  ? 'bg-gray-600 text-white shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-100'
              } font-medium`}
            >
              {tab.label}
              <span className={`ml-2 px-2 py-1 rounded-full text-xs font-bold ${
                activeTab === tab.key ? 'bg-white bg-opacity-20' : 'bg-gray-200'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Tableau des rapports */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        {filteredRapports.length === 0 ? (
          <div className="text-center py-10 text-gray-500">
            {searchTerm || activeTab !== 'tous' 
              ? `Aucun rapport trouvé` 
              : "Aucun rapport reçu"
            }
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-600 text-white">
                  <th className="px-4 py-3 text-left text-sm font-semibold">Stagiaire</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Titre</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Description</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Date réception</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Statut</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRapports.map((rapport, index) => (
                  <tr key={rapport._id} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                    <td className="px-4 py-3 text-sm border-t border-gray-200">
                      <div className="flex items-center gap-2">
                        {getIcon('👤')}
                        <div>
                          <div className="font-medium">
                            {rapport.user ? `${rapport.user.prenom} ${rapport.user.nom}` : "-"}
                          </div>
                          <div className="text-xs text-gray-500">
                            {rapport.user?.role} • {rapport.user?.poste}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm border-t border-gray-200 font-medium">
                      {rapport.titre}
                    </td>
                    <td className="px-4 py-3 text-sm border-t border-gray-200 text-gray-600">
                      {rapport.description || "Aucune description"}
                    </td>
                    <td className="px-4 py-3 text-sm border-t border-gray-200">
                      {new Date(rapport.dateDepot).toLocaleDateString('fr-FR')}
                      <div className="text-xs text-gray-500">
                        {new Date(rapport.dateDepot).toLocaleTimeString('fr-FR')}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm border-t border-gray-200">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatutClass(rapport.statut)}`}>
                        {rapport.statut}
                      </span>
                      {rapport.dateLecture && (
                        <div className="text-xs text-gray-500 mt-1">
                          Lu le {new Date(rapport.dateLecture).toLocaleDateString('fr-FR')}
                        </div>
                      )}
                      {rapport.remarques && rapport.remarques.length > 0 && (
                        <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                          {getIcon('💬')}
                          {rapport.remarques.length} remarque(s)
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm border-t border-gray-200">
                      <div className="flex gap-2 flex-wrap">
                        <button
                          onClick={() => telechargerRapport(rapport._id, rapport.fichier?.nom)}
                          className="bg-green-100 hover:bg-green-200 text-green-700 px-3 py-1 rounded text-sm flex items-center gap-1 transition-colors border border-green-300"
                        >
                          {getIcon('📥')}
                          Télécharger
                        </button>
                        {rapport.statut === 'Envoyé' && (
                          <button
                            onClick={() => marquerCommeLu(rapport._id)}
                            className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-1 rounded text-sm flex items-center gap-1 transition-colors border border-blue-300"
                          >
                            {getIcon('👁️')}
                            Marquer lu
                          </button>
                        )}
                        <button
                          onClick={() => ouvrirRemarqueModal(rapport)}
                          className="bg-orange-100 hover:bg-orange-200 text-orange-700 px-3 py-1 rounded text-sm flex items-center gap-1 transition-colors border border-orange-300"
                        >
                          {getIcon('💬')}
                          Remarque
                        </button>
                        {(rapport.statut === 'Lu' || rapport.statut === 'Envoyé') && (
                          <button
                            onClick={() => ouvrirValidationModal(rapport)}
                            className="bg-emerald-100 hover:bg-emerald-200 text-emerald-700 px-3 py-1 rounded text-sm flex items-center gap-1 transition-colors border border-emerald-300"
                          >
                            {getIcon('✅')}
                            Valider
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de validation */}
      {showValidationModal && selectedRapport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
            <div className="bg-gray-600 text-white px-6 py-4 rounded-t-lg">
              <h2 className="text-xl font-semibold">Valider le rapport</h2>
            </div>
            
            <div className="p-6">
              <div className="mb-4">
                <h3 className="font-semibold text-gray-800 mb-2">Rapport à valider :</h3>
                <p className="text-gray-600">{selectedRapport.titre}</p>
                <p className="text-sm text-gray-500">
                  Par {selectedRapport.user?.prenom} {selectedRapport.user?.nom}
                </p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Commentaire (optionnel)
                </label>
                <textarea
                  value={commentaire}
                  onChange={(e) => setCommentaire(e.target.value)}
                  placeholder="Ajouter un commentaire pour le stagiaire..."
                  rows="4"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowValidationModal(false)}
                  className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors font-medium"
                >
                  Annuler
                </button>
                <button
                  onClick={validerRapport}
                  className="px-6 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition-colors font-medium flex items-center gap-2"
                >
                  {getIcon('✅')}
                  Valider le rapport
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de remarque */}
      {showRemarqueModal && selectedRapport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
            <div className="bg-orange-600 text-white px-6 py-4 rounded-t-lg">
              <h2 className="text-xl font-semibold">Ajouter une remarque</h2>
            </div>
            
            <div className="p-6">
              <div className="mb-4">
                <h3 className="font-semibold text-gray-800 mb-2">Rapport :</h3>
                <p className="text-gray-600">{selectedRapport.titre}</p>
                <p className="text-sm text-gray-500">
                  Par {selectedRapport.user?.prenom} {selectedRapport.user?.nom}
                </p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type de remarque
                </label>
                <select
                  value={remarqueType}
                  onChange={(e) => setRemarqueType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                >
                  <option value="remarque">Remarque générale</option>
                  <option value="suggestion">Suggestion</option>
                  <option value="correction">Demande de correction</option>
                  <option value="validation">Validation partielle</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Votre remarque *
                </label>
                <textarea
                  value={remarqueMessage}
                  onChange={(e) => setRemarqueMessage(e.target.value)}
                  placeholder={`Ex: ${remarqueType === 'correction' ? 'Veuillez corriger la partie sur...' : 'Excellent travail sur...'}`}
                  rows="4"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
                <p className="text-sm text-gray-500 mt-1">
                  {remarqueMessage.length}/500 caractères
                </p>
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowRemarqueModal(false)}
                  className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors font-medium"
                >
                  Annuler
                </button>
                <button
                  onClick={ajouterRemarque}
                  className="px-6 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors font-medium flex items-center gap-2"
                >
                  {getIcon('💬')}
                  Ajouter la remarque
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}