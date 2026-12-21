import { useEffect } from "react";
import { HEARTBEAT_INTERVAL_MS } from "@/lib/presence";

/** Pings the server while the tab is visible so admin can see who is online. */
export function usePresenceHeartbeat(): void {
	useEffect(() => {
		function ping() {
			if (document.visibilityState !== "visible") return;
			fetch("/api/presence", { method: "POST", keepalive: true }).catch(
				() => {},
			);
		}
		ping();
		const id = setInterval(ping, HEARTBEAT_INTERVAL_MS);
		document.addEventListener("visibilitychange", ping);
		return () => {
			clearInterval(id);
			document.removeEventListener("visibilitychange", ping);
		};
	}, []);
}
