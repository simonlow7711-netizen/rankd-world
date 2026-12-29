"use client"


import {
  type ReactNode
} from "react"

import {
  Eye,
  ThumbsUp,
  RefreshCw
} from "lucide-react"


type RankingEngagementProps = {

  views:number

  rankd:number

  rerankd:number

  accentColor?:string

  textColor?:string

  mutedColor?:string

  borderColor?:string

  cardColor?:string

  onRankd?: () => void

  onRerankd?: () => void

  ranked?: boolean

}


const pillClass =
  `
    flex
    min-w-0
    shrink
    items-center
    gap-2
    rounded-full
    border
    px-3
    py-3
    md:px-4
  `


export default function RankingEngagement({

  views,

  rankd,

  rerankd,

  accentColor = "#FF6B35",

  textColor = "#000000",

  borderColor = "#000000",

  onRankd,

  onRerankd,

  ranked = false

}: RankingEngagementProps) {


  const iconStyle = {
    color: accentColor
  }


  const itemStyle = {

    backgroundColor:
      "transparent",

    color:
      textColor,

    borderColor

  }


  function Metric({
    children
  }:{
    children:ReactNode
  }){

    return (

      <span
        className="
          min-w-0
          truncate
          text-xl
          font-black
          leading-none
        "
        style={{
          color:textColor
        }}
      >

        {children}

      </span>

    )

  }


  return (

    <div
      className="
        flex
        min-w-0
        items-center
        gap-3
        md:gap-4
      "
    >

      <div
        className={pillClass}
        style={itemStyle}
      >

        <Eye
          size={19}
          strokeWidth={2.5}
          className="
            shrink-0
          "
          style={iconStyle}
        />

        <Metric>
          {views}
        </Metric>

      </div>


      {
        onRankd
          ? (
              <button
                type="button"
                onClick={
                  onRankd
                }
                aria-pressed={
                  ranked
                }
                aria-label="RANKD this ranking"
                className={`
                  ${pillClass}
                  cursor-pointer
                  transition
                  hover:border-[var(--engagement-accent,#FF6B35)]
                  focus:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-black/20
                `}
                style={{
                  ...itemStyle,
                  ["--engagement-accent" as string]:
                    accentColor
                }}
              >

                <ThumbsUp
                  size={19}
                  strokeWidth={2.5}
                  className="
                    shrink-0
                  "
                  style={iconStyle}
                />

                <Metric>
                  {rankd}
                </Metric>

              </button>
            )
          : (
              <div
                className={pillClass}
                style={itemStyle}
              >

                <ThumbsUp
                  size={19}
                  strokeWidth={2.5}
                  className="
                    shrink-0
                  "
                  style={iconStyle}
                />

                <Metric>
                  {rankd}
                </Metric>

              </div>
            )
      }


      {
        onRerankd
          ? (
              <button
                type="button"
                onClick={
                  onRerankd
                }
                aria-label="RE-RANKD this ranking"
                className={`
                  ${pillClass}
                  cursor-pointer
                  transition
                  hover:border-[var(--engagement-accent,#FF6B35)]
                  focus:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-black/20
                `}
                style={{
                  ...itemStyle,
                  ["--engagement-accent" as string]:
                    accentColor
                }}
              >

                <RefreshCw
                  size={19}
                  strokeWidth={2.5}
                  className="
                    shrink-0
                  "
                  style={iconStyle}
                />

                <Metric>
                  {rerankd}
                </Metric>

              </button>
            )
          : (
              <div
                className={pillClass}
                style={itemStyle}
              >

                <RefreshCw
                  size={19}
                  strokeWidth={2.5}
                  className="
                    shrink-0
                  "
                  style={iconStyle}
                />

                <Metric>
                  {rerankd}
                </Metric>

              </div>
            )
      }

    </div>

  )

}
