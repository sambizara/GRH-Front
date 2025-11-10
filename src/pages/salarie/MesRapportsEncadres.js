import React, { useEffect, useState } from "react";
import api from "../../api/axiosConfig";

export default function MesRapportsEncadres() {
  const [rapports, setRapports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedRapport, setSelectedRapport] = useState(null);
  const [commentaire, setCommentaire] = useState("");
  const [remarqueMessage, setRemarqueMessage] = useState("");
  const [remarqueType, setRemarqueType] = useState("remarque");
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [showRemarqueModal, setShowRemarqueModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => { 
    fetchRapports(); 
  }, []);

  const fetchRapports = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get("/rapports/recus");
      setRapports(res.data);
    } catch (err) {
      console.error("Erreur chargement rapports:", err);
      setError(err.response?.data?.message || "Erreur lors du chargement des rapports");
    } finally {
      setLoading(false);
    }
  };

  const marquerCommeLu = async (rapportId) => {
    try {
      setActionLoading(rapportId);
      await api.put(`/rapports/${rapportId}/lu`);
      alert("Rapport marqué comme lu avec succès");
      fetchRapports();
    } catch (err) {
      console.error("Erreur marquage lu:", err);
      alert(err.response?.data?.message || "Erreur lors du marquage du rapport");
    } finally {
      setActionLoading(null);
    }
  };

  const validerRapport = async () => {
    if (!selectedRapport) return;

    try {
      setActionLoading(selectedRapport._id);
      await api.put(`/rapports/${selectedRapport._id}/valider`, {
        commentaire: commentaire.trim()
      });
      alert("Rapport validé avec succès ! L'attestation de stage a été générée automatiquement.");
      setShowValidationModal(false);
      setCommentaire("");
      setSelectedRapport(null);
      fetchRapports();
    } catch (err) {
      console.error("Erreur validation:", err);
      alert(err.response?.data?.message || "Erreur lors de la validation du rapport");
    } finally {
      setActionLoading(null);
    }
  };

  const ajouterRemarque = async () => {
    if (!selectedRapport || !remarqueMessage.trim()) {
      alert("Veuillez saisir un message");
      return;
    }

    try {
      setActionLoading(selectedRapport._id);
      await api.post(`/rapports/${selectedRapport._id}/remarques`, {
        message: remarqueMessage.trim(),
        type: remarqueType
      });
      
      let message = "Remarque ajoutée avec succès";
      if (remarqueType === 'correction') {
        message += " - Le rapport a été marqué comme nécessitant des corrections";
      }
      
      alert(message);
      setShowRemarqueModal(false);
      setRemarqueMessage("");
      setRemarqueType("remarque");
      setSelectedRapport(null);
      fetchRapports();
    } catch (err) {
      console.error("Erreur ajout remarque:", err);
      alert(err.response?.data?.message || "Erreur lors de l'ajout de la remarque");
    } finally {
      setActionLoading(null);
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
      alert("Erreur lors du téléchargement du fichier");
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

  const getStatutIcon = (statut) => {
    switch(statut) {
      case 'Validé': return '✅';
      case 'Envoyé': return '📤';
      case 'Lu': return '👁️';
      case 'Correction demandée': return '🔧';
      case 'Corrigé': return '📝';
      default: return '📄';
    }
  };

  const getActionsDisponibles = (rapport) => {
    const actions = [];
    
    if (rapport.statut === 'Envoyé') {
      actions.push({ label: 'Marquer comme lu', action: 'lu', color: 'blue' });
    }
    
    if (rapport.statut === 'Envoyé' || rapport.statut === 'Lu' || rapport.statut === 'Corrigé') {
      actions.push({ label: 'Valider', action: 'valider', color: 'green' });
    }
    
    if (rapport.statut !== 'Validé' && rapport.statut !== 'Archivé') {
      actions.push({ label: 'Ajouter remarque', action: 'remarque', color: 'orange' });
    }
    
    return actions;
  };

  const openValidationModal = (rapport) => {
    setSelectedRapport(rapport);
    setCommentaire("");
    setShowValidationModal(true);
  };

  const openRemarqueModal = (rapport) => {
    setSelectedRapport(rapport);
    setRemarqueMessage("");
    setRemarqueType("remarque");
    setShowRemarqueModal(true);
  };

  if (loading && rapports.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des rapports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* En-tête */}
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Rapports Encadrés</h1>
          <p className="text-gray-600">Gérez les rapports de stage de vos stagiaires</p>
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

        {/* Statistiques */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="text-2xl font-bold text-blue-600">{rapports.length}</div>
            <div className="text-sm text-gray-600">Total rapports</div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="text-2xl font-bold text-orange-600">
              {rapports.filter(r => r.statut === 'Envoyé').length}
            </div>
            <div className="text-sm text-gray-600">En attente</div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="text-2xl font-bold text-green-600">
              {rapports.filter(r => r.statut === 'Validé').length}
            </div>
            <div className="text-sm text-gray-600">Validés</div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="text-2xl font-bold text-purple-600">
              {rapports.filter(r => r.statut === 'Lu').length}
            </div>
            <div className="text-sm text-gray-600">Lus</div>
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
            Rapports reçus ({rapports.length})
          </h3>

          {rapports.length === 0 ? (
            <div className="text-center py-16 text-gray-500 bg-white rounded-xl border border-gray-200">
              <div className="text-gray-300 mb-4">
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-lg font-medium text-gray-400">Aucun rapport à encadrer</p>
              <p className="text-gray-500 mt-2">Les rapports de vos stagiaires apparaîtront ici</p>
            </div>
          ) : (
            <div className="space-y-6">
              {rapports.map(rapport => {
                const actions = getActionsDisponibles(rapport);
                
                return (
                  <div key={rapport._id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <h4 className="text-lg font-semibold text-gray-800">{rapport.titre}</h4>
                          <span className={`px-3 py-1 rounded-full text-sm font-semibold border flex items-center gap-1 ${getStatutColor(rapport.statut)}`}>
                            {getStatutIcon(rapport.statut)} {rapport.statut}
                          </span>
                        </div>
                        
                        <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                          <span className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            Stagiaire: {rapport.user?.prenom} {rapport.user?.nom}
                          </span>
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
                            {rapport.fichier.nom}
                          </span>
                          <span className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                            </svg>
                            {formatFileSize(rapport.fichier.taille)}
                          </span>
                        </div>

                        {rapport.description && (
                          <p className="text-gray-700 mb-3">{rapport.description}</p>
                        )}

                        {/* Remarques existantes */}
                        {rapport.remarques && rapport.remarques.length > 0 && (
                          <div className="mt-3">
                            <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                              </svg>
                              <span className="font-medium">{rapport.remarques.length} remarque(s)</span>
                            </div>
                            <div className="space-y-2 max-h-32 overflow-y-auto">
                              {rapport.remarques.slice(0, 3).map((remarque, index) => (
                                <div key={index} className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                                  <div className="flex justify-between">
                                    <span className="font-medium">{remarque.auteur?.prenom}:</span>
                                    <span>{new Date(remarque.date).toLocaleDateString('fr-FR')}</span>
                                  </div>
                                  <p className="mt-1">{remarque.message}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-col gap-2 min-w-[200px]">
                        {/* Actions principales */}
                        <div className="flex flex-col gap-2">
                          {actions.map((action, index) => (
                            <button
                              key={index}
                              onClick={() => {
                                if (action.action === 'lu') {
                                  marquerCommeLu(rapport._id);
                                } else if (action.action === 'valider') {
                                  openValidationModal(rapport);
                                } else if (action.action === 'remarque') {
                                  openRemarqueModal(rapport);
                                }
                              }}
                              disabled={actionLoading === rapport._id}
                              className={`
                                px-3 py-2 rounded text-sm font-medium transition-colors flex items-center gap-2 justify-center
                                ${action.color === 'blue' ? 'bg-blue-600 hover:bg-blue-700 text-white' : ''}
                                ${action.color === 'green' ? 'bg-green-600 hover:bg-green-700 text-white' : ''}
                                ${action.color === 'orange' ? 'bg-orange-600 hover:bg-orange-700 text-white' : ''}
                                disabled:opacity-50 disabled:cursor-not-allowed
                              `}
                            >
                              {actionLoading === rapport._id ? (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              ) : (
                                <>
                                  {action.action === 'lu' && <span>👁️</span>}
                                  {action.action === 'valider' && <span>✅</span>}
                                  {action.action === 'remarque' && <span>💬</span>}
                                </>
                              )}
                              {action.label}
                            </button>
                          ))}
                        </div>

                        {/* Téléchargement */}
                        <button
                          onClick={() => downloadRapport(rapport._id, rapport.fichier.nom)}
                          className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded text-sm flex items-center gap-2 justify-center transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          Télécharger
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal de validation */}
        {showValidationModal && selectedRapport && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
              <div className="bg-green-600 text-white px-6 py-4 rounded-t-lg">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  ✅ Valider le rapport
                </h2>
              </div>
              
              <div className="p-6">
                <div className="mb-4">
                  <p className="text-gray-700 mb-2">
                    Vous êtes sur le point de valider le rapport de <strong>{selectedRapport.user?.prenom} {selectedRapport.user?.nom}</strong> :
                  </p>
                  <p className="font-semibold text-lg text-gray-800">"{selectedRapport.titre}"</p>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Commentaire (optionnel)
                  </label>
                  <textarea
                    value={commentaire}
                    onChange={(e) => setCommentaire(e.target.value)}
                    placeholder="Ajoutez un commentaire pour le stagiaire..."
                    rows="4"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 resize-vertical"
                  />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-blue-800 font-medium">Information importante</p>
                      <p className="text-blue-700 text-sm mt-1">
                        La validation de ce rapport générera automatiquement une attestation de stage pour le stagiaire.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => {
                      setShowValidationModal(false);
                      setSelectedRapport(null);
                      setCommentaire("");
                    }}
                    className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={validerRapport}
                    disabled={actionLoading === selectedRapport._id}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-green-300 flex items-center gap-2"
                  >
                    {actionLoading === selectedRapport._id ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Validation...
                      </>
                    ) : (
                      <>
                        ✅ Valider le rapport
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal d'ajout de remarque */}
        {showRemarqueModal && selectedRapport && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
              <div className="bg-orange-600 text-white px-6 py-4 rounded-t-lg">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  💬 Ajouter une remarque
                </h2>
              </div>
              
              <div className="p-6">
                <div className="mb-4">
                  <p className="text-gray-700 mb-2">
                    Remarque pour le rapport de <strong>{selectedRapport.user?.prenom} {selectedRapport.user?.nom}</strong> :
                  </p>
                  <p className="font-semibold text-lg text-gray-800">"{selectedRapport.titre}"</p>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Type de remarque
                  </label>
                  <select
                    value={remarqueType}
                    onChange={(e) => setRemarqueType(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option value="remarque">Remarque générale</option>
                    <option value="suggestion">Suggestion</option>
                    <option value="correction">Demande de correction</option>
                    <option value="validation">Commentaire de validation</option>
                  </select>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Message *
                  </label>
                  <textarea
                    value={remarqueMessage}
                    onChange={(e) => setRemarqueMessage(e.target.value)}
                    placeholder="Saisissez votre remarque, suggestion ou demande de correction..."
                    rows="4"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 resize-vertical"
                    required
                  />
                </div>

                {remarqueType === 'correction' && (
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
                    <div className="flex items-start gap-2">
                      <svg className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                      </svg>
                      <div>
                        <p className="text-orange-800 font-medium">Demande de correction</p>
                        <p className="text-orange-700 text-sm mt-1">
                          Le statut du rapport sera automatiquement changé en "Correction demandée" et le stagiaire sera notifié.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => {
                      setShowRemarqueModal(false);
                      setSelectedRapport(null);
                      setRemarqueMessage("");
                      setRemarqueType("remarque");
                    }}
                    className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={ajouterRemarque}
                    disabled={actionLoading === selectedRapport._id || !remarqueMessage.trim()}
                    className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:bg-orange-300 flex items-center gap-2"
                  >
                    {actionLoading === selectedRapport._id ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Envoi...
                      </>
                    ) : (
                      <>
                        💬 Ajouter la remarque
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}