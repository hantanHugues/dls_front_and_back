const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const mongoose = require('mongoose');
const config = require('./config/config');
const { initializeAdmin } = require('./utils/init');
const { ensureSubstitutePlayers } = require('./services/userService');
const SponsorshipLevel = require('./models/sponsorshipLevel.model');

// Import routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const tournamentRoutes = require('./routes/tournament.routes');
const adminRoutes = require('./routes/admin.routes');
const communicationRoutes = require('./routes/communication.routes');
const rewardRoutes = require('./routes/reward.routes');
const paymentRoutes = require('./routes/payment.routes');
const matchRoutes = require('./routes/match.routes');
const disputeRoutes = require('./routes/dispute.routes');
const sponsorshipRoutes = require('./routes/sponsorship.routes');
const leaderboardRoutes = require('./routes/leaderboard.routes');
const Tournament = require('./models/tournament.model');
const { updateScheduledCommunications } = require('./controllers/communication.controller');
const monerooRoutes = require('./routes/moneroo.routes');

// Create Express app
const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors(config.cors));

// Configuration avancée de Morgan pour le logging
morgan.token('body', (req) => JSON.stringify(req.body));
morgan.token('response-time', (req, res) => {
  if (!res._header || !req._startAt) return '';
  const diff = process.hrtime(req._startAt);
  const time = diff[0] * 1e3 + diff[1] * 1e-6;
  return time.toFixed(2);
});

// Format personnalisé pour Morgan
const morganFormat = ':remote-addr - :method :url :status :response-time ms - :res[content-length] - :body';

// Logging middleware
app.use(morgan(morganFormat, {
  skip: (req, res) => res.statusCode < 400,
  stream: {
    write: (message) => {
      console.log('\x1b[33m%s\x1b[0m', message.trim()); // Jaune pour les logs
    }
  }
}));

// Logging des erreurs
app.use((err, req, res, next) => {
  console.error('\x1b[31m%s\x1b[0m', '❌ Erreur:', err.stack); // Rouge pour les erreurs
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
    ...(config.nodeEnv === 'development' && { stack: err.stack })
  });
});

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Fonction d'initialisation de la base de données
const initializeDatabase = async () => {
  try {
    // Initialiser les niveaux de parrainage
    await SponsorshipLevel.initializeLevels();
    console.log('✅ Base de données initialisée avec succès');
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation de la base de données:', error);
    process.exit(1);
  }
};

// Connect to MongoDB
mongoose.connect(config.mongoURI)
  .then(async () => {
    console.log('\x1b[32m%s\x1b[0m', '✅ Connecté à MongoDB');
    
    // Initialiser la base de données après la connexion
    await initializeDatabase();
    
    // Initialize admin user
    await initializeAdmin();
    console.log('\x1b[32m%s\x1b[0m', '✅ Admin initialisé avec succès');
    // Ensure substitute players exist
    await ensureSubstitutePlayers();
    console.log('\x1b[32m%s\x1b[0m', '✅ Substitute players check complete.');
    
    // Fonction pour mettre à jour automatiquement le statut des tournois selon les dates
    const updateTournamentStatuses = async () => {
      try {
        console.log("Vérification des statuts des tournois...");
        const currentDate = new Date();
        
        // Trouver les tournois "à venir" dont la date de début d'inscription est atteinte
        const upcomingTournaments = await Tournament.find({
          status: 'upcoming',
          registrationStart: { $lte: currentDate }
        });
        
        // Mettre à jour le statut des tournois "à venir" en "ouvert aux inscriptions"
        for (const tournament of upcomingTournaments) {
          await Tournament.findByIdAndUpdate(
            tournament._id,
            { status: 'open' },
            { new: true }
          );
          console.log(`Statut du tournoi ${tournament._id} mis à jour: 'open'`);
        }
        
        // Trouver les tournois "en inscription" dont la date du tournoi est atteinte
        const startingTournaments = await Tournament.find({
          status: 'open',
          date: { $lte: currentDate }
        });
        
        // Mettre à jour le statut des tournois "en inscription" en "en cours"
        for (const tournament of startingTournaments) {
          await Tournament.findByIdAndUpdate(
            tournament._id,
            { status: 'in-progress' },
            { new: true }
          );
          console.log(`Statut du tournoi ${tournament._id} mis à jour: 'in-progress'`);
        }
      } catch (error) {
        console.error("Erreur lors de la mise à jour des statuts des tournois:", error);
      }
    };

    // Planifier la vérification des statuts toutes les heures
    setInterval(updateTournamentStatuses, 60 * 60 * 1000);
    
    // Planifier la vérification des communications programmées toutes les 5 minutes
    setInterval(updateScheduledCommunications, 5 * 60 * 1000);

    // Exécuter une première vérification au démarrage
    setTimeout(updateTournamentStatuses, 10000); // Exécuter 10 secondes après le démarrage du serveur
    setTimeout(updateScheduledCommunications, 15000); // Exécuter 15 secondes après le démarrage du serveur

    // Planifier la vérification des transactions toutes les heures
    const { exec } = require('child_process');
    const runCheckTransactions = () => {
      exec('node ./check-transactions.js', { cwd: __dirname + '/../' }, (error, stdout, stderr) => {
        if (error) {
          console.error('Erreur lors de l\'exécution de check-transactions.js:', error);
        }
        if (stdout) console.log('[check-transactions]', stdout.trim());
        if (stderr) console.error('[check-transactions][stderr]', stderr.trim());
      });
    };
    setInterval(runCheckTransactions, 60 * 60 * 1000); // toutes les heures
    setTimeout(runCheckTransactions, 20000); // première exécution 20s après le démarrage
  })
  .catch(err => {
    console.error('\x1b[31m%s\x1b[0m', '❌ Erreur de connexion à MongoDB:', err);
    process.exit(1);
  });

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tournaments', tournamentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/communications', communicationRoutes);
app.use('/api/rewards', rewardRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/payments/moneroo', monerooRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/disputes', disputeRoutes);
app.use('/api/sponsorship', sponsorshipRoutes);
app.use('/api/leaderboard', leaderboardRoutes);

// Default API route
app.get('/api', (req, res) => {
  res.json({
    message: 'DLS API Documentation',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      tournaments: '/api/tournaments',
      admin: '/api/admin',
      communications: '/api/communications',
      sponsorship: '/api/sponsorship'
    },
    docs: 'Pour plus d\'informations sur chaque endpoint, consultez la documentation'
  });
});

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Default route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Welcome to DLS API',
    version: '1.0.0',
    environment: config.nodeEnv
  });
});

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  console.log('\x1b[36m%s\x1b[0m', `🚀 Serveur démarré sur le port ${PORT}`);
  console.log('\x1b[36m%s\x1b[0m', `🌍 Mode: ${config.nodeEnv}`);
}); 