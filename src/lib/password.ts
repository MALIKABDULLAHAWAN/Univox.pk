export function passwordProblems(password: string): string[] {
  const problems: string[] = [];
  if (password.length < 8) problems.push('At least 8 characters');
  if (!/\d/.test(password)) problems.push('At least one number');
  // bcrypt ignores everything after 72 bytes.
  if (new TextEncoder().encode(password).length > 72) problems.push('At most 72 characters');
  return problems;
}
