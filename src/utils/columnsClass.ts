export type Columns = 1 | 2 | 3 | 4

export function isValidColumns(value: unknown): boolean {
  return value === undefined || [1, 2, 3, 4].includes(value as number)
}

/** Grid classes for the form element ('' when no columns are requested). The CSS lives in src/sass. */
export function columnsFormClass(columns: Columns | undefined): string {
  return columns
    ? `p-formkit-columns p-formkit-columns-${columns}`
    : ''
}
