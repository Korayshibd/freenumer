const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Temporary storage for demo (in production, use a database)
let virtualNumbers = {};
let smsMessages = {};

// Generate a new virtual number
app.post('/api/number/generate', (req, res) => {
    const countryCodes = ['+1', '+44', '+61', '+49', '+33'];
    const randomCode = countryCodes[Math.floor(Math.random() * countryCodes.length)];
    
    // Generate random number
    const randomNumber = Math.floor(1000000000 + Math.random() * 9000000000);
    const formattedNumber = `${randomCode} (${randomNumber.toString().substring(0, 3)}) ${randomNumber.toString().substring(3, 6)}-${randomNumber.toString().substring(6)}`;
    
    const numberId = Date.now().toString();
    
    virtualNumbers[numberId] = {
        number: formattedNumber,
        created: new Date(),
        expires: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
    };
    
    smsMessages[numberId] = [];
    
    res.json({
        success: true,
        numberId: numberId,
        number: formattedNumber,
        expires: virtualNumbers[numberId].expires
    });
});

// Get SMS for a specific number
app.get('/api/sms/:numberId', (req, res) => {
    const numberId = req.params.numberId;
    
    if (!smsMessages[numberId]) {
        return res.json({
            success: false,
            message: 'Number not found'
        });
    }
    
    res.json({
        success: true,
        messages: smsMessages[numberId]
    });
});

// Webhook endpoint for receiving SMS (to be called by SMS API)
app.post('/api/sms/webhook', (req, res) => {
    const { number, text, sender } = req.body;
    
    // Find which numberId this belongs to
    let targetNumberId = null;
    for (const [numberId, data] of Object.entries(virtualNumbers)) {
        if (data.number.replace(/\s+/g, '') === number.replace(/\s+/g, '')) {
            targetNumberId = numberId;
            break;
        }
    }
    
    if (targetNumberId && smsMessages[targetNumberId]) {
        smsMessages[targetNumberId].push({
            sender: sender || 'Unknown',
            text: text,
            received: new Date()
        });
        
        // Keep only last 50 messages per number
        if (smsMessages[targetNumberId].length > 50) {
            smsMessages[targetNumberId] = smsMessages[targetNumberId].slice(-50);
        }
    }
    
    res.json({ success: true });
});

// Get available services
app.get('/api/services', (req, res) => {
    const services = [
        { id: 'facebook', name: 'Facebook', icon: 'f' },
        { id: 'google', name: 'Google', icon: 'G' },
        { id: 'whatsapp', name: 'WhatsApp', icon: 'W' },
        { id: 'telegram', name: 'Telegram', icon: 'T' },
        { id: 'twitter', name: 'Twitter', icon: 't' },
        { id: 'microsoft', name: 'Microsoft', icon: 'M' },
        { id: 'instagram', name: 'Instagram', icon: 'I' },
        { id: 'amazon', name: 'Amazon', icon: 'A' }
    ];
    
    res.json({ success: true, services });
});

// Clean up expired numbers (cron job should call this periodically)
app.get('/api/cleanup', (req, res) => {
    const now = new Date();
    let cleaned = 0;
    
    for (const [numberId, data] of Object.entries(virtualNumbers)) {
        if (data.expires < now) {
            delete virtualNumbers[numberId];
            delete smsMessages[numberId];
            cleaned++;
        }
    }
    
    res.json({ success: true, cleaned });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});