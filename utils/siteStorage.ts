const PUBLIC_OBJECT =
  /\/storage\/v1\/object\/public\/(photo-rankd\/.+)$/


export const SITE_STORAGE_PREFIX =
  "/media/storage/"


export function siteStorageSrc(
  url?: string | null
) {

  if (!url) {
    return url
  }

  if (
    url.startsWith(
      SITE_STORAGE_PREFIX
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
