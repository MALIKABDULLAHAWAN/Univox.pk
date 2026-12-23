/** Only paths on this site, so a sign-in link cannot send someone elsewhere. */
export function safeCallbackPath(value: string | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || /[\\\t\r\n]/.test(value)) return '/dashboard';
  return value;
}
