// twilio-integration.js
const twilio = require('twilio');

class TwilioSMSReceiver {
    constructor(accountSid, authToken) {
        this.client = twilio(accountSid, authToken);
    }
    
    // Purchase a virtual phone number
    async purchaseVirtualNumber(countryCode = 'US') {
        try {
            const availableNumbers = await this.client
                .availablePhoneNumbers(countryCode)
                .local
                .list({ limit: 5 });
            
            if (availableNumbers.length > 0) {
                const purchasedNumber = await this.client
                    .incomingPhoneNumbers
                    .create({
                        phoneNumber: availableNumbers[0].phoneNumber,
                        smsUrl: 'https://yourdomain.com/api/sms/webhook'
                    });
                
                return purchasedNumber.phoneNumber;
            }
        } catch (error) {
            console.error('Error purchasing number:', error);
            throw error;
        }
    }
    
    // Configure webhook for SMS
    async configureWebhook(phoneNumberSid, webhookUrl) {
        try {
            await this.client
                .incomingPhoneNumbers(phoneNumberSid)
                .update({
                    smsMethod: 'POST',
                    smsUrl: webhookUrl
                });
            
            return true;
        } catch (error) {
            console.error('Error configuring webhook:', error);
            throw error;
        }
    }
}