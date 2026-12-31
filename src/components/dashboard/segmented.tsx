import { cn } from "@/lib/utils";

type Props<T extends string> = {
	label: string;
	value: T;
	options: readonly { id: T; label: string }[];
	size?: "lg" | "sm";
	onChange: (value: T) => void;
};

export function Segmented<T extends string>({
	label,
	value,
	options,
	size = "sm",
	onChange,
}: Props<T>) {
	return (
		<fieldset
			className={cn(
				"flex shrink-0 bg-dash-segment",
				size === "lg" ? "rounded-lg p-[3px]" : "rounded-lg p-0.5",
			)}
		>
			<legend className="sr-only">{label}</legend>
			{options.map((option) => (
				<button
					key={option.id}
					type="button"
					aria-pressed={value === option.id}
					onClick={() => onChange(option.id)}
					className={cn(
						"flex-1 whitespace-nowrap tabular-nums transition-colors duration-(--duration-fast) focus-visible:outline-2 focus-visible:outline-primary",
						size === "lg"
							? "h-[2.625rem] rounded-[calc(var(--radius-lg)-3px)] text-[0.9375rem]"
							: "h-7 rounded-[calc(var(--radius-lg)-2px)] px-3 text-xs max-md:h-10 max-md:px-3.5 pointer-coarse:h-10",
						value === option.id
							? "bg-card font-semibold"
							: "font-medium text-dash-muted hover:text-foreground",
					)}
				>
					{option.label}
				</button>
			))}
		</fieldset>
	);
}
