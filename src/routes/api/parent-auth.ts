import { createFileRoute } from "@tanstack/react-router";
import { getRequestIP } from "@tanstack/react-start/server";
import { eq } from "drizzle-orm";
import { signParentSession, verifyParentSession } from "@/lib/auth/parent-session";
import { db } from "@/lib/db";
import { siswa } from "@/lib/db/schema";
import { createFailureLimiter } from "@/lib/rate-limit";

const MINUTE_MS = 60_000;
// Generous enough for several families behind one school connection.
const loginFailures = createFailureLimiter({
	maxFailures: 20,
	windowMs: 15 * MINUTE_MS,
});

export const Route = createFileRoute("/api/parent-auth")({
	server: {
		handlers: {
			POST: async ({ request }) => {
				try {
					const ip = getRequestIP({ xForwardedFor: true }) ?? "unknown";
					const waitMs = loginFailures.retryAfterMs(ip);
					if (waitMs > 0) {
						const minutes = Math.ceil(waitMs / MINUTE_MS);
						return Response.json(
							{
								error: `Terlalu banyak percobaan. Coba lagi dalam ${minutes} menit.`,
							},
							{
								status: 429,
								headers: { "Retry-After": String(Math.ceil(waitMs / 1000)) },
							},
						);
					}

					const body = await request.json();
					const { studentId } = body;

					if (!studentId) {
						return Response.json(
							{ error: "ID Siswa harus diisi" },
							{ status: 400 },
						);
					}

					const [row] = await db
						.select()
						.from(siswa)
						.where(eq(siswa.studentId, studentId))
						.limit(1);

					if (!row) {
						loginFailures.recordFailure(ip);
						return Response.json(
							{ error: "ID Siswa tidak ditemukan" },
							{ status: 401 },
						);
					}

					const token = signParentSession(
						JSON.stringify({
							siswaId: row.id,
							nama: row.nama,
							studentId: row.studentId,
							exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
						}),
					);

					const res = Response.json({
						siswa: { id: row.id, nama: row.nama, studentId: row.studentId },
					});
					res.headers.set(
						"Set-Cookie",
						`parent_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}`,
					);
					return res;
				} catch (e) {
					console.error("POST /api/parent-auth error:", e);
					return Response.json(
						{ error: "Internal server error" },
						{ status: 500 },
					);
				}
			},

			GET: async ({ request }) => {
				try {
					const cookie = request.headers.get("cookie") || "";
					const match = cookie.match(/parent_session=([^;]+)/);
					if (!match)
						return Response.json(
							{ error: "Not authenticated" },
							{ status: 401 },
						);

					const payload = verifyParentSession(match[1]);
					if (!payload)
						return Response.json({ error: "Invalid session" }, { status: 401 });

					const data = JSON.parse(payload);
					if (Date.now() > data.exp)
						return Response.json({ error: "Session expired" }, { status: 401 });

					return Response.json({
						siswa: {
							id: data.siswaId,
							nama: data.nama,
							studentId: data.studentId,
						},
					});
				} catch (e) {
					console.error("GET /api/parent-auth error:", e);
					return Response.json(
						{ error: "Internal server error" },
						{ status: 500 },
					);
				}
			},

			DELETE: async () => {
				const res = Response.json({ ok: true });
				res.headers.set(
					"Set-Cookie",
					"parent_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0",
				);
				return res;
			},
		},
	},
});
