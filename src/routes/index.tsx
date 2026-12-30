import { createFileRoute, redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/start-server-core";
import { LandingPage } from "@/components/landing/landing-page";
import { auth } from "@/lib/auth/auth";

const checkSession = createServerFn({ method: "GET" }).handler(async () => {
	const session = await auth.api.getSession({
		headers: getRequest().headers,
	});
	return Boolean(session);
});

export const Route = createFileRoute("/")({
	beforeLoad: async () => {
		if (await checkSession()) throw redirect({ to: "/dashboard" });
	},
	component: LandingPage,
});
