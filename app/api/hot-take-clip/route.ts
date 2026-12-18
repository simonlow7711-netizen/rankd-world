import {
  NextRequest,
  NextResponse
} from "next/server"

import {
  createSupabaseAdminClient
} from "@/utils/supabaseAdmin"

import {
  createSupabaseServerClient
} from "@/utils/supabaseServer"


const BUCKET =
  "rankd-hot-takes"

const MAX_BYTES =
  8 * 1024 * 1024


function clipExtension(
  type:string
){

  if(
    type.includes(
      "mp4"
    )
  ){

    return "mp4"

  }

  if(
    type.includes(
      "ogg"
    )
  ){

    return "ogg"

  }

  return "webm"

}


export async function POST(
  request:NextRequest
){

  const admin =
    createSupabaseAdminClient()

  const supabase =
    await createSupabaseServerClient()

  if(
    !admin
  ){

    return NextResponse.json(
      {
        error:
          "Unavailable"
      },
      {
        status:
          500
      }
    )

  }

  const {
    data:{
      user
    }
  } =
    await supabase.auth.getUser()

  if(
    !user
  ){

    return NextResponse.json(
      {
        error:
          "Sign in required"
      },
      {
        status:
          401
      }
    )

  }

  const form =
    await request.formData()

  const rankingId =
    String(
      form.get(
        "rankingId"
      ) ??
      ""
    ).trim()

  const file =
    form.get(
      "file"
    )

  if(
    !rankingId
    ||
    !(
      file instanceof File
    )
    ||
    file.size === 0
    ||
    file.size > MAX_BYTES
  ){

    return NextResponse.json(
      {
        error:
          "Invalid clip"
      },
      {
        status:
          400
      }
    )

  }

  const {
    data:ranking,
    error:rankingError
  } =
    await admin
      .from(
        "rankings"
      )
      .select(
        "id, user_id, source_type"
      )
      .eq(
        "id",
        rankingId
      )
      .single()

  if(
    rankingError
    ||
    !ranking
    ||
    ranking.source_type !== "hot_take"
    ||
    ranking.user_id !== user.id
  ){

    return NextResponse.json(
      {
        error:
          "Not found"
      },
      {
        status:
          404
      }
    )

  }

  const type =
    file.type ||
    "video/webm"

  const path =
    `${rankingId}/clip.${clipExtension(type)}`

  const buffer =
    Buffer.from(
      await file.arrayBuffer()
    )

  const {
    error:uploadError
  } =
    await admin
      .storage
      .from(
        BUCKET
      )
      .upload(
        path,
        buffer,
        {
          contentType:
            type,
          upsert:
            true
        }
      )

  if(
    uploadError
  ){

    console.error(
      "HOT TAKE CLIP UPLOAD ERROR",
      uploadError
    )

    return NextResponse.json(
      {
        error:
          "Upload failed"
      },
      {
        status:
          500
      }
    )

  }

  const {
    error:updateError
  } =
    await admin
      .from(
        "rankings"
      )
      .update(
        {
          hot_take_media_path:
            path
        }
      )
      .eq(
        "id",
        rankingId
      )

  if(
    updateError
  ){

    console.error(
      "HOT TAKE CLIP PATH ERROR",
      updateError
    )

    return NextResponse.json(
      {
        error:
          "Upload failed"
      },
      {
        status:
          500
      }
    )

  }

  return NextResponse.json(
    {
      path
    }
  )

}
