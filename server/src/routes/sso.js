const express = require('express');
const { Issuer, generators } = require('openid-client');
const User = require('../models/User');
const { signToken } = require('../middleware/auth');

const router = express.Router();

const stateStore = new Map();
let clientPromise = null;

const getOidcClient = async () => {
  const issuerUrl = process.env.OIDC_ISSUER_URL;
  const clientId = process.env.OIDC_CLIENT_ID;
  const clientSecret = process.env.OIDC_CLIENT_SECRET;
  const redirectUri = process.env.OIDC_REDIRECT_URI;

  if (!issuerUrl || !clientId || !clientSecret || !redirectUri) {
    const error = new Error('SSO is not configured.');
    error.code = 'SSO_NOT_CONFIGURED';
    throw error;
  }

  if (!clientPromise) {
    clientPromise = Issuer.discover(issuerUrl).then(
      (issuer) =>
        new issuer.Client({
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uris: [redirectUri],
          response_types: ['code']
        })
    );
  }

  return clientPromise;
};

const recordState = (state, payload) => {
  stateStore.set(state, { ...payload, expiresAt: Date.now() + 10 * 60 * 1000 });
};

const consumeState = (state) => {
  const record = stateStore.get(state);
  stateStore.delete(state);
  if (!record) return null;
  if (record.expiresAt < Date.now()) return null;
  return record;
};

router.get('/sso/login', async (_req, res) => {
  try {
    const client = await getOidcClient();
    const state = generators.state();
    const nonce = generators.nonce();
    const codeVerifier = generators.codeVerifier();
    const codeChallenge = generators.codeChallenge(codeVerifier);

    recordState(state, { nonce, codeVerifier });

    const redirectUri = process.env.OIDC_REDIRECT_URI;
    const authUrl = client.authorizationUrl({
      scope: 'openid email profile',
      state,
      nonce,
      redirect_uri: redirectUri,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256'
    });

    return res.redirect(authUrl);
  } catch (error) {
    if (error.code === 'SSO_NOT_CONFIGURED') {
      return res.status(501).json({ message: 'SSO is not configured on the server.' });
    }
    return res.status(500).json({ message: 'Unable to initiate SSO login.' });
  }
});

router.get('/sso/callback', async (req, res) => {
  try {
    const client = await getOidcClient();
    const params = client.callbackParams(req);
    const state = params.state;
    const stored = consumeState(state);
    if (!stored) {
      return res.status(400).json({ message: 'Invalid or expired SSO session.' });
    }

    const redirectUri = process.env.OIDC_REDIRECT_URI;
    const tokenSet = await client.callback(redirectUri, params, {
      state,
      nonce: stored.nonce,
      code_verifier: stored.codeVerifier
    });

    const userinfo = await client.userinfo(tokenSet.access_token);
    const email = (userinfo.email || userinfo.preferred_username || '').toLowerCase();
    const name = userinfo.name || userinfo.given_name || 'SSO User';

    if (!email) {
      return res.status(400).json({ message: 'SSO login did not return an email.' });
    }

    const adminDomains = (process.env.OIDC_ADMIN_DOMAINS || '')
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    const emailDomain = email.split('@')[1] || '';
    const role = adminDomains.includes(emailDomain) ? 'admin' : 'viewer';

    const user = await User.findOneAndUpdate(
      { email },
      {
        name,
        email,
        provider: 'sso',
        ssoSub: userinfo.sub,
        role,
        status: 'active',
        lastLogin: new Date()
      },
      { upsert: true, new: true }
    );

    const token = signToken({ id: user._id, role: user.role, email: user.email, name: user.name });
    const clientRedirect = process.env.CLIENT_SSO_REDIRECT || 'http://localhost:4200/sso/callback';
    return res.redirect(`${clientRedirect}?token=${encodeURIComponent(token)}`);
  } catch (error) {
    if (error.code === 'SSO_NOT_CONFIGURED') {
      return res.status(501).json({ message: 'SSO is not configured on the server.' });
    }
    return res.status(500).json({ message: 'Unable to complete SSO login.' });
  }
});

module.exports = router;
