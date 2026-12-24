import { createFileRoute } from "@tanstack/react-router";
import { and, count, eq, gte, ne } from "drizzle-orm";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { ADMIN_USERNAME, ONLINE_WINDOW_MS } from "@/lib/presence";
import { setoran, siswa, user, userProfile } from "@/lib/db/schema";

const DAY_MS = 24 * 60 * 60 * 1000;

function activeSince(windowMs: number) {
	return db
		.select({ count: count() })
		.from(userProfile)
		.innerJoin(user, eq(user.id, userProfile.id))
		.where(
			and(
				gte(userProfile.lastSeenAt, new Date(Date.now() - windowMs)),
				ne(user.username, ADMIN_USERNAME),
			),
		);
}

export const Route = createFileRoute("/api/admin-stats")({
	server: {
		handlers: {
			GET: async ({ request }) => {
				const session = await auth.api.getSession({
					headers: request.headers,
				});
				if (!session)
					return Response.json({ error: "Unauthorized" }, { status: 401 });
				if (session.user.username !== "anasubaid19")
					return Response.json({ error: "Forbidden" }, { status: 403 });

				try {
					const [
						[{ count: totalUsers }],
						[{ count: totalMusyrif }],
						[{ count: totalSiswa }],
						[{ count: totalSetoran }],
						[{ count: onlineNow }],
						[{ count: active24h }],
						[{ count: active7d }],
						[{ count: active30d }],
						users,
					] = await Promise.all([
						db.select({ count: count() }).from(user),
						db
							.select({ count: count() })
							.from(userProfile)
							.where(eq(userProfile.role, "musyrif")),
						db.select({ count: count() }).from(siswa),
						db.select({ count: count() }).from(setoran),
						activeSince(ONLINE_WINDOW_MS),
						activeSince(DAY_MS),
						activeSince(7 * DAY_MS),
						activeSince(30 * DAY_MS),
						db
							.select({
								id: user.id,
								name: user.name,
								username: user.username,
								email: user.email,
								createdAt: user.createdAt,
								role: userProfile.role,
								halaqahName: userProfile.halaqahName,
								lastSeenAt: userProfile.lastSeenAt,
							})
							.from(user)
							.leftJoin(userProfile, eq(user.id, userProfile.id))
							.orderBy(user.createdAt),
					]);

					return Response.json({
						totalUsers,
						totalMusyrif,
						totalSiswa,
						totalSetoran,
						onlineNow,
						active24h,
						active7d,
						active30d,
						users: users.map((u) =>
							u.username === ADMIN_USERNAME ? { ...u, lastSeenAt: null } : u,
						),
					});
				} catch (e) {
					console.error("GET /api/admin-stats error:", e);
					return Response.json(
						{ error: "Internal server error" },
						{ status: 500 },
					);
				}
			},
		},
	},
});
