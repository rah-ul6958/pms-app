import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DATA_DIR = `${__dirname}/../data`;

// Ensure data directory exists
if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
}

class Database {
    constructor() {
        this.dataDir = DATA_DIR;
    }

    writeData(filename, data) {
        const filepath = `${this.dataDir}/${filename}`;
        writeFileSync(filepath, JSON.stringify(data, null, 2));
    }

    readData(filename, defaultValue = []) {
        const filepath = `${this.dataDir}/${filename}`;
        try {
            if (!existsSync(filepath)) {
                this.writeData(filename, defaultValue);
                return defaultValue;
            }
            return JSON.parse(readFileSync(filepath, 'utf8'));
        } catch (err) {
            console.error(`Error reading ${filename}:`, err);
            return defaultValue;
        }
    }

    // User operations
    getUsers() {
        return this.readData('users.json', []);
    }

    getUserById(id) {
        const users = this.getUsers();
        return users.find(u => u.id === id);
    }

    getUserByEmail(email) {
        const users = this.getUsers();
        return users.find(u => u.email === email);
    }

    createUser(user) {
        const users = this.getUsers();
        users.push(user);
        this.writeData('users.json', users);
        return user;
    }

    updateUser(id, updates) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.id === id);
        if (index !== -1) {
            users[index] = { ...users[index], ...updates };
            this.writeData('users.json', users);
            return users[index];
        }
        return null;
    }

    // Goals operations
    getGoals() {
        return this.readData('goals.json', []);
    }

    getGoalsByUserId(userId) {
        const goals = this.getGoals();
        return goals.filter(g => g.userId === userId || g.assignedTo === userId);
    }

    createGoal(goal) {
        const goals = this.getGoals();
        goals.push(goal);
        this.writeData('goals.json', goals);
        return goal;
    }

    updateGoal(id, updates) {
        const goals = this.getGoals();
        const index = goals.findIndex(g => g.id === id);
        if (index !== -1) {
            goals[index] = { ...goals[index], ...updates };
            this.writeData('goals.json', goals);
            return goals[index];
        }
        return null;
    }

    deleteGoal(id) {
        const goals = this.getGoals();
        const filteredGoals = goals.filter((goal) => goal.id !== id);
        this.writeData('goals.json', filteredGoals);
        return filteredGoals.length !== goals.length;
    }

    // Feedback operations
    getFeedback() {
        return this.readData('feedback.json', []);
    }

    getFeedbackByUserId(userId) {
        const feedback = this.getFeedback();
        return feedback.filter(f => f.employeeId === userId || f.reviewerId === userId);
    }

    createFeedback(feedback) {
        const feedbackList = this.getFeedback();
        feedbackList.push(feedback);
        this.writeData('feedback.json', feedbackList);
        return feedback;
    }

    // Email logs operations
    getEmailLogs() {
        return this.readData('emailLogs.json', []);
    }

    createEmailLog(log) {
        const logs = this.getEmailLogs();
        logs.push(log);
        this.writeData('emailLogs.json', logs);
        return log;
    }

    getEmailLogsByUserId(userId) {
        const logs = this.getEmailLogs();
        return logs.filter(log => log.recipientId === userId);
    }

    // Audit log operations
    getAuditLogs() {
        return this.readData('auditLogs.json', []);
    }

    createAuditLog(log) {
        const logs = this.getAuditLogs();
        logs.push(log);
        this.writeData('auditLogs.json', logs);
        return log;
    }
}

export default new Database();
