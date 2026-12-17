import {
  createClient
} from "@supabase/supabase-js"

import {
  NextRequest
} from "next/server"


export const revalidate =
  2592000


const BUCKET =
  "photo-rankd"

const ALLOWED_PREFIX =
  `${BUCKET}/`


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

  return path.slice(
    ALLOWED_PREFIX.length
  )

}


function storageClient() {

  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL

  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (
    !url ||
    !key
  ) {
    return null
  }

  return createClient(
    url,
    key,
    {
      auth: {
        persistSession:
          false,
        autoRefreshToken:
          false
      }
    }
  )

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

  const supabase =
    storageClient()

  if (
    !objectPath ||
    !supabase
  ) {

    return new Response(
      "Not found",
      {
        status:
          404
      }
    )

  }

  const {
    data,
    error
  } =
    await supabase
      .storage
      .from(
        BUCKET
      )
      .download(
        objectPath
      )

  if (
    error ||
    !data
  ) {

    return new Response(
      "Not found",
      {
        status:
          404
      }
    )

  }

  return new Response(
    data,
    {
      status:
        200,
      headers: {
        "Content-Type":
          data.type ||
          "image/jpeg",
        "Cache-Control":
          "public, s-maxage=2592000, stale-while-revalidate=86400"
      }
    }
  )

}
