import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { presensi } from "@/lib/db/schema";

interface SaveAttendanceInput {
	siswaId: string;
	tanggal: string;
	status: string;
	/** Leave an existing mark alone instead of replacing it. */
	onlyIfMissing?: boolean;
}

export const sameStudentDay = (siswaId: string, tanggal: string) =>
	and(eq(presensi.siswaId, siswaId), eq(presensi.tanggal, tanggal));

/** Saves one mark per student per day, also when two requests arrive together. */
export async function saveAttendance({
	siswaId,
	tanggal,
	status,
	onlyIfMissing = false,
}: SaveAttendanceInput) {
	return db.transaction(async (tx) => {
		// Makes a second request for the same student and day wait for this one.
		await tx.execute(
			sql`select pg_advisory_xact_lock(hashtextextended(${`presensi:${siswaId}:${tanggal}`}, 0))`,
		);
		const [existing] = await tx
			.select()
			.from(presensi)
			.where(sameStudentDay(siswaId, tanggal))
			.orderBy(sql`${presensi.createdAt} desc`)
			.limit(1);

		if (existing && onlyIfMissing) return { row: existing, created: false };
		if (existing) {
			await tx
				.update(presensi)
				.set({ status })
				.where(sameStudentDay(siswaId, tanggal));
			return { row: { ...existing, status }, created: false };
		}
		const [row] = await tx
			.insert(presensi)
			.values({ siswaId, tanggal, status })
			.returning();
		return { row, created: true };
	});
}
