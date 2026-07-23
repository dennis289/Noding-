/**
 * middleware/requireAuth.js — Authentication & authorization guards.
 *
 * authenticateToken: verifies the JWT and attaches its payload to req.user.
 * authorizeRoles:    role gate to place AFTER authenticateToken.
 *
 * Typical usage in a router:
 *   router.use(authenticateToken);                       // everyone must be logged in
 *   router.post('/x', authorizeRoles('admin'), handler); // ...and be an admin here
 */
import jwt from 'jsonwebtoken';

/**
 * Reads the Bearer token from the Authorization header, verifies it against
 * JWT_TOKEN, and on success stores the decoded payload (id, email, role, ...)
 * on req.user for downstream handlers. Rejects with 401 (missing) or 403 (bad).
 */
export const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    // Header format is "Bearer <token>" — grab the second half.
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            error: 'Access token not found'
        });
    }
    jwt.verify(token, process.env.JWT_TOKEN, (err, decodedPayload) => {
        if (err) {
            return res.status(403).json({
                error: 'Invalid or expired token'
            });
        }
        req.user = decodedPayload;
        next();
    });
};

/**
 * Factory that returns a middleware allowing only the given role(s) through.
 * Must run after authenticateToken, since it reads req.user.role.
 * e.g. authorizeRoles('admin') or authorizeRoles('admin', 'staff')
 */
export const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                error: 'You do not have permission to perform this action'
            });
        }
        next();
    };
};
