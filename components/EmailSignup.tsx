'use client'

import { useId, useState, type FormEvent } from 'react'
import { sendGAEvent } from '@next/third-parties/google'
import { FORMSPREE_ENDPOINT } from '@/lib/formspree'
import styles from './EmailSignup.module.css'

// Where signups are posted. Defaults to the Inquire form's Formspree endpoint (lib/formspree.ts);
// put a different URL here to send signups somewhere else.
const FORMSPREE_URL = FORMSPREE_ENDPOINT

// Sent with every signup so it's easy to tell apart from Inquire messages
const FORM_TYPE = 'email-list'
const SUBJECT = 'New email list signup'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type Status = 'idle' | 'invalid' | 'submitting' | 'done' | 'error'

const MESSAGES: Partial<Record<Status, string>> = {
  invalid: 'Please enter a valid email address.',
  done: "Thank you. We'll be in touch.",
  error: 'Something went wrong. Please try again.',
}

interface EmailSignupProps {
  /** Colours for the background it sits on */
  tone?: 'light' | 'dark'
  /** Smaller heading, for the footer */
  compact?: boolean
  /** Centre the heading, text and form */
  centered?: boolean
  className?: string
}

export default function EmailSignup({ tone = 'light', compact = false, centered = false, className }: EmailSignupProps) {
  const id = useId()
  const headingId = `${id}-heading`
  const introId = `${id}-intro`
  const inputId = `${id}-email`
  const statusId = `${id}-status`

  const [email, setEmail] = useState('')
  const [trap, setTrap] = useState('')
  const [status, setStatus] = useState<Status>('idle')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (status === 'submitting') return

    // A filled honeypot means a bot: act as if it worked and send nothing
    if (trap) {
      setStatus('done')
      return
    }

    const value = email.trim()
    if (!EMAIL_PATTERN.test(value)) {
      setStatus('invalid')
      return
    }

    setStatus('submitting')
    try {
      const res = await fetch(FORMSPREE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: value, form_type: FORM_TYPE, _subject: SUBJECT }),
      })
      if (!res.ok) throw new Error(`Formspree responded ${res.status}`)
      setStatus('done')
      setEmail('')
      try {
        sendGAEvent('event', 'sign_up', { method: FORM_TYPE })
      } catch {
        // Analytics must never break the form
      }
    } catch {
      setStatus('error')
    }
  }

  const rootClass = [
    styles.root,
    tone === 'dark' && styles.dark,
    compact && styles.compact,
    centered && styles.center,
    className,
  ].filter(Boolean).join(' ')

  const showsProblem = status === 'invalid' || status === 'error'

  return (
    <section className={rootClass} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.heading}>Join our email list</h2>
      <p id={introId} className={styles.intro}>New works, exhibitions and fairs. Sent occasionally.</p>

      {status !== 'done' && (
        <form className={styles.form} onSubmit={handleSubmit} noValidate aria-describedby={introId}>
          <label htmlFor={inputId} className={styles.srOnly}>Email address</label>
          <input
            id={inputId}
            className={styles.input}
            type="email"
            name="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Email address"
            required
            value={email}
            onChange={e => {
              setEmail(e.target.value)
              if (showsProblem) setStatus('idle')
            }}
            aria-invalid={status === 'invalid' || undefined}
            aria-describedby={showsProblem ? statusId : undefined}
            readOnly={status === 'submitting'}
          />
          <input type="hidden" name="form_type" value={FORM_TYPE} />
          <input type="hidden" name="_subject" value={SUBJECT} />
          <div className={styles.honeypot} aria-hidden="true">
            <label htmlFor={`${id}-trap`}>Leave this field empty</label>
            <input
              id={`${id}-trap`}
              type="text"
              name="_gotcha"
              tabIndex={-1}
              autoComplete="off"
              value={trap}
              onChange={e => setTrap(e.target.value)}
            />
          </div>
          <button type="submit" className={styles.button} disabled={status === 'submitting'} aria-busy={status === 'submitting' || undefined}>
            Subscribe
          </button>
        </form>
      )}

      {/* Always mounted so screen readers announce changes */}
      <p id={statusId} className={styles.status} role="status" aria-live="polite">
        {MESSAGES[status] ?? ''}
      </p>
    </section>
  )
}
