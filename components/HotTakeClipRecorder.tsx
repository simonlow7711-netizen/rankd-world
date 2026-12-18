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


function errorName(
  error: unknown
){

  if(
    error
    &&
    typeof error === "object"
    &&
    "name" in error
    &&
    typeof error.name === "string"
  ){

    return error.name

  }

  return ""

}


function errorText(
  error: unknown
){

  if(
    typeof error === "string"
  ){

    return error

  }

  if(
    error
    &&
    typeof error === "object"
    &&
    "message" in error
    &&
    typeof error.message === "string"
  ){

    return error.message

  }

  return ""

}


function recorderErrorMessage(
  error: unknown
){

  if(
    typeof window !== "undefined"
    &&
    !window.isSecureContext
  ){

    return "Recording needs HTTPS."

  }

  if(
    typeof MediaRecorder === "undefined"
    ||
    !navigator.mediaDevices?.getUserMedia
  ){

    return "This browser cannot record a 7s clip."

  }

  const name =
    errorName(
      error
    )

  if(
    name === "NotAllowedError"
    ||
    name === "PermissionDeniedError"
  ){

    return "This browser blocked the microphone or camera. Tap Record again if you get a prompt. If not: Chrome, use the tune icon left of the address → Site settings → Allow. Safari, use aA or Website Settings → Allow. Then reload."

  }

  if(
    name === "NotFoundError"
    ||
    name === "DevicesNotFoundError"
  ){

    return "No camera or microphone found."

  }

  if(
    name === "NotReadableError"
    ||
    name === "TrackStartError"
  ){

    return "Camera or microphone is already in use by another app."

  }

  if(
    name === "OverconstrainedError"
    ||
    name === "ConstraintNotSatisfiedError"
  ){

    return "This camera could not start. Try audio, or another camera."

  }

  if(
    name === "NotSupportedError"
  ){

    return "This browser cannot record a 7s clip."

  }

  const detail =
    [
      name,
      errorText(
        error
      )
    ]
      .filter(
        Boolean
      )
      .join(
        ": "
      )

  if(
    detail
  ){

    return `Could not start the recorder. ${detail}`

  }

  return "Could not start the recorder. Check camera and microphone permission."

}


async function requestHotTakeStream(
  kind: ClipKind
){

  if(
    !navigator.mediaDevices?.getUserMedia
  ){

    throw new DOMException(
      "This browser cannot record a 7s clip.",
      "NotSupportedError"
    )

  }

  return navigator.mediaDevices.getUserMedia(
    kind === "video"
      ? {
          audio:
            true,
          video:
            true
        }
      : {
          audio:
            true
        }
  )

}


function createHotTakeRecorder(
  stream: MediaStream,
  kind: ClipKind
){

  const types =
    kind === "video"
      ? [
          "video/mp4",
          "video/webm;codecs=vp8,opus",
          "video/webm"
        ]
      : [
          "audio/mp4",
          "audio/webm;codecs=opus",
          "audio/webm"
        ]

  const mimeType =
    typeof MediaRecorder.isTypeSupported === "function"
      ? types.find(
          type =>
            MediaRecorder.isTypeSupported(
              type
            )
        )
      : undefined

  try{

    return mimeType
      ? new MediaRecorder(
          stream,
          {
            mimeType
          }
        )
      : new MediaRecorder(
          stream
        )

  }catch{

    return new MediaRecorder(
      stream
    )

  }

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

    const recorder =
      recorderRef.current

    if(
      recorder
      &&
      recorder.state !== "inactive"
    ){

      recorder.stop()

    }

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

    let stream: MediaStream

    try{

      stream =
        await requestHotTakeStream(
          nextKind
        )

    }catch(
      error
    ){

      console.error(
        "HOT TAKE RECORDER ERROR",
        error
      )

      setError(
        recorderErrorMessage(
          error
        )
      )

      return

    }

    setError(
      ""
    )

    stopStream()

    onChange(
      null,
      null
    )

    try{

      streamRef.current =
        stream

      chunksRef.current =
        []

      const recorder =
        createHotTakeRecorder(
          stream,
          nextKind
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

      recorder.start(
        100
      )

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

    }catch(
      error
    ){

      console.error(
        "HOT TAKE RECORDER ERROR",
        error
      )

      setError(
        recorderErrorMessage(
          error
        )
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
