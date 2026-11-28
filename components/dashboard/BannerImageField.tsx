"use client"

import Image from "next/image"
import { useEffect, useRef, useState, type ChangeEvent } from "react"
import { ImagePlus, Trash, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldContent,
  FieldError,
  FieldTitle,
} from "@/components/ui/field"

type BannerImageFieldProps = {
  error?: string
  onChange: (file: File | null) => void
}

export function BannerImageField({ error, onChange }: BannerImageFieldProps) {
  const [preview, setPreview] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!preview) {
      return
    }

    return () => URL.revokeObjectURL(preview)
  }, [preview])

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null

    setPreview(file ? URL.createObjectURL(file) : null)
    onChange(file)
  }

  const handleRemove = () => {
    setPreview(null)
    onChange(null)

    if (inputRef.current) {
      inputRef.current.value = ""
    }
  }

  return (
    <Field>
      <FieldTitle>Banner image</FieldTitle>

      <FieldContent className="gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          tabIndex={-1}
          onChange={handleChange}
        />

        {preview ? (
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-muted">
            <Image
              src={preview}
              alt="Banner preview"
              width={960}
              height={540}
              unoptimized
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 text-muted-foreground transition-colors hover:border-foreground/25 hover:bg-muted/50"
          >
            <ImagePlus className="size-8" />
            <span className="text-sm font-medium">Upload a banner image</span>
            <span className="text-xs">JPG, PNG or WebP, up to 5 MB</span>
          </button>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
          >
            <Upload />
            {preview ? "Change image" : "Choose image"}
          </Button>

          {preview && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRemove}
            >
              <Trash />
              Remove
            </Button>
          )}
        </div>

        <FieldError>{error}</FieldError>
      </FieldContent>
    </Field>
  )
}
