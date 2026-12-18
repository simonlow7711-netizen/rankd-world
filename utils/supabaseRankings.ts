import {
  supabase
} from "@/utils/supabase"


import {
  Ranking,
  rankingSourceFromType,
  rankingSourceToType
} from "@/types/ranking"

import {
  rankingMediaFromRow
} from "@/utils/rankingMedia"


import {
  LocationConfig
} from "@/utils/locations"


type RankingRow = {
  id:string
  title:string
  category:string
  description:string | null
  hero_media_url:string | null
  views:number | null
  user_id:string | null
  parent_id:string | null
  root_id:string | null
  source_type:string | null
  created_at:string | null

  location_name:string | null
  location_city:string | null
  location_state:string | null
  location_country:string | null
  teaser_url?:string | null
  hot_take_line?:string | null
  hot_take_media_path?:string | null
}


type RankingItemSearchRow = {
  ranking_id:string
}


async function attachHotTakeFields(
  row:RankingRow
):Promise<RankingRow>{

  if(
    row.source_type !== "hot_take"
  ){

    return row

  }

  const {
    data,
    error
  } = await supabase
    .from("rankings")
    .select(
      "hot_take_line, hot_take_media_path"
    )
    .eq(
      "id",
      row.id
    )
    .single()

  if(
    error
    ||
    !data
  ){

    return row

  }

  return {
    ...row,
    hot_take_line:
      data.hot_take_line ??
      null,
    hot_take_media_path:
      data.hot_take_media_path ??
      null
  }

}


function mapRanking(
  row:RankingRow,
  items:any[]
):Ranking{

  const parsedDescription =
    rankingMediaFromRow(
      row
    )

  const ranking:Ranking = {
    id:row.id,
    title:row.title,
    category:row.category,
    creator:"",
    description:parsedDescription.text,
    mediaUrl:parsedDescription.mediaUrl,
    teaserUrl:
      null,
    items:items.map(
      item => ({
        position:item.position,
        name:item.name,
        votes:item.votes ?? 0,
        
        externalUrl:
          item.external_url ??
          item.externalUrl ??
          undefined,
        commentary:
          item.commentary ??
          undefined

      })
    ),
    creatorId:row.user_id ?? undefined,
    parentId:row.parent_id,
    rootId:row.root_id,
    source:
      rankingSourceFromType(
        row.source_type
      ),
    hotTakeLine:
      row.hot_take_line ??
      null,
    hotTakeMediaPath:
      row.hot_take_media_path ??
      null,
    createdAt:row.created_at ?? undefined,
    views:row.views ?? 0
  }


  if(
    row.location_name ||
    row.location_city ||
    row.location_state ||
    row.location_country
  ){

    ranking.location = {
      name:
        row.location_name ??
        "",
      city:
        row.location_city ??
        undefined,
      state:
        row.location_state ??
        undefined,
      country:
        row.location_country ??
        undefined
    }

  }


  return ranking

}


function normalise(
  value:string | null | undefined
):string{

  return (
    value ??
    ""
  )
    .trim()
    .toLowerCase()

}


function normaliseCountry(
  value:string | null | undefined
):string{

  const country =
    normalise(
      value
    )


  if(
    country === "uk"
  ){

    return "united kingdom"

  }


  if(
    country === "us"
  ){

    return "united states"

  }


  if(
    country === "ph"
  ){

    return "philippines"

  }


  return country

}


async function attachProfiles(
  rankings:Ranking[],
  rows:RankingRow[]
):Promise<Ranking[]>{

  const userIds =
    rows
      .map(
        row => row.user_id
      )
      .filter(
        (
          userId
        ):userId is string =>
          Boolean(userId)
      )


  const uniqueUserIds =
    Array.from(
      new Set(
        userIds
      )
    )


  if(
    uniqueUserIds.length === 0
  ){

    return rankings

  }


  const {
    data:profiles,
    error:profilesError
  } = await supabase
    .from("profiles")
    .select(
      `
        id,
        username,
        display_name
      `
    )
    .in(
      "id",
      uniqueUserIds
    )


  if(profilesError){

    console.error(
      "PROFILES LOAD ERROR",
      profilesError
    )

    return rankings

  }


  const profilesByUser =
    new Map<
      string,
      {
        username:string
        display_name:string
      }
    >()


  ;(profiles ?? []).forEach(
    profile => {

      profilesByUser.set(
        profile.id,
        {
          username:
            profile.username,
          display_name:
            profile.display_name
        }
      )

    }
  )


  rankings.forEach(
    ranking => {

      if(!ranking.creatorId){

        return

      }


      const profile =
        profilesByUser.get(
          ranking.creatorId
        )


      if(!profile){

        return

      }


      ranking.creatorUsername =
        profile.username

      ranking.creatorDisplayName =
        profile.display_name

      ranking.creator =
        profile.display_name ||
        profile.username ||
        ""

    }
  )


  return rankings

}


async function attachRankingItems(
  rankingRows:RankingRow[]
):Promise<Ranking[]>{

  if(
    rankingRows.length === 0
  ){

    return []

  }


  const rankingIds =
    rankingRows.map(
      row => row.id
    )


  /*
   *
   * Load ranking items in batches.
   *
   * A single .in() query containing hundreds
   * of ranking IDs can produce a URL large
   * enough to exceed the HTTP header limit.
   *
   * The batches are deliberately kept at 50.
   *
   * The batches themselves are loaded
   * concurrently so that one slow batch
   * does not make every later batch wait
   * for it.
   *
   */
  const rankingItems:any[] = []

  const batchSize = 50


  const batches:string[][] = []


  for(
    let i = 0;
    i < rankingIds.length;
    i += batchSize
  ){

    batches.push(
      rankingIds.slice(
        i,
        i + batchSize
      )
    )

  }


  const batchResults =
    await Promise.all(

      batches.map(
        async batchIds => {

          const {
            data:batchItems,
            error:batchItemsError
          } = await supabase
            .from("ranking_items")
            .select(
              `
                ranking_id,
                position,
                name,
                votes,
                external_url,
                commentary
              `
            )
            .in(
              "ranking_id",
              batchIds
            )
            .order(
              "position",
              {
                ascending:true
              }
            )


          if(batchItemsError){

            console.error(
              "ALL RANKING ITEMS LOAD ERROR",
              batchItemsError
            )

            return []

          }


          return batchItems ?? []

        }
      )

    )


  batchResults.forEach(
    batchItems => {

      rankingItems.push(
        ...batchItems
      )

    }
  )


  const itemsByRanking =
    new Map<
      string,
      any[]
    >()


  rankingItems.forEach(
    item => {

      const existing =
        itemsByRanking.get(
          item.ranking_id
        ) ?? []

      existing.push(
        item
      )

      itemsByRanking.set(
        item.ranking_id,
        existing
      )

    }
  )


  const rankings =
    rankingRows.map(
      row => {

        return mapRanking(
          row,
          itemsByRanking.get(
            row.id
          ) ?? []
        )

      }
    )


  return attachProfiles(
    rankings,
    rankingRows
  )

}


export async function getSupabaseRanking(
  id:string
):Promise<Ranking | null>{

  const {
    data:rankingRow,
    error:rankingError
  } = await supabase
    .from("rankings")
    .select(
      `
        id,
        title,
        category,
        description,
        hero_media_url,
        teaser_url,
        views,
        user_id,
        parent_id,
        root_id,
        source_type,
        created_at,
        location_name,
        location_city,
        location_state,
        location_country
      `
    )
    .eq(
      "id",
      id
    )
    .single()


  if(rankingError){

    console.error(
      "RANKING LOAD ERROR",
      rankingError
    )

    return null

  }


  if(!rankingRow){

    return null

  }


  const rankingWithHotTake =
    await attachHotTakeFields(
      rankingRow as RankingRow
    )


  const {
    data:items,
    error:itemsError
  } = await supabase
    .from("ranking_items")
    .select(
      `
        position,
        name,
        votes,
        external_url,
        commentary
      `
    )
    .eq(
      "ranking_id",
      id
    )
    .order(
      "position",
      {
        ascending:true
      }
    )


  if(itemsError){

    console.error(
      "RANKING ITEMS LOAD ERROR",
      itemsError
    )

  }


  const ranking =
    mapRanking(
      rankingWithHotTake,
      items ?? []
    )


  if(rankingRow.user_id){

    const {
      data:profile
    } = await supabase
      .from("profiles")
      .select(
        `
          username,
          display_name
        `
      )
      .eq(
        "id",
        rankingRow.user_id
      )
      .maybeSingle()


    if(profile){

      ranking.creatorUsername =
        profile.username ??
        undefined

      ranking.creatorDisplayName =
        profile.display_name ??
        undefined

      ranking.creator =
        profile.display_name ||
        profile.username ||
        ""

    }

  }


  return ranking

}


export async function getAllSupabaseRankings():Promise<Ranking[]>{

  const {
    data:rankingRows,
    error:rankingError
  } = await supabase
    .from("rankings")
    .select(
      `
        id,
        title,
        category,
        description,
        hero_media_url,
        views,
        user_id,
        parent_id,
        root_id,
        source_type,
        created_at,
        location_name,
        location_city,
        location_state,
        location_country
      `
    )
    .order(
      "created_at",
      {
        ascending:false
      }
    )


  if(rankingError){

    console.error(
      "ALL RANKINGS LOAD ERROR",
      rankingError
    )

    return []

  }


  if(!rankingRows){

    return []

  }


  return attachRankingItems(
    rankingRows as RankingRow[]
  )

}


export async function getRankingsForLocation(
  location:LocationConfig
):Promise<Ranking[]>{

  let query =
    supabase
      .from("rankings")
      .select(
        `
          id,
          title,
          category,
          description,
          hero_media_url,
          views,
          user_id,
          parent_id,
          root_id,
          source_type,
          created_at,
          location_name,
          location_city,
          location_state,
          location_country
        `
      )


  /*
   *
   * City-level locations:
   *
   * Query by city only.
   *
   * We deliberately do not apply the country
   * in the Supabase query because existing
   * rows may contain either:
   *
   * "UK"
   * or
   * "United Kingdom"
   *
   * The country is normalised below.
   *
   */
  if(
    location.cityLevel
  ){

    query =
      query.eq(
        "location_city",
        location.city
      )

  }
  else{

    /*
     *
     * Neighbourhood / district locations:
     *
     * Query by location name and city.
     * Country is checked after retrieval.
     *
     */
    query =
      query
        .eq(
          "location_name",
          location.name
        )
        .eq(
          "location_city",
          location.city
        )

  }


  const {
    data:rankingRows,
    error:rankingError
  } = await query
    .order(
      "created_at",
      {
        ascending:false
      }
    )


  if(rankingError){

    console.error(
      "LOCATION RANKINGS LOAD ERROR",
      rankingError
    )

    return []

  }


  if(!rankingRows){

    return []

  }


  const locationCountry =
    normaliseCountry(
      location.country
    )


  /*
   *
   * Apply the country comparison after the
   * database query so that both abbreviated
   * and full country names are supported.
   *
   */
  const filteredRows =
    (
      rankingRows as RankingRow[]
    ).filter(
      row => {

        const rankingCountry =
          normaliseCountry(
            row.location_country
          )


        return (
          rankingCountry ===
          locationCountry
        )

      }
    )


  return attachRankingItems(
    filteredRows
  )

}


export async function searchSupabaseRankings(
  searchTerm:string
):Promise<Ranking[]>{

  const term =
    searchTerm.trim()


  if(!term){

    return []

  }


  const pattern =
    `%${term}%`


  /*
   *
   * Search ranking titles.
   *
   */
  const {
    data:titleRows,
    error:titleError
  } = await supabase
    .from("rankings")
    .select(
      `
        id,
        title,
        category,
        description,
        hero_media_url,
        views,
        user_id,
        parent_id,
        root_id,
        source_type,
        created_at,
        location_name,
        location_city,
        location_state,
        location_country
      `
    )
    .ilike(
      "title",
      pattern
    )


  if(titleError){

    console.error(
      "RANKING TITLE SEARCH ERROR",
      titleError
    )

  }


  /*
   *
   * Search ranking item names.
   *
   * We only retrieve the ranking IDs here.
   *
   */
  const {
    data:itemRows,
    error:itemError
  } = await supabase
    .from("ranking_items")
    .select(
      "ranking_id"
    )
    .ilike(
      "name",
      pattern
    )


  if(itemError){

    console.error(
      "RANKING ITEM SEARCH ERROR",
      itemError
    )

  }


  const titleMatches =
    (titleRows ?? []) as RankingRow[]


  const itemRankingIds =
    Array.from(
      new Set(
        (
          (itemRows ?? []) as RankingItemSearchRow[]
        )
          .map(
            item =>
              item.ranking_id
          )
      )
    )


  /*
   *
   * Load the ranking rows for rankings
   * matched through an item.
   *
   */
  let itemMatches:
    RankingRow[] = []


  if(
    itemRankingIds.length > 0
  ){

    const {
      data:rankingRows,
      error:rankingError
    } = await supabase
      .from("rankings")
      .select(
        `
          id,
          title,
          category,
          description,
          hero_media_url,
          views,
          user_id,
          parent_id,
          root_id,
          source_type,
          created_at,
          location_name,
          location_city,
          location_state,
          location_country
        `
      )
      .in(
        "id",
        itemRankingIds
      )


    if(rankingError){

      console.error(
        "RANKING ITEM MATCH LOAD ERROR",
        rankingError
      )

    }
    else{

      itemMatches =
        (rankingRows ?? []) as RankingRow[]

    }

  }


  /*
   *
   * Combine title and item matches.
   *
   * A ranking can match both, so a Map
   * prevents duplicate results.
   *
   */
  const rankingMap =
    new Map<
      string,
      RankingRow
    >()


  titleMatches.forEach(
    row => {

      rankingMap.set(
        row.id,
        row
      )

    }
  )


  itemMatches.forEach(
    row => {

      rankingMap.set(
        row.id,
        row
      )

    }
  )


  const combinedRows =
    Array.from(
      rankingMap.values()
    )


  /*
   *
   * Keep search results in newest-first
   * order, matching the rest of RANKD.
   *
   */
  combinedRows.sort(
    (
      a,
      b
    ) => {

      const aTime =
        a.created_at
          ? new Date(
              a.created_at
            ).getTime()
          : 0

      const bTime =
        b.created_at
          ? new Date(
              b.created_at
            ).getTime()
          : 0

      return bTime - aTime

    }
  )


  return attachRankingItems(
    combinedRows
  )

}


export async function getAllRankings():Promise<Ranking[]>{

  return getAllSupabaseRankings()

}


const rankingSummarySelect =
  `
    id,
    title,
    category,
    description,
    hero_media_url,
    teaser_url,
    views,
    user_id,
    parent_id,
    root_id,
    source_type,
    created_at,
    location_name,
    location_city,
    location_state,
    location_country
  `


export async function getRankingSummaries():Promise<Ranking[]>{

  const {
    data:rankingRows,
    error:rankingError
  } = await supabase
    .from("rankings")
    .select(
      `
        id,
        title,
        category,
        views,
        user_id,
        parent_id,
        root_id,
        source_type,
        created_at,
        location_name,
        location_city,
        location_state,
        location_country
      `
    )
    .order(
      "created_at",
      {
        ascending:false
      }
    )


  if(rankingError){

    console.error(
      "RANKING SUMMARIES LOAD ERROR",
      rankingError
    )

    return []

  }


  if(!rankingRows){

    return []

  }


  return (rankingRows as RankingRow[]).map(
    row =>
      mapRanking(
        row,
        []
      )
  )

}


export async function getHotTakeRankings(
  limit = 6
):Promise<Ranking[]>{

  const {
    data:rankingRows,
    error:rankingError
  } = await supabase
    .from("rankings")
    .select(
      `
        id,
        title,
        category,
        description,
        hero_media_url,
        teaser_url,
        views,
        user_id,
        parent_id,
        root_id,
        source_type,
        created_at,
        location_name,
        location_city,
        location_state,
        location_country,
        hot_take_line,
        hot_take_media_path
      `
    )
    .eq(
      "source_type",
      "hot_take"
    )
    .order(
      "created_at",
      {
        ascending:false
      }
    )
    .limit(
      limit
    )


  if(
    rankingError
  ){

    console.error(
      "HOT TAKE RANKINGS LOAD ERROR",
      rankingError
    )

    return []

  }


  if(
    !rankingRows
    ||
    rankingRows.length === 0
  ){

    return []

  }

  return attachRankingItems(
    rankingRows as RankingRow[]
  )

}


export async function getRankingsByIds(
  ids:string[]
):Promise<Ranking[]>{

  const uniqueIds =
    Array.from(
      new Set(
        ids.filter(Boolean)
      )
    )


  if(
    uniqueIds.length === 0
  ){

    return []

  }


  const {
    data:rankingRows,
    error:rankingError
  } = await supabase
    .from("rankings")
    .select(
      rankingSummarySelect
    )
    .in(
      "id",
      uniqueIds
    )


  if(rankingError){

    console.error(
      "RANKINGS BY IDS LOAD ERROR",
      rankingError
    )

    return []

  }


  if(!rankingRows){

    return []

  }


  const rankings =
    await attachRankingItems(
      rankingRows as RankingRow[]
    )


  const rankingsById =
    new Map(
      rankings.map(
        ranking =>
          [
            ranking.id,
            ranking
          ]
      )
    )


  return uniqueIds.flatMap(
    id => {

      const ranking =
        rankingsById.get(
          id
        )

      return ranking
        ? [ranking]
        : []

    }
  )

}


export function pickHydratedRankings(
  summaries: Ranking[],
  rankingsById: Map<string, Ranking>
) {

  return summaries.flatMap(
    summary => {

      const ranking =
        rankingsById.get(
          summary.id
        )

      return ranking
        ? [ranking]
        : []

    }
  )

}


export async function getRankingSitemapEntries() {

  const {
    data,
    error
  } = await supabase
    .from("rankings")
    .select(
      "id, created_at"
    )
    .order(
      "created_at",
      {
        ascending: false
      }
    )


  if (
    error
  ) {

    console.error(
      "RANKING SITEMAP LOAD ERROR",
      error
    )

    return []

  }


  return (data ?? []).map(
    row => ({
      id:
        row.id as string,
      createdAt:
        (row.created_at as string | null) ??
        null
    })
  )

}


export async function createSupabaseRanking(
  ranking:Ranking,
  userId:string
):Promise<Ranking | null>{

  const {
    data:rankingRow,
    error:rankingError
  } = await supabase
    .from("rankings")
    .insert(
      {
        title:ranking.title,
        category:ranking.category,
        description:
          ranking.description,
        hero_media_url:
          ranking.mediaUrl?.trim() ||
          null,
        views:ranking.views ?? 0,
        user_id:userId,
        parent_id:ranking.parentId,
        root_id:ranking.rootId,
        source_type:
          rankingSourceToType(
            ranking.source
          ),
        ...(
          ranking.source === "hot_take"
            ? {
                hot_take_line:
                  ranking.hotTakeLine?.trim() ||
                  null,
                hot_take_media_path:
                  ranking.hotTakeMediaPath?.trim() ||
                  null
              }
            : {}
        ),

        location_name:
          ranking.location?.name ??
          null,

        location_city:
          ranking.location?.city ??
          null,

        location_state:
          ranking.location?.state ??
          null,

        location_country:
          ranking.location?.country ??
          null
      }
    )
    .select(
      `
        id,
        title,
        category,
        description,
        hero_media_url,
        views,
        user_id,
        parent_id,
        root_id,
        source_type,
        created_at,
        location_name,
        location_city,
        location_state,
        location_country
      `
    )
    .single()


  if(rankingError){

    console.error(
      "RANKING CREATE ERROR",
      rankingError
    )

    return null

  }


  if(!rankingRow){

    return null

  }


  const rankingItems =
    ranking.items.map(
      item => ({
        ranking_id:
          rankingRow.id,
        position:
          item.position,
        name:
          item.name,
        votes:
          item.votes ?? 0,
        
        external_url:
          item.externalUrl ??
          null,
        commentary:
          item.commentary ??
          null

      })
    )


  const {
    error:itemsError
  } = await supabase
    .from("ranking_items")
    .insert(
      rankingItems
    )


  if(itemsError){

    console.error(
      "RANKING ITEMS CREATE ERROR",
      itemsError
    )

    return null

  }


  return getSupabaseRanking(
    rankingRow.id
  )

}