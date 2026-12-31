"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { useTheme } from "next-themes";
import React from "react";
import { APP_ICONS } from "@/components/app-icons";
import { Button } from "@/components/ui/button";

export function ToggleTheme() {
	const { resolvedTheme, setTheme } = useTheme();
	const [isMounted, setIsMounted] = React.useState(false);

	React.useEffect(() => {
		setIsMounted(true);
	}, []);

	if (!isMounted) {
		return <div className="size-8" />;
	}

	// resolvedTheme, not theme: with the "system" default, theme is "system" even when the UI is dark.
	const isDark = resolvedTheme === "dark";

	return (
		<Button
			variant="ghost"
			size="icon-sm"
			onClick={() => setTheme(isDark ? "light" : "dark")}
			aria-label={isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
		>
			<HugeiconsIcon
				icon={isDark ? APP_ICONS.temaTerang : APP_ICONS.temaGelap}
				className="size-4 transition-transform duration-300 rotate-0"
				strokeWidth={1.8}
				aria-hidden
			/>
		</Button>
	);
}
