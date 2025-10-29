import React, { useEffect, useState } from "react";
import api from "../../api/axiosConfig";

export default function Rapports() {
  const [rapports, setRapports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState('tous');
  const [currentPage, setCurrentPage] = useState(1);
  const [rapportsPerPage] = useState(10);
  const [stats, setStats] = useState({
    total: 0,
    envoyes: 0,
    lus: 0,
    valides: 0,
    archives: 0
  });

  // Fonction pour générer les icônes
  const getIcon = (iconName, isLarge = false) => {
    const iconClass = `w-5 h-5 ${isLarge ? 'w-6 h-6' : ''}`;
    
    switch(iconName) {
      case '📘':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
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
      case '📁':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
          </svg>
        );
      case '📊':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        );
      default:
        return <span className={iconClass}>•</span>;
    }
  };

  useEffect(() => {
    fetchRapports();
    fetchStats();
  }, []);

  const fetchRapports = async () => {
    setLoading(true);
    try {
      const response = await api.get("/rapports/all");
      setRapports(response.data);
    } catch (error) {
      console.error("Erreur chargement rapports:", error);
      alert("Erreur lors du chargement des rapports");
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

  const archiverRapport = async (rapportId) => {
    try {
      await api.put(`/rapports/${rapportId}/archiver`);
      alert("Rapport archivé avec succès");
      fetchRapports();
      fetchStats();
    } catch (error) {
      console.error("Erreur archivage:", error);
      alert(error.response?.data?.message || "Erreur lors de l'archivage du rapport");
    }
  };

  const getStatutClass = (statut) => {
    switch (statut) {
      case "Validé":
        return "bg-green-100 text-green-800 border border-green-200";
      case "Archivé":
        return "bg-gray-100 text-gray-800 border border-gray-200";
      case "Brouillon":
        return "bg-yellow-100 text-yellow-800 border border-yellow-200";
      case "Envoyé":
        return "bg-blue-100 text-blue-800 border border-blue-200";
      case "Lu":
        return "bg-purple-100 text-purple-800 border border-purple-200";
      default:
        return "bg-gray-100 text-gray-800 border border-gray-200";
    }
  };

  // Filtrer les rapports
  const getFilteredRapports = () => {
    let filtered = rapports.filter(rapport =>
      rapport.user?.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rapport.user?.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rapport.destinataire?.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rapport.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rapport.statut?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (activeTab !== 'tous') {
      filtered = filtered.filter(rapport => rapport.statut === activeTab);
    }

    return filtered;
  };

  const filteredRapports = getFilteredRapports();
  const indexOfLastRapport = currentPage * rapportsPerPage;
  const indexOfFirstRapport = indexOfLastRapport - rapportsPerPage;
  const currentRapports = filteredRapports.slice(indexOfFirstRapport, indexOfLastRapport);
  const totalPages = Math.ceil(filteredRapports.length / rapportsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchTerm]);

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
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
          {getIcon('📘', true)}
          <h1 className="text-2xl font-bold text-gray-800">Gestion des Rapports</h1>
        </div>
        
        <div className="relative">
          <input
            type="text"
            placeholder="Rechercher par stagiaire, encadrant, titre..."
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
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
          <div className="text-sm text-gray-600 flex items-center gap-2">
            {getIcon('📊')}
            Total
          </div>
          <div className="text-2xl font-bold text-gray-800">{stats.total}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
          <div className="text-sm text-gray-600 flex items-center gap-2">
            {getIcon('📤')}
            Envoyés
          </div>
          <div className="text-2xl font-bold text-gray-800">{stats.envoyes}</div>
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
            {getIcon('📁')}
            Archivés
          </div>
          <div className="text-2xl font-bold text-gray-800">{stats.archives}</div>
        </div>
      </div>

      {/* Onglets */}
      <div className="bg-white rounded-lg p-1 mb-6 border border-gray-200 shadow-sm">
        <div className="flex flex-wrap gap-1">
          {[
            { key: 'tous', label: 'Tous les rapports', count: stats.total, icon: '📊' },
            { key: 'Envoyé', label: 'Envoyés', count: stats.envoyes, icon: '📤' },
            { key: 'Lu', label: 'Lus', count: stats.lus, icon: '👁️' },
            { key: 'Validé', label: 'Validés', count: stats.valides, icon: '✅' },
            { key: 'Archivé', label: 'Archivés', count: stats.archives, icon: '📁' }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 min-w-[150px] px-4 py-3 rounded-md transition-all ${
                activeTab === tab.key 
                  ? 'bg-gray-600 text-white shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-100'
              } font-medium flex items-center justify-center gap-2`}
            >
              {tab.label}
              <span className={`px-2 py-1 rounded-full text-xs font-bold ${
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
              : "Aucun rapport validé"
            }
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-600 text-white">
                  <th className="px-4 py-3 text-left text-sm font-semibold">Stagiaire</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Encadrant</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Titre</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Fichier</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Date dépôt</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Statut</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentRapports.map((rapport, index) => (
                  <tr key={rapport._id} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                    <td className="px-4 py-3 text-sm border-t border-gray-200">
                      <div>
                        <div className="font-medium">
                          {rapport.user ? `${rapport.user.prenom} ${rapport.user.nom}` : "-"}
                        </div>
                        <div className="text-xs text-gray-500">
                          {rapport.user?.role}
                          {rapport.user?.service && ` • ${rapport.user.service}`}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm border-t border-gray-200">
                      <div>
                        <div className="font-medium">
                          {rapport.destinataire ? `${rapport.destinataire.prenom} ${rapport.destinataire.nom}` : "-"}
                        </div>
                        <div className="text-xs text-gray-500">
                          {rapport.destinataire?.role}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm border-t border-gray-200 font-medium">
                      {rapport.titre}
                    </td>
                    <td className="px-4 py-3 text-sm border-t border-gray-200">
                      {rapport.fichier ? (
                        <button
                          onClick={() => telechargerRapport(rapport._id, rapport.fichier.nom)}
                          className="bg-green-100 hover:bg-green-200 text-green-700 px-3 py-1 rounded text-sm flex items-center gap-1 transition-colors border border-green-300"
                        >
                          {getIcon('📥')}
                          Télécharger
                        </button>
                      ) : (
                        <span className="text-gray-400 italic">Aucun fichier</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm border-t border-gray-200">
                      <div className="text-sm text-gray-600">
                        {new Date(rapport.dateDepot).toLocaleDateString('fr-FR')}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm border-t border-gray-200">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatutClass(rapport.statut)}`}>
                        {rapport.statut}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm border-t border-gray-200">
                      <div className="flex gap-2">
                        {rapport.statut === "Validé" && (
                          <button
                            onClick={() => archiverRapport(rapport._id)}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm flex items-center gap-1 transition-colors border border-gray-300"
                          >
                            {getIcon('📁')}
                            Archiver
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

      {/* Pagination */}
      {filteredRapports.length > rapportsPerPage && (
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm mt-6 flex justify-between items-center">
          <div className="text-gray-600 text-sm">
            Affichage de {indexOfFirstRapport + 1} à {Math.min(indexOfLastRapport, filteredRapports.length)} sur {filteredRapports.length} rapport(s)
          </div>
          <div className="flex gap-2">
            <button
              onClick={handlePreviousPage}
              disabled={currentPage === 1}
              className={`px-3 py-1 border border-gray-300 rounded text-sm ${
                currentPage === 1 ? 'bg-gray-100 text-gray-400' : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Précédent
            </button>
            <span className="px-3 py-1 text-sm text-gray-600">
              Page {currentPage} sur {totalPages}
            </span>
            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className={`px-3 py-1 border border-gray-300 rounded text-sm ${
                currentPage === totalPages ? 'bg-gray-100 text-gray-400' : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Suivant
            </button>
          </div>
        </div>
      )}
    </div>
  );
}