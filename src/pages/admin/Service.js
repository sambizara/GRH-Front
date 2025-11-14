import React, { useEffect, useState } from "react";
import api from "../../api/axiosConfig";

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingService, setEditingService] = useState(null);
  const [form, setForm] = useState({
    nomService: "",
    description: "",
    postes: []
  });
  const [newPoste, setNewPoste] = useState("");

  // États pour la gestion des responsables
  const [showResponsableModal, setShowResponsableModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [eligibleResponsables, setEligibleResponsables] = useState([]);
  const [assigningResponsable, setAssigningResponsable] = useState(false);

  // État pour la vue détaillée
  const [showUsersModal, setShowUsersModal] = useState(false);
  const [serviceUsers, setServiceUsers] = useState([]);

  // Pagination - limité à 5 éléments
  const [currentPage, setCurrentPage] = useState(1);
  const [servicesPerPage] = useState(4);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const response = await api.get("/services");
      setServices(response.data.services || response.data);
    } catch (error) {
      alert("Erreur lors du chargement des services");
    } finally {
      setLoading(false);
    }
  };

  // Charger les responsables éligibles pour un service
  const fetchEligibleResponsables = async (serviceId) => {
    try {
      const response = await api.get(`/services/${serviceId}/eligible-responsables`);
      setEligibleResponsables(response.data.utilisateurs || []);
    } catch (error) {
      alert("Erreur lors du chargement des responsables éligibles");
    }
  };

  // Assigner un responsable
  const handleAssignResponsable = async (serviceId, userId) => {
    setAssigningResponsable(true);
    try {
      await api.patch(`/services/${serviceId}/responsable/${userId}`);
      alert("Responsable assigné avec succès");
      setShowResponsableModal(false);
      fetchServices();
    } catch (error) {
      alert(error.response?.data?.message || "Erreur lors de l'assignation");
    } finally {
      setAssigningResponsable(false);
    }
  };

  // Retirer le responsable
  const handleRemoveResponsable = async (serviceId) => {
    if (!window.confirm("Êtes-vous sûr de vouloir retirer le responsable de ce service ?")) {
      return;
    }

    try {
      await api.delete(`/services/${serviceId}/responsable`);
      alert("Responsable retiré avec succès");
      fetchServices();
    } catch (error) {
      alert("Erreur lors du retrait du responsable");
    }
  };

  // Ouvrir le modal d'assignation de responsable
  const handleShowResponsableModal = async (service) => {
    setSelectedService(service);
    await fetchEligibleResponsables(service._id);
    setShowResponsableModal(true);
  };

  // Obtenir les utilisateurs d'un service via l'API
  const getUsersByService = async (serviceId) => {
    try {
      const response = await api.get(`/services/${serviceId}/users`);
      return response.data.utilisateurs || [];
    } catch (error) {
      return [];
    }
  };

  // Afficher les utilisateurs d'un service
  const handleShowUsers = async (service) => {
    setSelectedService(service);
    try {
      const users = await getUsersByService(service._id);
      setServiceUsers(users);
      setShowUsersModal(true);
    } catch (error) {
      alert("Erreur lors du chargement des utilisateurs");
    }
  };

  // Filtrage
  const filteredServices = services.filter(
    (service) =>
      service.nomService?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (service.postes && service.postes.some(poste => 
        poste.toLowerCase().includes(searchTerm.toLowerCase())
      ))
  );

  // Pagination - limité à 5 éléments
  const indexOfLastService = currentPage * servicesPerPage;
  const indexOfFirstService = indexOfLastService - servicesPerPage;
  const currentServices = filteredServices.slice(indexOfFirstService, indexOfLastService);
  const totalPages = Math.ceil(filteredServices.length / servicesPerPage);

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

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setForm({ nomService: "", description: "", postes: [] });
    setNewPoste("");
    setEditingService(null);
    setShowModal(false);
  };

  // Ouvrir le modal pour ajouter
  const handleAddService = () => {
    resetForm();
    setShowModal(true);
  };

  // Ajouter un poste dans le formulaire
  const handleAddPoste = () => {
    if (newPoste.trim() !== "") {
      setForm((prev) => ({
        ...prev,
        postes: [...prev.postes, newPoste.trim().toUpperCase()]
      }));
      setNewPoste("");
    }
  };

  const handleRemovePoste = (poste) => {
    setForm((prev) => ({
      ...prev,
      postes: prev.postes.filter((p) => p !== poste)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.nomService.trim()) {
      alert("Veuillez saisir un nom pour le service");
      return;
    }

    try {
      if (editingService) {
        await api.put(`/services/${editingService._id}`, form);
        alert("Service modifié avec succès");
      } else {
        await api.post("/services", form);
        alert("Service créé avec succès");
      }

      resetForm();
      fetchServices();
    } catch (error) {
      alert(error.response?.data?.message || "Erreur lors de l'opération");
    }
  };

  const handleEdit = (service) => {
    setEditingService(service);
    setForm({
      nomService: service.nomService,
      description: service.description || "",
      postes: service.postes || []
    });
    setShowModal(true);
  };

  const handleDelete = async (service) => {
    try {
      const users = await getUsersByService(service._id);
      
      if (users.length > 0) {
        if (
          !window.confirm(
            `Êtes-vous sûr de vouloir supprimer le service "${service.nomService}" ?\n\n` +
              `⚠️ Ce service contient ${users.length} utilisateur(s) avec contrats actifs. ` +
              `Cette action désactivera le service.`
          )
        ) {
          return;
        }
      } else {
        if (
          !window.confirm(
            `Êtes-vous sûr de vouloir supprimer le service "${service.nomService}" ?`
          )
        ) {
          return;
        }
      }

      await api.patch(`/services/${service._id}/deactivate`);
      alert("Service supprimé avec succès");
      fetchServices();
    } catch (error) {
      if (error.response?.data?.message) {
        alert(error.response.data.message);
      } else {
        alert("Erreur lors de la suppression");
      }
    }
  };

  // Générer les numéros de page à afficher
  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('...');
        pageNumbers.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pageNumbers.push(i);
        }
      } else {
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('...');
        pageNumbers.push(totalPages);
      }
    }
    
    return pageNumbers;
  };

  return (
    <div className="h-full flex flex-col">
      {/* Indicateur de chargement */}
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

      {/* En-tête fixe */}
      <div className="flex-shrink-0 bg-white p-6 border-b border-gray-200">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-800">Gestion des Services</h1>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center w-full lg:w-auto">
            {/* Barre de recherche */}
            <div className="relative">
              <input
                type="text"
                placeholder="Rechercher par nom, description, poste..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-4 pr-4 py-2 border border-gray-300 rounded-lg w-full sm:w-80 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Bouton Ajouter */}
            <button
              onClick={handleAddService}
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
            >
              Ajouter un service
            </button>
          </div>
        </div>
      </div>

      {/* Contenu PRINCIPAL SANS SCROLL */}
      <div className="flex-1 p-6">
        {/* Statistiques */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="text-sm text-gray-600">Total services</div>
            <div className="text-2xl font-bold text-gray-800">{services.length}</div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="text-sm text-gray-600">Avec responsables</div>
            <div className="text-2xl font-bold text-gray-800">
              {services.filter(s => s.responsable).length}
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="text-sm text-gray-600">Services avec postes</div>
            <div className="text-2xl font-bold text-gray-800">
              {services.filter(s => s.postes && s.postes.length > 0).length}
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="text-sm text-gray-600">Services actifs</div>
            <div className="text-2xl font-bold text-gray-800">
              {services.filter(s => s.actif !== false).length}
            </div>
          </div>
        </div>

        {/* TABLEAU DES SERVICES */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm mt-6">
          {loading ? (
            <div className="text-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Chargement des services...</p>
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              {searchTerm ? "Aucun service trouvé" : "Aucun service enregistré"}
            </div>
          ) : (
            <div>
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-600 text-white">
                    <th className="px-4 py-3 text-left text-sm font-semibold w-1/6">Service</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold w-1/6">Description</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold w-1/6">Postes</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold w-1/6">Responsable</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold w-1/12">Utilisateurs</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold w-1/6">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentServices.map((service, index) => {
                    return (
                      <tr 
                        key={service._id}
                        className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}
                      >
                        <td className="px-4 py-3">
                          <div className="font-medium text-gray-900 mb-1">
                            {service.nomService}
                            {!service.actif && (
                              <span className="ml-2 bg-red-100 text-red-800 px-2 py-1 rounded text-xs font-medium">
                                Inactif
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-500">
                            {service.postes?.length || 0} poste(s) défini(s)
                          </div>
                        </td>
                        
                        <td className="px-4 py-3 text-gray-600 max-w-[200px]">
                          {service.description ? (
                            <div>
                              {service.description.length > 100 
                                ? `${service.description.substring(0, 100)}...` 
                                : service.description
                              }
                            </div>
                          ) : (
                            <span className="text-gray-400 text-sm">-</span>
                          )}
                        </td>
                        
                        <td className="px-4 py-3 min-w-[200px]">
                          {service.postes && service.postes.length > 0 ? (
                            <div>
                              <div className="flex flex-wrap gap-1">
                                {service.postes.slice(0, 3).map((p, i) => (
                                  <span key={i} className="inline-block bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs font-medium border border-gray-200">
                                    {p}
                                  </span>
                                ))}
                              </div>
                              {service.postes.length > 3 && (
                                <div className="text-xs text-gray-500 mt-1">
                                  +{service.postes.length - 3} autre(s)
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-400 text-sm">-</span>
                          )}
                        </td>
                        
                        <td className="px-4 py-3">
                          {service.responsable ? (
                            <div className="flex items-center gap-3">
                              <div className="flex-shrink-0 w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                {service.responsable.prenom?.[0]}{service.responsable.nom?.[0]}
                              </div>
                              <div>
                                <p className="font-medium text-gray-900 text-sm">
                                  {service.responsable.prenom} {service.responsable.nom}
                                </p>
                                <p className="text-xs text-gray-500">{service.responsable.email}</p>
                              </div>
                              <button
                                onClick={() => handleRemoveResponsable(service._id)}
                                className="ml-auto text-red-600 hover:text-red-800 p-1 rounded transition-colors"
                                title="Retirer le responsable"
                              >
                                ×
                              </button>
                            </div>
                          ) : (
                            <div className="text-center">
                              <span className="text-gray-400 text-sm block mb-2">Aucun responsable</span>
                              <button
                                onClick={() => handleShowResponsableModal(service)}
                                disabled={!service.actif}
                                className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                Assigner
                              </button>
                            </div>
                          )}
                        </td>
                        
                        <td className="px-4 py-3">
                          <div className="flex flex-col items-center gap-2">
                            <button
                              onClick={() => handleShowUsers(service)}
                              className="border border-gray-600 text-gray-600 hover:bg-gray-50 px-3 py-1 rounded text-xs font-medium transition-colors"
                            >
                              Voir les utilisateurs
                            </button>
                          </div>
                        </td>
                        
                        <td className="px-4 py-3">
                          <div className="flex gap-2 justify-center">
                            <button
                              onClick={() => handleEdit(service)}
                              disabled={!service.actif}
                              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm flex items-center gap-1 transition-colors border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Modifier
                            </button>
                            <button
                              onClick={() => handleDelete(service)}
                              disabled={!service.actif}
                              className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded text-sm flex items-center gap-1 transition-colors border border-red-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Supprimer
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination en bas */}
        {filteredServices.length > 0 && (
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm mt-4 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-gray-600 text-sm">
              Affichage de {indexOfFirstService + 1} à {Math.min(indexOfLastService, filteredServices.length)} sur {filteredServices.length} service(s)
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
                className={`px-3 py-1 border border-gray-300 rounded text-sm ${
                  currentPage === 1 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                Précédent
              </button>

              <div className="flex gap-1">
                {getPageNumbers().map((page, index) => (
                  page === '...' ? (
                    <span key={`ellipsis-${index}`} className="px-2 py-1 text-gray-500">
                      ...
                    </span>
                  ) : (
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
                  )
                ))}
              </div>

              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className={`px-3 py-1 border border-gray-300 rounded text-sm ${
                  currentPage === totalPages 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                Suivant
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODAL FORMULAIRE SERVICE */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
            <div className="bg-gray-600 text-white px-6 py-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">
                  {editingService ? "Modifier le service" : "Ajouter un nouveau service"}
                </h2>
                <button
                  onClick={resetForm}
                  className="text-white hover:text-gray-200 text-2xl font-bold"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom du service *</label>
                  <input
                    type="text"
                    name="nomService"
                    value={form.nomService}
                    onChange={handleInputChange}
                    placeholder="Nom du service"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleInputChange}
                    placeholder="Description du service"
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-vertical"
                  />
                </div>

                {/* Gestion des postes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Postes</label>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={newPoste}
                      onChange={(e) => setNewPoste(e.target.value)}
                      placeholder="Ajouter un poste"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <button 
                      type="button" 
                      onClick={handleAddPoste}
                      className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors font-medium"
                    >
                      Ajouter
                    </button>
                  </div>
                  
                  {form.postes.length > 0 && (
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Postes ajoutés ({form.postes.length})
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {form.postes.map((poste, index) => (
                          <div key={index} className="inline-flex items-center bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm font-medium border border-gray-200">
                            {poste}
                            <button 
                              type="button" 
                              onClick={() => handleRemovePoste(poste)}
                              className="ml-2 text-red-500 hover:text-red-700 text-sm font-bold"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {!editingService && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold mt-0.5">
                        i
                      </div>
                      <div>
                        <p className="text-blue-800 font-medium">Information importante</p>
                        <p className="text-blue-700 text-sm mt-1">
                          Le service sera créé sans responsable. Vous pourrez assigner un responsable après création, 
                          parmi les utilisateurs ayant un contrat actif dans ce service.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
                  <button 
                    type="button" 
                    onClick={resetForm}
                    className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors font-medium"
                  >
                    Annuler
                  </button>
                  <button 
                    type="submit"
                    className="px-6 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors font-medium"
                  >
                    {editingService ? "Modifier" : "Créer"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ASSIGNATION RESPONSABLE */}
      {showResponsableModal && selectedService && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-2xl">
            <div className="bg-gray-600 text-white px-6 py-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold">
                  Assigner un responsable : {selectedService.nomService}
                </h3>
                <button
                  onClick={() => setShowResponsableModal(false)}
                  className="text-white hover:text-gray-200 transition-colors text-2xl font-bold"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6">
              {eligibleResponsables.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-gray-500 text-2xl">👤</span>
                  </div>
                  <p className="text-gray-600 font-medium mb-2">Aucun responsable éligible</p>
                  <p className="text-gray-500 text-sm">
                    Aucun utilisateur avec contrat actif dans ce service n'est éligible comme responsable.
                    Les responsables doivent être des salariés ou administrateurs RH.
                  </p>
                </div>
              ) : (
                <>
                  <div className="mb-4">
                    <p className="text-gray-600">
                      Sélectionnez un responsable parmi les utilisateurs éligibles :
                    </p>
                    <p className="text-sm text-gray-500">
                      {eligibleResponsables.length} utilisateur(s) avec contrat actif trouvé(s)
                    </p>
                  </div>

                  <div className="space-y-3">
                    {eligibleResponsables.map((user) => (
                      <div key={user._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                        <div>
                          <p className="font-medium text-gray-900">
                            {user.prenom} {user.nom}
                          </p>
                          <p className="text-sm text-gray-600">{user.email}</p>
                          <div className="flex gap-2 mt-1">
                            <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                              user.role === "ADMIN_RH" ? "bg-red-100 text-red-800" :
                              user.role === "SALARIE" ? "bg-gray-100 text-gray-800" : "bg-blue-100 text-blue-800"
                            }`}>
                              {user.role}
                            </span>
                            <span className="inline-block bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">
                              {user.typeContrat} • {user.posteContrat}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleAssignResponsable(selectedService._id, user._id)}
                          disabled={assigningResponsable}
                          className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {assigningResponsable ? "Assignation..." : "Assigner"}
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL UTILISATEURS */}
      {showUsersModal && selectedService && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-4xl">
            <div className="bg-gray-600 text-white px-6 py-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold">
                  Utilisateurs du service : {selectedService.nomService}
                </h3>
                <button
                  onClick={() => setShowUsersModal(false)}
                  className="text-white hover:text-gray-200 transition-colors text-2xl font-bold"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="flex gap-4 mb-6 flex-wrap">
                <div className="bg-gray-100 text-gray-800 px-4 py-2 rounded text-sm font-medium">
                  <strong>Total :</strong> {serviceUsers.length} utilisateur(s)
                </div>
                <div className="bg-gray-100 text-gray-800 px-4 py-2 rounded text-sm font-medium">
                  <strong>Postes disponibles :</strong> {selectedService.postes?.length || 0}
                </div>
                {selectedService.responsable && (
                  <div className="bg-green-100 text-green-800 px-4 py-2 rounded text-sm font-medium">
                    <strong>Responsable :</strong> {selectedService.responsable.prenom} {selectedService.responsable.nom}
                  </div>
                )}
              </div>

              {serviceUsers.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                  <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-gray-500 text-2xl">👤</span>
                  </div>
                  <p className="text-lg font-medium mb-2">Aucun utilisateur avec contrat actif</p>
                  <p className="text-gray-500">Aucun utilisateur n'a actuellement de contrat actif dans ce service.</p>
                </div>
              ) : (
                <div>
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-800">Nom & Prénom</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-800">Email</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-800">Rôle</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-800">Type Contrat</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-800">Poste</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-800">Date Début</th>
                      </tr>
                    </thead>
                    <tbody>
                      {serviceUsers.map((user, index) => (
                        <tr key={user._id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="px-4 py-3 font-medium text-gray-900">
                            {user.nom} {user.prenom}
                            {selectedService.responsable && user._id === selectedService.responsable._id && (
                              <span className="ml-2 bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">
                                Responsable
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-gray-600">
                            {user.email}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold text-white ${
                              user.role === "ADMIN_RH" ? "bg-red-500" :
                              user.role === "SALARIE" ? "bg-gray-600" : "bg-blue-500"
                            }`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
                              {user.typeContrat}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {user.posteContrat ? (
                              <span className="inline-block bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs font-medium">
                                {user.posteContrat}
                              </span>
                            ) : (
                              <span className="text-gray-400 text-sm">-</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-gray-600 text-sm">
                            {new Date(user.dateDebutContrat).toLocaleDateString('fr-FR')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}