'use client'

import { useEffect, useRef, useState, type DragEvent } from 'react'
import { AlertCircle, Camera, RefreshCw, Trash2, UserRound } from 'lucide-react'
import { PROFILE_PHOTO_TYPES, validateProfilePhoto } from '@/lib/validation'
import { cn } from '@/lib/utils'

interface ProfilePhotoFieldProps {
  id: string
  file: File | null
  error?: string | null
  onChange: (file: File | null) => void
  onError: (message: string | null) => void
}

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`
}

export function ProfilePhotoField({ id, file, error, onChange, onError }: ProfilePhotoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!file) {
      setPreview(null)
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const accept = (candidate: File | undefined) => {
    if (!candidate) return
    const problem = validateProfilePhoto(candidate)
    if (problem) {
      onError(problem)
      setStatus('')
      return
    }
    onError(null)
    onChange(candidate)
    setStatus(file ? 'Photo changed.' : 'Photo added.')
  }

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(false)
    accept(e.dataTransfer.files?.[0])
  }

  const remove = () => {
    onChange(null)
    onError(null)
    setStatus('Photo removed.')
    requestAnimationFrame(() => document.getElementById(`${id}-button`)?.focus())
  }

  const describedBy = [error ? `${id}-error` : `${id}-hint`].join(' ')

  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={describedBy}>
      <legend className="text-sm font-medium text-foreground">
        Profile picture <span className="ml-1 font-normal text-muted-foreground">(optional)</span>
      </legend>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed p-5 text-center transition-colors sm:flex-row sm:text-left',
          dragging ? 'border-primary bg-secondary/70' : error ? 'border-destructive/50' : 'border-border',
        )}
      >
        <div className="relative size-20 shrink-0 overflow-hidden rounded-full border border-border bg-secondary">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
            <img
              src={preview}
              alt="Preview of your selected profile picture"
              className="size-full object-cover"
              onError={() => {
                onChange(null)
                onError('We couldn’t read that image. Try a different photo.')
              }}
            />
          ) : (
            <UserRound className="absolute inset-0 m-auto size-9 text-muted-foreground" aria-hidden="true" />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {file ? (
            <p className="min-w-0 text-sm">
              <span className="block truncate font-medium text-foreground">{file.name}</span>
              <span className="text-muted-foreground">{formatSize(file.size)}</span>
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Add a profile picture for your dashboard. Drag one here or choose from your device.
            </p>
          )}

          <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
            <button
              id={`${id}-button`}
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-input bg-card px-4 text-sm font-semibold text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/25"
            >
              {file ? <RefreshCw className="size-4" aria-hidden="true" /> : <Camera className="size-4" aria-hidden="true" />}
              {file ? 'Change photo' : 'Choose photo'}
            </button>
            {file && (
              <button
                type="button"
                onClick={remove}
                className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold text-destructive hover:bg-destructive/5 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-destructive/20"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Remove
              </button>
            )}
          </div>
        </div>

        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={PROFILE_PHOTO_TYPES.join(',')}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            accept(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </div>

      {error ? (
        <p id={`${id}-error`} role="alert" className="flex items-start gap-1.5 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : (
        <p id={`${id}-hint`} className="text-xs leading-relaxed text-muted-foreground">
          JPG, JPEG, PNG, or WebP, up to 5 MB.
        </p>
      )}
      <p className="sr-only" aria-live="polite">
        {status}
      </p>
    </fieldset>
  )
}
