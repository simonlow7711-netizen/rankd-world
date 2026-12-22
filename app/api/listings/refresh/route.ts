import {
  revalidatePath,
  revalidateTag
} from "next/cache"

import {
  NextResponse
} from "next/server"


export const dynamic =
  "force-dynamic"


export async function POST() {

  revalidateTag(
    "rankings",
    {
      expire: 0
    }
  )

  revalidatePath(
    "/explore"
  )

  revalidatePath(
    "/"
  )

  return NextResponse.json(
    {
      ok: true
    }
  )

}
