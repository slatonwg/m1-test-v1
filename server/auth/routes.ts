import { Router } from 'express';
import { ssoManager, scimManager } from './sso';
import { authRateLimit, strictRateLimit, tenantIsolation } from '../middleware/security';
import { logger, securityLogger } from '../observability/logger';
import { TracingUtils } from '../observability/tracing';

const router = Router();

// SSO Routes
// Generate SSO authorization URL
router.post('/sso/authorize', authRateLimit, async (req, res) => {
  try {
    const { tenantId, redirectURI } = req.body;
    
    if (!tenantId || !redirectURI) {
      return res.status(400).json({ error: 'tenantId and redirectURI are required' });
    }

    const authURL = ssoManager.generateAuthURL(tenantId, redirectURI);
    
    securityLogger.info('SSO authorization URL generated', {
      tenantId,
      redirectURI,
      ip: req.ip
    });

    res.json({ authorizationURL: authURL });
  } catch (error) {
    logger.error('SSO authorization failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
      ip: req.ip
    });
    res.status(500).json({ error: 'Failed to generate authorization URL' });
  }
});

// Handle SSO callback
router.post('/sso/callback', authRateLimit, async (req, res) => {
  try {
    const { code, state } = req.body;
    
    if (!code || !state) {
      return res.status(400).json({ error: 'code and state are required' });
    }

    const result = await TracingUtils.traceBusinessOperation(
      'sso_callback',
      () => ssoManager.handleSSOCallback(code, state),
      { code: code.substring(0, 10) + '...' }
    );

    securityLogger.info('SSO login successful', {
      userId: result.user.id,
      email: result.user.email,
      tenantId: result.user.tenantId,
      ip: req.ip
    });

    res.json({
      user: result.user,
      token: result.token,
      expiresIn: 86400 // 24 hours
    });
  } catch (error) {
    securityLogger.warn('SSO login failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
      ip: req.ip
    });
    res.status(401).json({ error: 'SSO authentication failed' });
  }
});

// Token validation endpoint
router.post('/token/validate', authRateLimit, async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({ error: 'token is required' });
    }

    const user = ssoManager.verifyJWT(token);
    
    if (!user) {
      securityLogger.warn('Invalid token validation attempt', {
        ip: req.ip,
        token: token.substring(0, 10) + '...'
      });
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    res.json({ 
      valid: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
        permissions: user.permissions
      }
    });
  } catch (error) {
    logger.error('Token validation failed', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    res.status(500).json({ error: 'Token validation failed' });
  }
});

// SCIM 2.0 Routes
// Get all users
router.get('/scim/v2/Users', strictRateLimit, tenantIsolation, async (req, res) => {
  try {
    const tenantId = req.tenantId!;
    const startIndex = parseInt(req.query.startIndex as string) || 1;
    const count = Math.min(parseInt(req.query.count as string) || 100, 1000); // Max 1000

    const result = await TracingUtils.traceBusinessOperation(
      'scim_get_users',
      () => scimManager.getUsers(tenantId, startIndex, count),
      { tenantId, startIndex, count }
    );

    logger.info('SCIM users retrieved', {
      tenantId,
      count: result.Resources.length,
      startIndex
    });

    res.json(result);
  } catch (error) {
    logger.error('SCIM getUsers failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
      tenantId: req.tenantId
    });
    res.status(500).json({
      schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'],
      detail: 'Internal server error',
      status: '500'
    });
  }
});

// Get specific user
router.get('/scim/v2/Users/:userId', strictRateLimit, tenantIsolation, async (req, res) => {
  try {
    const { userId } = req.params;
    const tenantId = req.tenantId!;

    // This would get a single user from the database
    // Implementation similar to getUsers but for single user
    res.status(501).json({
      schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'],
      detail: 'Get user endpoint not implemented yet',
      status: '501'
    });
  } catch (error) {
    res.status(500).json({
      schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'],
      detail: 'Internal server error',
      status: '500'
    });
  }
});

// Create user
router.post('/scim/v2/Users', strictRateLimit, tenantIsolation, async (req, res) => {
  try {
    const tenantId = req.tenantId!;
    const scimUser = req.body;

    const result = await TracingUtils.traceBusinessOperation(
      'scim_create_user',
      () => scimManager.createUser(tenantId, scimUser),
      { tenantId, userName: scimUser.userName }
    );

    logger.info('SCIM user created', {
      userId: result.id,
      userName: result.userName,
      tenantId
    });

    res.status(201).json(result);
  } catch (error) {
    logger.error('SCIM createUser failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
      tenantId: req.tenantId
    });
    res.status(400).json({
      schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'],
      detail: 'User creation failed',
      status: '400'
    });
  }
});

// Update user
router.put('/scim/v2/Users/:userId', strictRateLimit, tenantIsolation, async (req, res) => {
  try {
    const { userId } = req.params;
    const tenantId = req.tenantId!;
    const scimUser = req.body;

    const result = await TracingUtils.traceBusinessOperation(
      'scim_update_user',
      () => scimManager.updateUser(tenantId, userId, scimUser),
      { tenantId, userId, userName: scimUser.userName }
    );

    logger.info('SCIM user updated', {
      userId,
      tenantId
    });

    res.json(result);
  } catch (error) {
    logger.error('SCIM updateUser failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: req.params.userId,
      tenantId: req.tenantId
    });
    res.status(400).json({
      schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'],
      detail: 'User update failed',
      status: '400'
    });
  }
});

// Delete user (deactivate)
router.delete('/scim/v2/Users/:userId', strictRateLimit, tenantIsolation, async (req, res) => {
  try {
    const { userId } = req.params;
    const tenantId = req.tenantId!;

    await TracingUtils.traceBusinessOperation(
      'scim_delete_user',
      () => scimManager.deleteUser(tenantId, userId),
      { tenantId, userId }
    );

    logger.info('SCIM user deactivated', {
      userId,
      tenantId
    });

    res.status(204).send();
  } catch (error) {
    logger.error('SCIM deleteUser failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: req.params.userId,
      tenantId: req.tenantId
    });
    res.status(400).json({
      schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'],
      detail: 'User deletion failed',
      status: '400'
    });
  }
});

// SCIM Schema endpoints
router.get('/scim/v2/Schemas', (req, res) => {
  res.json({
    schemas: ['urn:ietf:params:scim:api:messages:2.0:ListResponse'],
    totalResults: 1,
    Resources: [{
      id: 'urn:ietf:params:scim:schemas:core:2.0:User',
      name: 'User',
      description: 'User Schema',
      attributes: [
        {
          name: 'userName',
          type: 'string',
          required: true,
          description: 'Unique identifier for the User'
        },
        {
          name: 'name',
          type: 'complex',
          description: 'The components of the users real name'
        },
        {
          name: 'emails',
          type: 'complex',
          multiValued: true,
          description: 'Email addresses for the user'
        }
      ]
    }]
  });
});

// SCIM Service Provider Config
router.get('/scim/v2/ServiceProviderConfig', (req, res) => {
  res.json({
    schemas: ['urn:ietf:params:scim:schemas:core:2.0:ServiceProviderConfig'],
    patch: {
      supported: false
    },
    bulk: {
      supported: false
    },
    filter: {
      supported: true,
      maxResults: 1000
    },
    changePassword: {
      supported: false
    },
    sort: {
      supported: false
    },
    etag: {
      supported: false
    },
    authenticationSchemes: [{
      type: 'httpbearer',
      name: 'HTTP Bearer',
      description: 'Authentication using the HTTP Bearer Token scheme'
    }]
  });
});

export default router;