import { useEffect, useMemo, useState } from 'react';
import { useWebSocketStatus, useNetworkStatus } from '../hooks/useConnectionStatus.fixed.js';

/**
 * Component to show connection status alerts
 */
export const ConnectionStatusAlert = () => {
    const { isConnected, connectionError, attemptCount } = useWebSocketStatus();
    const { isOnline } = useNetworkStatus();
    const [dismissed, setDismissed] = useState(false);

    const status = useMemo(() => {
        if (!isOnline) {
            return {
                tone: 'bg-red-500',
                message: 'No internet connection',
                show: true,
            };
        }

        // Only show connection message after 2+ attempts (minor reconnections are normal)
        if (!isConnected && attemptCount >= 2) {
            return {
                tone: 'bg-yellow-500',
                message: `Reconnecting to server... (Attempt ${attemptCount})`,
                show: true,
            };
        }

        if (connectionError && attemptCount >= 2) {
            return {
                tone: 'bg-yellow-500',
                message: connectionError,
                show: true,
            };
        }

        return null;
    }, [attemptCount, connectionError, isConnected, isOnline]);

    useEffect(() => {
        if (status) {
            setDismissed(false);
        }
    }, [status]);

    // Don't show anything if connection is good
    if (!status || dismissed || isConnected) return null;

    return (
        <div className={`fixed bottom-4 right-4 ${status.tone} text-white p-4 rounded-lg shadow-lg flex items-center gap-3 z-50`}>
            <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
            <span>{status.message}</span>
            <button type="button" onClick={() => setDismissed(true)} className="text-sm font-semibold">
                Close
            </button>
        </div>
    );
};

/**
 * Component to show real-time notifications
 */
export const RealtimeNotifications = ({ notifications = [] }) => {
    const [visibleNotifications, setVisibleNotifications] = useState([]);

    useEffect(() => {
        if (notifications.length === 0) return undefined;

        const latestNotification = notifications[notifications.length - 1];
        setVisibleNotifications((currentNotifications) => {
            if (currentNotifications.some((notification) => notification.id === latestNotification.id)) {
                return currentNotifications;
            }
            return [latestNotification, ...currentNotifications].slice(0, 3);
        });

        const timer = setTimeout(() => {
            setVisibleNotifications((currentNotifications) =>
                currentNotifications.filter((notification) => notification.id !== latestNotification.id)
            );
        }, 5000);

        return () => clearTimeout(timer);
    }, [notifications]);

    return (
        <div className="fixed top-4 right-4 space-y-2 z-50">
            {visibleNotifications.map((notification, idx) => (
                <div
                    key={idx}
                    className={`p-4 rounded-lg shadow-lg text-white max-w-sm animate-slide-in ${notification.type === 'success'
                            ? 'bg-green-500'
                            : notification.type === 'error'
                                ? 'bg-red-500'
                                : notification.type === 'warning'
                                    ? 'bg-yellow-500'
                                    : 'bg-blue-500'
                        }`}
                >
                    <p className="font-medium">{notification.title}</p>
                    <p className="text-sm mt-1">{notification.message}</p>
                </div>
            ))}
        </div>
    );
};

/**
 * Component to show sync status
 */
export const SyncStatusIndicator = ({ syncStatus, lastSync }) => {
    if (syncStatus === 'idle') return null;

    return (
        <div className="text-xs text-gray-500 flex items-center gap-1">
            {syncStatus === 'syncing' && (
                <>
                    <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                    Syncing...
                </>
            )}
            {syncStatus === 'synced' && (
                <>
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    Last sync: {new Date(lastSync).toLocaleTimeString()}
                </>
            )}
            {syncStatus === 'error' && (
                <>
                    <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                    Sync error
                </>
            )}
        </div>
    );
};

export default {
    ConnectionStatusAlert,
    RealtimeNotifications,
    SyncStatusIndicator,
};
