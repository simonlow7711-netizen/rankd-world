import {
  NextRequest
} from "next/server"

import {
  createSupabaseAdminClient
} from "@/utils/supabaseAdmin"


export const revalidate =
  0


const BUCKET =
  "rankd-hot-takes"


export async function GET(
  _request:NextRequest,
  context:{
    params:Promise<{
      id:string
    }>
  }
){

  const {
    id
  } =
    await context.params

  if(
    !id
    ||
    id.includes(
      ".."
    )
    ||
    id.includes(
      "/"
    )
  ){

    return new Response(
      "Not found",
      {
        status:
          404
      }
    )

  }

  const supabase =
    createSupabaseAdminClient()

  if(
    !supabase
  ){

    return new Response(
      "Not found",
      {
        status:
          404
      }
    )

  }

  const {
    data:ranking,
    error:rankingError
  } =
    await supabase
      .from(
        "rankings"
      )
      .select(
        "hot_take_media_path, source_type"
      )
      .eq(
        "id",
        id
      )
      .single()

  const path =
    ranking?.hot_take_media_path?.trim()

  if(
    rankingError
    ||
    ranking?.source_type !== "hot_take"
    ||
    !path
    ||
    path.includes(
      ".."
    )
  ){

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
        path
      )

  if(
    error
    ||
    !data
  ){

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
          "video/webm",
        "Cache-Control":
          "private, no-store"
      }
    }
  )

}
