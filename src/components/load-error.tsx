import { Button } from "@/components/ui/button";

/** Shown instead of a page when its data could not be loaded, so it is not mistaken for empty data. */
export function LoadError() {
	return (
		<div
			role="alert"
			className="mx-auto flex max-w-sm flex-col items-center gap-3 py-20 text-center"
		>
			<h1 className="text-headline">Data gagal dimuat</h1>
			<p className="text-sm text-muted-foreground">
				Data Anda tidak hilang. Periksa koneksi internet, lalu muat ulang
				halaman ini.
			</p>
			<Button onClick={() => window.location.reload()}>Muat ulang</Button>
		</div>
	);
}
