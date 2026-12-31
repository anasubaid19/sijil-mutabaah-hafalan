import {
	ArrowDown01Icon,
	Bug,
	LogOut,
	PanelLeftOpen,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { APP_ICONS } from "@/components/app-icons";
import { ReportDialog } from "@/components/report-dialog";
import { ToggleTheme } from "@/components/toggle-theme";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSidebar } from "@/components/ui/sidebar";
import { authClient } from "@/lib/auth/auth-client";

interface HeaderProps {
	title: string;
}

export function Header({ title }: HeaderProps) {
	const { toggleSidebar } = useSidebar();
	const navigate = useNavigate();
	const [reportOpen, setReportOpen] = useState(false);
	const { data: session } = authClient.useSession();
	const userName = session?.user.name ?? "";
	const username = (session?.user as { username?: string } | undefined)?.username;
	const initials =
		userName
			.split(/\s+/)
			.filter(Boolean)
			.slice(0, 2)
			.map((part) => part[0]?.toUpperCase())
			.join("") || "?";

	async function handleLogout() {
		await authClient.signOut();
		navigate({ to: "/login" });
	}

	return (
		<header className="material-bar sticky top-0 z-40 flex min-h-11 items-center justify-between gap-2 border-b border-border/60 px-3 pt-[env(safe-area-inset-top)] md:min-h-12 md:px-5">
			<div className="flex min-w-0 items-center gap-2 md:gap-2.5">
				{/* Desktop: sidebar toggle */}
				<Button
					variant="ghost"
					size="icon-sm"
					className="hidden md:inline-flex"
					onClick={toggleSidebar}
					aria-label="Sembunyikan atau tampilkan menu samping"
				>
					<HugeiconsIcon icon={PanelLeftOpen} strokeWidth={1.9} aria-hidden />
				</Button>
				{/* Brand — mobile only; desktop keeps the title in the sidebar */}
				<div className="flex min-w-0 items-center gap-2 md:hidden">
					<img
						src="/logo-sijil-v3.svg"
						alt=""
						className="size-7 shrink-0 rounded-[0.5rem]"
					/>
					<span className="truncate text-[1.0625rem] font-semibold tracking-[-0.02em]">
						{title}
					</span>
				</div>
			</div>
			<div className="flex shrink-0 items-center gap-0.5 md:gap-1">
				<ToggleTheme />
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<button
								type="button"
								aria-label={`Menu akun${userName ? `: ${userName}` : ""}`}
								className="flex h-11 items-center gap-2 rounded-full py-1 pr-2 pl-1 sm:h-9 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25 data-popup-open:bg-accent"
							/>
						}
					>
						<span
							aria-hidden
							className="flex size-7 items-center justify-center rounded-full bg-primary/15 text-[0.75rem] font-semibold text-primary"
						>
							{initials}
						</span>
						<span className="hidden max-w-40 truncate text-[0.875rem] font-medium md:inline">
							{userName}
						</span>
						<HugeiconsIcon
							icon={ArrowDown01Icon}
							className="size-3.5 text-muted-foreground"
							aria-hidden
						/>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end" className="w-60">
						<DropdownMenuGroup>
							<DropdownMenuLabel className="flex flex-col gap-0.5">
								<span className="truncate text-sm font-semibold text-foreground">
									{userName || "Akun"}
								</span>
								{username && <span className="truncate">@{username}</span>}
							</DropdownMenuLabel>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuItem
							onClick={() =>
								navigate({ to: "/pengaturan", search: { tab: "akun" } })
							}
						>
							<HugeiconsIcon icon={APP_ICONS.pengaturan} strokeWidth={1.9} aria-hidden />
							Pengaturan akun
						</DropdownMenuItem>
						<DropdownMenuItem onClick={() => setReportOpen(true)}>
							<HugeiconsIcon icon={Bug} strokeWidth={1.9} aria-hidden />
							Laporkan masalah
						</DropdownMenuItem>
						<DropdownMenuSeparator />
						<DropdownMenuItem variant="destructive" onClick={handleLogout}>
							<HugeiconsIcon icon={LogOut} strokeWidth={1.9} aria-hidden />
							Keluar
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
			<ReportDialog open={reportOpen} onOpenChange={setReportOpen} />
		</header>
	);
}
