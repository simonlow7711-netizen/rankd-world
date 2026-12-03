import {
  splitTextLinks
} from "@/utils/linkText"


type LinkTextProps = {
  text: string
}


export default function LinkText({
  text
}: LinkTextProps) {

  const parts =
    splitTextLinks(
      text
    )

  return (
    <>
      {
        parts.map(
          (part, index) => {
            const nextPart =
              parts[index + 1]

            if (
              part.type ===
              "url"
            ) {
              return (
                <span
                  key={
                    `${part.value}-${index}`
                  }
                >
                  {
                    index > 0 && (
                      <>
                        <br />
                        <br />
                      </>
                    )
                  }
                  <a
                    href={
                      part.value
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="
                      break-words
                      font-black
                      text-[#FF6B35]
                      underline
                      decoration-[#FF6B35]
                      decoration-2
                      underline-offset-4
                    "
                  >
                    {part.value}
                  </a>
                </span>
              )
            }

            const value =
              nextPart?.type ===
              "url"
                ? part.value.replace(
                    /\s+$/g,
                    ""
                  )
                : part.value

            return (
              <span
                key={
                  `text-${index}`
                }
              >
                {value}
              </span>
            )
          }
        )
      }
    </>
  )

}
