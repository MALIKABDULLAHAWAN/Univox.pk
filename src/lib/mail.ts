/**
 * No email provider has been chosen yet. In development the link is printed to
 * the server log; in production nothing is sent and the caller is told so.
 */
export async function sendVerificationLink(email: string, link: string): Promise<boolean> {
  if (process.env.NODE_ENV === 'production') return false;
  console.log(`[dev mail] Verification link for ${email}: ${link}`);
  return true;
}
