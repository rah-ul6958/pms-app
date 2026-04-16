import { useEffect, useState, useRef } from 'react';
import websocketService from '../services/websocket';

export const useWebSocketStatus = () => {
    const [isConnected, setIsConnected] = useState(() => websocketService.isReady());
    const [connectionError, setConnectionError] = useState(null);
    const [attemptCount, setAttemptCount] = useState(0);
    const [lastConnection, setLastConnection] = useState(null);

    useEffect(() => {
        const unsubscribeConnected = websocketService.on('connected', () => {
            setIsConnected(true);
            setConnectionError(null);
            setLastConnection(new Date());
            setAttemptCount(0);
        });

        const unsubscribeDisconnected = websocketService.on('disconnected', () => {
            setIsConnected(false);
        });

        const unsubscribeError = websocketService.on('error', (error) => {
            setConnectionError(error.error || 'WebSocket error occurred');
            setAttemptCount((currentCount) => currentCount + 1);
        });

        return () => {
            unsubscribeConnected();
            unsubscribeDisconnected();
            unsubscribeError();
        };
    }, []);

    return {
        isConnected,
        connectionError,
        attemptCount,
        lastConnection,
    };
};

export const useNetworkStatus = () => {
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [offlineAt, setOfflineAt] = useState(null);
    const [wasOffline, setWasOffline] = useState(false);

    useEffect(() => {
        const handleOnline = () => {
            setIsOnline(true);
            setWasOffline(true);
        };

        const handleOffline = () => {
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

export const useRetryWithBackoff = (fn, options = {}) => {
    const {
        maxAttempts = 5,
        initialDelay = 1000,
        maxDelay = 30000,
        multiplier = 1.5,
        onRetry = () => {},
        onSuccess = () => {},
        onFailure = () => {},
    } = options;

    const attemptsRef = useRef(0);
    const timeoutRef = useRef(null);
    const [attemptCount, setAttemptCount] = useState(0);

    const executeWithRetry = async () => {
        try {
            const result = await fn();
            attemptsRef.current = 0;
            setAttemptCount(0);
            onSuccess(result);
            return result;
        } catch (error) {
            if (attemptsRef.current < maxAttempts) {
                attemptsRef.current += 1;
                setAttemptCount(attemptsRef.current);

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

                timeoutRef.current = setTimeout(() => {
                    executeWithRetry();
                }, delay);
                return null;
            }

            onFailure({
                error,
                attempts: attemptsRef.current,
            });
            throw error;
        }
    };

    const cancel = () => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        attemptsRef.current = 0;
        setAttemptCount(0);
    };

    return {
        execute: executeWithRetry,
        cancel,
        attemptCount,
    };
};

export const useSyncOnReconnect = (syncFn) => {
    const wsStatus = useWebSocketStatus();
    const networkStatus = useNetworkStatus();
    const [isSyncing, setIsSyncing] = useState(false);
    const lastSyncRef = useRef(null);

    useEffect(() => {
        if (!wsStatus.isConnected || !networkStatus.isOnline) return;

        const timeSinceLastSync = lastSyncRef.current
            ? Date.now() - lastSyncRef.current
            : Infinity;

        if (timeSinceLastSync <= 5000) return;

        let isMounted = true;
        setIsSyncing(true);

        syncFn()
            .then(() => {
                if (isMounted) {
                    lastSyncRef.current = Date.now();
                }
            })
            .catch((error) => {
                console.error('Failed to sync on reconnect:', error);
            })
            .finally(() => {
                if (isMounted) {
                    setIsSyncing(false);
                }
            });

        return () => {
            isMounted = false;
        };
    }, [networkStatus.isOnline, syncFn, wsStatus.isConnected]);

    return {
        isSyncing,
        canSync: wsStatus.isConnected && networkStatus.isOnline,
    };
};
