'use client'

import { useRef, useState, type FormEvent } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { FieldShell, SelectField, TextField } from '@/components/forms/field'
import { validateEmail, validateName } from '@/lib/validation'

const TOPICS = ['Opening an account', 'Online banking help', 'Home or auto loans', 'Business banking', 'Something else']

type Errors = Partial<Record<'name' | 'email' | 'topic' | 'message', string | null>>

export function ContactForm() {
  const [values, setValues] = useState({ name: '', email: '', topic: '', message: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [sent, setSent] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const set = (key: keyof typeof values) => (value: string) => {
    setValues((v) => ({ ...v, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: null }))
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const message = values.message.trim()
    const next: Errors = {
      name: validateName(values.name, 'Name'),
      email: validateEmail(values.email),
      topic: values.topic ? null : 'Choose a topic so we can route your message.',
      message: !message ? 'Tell us how we can help.' : message.length < 20 ? 'Please add a little more detail (20+ characters).' : message.length > 1500 ? 'Keep messages under 1,500 characters.' : null,
    }
    setErrors(next)
    const firstInvalid = (Object.keys(next) as (keyof Errors)[]).find((k) => next[k])
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`#contact-${firstInvalid}`)?.focus()
      return
    }
    setSent(values.name.trim().split(' ')[0])
  }

  if (sent) {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-card p-8">
        <CheckCircle2 className="size-8 text-primary" aria-hidden="true" />
        <h2 className="font-serif text-2xl font-semibold">Your message passed every check</h2>
        <p className="leading-relaxed text-muted-foreground">
          Thanks, {sent}. Vintage Bridge
        </p>
        <button
          type="button"
          onClick={() => {
            setValues({ name: '', email: '', topic: '', message: '' })
            setSent(null)
          }}
          className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          Send another message
        </button>
      </div>
    )
  }

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 sm:p-7 lg:p-8">
      <div className="flex flex-col gap-1">
        <h2 className="font-serif text-2xl font-semibold">Send us a message</h2>
        <p className="text-sm text-muted-foreground">Messages are validated.</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField id="contact-name" label="Full name" autoComplete="name" value={values.name} onChange={(e) => set('name')(e.target.value)} error={errors.name} />
        <TextField id="contact-email" label="Email" type="email" autoComplete="email" value={values.email} onChange={(e) => set('email')(e.target.value)} error={errors.email} />
      </div>
      <SelectField id="contact-topic" label="Topic" value={values.topic} onChange={(e) => set('topic')(e.target.value)} error={errors.topic}>
        <option value="">Select a topic</option>
        {TOPICS.map((t) => (
          <option key={t}>{t}</option>
        ))}
      </SelectField>
      <FieldShell id="contact-message" label="How can we help?" error={errors.message} hint="Please don't include account numbers or passwords.">
        <textarea
          id="contact-message"
          rows={5}
          value={values.message}
          onChange={(e) => set('message')(e.target.value)}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? 'contact-message-error' : 'contact-message-hint'}
          className="w-full rounded-lg border border-input bg-card px-3.5 py-3 text-base leading-relaxed focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/20 aria-invalid:border-destructive"
        />
      </FieldShell>
      <button type="submit" className="w-full rounded-full sm:w-auto sm:self-start bg-primary px-7 py-3.5 font-semibold text-primary-foreground hover:bg-primary/90">
        Send message
      </button>
    </form>
  )
}
