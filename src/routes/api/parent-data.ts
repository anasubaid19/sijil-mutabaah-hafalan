import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";
import { latestPerStudentDay } from "@/lib/attendance";
import { verifyParentSession } from "@/lib/auth/parent-session";
import { db } from "@/lib/db";
import { presensi, setoran, siswa, userProfile } from "@/lib/db/schema";

function getParentSession(request: Request): { siswaId: string; studentId: string } | null {
	const cookie = request.headers.get("cookie") || "";
	const match = cookie.match(/parent_session=([^;]+)/);
	if (!match) return null;
	const payload = verifyParentSession(match[1]);
	if (!payload) return null;
	const data = JSON.parse(payload);
	if (Date.now() > data.exp) return null;
	return { siswaId: data.siswaId, studentId: data.studentId };
}

export const Route = createFileRoute("/api/parent-data")({
	server: {
		handlers: {
			GET: async ({ request }) => {
				const parent = getParentSession(request);
				if (!parent)
					return Response.json({ error: "Unauthorized" }, { status: 401 });

				const [siswaData] = await db
					.select()
					.from(siswa)
					.where(eq(siswa.id, parent.siswaId))
					.limit(1);

				if (!siswaData)
					return Response.json({ error: "Siswa not found" }, { status: 404 });

				// A replaced ID also ends the sessions that were opened with the old one.
				if (siswaData.studentId !== parent.studentId)
					return Response.json({ error: "Unauthorized" }, { status: 401 });

				const [musyrifData] = siswaData.musyrifId
					? await db
							.select({
								nama: userProfile.nama,
								halaqahName: userProfile.halaqahName,
							})
							.from(userProfile)
							.where(eq(userProfile.id, siswaData.musyrifId))
							.limit(1)
					: [];

				const setoranRows = await db
					.select()
					.from(setoran)
					.where(eq(setoran.siswaId, parent.siswaId))
					.orderBy(setoran.tanggal);

				const presensiRows = await db
					.select()
					.from(presensi)
					.where(eq(presensi.siswaId, parent.siswaId))
					.orderBy(presensi.tanggal);

				return Response.json({
					siswa: {
						nama: siswaData.nama,
						hafalan: siswaData.hafalan,
						target: siswaData.target,
						mulaiHafalan: siswaData.mulaiHafalan,
						juzAwal: siswaData.juzAwal,
						metodeProgress: siswaData.metodeProgress,
					},
					musyrif: musyrifData
						? { nama: musyrifData.nama, halaqahName: musyrifData.halaqahName }
						: null,
					setoran: setoranRows,
					presensi: latestPerStudentDay(presensiRows),
				});
			},
		},
	},
});
