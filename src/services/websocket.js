/**
 * WebSocket Service for Real-time PMS Updates
 * Handles connection, reconnection, and event broadcasting
 */

class WebSocketService {
    constructor() {
        this.ws = null;
        this.url = import.meta.env.VITE_WS_URL || 'ws://localhost:5002';
        this.listeners = {};
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 10;
        this.reconnectDelay = 1000;
        this.messageQueue = [];
        this.isConnected = false;
        this.userId = null;
    }

    /**
     * Initialize WebSocket connection
     */
    connect(userId, token) {
        return new Promise((resolve, reject) => {
            if (this.isReady() && this.userId === userId) {
                resolve(this.ws);
                return;
            }

            if (this.isConnecting) {
                resolve(this.ws);
                return;
            }

            this.isConnecting = true;
            this.userId = userId;

            try {
                // Create WebSocket connection with auth token as query param
                this.ws = new WebSocket(`${this.url}?token=${token}&userId=${userId}`);

                this.ws.onopen = () => {
                    console.log('✅ WebSocket connected');
                    this.isConnected = true;
                    this.isConnecting = false;
                    this.reconnectAttempts = 0;
                    this.reconnectDelay = 1000;

                    // Process queued messages
                    this.processMessageQueue();

                    // Emit connected event
                    this.emit('connected', { userId });
                    resolve(this.ws);
                };

                this.ws.onmessage = (event) => {
                    try {
                        const message = JSON.parse(event.data);
                        this.handleMessage(message);
                    } catch (error) {
                        console.error('Error parsing WebSocket message:', error);
                    }
                };

                this.ws.onerror = (error) => {
                    console.error('WebSocket error:', error);
                    this.isConnecting = false;
                    this.emit('error', { error: error.message });
                    reject(error);
                };

                this.ws.onclose = () => {
                    console.log('❌ WebSocket disconnected');
                    this.isConnected = false;
                    this.isConnecting = false;
                    this.emit('disconnected', {});

                    // Attempt to reconnect
                    this.attemptReconnect(userId, token);
                };
            } catch (error) {
                console.error('Failed to create WebSocket:', error);
                this.isConnecting = false;
                reject(error);
            }
        });
    }

    /**
     * Attempt to reconnect with exponential backoff
     */
    attemptReconnect(userId, token) {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.error('Max reconnection attempts reached');
            this.emit('reconnect-failed', {});
            return;
        }

        this.reconnectAttempts++;
        const delay = this.reconnectDelay * Math.pow(1.5, this.reconnectAttempts - 1);

        console.log(`⏱️ Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

        setTimeout(() => {
            this.connect(userId, token);
        }, delay);
    }

    /**
     * Send message through WebSocket
     */
    send(type, data = {}) {
        const message = {
            type,
            data,
            timestamp: new Date().toISOString(),
            userId: this.userId,
        };

        if (this.isConnected && this.ws?.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(message));
        } else {
            console.warn('WebSocket not connected, queueing message:', type);
            this.messageQueue.push(message);
        }
    }

    /**
     * Process queued messages when connection is restored
     */
    processMessageQueue() {
        while (this.messageQueue.length > 0 && this.isConnected) {
            const message = this.messageQueue.shift();
            this.ws.send(JSON.stringify(message));
        }
    }

    /**
     * Handle incoming WebSocket messages
     */
    handleMessage(message) {
        const { type, data, from } = message;

        // Emit event to all listeners
        if (this.listeners[type]) {
            this.listeners[type].forEach((callback) => {
                try {
                    callback(data, from);
                } catch (error) {
                    console.error(`Error in listener for ${type}:`, error);
                }
            });
        }
    }

    /**
     * Register event listener
     */
    on(type, callback) {
        if (!this.listeners[type]) {
            this.listeners[type] = [];
        }
        this.listeners[type].push(callback);

        // Return unsubscribe function
        return () => {
            this.listeners[type] = this.listeners[type].filter(cb => cb !== callback);
        };
    }

    /**
     * Register one-time event listener
     */
    once(type, callback) {
        const unsubscribe = this.on(type, (data, from) => {
            unsubscribe();
            callback(data, from);
        });
        return unsubscribe;
    }

    /**
     * Emit event (for internal use)
     */
    emit(type, data = {}, from = 'system') {
        // Directly trigger listeners without calling handleMessage to avoid recursion
        if (this.listeners[type]) {
            this.listeners[type].forEach((callback) => {
                try {
                    callback(data, from);
                } catch (error) {
                    console.error(`Error in listener for ${type}:`, error);
                }
            });
        }
    }

    /**
     * Disconnect WebSocket
     */
    disconnect() {
        if (this.ws) {
            this.isConnected = false;
            this.ws.close();
            this.ws = null;
        }
        this.userId = null;
        this.isConnecting = false;
        this.reconnectAttempts = 0;
    }

    /**
     * Check if connected
     */
    isReady() {
        return this.isConnected && this.ws?.readyState === WebSocket.OPEN;
    }

    /**
     * Broadcast goal update to all team members
     */
    broadcastGoalUpdate(goal) {
        this.send('goal:updated', { goal });
    }

    /**
     * Broadcast feedback update
     */
    broadcastFeedbackUpdate(feedback) {
        this.send('feedback:updated', { feedback });
    }

    /**
     * Broadcast approval status change
     */
    broadcastApprovalStatusChange(approval) {
        this.send('approval:status-changed', { approval });
    }

    /**
     * Notify user
     */
    notifyUser(userId, notification) {
        this.send('notification:send', { userId, notification });
    }

    /**
     * Sync data on request
     */
    syncData(dataType) {
        this.send('data:sync-request', { dataType });
    }
}

// Export singleton instance
export const websocketService = new WebSocketService();
export default websocketService;
