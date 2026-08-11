import { readFile, realpath } from "node:fs/promises"
import { dirname, extname, join } from "node:path"

export const runtime = "nodejs"

const audioTypes: Record<string, string> = {
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".flac": "audio/flac",
  ".aac": "audio/aac",
  ".m4a": "audio/mp4",
  ".mp4": "audio/mp4",
  ".webm": "audio/webm",
}

export async function GET(_request: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params
  if (!/^\d+_[a-zA-Z0-9._-]+$/.test(filename)) {
    return new Response(null, { status: 404 })
  }

  try {
    const uploadDir = await realpath(join(process.cwd(), "public", "uploads"))
    const filePath = await realpath(join(uploadDir, filename))
    if (dirname(filePath) !== uploadDir) return new Response(null, { status: 404 })

    const bytes = await readFile(filePath)
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": audioTypes[extname(filename).toLowerCase()] ?? "application/octet-stream",
        "Content-Length": String(bytes.length),
        "Cache-Control": "no-store",
        "Accept-Ranges": "none",
      },
    })
  } catch (error) {
    if (error instanceof Error && "code" in error && ["ENOENT", "ENOTDIR", "EISDIR"].includes(String(error.code))) {
      return new Response(null, { status: 404 })
    }
    throw error
  }
}
