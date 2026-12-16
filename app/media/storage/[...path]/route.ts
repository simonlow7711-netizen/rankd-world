import {
  NextRequest
} from "next/server"


export const revalidate =
  2592000


const ALLOWED_PREFIX =
  "photo-rankd/"


function storageObjectPath(
  parts: string[]
) {

  const path =
    parts
      .map(
        part =>
          decodeURIComponent(
            part
          )
      )
      .join(
        "/"
      )
      .replace(
        /^\/+/,
        ""
      )

  if (
    !path.startsWith(
      ALLOWED_PREFIX
    ) ||
    path.includes(
      ".."
    )
  ) {
    return null
  }

  return path

}


export async function GET(
  _request: NextRequest,
  context: {
    params: Promise<{
      path: string[]
    }>
  }
) {

  const {
    path: parts
  } =
    await context.params

  const objectPath =
    storageObjectPath(
      parts
    )

  const origin =
    process.env.NEXT_PUBLIC_SUPABASE_URL

  if (
    !objectPath ||
    !origin
  ) {

    return new Response(
      "Not found",
      {
        status:
          404
      }
    )

  }

  const upstream =
    await fetch(
      `${origin}/storage/v1/object/public/${objectPath}`,
      {
        next: {
          revalidate:
            2592000
        }
      }
    )

  if (
    !upstream.ok
  ) {

    return new Response(
      "Not found",
      {
        status:
          404
      }
    )

  }

  const contentType =
    upstream.headers.get(
      "content-type"
    ) ||
    "application/octet-stream"

  return new Response(
    upstream.body,
    {
      status:
        200,
      headers: {
        "Content-Type":
          contentType,
        "Cache-Control":
          "public, s-maxage=2592000, stale-while-revalidate=86400"
      }
    }
  )

}
