import crypto from 'crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature } = req.body;

  const payload  = `${razorpay_payment_id}|${razorpay_subscription_id}`;
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(payload)
    .digest('hex');

  if (expected !== razorpay_signature) {
    return res.status(400).json({ verified: false, error: 'Signature mismatch' });
  }

  res.json({ verified: true, subscriptionId: razorpay_subscription_id });
}
