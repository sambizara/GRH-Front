import React, { useEffect, useState, useRef } from "react";
import api from "../../api/axiosConfig";

export default function MesRapports() {
  const [rapports, setRapports] = useState([]);
  const [titre, setTitre] = useState("");
  const [fichier, setFichier] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [remarquesOpen, setRemarquesOpen] = useState({});
  const [remarquesData, setRemarquesData] = useState({});
  const [loadingRemarques, setLoadingRemarques] = useState({});
  
  const fileInputRef = useRef(null);

  useEffect(() => { 
    fetchRapports(); 
  }, []);

  const fetchRapports = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get("/rapports/mes-rapports");
      setRapports(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors du chargement des rapports");
    } finally {
      setLoading(false);
    }
  };

  const fetchRemarques = async (rapportId) => {
    try {
      setLoadingRemarques(prev => ({ ...prev, [rapportId]: true }));
      
      const res = await api.get(`/rapports/${rapportId}/remarques`);
      
      if (res.data.success) {
        setRemarquesData(prev => ({
          ...prev,
          [rapportId]: res.data.remarques
        }));
        setRemarquesOpen(prev => ({
          ...prev,
          [rapportId]: true
        }));
      } else {
        throw new Error(res.data.message || 'Erreur inconnue');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.error || 
                          "Erreur lors du chargement des remarques";
      
      alert(`❌ ${errorMessage}`);
    } finally {
      setLoadingRemarques(prev => ({ ...prev, [rapportId]: false }));
    }
  };

  const closeRemarques = (rapportId) => {
    setRemarquesOpen(prev => ({
      ...prev,
      [rapportId]: false
    }));
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.size > 10 * 1024 * 1024) {
        alert("Le fichier est trop volumineux. Taille maximale: 10MB");
        return;
      }
      
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ];
      
      if (!allowedTypes.includes(selectedFile.type)) {
        alert("Type de fichier non autorisé. Formats acceptés: PDF, Word, Excel");
        return;
      }
      
      setFichier(selectedFile);
    }
  };

  const deposer = async () => {
    if (!titre.trim() || !fichier) {
      alert("Veuillez remplir tous les champs et sélectionner un fichier");
      return;
    }

    try {
      setLoading(true);
      setUploadProgress(0);

      const formData = new FormData();
      formData.append('titre', titre);
      formData.append('fichier', fichier);
      
      await api.post("/rapports", formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percentCompleted);
        }
      });
      
      setTitre(""); 
      setFichier(null);
      setUploadProgress(0);
      
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      fetchRapports();
      alert("Rapport déposé avec succès!");
    } catch (err) {
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.error || 
                          "Erreur lors du dépôt du rapport";
      
      alert(`❌ ${errorMessage}`);
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const downloadRapport = async (rapportId, filename) => {
    try {
      const response = await api.get(`/rapports/download/${rapportId}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Erreur lors du téléchargement du fichier");
    }
  };

  const marquerCorrige = async (rapportId) => {
    try {
      await api.put(`/rapports/${rapportId}/corrige`);
      alert("Rapport marqué comme corrigé avec succès");
      fetchRapports();
    } catch (err) {
      alert(err.response?.data?.message || "Erreur lors du marquage du rapport");
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatutColor = (statut) => {
    switch(statut) {
      case 'Validé': return 'bg-green-100 text-green-800 border-green-200';
      case 'Archivé': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'Brouillon': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Envoyé': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Lu': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Correction demandée': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Corrigé': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeRemarqueColor = (type) => {
    switch(type) {
      case 'correction': return 'bg-red-100 text-red-800 border-red-200';
      case 'suggestion': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'validation': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeRemarqueIcon = (type) => {
    switch(type) {
      case 'correction': return '🔧';
      case 'suggestion': return '💡';
      case 'validation': return '✅';
      default: return '💬';
    }
  };

  if (loading && rapports.length === 0) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h1 className="text-2xl font-bold text-gray-800">Mes Rapports</h1>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Chargement de vos rapports...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* En-tête principal */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h1 className="text-2xl font-bold text-gray-800">Mes Rapports</h1>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 text-red-800">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Formulaire de dépôt */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            Déposer un nouveau rapport
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Titre du rapport *
              </label>
              <input 
                type="text"
                placeholder="Ex: Rapport de stage semestre 1"
                value={titre}
                onChange={e => setTitre(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-gray-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fichier *
              </label>
              <input 
                ref={fileInputRef}
                type="file"
                onChange={handleFileSelect}
                accept=".pdf,.doc,.docx,.xls,.xlsx"
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
              />
              <p className="text-sm text-gray-500 mt-1">
                Formats acceptés: PDF, Word, Excel (max. 10MB)
              </p>
              
              {fichier && (
                <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span className="font-medium text-green-800">{fichier.name}</span>
                    </div>
                    <span className="text-sm text-green-600">
                      {formatFileSize(fichier.size)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {uploadProgress > 0 && (
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
            )}

            <button 
              onClick={deposer}
              disabled={loading || !titre.trim() || !fichier}
              className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  {uploadProgress > 0 ? `Upload... ${uploadProgress}%` : 'Dépot en cours...'}
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  Déposer le rapport
                </>
              )}
            </button>
          </div>
        </div>

        {/* Liste des rapports */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            Mes rapports déposés ({rapports.length})
          </h3>

          {rapports.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <div className="text-gray-300 mb-3">
                <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-lg font-medium text-gray-400">Aucun rapport déposé pour le moment</p>
            </div>
          ) : (
            <div className="space-y-4">
              {rapports.map(rapport => (
                <div key={rapport._id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center">
                          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        
                        <div>
                          <h4 className="font-semibold text-gray-800">{rapport.titre}</h4>
                          <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                            <span className="flex items-center gap-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              {new Date(rapport.dateDepot).toLocaleDateString('fr-FR')}
                            </span>
                            <span className="flex items-center gap-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                              </svg>
                              {formatFileSize(rapport.fichier.taille)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {rapport.destinataire && (
                        <div className="text-sm text-gray-600 mb-2">
                          <span className="font-medium">Encadrant:</span> {rapport.destinataire.prenom} {rapport.destinataire.nom}
                        </div>
                      )}

                      {rapport.commentaireEncadrant && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-2">
                          <div className="flex items-start gap-2">
                            <svg className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                            <div>
                              <p className="text-blue-800 font-medium text-sm">Commentaire de l'encadrant:</p>
                              <p className="text-blue-700 text-sm mt-1">{rapport.commentaireEncadrant}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex flex-col items-end gap-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${getStatutColor(rapport.statut)}`}>
                        {rapport.statut}
                      </span>
                      
                      <div className="flex gap-2">
                        {(rapport.statut === 'Correction demandée' || rapport.remarques?.length > 0) && (
                          <button
                            onClick={() => fetchRemarques(rapport._id)}
                            disabled={loadingRemarques[rapport._id]}
                            className="bg-orange-500 hover:bg-orange-600 text-white px-3 py-1 rounded text-sm flex items-center gap-1 transition-colors disabled:bg-orange-300"
                          >
                            {loadingRemarques[rapport._id] ? (
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                              </svg>
                            )}
                            Remarques
                            {rapport.remarques?.length > 0 && (
                              <span className="bg-white text-orange-600 rounded-full w-5 h-5 text-xs flex items-center justify-center">
                                {rapport.remarques.length}
                              </span>
                            )}
                          </button>
                        )}

                        {rapport.statut === 'Correction demandée' && (
                          <button
                            onClick={() => marquerCorrige(rapport._id)}
                            className="bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1 rounded text-sm flex items-center gap-1 transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Corrigé
                          </button>
                        )}

                        <button
                          onClick={() => downloadRapport(rapport._id, rapport.fichier.nom)}
                          className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded text-sm flex items-center gap-1 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          Télécharger
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Section des remarques */}
                  {remarquesOpen[rapport._id] && (
                    <div className="mt-4 border-t border-gray-200 pt-4">
                      <div className="flex justify-between items-center mb-3">
                        <h5 className="text-md font-semibold text-gray-800 flex items-center gap-2">
                          <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                          </svg>
                          Remarques ({remarquesData[rapport._id]?.length || 0})
                        </h5>
                        <button
                          onClick={() => closeRemarques(rapport._id)}
                          className="text-gray-500 hover:text-gray-700"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>

                      {remarquesData[rapport._id] && remarquesData[rapport._id].length > 0 ? (
                        <div className="space-y-3">
                          {remarquesData[rapport._id].map((remarque, index) => (
                            <div key={index} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                              <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-2">
                                  <span className={`px-2 py-1 rounded text-xs font-medium ${getTypeRemarqueColor(remarque.type)}`}>
                                    {getTypeRemarqueIcon(remarque.type)} {remarque.type}
                                  </span>
                                  <span className="text-sm text-gray-600">
                                    Par {remarque.auteur?.prenom} {remarque.auteur?.nom}
                                  </span>
                                </div>
                                <span className="text-xs text-gray-500">
                                  {new Date(remarque.date).toLocaleDateString('fr-FR')}
                                </span>
                              </div>
                              <p className="text-gray-700 text-sm whitespace-pre-wrap">{remarque.message}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-4 text-gray-500">
                          <p>Aucune remarque pour ce rapport</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}