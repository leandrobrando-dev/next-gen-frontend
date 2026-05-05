declare module 'json-stable-stringify' {
  function stringify(obj: unknown, opts?: { cmp?: (a: { key: string; value: unknown }, b: { key: string; value: unknown }) => number; cycles?: boolean; replacer?: (key: string, value: unknown) => unknown; space?: string | number }): string;
  export = stringify;
}
