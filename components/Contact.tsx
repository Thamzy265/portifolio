'use client';

import { useRef, useState, type FormEvent } from 'react';
import type { Bio } from '@/lib/content';
import Icon from './Icon';

// Netlify Forms: public/__forms.html declares the same form and fields so the
// build-time parser detects them; this form POSTs to it. Submissions appear in
// the Netlify dashboard under Forms.

type Field = 'name' | 'email' | 'message';
type Errors = Partial<Record<Field, string>>;
type Status = 'idle' | 'sending' | 'sent' | 'failed';

/** A POST with no answer by then counts as failed, so "Sending…" never hangs. */
export const SEND_TIMEOUT_MS = 15_000;

/**
 * An abort signal that fires after ms. AbortSignal.timeout is missing on
 * Safari/iOS before 16, so fall back to a controller and a timer; done() clears it.
 */
function timeoutSignal(ms: number): { signal: AbortSignal; done: () => void } {
  if (typeof AbortSignal.timeout === 'function') return { signal: AbortSignal.timeout(ms), done: () => {} };
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  return { signal: c.signal, done: () => clearTimeout(t) };
}

const IDS: Record<Field, string> = { name: 'f-name', email: 'f-email', message: 'f-msg' };
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

function validate(v: Record<Field, string>): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = 'Enter your name';
  if (!isEmail(v.email.trim())) e.email = 'Enter an email like name@example.com';
  if (!v.message.trim()) e.message = 'Write a message';
  return e;
}

export default function Contact({ bio }: { bio: Bio }) {
  const [values, setValues] = useState<Record<Field, string>>({ name: '', email: '', message: '' });
  const [botField, setBotField] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>('idle');
  const form = useRef<HTMLFormElement>(null);

  const set = (f: Field) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [f]: e.target.value }));
    if (errors[f]) setErrors((x) => ({ ...x, [f]: undefined }));
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (botField) return; // honeypot: bots get silence
    const found = validate(values);
    setErrors(found);
    const first = (Object.keys(IDS) as Field[]).find((f) => found[f]);
    if (first) {
      form.current?.querySelector<HTMLElement>(`#${IDS[first]}`)?.focus();
      return;
    }
    setStatus('sending');
    const timeout = timeoutSignal(SEND_TIMEOUT_MS);
    try {
      const res = await fetch('/__forms.html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          'form-name': 'contact',
          'bot-field': botField,
          name: values.name.trim(),
          email: values.email.trim(),
          message: values.message.trim(),
        }).toString(),
        signal: timeout.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus('sent');
      setValues({ name: '', email: '', message: '' });
    } catch {
      // Network error, HTTP error or timeout. The form keeps what was typed, so nothing is lost.
      setStatus('failed');
    } finally {
      timeout.done();
    }
  }

  const fieldProps = (f: Field) => ({
    id: IDS[f],
    name: f,
    value: values[f],
    onChange: set(f),
    'aria-invalid': errors[f] ? true : undefined,
    'aria-describedby': errors[f] ? `${IDS[f]}-error` : undefined,
  });
  const error = (f: Field) =>
    errors[f] ? (
      <p className="field-error" id={`${IDS[f]}-error`}>
        {errors[f]}
      </p>
    ) : null;

  return (
    <section className="below contact" id="contact" aria-labelledby="contact-h">
      <div className="wrap contact-grid">
        <div>
          <h2 id="contact-h">{bio.contact.title}</h2>
          <p className="intro">{bio.contact.intro}</p>
          <a className="big-email" href={`mailto:${bio.email}`}>
            {bio.email}
          </a>
          <div className="links">
            <a className="btn btn--ink" href={bio.linkedin} target="_blank" rel="noopener noreferrer">
              <Icon name="li" />
              LinkedIn<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a className="btn" href={bio.github} target="_blank" rel="noopener noreferrer">
              <Icon name="gh" />
              GitHub<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a className="btn" href={bio.cv} download>
              <Icon name="down" />
              Download CV
            </a>
          </div>
          <p className="where">{bio.contact.where}</p>
        </div>
        <form
          ref={form}
          className="form"
          name="contact"
          method="POST"
          data-netlify="true"
          netlify-honeypot="bot-field"
          onSubmit={onSubmit}
          noValidate
        >
          <input type="hidden" name="form-name" value="contact" />
          <p className="hp" aria-hidden="true">
            <label>
              Don&apos;t fill this out:{' '}
              <input name="bot-field" tabIndex={-1} autoComplete="off" value={botField} onChange={(e) => setBotField(e.target.value)} />
            </label>
          </p>
          <div className="two">
            <div>
              <label htmlFor={IDS.name}>Name</label>
              <input type="text" autoComplete="name" required {...fieldProps('name')} />
              {error('name')}
            </div>
            <div>
              <label htmlFor={IDS.email}>Email</label>
              <input type="email" autoComplete="email" required {...fieldProps('email')} />
              {error('email')}
            </div>
          </div>
          <div>
            <label htmlFor={IDS.message}>Message</label>
            <textarea required placeholder="Tell me about your project, timeline, or what's on your mind" {...fieldProps('message')} />
            {error('message')}
          </div>
          <div>
            <button className="btn btn--ink" type="submit" disabled={status === 'sending'}>
              <Icon name="send" />
              {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
          </div>
          <p className="form-status" role="status" data-kind={status === 'failed' ? 'error' : 'ok'}>
            {status === 'sent' && 'Thanks — I’ll get back to you soon.'}
            {status === 'failed' && 'Something went wrong sending your message. Please email me directly instead.'}
          </p>
        </form>
      </div>
    </section>
  );
}
