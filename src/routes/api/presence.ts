import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { userProfile } from "@/lib/db/schema";
import { RETURN_NOTIFY_GAP_MS } from "@/lib/presence";
import { sendTelegram } from "@/lib/telegram";

const ADMIN_USERNAME = "anasubaid19";

function plain(text: string): string {
	return text.replace(/[*_`[\]]/g, "");
}

export const Route = createFileRoute("/api/presence")({
	server: {
		handlers: {
			POST: async ({ request }) => {
				try {
					const session = await auth.api.getSession({
						headers: request.headers,
					});
					if (!session)
						return Response.json({ error: "Unauthorized" }, { status: 401 });

					const now = new Date();
					const [row] = await db
						.select({ lastSeenAt: userProfile.lastSeenAt })
						.from(userProfile)
						.where(eq(userProfile.id, session.user.id));
					if (!row) return Response.json({ ok: true });

					await db
						.update(userProfile)
						.set({ lastSeenAt: now })
						.where(eq(userProfile.id, session.user.id));

					const returning =
						!row.lastSeenAt ||
						now.getTime() - row.lastSeenAt.getTime() > RETURN_NOTIFY_GAP_MS;
					if (returning && session.user.username !== ADMIN_USERNAME) {
						const time = now.toLocaleString("id-ID", {
							timeZone: "Asia/Jakarta",
						});
						void sendTelegram(
							`🟢 *User Online*\nNama: ${plain(session.user.name)}\nUsername: @${plain(session.user.username ?? "")}\nWaktu: ${time}`,
						).catch(() => {});
					}
					return Response.json({ ok: true });
				} catch (e) {
					console.error("POST /api/presence error:", e);
					return Response.json(
						{ error: "Internal server error" },
						{ status: 500 },
					);
				}
			},
		},
	},
});
