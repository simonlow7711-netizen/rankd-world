type RankdMarkProps = {
  variant?: "rankd" | "rerankd" | "uprankd" | "hottake"
  color?: string
  size?: "sm" | "md" | "lg" | "xl"
  playKey?: number
}


export default function RankdMark({
  variant = "rankd",
  color = "#FF6B35",
  size = "md",
  playKey = 0
}: RankdMarkProps) {

  const isRerankd =
    variant === "rerankd"

  const isUprankd =
    variant === "uprankd"

  const isHottake =
    variant === "hottake"

  const isWordMark =
    isUprankd ||
    isHottake

  const glyph =
    size === "sm"
      ? "text-[1.2rem]"
      : size === "xl"
        ? "text-[5.25rem] sm:text-[6rem]"
        : size === "lg"
          ? "text-[4.25rem] sm:text-[4.75rem]"
          : "text-[3.4rem] sm:text-[3.75rem]"

  const frame =
    size === "sm"
      ? isHottake
        ? "h-9 px-0.5"
        : isUprankd
          ? "h-8 min-w-[4.85rem] px-0.5"
          : "h-5 w-5"
      : size === "xl"
        ? isHottake
          ? "h-[6.25rem] sm:h-[7.25rem] px-1"
          : isUprankd
            ? "h-20 min-w-[13.5rem] px-1"
            : "h-20 w-20"
        : size === "lg"
          ? isHottake
            ? "h-[4.75rem] px-1"
            : isUprankd
              ? "h-16 min-w-[11rem] px-1"
              : "h-16 w-16 sm:h-[4.5rem] sm:w-[4.5rem]"
          : isHottake
            ? "h-14 px-1"
            : isUprankd
              ? "h-12 min-w-[8.5rem] px-1"
              : "h-14 w-14 sm:h-16 sm:w-16"

  const word =
    size === "sm"
      ? "text-[15px]"
      : size === "xl"
        ? isHottake
          ? "text-5xl sm:text-6xl"
          : "text-5xl"
        : size === "lg"
          ? isHottake
            ? "text-4xl sm:text-5xl"
            : "text-4xl"
          : isHottake
            ? "text-2xl sm:text-3xl"
            : "text-2xl"

  const shadow =
    size === "sm"
      ? "text-[2.75rem]"
      : size === "xl"
        ? "text-[7rem] sm:text-[8.25rem]"
        : size === "lg"
          ? "text-[5.5rem]"
          : "text-[5rem]"

  return (
    <span
      className={`
        relative
        inline-flex
        shrink-0
        items-center
        justify-center
        ${frame}
      `}
      aria-hidden="true"
    >

      {
        isWordMark && (
          <>
            <span
              key={playKey}
              className={`
                pointer-events-none
                absolute
                left-1/2
                top-1/2
                -translate-x-1/2
                -translate-y-1/2
                select-none
                overflow-visible
                font-black
                leading-none
                tracking-[-0.16em]
                ${shadow}
                ${
                  isHottake
                    ? "hot-take-seven"
                    : ""
                }
                ${playKey > 0 && !isHottake ? "uprankd-shadow-play" : ""}
              `}
              style={
                isHottake
                  ? undefined
                  : {
                      color: "#FF6B35",
                      opacity: 0.14
                    }
              }
            >
              7
              {
                isHottake && (
                  <span
                    className="
                      hot-take-seven-flame
                    "
                  >
                    7
                  </span>
                )
              }
            </span>

            <span
              className={`
                relative
                z-10
                whitespace-nowrap
                select-none
                font-sans
                font-black
                leading-none
                text-black
                ${
                  isHottake
                    ? "tracking-[-0.045em] [word-spacing:-0.08em]"
                    : "tracking-[-0.065em]"
                }
                ${word}
              `}
            >
              {
                isHottake
                  ? "Hot Take"
                  : "upRANK"
              }
            </span>
          </>
        )
      }

      {
        !isWordMark && (
          <span
            className={`
              pointer-events-none
              absolute
              select-none
              font-black
              leading-none
              tracking-[-0.16em]
              ${glyph}
              ${
                isRerankd
                  ? "left-[38%] top-[42%] -translate-x-1/2 -translate-y-1/2"
                  : "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              }
            `}
            style={{
              color,
              opacity:
                isRerankd
                  ? 0.28
                  : 1
            }}
          >
            7
          </span>
        )
      }

      {
        isRerankd && (
          <span
            className={`
              pointer-events-none
              absolute
              left-[58%]
              top-[58%]
              z-10
              -translate-x-1/2
              -translate-y-1/2
              select-none
              font-black
              leading-none
              tracking-[-0.16em]
              ${glyph}
            `}
            style={{
              color
            }}
          >
            7
          </span>
        )
      }

    </span>
  )

}
