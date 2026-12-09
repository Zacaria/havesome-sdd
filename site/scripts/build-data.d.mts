export function checkIdentity(run: Record<string, unknown>): void;
export const defaultResultsDir: string;
export function parseCopy(markdown: string): Record<string, any>;
export function validateCopy(copy: Record<string, any>): void;
export function buildData(options?: { resultsDir?: string }): Promise<void>;
