import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { db } from './src/lib/db.ts';
import cors from 'cors';
import { z } from 'zod';
import dotenv from 'dotenv';
import { createServer as createViteServer } from "vite";
import path from "path";
import Stripe from 'stripe';

dotenv.config();

import dns from 'dns';

dns.lookup('google.com', (err, address, family) => {
  if (err) {
    console.error('DNS lookup failed:', err);
  } else {
    console.log('DNS lookup successful: address: %j family: IPv%s', address, family);
  }
});

let stripeClient: Stripe | null = null;
function getStripe(): Stripe {
  if (!stripeClient) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error('STRIPE_SECRET_KEY environment variable is missing.');
    stripeClient = new Stripe(key);
  }
  return stripeClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Middleware: Tenant Resolution & Token Verification
  const tenantScope = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized: Missing or invalid authorization header' });
      }

      const idToken = authHeader.split('Bearer ')[1];
      const decodedToken = await getAuth().verifyIdToken(idToken);
      const firebaseUid = decodedToken.uid;
      
      // Optionally retrieve a fallback uid if testing, though strict verification is safer
      // const firebaseUid = req.headers['x-user-uid'] || decodedToken.uid;

      // Resolve tenant_id from users table
      const { rows } = await db.query('SELECT tenant_id FROM users WHERE firebase_uid = $1', [firebaseUid], 'SYSTEM');
      
      if (rows.length === 0) return res.status(403).json({ error: 'Tenant not found' });
      
      (req as any).tenantId = rows[0].tenant_id;
      (req as any).user = decodedToken;
      next();
    } catch (error) {
      console.error('Auth verification failed:', error);
      return res.status(401).json({ error: 'Unauthorized: Token verification failed' });
    }
  };

  // Stripe Checkout Session Endpoint
  app.post('/api/create-checkout-session', tenantScope, async (req, res) => {
    try {
      const stripe = getStripe();
      const { priceId, isSubscription } = req.body;

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price: priceId || 'price_1PlaceholderIdGoesHere', // Use dynamic priceId
            quantity: 1,
          },
        ],
        mode: isSubscription ? 'subscription' : 'payment',
        success_url: `${process.env.APP_URL || 'http://localhost:3000'}/subscription?success=true&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.APP_URL || 'http://localhost:3000'}/subscription?canceled=true`,
        client_reference_id: (req as any).tenantId,
      });

      res.json({ id: session.id, url: session.url });
    } catch (error: any) {
      console.error('Stripe error:', error);
      res.status(500).json({ error: error.message || 'Error occurred creating checkout session' });
    }
  });

  // Example Protected Route
  app.get('/api/participants', tenantScope, async (req, res) => {
    const tenantId = (req as any).tenantId;
    const { rows } = await db.query('SELECT * FROM participants WHERE tenant_id = $1', [tenantId], 'SYSTEM');
    res.json(rows);
  });

  app.post('/api/participants', tenantScope, async (req, res) => {
    const tenantId = (req as any).tenantId;
    const schema = z.object({ name: z.string(), ndis_number: z.string() });
    const result = schema.safeParse(req.body);
    
    if (!result.success) return res.status(400).json(result.error);

    // Auto-stamp tenant_id
    await db.insert('participants', result.data, tenantId);
    
    res.json({ message: 'Participant created' });
  });

  // Reports Route
  app.get('/api/reports', tenantScope, async (req, res) => {
    const tenantId = (req as any).tenantId;
    // Mock data for production structure
    const reportData = [
      { category: 'Core Supports', hours: 120 },
      { category: 'Capacity Building', hours: 85 },
      { category: 'Capital', hours: 30 },
    ];
    res.json(reportData);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
