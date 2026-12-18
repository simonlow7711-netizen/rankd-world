
export interface RankingBuilderItem {
  id: string
  name: string
  externalUrl?: string
  commentary?: string
}

export interface RankingItem {
  position: number
  name: string
  votes: number
  externalUrl?: string
  commentary?: string
}






export interface RankingSignals {

  rankdScore?:number

  liveScore?:number

  perspectiveScore?:number

  views?:number

}





export type RankingSource =

  | "community"

  | "seed"

  | "remix"

  | "challenge"

  | "hot_take"


export function rankingSourceFromType(
  sourceType:string | null | undefined
):RankingSource{

  if(
    sourceType === "remix"
    ||
    sourceType === "challenge"
    ||
    sourceType === "seed"
    ||
    sourceType === "hot_take"
  ){

    return sourceType

  }

  return "community"

}


export function rankingSourceToType(
  source:RankingSource | undefined
){

  if(
    source === "remix"
    ||
    source === "challenge"
    ||
    source === "seed"
    ||
    source === "hot_take"
  ){

    return source

  }

  return "community"

}





export interface RankingLocation {

  name:string

  city?:string

  state?:string

  country?:string

}





export interface Ranking {


  id:string


  title:string


  category:string


  creator?:string


  description:string


  mediaUrl?:string | null


  teaserUrl?:string | null


  items:RankingItem[]



  signals?:RankingSignals



  creatorId?:string


  creatorUsername?:string


  creatorDisplayName?:string



  source?:RankingSource


  hotTakeLine?:string | null


  hotTakeMediaPath?:string | null



  createdAt?:string


  views?:number



  parentId:string | null


  rootId:string | null



  remixes?:number


  location?:RankingLocation

}