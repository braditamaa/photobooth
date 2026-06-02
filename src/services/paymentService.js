/**
 * Payment service - stub for future payment gateway integration
 * 
 * Currently handles manual payment confirmation only.
 * Structured for future Midtrans/QRIS integration.
 * 
 * Integration guide:
 * 1. Install Midtrans SDK: npm install midtrans-client
 * 2. Configure API keys in settings
 * 3. Implement createPayment() to generate payment token
 * 4. Implement checkPaymentStatus() to poll/webhook
 * 5. unlockSession() stays the same - called after confirmed payment
 */

export const paymentService = {
  /**
   * [FUTURE] Create a payment request
   * Will integrate with Midtrans/QRIS payment gateway
   * 
   * @param {object} params - Payment parameters
   * @param {string} params.packageName - Selected package name
   * @param {number} params.amount - Payment amount
   * @param {string} params.orderId - Unique order ID
   * @returns {object} Payment token/URL for the payment gateway
   */
  async createPayment({ packageName, amount, orderId }) {
    console.log('[Payment] createPayment called (stub)', { packageName, amount, orderId });
    
    // TODO: Integrate with Midtrans
    // const snap = new midtransClient.Snap({
    //   isProduction: false,
    //   serverKey: 'YOUR_SERVER_KEY',
    //   clientKey: 'YOUR_CLIENT_KEY',
    // });
    // 
    // const parameter = {
    //   transaction_details: {
    //     order_id: orderId,
    //     gross_amount: amount,
    //   },
    //   item_details: [{
    //     id: packageName,
    //     price: amount,
    //     quantity: 1,
    //     name: `Photobooth - ${packageName}`,
    //   }],
    // };
    // 
    // const token = await snap.createTransaction(parameter);
    // return token;

    return {
      success: true,
      paymentId: `manual_${Date.now()}`,
      status: 'pending',
    };
  },

  /**
   * [FUTURE] Check payment status
   * Will poll Midtrans API or handle webhook notification
   * 
   * @param {string} paymentId - Payment ID to check
   * @returns {object} Payment status
   */
  async checkPaymentStatus(paymentId) {
    console.log('[Payment] checkPaymentStatus called (stub)', paymentId);
    
    // TODO: Check with Midtrans API
    // const apiClient = new midtransClient.CoreApi({
    //   isProduction: false,
    //   serverKey: 'YOUR_SERVER_KEY',
    //   clientKey: 'YOUR_CLIENT_KEY',
    // });
    // const status = await apiClient.transaction.status(paymentId);
    // return status;

    return {
      paymentId,
      status: 'paid', // pending, paid, expired, cancelled
      paidAt: new Date().toISOString(),
    };
  },

  /**
   * Unlock session after payment confirmed
   * Called either manually (operator button) or automatically (payment gateway callback)
   * 
   * @param {string} sessionId - Session to unlock
   * @returns {boolean} Success
   */
  async unlockSession(sessionId) {
    console.log('[Payment] Session unlocked:', sessionId);
    return true;
  },

  /**
   * Generate a unique order ID
   * @returns {string} Order ID
   */
  generateOrderId() {
    const now = new Date();
    const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `PB-${dateStr}-${random}`;
  },
};

export default paymentService;
