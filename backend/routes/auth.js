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

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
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
            if (!DEMO_EMAILS.has(email)) {
                // Verify password for non-demo users
                const isPasswordValid = await bcryptjs.compare(password, user.password);
                if (!isPasswordValid) {
                    return res.status(401).json({ error: 'Invalid credentials' });
                }
            }
        }

        // Create JWT token
        const permissions = getRolePermissions(user.role);

        if (!process.env.JWT_SECRET) {
            console.error('❌ JWT_SECRET is not defined in environment variables');
            return res.status(500).json({ error: 'Server configuration error' });
        }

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
                details: `User ${user.email} logged in`,
            });
        } catch (auditError) {
            console.warn('⚠️ Audit log creation failed:', auditError);
        }

        console.log(`🔐 User ${email} logged in successfully`);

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
        console.error('❌ Login error:', error.message, error);
        res.status(500).json({ error: 'Login failed: ' + error.message });
    }
});

// Signup route
router.post('/signup', async (req, res) => {
    try {
        const { email, password, name } = req.body;

        if (!email || !password || !name) {
            return res.status(400).json({ error: 'Email, password, and name are required' });
        }

        // Check if user already exists
        if (database.getUserByEmail(email)) {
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

        // Create token
        const permissions = getRolePermissions(user.role);

        if (!process.env.JWT_SECRET) {
            console.error('❌ JWT_SECRET is not defined');
            return res.status(500).json({ error: 'Server configuration error' });
        }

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
        console.error('❌ Signup error:', error.message, error);
        res.status(500).json({ error: 'Signup failed: ' + error.message });
    }
});

// Verify token
router.get('/verify', (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'No token provided' });
    }

    if (!process.env.JWT_SECRET) {
        console.error('❌ JWT_SECRET is not defined');
        return res.status(500).json({ error: 'Server configuration error' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid token: ' + err.message });
        }
        res.json({ valid: true, user });
    });
});

// Logout (revoke token - optional, JWT stateless)
router.post('/logout', (req, res) => {
    // In a stateless JWT system, logout is handled on the client side
    // In production, you might maintain a blacklist of revoked tokens
    res.json({ success: true, message: 'Logged out successfully' });
});

export default router;
