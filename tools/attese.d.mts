export const ATTESA_NAVIGAZIONE: number;
export function pazienza<T>(browser: T): T;
export function rifaiSeFermo<T>(compito: () => Promise<T>, volte?: number): Promise<T>;
