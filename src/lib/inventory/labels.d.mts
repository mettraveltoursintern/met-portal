export function makeAssetReference(id: string, existing: string[]): string;
export function labelProblem(code: string): string | null;
export function code128Symbols(code: string): number[];
export function barcodeShape(code: string): { width: number; path: string };
export function qrShape(code: string): { width: number; path: string };
