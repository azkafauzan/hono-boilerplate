export const validationHook = (
	result: { success: true } | { success: false; error: unknown },
) => {
	if (!result.success) throw result.error
}
