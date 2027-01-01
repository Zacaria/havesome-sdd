export function checkIdentity(run: Record<string, unknown>): void;
export function isFinalChainStep(run: { feature?: number; features_total?: number }): boolean;
export const defaultResultsDir: string;
type CopyFields = Record<string, string | string[]>;
type ParsedCopy = Record<string, CopyFields & { children: Record<string, CopyFields> }>;
export function parseCopy(markdown: string): ParsedCopy;
export function validateCopy(copy: ParsedCopy): void;
export function readNeeds(dir?: string): Promise<Record<string, { env: boolean; html: string }[]>>;
export function buildData(options?: { resultsDir?: string }): Promise<void>;
