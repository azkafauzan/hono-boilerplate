const TEST_DB_NAME_PATTERN = /(?:^|[_-])test(?:$|[_-])/i

export function assertSafeTestDb(nodeEnv: string, databaseUrl: string): void {
	if (nodeEnv !== "test") {
		throw new Error(
			`Refusing to clean database when NODE_ENV="${nodeEnv}". Run DB tests with NODE_ENV=test.`,
		)
	}

	let dbName = ""
	try {
		dbName = decodeURIComponent(
			new URL(databaseUrl).pathname.replace(/^\/+|\/+$/g, ""),
		)
	} catch {
		throw new Error("Refusing to clean database: invalid DATABASE_URL.")
	}

	if (!TEST_DB_NAME_PATTERN.test(dbName)) {
		throw new Error(
			`Refusing to clean non-test database "${dbName}". Point DATABASE_URL (e.g. in .env.test) at a dedicated test database whose name includes "test" (such as "app_test").`,
		)
	}
}
