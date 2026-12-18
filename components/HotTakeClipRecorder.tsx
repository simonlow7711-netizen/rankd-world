"use client"

import {
  useEffect,
  useRef,
  useState
} from "react"

import {
  HOT_TAKE_CLIP_MS
} from "@/utils/hotTake"


type ClipKind =
  | "audio"
  | "video"


type HotTakeClipRecorderProps = {
  clip: Blob | null
  kind: ClipKind | null
  onChange: (
    clip: Blob | null,
    kind: ClipKind | null
  ) => void
}


export default function HotTakeClipRecorder({
  clip,
  kind,
  onChange
}: HotTakeClipRecorderProps) {

  const [
    recording,
    setRecording
  ] =
    useState(
      false
    )

  const [
    remainingMs,
    setRemainingMs
  ] =
    useState(
      HOT_TAKE_CLIP_MS
    )

  const [
    error,
    setError
  ] =
    useState(
      ""
    )

  const [
    previewUrl,
    setPreviewUrl
  ] =
    useState(
      ""
    )

  const recorderRef =
    useRef<MediaRecorder | null>(
      null
    )

  const streamRef =
    useRef<MediaStream | null>(
      null
    )

  const chunksRef =
    useRef<Blob[]>(
      []
    )

  const timerRef =
    useRef<number | null>(
      null
    )


  useEffect(
    () => {

      if(
        !clip
      ){

        setPreviewUrl(
          ""
        )

        return

      }

      const url =
        URL.createObjectURL(
          clip
        )

      setPreviewUrl(
        url
      )

      return () => {

        URL.revokeObjectURL(
          url
        )

      }

    },
    [
      clip
    ]
  )


  useEffect(
    () => {

      return () => {

        stopStream()

      }

    },
    []
  )


  function stopStream(){

    if(
      timerRef.current
    ){

      window.clearInterval(
        timerRef.current
      )

      timerRef.current =
        null

    }

    recorderRef.current
      ?.stop()

    recorderRef.current =
      null

    streamRef.current
      ?.getTracks()
      .forEach(
        track =>
          track.stop()
      )

    streamRef.current =
      null

    setRecording(
      false
    )

  }


  async function startRecording(
    nextKind:ClipKind
  ){

    setError(
      ""
    )

    stopStream()

    onChange(
      null,
      null
    )

    try{

      const stream =
        await navigator.mediaDevices.getUserMedia(
          nextKind === "video"
            ? {
                audio:
                  true,
                video: {
                  facingMode:
                    "user"
                }
              }
            : {
                audio:
                  true,
                video:
                  false
              }
        )

      streamRef.current =
        stream

      chunksRef.current =
        []

      const recorder =
        new MediaRecorder(
          stream
        )

      recorderRef.current =
        recorder

      recorder.ondataavailable =
        event => {

          if(
            event.data.size > 0
          ){

            chunksRef.current.push(
              event.data
            )

          }

        }

      recorder.onstop =
        () => {

          const blob =
            new Blob(
              chunksRef.current,
              {
                type:
                  recorder.mimeType ||
                  (
                    nextKind === "video"
                      ? "video/webm"
                      : "audio/webm"
                  )
              }
            )

          stream.getTracks().forEach(
            track =>
              track.stop()
          )

          if(
            blob.size > 0
          ){

            onChange(
              blob,
              nextKind
            )

          }

          setRecording(
            false
          )

        }

      recorder.start()

      setRemainingMs(
        HOT_TAKE_CLIP_MS
      )

      setRecording(
        true
      )

      const startedAt =
        Date.now()

      timerRef.current =
        window.setInterval(
          () => {

            const left =
              Math.max(
                0,
                HOT_TAKE_CLIP_MS -
                  (
                    Date.now() -
                    startedAt
                  )
              )

            setRemainingMs(
              left
            )

            if(
              left <= 0
            ){

              stopStream()

            }

          },
          200
        )

    }catch{

      setError(
        "Could not start the recorder. Check camera and microphone permission."
      )

      stopStream()

    }

  }


  const secondsLeft =
    Math.ceil(
      remainingMs / 1000
    )


  return (

    <div
      className="
        mt-4
        text-center
      "
    >

      <div
        className="
          flex
          flex-wrap
          items-center
          justify-center
          gap-2
        "
      >

        <button
          type="button"
          onClick={
            () => {

              void startRecording(
                "audio"
              )

            }
          }
          disabled={
            recording
          }
          className="
            rounded-full
            border
            border-black
            bg-transparent
            px-4
            py-2
            text-xs
            font-black
            disabled:opacity-50
          "
        >
          Record 7s audio
        </button>

        <button
          type="button"
          onClick={
            () => {

              void startRecording(
                "video"
              )

            }
          }
          disabled={
            recording
          }
          className="
            rounded-full
            border
            border-black
            bg-transparent
            px-4
            py-2
            text-xs
            font-black
            disabled:opacity-50
          "
        >
          Record 7s video
        </button>

        {
          (
            clip
            ||
            recording
          ) && (
            <button
              type="button"
              onClick={
                () => {

                  stopStream()

                  onChange(
                    null,
                    null
                  )

                }
              }
              className="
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
              Clear clip
            </button>
          )
        }

      </div>

      {
        recording && (
          <p
            className="
              mt-3
              text-sm
              font-black
            "
          >
            {`Recording · ${secondsLeft}s`}
          </p>
        )
      }

      {
        error && (
          <p
            className="
              mt-3
              text-sm
              font-medium
            "
          >
            {error}
          </p>
        )
      }

      {
        previewUrl &&
        kind === "video" && (
          <video
            src={
              previewUrl
            }
            controls
            playsInline
            className="
              mx-auto
              mt-4
              max-h-48
              w-full
              max-w-sm
              rounded-[18px]
              border
              border-black
            "
          />
        )
      }

      {
        previewUrl &&
        kind === "audio" && (
          <audio
            src={
              previewUrl
            }
            controls
            className="
              mx-auto
              mt-4
              w-full
              max-w-sm
            "
          />
        )
      }

    </div>

  )

}
