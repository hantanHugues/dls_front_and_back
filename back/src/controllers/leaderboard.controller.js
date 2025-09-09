const User = require('../models/user.model');
const Tournament = require('../models/tournament.model');
const Reward = require('../models/reward.model');

/**
 * Récupérer le classement des joueurs par gains
 */
exports.getEarningsLeaderboard = async (req, res) => {
  try {
    const users = await User.aggregate([
      // Calculer les gains totaux pour chaque utilisateur
      {
        $lookup: {
          from: 'rewards',
          localField: '_id',
          foreignField: 'userId',
          pipeline: [
            {
              $match: {
                type: { $in: ['win', 'validation', 'sponsorship'] },
                status: 'collected'
              }
            }
          ],
          as: 'rewards'
        }
      },
      // Calculer la somme des gains
      {
        $addFields: {
          totalEarnings: { $sum: '$rewards.amount' }
        }
      },
      // Trier par gains décroissants
      { $sort: { totalEarnings: -1 } },
      // Limiter à 100 joueurs
      { $limit: 100 },
      // Projeter seulement les champs nécessaires
      {
        $project: {
          username: 1,
          avatar: 1,
          totalEarnings: 1,
          sponsorship: 1,
          statistics: 1
        }
      }
    ]);

    // Ajouter le rang et formater la réponse
    const formattedUsers = users.map((user, index) => ({
      rank: index + 1,
      username: user.username,
      avatar: user.avatar,
      earnings: user.totalEarnings,
      badges: [
        user.sponsorship?.level,
        user.statistics?.tournamentsWon > 0 ? `${user.statistics.tournamentsWon} Tournois gagnés` : null
      ].filter(Boolean)
    }));

    res.status(200).json(formattedUsers);
  } catch (error) {
    console.error('Erreur lors de la récupération du classement par gains:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération du classement' });
  }
};

/**
 * Récupérer le classement des joueurs par nombre de filleuls
 */
exports.getReferralsLeaderboard = async (req, res) => {
  try {
    const users = await User.aggregate([
      // Compter le nombre de filleuls actifs pour chaque utilisateur
      {
        $lookup: {
          from: 'users',
          localField: 'sponsorship.referrals',
          foreignField: '_id',
          as: 'activeReferrals'
        }
      },
      // Ajouter le nombre de filleuls comme champ
      {
        $addFields: {
          referralsCount: { $size: '$activeReferrals' }
        }
      },
      // Trier par nombre de filleuls décroissant
      { $sort: { referralsCount: -1 } },
      // Limiter à 100 joueurs
      { $limit: 100 },
      // Projeter seulement les champs nécessaires
      {
        $project: {
          username: 1,
          avatar: 1,
          referralsCount: 1,
          sponsorship: 1,
          statistics: 1
        }
      }
    ]);

    // Ajouter le rang et formater la réponse
    const formattedUsers = users.map((user, index) => ({
      rank: index + 1,
      username: user.username,
      avatar: user.avatar,
      referrals: user.referralsCount,
      badges: [
        user.sponsorship?.level,
        user.statistics?.tournamentsWon > 0 ? `${user.statistics.tournamentsWon} Tournois gagnés` : null
      ].filter(Boolean)
    }));

    res.status(200).json(formattedUsers);
  } catch (error) {
    console.error('Erreur lors de la récupération du classement par filleuls:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération du classement' });
  }
};

/**
 * Récupérer le rang de l'utilisateur connecté
 */
exports.getUserRanks = async (req, res) => {
  try {
    const userId = req.userId;

    // Obtenir le classement par gains
    const earningsRanking = await User.aggregate([
      // Calculer les gains totaux pour chaque utilisateur
      {
        $lookup: {
          from: 'rewards',
          localField: '_id',
          foreignField: 'userId',
          pipeline: [
            {
              $match: {
                type: { $in: ['win', 'validation', 'sponsorship'] },
                status: 'collected'
              }
            }
          ],
          as: 'rewards'
        }
      },
      // Calculer la somme des gains
      {
        $addFields: {
          totalEarnings: { $sum: '$rewards.amount' }
        }
      },
      // Trier par gains décroissants
      { $sort: { totalEarnings: -1 } },
      // Projeter seulement les champs nécessaires
      {
        $project: {
          _id: 1,
          totalEarnings: 1
        }
      }
    ]);

    // Obtenir le classement par filleuls
    const referralsRanking = await User.aggregate([
      // Compter le nombre de filleuls actifs pour chaque utilisateur
      {
        $lookup: {
          from: 'users',
          localField: 'sponsorship.referrals',
          foreignField: '_id',
          as: 'activeReferrals'
        }
      },
      // Ajouter le nombre de filleuls comme champ
      {
        $addFields: {
          referralsCount: { $size: '$activeReferrals' }
        }
      },
      // Trier par nombre de filleuls décroissant
      { $sort: { referralsCount: -1 } },
      // Projeter seulement les champs nécessaires
      {
        $project: {
          _id: 1,
          referralsCount: 1
        }
      }
    ]);

    // Trouver le rang de l'utilisateur dans chaque classement
    const earningsRank = earningsRanking.findIndex(user => user._id.toString() === userId) + 1;
    const referralsRank = referralsRanking.findIndex(user => user._id.toString() === userId) + 1;

    res.status(200).json({
      earningsRank: earningsRank || null,
      referralsRank: referralsRank || null,
      totalPlayers: earningsRanking.length
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des rangs:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des rangs' });
  }
}; 