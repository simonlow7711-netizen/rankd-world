"use client"


import {
  useState,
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
    relative
    z-20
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

  borderColor = "#111111",

  onRankd,

  onRerankd,

  ranked = false

}: RankingEngagementProps) {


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


  function Pill({
    children,
    onClick,
    label,
    pressed = false
  }:{
    children:ReactNode
    onClick?: () => void
    label?: string
    pressed?: boolean
  }){

    const [
      hot,
      setHot
    ] =
      useState(
        false
      )


    const active =
      hot ||
      pressed


    const chrome = {
      backgroundColor:
        onClick && active
          ? `${accentColor}1A`
          : "transparent",
      borderColor:
        onClick && active
          ? accentColor
          : borderColor,
      color:
        textColor
    }


    if (
      !onClick
    ) {

      return (

        <div
          className={pillClass}
          style={chrome}
        >

          {children}

        </div>

      )

    }


    return (

      <button
        type="button"
        aria-label={
          label
        }
        aria-pressed={
          pressed
        }
        title={
          label
        }
        onClick={
          event => {
            event.preventDefault()
            event.stopPropagation()
            onClick()
          }
        }
        onMouseEnter={
          () =>
            setHot(
              true
            )
        }
        onMouseLeave={
          () =>
            setHot(
              false
            )
        }
        className={`
          ${pillClass}
          cursor-pointer
          focus:outline-none
          focus-visible:ring-2
          focus-visible:ring-black/20
        `}
        style={chrome}
      >

        {children}

      </button>

    )

  }


  const iconStyle = {
    color: accentColor
  }


  return (

    <div
      className="
        relative
        z-20
        flex
        min-w-0
        items-center
        gap-3
        md:gap-4
      "
    >

      <Pill>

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

      </Pill>


      <Pill
        onClick={
          onRankd
        }
        label="RANKD this ranking"
        pressed={
          ranked
        }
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

      </Pill>


      <Pill
        onClick={
          onRerankd
        }
        label="RE-RANKD this ranking"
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

      </Pill>

    </div>

  )

}
