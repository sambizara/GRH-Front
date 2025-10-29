import React, { useEffect, useState, useRef } from "react";
import api from "../../api/axiosConfig";

export default function MesRapports() {
  const [rapports, setRapports] = useState([]);
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [fichier, setFichier] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [encadreurInfo, setEncadreurInfo] = useState(null);
  
  const fileInputRef = useRef(null);

  useEffect(() => { 
    fetchRapports();
    verifierEncadreur();
  }, []);

  const fetchRapports = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get("/rapports/mes-rapports");
      setRapports(res.data);
    } catch (err) {
      console.error("Erreur chargement rapports:", err);
      setError(err.response?.data?.message || "Erreur lors du chargement des rapports");
    } finally {
      setLoading(false);
    }
  };

  const verifierEncadreur = async () => {
    try {
      const response = await api.get("/rapports/debug-encadreur");
      setEncadreurInfo(response.data.stagiaire.encadreur);
      
      if (!response.data.stagiaire.encadreur) {
        setError("Aucun encadreur assigné à votre compte. Contactez l'administration.");
      }
    } catch (err) {
      console.error("Erreur vérification encadreur:", err);
    }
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
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/plain'
      ];
      
      if (!allowedTypes.includes(selectedFile.type)) {
        alert("Type de fichier non autorisé. Formats acceptés: PDF, Word, Excel, TXT");
        return;
      }
      
      setFichier(selectedFile);
    }
  };

  const deposer = async () => {
    if (!titre.trim() || !fichier) {
      alert("Veuillez remplir tous les champs obligatoires et sélectionner un fichier");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccessMessage("");
      setUploadProgress(0);

      const formData = new FormData();
      formData.append('titre', titre);
      formData.append('description', description);
      formData.append('fichier', fichier);
      
      const response = await api.post("/rapports", formData, {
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
      setDescription("");
      setFichier(null);
      setUploadProgress(0);
      setSuccessMessage(response.data.message);
      
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      await fetchRapports();
      
    } catch (err) {
      console.error("Erreur dépôt rapport:", err);
      
      let errorMessage = "Erreur lors du dépôt du rapport";
      
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      }
      
      setError(errorMessage);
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
      console.error("Erreur téléchargement:", err);
      alert(err.response?.data?.message || "Erreur lors du téléchargement du fichier");
    }
  };

  const marquerCorrige = async (rapportId) => {
    try {
      await api.put(`/rapports/${rapportId}/corrige`);
      alert("Rapport marqué comme corrigé");
      fetchRapports();
    } catch (err) {
      console.error("Erreur marquage corrigé:", err);
      alert("Erreur lors du marquage du rapport");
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
      case 'Correction demandée': return 'bg-red-100 text-red-800 border-red-200';
      case 'Corrigé': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatutIcon = (statut) => {
    switch(statut) {
      case 'Validé': return '✅';
      case 'Archivé': return '📁';
      case 'Brouillon': return '📝';
      case 'Envoyé': return '📤';
      case 'Lu': return '👁️';
      case 'Correction demandée': return '⚠️';
      case 'Corrigé': return '🔄';
      default: return '📄';
    }
  };

  if (loading && rapports.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement de vos rapports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* En-tête */}
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Mes Rapports</h1>
          <p className="text-gray-600">Déposez et gérez vos rapports de stage</p>
          
          {/* Info encadreur */}
          {encadreurInfo && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg inline-block">
              <div className="flex items-center gap-2 text-blue-800">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>Votre encadreur: <strong>{encadreurInfo.prenom} {encadreurInfo.nom}</strong></span>
              </div>
            </div>
          )}
        </div>

        {/* Messages d'alerte */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 text-red-800">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <span className="font-medium">Erreur:</span>
              <span>{error}</span>
            </div>
            <button 
              onClick={() => setError(null)}
              className="mt-2 text-sm text-red-600 hover:text-red-800"
            >
              × Fermer
            </button>
          </div>
        )}

        {successMessage && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 text-green-800">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-medium">Succès:</span>
              <span>{successMessage}</span>
            </div>
            <button 
              onClick={() => setSuccessMessage("")}
              className="mt-2 text-sm text-green-600 hover:text-green-800"
            >
              × Fermer
            </button>
          </div>
        )}

        {/* Formulaire de dépôt */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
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
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description (optionnelle)
              </label>
              <textarea 
                placeholder="Description du rapport..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows="3"
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={loading}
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
                accept=".pdf,.doc,.docx,.xls,.xlsx,.txt"
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                disabled={loading}
              />
              <p className="text-sm text-gray-500 mt-1">
                Formats acceptés: PDF, Word, Excel, TXT (max. 10MB)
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

            {/* Barre de progression */}
            {uploadProgress > 0 && (
              <div className="space-y-2">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <div className="text-sm text-gray-600 text-center">
                  Upload en cours... {uploadProgress}%
                </div>
              </div>
            )}

            <button 
              onClick={deposer}
              disabled={loading || !titre.trim() || !fichier}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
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
        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            Mes rapports déposés ({rapports.length})
          </h3>

          {rapports.length === 0 ? (
            <div className="text-center py-16 text-gray-500 bg-white rounded-xl border border-gray-200">
              <div className="text-gray-300 mb-4">
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-lg font-medium text-gray-400 mb-2">Aucun rapport déposé pour le moment</p>
              <p className="text-sm text-gray-500">Utilisez le formulaire ci-dessus pour déposer votre premier rapport</p>
            </div>
          ) : (
            <div className="space-y-4">
              {rapports.map(rapport => (
                <div key={rapport._id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <span className="text-blue-600 text-sm">
                            {getStatutIcon(rapport.statut)}
                          </span>
                        </div>
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-gray-800 mb-2">{rapport.titre}</h4>
                          
                          {rapport.description && (
                            <p className="text-gray-600 mb-3">{rapport.description}</p>
                          )}
                          
                          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              Déposé le {new Date(rapport.dateDepot).toLocaleDateString('fr-FR')}
                            </span>
                            <span className="flex items-center gap-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                              {rapport.fichier?.nom || 'Fichier'}
                            </span>
                            <span className="flex items-center gap-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                              </svg>
                              {formatFileSize(rapport.fichier?.taille || 0)}
                            </span>
                            {rapport.destinataire && (
                              <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                Encadreur: {rapport.destinataire.prenom} {rapport.destinataire.nom}
                              </span>
                            )}
                            {rapport.version > 1 && (
                              <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                                Version {rapport.version}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${getStatutColor(rapport.statut)}`}>
                        {rapport.statut}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => downloadRapport(rapport._id, rapport.fichier?.nom)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          Télécharger
                        </button>
                        {rapport.statut === 'Correction demandée' && (
                          <button
                            onClick={() => marquerCorrige(rapport._id)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Marquer corrigé
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Commentaire de l'encadreur */}
                  {rapport.commentaireEncadrant && (
                    <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <div className="flex items-start gap-2">
                        <svg className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                        <div>
                          <p className="text-sm font-medium text-yellow-800">Commentaire de votre encadreur:</p>
                          <p className="text-sm text-yellow-700 mt-1">{rapport.commentaireEncadrant}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* NOUVEAU : Affichage des remarques */}
                  {rapport.remarques && rapport.remarques.length > 0 && (
                    <div className="mt-4 border-t pt-4">
                      <h5 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                        <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                        </svg>
                        Remarques de votre encadreur ({rapport.remarques.length})
                      </h5>
                      <div className="space-y-3">
                        {rapport.remarques.map((remarque, index) => (
                          <div key={index} className={`p-3 rounded-lg border ${
                            remarque.type === 'correction' ? 'bg-red-50 border-red-200' :
                            remarque.type === 'suggestion' ? 'bg-blue-50 border-blue-200' :
                            remarque.type === 'validation' ? 'bg-green-50 border-green-200' :
                            'bg-gray-50 border-gray-200'
                          }`}>
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex items-center gap-2">
                                <span className={`px-2 py-1 rounded text-xs font-medium ${
                                  remarque.type === 'correction' ? 'bg-red-100 text-red-800' :
                                  remarque.type === 'suggestion' ? 'bg-blue-100 text-blue-800' :
                                  remarque.type === 'validation' ? 'bg-green-100 text-green-800' :
                                  'bg-gray-100 text-gray-800'
                                }`}>
                                  {remarque.type === 'correction' ? 'Correction' :
                                   remarque.type === 'suggestion' ? 'Suggestion' :
                                   remarque.type === 'validation' ? 'Validation' : 'Remarque'}
                                </span>
                                <span className="text-sm text-gray-500">
                                  Par {remarque.auteur?.prenom} {remarque.auteur?.nom}
                                </span>
                              </div>
                              <span className="text-xs text-gray-400">
                                {new Date(remarque.date).toLocaleDateString('fr-FR')}
                              </span>
                            </div>
                            <p className="text-sm text-gray-700">{remarque.message}</p>
                          </div>
                        ))}
                      </div>
                      
                      {rapport.statut === 'Correction demandée' && (
                        <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                          <div className="flex items-center gap-2 text-yellow-800">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                            <span className="text-sm font-medium">
                              Des corrections sont demandées. Veuillez apporter les modifications nécessaires.
                            </span>
                          </div>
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