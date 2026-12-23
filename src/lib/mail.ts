/**
 * Verification mail goes through Brevo when BREVO_API_KEY and MAIL_FROM are set.
 * Without them, development prints the link to the server log and production
 * sends nothing, so students use the card check instead.
 */
export function mailConfigured() {
  return Boolean(process.env.BREVO_API_KEY && process.env.MAIL_FROM) || process.env.NODE_ENV !== 'production';
}

export async function sendVerificationLink(email: string, link: string): Promise<boolean> {
  const { BREVO_API_KEY, MAIL_FROM, NODE_ENV } = process.env;
  if (BREVO_API_KEY && MAIL_FROM) {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': BREVO_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: { email: MAIL_FROM, name: 'UniVox PK' },
        to: [{ email }],
        subject: 'Confirm your university email',
        textContent: `Open this link within 24 hours to confirm you study at this university:\n\n${link}\n\nIf you did not ask for this, ignore this message.`,
      }),
    });
    if (!response.ok) console.error(`Mail provider answered ${response.status}`);
    return response.ok;
  }
  if (NODE_ENV === 'production') return false;
  console.log(`[dev mail] Verification link for ${email}: ${link}`);
  return true;
}
