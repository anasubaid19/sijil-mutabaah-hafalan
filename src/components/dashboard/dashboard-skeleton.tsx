import { Skeleton } from "@/components/ui/skeleton";

export function DashboardSkeleton() {
	return (
		<div role="status" className="mx-auto max-w-6xl space-y-4">
			<span className="sr-only">Memuat Beranda...</span>
			<Skeleton className="h-12 w-44 rounded-xl bg-dash-segment" />
			<Skeleton className="h-24 rounded-2xl bg-dash-segment md:h-36" />
			<Skeleton className="h-[28rem] rounded-2xl bg-dash-segment" />
		</div>
	);
}
