import { BookOpen01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { DesktopDashboard } from "@/components/dashboard/desktop-dashboard";
import type { ListFilter } from "@/components/dashboard/filter-chips";
import {
	PhoneDashboard,
	type PhoneTab,
} from "@/components/dashboard/phone-dashboard";
import { ResetDialog } from "@/components/dashboard/reset-dialog";
import type { DashboardViewProps } from "@/components/dashboard/types";
import { useDashboard } from "@/components/dashboard/use-dashboard";
import { GettingStarted } from "@/components/getting-started";
import { PageHeader } from "@/components/layout/page-header";
import { LoadError } from "@/components/load-error";
import { MushafPanel } from "@/components/mushaf-panel";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { withoutAttendance } from "@/lib/attendance";
import {
	attendanceSummary,
	type DashboardData,
	groupStudents,
} from "@/lib/dashboard";
import { announceNext } from "@/lib/saved-setoran";
import { localDateString } from "@/lib/utils";

interface DashboardSearch {
	tab?: PhoneTab;
	daftar?: Exclude<ListFilter, "menunggu">;
}

const isOneOf = <T extends string>(
	value: unknown,
	options: readonly T[],
): value is T => options.includes(value as T);

export const Route = createFileRoute("/_authed/dashboard")({
	validateSearch: (search: Record<string, unknown>): DashboardSearch => ({
		...(isOneOf(search.tab, ["presensi", "setoran"] as const)
			? { tab: search.tab }
			: {}),
		...(isOneOf(search.daftar, ["sudah", "absen", "semua"] as const)
			? { daftar: search.daftar }
			: {}),
	}),
	component: DashboardPage,
});

function DashboardPage() {
	const today = localDateString();
	const { data, loadError, ...dashboard } = useDashboard(today);
	if (loadError) return <LoadError />;
	if (!data) return <DashboardSkeleton />;
	return <Dashboard {...dashboard} data={data} today={today} />;
}

type Props = Omit<ReturnType<typeof useDashboard>, "data" | "loadError"> & {
	data: DashboardData;
	today: string;
};

function Dashboard({ data, today, marks, ...dashboard }: Props) {
	const search = Route.useSearch();
	const navigate = useNavigate();
	const isMobile = useIsMobile();
	const [mushafOpen, setMushafOpen] = useState(false);
	const [resetOpen, setResetOpen] = useState(false);

	const { students } = data;
	const unmarked = withoutAttendance(students, marks).length;
	const groups = groupStudents(students, marks, data.todayRecords);
	// Chosen once, so marking the last student does not switch the tab by itself.
	const [firstTab] = useState<PhoneTab>(
		data.todayRecords.length === 0 && unmarked > 0 ? "presensi" : "setoran",
	);

	const nextName = groups.menunggu[0]?.nama;
	useEffect(() => announceNext(nextName), [nextName]);

	const setSearch = (change: DashboardSearch) =>
		void navigate({
			to: "/dashboard",
			search: { ...search, ...change },
			replace: true,
			resetScroll: false,
		});
	const statuses = new Map(marks.map((m) => [m.siswaId, m.status]));

	const view: DashboardViewProps = {
		data,
		today,
		students,
		groups,
		counts: {
			menunggu: groups.menunggu.length,
			sudah: groups.sudah.length,
			absen: groups.absen.length,
		},
		filter: search.daftar ?? "menunggu",
		attendanceText: attendanceSummary(marks),
		unmarked,
		hasMarks: marks.length > 0,
		isSavingAll: dashboard.isSavingAll,
		statusOf: (siswaId) => statuses.get(siswaId),
		onFilter: (filter) =>
			setSearch({ daftar: filter === "menunggu" ? undefined : filter }),
		onMark: dashboard.changeMark,
		onMarkRest: dashboard.markRestPresent,
		onReset: () => setResetOpen(true),
	};

	return (
		<div className="mx-auto max-w-6xl space-y-4 pb-20 md:space-y-5 md:pb-6">
			<PageHeader
				title="Beranda"
				className="flex-nowrap items-center"
				subtitle={new Date(`${today}T00:00:00`).toLocaleDateString("id-ID", {
					weekday: "long",
					day: "numeric",
					month: "long",
					year: "numeric",
				})}
				actions={
					<Button
						variant="outline"
						aria-expanded={mushafOpen}
						aria-label={mushafOpen ? "Tutup Mushaf" : "Buka Mushaf"}
						onClick={() => setMushafOpen(!mushafOpen)}
						className="max-md:size-11 max-md:rounded-xl max-md:p-0"
					>
						<HugeiconsIcon icon={BookOpen01Icon} className="size-5" />
						<span className="max-md:hidden">
							{mushafOpen ? "Tutup Mushaf" : "Buka Mushaf"}
						</span>
					</Button>
				}
			/>
			<div role="status" className="sr-only">
				{dashboard.announcement}
			</div>

			<MushafPanel
				open={mushafOpen}
				onClose={() => setMushafOpen(false)}
				mode="read"
				onSelect={() => {}}
			/>

			{!data.hasSetoran && (
				<GettingStarted
					hasStudents={students.length > 0}
					hasAttendanceToday={marks.length > 0}
					hasSetoran={data.hasSetoran}
				/>
			)}

			{students.length > 0 &&
				(isMobile ? (
					<PhoneDashboard
						{...view}
						tab={search.tab ?? firstTab}
						onTab={(tab) => setSearch({ tab })}
					/>
				) : (
					<DesktopDashboard {...view} />
				))}

			<ResetDialog
				open={resetOpen}
				count={marks.length}
				onOpenChange={setResetOpen}
				onConfirm={dashboard.resetMarks}
			/>
		</div>
	);
}
