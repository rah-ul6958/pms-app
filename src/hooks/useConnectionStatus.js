import { useEffect, useState, useRef } from 'react';
import websocketService from '../services/websocket';

/**
 * Hook to monitor WebSocket connection status
 */
export const useWebSocketStatus = () => {
    const [isConnected, isConncectedSet] = useState(false);
    const [connectionError, setConnectionError] = useState(null);
    const [attemptCount, setAttemptCount] = useState(0);
    const [lastConnection, setLastConnection] = useState(null);

    useEffect(() => {
        const handleConnected = () => {
            isConncectedSet(true);
            setConnectionError(null);
            setLastConnection(new Date());
            setAttemptCount(0);
            console.log('✅ WebSocket connected');
        };

        const handleDisconnected = () => {
            isConncectedSet(false);
        };

        const handleError = (error) => {
            setConnectionError(error.error || 'WebSocket error occurred');
            setAttemptCount(prev => prev + 1);
            console.error('❌ WebSocket error:', error);
        };

        websocketService.on('connected', handleConnected);
        websocketService.on('disconnected', handleDisconnected);
        websocketService.on('error', handleError);

        // Check initial connection status
        isConncectedSet(websocketService.isReady());

        return () => {
            // Cleanup listeners
            websocketService.listeners['connected'] = [];
            websocketService.listeners['disconnected'] = [];
            websocketService.listeners['error'] = [];
        };
    }, []);

    return {
        isConnected,
        connectionError,
        attemptCount,
        lastConnection,
    };
};

/**
 * Hook to detect network connectivity
 */
export const useNetworkStatus = () => {
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [offlineAt, setOfflineAt] = useState(null);
    const [wasOffline, setWasOffline] = useState(false);

    useEffect(() => {
        const handleOnline = () => {
            console.log('✅ Network online');
            setIsOnline(true);
            setWasOffline(true);
        };

        const handleOffline = () => {
            console.log('❌ Network offline');
            setIsOnline(false);
            setOfflineAt(new Date());
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    return {
        isOnline,
        isOffline: !isOnline,
        offlineAt,
        wasOfflineRecently: wasOffline,
    };
};

/**
 * Hook for exponential backoff retry logic
 */
export const useRetryWithBackoff = (fn, options = {}) => {
    const {
        maxAttempts = 5,
        initialDelay = 1000,
        maxDelay = 30000,
        multiplier = 1.5,
        onRetry = () => { },
        onSuccess = () => { },
        onFailure = () => { },
    } = options;

    const attemptsRef = useRef(0);
    const timeoutRef = useRef(null);

    const executeWithRetry = async () => {
        try {
            const result = await fn();
            attemptsRef.current = 0;
            onSuccess(result);
            return result;
        } catch (error) {
            if (attemptsRef.current < maxAttempts) {
                attemptsRef.current++;
                const delay = Math.min(
                    initialDelay * Math.pow(multiplier, attemptsRef.current - 1),
                    maxDelay
                );

                onRetry({
                    attempt: attemptsRef.current,
                    maxAttempts,
                    nextRetryIn: delay,
                    error,
                });

                timeoutRef.current = setTimeout(executeWithRetry, delay);
            } else {
                onFailure({
                    error,
                    attempts: attemptsRef.current,
                });
            }
        }
    };

    const cancel = () => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            attemptsRef.current = 0;
        }
    };

    return {
        execute: executeWithRetry,
        cancel,
        attemptCount: attemptsRef.current,
    };
};

/**
 * Hook for syncing data when connection is restored
 */
export const useSyncOnReconnect = (syncFn) => {
    const wsStatus = useWebSocketStatus();
    const networkStatus = useNetworkStatus();
    const [isSyncing, setIsSyncing] = useState(false);
    const lastSyncRef = useRef(null);

    useEffect(() => {
        if (wsStatus.isConnected && networkStatus.isOnline) {
            // Only sync if we've been offline or disconnected
            const timeSinceLastSync = lastSyncRef.current
                ? Date.now() - lastSyncRef.current
                : Infinity;

            // Debounce sync calls to avoid excessive syncing
            if (timeSinceLastSync > 5000) {
                setIsSyncing(true);
                syncFn()
                    .then(() => {
                        lastSyncRef.current = Date.now();
                        console.log('✅ Data synced on reconnect');
                    })
                    .catch(error => {
                        console.error('❌ Failed to sync on reconnect:', error);
                    })
                    .finally(() => {
                        setIsSyncing(false);
                    });
            }
        }
    }, [wsStatus.isConnected, networkStatus.isOnline, syncFn]);

    return {
        isSyncing,
        canSync: wsStatus.isConnected && networkStatus.isOnline,
    };
};

export default {
    useWebSocketStatus,
    useNetworkStatus,
    useRetryWithBackoff,
    useSyncOnReconnect,
};
