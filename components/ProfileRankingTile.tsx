import TrackedLink from "@/components/TrackedLink"

import EditionHeader, {
  EditionMark,
  EditionTitle
} from "@/components/EditionHeader"

import RankingEngagement from "@/components/RankingEngagement"

import {
  formatRankingTitle
} from "@/utils/rankingTitle"

import {
  getCategoryTheme
} from "@/utils/categoryTheme"

import {
  RankingEngagementData
} from "@/utils/rankingEngagement"


type ProfileRankingTileProps = {
  id: string
  title: string
  category?: string | null
  engagement?: RankingEngagementData
}


export default function ProfileRankingTile({
  id,
  title,
  category,
  engagement
}: ProfileRankingTileProps) {

  const theme =
    getCategoryTheme(
      category
    )

  return (
    <TrackedLink
      href={
        `/rank/${id}`
      }
      event="ranking_opened"
      eventProps={{
        rankingId:
          id,
        surface:
          "profile"
      }}
      className="
        rankd-edition
        group
        relative
        overflow-hidden
        rounded-[28px]
        border
        p-6
        text-center
        text-black
        md:p-8
      "
      style={{
        backgroundColor:
          theme.paper,
        borderColor:
          "#111111"
      }}
    >

      <div
        className="
          relative
          z-10
        "
      >

        <EditionHeader
          theme={theme}
          category={
            category ||
            theme.name
          }
          bleed="tile"
        >

          <p
            className="
              text-[10px]
              font-black
              uppercase
              tracking-[0.22em]
            "
            style={{
              color:
                theme.accent
            }}
          >
            <EditionMark
              theme={theme}
            >
              {theme.name}
            </EditionMark>
          </p>

          <h3
            className={`
              mx-auto
              mt-4
              max-w-xl
              text-[1.3rem]
              font-black
              break-words
              hyphens-none
              [overflow-wrap:break-word]
              !leading-[1.2]
              md:text-4xl
              md:!leading-[1.05]
              ${theme.titleClass}
            `}
          >
            <EditionTitle
              theme={theme}
            >
              {
                formatRankingTitle(
                  title
                )
              }
            </EditionTitle>
          </h3>

        </EditionHeader>

        <div
          className="
            relative
            z-10
            px-6
            pb-7
            md:px-8
          "
        >

          {
            engagement && (
              <div
                className="
                  flex
                  justify-center
                "
              >
                <RankingEngagement
                  views={
                    engagement.views
                  }
                  rankd={
                    engagement.rankd
                  }
                  rerankd={
                    engagement.rerankd
                  }
                  accentColor={
                    theme.accent
                  }
                />
              </div>
            )
          }

          <div
            className="
              mt-6
              flex
              items-center
              justify-center
              gap-3
              border-t
              border-black
              pt-5
            "
          >

            <span
              className="
                text-[10px]
                font-black
                uppercase
                tracking-[0.2em]
                text-black/40
              "
            >
              View conversation
            </span>

            <span
              className="
                text-lg
                leading-none
              "
              style={{
                color:
                  theme.accent
              }}
            >
              →
            </span>

          </div>

        </div>

      </div>

    </TrackedLink>
  )

}
