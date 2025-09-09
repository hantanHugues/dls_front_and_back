const express = require('express');
const router = express.Router();
const { User, Tournament, Dispute } = require('../models');
const adminController = require('../controllers/admin.controller');
const communicationController = require('../controllers/communication.controller');
const { verifyToken, isAdmin } = require('../middleware/auth.middleware');
const mongoose = require('mongoose');

// GET /api/admin/stats
router.get('/stats', verifyToken, isAdmin, adminController.getAdminStats);

// GET /api/admin/users
router.get('/users', verifyToken, isAdmin, adminController.getUsers);

// POST /api/admin/users/:userId/suspend
router.post('/users/:userId/suspend', verifyToken, isAdmin, adminController.suspendUser);

// POST /api/admin/users/:userId/unsuspend
router.post('/users/:userId/unsuspend', verifyToken, isAdmin, adminController.unsuspendUser);

// POST /api/admin/users/:userId/ban
router.post('/users/:userId/ban', verifyToken, isAdmin, adminController.banUser);

// POST /api/admin/users/:userId/unban
router.post('/users/:userId/unban', verifyToken, isAdmin, adminController.unbanUser);

// PUT /api/admin/users/:userId
router.put('/users/:userId', verifyToken, isAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Vérifier que l'utilisateur existe
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }
    
    // Mettre à jour l'utilisateur avec les données du corps de la requête
    // Ne pas autoriser la mise à jour du mot de passe via cette route
    const updateData = { ...req.body };
    delete updateData.password;
    
    const updatedUser = await User.findByIdAndUpdate(
      userId, 
      updateData, 
      { new: true, runValidators: true }
    ).select('-password');
    
    return res.status(200).json({
      message: 'Utilisateur mis à jour avec succès',
      user: updatedUser
    });
  } catch (err) {
    console.error('Erreur lors de la mise à jour de l\'utilisateur:', err);
    return res.status(500).json({ 
      message: 'Erreur lors de la mise à jour de l\'utilisateur', 
      error: err.message 
    });
  }
});

// PATCH /api/admin/users/:userId
router.patch('/users/:userId', verifyToken, isAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Vérifier que l'utilisateur existe
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }
    
    // Mettre à jour l'utilisateur avec les données du corps de la requête
    // Ne pas autoriser la mise à jour du mot de passe via cette route
    const updateData = { ...req.body };
    delete updateData.password;
    
    const updatedUser = await User.findByIdAndUpdate(
      userId, 
      updateData, 
      { new: true, runValidators: true }
    ).select('-password');
    
    return res.status(200).json({
      message: 'Utilisateur mis à jour avec succès',
      user: updatedUser
    });
  } catch (err) {
    console.error('Erreur lors de la mise à jour de l\'utilisateur:', err);
    return res.status(500).json({ 
      message: 'Erreur lors de la mise à jour de l\'utilisateur', 
      error: err.message 
    });
  }
});

// GET /api/admin/tournaments
router.get('/tournaments', verifyToken, isAdmin, async (req, res) => {
  try {
    console.log('Getting all tournaments for admin');
    const tournaments = await Tournament.find();
    console.log(`Found ${tournaments.length} tournaments`);
    res.json(tournaments);
  } catch (err) {
    console.error('Error getting all tournaments:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/tournaments/:id
router.get('/tournaments/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    console.log(`Fetching tournament with ID: ${req.params.id}`);
    
    // Check if ID is valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      console.log(`Invalid tournament ID format: ${req.params.id}`);
      return res.status(400).json({ message: 'Invalid tournament ID format' });
    }
    
    // First try to find the tournament without population to check if it exists
    const tournamentExists = await Tournament.findById(req.params.id);
    if (!tournamentExists) {
      console.log(`Tournament not found: ${req.params.id}`);
      return res.status(404).json({ message: 'Tournament not found' });
    }
    
    console.log(`Tournament found, now populating related fields: ${tournamentExists._id}`);
    
    // Now populate related fields
    const tournament = await Tournament.findById(req.params.id)
      .populate('createdBy', 'username email')
      .populate('players', 'username email');
    
    console.log(`Successfully populated tournament: ${tournament._id}`);
    res.json(tournament);
  } catch (err) {
    console.error(`Error fetching tournament ${req.params.id}:`, err);
    res.status(500).json({ 
      error: err.message, 
      stack: err.stack,
      message: 'Error fetching tournament details' 
    });
  }
});

// DELETE /api/admin/tournaments/:tournamentId
router.delete('/tournaments/:tournamentId', verifyToken, isAdmin, adminController.deleteTournament);

// Communications routes
// GET /api/admin/communications
router.get('/communications', verifyToken, isAdmin, communicationController.getAllCommunications);

// GET /api/admin/communications/:id
router.get('/communications/:id', verifyToken, isAdmin, communicationController.getCommunicationById);

// POST /api/admin/communications
router.post('/communications', verifyToken, isAdmin, communicationController.createCommunication);

// PUT /api/admin/communications/:id
router.put('/communications/:id', verifyToken, isAdmin, communicationController.updateCommunication);

// DELETE /api/admin/communications/:id
router.delete('/communications/:id', verifyToken, isAdmin, communicationController.deleteCommunication);

// POST /api/admin/communications/:id/send
router.post('/communications/:id/send', verifyToken, isAdmin, communicationController.sendCommunicationNow);

module.exports = router; 