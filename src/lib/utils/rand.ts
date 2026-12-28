const randChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789' as const;
const randCharsLength = randChars.length;

// Bytes from here up would favour the first characters, so they are discarded.
const byteLimit = 256 - (256 % randCharsLength);

export function randStr(length: number) {
  let result = '';

  const bytes = new Uint8Array(64);
  while (result.length < length) {
    crypto.getRandomValues(bytes);
    for (const byte of bytes) {
      if (byte < byteLimit && result.length < length) result += randChars[byte % randCharsLength];
    }
  }

  return result;
}
