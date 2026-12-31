import { createFileRoute } from "@tanstack/react-router";
import { and, eq, getTableColumns, inArray } from "drizzle-orm";
import { latestPerStudentDay } from "@/lib/attendance";
import { auth } from "@/lib/auth/auth";
import { buildDashboard, isCalendarDate } from "@/lib/dashboard";
import { db } from "@/lib/db";
import { presensi, setoran, siswa } from "@/lib/db/schema";

const { catatan: _note, isMutqin: _mutqin, ...recordColumns } =
	getTableColumns(setoran);

/** Beranda in one small response, so a phone never downloads every setoran. */
export const Route = createFileRoute("/api/dashboard")({
	server: {
		handlers: {
			GET: async ({ request }) => {
				try {
					const session = await auth.api.getSession({
						headers: request.headers,
					});
					if (!session)
						return Response.json({ error: "Unauthorized" }, { status: 401 });

					const today = new URL(request.url).searchParams.get("today") ?? "";
					if (!isCalendarDate(today))
						return Response.json(
							{ error: "Tanggal tidak valid" },
							{ status: 400 },
						);

					const students = await db
						.select({
							id: siswa.id,
							nama: siswa.nama,
							hafalan: siswa.hafalan,
							target: siswa.target,
							mulaiHafalan: siswa.mulaiHafalan,
							juzAwal: siswa.juzAwal,
							metodeProgress: siswa.metodeProgress,
						})
						.from(siswa)
						.where(eq(siswa.musyrifId, session.user.id));
					const ids = students.map((s) => s.id);

					const [records, marks] =
						ids.length === 0
							? [[], []]
							: await Promise.all([
									db
										.select(recordColumns)
										.from(setoran)
										.where(inArray(setoran.siswaId, ids)),
									db
										.select()
										.from(presensi)
										.where(
											and(
												eq(presensi.tanggal, today),
												inArray(presensi.siswaId, ids),
											),
										),
								]);

					return Response.json({
						...buildDashboard(
							students.sort((a, b) => a.nama.localeCompare(b.nama, "id")),
							records.map((r) => ({
								...r,
								createdAt: r.createdAt.toISOString(),
							})),
							today,
						),
						attendance: latestPerStudentDay(marks).map(
							({ id, siswaId, tanggal, status }) => ({
								id,
								siswaId,
								tanggal,
								status,
							}),
						),
					});
				} catch (e) {
					console.error("GET /api/dashboard error:", e);
					return Response.json(
						{ error: "Internal server error" },
						{ status: 500 },
					);
				}
			},
		},
	},
});
