import { supabase } from "@/utils/supabase"


const sessionRankingViews =
  new Set<string>()


function claimRankingView(
  rankingId:string
){

  if(
    sessionRankingViews.has(
      rankingId
    )
  ){

    return false

  }

  sessionRankingViews.add(
    rankingId
  )

  try {

    if(
      typeof window !==
      "undefined"
    ){

      const key =
        `rankd.viewed.${rankingId}`

      if(
        window.sessionStorage.getItem(
          key
        )
      ){

        return false

      }

      window.sessionStorage.setItem(
        key,
        "1"
      )

    }

  } catch {

  }

  return true

}


export async function trackEvent(

  eventName:string,

  metadata:any = {}

){


  try {


    const rankingId =

      metadata?.rankingId

      ??

      metadata?.ranking_id

      ??

      null


    if(
      eventName ===
      "ranking_viewed"
      &&
      rankingId
      &&
      !claimRankingView(
        rankingId
      )
    ){

      return

    }


    const {

      data:{
        user

      }

    } = await supabase.auth.getUser()


    const {

      error

    } = await supabase

      .from("analytics_events")

      .insert({

        event_name:eventName,

        user_id:

          user?.id

          ??

          null,


        ranking_id:

          rankingId,


        metadata



      })








    if(error){


      console.error(

        "Analytics insert error:",

        error

      )


    }







    // Google Analytics hook

    if(

      typeof window !== "undefined"

      &&

      window.gtag

    ){


      window.gtag(

        "event",

        eventName,

        metadata

      )


    }



  }


  catch(error){


    console.error(

      "Analytics error:",

      error

    )


  }


}
