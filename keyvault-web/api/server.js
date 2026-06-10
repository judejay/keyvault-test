const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { DefaultAzureCredential } = require('@azure/identity');
const { SecretClient } = require('@azure/keyvault-secrets');

dotenv.config();

const app = express();
const port = Number(process.env.API_PORT || 3001);

const credential = new DefaultAzureCredential({
  // Backend APIs should avoid prompting interactive browser auth.
  excludeInteractiveBrowserCredential: true
});

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

function getErrorDetails(error) {
  if (error && typeof error === 'object' && 'message' in error) {
    return String(error.message);
  }

  return 'Unknown error';
}

function buildAuthHelp(details) {
  if (!details.includes('ChainedTokenCredential authentication failed')) {
    return null;
  }

  return [
    'Authentication to Azure failed for all credential sources in DefaultAzureCredential.',
    'Local dev quick fix:',
    '1) Run: az login',
    '2) If needed, set subscription: az account set --subscription <subscription-id-or-name>',
    '3) Verify account: az account show',
    '4) Ensure your identity can set secrets in Key Vault (RBAC role: Key Vault Secrets Officer, or equivalent access policy).',
    'Alternative (service principal): set AZURE_TENANT_ID, AZURE_CLIENT_ID, and AZURE_CLIENT_SECRET in your environment.'
  ].join(' ');
}

app.get('/api/auth/diagnose', async (_req, res) => {
  try {
    const token = await credential.getToken('https://vault.azure.net/.default');

    return res.status(200).json({
      ok: true,
      message: 'Azure authentication is working for Key Vault scope.',
      expiresOnTimestamp: token?.expiresOnTimestamp ?? null,
      credentialHints: {
        hasTenantId: Boolean(process.env.AZURE_TENANT_ID),
        hasClientId: Boolean(process.env.AZURE_CLIENT_ID),
        hasClientSecret: Boolean(process.env.AZURE_CLIENT_SECRET)
      }
    });
  } catch (error) {
    const details = getErrorDetails(error);
    const authHelp = buildAuthHelp(details);

    console.error('Azure auth diagnostic failed:', details);
    return res.status(500).json({
      ok: false,
      message: authHelp ?? `Authentication check failed: ${details}`,
      rawError: details
    });
  }
});

app.post('/api/secrets/update', async (req, res) => {
  const { vaultName, secretName, secretValue } = req.body || {};

  if (!vaultName || !secretName || !secretValue) {
    return res.status(400).json({
      message: 'vaultName, secretName, and secretValue are required.'
    });
  }

  const vaultUrl = `https://${vaultName}.vault.azure.net`;

  try {
    const client = new SecretClient(vaultUrl, credential);

    await client.setSecret(secretName, secretValue);

    return res.status(200).json({
      message: `Secret ${secretName} updated in ${vaultName}.`
    });
  } catch (error) {
    const details = getErrorDetails(error);
    const authHelp = buildAuthHelp(details);

    console.error('Failed to update Key Vault secret:', details);
    return res.status(500).json({
      message: authHelp
        ? `Failed to update secret: ${authHelp}`
        : `Failed to update secret: ${details}`
    });
  }
});

app.listen(port, () => {
  console.log(`Key Vault API listening on http://localhost:${port}`);
});
