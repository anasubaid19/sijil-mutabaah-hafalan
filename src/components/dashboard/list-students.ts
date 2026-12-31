import type { DashboardStudent, StudentFilter } from "@/lib/dashboard";
import type { ListFilter } from "./filter-chips";

export function studentsFor(
	filter: ListFilter,
	groups: Record<StudentFilter, DashboardStudent[]>,
): DashboardStudent[] {
	return filter === "semua"
		? [...groups.menunggu, ...groups.sudah, ...groups.absen]
		: groups[filter];
}
