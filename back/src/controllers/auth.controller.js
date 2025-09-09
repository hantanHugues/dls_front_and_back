const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const config = require('../config/config');
const { sendMail } = require('../utils/mailer');
const axios = require('axios');
const Transaction = require('../models/transaction.model');
const mongoose = require('mongoose');
const { getOtpEmailTemplate, getVerificationEmailTemplate } = require('../templates/emailTemplates');
const crypto = require('crypto');

// Fonction pour générer un code de parrainage à partir de l'ID
function generateReferralCodeFromId(id) {
  const hex = id.toString(); // Obtenir la représentation de l'ObjectId
  const intId = BigInt('0x' + hex); // Convertir en entier
  const base36 = intId.toString(36).toUpperCase(); // Encodage base36
  return base36.slice(0, 11); // Limiter à 11 caractères
}

// Register a new user
exports.register = async (req, res) => {
  try {
    console.log('📝 Tentative d\'inscription:', { email: req.body.email, username: req.body.username });
    const { username, email, password, referralCode } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      console.log('❌ Utilisateur déjà existant:', { email, username });
      return res.status(400).json({ 
        message: 'User with this email or username already exists' 
      });
    }

    // Rechercher le parrain si un code a été fourni
    let referringUser = null;
    if (referralCode) {
      referringUser = await User.findOne({ 'sponsorship.referralCode': referralCode });
      if (!referringUser) {
        console.log('❌ Code de parrainage invalide:', referralCode);
        // Arrêter l'inscription si le code de parrainage est invalide
        return res.status(400).json({ 
          message: 'Le code de parrainage saisi ne correspond à aucun utilisateur' 
        });
      } else {
        console.log('✅ Parrain trouvé:', { id: referringUser._id, username: referringUser.username });
      }
    }

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');

    // Create new user instance without saving yet
    const newUser = new User({
      username,
      email,
      password, // Le mot de passe en clair, le hook `pre('save')` le hachera
      role: 'user',
      sponsorship: {
        codeParrain: referralCode || null
      },
      verificationToken,
      verificationTokenExpires: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
    });

    // Générer un code de parrainage unique pour le nouvel utilisateur et l'associer au parrain
    const generatedReferralCode = generateReferralCodeFromId(newUser._id); // L'ID est généré par Mongoose avant la sauvegarde
    newUser.sponsorship.referralCode = generatedReferralCode;

    if (referringUser) {
      newUser.sponsorship.referredBy = referringUser._id;
      referringUser.sponsorship.referrals.push(newUser._id);
      // On sauvegarde le parrain, c'est une opération séparée
      await referringUser.save();
      console.log('✅ Utilisateur ajouté aux filleuls du parrain');
    }

    // Sauvegarde finale et atomique du nouvel utilisateur avec toutes ses informations
    await newUser.save();
    console.log('✅ Nouvel utilisateur créé, haché et sauvegardé avec toutes les informations.');

    // Send verification email
    try {
      const verificationUrl = `${config.frontendUrl}/verify-email/${verificationToken}`;
      await sendMail({
        to: newUser.email,
        subject: 'Vérifiez votre adresse e-mail pour Afrik Soccer Cup',
        html: getVerificationEmailTemplate(newUser.username, verificationUrl)
      });
      console.log(`✅ E-mail de vérification envoyé à ${newUser.email}`);
    } catch (emailError) {
      console.error(`❌ Erreur lors de l'envoi de l'e-mail de vérification à ${newUser.email}:`, emailError);
      // Optionnel : Gérer l'échec de l'envoi de l'e-mail. 
      // Pour l'instant, on continue le processus mais on log l'erreur.
    }

    res.status(201).json({
      message: 'User registered successfully. Please check your email to verify your account.',
      redirectTo: '/dashboard' // Rediriger vers la page de connexion avec un message
    });
  } catch (error) {
    console.error('❌ Erreur lors de l\'inscription:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    console.log('🔑 Tentative de connexion:', { email: req.body.email });
    const { email, password } = req.body;

    // D'abord trouver l'utilisateur avec le mot de passe pour la vérification
    const userWithPassword = await User.findOne({ email });
    if (!userWithPassword) {
      console.log('❌ Utilisateur non trouvé:', { email });
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Vérifier si l'utilisateur est banni
    if (userWithPassword.isBanned) {
      console.log('⛔ Tentative de connexion d\'un utilisateur banni:', { email });
      return res.status(403).json({ 
        message: 'Votre compte a été banni définitivement. Contactez l\'administrateur pour plus d\'informations.',
        status: 'banned'
      });
    }

    // Vérifier si l'utilisateur est suspendu
    if (userWithPassword.isSuspended) {
      const now = new Date();
      const suspendedUntil = new Date(userWithPassword.suspendedUntil);
      
      // Si la date de suspension est dépassée, on lève la suspension
      if (suspendedUntil <= now) {
        userWithPassword.isSuspended = false;
        userWithPassword.suspendedUntil = null;
        await userWithPassword.save();
        console.log('🔓 Suspension expirée, compte débloqué:', { email });
      } else {
        // Formatage de la date pour l'affichage
        const formatDate = (date) => {
          return new Date(date).toLocaleString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });
        };
        
        console.log('⏳ Tentative de connexion d\'un utilisateur suspendu:', { email, suspendedUntil });
        return res.status(403).json({ 
          message: `Votre compte est temporairement suspendu jusqu'au ${formatDate(suspendedUntil)}`,
          status: 'suspended',
          suspendedUntil: suspendedUntil
        });
      }
    }

    // Vérifier le mot de passe
    const isMatch = await userWithPassword.comparePassword(password);
    if (!isMatch) {
      console.log('❌ Mot de passe incorrect pour:', { email });
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Récupérer l'utilisateur complet avec toutes les relations
    const user = await User.findById(userWithPassword._id)
      .select('-password')
      .populate('rewards')
      .populate('sponsorship.referredBy')
      .populate('sponsorship.referrals');

    console.log('✅ Connexion réussie:', { 
      id: user._id, 
      email: user.email, 
      role: user.role,
      username: user.username
    });

    // Log all user data for debugging
    console.log('📊 Données utilisateur complètes:', JSON.stringify(user, null, 2));

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      config.jwtSecret,
      { expiresIn: '1d' }
    );

    // Déterminer la redirection en fonction du rôle
    let redirectTo = '/dashboard'; // Default to user dashboard
    if (user.role === 'admin') {
      redirectTo = '/admin';
    }

    res.status(200).json({
      message: 'Login successful',
      user: user,
      token,
      redirectTo
    });
  } catch (error) {
    console.error('❌ Erreur lors de la connexion:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get current user
exports.getCurrentUser = async (req, res) => {
  try {
    console.log('👤 Récupération des informations utilisateur:', { userId: req.userId });
    
    // Récupérer l'utilisateur avec toutes ses relations
    const user = await User.findById(req.userId)
      .select('-password')
      .populate('rewards')
      .populate('sponsorship.referredBy')
      .populate('sponsorship.referrals');
    
    if (!user) {
      console.log('❌ Utilisateur non trouvé:', { userId: req.userId });
      return res.status(404).json({ message: 'User not found' });
    }

    // Vérifier si l'utilisateur est banni
    if (user.isBanned) {
      console.log('⛔ Utilisateur banni a tenté d\'accéder à son compte:', { userId: req.userId });
      return res.status(403).json({ 
        message: 'Votre compte a été banni définitivement. Contactez l\'administrateur pour plus d\'informations.',
        status: 'banned'
      });
    }

    // Vérifier si l'utilisateur est suspendu
    if (user.isSuspended) {
      const now = new Date();
      const suspendedUntil = new Date(user.suspendedUntil);
      
      // Si la date de suspension est dépassée, on lève la suspension
      if (suspendedUntil <= now) {
        user.isSuspended = false;
        user.suspendedUntil = null;
        await user.save();
        console.log('🔓 Suspension expirée, compte débloqué:', { userId: req.userId });
      } else {
        // Formatage de la date pour l'affichage
        const formatDate = (date) => {
          return new Date(date).toLocaleString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });
        };
        
        console.log('⏳ Utilisateur suspendu a tenté d\'accéder à son compte:', { userId: req.userId, suspendedUntil });
        return res.status(403).json({ 
          message: `Votre compte est temporairement suspendu jusqu'au ${formatDate(suspendedUntil)}`,
          status: 'suspended',
          suspendedUntil: suspendedUntil
        });
      }
    }

    console.log('✅ Informations utilisateur récupérées:', { 
      id: user._id, 
      email: user.email, 
      role: user.role,
      username: user.username
    });

    // Log all user data for debugging
    console.log('📊 Données utilisateur complètes:', JSON.stringify(user, null, 2));

    // Déterminer la redirection en fonction du rôle
    let redirectTo = '/dashboard';
    if (user.role === 'admin') {
      redirectTo = '/admin';
    } else if (user.role === 'validator') {
      redirectTo = '/validator';
    }

    res.status(200).json({ 
      user,
      redirectTo
    });
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des informations utilisateur:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Forgot password
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    
    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // In a real application, you would send an email with a reset link
    // For this example, we'll just return a success message
    
    res.status(200).json({ 
      message: 'Password reset instructions sent to your email' 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Logout user
exports.logout = async (req, res) => {
  try {
    // In a real application, you might want to blacklist the token
    // For now, we'll just send a success response
    res.status(200).json({ message: 'Logout successful' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Demande d'OTP pour connexion/mot de passe oublié
exports.requestOtp = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email requis.' });

  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: 'Aucun utilisateur trouvé avec cet email.' });

  // Générer un OTP à 6 caractères (alphanumérique)
  const otp = Math.random().toString(36).slice(-6).toUpperCase();
  const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  user.resetOtp = otp;
  user.resetOtpExpires = expires;
  await user.save();

  // Envoyer l'OTP par email
  const subject = 'Votre code OTP pour connexion ASC (valable 10 minutes)';
  const frontendUrl = process.env.FRONTEND_URL || config.cors.origin[0];
  const html = getOtpEmailTemplate(otp, user.email, frontendUrl);

  try {
    await sendMail({
      to: user.email,
      subject,
      html,
      text: `Votre code OTP est : ${otp}`
    });
    res.status(200).json({ message: 'OTP envoyé par email.' });
  } catch (err) {
    user.resetOtp = null;
    user.resetOtpExpires = null;
    await user.save();
    res.status(500).json({ message: "Erreur lors de l'envoi de l'email OTP.", error: err.message });
  }
};

// Vérification de l'OTP pour connexion ou reset
exports.verifyOtp = async (req, res) => {
  const { email, otp, mode } = req.body;
  if (!email || !otp) return res.status(400).json({ message: 'Email et OTP requis.' });

  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: 'Aucun utilisateur trouvé avec cet email.' });

  // Vérifier OTP et expiration
  if (!user.resetOtp || !user.resetOtpExpires || user.resetOtp !== otp || user.resetOtpExpires < new Date()) {
    // Dans tous les cas d'échec (OTP non trouvé, incorrect ou expiré), considérer comme expiré.
    user.resetOtp = null; // Supprimer l'OTP pour empêcher de nouvelles tentatives avec le même code
    user.resetOtpExpires = null;
    await user.save();
    return res.status(400).json({ message: 'OTP expiré.' });
  }

  // OTP OK : supprimer l'OTP
  user.resetOtp = null;
  user.resetOtpExpires = null;
  await user.save();

  if (mode === 'reset') {
    // Générer un token temporaire spécial pour reset password (valable 15 min)
    const resetToken = jwt.sign(
      { id: user._id, email: user.email, type: 'reset-password-otp' },
      config.jwtSecret,
      { expiresIn: '15m' }
    );
    return res.status(200).json({
      message: 'OTP validé, vous pouvez réinitialiser votre mot de passe.',
      resetToken
    });
  }

  // Sinon, connexion immédiate
  const token = jwt.sign(
    { id: user._id, role: user.role },
    config.jwtSecret,
    { expiresIn: '1d' }
  );

  // Récupérer l'utilisateur complet sans le mot de passe
  const userData = await User.findById(user._id)
    .select('-password')
    .populate('rewards')
    .populate('sponsorship.referredBy')
    .populate('sponsorship.referrals');

  res.status(200).json({
    message: 'OTP validé, connexion réussie.',
    user: userData,
    token
  });
};

// Réinitialisation du mot de passe via OTP
exports.resetPasswordOtp = async (req, res) => {
  const { resetToken, newPassword } = req.body;
  if (!resetToken || !newPassword) return res.status(400).json({ message: 'Token et nouveau mot de passe requis.' });

  try {
    const decoded = jwt.verify(resetToken, config.jwtSecret);
    if (!decoded || decoded.type !== 'reset-password-otp') {
      return res.status(400).json({ message: 'Token invalide.' });
    }
    const user = await User.findById(decoded.id);
    if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé.' });

    user.password = newPassword;
    await user.save();
    return res.status(200).json({ message: 'Mot de passe réinitialisé avec succès.' });
  } catch (err) {
    return res.status(400).json({ message: 'Token invalide ou expiré.', error: err.message });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;
    console.log(`🔎 Tentative de vérification d'e-mail avec le token: ${token}`);

    const user = await User.findOne({
      verificationToken: token,
      verificationTokenExpires: { $gt: Date.now() },
    });

    if (!user) {
      console.log('❌ Token de vérification invalide ou expiré.');
      return res.status(400).json({ message: 'Le lien de vérification est invalide ou a expiré.' });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpires = undefined;
    await user.save();

    console.log(`✅ Compte vérifié avec succès pour l'utilisateur: ${user.email}`);

    // Récupérer l'utilisateur complet avec toutes les informations pour le renvoyer au front-end
    const fullUser = await User.findById(user._id)
      .select('-password')
      .populate('rewards')
      .populate('sponsorship.referredBy')
      .populate('sponsorship.referrals');
    
    // Connecter automatiquement l'utilisateur et lui envoyer un token JWT
    const jwtToken = jwt.sign(
      { id: fullUser._id, role: fullUser.role },
      config.jwtSecret,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      message: 'Votre compte a été vérifié avec succès. Vous pouvez maintenant vous connecter.',
      token: jwtToken, // Envoyer le token pour une connexion automatique
      user: fullUser
    });

  } catch (error) {
    console.error('❌ Erreur lors de la vérification de l\'e-mail:', error);
    res.status(500).json({ message: 'Erreur du serveur lors de la vérification de l\'e-mail.' });
  }
};

exports.resendVerificationEmail = async (req, res) => {
  try {
    const userId = req.userId;
    console.log(`📧 Demande de renvoi d'e-mail de vérification pour l'utilisateur: ${userId}`);

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: 'Ce compte est déjà vérifié.' });
    }

    // Générer un nouveau token de vérification
    const verificationToken = crypto.randomBytes(32).toString('hex');
    user.verificationToken = verificationToken;
    user.verificationTokenExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 heures
    await user.save();

    // Envoyer le nouvel e-mail de vérification
    const verificationUrl = `${config.frontendUrl}/verify-email/${verificationToken}`;
    await sendMail({
      to: user.email,
      subject: 'Vérifiez votre adresse e-mail pour Afrik\'Socca Cup (Nouvelle demande)',
      html: getVerificationEmailTemplate(user.username, verificationUrl),
    });

    console.log(`✅ Nouvel e-mail de vérification envoyé à ${user.email}`);
    res.status(200).json({ message: 'Un nouvel e-mail de vérification a été envoyé.' });

  } catch (error) {
    console.error('❌ Erreur lors du renvoi de l\'e-mail de vérification:', error);
    res.status(500).json({ message: 'Erreur du serveur.' });
  }
}; 