import type { PresensiStatus } from "@/lib/attendance";
import type {
	DashboardData,
	DashboardStudent,
	StudentFilter,
} from "@/lib/dashboard";
import type { ListFilter } from "./filter-chips";
import type { GroupCounts } from "./session-cells";

/** What both the phone and the desktop layout need. */
export interface DashboardViewProps {
	data: DashboardData;
	today: string;
	students: DashboardStudent[];
	groups: Record<StudentFilter, DashboardStudent[]>;
	counts: GroupCounts;
	filter: ListFilter;
	attendanceText: string;
	unmarked: number;
	hasMarks: boolean;
	isSavingAll: boolean;
	statusOf: (siswaId: string) => string | undefined;
	onFilter: (filter: ListFilter) => void;
	onMark: (siswaId: string, status: PresensiStatus) => void;
	onMarkRest: () => void;
	onReset: () => void;
}
