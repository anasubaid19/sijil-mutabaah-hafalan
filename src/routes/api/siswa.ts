import { createFileRoute } from "@tanstack/react-router";
import { and, eq } from "drizzle-orm";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { siswa } from "@/lib/db/schema";
import { parseJuzList } from "@/lib/hafalan-map";
import { isMigrationMode, migrationBlockedResponse } from "@/lib/migration";
import { generateStudentId } from "@/lib/student-id";

const invalidJuzResponse = () =>
	Response.json({ error: "Juz awal harus berupa angka 1–30." }, { status: 400 });

export const Route = createFileRoute("/api/siswa")({
	server: {
		handlers: {
			GET: async ({ request }) => {
				try {
					const session = await auth.api.getSession({
						headers: request.headers,
					});
					if (!session)
						return Response.json({ error: "Unauthorized" }, { status: 401 });

					const rows = await db
						.select()
						.from(siswa)
						.where(eq(siswa.musyrifId, session.user.id));
					return Response.json(rows);
				} catch (e) {
					console.error("GET /api/siswa error:", e);
					return Response.json(
						{ error: "Internal server error" },
						{ status: 500 },
					);
				}
			},

			POST: async ({ request }) => {
				if (await isMigrationMode()) return migrationBlockedResponse();
				try {
					const session = await auth.api.getSession({
						headers: request.headers,
					});
					if (!session)
						return Response.json({ error: "Unauthorized" }, { status: 401 });

					const body = await request.json();
					const juzAwal =
						body.juzAwal === undefined ? undefined : parseJuzList(body.juzAwal);
					if (juzAwal === null) return invalidJuzResponse();
					const [row] = await db
						.insert(siswa)
						.values({
							musyrifId: session.user.id,
							nama: body.nama,
							studentId: generateStudentId(),
							parentPassword: null,
							umur: body.umur,
							hafalan: body.hafalan ?? 0,
							target: body.target ?? 0,
							mulaiHafalan: body.mulaiHafalan,
							juzAwal,
							metodeProgress: body.metodeProgress ?? "juz",
							ziyadah: body.ziyadah ?? 1,
							murajaah: body.murajaah ?? 1,
							terakhirIjazah: body.terakhirIjazah,
						})
						.returning();
					return Response.json(row, { status: 201 });
				} catch (e) {
					console.error("POST /api/siswa error:", e);
					return Response.json(
						{ error: "Internal server error" },
						{ status: 500 },
					);
				}
			},

			PUT: async ({ request }) => {
				if (await isMigrationMode()) return migrationBlockedResponse();
				try {
					const session = await auth.api.getSession({
						headers: request.headers,
					});
					if (!session)
						return Response.json({ error: "Unauthorized" }, { status: 401 });

					const body = await request.json();
					const juzAwal =
						body.juzAwal === undefined ? undefined : parseJuzList(body.juzAwal);
					if (juzAwal === null) return invalidJuzResponse();
					if (!body.id)
						return Response.json({ error: "id required" }, { status: 400 });

					const [owned] = await db
						.select({ id: siswa.id })
						.from(siswa)
						.where(
							and(eq(siswa.id, body.id), eq(siswa.musyrifId, session.user.id)),
						)
						.limit(1);
					if (!owned)
						return Response.json({ error: "Forbidden" }, { status: 403 });

					const updateData: Record<string, unknown> = {
						nama: body.nama,
						umur: body.umur,
						hafalan: body.hafalan,
						target: body.target,
						mulaiHafalan: body.mulaiHafalan,
						juzAwal,
						metodeProgress: body.metodeProgress,
						ziyadah: body.ziyadah,
						murajaah: body.murajaah,
						terakhirIjazah: body.terakhirIjazah,
						updatedAt: new Date(),
					};

					const [row] = await db
						.update(siswa)
						.set(updateData)
						.where(eq(siswa.id, body.id))
						.returning();
					return Response.json(row);
				} catch (e) {
					console.error("PUT /api/siswa error:", e);
					return Response.json(
						{ error: "Internal server error" },
						{ status: 500 },
					);
				}
			},

			// Replaces the ID parents sign in with, e.g. after it was shared by mistake.
			PATCH: async ({ request }) => {
				if (await isMigrationMode()) return migrationBlockedResponse();
				try {
					const session = await auth.api.getSession({
						headers: request.headers,
					});
					if (!session)
						return Response.json({ error: "Unauthorized" }, { status: 401 });

					const { id } = await request.json();
					if (!id)
						return Response.json({ error: "id required" }, { status: 400 });

					const [row] = await db
						.update(siswa)
						.set({ studentId: generateStudentId(), updatedAt: new Date() })
						.where(and(eq(siswa.id, id), eq(siswa.musyrifId, session.user.id)))
						.returning({ id: siswa.id, studentId: siswa.studentId });
					if (!row)
						return Response.json({ error: "Forbidden" }, { status: 403 });
					return Response.json(row);
				} catch (e) {
					console.error("PATCH /api/siswa error:", e);
					return Response.json(
						{ error: "Internal server error" },
						{ status: 500 },
					);
				}
			},

			DELETE: async ({ request }) => {
				if (await isMigrationMode()) return migrationBlockedResponse();
				try {
					const session = await auth.api.getSession({
						headers: request.headers,
					});
					if (!session)
						return Response.json({ error: "Unauthorized" }, { status: 401 });

					const { searchParams } = new URL(request.url);
					const id = searchParams.get("id");
					if (!id)
						return Response.json({ error: "id required" }, { status: 400 });

					const [owned] = await db
						.select({ id: siswa.id })
						.from(siswa)
						.where(and(eq(siswa.id, id), eq(siswa.musyrifId, session.user.id)))
						.limit(1);
					if (!owned)
						return Response.json({ error: "Forbidden" }, { status: 403 });

					await db.delete(siswa).where(eq(siswa.id, id));
					return Response.json({ ok: true });
				} catch (e) {
					console.error("DELETE /api/siswa error:", e);
					return Response.json(
						{ error: "Internal server error" },
						{ status: 500 },
					);
				}
			},
		},
	},
});
