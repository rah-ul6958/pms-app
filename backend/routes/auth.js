import express from 'express';
import jwt from 'jsonwebtoken';
import bcryptjs from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import database from '../services/database.js';
import { getRolePermissions } from '../utils/permissions.js';

const router = express.Router();
const DEMO_EMAILS = new Set(['emp@company.com', 'manager@company.com', 'admin@company.com']);

// Login route
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !email.trim()) {
            console.warn('⚠️ Login attempt with missing email');
            return res.status(400).json({ error: 'Email is required' });
        }
        if (!password) {
            console.warn('⚠️ Login attempt with missing password');
            return res.status(400).json({ error: 'Password is required' });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            console.warn('⚠️ Login attempt with invalid email format:', email);
            return res.status(400).json({ error: 'Invalid email format' });
        }

        // Check if user exists
        let user = database.getUserByEmail(email);

        if (!user) {
            // For demo purposes, create user on first login
            const hashedPassword = await bcryptjs.hash(password, 10);
            const role = email.includes('admin') ? 'admin' : email.includes('manager') ? 'manager' : 'employee';

            user = {
                id: uuidv4(),
                email,
                name: email.split('@')[0],
                password: hashedPassword,
                role,
                department: 'Engineering',
                manager: role === 'employee' ? 'manager@company.com' : null,
                createdAt: new Date().toISOString(),
                status: 'active',
            };

            database.createUser(user);
            console.log(`✅ New user created: ${email} (${role})`);
        } else {
            // For demo users, skip password verification
            if (!DEMO_EMAILS.has(email)) {
                // Verify password for non-demo users
                const isPasswordValid = await bcryptjs.compare(password, user.password);
                if (!isPasswordValid) {
                    console.warn(`⚠️ Invalid password attempt for user: ${email}`);
                    return res.status(401).json({ error: 'Invalid credentials' });
                }
            } else {
                console.log(`✅ Demo user ${email} logged in with any password`);
            }
        }

        // Check JWT_SECRET
        if (!process.env.JWT_SECRET) {
            console.error('❌ FATAL: JWT_SECRET is not defined in environment variables');
            return res.status(500).json({ error: 'Server configuration error - JWT_SECRET not set' });
        }

        // Get permissions
        const permissions = getRolePermissions(user.role);

        // Create JWT token
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                permissions,
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Log audit
        try {
            database.createAuditLog({
                id: uuidv4(),
                userId: user.id,
                action: 'LOGIN',
                timestamp: new Date().toISOString(),
                details: `User ${user.email} logged in successfully`,
            });
        } catch (auditError) {
            console.warn('⚠️ Audit log creation failed:', auditError.message);
            // Don't fail login if audit log fails
        }

        console.log(`🔐 User ${email} authenticated successfully - Token issued`);

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                permissions,
            },
        });
    } catch (error) {
        console.error('❌ Login error:', {
            message: error.message,
            stack: error.stack,
        });
        res.status(500).json({ error: 'Login failed: ' + error.message });
    }
});

// Signup route
router.post('/signup', async (req, res) => {
    try {
        const { email, password, name } = req.body;

        // Validate input
        if (!email || !email.trim()) {
            return res.status(400).json({ error: 'Email is required' });
        }
        if (!password) {
            return res.status(400).json({ error: 'Password is required' });
        }
        if (!name || !name.trim()) {
            return res.status(400).json({ error: 'Name is required' });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email format' });
        }

        // Validate password length
        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }

        // Check if user already exists
        if (database.getUserByEmail(email)) {
            console.warn(`⚠️ Signup attempt with existing email: ${email}`);
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcryptjs.hash(password, 10);

        // Create new user
        const user = {
            id: uuidv4(),
            email,
            name,
            password: hashedPassword,
            role: 'employee', // Default role
            department: 'Engineering',
            manager: null,
            createdAt: new Date().toISOString(),
            status: 'active',
        };

        database.createUser(user);
        console.log(`✅ New user registered: ${email}`);

        // Get permissions
        const permissions = getRolePermissions(user.role);

        // Check JWT_SECRET
        if (!process.env.JWT_SECRET) {
            console.error('❌ JWT_SECRET is not defined');
            return res.status(500).json({ error: 'Server configuration error - JWT_SECRET not set' });
        }

        // Create token
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                permissions,
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({
            success: true,
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                permissions,
            },
        });
    } catch (error) {
        console.error('❌ Signup error:', {
            message: error.message,
            stack: error.stack,
        });
        res.status(500).json({ error: 'Signup failed: ' + error.message });
    }
});

// Verify token
router.get('/verify', (req, res) => {
    try {
        const authHeader = req.headers['authorization'];

        if (!authHeader) {
            console.warn('⚠️ Verify request without Authorization header');
            return res.status(401).json({ error: 'No authorization header provided' });
        }

        const token = authHeader.split(' ')[1];

        if (!token) {
            console.warn('⚠️ Verify request with invalid Authorization header format');
            return res.status(401).json({ error: 'No token provided' });
        }

        if (!process.env.JWT_SECRET) {
            console.error('❌ JWT_SECRET is not defined');
            return res.status(500).json({ error: 'Server configuration error - JWT_SECRET not set' });
        }

        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
            if (err) {
                console.warn('⚠️ Token verification failed:', err.message);
                if (err.name === 'TokenExpiredError') {
                    return res.status(401).json({ error: 'Token expired' });
                }
                if (err.name === 'JsonWebTokenError') {
                    return res.status(403).json({ error: 'Invalid token' });
                }
                return res.status(403).json({ error: 'Invalid token: ' + err.message });
            }

            console.log(`✅ Token verified for user: ${decoded.email}`);
            res.json({
                valid: true,
                user: {
                    id: decoded.id,
                    email: decoded.email,
                    name: decoded.name,
                    role: decoded.role,
                    permissions: decoded.permissions,
                },
            });
        });
    } catch (error) {
        console.error('❌ Verify error:', {
            message: error.message,
            stack: error.stack,
        });
        res.status(500).json({ error: 'Verification failed: ' + error.message });
    }
});

// Logout (revoke token - optional, JWT stateless)
router.post('/logout', (req, res) => {
    // In a stateless JWT system, logout is handled on the client side
    // In production, you might maintain a blacklist of revoked tokens
    res.json({ success: true, message: 'Logged out successfully' });
});

export default router;
