/** Fetches JSON and throws on an error status, so a failure never looks like empty data. */
export async function fetchJson<T>(
	url: string,
	init?: RequestInit,
): Promise<T> {
	const res = await fetch(url, init);
	if (!res.ok) throw new Error(`${init?.method ?? "GET"} ${url}: ${res.status}`);
	return res.json();
}
