const axios = require('axios');

class NotificationClient {
  constructor(serviceDiscovery, config) {
    this._serviceDiscovery = serviceDiscovery;
    this._config = config;
    this._baseURL = null;
  }

  async _getServiceBaseURL() {
    if (!this._baseURL) {
      const service = await this._serviceDiscovery.getService('notification-service');
      if (!service) {
        throw new Error('Notification service not available');
      }
      this._baseURL = `http://${service.host}:${service.port}`;
    }
    return this._baseURL;
  }

  async sendWelcomeEmail(userData) {
    try {
      const baseURL = await this._getServiceBaseURL();
      
      const response = await axios.post(`${baseURL}/api/notifications/welcome-email`, {
        userId: userData.userId,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        type: 'welcome'
      }, {
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json',
          'Service-Auth': this._config.serviceAuthToken
        }
      });

      return response.data;
    } catch (error) {
      console.error('Failed to send welcome email:', error.message);
      throw new Error(`Notification service error: ${error.message}`);
    }
  }

  async sendEmailVerification(userData, verificationToken) {
    try {
      const baseURL = await this._getServiceBaseURL();
      
      const response = await axios.post(`${baseURL}/api/notifications/email-verification`, {
        userId: userData.userId,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        verificationToken: verificationToken,
        type: 'email_verification'
      }, {
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json',
          'Service-Auth': this._config.serviceAuthToken
        }
      });

      return response.data;
    } catch (error) {
      console.error('Failed to send email verification:', error.message);
      throw new Error(`Notification service error: ${error.message}`);
    }
  }

  async sendPasswordReset(userData, resetToken) {
    try {
      const baseURL = await this._getServiceBaseURL();
      
      const response = await axios.post(`${baseURL}/api/notifications/password-reset`, {
        userId: userData.userId,
        email: userData.email,
        firstName: userData.firstName,
        resetToken: resetToken,
        type: 'password_reset'
      }, {
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json',
          'Service-Auth': this._config.serviceAuthToken
        }
      });

      return response.data;
    } catch (error) {
      console.error('Failed to send password reset email:', error.message);
      throw new Error(`Notification service error: ${error.message}`);
    }
  }

  async sendProfileUpdateNotification(userData, updateType) {
    try {
      const baseURL = await this._getServiceBaseURL();
      
      const response = await axios.post(`${baseURL}/api/notifications/profile-update`, {
        userId: userData.userId,
        email: userData.email,
        firstName: userData.firstName,
        updateType: updateType,
        timestamp: new Date().toISOString(),
        type: 'profile_update'
      }, {
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json',
          'Service-Auth': this._config.serviceAuthToken
        }
      });

      return response.data;
    } catch (error) {
      console.error('Failed to send profile update notification:', error.message);
      // Don't throw error for non-critical notifications
      return { success: false, error: error.message };
    }
  }

  async healthCheck() {
    try {
      const baseURL = await this._getServiceBaseURL();
      const response = await axios.get(`${baseURL}/health`, { timeout: 5000 });
      return response.data;
    } catch (error) {
      return { status: 'unreachable', error: error.message };
    }
  }
}

module.exports = NotificationClient;