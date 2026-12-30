/**
 * Codes go out through a Gmail mailbox when GMAIL_USER and GMAIL_APP_PASSWORD
 * are set. The password is a Google app password, not the account's own.
 * Without them, development prints the code to the server log and production
 * hides the email option.
 *
 * This is the little of SMTP that one plain-text message needs, over TLS.
 */
import { randomUUID } from 'node:crypto';
import type { Duplex } from 'node:stream';
import { connect as tlsConnect } from 'node:tls';

const HOST = 'smtp.gmail.com';
const PORT = 465;
const TIMEOUT_MS = 10_000;

export function mailConfigured() {
  return Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) || process.env.NODE_ENV !== 'production';
}

export type Connect = () => Duplex;

const gmail: Connect = () => tlsConnect({ host: HOST, port: PORT, servername: HOST });

interface Message {
  user: string;
  password: string;
  to: string;
  subject: string;
  text: string;
}

/** Sends one message, or throws saying which step the server refused. */
function deliver({ user, password, to, subject, text }: Message, connect: Connect): Promise<void> {
  // An address holding a line break or bracket could add commands of its own.
  if ([user, to].some((address) => /[\s<>]/.test(address))) return Promise.reject(new Error('Bad address'));

  const body = Buffer.from(text, 'utf8').toString('base64').replace(/.{76}/g, '$&\r\n');
  const message = [
    `From: UniVox PK <${user}>`,
    `To: <${to}>`,
    `Subject: ${subject}`,
    `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`,
    `Message-ID: <${randomUUID()}@${user.split('@')[1] ?? 'univox'}>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    body,
    '.',
  ].join('\r\n');

  // What to say after each reply, and the reply expected before saying it.
  const steps: [name: string, expect: number, say: string][] = [
    ['greeting', 220, 'EHLO univox.pk'],
    ['hello', 250, `AUTH PLAIN ${Buffer.from(`\0${user}\0${password}`).toString('base64')}`],
    ['sign-in', 235, `MAIL FROM:<${user}>`],
    ['sender', 250, `RCPT TO:<${to}>`],
    ['recipient', 250, 'DATA'],
    ['data', 354, message],
    ['message', 250, 'QUIT'],
  ];

  return new Promise((resolve, reject) => {
    const socket = connect();
    let buffered = '';
    let step = 0;
    let done = false;
    const finish = (error?: Error) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (error) {
        socket.destroy();
        reject(error);
      } else {
        socket.end();
        resolve();
      }
    };
    const timer = setTimeout(() => finish(new Error('Mail server timed out')), TIMEOUT_MS);

    socket.setEncoding('utf8');
    socket.on('error', () => finish(new Error('Mail server could not be reached')));
    socket.on('close', () => finish(new Error('Mail server hung up')));
    socket.on('data', (chunk: string) => {
      buffered += chunk;
      // A reply ends at the line with a space after its number; earlier lines have a dash.
      let end: RegExpExecArray | null;
      while (!done && (end = /^(\d{3})(?: [^\n]*)?\n/m.exec(buffered))) {
        buffered = buffered.slice(end.index + end[0].length);
        const [name, expect, say] = steps[step++];
        if (Number(end[1]) !== expect) return finish(new Error(`Mail server answered ${end[1]} at ${name}`));
        socket.write(`${say}\r\n`);
        // Accepted: nothing after this can unsend it.
        if (step === steps.length) return finish();
      }
    });
  });
}

export async function sendCode(to: string, code: string, universityName: string, connect: Connect = gmail): Promise<boolean> {
  const { GMAIL_USER, GMAIL_APP_PASSWORD, NODE_ENV } = process.env;
  if (GMAIL_USER && GMAIL_APP_PASSWORD) {
    try {
      await deliver(
        {
          user: GMAIL_USER.trim(),
          // Google shows the app password in groups of four.
          password: GMAIL_APP_PASSWORD.replace(/\s/g, ''),
          to,
          subject: `${code} is your UniVox PK code`,
          text: `Your code is ${code}\n\nType it on UniVox PK to show that you study at ${universityName}. It works for 10 minutes.\n\nIf you did not ask for this, ignore this message. Nobody can use it without signing in to the account that asked.`,
        },
        connect
      );
      return true;
    } catch (error) {
      console.error((error as Error).message);
      return false;
    }
  }
  if (NODE_ENV === 'production') return false;
  console.log(`[dev mail] Code for ${to}: ${code}`);
  return true;
}
