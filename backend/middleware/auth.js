import jwt from 'jsonwebtoken';

export const authenticateToken = (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];

        if (!authHeader) {
            return res.status(401).json({ error: 'Authorization header required' });
        }

        const token = authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({ error: 'Bearer token required' });
        }

        if (!process.env.JWT_SECRET) {
            console.error('❌ JWT_SECRET not defined');
            return res.status(500).json({ error: 'Server configuration error' });
        }

        jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
            if (err) {
                console.warn(`⚠️ Token verification failed: ${err.message}`);
                if (err.name === 'TokenExpiredError') {
                    return res.status(401).json({ error: 'Token expired' });
                }
                if (err.name === 'JsonWebTokenError') {
                    return res.status(403).json({ error: 'Invalid token' });
                }
                return res.status(403).json({ error: 'Invalid token: ' + err.message });
            }
            req.user = user;
            next();
        });
    } catch (error) {
        console.error('❌ Authentication middleware error:', error.message);
        res.status(500).json({ error: 'Authentication failed: ' + error.message });
    }
};

export const authorize = (requiredPermissions) => {
    return (req, res, next) => {
        try {
            if (!req.user) {
                return res.status(401).json({ error: 'Authentication required' });
            }

            const userPermissions = req.user.permissions || [];
            const hasPermission = requiredPermissions.some(perm =>
                userPermissions.includes(perm)
            );

            if (!hasPermission) {
                console.warn(`⚠️ User ${req.user.email} lacks permission for ${requiredPermissions.join(', ')}`);
                return res.status(403).json({
                    error: 'Insufficient permissions',
                    required: requiredPermissions,
                    userRole: req.user.role
                });
            }

            next();
        } catch (error) {
            console.error('❌ Authorization middleware error:', error.message);
            res.status(500).json({ error: 'Authorization failed: ' + error.message });
        }
    };
};

export const authorizeRole = (allowedRoles) => {
    return (req, res, next) => {
        try {
            if (!req.user) {
                return res.status(401).json({ error: 'Authentication required' });
            }

            if (!allowedRoles.includes(req.user.role)) {
                console.warn(`⚠️ User ${req.user.email} (${req.user.role}) attempted access requiring ${allowedRoles.join(', ')}`);
                return res.status(403).json({
                    error: 'Insufficient permissions for this role',
                    requiredRoles: allowedRoles,
                    userRole: req.user.role
                });
            }

            next();
        } catch (error) {
            console.error('❌ Role authorization middleware error:', error.message);
            res.status(500).json({ error: 'Authorization failed: ' + error.message });
        }
    };
};
