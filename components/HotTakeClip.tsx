"use client"


type HotTakeClipProps = {
  rankingId: string
  line?: string | null
  hasClip?: boolean
}


export default function HotTakeClip({
  rankingId,
  line,
  hasClip = false
}: HotTakeClipProps) {

  const trimmedLine =
    line?.trim() ??
    ""

  return (

    <div
      className="
        mt-3
        text-left
      "
    >

      {
        trimmedLine && (
          <p
            className="
              text-sm
              font-medium
              italic
              leading-relaxed
              text-black/65
              md:text-base
            "
          >
            {trimmedLine}
          </p>
        )
      }

      {
        hasClip && (
          <>

            <button
              type="button"
              popoverTarget={
                `hot-take-clip-${rankingId}`
              }
              className="
                mt-3
                rounded-full
                border
                border-black
                bg-transparent
                px-4
                py-2
                text-xs
                font-black
              "
            >
              Play 7s clip
            </button>

            <div
              id={
                `hot-take-clip-${rankingId}`
              }
              popover="auto"
              className="
                m-auto
                max-w-sm
                rounded-[28px]
                border
                border-black
                bg-[#F7F4EE]
                p-4
              "
            >

              <video
                src={
                  `/media/hot-take/${rankingId}`
                }
                controls
                playsInline
                preload="none"
                className="
                  w-full
                  rounded-[18px]
                "
              />

            </div>

          </>
        )
      }

    </div>

  )

}
