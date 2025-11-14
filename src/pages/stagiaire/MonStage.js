import React, { useEffect, useState } from "react";
import api from "../../api/axiosConfig";

export default function MonStage() {
  const [stage, setStage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStage();
  }, []);

  const fetchStage = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get("/stages/mon-stage");
      
      if (response.data.success) {
        setStage(response.data.stage);
      } else {
        setError(response.data.message || "Aucun stage trouvé");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors du chargement du stage");
    } finally {
      setLoading(false);
    }
  };

  const daysRemaining = () => {
    if (!stage?.dateFin) return null;
    const end = new Date(stage.dateFin);
    const now = new Date();
    const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const getStatusStyle = (statut) => {
    switch (statut) {
      case "En attente":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Confirmé":
        return "bg-green-100 text-green-800 border-green-200";
      case "En cours":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Terminé":
        return "bg-green-100 text-green-800 border-green-200";
      case "Annulé":
        return "bg-red-100 text-red-800 border-red-200";
      case "Rejeté":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getConfirmationStyle = (confirmationStatut) => {
    switch (confirmationStatut) {
      case 'en_attente':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'confirmé':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejeté':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
            </svg>
            <h1 className="text-2xl font-bold text-gray-800">Mon Stage</h1>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Chargement de votre stage...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
            </svg>
            <h1 className="text-2xl font-bold text-gray-800">Mon Stage - Erreur</h1>
          </div>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <h3 className="text-lg font-semibold text-yellow-800">Aucun stage trouvé</h3>
            </div>
            <p className="text-yellow-700 mb-4">{error}</p>
            <button 
              onClick={fetchStage}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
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
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
            </svg>
            <h1 className="text-2xl font-bold text-gray-800">Mon Stage</h1>
          </div>
          
          {/* Badges de statut */}
          <div className="flex gap-3">
            <div className={`px-4 py-2 rounded-full border flex items-center gap-2 ${getStatusStyle(stage.statut)}`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-semibold">{stage.statut}</span>
            </div>
            <div className={`px-4 py-2 rounded-full border flex items-center gap-2 ${getConfirmationStyle(stage.confirmationEncadreur?.statut)}`}>
              {stage.confirmationEncadreur?.statut === 'en_attente' && (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              {stage.confirmationEncadreur?.statut === 'confirmé' && (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              {stage.confirmationEncadreur?.statut === 'rejeté' && (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
              <span className="font-semibold">
                {stage.confirmationEncadreur?.statut === 'en_attente' && 'En attente'}
                {stage.confirmationEncadreur?.statut === 'confirmé' && 'Confirmé'}
                {stage.confirmationEncadreur?.statut === 'rejeté' && 'Rejeté'}
              </span>
            </div>
          </div>
        </div>

        {/* Section sujet du stage */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-purple-800 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-800 mb-1">Sujet du stage</h2>
              <p className="text-gray-600 text-lg">{stage.sujet}</p>
            </div>
          </div>
        </div>

        {stage && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Carte 1: Encadrement */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Mon Encadreur
              </h3>
              
              {stage.encadreur ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center text-white font-bold">
                      {stage.encadreur.prenom?.charAt(0)}{stage.encadreur.nom?.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800">{stage.encadreur.prenom} {stage.encadreur.nom}</div>
                      <div className="text-sm text-gray-600">{stage.encadreur.matricule}</div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <div>
                        <div className="text-xs text-gray-500">Email</div>
                        <div className="font-medium text-sm">{stage.encadreur.email}</div>
                      </div>
                    </div>
                    
                    {stage.encadreur.telephone && (
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        <div>
                          <div className="text-xs text-gray-500">Téléphone</div>
                          <div className="font-medium text-sm">{stage.encadreur.telephone}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <div className="text-gray-300 mb-3">
                    <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <p className="text-gray-500">Aucun encadreur assigné</p>
                </div>
              )}
            </div>

            {/* Carte 2: Détails du stage */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Détails du Stage
              </h3>
              
              <div className="space-y-4">
                {stage.theme && (
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Thème principal</div>
                    <div className="font-semibold text-gray-800 text-sm">{stage.theme}</div>
                  </div>
                )}
                
                {stage.objectifs && stage.objectifs.length > 0 && (
                  <div>
                    <div className="text-xs text-gray-500 mb-2">Objectifs</div>
                    <ul className="space-y-2">
                      {stage.objectifs.map((objectif, index) => (
                        <li key={index} className="flex items-start text-sm">
                          <svg className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span className="text-gray-700">{objectif}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {stage.competencesRequises && stage.competencesRequises.length > 0 && (
                  <div>
                    <div className="text-xs text-gray-500 mb-2">Compétences visées</div>
                    <div className="flex flex-wrap gap-2">
                      {stage.competencesRequises.map((competence, index) => (
                        <span 
                          key={index}
                          className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          {competence}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {stage.confirmationEncadreur?.commentaires && (
                  <div className="pt-4 border-t border-gray-200">
                    <div className="text-xs text-gray-500 mb-2">Commentaires de l'encadreur</div>
                    <p className="text-gray-700 text-sm bg-gray-50 p-3 rounded-lg border-l-4 border-blue-500">
                      {stage.confirmationEncadreur.commentaires}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Carte 3: Période et durée */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Période du Stage
              </h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-gray-600">Date de début</span>
                  <span className="font-semibold text-gray-800 text-sm">
                    {new Date(stage.dateDebut).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-gray-600">Date de fin</span>
                  <span className="font-semibold text-gray-800 text-sm">
                    {new Date(stage.dateFin).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-gray-600">Durée totale</span>
                    <span className="font-semibold text-gray-800 text-sm">
                      {Math.ceil((new Date(stage.dateFin) - new Date(stage.dateDebut)) / (1000 * 60 * 60 * 24))} jours
                    </span>
                  </div>
                </div>
              </div>

              {/* Temps restant */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-center">
                  <div className={`text-2xl font-bold mb-1 ${
                    daysRemaining() <= 0 ? 'text-red-600' :
                    daysRemaining() <= 7 ? 'text-red-600' : 
                    daysRemaining() <= 30 ? 'text-orange-500' : 'text-green-600'
                  }`}>
                    {daysRemaining() > 0 ? `${daysRemaining()} jours` : "Terminé"}
                  </div>
                  <div className="text-xs text-gray-600">
                    {daysRemaining() > 0 ? 
                      `Se termine le ${new Date(stage.dateFin).toLocaleDateString('fr-FR')}` :
                      `Terminé depuis ${Math.abs(daysRemaining())} jours`
                    }
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Informations de confirmation */}
        {stage.confirmationEncadreur?.dateConfirmation && (
          <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Détails de la Confirmation
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-gray-500 mb-1">Date de confirmation</div>
                <div className="font-medium text-gray-800 text-sm">
                  {new Date(stage.confirmationEncadreur.dateConfirmation).toLocaleDateString('fr-FR')}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Statut de confirmation</div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-2 w-fit ${getConfirmationStyle(stage.confirmationEncadreur.statut)}`}>
                  {stage.confirmationEncadreur.statut === 'en_attente' && (
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                  {stage.confirmationEncadreur.statut === 'confirmé' && (
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                  {stage.confirmationEncadreur.statut === 'rejeté' && (
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                  {stage.confirmationEncadreur.statut === 'en_attente' && 'En attente'}
                  {stage.confirmationEncadreur.statut === 'confirmé' && 'Confirmé'}
                  {stage.confirmationEncadreur.statut === 'rejeté' && 'Rejeté'}
                </span>
              </div>
              {stage.confirmationEncadreur.motifRejet && (
                <div className="md:col-span-2">
                  <div className="text-xs text-gray-500 mb-1">Motif du rejet</div>
                  <p className="text-gray-700 text-sm bg-red-50 p-3 rounded-lg border-l-4 border-red-500">
                    {stage.confirmationEncadreur.motifRejet}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}