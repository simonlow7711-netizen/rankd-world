import Link from "next/link"

import TrackedLink from "@/components/TrackedLink"

import EditionHeader, {
  EditionMark,
  EditionTitle
} from "@/components/EditionHeader"

import {
  Ranking
} from "@/types/ranking"

import {
  formatRankingTitle
} from "@/utils/rankingTitle"

import {
  getCategoryTheme
} from "@/utils/categoryTheme"


type HotTakesSectionProps = {
  rankings: Ranking[]
}


export default function HotTakesSection({
  rankings
}: HotTakesSectionProps) {

  return (
    <section
      className="
        border-b
        border-black/10
        py-16
        md:py-24
      "
    >

      <div
        className="
          mb-10
          flex
          flex-col
          items-center
          gap-6
          text-center
          md:mb-12
        "
      >

        <div>

          <p
            className="
              text-xs
              font-black
              uppercase
              tracking-[0.3em]
              rankd-accent
            "
          >
            HOT TAKES
          </p>

          <h2
            className="
              mt-3
              text-4xl
              font-black
              leading-none
              tracking-[-0.045em]
              md:text-6xl
            "
          >
            Seven names. One order.
          </h2>

          <p
            className="
              mt-4
              max-w-xl
              text-base
              leading-relaxed
              text-black/50
              md:text-lg
            "
          >
            No links. No commentary. Just the list.
          </p>

          <Link
            href="/create?type=hot-take"
            className="
              mt-6
              inline-flex
              rounded-full
              bg-black
              px-6
              py-3
              text-sm
              font-black
              text-white
            "
          >
            Drop a hot take
          </Link>

        </div>

      </div>

      {
        rankings.length > 0 && (
          <div
            className="
              -mx-6
              flex
              snap-x
              snap-mandatory
              gap-4
              overflow-x-auto
              px-6
              pb-2
              md:-mx-0
              md:px-0
            "
          >
            {
              rankings.map(
                (ranking, index) => {

                  const theme =
                    getCategoryTheme(
                      ranking.category
                    )

                  const ordered =
                    [...ranking.items]
                      .sort(
                        (a, b) =>
                          a.position -
                          b.position
                      )

                  const first =
                    ordered[0]

                  const line =
                    ranking.hotTakeLine?.trim()

                  return (
                    <TrackedLink
                      key={
                        ranking.id
                      }
                      href={
                        `/rank/${ranking.id}`
                      }
                      event="hot_take_opened"
                      eventProps={{
                        rankingId:
                          ranking.id,
                        position:
                          index + 1
                      }}
                      className="
                        rankd-edition
                        group
                        relative
                        w-[min(78vw,300px)]
                        shrink-0
                        snap-start
                        overflow-hidden
                        rounded-[28px]
                        border
                        p-5
                        text-left
                        text-black
                        md:p-6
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
                            ranking.category
                          }
                          bleed="tile"
                        >

                          <p
                            className="
                              text-[11px]
                              font-black
                              tracking-[0.18em]
                            "
                            style={{
                              color:
                                theme.accent
                            }}
                          >
                            <EditionMark
                              theme={theme}
                            >
                              {
                                String(
                                  index + 1
                                ).padStart(
                                  2,
                                  "0"
                                )
                              }
                            </EditionMark>
                          </p>

                          <p
                            className="
                              mt-3
                              text-[10px]
                              font-black
                              uppercase
                              tracking-[0.18em]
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
                              mt-2
                              text-xl
                              font-black
                              break-words
                              hyphens-none
                              [overflow-wrap:break-word]
                              ${theme.titleClass}
                            `}
                          >
                            <EditionTitle
                              theme={theme}
                            >
                              {
                                formatRankingTitle(
                                  ranking.title
                                )
                              }
                            </EditionTitle>
                          </h3>

                        </EditionHeader>

                        <ol
                          className="
                            mt-4
                            space-y-1.5
                            text-sm
                            font-bold
                            leading-snug
                          "
                        >
                          {
                            ordered.map(
                              item => (
                                <li
                                  key={
                                    `${ranking.id}-${item.position}`
                                  }
                                  className="
                                    min-w-0
                                    break-words
                                  "
                                >
                                  <span
                                    className="
                                      mr-2
                                      font-black
                                      text-black/35
                                    "
                                  >
                                    {
                                      String(
                                        item.position
                                      ).padStart(
                                        2,
                                        "0"
                                      )
                                    }
                                  </span>
                                  {item.name}
                                  {
                                    item.position === 1 &&
                                    line &&
                                    first && (
                                      <span
                                        className="
                                          mt-1
                                          block
                                          text-xs
                                          font-medium
                                          italic
                                          text-black/50
                                        "
                                      >
                                        {line}
                                      </span>
                                    )
                                  }
                                </li>
                              )
                            )
                          }
                        </ol>

                      </div>

                    </TrackedLink>
                  )

                }
              )
            }
          </div>
        )
      }

    </section>
  )

}
