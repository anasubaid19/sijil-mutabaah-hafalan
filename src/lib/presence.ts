/** Admin is left out of online/active stats and notifications. */
export const ADMIN_USERNAME = "anasubaid19";
export const HEARTBEAT_INTERVAL_MS = 60_000;
/** A user counts as online if seen within this window. */
export const ONLINE_WINDOW_MS = 2 * 60_000;
/** Gap after which a returning user triggers a new "online" notification. */
export const RETURN_NOTIFY_GAP_MS = 30 * 60_000;
