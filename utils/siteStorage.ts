const PUBLIC_OBJECT =
  /\/storage\/v1\/object\/public\/(photo-rankd\/.+)$/


export const SITE_STORAGE_PREFIX =
  "/media/storage/"


const HOSTED_PHOTO_RANKD_IDS =
  new Set([
    "c08cfbd3-4a9f-4286-85c0-5daa4cff737b",
    "b879a721-911c-45cf-b1b5-65461fff9dd7",
    "7819d2a1-981e-48cf-8ddc-9d8bbc4a0267",
    "cccb294a-3c4b-43f5-a3e4-af82dcd4206a"
  ])


export function photoRankdImageSrc(
  id: string,
  storageUrl?: string | null
) {

  if (
    HOSTED_PHOTO_RANKD_IDS.has(
      id
    )
  ) {
    return `/photo-rankd/${id}.jpg`
  }

  return siteStorageSrc(
    storageUrl
  ) ||
    `/photo-rankd/${id}.jpg`

}


export function siteStorageSrc(
  url?: string | null
) {

  if (!url) {
    return url
  }

  if (
    url.startsWith(
      SITE_STORAGE_PREFIX
    ) ||
    url.startsWith(
      "/photo-rankd/"
    )
  ) {
    return url
  }

  try {

    const path =
      new URL(
        url
      )
        .pathname
        .match(
          PUBLIC_OBJECT
        )
        ?.[
          1
        ]

    if (!path) {
      return url
    }

    return `${SITE_STORAGE_PREFIX}${path}`

  } catch {

    return url

  }

}
