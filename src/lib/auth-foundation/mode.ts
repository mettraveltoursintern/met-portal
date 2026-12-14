// No secrets here. The build injects one validated mode, never an automatic fallback.
export const protectedStaging = process.env.NEXT_PUBLIC_MET_RUNTIME_MODE === "protected-staging";
