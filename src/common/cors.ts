export function parseCorsOrigin(raw: string): string | string[] | null {
	const entries = raw
		.split(",")
		.map((e) => e.trim())
		.filter(Boolean)

	if (!entries.length) return null
	if (entries.includes("*")) return entries.length === 1 ? "*" : null

	const origins = new Set<string>()
	for (const entry of entries) {
		if (/[@*]/.test(entry)) return null
		try {
			const { protocol, origin, href } = new URL(entry)
			if (!/^https?:$/.test(protocol) || href !== `${origin}/`) return null
			origins.add(origin)
		} catch {
			return null
		}
	}

	const list = [...origins]
	return list.length === 1 ? list[0] : list
}
