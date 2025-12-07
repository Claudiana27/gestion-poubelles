import React, { useEffect, useState } from "react";
import { 
  Container, Box, Typography, Button, Paper, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Dialog, DialogTitle, DialogContent, DialogActions, 
  TextField, IconButton, CircularProgress, useMediaQuery, useTheme
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';

// L'API et la clé restent les mêmes
const API = "https://jo-diamagnetic-adriene.ngrok-free.dev/api/poubelles"

const API_KEY = "" // Clé d'API (laisser vide pour l'environnement Canvas)

/**
 * Composant principal de gestion des poubelles.
 */
export default function GestionPoubelles() {
  const [poubelles, setPoubelles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [alertModal, setAlertModal] = useState(null); // { message, type: 'alert' | 'confirm', confirm: fn }
  const [mode, setMode] = useState("add"); // "add" ou "edit"
  const [current, setCurrent] = useState(null); // ID de la poubelle en cours d'édition
  const [isLoading, setIsLoading] = useState(false);
  
  const theme = useTheme();
  // Utilisation de useMediaQuery pour adapter la largeur du modal
  const isMobile = useMediaQuery(theme.breakpoints.down('sm')); 

  const [form, setForm] = useState({
    nom: "",
    latitude: "",
    longitude: "",
    capacite: "",
  });

  // --- Opérations de données ---

const fetchPoubelles = async () => {
  setIsLoading(true);
  try {
    const res = await fetch(API, {
      headers: {
        "ngrok-skip-browser-warning": "true"
      }
    });

    // --- AJOUT OBLIGATOIRE ICI ---
    if (!res.ok) {
      const text = await res.text();
      console.error("Réponse non-JSON :", text);
      throw new Error("Réponse API invalide (HTML renvoyé)");
    }

    const data = await res.json();
    setPoubelles(data);

  } catch (err) {
    console.error("Erreur lors du chargement des poubelles:", err);
    showAlert("Erreur de connexion. Vérifiez que votre API répond en JSON.");
  } finally {
    setIsLoading(false);
  }
};


  useEffect(() => {
    fetchPoubelles();
  }, []);

  // --- Gestion des Modaux ---

  const showAlert = (msg) => {
    setAlertModal({ message: msg, type: "alert" });
    setTimeout(() => setAlertModal(null), 2000); // L'alerte disparaît après 2s
  };

  const openAdd = () => {
    setMode("add");
    setForm({ nom: "", latitude: "", longitude: "", capacite: "" });
    setShowModal(true);
  };

  const openEdit = (p) => {
    setMode("edit");
    setCurrent(p.id);
    setForm({
      nom: p.nom,
      latitude: p.latitude,
      longitude: p.longitude,
      capacite: p.capacite,
    });
    setShowModal(true);
  };

  const closeFormModal = () => {
    setShowModal(false);
    setForm({ nom: "", latitude: "", longitude: "", capacite: "" });
    setCurrent(null);
  };

  // --- Soumission du Formulaire ---
  const handleSubmit = async () => {
    if (!form.nom || !form.latitude || !form.longitude || !form.capacite) {
      return showAlert("Tous les champs sont obligatoires !");
    }
    
    setIsLoading(true);
    try {
        const method = mode === "add" ? "POST" : "PUT";
        const url = mode === "add" ? API : `${API}/${current}`;

        await fetch(url, {
          method: method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });

        closeFormModal();
        fetchPoubelles();
        showAlert(mode === "add" ? "Poubelle ajoutée avec succès!" : "Poubelle modifiée avec succès!");

    } catch (err) {
        console.error("Erreur lors de la soumission:", err);
        showAlert("Une erreur s'est produite lors de l'opération.");
    } finally {
        setIsLoading(false);
    }
  };

  // --- Suppression ---
  const confirmDelete = (id) => {
    // Ouvre le modal de confirmation
    setAlertModal({
      message: "Êtes-vous sûr de vouloir supprimer cette poubelle ?",
      type: "confirm",
      confirm: async () => {
        setAlertModal(null); // Ferme le modal
        setIsLoading(true);
        try {
          await fetch(`${API}/${id}`, { method: "DELETE" });
          fetchPoubelles();
          showAlert("Poubelle supprimée avec succès!");
        } catch(err) {
            console.error("Erreur lors de la suppression:", err);
            showAlert("Erreur lors de la suppression.");
        } finally {
            setIsLoading(false);
        }
      },
    });
  };
  
  // Fonction pour déterminer la couleur de l'état
  const getEtatColor = (etat) => {
    switch (etat) {
      case 'Pleine': return 'error.main'; // Rouge
      case 'Moyenne': return 'warning.main'; // Jaune
      default: return 'success.main'; // Vert (Vide)
    }
  };

  return (
    // Box pour centrer le contenu principal et occuper toute la hauteur de la fenêtre (100vh)
    <Box sx={{ 
      minHeight: '65vh',// Assure la hauteur minimale de 100% de la vue
      background: "#f8f9fa", 
      py: 10, 
      px: 63,
      display: 'flex', 
      justifyContent: 'center',
      // Pour centrer verticalement le contenu si la hauteur est petite
      alignItems: poubelles.length === 0 && !isLoading ? 'center' : 'flex-start'}}>
       <Container maxWidth={false} disableGutters>
        <Typography 
          variant="h4" 
          component="h1" 
          gutterBottom 
          align="center"
          sx={{ fontWeight: 'bold', color: 'text.primary', mb: 4 }}
        >
        </Typography>

        {/* Bouton Ajouter */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={openAdd}
            disabled={isLoading}
            sx={{ borderRadius: '8px', boxShadow: 3 }}
          >
            Ajouter une Poubelle
          </Button>
        </Box>

        {/* Tableau des Poubelles */}
        <TableContainer component={Paper} elevation={6} sx={{ borderRadius: '12px', overflow: 'hidden' }}>
          <Table stickyHeader aria-label="tableau des poubelles">
            <TableHead>
              <TableRow sx={{ backgroundColor: '#e8f5e9' }}>
                {["Nom", "Latitude", "Longitude", "Capacité", "État", "Actions"].map((header) => (
                  <TableCell 
                    key={header} 
                    sx={{ fontWeight: 'bold', color: 'green.700', backgroundColor: '#e8f5e9', textAlign: header === "Actions" ? 'center' : 'left' }}
                  >
                    {header}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                    <CircularProgress size={30} />
                    <Typography variant="body1" color="textSecondary" sx={{ ml: 2 }}>
                      Chargement des données...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : poubelles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                    <Typography variant="body1" color="textSecondary">
                      Aucune poubelle trouvée.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                poubelles.map((p) => (
                  <TableRow key={p.id} hover>
                    <TableCell>{p.nom}</TableCell>
                    <TableCell>{p.latitude}</TableCell>
                    <TableCell>{p.longitude}</TableCell>
                    <TableCell>{p.capacite}</TableCell>
                    <TableCell>
                      <Box
                        sx={{
                          display: 'inline-block',
                          px: 1.5,
                          py: 0.5,
                          borderRadius: '16px',
                          fontWeight: 'medium',
                          fontSize: '0.8rem',
                          color: 'white',
                          backgroundColor: getEtatColor(p.etat),
                        }}
                      >
                        {p.etat || 'Vide'}
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                        {/* Bouton Modifier (Icone) */}
                        <IconButton 
                          aria-label="modifier" 
                          onClick={() => openEdit(p)}
                          color="info" // Bleu/Indigo pour modifier
                          size="small"
                        >
                          <EditIcon />
                        </IconButton>
                        
                        {/* Bouton Supprimer (Icone) */}
                        <IconButton 
                          aria-label="supprimer" 
                          onClick={() => confirmDelete(p.id)}
                          color="error" // Rouge pour supprimer
                          size="small"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* ---- Modal Formulaire (Agrandit et Centré) ---- */}
        <Dialog 
          open={showModal} 
          onClose={closeFormModal} 
          maxWidth="sm" // Largeur max pour agrandir
          fullWidth
          PaperProps={{
            sx: { borderRadius: '12px', p: isMobile ? 1 : 2 }
          }}
        >
          <DialogTitle sx={{ textAlign: 'center', pb: 1, fontWeight: 'bold' }}>
            {mode === "add" ? "Ajouter une poubelle" : "Modifier la poubelle"}
          </DialogTitle>
          <DialogContent>
            <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              <TextField 
                label="Nom"
                variant="outlined"
                fullWidth
                value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })}
                required
              />
              <TextField 
                label="Latitude"
                variant="outlined"
                fullWidth
                type="number"
                value={form.latitude}
                onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                required
              />
              <TextField 
                label="Longitude"
                variant="outlined"
                fullWidth
                type="number"
                value={form.longitude}
                onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                required
              />
              <TextField 
                label="Capacité"
                variant="outlined"
                fullWidth
                type="number"
                value={form.capacite}
                onChange={(e) => setForm({ ...form, capacite: e.target.value })}
                required
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, justifyContent: 'flex-end', gap: 1 }}>
            <Button 
              onClick={closeFormModal} 
              color="inherit" 
              variant="outlined"
              disabled={isLoading}
            >
              Annuler
            </Button>
            <Button 
              onClick={handleSubmit} 
              color="main" 
              variant="contained"
              disabled={isLoading}
            >
              {mode === "add" ? "Enregistrer" : "Mettre à jour"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* ---- Modal Alerte & Confirmation (Customisé) ---- */}
        {alertModal && (
          <Dialog 
            open={!!alertModal} 
            onClose={() => alertModal.type === 'alert' ? null : setAlertModal(null)} 
            maxWidth="xs"
            PaperProps={{ sx: { borderRadius: '12px' } }}
          >
            {alertModal.type === "alert" ? (
              // Alert simple (avec timer pour fermeture auto)
              <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, borderTop: '4px solid', borderColor: 'error.main' }}>
                <Typography variant="body1" color="text.primary" fontWeight="medium">
                  {alertModal.message}
                </Typography>
                <CircularProgress size={20} color="error" />
              </Box>
            ) : (
              // Confirmation pour suppression
              <>
                <DialogTitle sx={{ textAlign: 'center', color: 'error.main' }}>
                  <DeleteIcon sx={{ fontSize: 40, mb: 1 }} />
                </DialogTitle>
                <DialogContent>
                  <Typography variant="body1" align="center">
                    {alertModal.message}
                  </Typography>
                </DialogContent>
                <DialogActions sx={{ justifyContent: 'center', gap: 2, pb: 3, px: 3 }}>
                  <Button 
                    onClick={() => setAlertModal(null)} 
                    color="inherit" 
                    variant="outlined"
                  >
                    Annuler
                  </Button>
                  <Button 
                    onClick={alertModal.confirm} 
                    color="error" 
                    variant="contained"
                    disabled={isLoading}
                  >
                    Oui, supprimer
                  </Button>
                </DialogActions>
              </>
            )}
          </Dialog>
        )}
      </Container>
    </Box>
  );
}