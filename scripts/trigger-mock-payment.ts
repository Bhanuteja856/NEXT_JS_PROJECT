import crypto from 'crypto';

// Use the payment details
const mockPaymentId = 'pay_mock_' + Math.random().toString(36).substring(2, 10);
const mockOrderId = 'order_mock_' + Math.random().toString(36).substring(2, 10);
const customerName = 'Bobby';
const customerMobile = '9908491475';
const customerEmail = 'bhanuteja956.2005@gmail.com';

const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || 'sakleshpurfest_secret_2026';

const payload = {
  event: 'payment.captured',
  payload: {
    payment: {
      entity: {
        id: mockPaymentId,
        order_id: mockOrderId,
        amount: 10000,
        notes: {
          name: customerName,
          mobile: customerMobile,
          email: customerEmail,
        },
      },
    },
  },
};

const rawBody = JSON.stringify(payload);

// Calculate correct HMAC SHA256 signature
const signature = crypto
  .createHmac('sha256', webhookSecret)
  .update(rawBody)
  .digest('hex');

async function triggerWebhook() {
  try {
    console.log('Sending mock payment webhook to local server...');
    console.log(`Payment ID: ${mockPaymentId}`);
    console.log(`Order ID: ${mockOrderId}`);

    const res = await fetch('http://localhost:3000/api/payment/webhook', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-razorpay-signature': signature,
      },
      body: rawBody,
    });

    console.log(`Response Status: ${res.status}`);
    const data = await res.json();
    console.log('Response Body:', data);

    if (res.ok && data.success) {
      console.log('\n✅ Webhook processed successfully!');
      console.log(`👉 Visit this URL to view your ticket:`);
      console.log(`http://localhost:3000/success?payment_id=${mockPaymentId}`);
    } else {
      console.error('❌ Webhook failed:', data.error || 'Unknown error');
    }
  } catch (err) {
    console.error('❌ Error executing fetch:', err);
  }
}

triggerWebhook();
