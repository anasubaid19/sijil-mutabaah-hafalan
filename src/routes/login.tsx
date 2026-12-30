import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth/auth-client";
import { cn } from "@/lib/utils";

type LoginTab = "ustadz" | "orangtua";

export const Route = createFileRoute("/login")({
	validateSearch: (search: Record<string, unknown>): { tab?: LoginTab } =>
		search.tab === "orangtua" ? { tab: "orangtua" } : {},
	component: LoginPage,
});

function LoginPage() {
	const navigate = useNavigate();
	const { tab: initialTab } = Route.useSearch();
	const [tab, setTab] = useState<LoginTab>(initialTab ?? "ustadz");

	// Ustadz login
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");

	// Orang tua login
	const [studentId, setStudentId] = useState("");

	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);

	async function handleUstadzLogin(e: React.FormEvent) {
		e.preventDefault();
		setError("");
		setLoading(true);

		const { error: authError } = await authClient.signIn.username({
			username,
			password,
		});

		setLoading(false);

		if (authError) {
			setError(authError.message || "Username atau password salah");
			return;
		}

		navigate({ to: "/dashboard" });
	}

	async function handleOrangTuaLogin(e: React.FormEvent) {
		e.preventDefault();
		setError("");
		setLoading(true);

		try {
			const res = await fetch("/api/parent-auth", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ studentId }),
			});

			const data = await res.json();
			setLoading(false);

			if (!res.ok) {
				setError(data.error || "ID Siswa tidak ditemukan");
				return;
			}

			navigate({ to: "/parent" });
		} catch {
			setLoading(false);
			setError("Gagal menghubungi server");
		}
	}

	return (
		<div className="flex min-h-dvh items-center justify-center p-4">
			<div className="w-full max-w-md space-y-6 rounded-[1.5rem] bg-card p-7 shadow-[var(--shadow-raised)] sm:p-8">
				<div className="flex flex-col items-center gap-2.5">
					<Link to="/" aria-label="Kembali ke beranda">
						<img
							src="/logo-sijil-v3.svg"
							alt=""
							className="size-14 outline-none"
						/>
					</Link>
					<h1 className="text-title">Sijil Mutaba'ah</h1>
					<p className="text-center text-[0.9375rem] text-muted-foreground">
						Masuk atau buat akun untuk melacak hafalan
					</p>
				</div>

				{/* Tab Switcher */}
				<div
					className="flex rounded-[0.625rem] bg-secondary/80 p-[3px]"
					role="group"
					aria-label="Jenis akun"
				>
					<button
						type="button"
						aria-pressed={tab === "ustadz"}
						onClick={() => {
							setTab("ustadz");
							setError("");
						}}
						className={`min-h-11 flex-1 rounded-[0.5rem] py-2 text-[0.8125rem] font-semibold transition-colors duration-[var(--duration-fast)] ${
							tab === "ustadz"
								? "bg-card text-foreground shadow-[0_1px_3px_rgb(0_0_0/0.12)]"
								: "text-muted-foreground hover:text-foreground"
						}`}
					>
						Catat Hafalan
					</button>
					<button
						type="button"
						aria-pressed={tab === "orangtua"}
						onClick={() => {
							setTab("orangtua");
							setError("");
						}}
						className={`min-h-11 flex-1 rounded-[0.5rem] py-2 text-[0.8125rem] font-semibold transition-colors duration-[var(--duration-fast)] ${
							tab === "orangtua"
								? "bg-card text-foreground shadow-[0_1px_3px_rgb(0_0_0/0.12)]"
								: "text-muted-foreground hover:text-foreground"
						}`}
					>
						Pantau Anak
					</button>
				</div>

				{/* Ustadz Login */}
				{tab === "ustadz" && (
					<form onSubmit={handleUstadzLogin} className="space-y-4">
						{error && (
							<div
								id="login-error"
								role="alert"
								className="rounded-xl bg-destructive/10 px-4 py-3 text-[0.9375rem] text-destructive"
							>
								{error}
							</div>
						)}

						<div className="space-y-2">
							<label htmlFor="username" className="text-[0.9375rem] font-medium">
								Username
							</label>
							<Input
								id="username"
								type="text"
								placeholder="Masukkan username"
								value={username}
								onChange={(e) => setUsername(e.target.value)}
								aria-invalid={Boolean(error)}
								aria-describedby={error ? "login-error" : undefined}
								required
							/>
						</div>

						<div className="space-y-2">
							<label htmlFor="password" className="text-[0.9375rem] font-medium">
								Password
							</label>
							<Input
								id="password"
								type="password"
								placeholder="••••••••"
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								aria-invalid={Boolean(error)}
								aria-describedby={error ? "login-error" : undefined}
								required
							/>
						</div>

						<Button type="submit" disabled={loading} className="w-full">
							{loading ? "Masuk..." : "Masuk"}
						</Button>
					</form>
				)}

				{/* Orang Tua Login */}
				{tab === "orangtua" && (
					<form onSubmit={handleOrangTuaLogin} className="space-y-4">
						{error && (
							<div
								id="login-error"
								role="alert"
								className="rounded-xl bg-destructive/10 px-4 py-3 text-[0.9375rem] text-destructive"
							>
								{error}
							</div>
						)}

						<div className="space-y-2">
							<label htmlFor="studentId" className="text-[0.9375rem] font-medium">
								ID Siswa
							</label>
							<Input
								id="studentId"
								type="text"
								placeholder="Masukkan ID siswa dari ustadz"
								value={studentId}
								onChange={(e) => setStudentId(e.target.value)}
								aria-invalid={Boolean(error)}
								aria-describedby={error ? "login-error" : undefined}
								required
							/>
						</div>

						<Button type="submit" disabled={loading} className="w-full">
							{loading ? "Masuk..." : "Masuk"}
						</Button>
					</form>
				)}

				{tab === "ustadz" ? (
					<section aria-labelledby="signup-heading" className="space-y-3">
						<div className="flex items-center gap-3" aria-hidden="true">
							<span className="h-px flex-1 bg-border" />
							<span className="text-[0.8125rem] text-muted-foreground">
								atau
							</span>
							<span className="h-px flex-1 bg-border" />
						</div>
						<div className="rounded-[1rem] bg-primary/[0.06] p-4 text-center ring-1 ring-primary/15">
							<p
								id="signup-heading"
								className="text-[0.9375rem] font-semibold text-foreground"
							>
								Baru di Sijil Mutaba'ah?
							</p>
							<p className="mt-1 text-[0.8125rem] text-muted-foreground">
								Buat akun untuk mencatat hafalan, baik sebagai ustadz maupun orang tua.
							</p>
							<Link
								to="/register"
								className={cn(
									buttonVariants({ variant: "outline" }),
									"mt-3 w-full border-primary/40 text-primary hover:bg-primary/10",
								)}
							>
								Buat Akun Baru
							</Link>
						</div>
					</section>
				) : (
					<div className="space-y-2 rounded-[1rem] bg-primary/[0.06] p-4 text-center text-[0.8125rem] ring-1 ring-primary/15">
						<p className="text-muted-foreground">
							Tab ini untuk melihat catatan dari ustadz. ID Siswa diminta kepada
							ustadz pembimbing anak Anda.
						</p>
						<p className="font-medium text-foreground">
							Ingin menyimak dan mencatat hafalan anak sendiri di rumah?{" "}
							<Link to="/register" className="text-primary underline">
								Buat akun
							</Link>
							, lalu tambahkan nama anak Anda. Tidak perlu ID dari siapa pun.
						</p>
					</div>
				)}
			</div>
		</div>
	);
}
