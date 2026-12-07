import { NextRequest, NextResponse } from "next/server"

export const maxDuration = 60

const IMGBB_TIMEOUT_MS = 60_000

type ImgBBResponse = {
  success?: boolean
  data?: { url?: string }
  error?: { message?: string }
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.IMGBB_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        { message: "ImgBB API key is missing" },
        { status: 500 }
      )
    }

    const formData = await request.formData()
    const image = formData.get("image")

    if (!(image instanceof File)) {
      return NextResponse.json(
        { message: "Please select an image" },
        { status: 400 }
      )
    }

    if (!image.type.startsWith("image/")) {
      return NextResponse.json(
        { message: "Only image files are allowed" },
        { status: 400 }
      )
    }

    if (image.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { message: "Image must be smaller than 5 MB" },
        { status: 400 }
      )
    }

    const uploadData = new FormData()
    uploadData.append("image", image)

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        body: uploadData,
        signal: AbortSignal.timeout(IMGBB_TIMEOUT_MS),
      }
    )

    const body = await response.text()
    let result: ImgBBResponse | null = null

    try {
      result = JSON.parse(body) as ImgBBResponse
    } catch {
      result = null
    }

    if (!response.ok || !result?.success) {
      const upstreamUnavailable = result === null && response.status >= 500

      return NextResponse.json(
        {
          message: upstreamUnavailable
            ? "Image hosting (ImgBB) is temporarily unavailable. Please try again later."
            : result?.error?.message || "Image upload failed",
        },
        { status: upstreamUnavailable ? 502 : 400 }
      )
    }

    if (!result.data?.url) {
      return NextResponse.json(
        { message: "Image upload failed" },
        { status: 502 }
      )
    }

    return NextResponse.json({
      success: true,
      imageUrl: result.data.url,
    })
  } catch (error) {
    console.error("ImgBB upload error:", error)

    const timedOut =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError")

    return NextResponse.json(
      {
        message: timedOut
          ? "Image hosting timed out. Please try again with a smaller image."
          : "Something went wrong while uploading",
      },
      { status: 502 }
    )
  }
}
