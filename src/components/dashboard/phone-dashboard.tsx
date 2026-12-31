import { PhoneAttendance } from "./phone-attendance";
import { PhoneQueue } from "./phone-queue";
import { Segmented } from "./segmented";
import type { DashboardViewProps } from "./types";

export type PhoneTab = "presensi" | "setoran";

type Props = DashboardViewProps & {
	tab: PhoneTab;
	onTab: (tab: PhoneTab) => void;
};

export function PhoneDashboard({ tab, onTab, ...props }: Props) {
	const total = props.students.length;
	return (
		<div className="space-y-3">
			<Segmented
				label="Tampilan Beranda"
				size="lg"
				value={tab}
				onChange={onTab}
				options={[
					{ id: "presensi", label: `Presensi ${total - props.unmarked}/${total}` },
					{ id: "setoran", label: `Setoran ${props.counts.sudah}/${total}` },
				]}
			/>
			{tab === "presensi" ? (
				<PhoneAttendance
					{...props}
					onStartSetoran={() => {
						onTab("setoran");
						window.scrollTo({ top: 0 });
					}}
				/>
			) : (
				<PhoneQueue {...props} />
			)}
		</div>
	);
}
