// --- DONNÉES STATIQUES POUR LES PAIEMENTS ---

// Liste complète des moyens de paiement (extrait de mode de paiement.txt)
export const paymentMethodsList = [
  { name: 'Airtel Congo', code: 'airtel_cd', currency: 'CDF', country: 'CD' },
  { name: 'Airtel Money Malawi', code: 'airtel_mw', currency: 'MWK', country: 'MW' },
  { name: 'Airtel Money Nigeria', code: 'airtel_ng', currency: 'NGN', country: 'NG' },
  { name: 'Airtel Rwanda', code: 'airtel_rw', currency: 'RWF', country: 'RW' },
  { name: 'Airtel Tanzania', code: 'airtel_tz', currency: 'TZS', country: 'TZ' },
  { name: 'Airtel Uganda', code: 'airtel_ug', currency: 'UGX', country: 'UG' },
  { name: 'Airtel Zambia', code: 'airtel_zm', currency: 'ZMW', country: 'ZM' },
  { name: 'Djamo CI', code: 'djamo_ci', currency: 'XOF', country: 'CI' },
  { name: 'Djamo SN', code: 'djamo_sn', currency: 'XOF', country: 'SN' },
  { name: 'E-Money Senegal', code: 'e_money_sn', currency: 'XOF', country: 'SN' },
  { name: 'EU Mobile Money Cameroon', code: 'eu_mobile_cm', currency: 'XAF', country: 'CM' },
  { name: 'Free Money Senegal', code: 'freemoney_sn', currency: 'XOF', country: 'SN' },
  { name: 'Halopesa', code: 'halopesa_tz', currency: 'TZS', country: 'TZ' },
  { name: 'Test Payout Method', code: 'moneroo_payout_demo', currency: 'USD', country: 'US' },
  { name: 'Moov Money Benin', code: 'moov_bj', currency: 'XOF', country: 'BJ' },
  { name: 'Moov Money CI', code: 'moov_ci', currency: 'XOF', country: 'CI' },
  { name: 'Moov Money Togo', code: 'moov_tg', currency: 'XOF', country: 'TG' },
  { name: 'M-Pesa Kenya', code: 'mpesa_ke', currency: 'KES', country: 'KE' },
  { name: 'Vodacom Tanzania', code: 'mpesa_tz', currency: 'TZS', country: 'TZ' },
  { name: 'MTN MoMo Benin', code: 'mtn_bj', currency: 'XOF', country: 'BJ' },
  { name: 'MTN MoMo CI', code: 'mtn_ci', currency: 'XOF', country: 'CI' },
  { name: 'MTN MoMo Cameroon', code: 'mtn_cm', currency: 'XAF', country: 'CM' },
  { name: 'MTN MoMo Ghana', code: 'mtn_gh', currency: 'GHS', country: 'GH' },
  { name: 'MTN Nigeria', code: 'mtn_ng', currency: 'NGN', country: 'NG' },
  { name: 'MTN MoMo Rwanda', code: 'mtn_rw', currency: 'RWF', country: 'RW' },
  { name: 'MTN MoMo Uganda', code: 'mtn_ug', currency: 'UGX', country: 'UG' },
  { name: 'MTN MoMo Zambia', code: 'mtn_zm', currency: 'ZMW', country: 'ZM' },
  { name: 'Orange Congo', code: 'orange_cd', currency: 'CDF', country: 'CD' },
  { name: 'Orange Money CI', code: 'orange_ci', currency: 'XOF', country: 'CI' },
  { name: 'Orange Money Cameroon', code: 'orange_cm', currency: 'XAF', country: 'CM' },
  { name: 'Orange Money Mali', code: 'orange_ml', currency: 'XOF', country: 'ML' },
  { name: 'Orange Money Senegal', code: 'orange_sn', currency: 'XOF', country: 'SN' },
  { name: 'Airtel/Tigo Ghana', code: 'tigo_gh', currency: 'GHS', country: 'GH' },
  { name: 'Tigo Tanzania', code: 'tigo_tz', currency: 'TZS', country: 'TZ' },
  { name: 'TNM Mpamba Malawi', code: 'tnm_mw', currency: 'MWK', country: 'MW' },
  { name: 'Togocel Money', code: 'togocel', currency: 'XOF', country: 'TG' },
  { name: 'Vodacom Congo', code: 'vodacom_cd', currency: 'CDF', country: 'CD' },
  { name: 'Vodafone Ghana', code: 'vodafone_gh', currency: 'GHS', country: 'GH' },
  { name: 'Wave CI', code: 'wave_ci', currency: 'XOF', country: 'CI' },
  { name: 'Wave Senegal', code: 'wave_sn', currency: 'XOF', country: 'SN' },
  { name: 'Zamtel Kwacha', code: 'zamtel_zm', currency: 'ZMW', country: 'ZM' },
];

// Données CinetPay par pays
export const cinetpayCountries = [
  { code: 'CI', name: 'Côte d\'Ivoire', currency: 'XOF', minAmount: 100, maxAmount: 1500000, prefix: '225' },
  { code: 'SN', name: 'Sénégal', currency: 'XOF', minAmount: 100, maxAmount: 2000000, prefix: '221' },
  { code: 'TG', name: 'Togo', currency: 'XOF', minAmount: 150, maxAmount: 1500000, prefix: '228' },
  { code: 'BJ', name: 'Bénin', currency: 'XOF', minAmount: 100, maxAmount: 1500000, prefix: '229' },
  { code: 'ML', name: 'Mali', currency: 'XOF', minAmount: 100, maxAmount: 1500000, prefix: '223' },
  { code: 'BF', name: 'Burkina Faso', currency: 'XOF', minAmount: 100, maxAmount: 1500000, prefix: '226' },
];

// Méthodes de paiement CinetPay par pays
export const cinetpayPaymentMethods = {
  'CI': [
    { code: 'OM', name: 'Orange Money CI' },
    { code: 'FLOOZ', name: 'Moov money CI' },
    { code: 'MOMO', name: 'Mtn Mobile Money CI' },
    { code: 'VISAM', name: 'VISA/MasterCard CI' },
    { code: 'WAVECI', name: 'Wave CI' }
  ],
  'ML': [
    { code: 'OMML', name: 'Orange Money ML' },
    { code: 'MOOVML', name: 'Moov Money ML' }
  ],
  'SN': [
    { code: 'EXPRESSOSN', name: 'EXPRESSO SN' },
    { code: 'OMSN', name: 'Orange Money SN' },
    { code: 'FREESN', name: 'Free Money SN' },
    { code: 'WAVESN', name: 'Wave SN' }
  ],
  'TG': [
    { code: 'TmoneyTG', name: 'Tmoney TG' },
    { code: 'FLOOZTG', name: 'Flooz TG' }
  ],
  'BF': [
    { code: 'OMBF', name: 'Orange Money BF' },
    { code: 'MOOVBF', name: 'Moov money BF' }
  ],
  'BJ': [
    { code: 'MTNBJ', name: 'Mtn Mobile Money Benin' },
    { code: 'MOOVBJ', name: 'Moov Mobile Money Benin' }
  ]
};

// Filtrer les pays CinetPay pour n'afficher que ceux en XOF
export const cinetpayCountriesXOF = cinetpayCountries.filter(c => c.currency === 'XOF');
