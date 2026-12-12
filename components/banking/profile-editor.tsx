'use client'

import { useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { mutate } from 'swr'
import { Pencil } from 'lucide-react'
import { Avatar } from '@/components/banking/avatar'
import { DefinitionList } from '@/components/banking/ui'
import { ProfilePhotoField } from '@/components/auth/profile-photo-field'
import { FormAlert, TextField } from '@/components/forms/field'
import { ActionButton } from '@/components/forms/submit-button'
import { SESSION_ENDPOINT } from '@/lib/auth'
import { formatDate } from '@/lib/format'
import type { CustomerProfile, DataMode } from '@/lib/types'
import { validateName, validateProfilePhoto } from '@/lib/validation'

type Errors = { firstName?: string | null; lastName?: string | null; photo?: string | null }

function uploadPhoto(file: File, onProgress: (pct: number) => void) {
  // XHR rather than fetch: it is the only browser API that reports upload progress.
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/profile/photo')
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100))
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve()
      let message = 'We couldn’t upload your photo. Please try again.'
      try {
        message = (JSON.parse(xhr.responseText) as { message?: string }).message ?? message
      } catch {}
      reject(new Error(message))
    }
    xhr.onerror = () => reject(new Error('Connection problem while uploading. Please try again.'))
    const body = new FormData()
    body.append('photo', file, file.name)
    xhr.send(body)
  })
}

export function ProfileEditor({ profile, mode }: { profile: CustomerProfile; mode: DataMode }) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [firstName, setFirstName] = useState(profile.firstName)
  const [lastName, setLastName] = useState(profile.lastName)
  const [photo, setPhoto] = useState<File | null>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const fullName = `${profile.firstName} ${profile.lastName}`.trim()
  const live = mode === 'live'

  const cancel = () => {
    setFirstName(profile.firstName)
    setLastName(profile.lastName)
    setPhoto(null)
    setErrors({})
    setFormError(null)
    setEditing(false)
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (saving) return
    setFormError(null)
    setSuccess(null)
    const next: Errors = {
      firstName: validateName(firstName, 'First name'),
      lastName: validateName(lastName, 'Last name'),
      photo: validateProfilePhoto(photo),
    }
    setErrors(next)
    const firstInvalid = (['firstName', 'lastName', 'photo'] as const).find((k) => next[k])
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(firstInvalid === 'photo' ? '#profile-photo-button' : `#profile-${firstInvalid}`)?.focus()
      return
    }

    setSaving(true)
    try {
      const namesChanged = firstName.trim() !== profile.firstName || lastName.trim() !== profile.lastName
      if (namesChanged) {
        const res = await fetch('/api/profile', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ firstName, lastName }),
        })
        const data = (await res.json().catch(() => null)) as { message?: string; fieldErrors?: Errors } | null
        if (!res.ok) {
          if (data?.fieldErrors) setErrors(data.fieldErrors)
          throw new Error(data?.message ?? 'We couldn’t save your changes. Please try again.')
        }
      }
      if (photo) {
        setProgress(0)
        await uploadPhoto(photo, setProgress)
      }
      setPhoto(null)
      setEditing(false)
      setSuccess(namesChanged || photo ? 'Your profile has been updated.' : 'No changes to save.')
      await mutate(SESSION_ENDPOINT)
      router.refresh()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'We couldn’t save your changes. Please try again.')
    } finally {
      setSaving(false)
      setProgress(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {success && <FormAlert tone="success">{success}</FormAlert>}

      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <Avatar photoUrl={profile.photoUrl} name={fullName} className="size-24" />
        <div className="flex flex-1 flex-col gap-1">
          <p className="font-serif text-2xl font-semibold text-foreground">{fullName || 'Your profile'}</p>
          <p className="text-sm text-muted-foreground">{profile.photoUrl ? 'Profile picture on file' : 'No profile picture uploaded'}</p>
        </div>
        {!editing && (
          <ActionButton variant="outline" onClick={() => setEditing(true)} disabled={!live} className="h-11 self-start px-5 sm:self-auto">
            <Pencil className="size-4" aria-hidden="true" />
            Edit profile
          </ActionButton>
        )}
      </div>

      {!live && (
        <FormAlert tone="info" title="Editing unavailable in preview">
          Profile changes can&apos;t be saved until Supabase is connected, so editing is turned off rather than pretending
          to save.
        </FormAlert>
      )}

      {editing ? (
        <form ref={formRef} noValidate onSubmit={onSubmit} className="flex flex-col gap-5 rounded-2xl border border-border p-5">
          {formError && <FormAlert>{formError}</FormAlert>}
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField id="profile-firstName" label="First name" autoComplete="given-name" maxLength={50} value={firstName} onChange={(e) => setFirstName(e.target.value)} error={errors.firstName} />
            <TextField id="profile-lastName" label="Last name" autoComplete="family-name" maxLength={50} value={lastName} onChange={(e) => setLastName(e.target.value)} error={errors.lastName} />
          </div>
          <ProfilePhotoField
            id="profile-photo"
            file={photo}
            error={errors.photo}
            onChange={setPhoto}
            onError={(message) => setErrors((x) => ({ ...x, photo: message }))}
          />
          {progress !== null && (
            <div className="flex flex-col gap-1.5">
              <div
                role="progressbar"
                aria-label="Photo upload progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                className="h-2 overflow-hidden rounded-full bg-secondary"
              >
                <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-xs text-muted-foreground">Uploading photo… {progress}%</p>
            </div>
          )}
          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
            <ActionButton variant="ghost" onClick={cancel} disabled={saving}>
              Cancel
            </ActionButton>
            <ActionButton type="submit" loading={saving} loadingLabel="Saving…">
              Save changes
            </ActionButton>
          </div>
        </form>
      ) : (
        <DefinitionList
          items={[
            { label: 'First name', value: profile.firstName || 'Not set' },
            { label: 'Last name', value: profile.lastName || 'Not set' },
            { label: 'Email address', value: profile.email || 'Not available in preview' },
            { label: 'Member since', value: formatDate(profile.createdAt) },
          ]}
        />
      )}
    </div>
  )
}
