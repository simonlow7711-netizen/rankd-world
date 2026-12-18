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

  if(
    !trimmedLine &&
    !hasClip
  ){

    return null

  }

  return (

    <div
      className="
        mt-8
        max-w-2xl
      "
    >

      <p
        className="
          text-[10px]
          font-black
          uppercase
          tracking-[0.18em]
          text-black/45
        "
      >
        The take
      </p>

      {
        trimmedLine && (
          <p
            className="
              mt-2
              text-xl
              font-black
              italic
              leading-snug
              tracking-[-0.03em]
              md:text-2xl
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
                mt-4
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
