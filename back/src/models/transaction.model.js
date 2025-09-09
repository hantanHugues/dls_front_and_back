const mongoose = require('mongoose');
const { Schema } = mongoose;

const transactionSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  type: {
    type: String,
    enum: [
      'deposit',
      'withdrawal',
      'purchase_zgeg',
      'reward_points',
      'exchange_points_ticket',
      'tournament_prize',
      'tournament_registration'
    ],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  currency: {
    type: String,
    enum: ['zgeg', 'points', 'ticket', 'XOF'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'completed'
  },
  date: {
    type: Date,
    default: Date.now
  },
  relatedTournament: {
    type: Schema.Types.ObjectId,
    ref: 'Tournament'
  },
  metadata: {
    type: Object,
    default: {}
  }
}, { timestamps: true });

// Créer des index pour des recherches efficaces
transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ type: 1 });
transactionSchema.index({ status: 1 });

const Transaction = mongoose.model('Transaction', transactionSchema);

module.exports = Transaction; 