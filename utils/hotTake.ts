export const HOT_TAKE_WORD_LIMIT =
  7

export const HOT_TAKE_CLIP_MS =
  7000


export function hotTakeWords(
  value:string
){

  const trimmed =
    value.trim()

  if(
    !trimmed
  ){

    return []

  }

  return trimmed.split(
    /\s+/
  )

}


export function hotTakeLineValid(
  value:string
){

  return hotTakeWords(
    value
  ).length <= HOT_TAKE_WORD_LIMIT

}
