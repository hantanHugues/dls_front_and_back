const express = require('express');
const router = express.Router();
const leaderboardController = require('../controllers/leaderboard.controller');
const { verifyToken } = require('../middleware/auth.middleware');

// Route pour obtenir le rang de l'utilisateur connecté
router.get('/user-ranks', verifyToken, leaderboardController.getUserRanks);

// Route pour obtenir le classement par gains
router.get('/earnings', verifyToken, leaderboardController.getEarningsLeaderboard);

// Route pour obtenir le classement par filleuls
router.get('/referrals', verifyToken, leaderboardController.getReferralsLeaderboard);

module.exports = router; 