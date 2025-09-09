import { api } from '@/config/api';

export interface CinetPayInitiateRequest {
  amount: number;
  currency?: string;
  description?: string;
  customer_phone_number: string;
  customer_name?: string;
  customer_surname?: string;
  customer_email?: string;
  customer_country?: string;
  customer_address?: string;
  customer_city?: string;
  channels?: string;
  lang?: string;
  metadata?: string;
  notify_url?: string;
  return_url?: string;
}

export interface CinetPayInitiateResponse {
  transaction_id: string;
  payment_token: string;
  payment_url: string;
}

export interface CinetPayStatusResponse {
  status: 'pending' | 'completed' | 'failed';
  message: string;
  transaction?: any;
}

class CinetPayService {
  /**
   * Initie une transaction de paiement CinetPay
   * @param data - Données du paiement
   * @returns Promise avec les informations de paiement
   */
  async initiatePayment(data: CinetPayInitiateRequest): Promise<CinetPayInitiateResponse> {
    try {
      const response = await api.post('/payments/cinetpay/initiate', data);
      return response.data;
    } catch (error: any) {
      console.error('Erreur lors de l\'initiation du paiement CinetPay:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de l\'initiation du paiement');
    }
  }

  /**
   * Vérifie le statut d'une transaction CinetPay
   * @param transactionId - ID de la transaction
   * @returns Promise avec le statut de la transaction
   */
  async checkPaymentStatus(transactionId: string): Promise<CinetPayStatusResponse> {
    try {
      const response = await api.get(`/payments/cinetpay/status/${transactionId}`);
      return response.data;
    } catch (error: any) {
      console.error('Erreur lors de la vérification du statut:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la vérification du statut');
    }
  }

  /**
   * Redirige vers la page de paiement CinetPay
   * @param paymentUrl - URL de paiement fournie par CinetPay
   */
  redirectToPayment(paymentUrl: string): void {
    window.location.href = paymentUrl;
  }

  /**
   * Formate un numéro de téléphone pour CinetPay
   * @param phoneNumber - Numéro de téléphone à formater
   * @returns Numéro formaté
   */
  formatPhoneNumber(phoneNumber: string): string {
    // Nettoyer le numéro
    let cleaned = phoneNumber.replace(/\D/g, '');
    
    // Supprimer le préfixe pays si présent
    if (cleaned.startsWith('229')) {
      cleaned = cleaned.substring(3);
    }
    
    // Supprimer le 0 initial si présent
    if (cleaned.startsWith('0')) {
      cleaned = cleaned.substring(1);
    }
    
    return cleaned;
  }

  /**
   * Valide un numéro de téléphone béninois
   * @param phoneNumber - Numéro à valider
   * @returns True si le numéro est valide
   */
  validatePhoneNumber(phoneNumber: string): boolean {
    const formatted = this.formatPhoneNumber(phoneNumber);
    
    // Vérifier la longueur
    if (formatted.length !== 8) {
      return false;
    }
    
    // Vérifier le préfixe
    const prefix = formatted.substring(0, 2);
    const validPrefixes = [
      '51', '52', '53', '54', '55', '56', '57', '58', '59', '60', '61', 
      '66', '67', '68', '69', '90', '91', '92', '93', '94', '95', '96', '97', 
      '40', '41', '42', '43', '44', '45', '01', '02', '03', '05', '06', '07', '08', '09'
    ];
    
    return validPrefixes.includes(prefix);
  }

  /**
   * Obtient les préfixes valides par opérateur
   * @param operator - Nom de l'opérateur
   * @returns Liste des préfixes
   */
  getOperatorPrefixes(operator: string): string[] {
    switch(operator.toUpperCase()) {
      case 'MTN':
        return ['05', '06', '51', '52', '53', '54', '55', '56', '57', '58', '59', '67', '68', '69', '66', '60', '61'];
      case 'MOOV':
        return ['01', '02', '03', '40', '41', '42', '43', '44', '45'];
      case 'ORANGE':
        return ['07', '08', '09', '90', '91', '92', '93', '94', '95', '96', '97'];
      default:
        return [];
    }
  }

  /**
   * Détermine l'opérateur à partir du numéro de téléphone
   * @param phoneNumber - Numéro de téléphone
   * @returns Nom de l'opérateur ou null
   */
  getOperatorFromPhone(phoneNumber: string): string | null {
    const formatted = this.formatPhoneNumber(phoneNumber);
    const prefix = formatted.substring(0, 2);
    
    if (this.getOperatorPrefixes('MTN').includes(prefix)) {
      return 'MTN';
    } else if (this.getOperatorPrefixes('MOOV').includes(prefix)) {
      return 'MOOV';
    } else if (this.getOperatorPrefixes('ORANGE').includes(prefix)) {
      return 'ORANGE';
    }
    
    return null;
  }
}

export const cinetpayService = new CinetPayService(); 