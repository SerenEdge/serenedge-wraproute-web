"use client";

import { useState } from "react";
import { AppScreen, Confirmation, primaryButton, quietButton } from "./shared";

const corners = ["left-3 top-3 rounded-tl-md border-l-2 border-t-2", "right-3 top-3 rounded-tr-md border-r-2 border-t-2", "bottom-3 left-3 rounded-bl-md border-b-2 border-l-2", "bottom-3 right-3 rounded-br-md border-b-2 border-r-2"];

type PhotoScreenProps = { capture: () => string | null; onDone?: () => void };

export function PhotoScreen({ capture, onDone }: PhotoScreenProps) {
  const [photo, setPhoto] = useState<string | null>(null);
  const [step, setStep] = useState<"frame" | "review" | "sent">("frame");

  if (step === "sent") {
    return <Confirmation title="Photo sent" detail="Thank you. This check is done, so carry on driving." onDone={onDone} onReset={() => setStep("frame")} resetLabel="Take it again" />;
  }

  const review = step === "review";

  return (
    <AppScreen
      title="Quick photo check"
      intro={review ? "Check that the whole vehicle and the sticker are clear." : "Your vehicle has been in one place for a while. Send a photo with the sticker showing."}
      footer={
        review ? (
          <>
            <button key="send" type="button" className={primaryButton} onClick={() => setStep("sent")}>
              Send photo
            </button>
            <button key="retake" type="button" className={quietButton} onClick={() => setStep("frame")}>
              Retake
            </button>
          </>
        ) : (
          <button
            key="take"
            type="button"
            className={primaryButton}
            onClick={() => {
              setPhoto(capture());
              setStep("review");
            }}
          >
            Take photo
          </button>
        )
      }
    >
      <div data-spot="frame" aria-live="polite" className="relative h-60 shrink-0 overflow-hidden rounded-xl bg-mist-deep">
        {review ? (
          photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- a picture made in the browser a moment ago
            <img src={photo} alt="The vehicle beside the phone, as just photographed" className="size-full object-cover" />
          ) : (
            <span className="flex size-full items-center justify-center text-sm font-medium text-secondary">Sample photo</span>
          )
        ) : (
          <div className="flex size-full items-center justify-center">
            {corners.map((corner) => (
              <span key={corner} aria-hidden="true" className={`absolute size-6 border-lagoon ${corner}`} />
            ))}
            <span className="max-w-40 text-center text-sm font-medium text-secondary">Fit the whole vehicle and the ad in the frame</span>
          </div>
        )}
      </div>
      <span data-spot="safe" className="rounded-md text-[13px] max-lg:text-sm text-secondary">Send it once you have stopped somewhere safe.</span>
    </AppScreen>
  );
}
