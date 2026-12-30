/**
 * Codes and reset links go out through Brevo when BREVO_API_KEY and MAIL_FROM are set. MAIL_FROM
 * is any sender verified in Brevo, so moving to an address on our own domain is
 * only a settings change. Without them, development prints the code to the
 * server log and production hides the email option.
 */
export function mailConfigured() {
  return Boolean(process.env.BREVO_API_KEY && process.env.MAIL_FROM) || process.env.NODE_ENV !== 'production';
}

export type Post = (url: string, init: RequestInit) => Promise<{ ok: boolean; status: number }>;

type Mail = { to: string; subject: string; text: string; devLine: string };

async function deliver({ to, subject, text, devLine }: Mail, post: Post): Promise<boolean> {
  const { BREVO_API_KEY, MAIL_FROM, NODE_ENV } = process.env;
  if (BREVO_API_KEY && MAIL_FROM) {
    try {
      const response = await post('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'api-key': BREVO_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender: { email: MAIL_FROM, name: 'UniVox PK' },
          to: [{ email: to }],
          subject,
          textContent: text,
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) console.error(`Mail provider answered ${response.status}`);
      return response.ok;
    } catch {
      console.error('Mail provider could not be reached');
      return false;
    }
  }
  if (NODE_ENV === 'production') return false;
  console.log(`[dev mail] ${devLine}`);
  return true;
}

export const sendCode = (to: string, code: string, universityName: string, post: Post = fetch) =>
  deliver(
    {
      to,
      subject: `${code} is your UniVox PK code`,
      text: `Your code is ${code}\n\nType it on UniVox PK to show that you study at ${universityName}. It works for 10 minutes.\n\nIf you did not ask for this, ignore this message. Nobody can use it without signing in to the account that asked.`,
      devLine: `Code for ${to}: ${code}`,
    },
    post
  );

export const sendResetLink = (to: string, link: string, post: Post = fetch) =>
  deliver(
    {
      to,
      subject: 'Set a new UniVox PK password',
      text: `Open this link to set a new password. It works once, for 30 minutes.\n\n${link}\n\nIf you did not ask for this, ignore this message. Your password stays as it is.`,
      devLine: `Reset link for ${to}: ${link}`,
    },
    post
  );
