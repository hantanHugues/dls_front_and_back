const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/auth.middleware');
const userController = require('../controllers/user.controller');
const transactionController = require('../controllers/transaction.controller');
const tournamentController = require('../controllers/tournament.controller');
const User = require('../models/user.model');

// Routes pour le profil utilisateur
router.get('/profile', verifyToken, userController.getUserProfile);
router.put('/profile', verifyToken, userController.updateProfile);
router.put('/avatar', verifyToken, userController.updateAvatar);
router.put('/password', verifyToken, userController.updatePassword);
router.put('/currency', verifyToken, userController.updatePreferredCurrency);

// Route pour récupérer les tournois de l'utilisateur
router.get('/tournaments', verifyToken, tournamentController.getUserTournaments);

// Routes pour les statistiques de l'utilisateur
router.get('/me/statistics', verifyToken, userController.getUserOverallStats);
router.get('/me/match-history', verifyToken, userController.getUserMatchHistory);
router.get('/me/monthly-performance', verifyToken, userController.getUserMonthlyPerformance);

// Routes pour les transactions
router.get('/transactions', verifyToken, transactionController.getUserTransactions);
router.get('/transactions/summary', verifyToken, transactionController.getTransactionsSummary);
router.get('/transactions/monthly-gains', verifyToken, transactionController.getMonthlyGains);
router.get('/transactions/:id', verifyToken, transactionController.getTransactionById);
router.post('/transactions', verifyToken, transactionController.createTransaction);

// Nouvelle route pour mettre à jour le rôle
router.put('/role', verifyToken, async (req, res) => {
  try {
    const userId = req.userId;
    const { role } = req.body;

    // Vérifier que le rôle demandé est valide
    if (role !== 'validator') {
      return res.status(400).json({ 
        message: 'Rôle non valide. Seul le rôle "validator" est autorisé.' 
      });
    }

    // Mettre à jour le rôle de l'utilisateur
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    res.status(200).json(updatedUser);
  } catch (error) {
    console.error('Erreur lors de la mise à jour du rôle:', error);
    res.status(500).json({ 
      message: 'Erreur lors de la mise à jour du rôle',
      error: error.message 
    });
  }
});

// Routes administratives (à implémenter plus tard)
router.get('/', verifyToken, isAdmin, (req, res) => {
  res.status(200).json({ message: 'Get all users route (admin only)' });
});

router.get('/:id', verifyToken, isAdmin, (req, res) => {
  res.status(200).json({ message: 'Get user by ID route (admin only)' });
});

module.exports = router; 