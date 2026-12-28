export function calculateStringEntropy(value: string): number {
  const uniqueChars = new Set(value);
  const length = value.length;
  const uniqueLength = uniqueChars.size;

  // Equivalent to log2(uniqueLength ** length), but without overflowing to Infinity for long strings.
  if (uniqueLength === 0) return 0;
  return length * Math.log2(uniqueLength);
}
