export function checkIdentity(run: Record<string, unknown>): void;
export function isFinalChainStep(run: { feature?: number; features_total?: number }): boolean;
export const defaultResultsDir: string;
export function parseCopy(markdown: string): Record<string, any>;
export function validateCopy(copy: Record<string, any>): void;
export function readNeeds(dir?: string): Promise<Record<string, { env: boolean; html: string }[]>>;
export function buildData(options?: { resultsDir?: string }): Promise<void>;
