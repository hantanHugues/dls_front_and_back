const User = require('../models/user.model');
const Tournament = require('../models/tournament.model');
const Dispute = require('../models/dispute.model');
const Communication = require('../models/communication.model');
const Match = require('../models/match.model');
const mongoose = require('mongoose');
const Reward = require('../models/reward.model');
const AdminLog = require('../models/adminLog.model');
// Ajoutez le modèle Communication si besoin

exports.getAdminStats = async (req, res) => {
  try {
    // Comptage général
    const userCount = await User.countDocuments();
    const tournamentCount = await Tournament.countDocuments();
    const ongoingTournaments = await Tournament.countDocuments({ status: 'open' });
    const disputeCount = await Dispute.countDocuments();
    const pendingDisputes = await Dispute.countDocuments({ status: 'open' });
    const communicationCount = await Communication.countDocuments();
    const scheduledCommunications = await Communication.countDocuments({ status: 'scheduled' });

    // Calcul du pourcentage d'augmentation des utilisateurs
    const today = new Date();
    const firstDayThisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const firstDayLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const lastDayLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);

    // Compter les utilisateurs créés ce mois-ci
    const usersThisMonth = await User.countDocuments({
      createdAt: { $gte: firstDayThisMonth }
    });

    // Compter les utilisateurs créés le mois dernier
    const usersLastMonth = await User.countDocuments({
      createdAt: { 
        $gte: firstDayLastMonth,
        $lte: lastDayLastMonth
      }
    });

    // Calculer le pourcentage d'augmentation
    let growthPercentage = 0;
    if (usersLastMonth > 0) {
      growthPercentage = Math.round((usersThisMonth / usersLastMonth - 1) * 100);
    } else if (usersThisMonth > 0) {
      growthPercentage = 100; // Si aucun utilisateur le mois dernier mais des nouveaux ce mois-ci
    }

    // Récupérer les statistiques d'inscription sur les 14 derniers jours
    const dailyStats = [];
    for (let i = 13; i >= 0; i--) {
      const day = new Date(today);
      day.setHours(0, 0, 0, 0);
      day.setDate(today.getDate() - i);
      const nextDay = new Date(day);
      nextDay.setDate(day.getDate() + 1);
      const userCount = await User.countDocuments({
        createdAt: {
          $gte: day,
          $lt: nextDay
        }
      });
      dailyStats.push({
        date: day.toISOString(), // Pour le frontend
        users: userCount,
        revenue: userCount * 100 // Exemple de calcul de revenu
      });
    }
    
    // Récupérer le tournoi en cours
    const currentTournament = await Tournament.findOne({ status: 'open' })
      .sort({ date: 1 }) // Le plus proche en date
      .populate('createdBy', 'username')
      .populate('players', 'username');

    // Préparer la réponse pour le tournoi
    let tournamentData = null;
    
    if (currentTournament) {
      // Récupérer les matchs de ce tournoi
      const tournamentMatches = await Match.find({ tournamentId: currentTournament._id })
        .populate('players', 'username')
        .populate('winner', 'username');
      
      // Identifier les matchs de demi-finale (par exemple, les 2 premiers matchs)
      // Dans un système réel, vous auriez une logique plus complexe basée sur les rounds/étapes
      const semifinals = tournamentMatches.slice(0, 2).map((match, index) => {
        // S'assurer que nous avons 2 joueurs pour chaque match
        const player1 = match.players.length > 0 ? match.players[0].username : "À déterminer";
        const player2 = match.players.length > 1 ? match.players[1].username : "À déterminer";
        
        return {
          name: `Demi-finale ${index + 1}`,
          date: match.date ? new Date(match.date).toLocaleDateString('fr-FR') : "À déterminer",
          player1: player1,
          player2: player2,
          winner: match.winner ? match.winner.username : null,
          status: match.status
        };
      });
      
      // Si nous n'avons pas assez de matchs, ajouter des placeholders
      while (semifinals.length < 2) {
        semifinals.push({
          name: `Demi-finale ${semifinals.length + 1}`,
          date: "À déterminer",
          player1: "À déterminer",
          player2: "À déterminer",
          status: "upcoming"
        });
      }
      
      // Identifier la finale (par exemple, le dernier match)
      // Dans un système réel, vous auriez une logique plus complexe
      const finalMatch = tournamentMatches.length > 2 ? tournamentMatches[2] : null;
      
      tournamentData = {
        title: currentTournament.title,
        status: currentTournament.status,
        date: currentTournament.date ? new Date(currentTournament.date).toLocaleDateString('fr-FR') : "À déterminer",
        final: {
          name: "Finale",
          date: finalMatch?.date ? new Date(finalMatch.date).toLocaleDateString('fr-FR') : "À déterminer",
          player1: finalMatch?.players.length > 0 ? finalMatch.players[0].username : "À déterminer",
          player2: finalMatch?.players.length > 1 ? finalMatch.players[1].username : "À déterminer",
          status: finalMatch?.status || "upcoming"
        },
        semifinals: semifinals
      };
    }

    res.json({
      users: { 
        total: userCount, 
        growth: growthPercentage,
        thisMonth: usersThisMonth,
        lastMonth: usersLastMonth
      },
      tournaments: { total: tournamentCount, ongoing: ongoingTournaments },
      disputes: { total: disputeCount, pending: pendingDisputes },
      communications: { total: communicationCount, scheduled: scheduledCommunications },
      dailyStats: dailyStats,
      currentTournament: tournamentData
    });
  } catch (err) {
    console.error('Erreur lors de la récupération des stats:', err);
    res.status(500).json({ message: 'Erreur lors de la récupération des stats', error: err.message });
  }
};

/**
 * Suspendre temporairement un utilisateur
 */
exports.suspendUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { duration } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'ID utilisateur requis' });
    }

    if (!duration) {
      return res.status(400).json({ message: 'Durée de suspension requise' });
    }

    // Vérifier que l'utilisateur existe
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    // Si l'utilisateur est déjà banni, on ne peut pas le suspendre
    if (user.isBanned) {
      return res.status(400).json({ message: 'Impossible de suspendre un utilisateur banni' });
    }

    // Calculer la date de fin de suspension
    const suspendedUntil = new Date();
    
    switch (duration) {
      case '1h':
        suspendedUntil.setHours(suspendedUntil.getHours() + 1);
        break;
      case '6h':
        suspendedUntil.setHours(suspendedUntil.getHours() + 6);
        break;
      case '12h':
        suspendedUntil.setHours(suspendedUntil.getHours() + 12);
        break;
      case '24h':
        suspendedUntil.setHours(suspendedUntil.getHours() + 24);
        break;
      case '3d':
        suspendedUntil.setDate(suspendedUntil.getDate() + 3);
        break;
      case '7d':
        suspendedUntil.setDate(suspendedUntil.getDate() + 7);
        break;
      case '30d':
        suspendedUntil.setDate(suspendedUntil.getDate() + 30);
        break;
      default:
        suspendedUntil.setHours(suspendedUntil.getHours() + 24); // 24h par défaut
    }

    // Mettre à jour l'utilisateur
    user.isSuspended = true;
    user.suspendedUntil = suspendedUntil;
    user.suspendedReason = req.body.reason || 'Violation des règles';
    user.suspendedBy = req.userId; // ID de l'admin qui a suspendu l'utilisateur
    
    await user.save();

    // Enregistrer l'action dans les logs
    console.log(`👮 Utilisateur ${user.username} (${user._id}) suspendu jusqu'au ${suspendedUntil.toISOString()} par l'admin ${req.userId}`);

    return res.status(200).json({
      message: 'Utilisateur suspendu avec succès',
      user: {
        _id: user._id,
        username: user.username,
        isSuspended: user.isSuspended,
        suspendedUntil: user.suspendedUntil
      }
    });
  } catch (err) {
    console.error('Erreur lors de la suspension de l\'utilisateur:', err);
    return res.status(500).json({ 
      message: 'Erreur lors de la suspension de l\'utilisateur', 
      error: err.message 
    });
  }
};

/**
 * Bannir un utilisateur de façon permanente
 */
exports.banUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'ID utilisateur requis' });
    }

    // Vérifier que l'utilisateur existe
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    // Si l'utilisateur est déjà banni, renvoyer une erreur
    if (user.isBanned) {
      return res.status(400).json({ message: 'L\'utilisateur est déjà banni' });
    }

    // Mettre à jour l'utilisateur
    user.isBanned = true;
    user.isSuspended = false; // Si l'utilisateur était suspendu, on annule la suspension
    user.bannedReason = reason || 'Violation grave des règles';
    user.bannedBy = req.userId; // ID de l'admin qui a banni l'utilisateur
    user.bannedAt = new Date();
    
    await user.save();

    // Enregistrer l'action dans les logs
    console.log(`⛔ Utilisateur ${user.username} (${user._id}) banni définitivement par l'admin ${req.userId}`);

    return res.status(200).json({
      message: 'Utilisateur banni avec succès',
      user: {
        _id: user._id,
        username: user.username,
        isBanned: user.isBanned
      }
    });
  } catch (err) {
    console.error('Erreur lors du bannissement de l\'utilisateur:', err);
    return res.status(500).json({ 
      message: 'Erreur lors du bannissement de l\'utilisateur', 
      error: err.message 
    });
  }
};

/**
 * Débannir un utilisateur
 */
exports.unbanUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ message: 'ID utilisateur requis' });
    }

    // Vérifier que l'utilisateur existe
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    // Si l'utilisateur n'est pas banni, renvoyer une erreur
    if (!user.isBanned) {
      return res.status(400).json({ message: 'L\'utilisateur n\'est pas banni' });
    }

    // Mettre à jour l'utilisateur
    user.isBanned = false;
    user.bannedReason = null;
    user.bannedBy = null;
    user.bannedAt = null;
    
    await user.save();

    // Enregistrer l'action dans les logs
    console.log(`🔓 Utilisateur ${user.username} (${user._id}) débanni par l'admin ${req.userId}`);

    return res.status(200).json({
      message: 'Utilisateur débanni avec succès',
      user: {
        _id: user._id,
        username: user.username,
        isBanned: user.isBanned
      }
    });
  } catch (err) {
    console.error('Erreur lors du débannissement de l\'utilisateur:', err);
    return res.status(500).json({ 
      message: 'Erreur lors du débannissement de l\'utilisateur', 
      error: err.message 
    });
  }
};

/**
 * Lever une suspension temporaire d'un utilisateur
 */
exports.unsuspendUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ message: 'ID utilisateur requis' });
    }

    // Vérifier que l'utilisateur existe
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    // Si l'utilisateur n'est pas suspendu, renvoyer une erreur
    if (!user.isSuspended) {
      return res.status(400).json({ message: 'L\'utilisateur n\'est pas suspendu' });
    }

    // Mettre à jour l'utilisateur
    user.isSuspended = false;
    user.suspendedUntil = null;
    user.suspendedReason = null;
    user.suspendedBy = null;
    
    await user.save();

    // Enregistrer l'action dans les logs
    console.log(`🔓 Suspension de l'utilisateur ${user.username} (${user._id}) levée par l'admin ${req.userId}`);

    return res.status(200).json({
      message: 'Suspension levée avec succès',
      user: {
        _id: user._id,
        username: user.username,
        isSuspended: user.isSuspended
      }
    });
  } catch (err) {
    console.error('Erreur lors de la levée de suspension de l\'utilisateur:', err);
    return res.status(500).json({ 
      message: 'Erreur lors de la levée de suspension de l\'utilisateur', 
      error: err.message 
    });
  }
};

/**
 * Récupérer la liste des utilisateurs (avec vérification des suspensions expirées)
 */
exports.getUsers = async (req, res) => {
  try {
    // Récupérer tous les utilisateurs (en excluant le mot de passe)
    const users = await User.find().select('-password');
    
    // Vérifier si des suspensions sont expirées
    const now = new Date();
    
    // Tableau pour stocker les promesses de mise à jour
    const updatePromises = [];
    
    const updatedUsers = users.map(user => {
      if (user.isSuspended && user.suspendedUntil && new Date(user.suspendedUntil) <= now) {
        // Mettre à jour l'utilisateur en BDD
        user.isSuspended = false;
        user.suspendedUntil = null;
        updatePromises.push(user.save());
        
        console.log(`🔓 Suspension expirée automatiquement pour l'utilisateur ${user.username} (${user._id})`);
      }
      return user;
    });
    
    // Exécuter toutes les mises à jour en parallèle
    if (updatePromises.length > 0) {
      await Promise.all(updatePromises);
    }
    
    res.status(200).json(updatedUsers);
  } catch (err) {
    console.error('Erreur lors de la récupération des utilisateurs:', err);
    res.status(500).json({ 
      message: 'Erreur lors de la récupération des utilisateurs', 
      error: err.message 
    });
  }
};

/**
 * Supprimer un tournoi
 */
exports.deleteTournament = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { tournamentId } = req.params;
    const { cancellationReason } = req.body;
    const adminUserId = req.userId;

    if (!mongoose.Types.ObjectId.isValid(tournamentId)) {
      return res.status(400).json({ message: 'Invalid tournament ID format' });
    }

    const tournament = await Tournament.findById(tournamentId).populate('players');
    if (!tournament) {
      return res.status(404).json({ message: 'Tournoi non trouvé' });
    }

    const isOngoingOrOpen = tournament.status === 'in-progress' || tournament.status === 'open';

    if (isOngoingOrOpen) {
      if (!cancellationReason || cancellationReason.trim() === "") {
        return res.status(400).json({ message: 'Une raison d\'annulation est requise pour supprimer un tournoi en cours ou ouvert.' });
      }

      // Create and save a communication
      try {
        const communication = new Communication({
          title: `Annulation du Tournoi: ${tournament.title}`,
          content: cancellationReason,
          status: 'sent', 
          recipients: 'all',
        });
        await communication.save({ session });
        console.log(`Communication créée pour l'annulation du tournoi ${tournament.title}`);
      } catch (commError) {
        console.error('Erreur lors de la création de la communication pour l\'annulation du tournoi:', commError);
      }

      // Créer une récompense de remboursement pour chaque joueur inscrit
      if (tournament.players && tournament.players.length > 0) {
        const ticketsRequired = Math.ceil(tournament.entryFee / 1050); // 1 ticket = 1050 FCFA
        
        for (const player of tournament.players) {
          try {
            // Créer une récompense de remboursement
            const refundReward = new Reward({
              userId: player._id,
              tournamentId: tournament._id,
              type: 'remboursement', // On utilise 'remboursement' au lieu de 'sponsorship'
              amount: ticketsRequired,
              description: `Remboursement de ${ticketsRequired} tickets suite à l'annulation du tournoi "${tournament.title}"`,
              status: 'not_collected'
            });
            await refundReward.save({ session });

            // Ajouter la récompense à la liste des récompenses du joueur
            await User.findByIdAndUpdate(
              player._id,
              { $push: { rewards: refundReward._id } },
              { session }
            );

            console.log(`✅ Récompense de remboursement créée pour ${player.username}: ${ticketsRequired} tickets`);
          } catch (rewardError) {
            console.error(`Erreur lors de la création de la récompense de remboursement pour le joueur ${player._id}:`, rewardError);
          }
        }
      }
    }

    // Supprimer le tournoi
    await Tournament.findByIdAndDelete(tournamentId, { session });

    // Créer un log administratif
    const adminLog = new AdminLog({
      adminId: adminUserId,
      action: 'delete_tournament',
      targetType: 'tournament',
      targetId: tournamentId,
      details: `Tournament "${tournament.title}" deleted. ${isOngoingOrOpen ? 'Refunds initiated.' : ''}`
    });
    await adminLog.save({ session });

    await session.commitTransaction();
    
    res.status(200).json({ 
      message: 'Tournoi supprimé avec succès',
      refundsInitiated: isOngoingOrOpen && tournament.players.length > 0
    });
  } catch (error) {
    await session.abortTransaction();
    console.error('Erreur lors de la suppression du tournoi:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  } finally {
    session.endSession();
  }
}; 