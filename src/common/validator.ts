import { zValidator } from "@hono/zod-validator"
import type { ValidationTargets } from "hono"
import type { ZodType } from "zod"

const validationHook = (
	result: { success: true } | { success: false; error: unknown },
) => {
	if (!result.success) throw result.error
}

export function validator<
	T extends ZodType,
	Target extends keyof ValidationTargets,
>(target: Target, schema: T) {
	return zValidator(target, schema, validationHook)
}
