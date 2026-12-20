import { AnimatePresence, motion } from "motion/react";
import { springs } from "../../design/motion";
import { t } from "../../i18n";
import { settings } from "../../settings/store";
import { discordState } from "../discord/store";
import { privacy } from "./store";

/** Shared state for the green mic/camera privacy dot. */
function useTalkDot() {
  const enabled = settings.use().privacyDots;
  const p = privacy.use();
  const call = discordState.use().call;
  const talk = p.mic || p.camera || (!!call && !call.mute);
  return { enabled, talk, speaking: !!call?.speaking };
}

/** Whether the green privacy dot is currently shown (used for pill width). */
export function useTalkDotVisible(): boolean {
  const { enabled, talk } = useTalkDot();
  return enabled && talk;
}

/**
 * The green mic/camera privacy dot on its own. The closed Discord call pill
 * places it at its rightmost end (next to the speaker/equalizer indicator), so
 * the centered device clock stays clear.
 */
export function TalkDot() {
  const { enabled, talk, speaking } = useTalkDot();
  return (
    <AnimatePresence>
      {enabled && talk && (
        <motion.span
          key="talk-dot"
          className="privacy-dot size-[6px] shrink-0 rounded-full"
          title={t("Microphone or camera in use")}
          data-pulse={speaking ? true : undefined}
          style={{ backgroundColor: "var(--color-green)", ["--dot" as string]: "var(--color-green)" }}
          initial={{ opacity: 0, transform: "scale(0.9)" }}
          animate={{ opacity: 1, transform: "scale(1)" }}
          exit={{ opacity: 0, transform: "scale(0.9)" }}
          transition={springs.snappy}
        />
      )}
    </AnimatePresence>
  );
}

/**
 * Dots like on iPhone, right of the camera: green = mic or camera in use
 * (call, Discord), red = screen is being recorded or streamed.
 * While you talk in a Discord call, the green dot glows.
 * `hideTalk` suppresses the green dot when the closed call pill renders it in
 * its own right-hand row instead.
 */
export function PrivacyDots({ hideScreen = false, hideTalk = false }: { hideScreen?: boolean; hideTalk?: boolean }) {
  const { enabled, talk, speaking } = useTalkDot();
  const p = privacy.use();
  // The red recording dot is a privacy indicator: always show it while the screen
  // is captured, even if the optional green mic/camera dots are switched off.
  // When the closed pill has its own recording chip at the right end, hide the
  // duplicate dot at the camera.
  const dots = [p.screen && !hideScreen && "red", enabled && talk && !hideTalk && "green"].filter((d): d is string => !!d);

  return (
    // A bit right of the imagined camera in the middle, clear both closed and open.
    <div className="pointer-events-none absolute top-0 left-1/2 ml-[24px] flex h-[30px] items-center gap-[5px]">
      <AnimatePresence>
        {dots.map((color) => (
          <motion.span
            key={color}
            className="privacy-dot size-[6px] rounded-full"
            title={color === "red" ? t("Screen is being recorded") : t("Microphone or camera in use")}
            data-pulse={color === "green" && speaking ? true : undefined}
            style={{ backgroundColor: `var(--color-${color})`, ["--dot" as string]: `var(--color-${color})` }}
            initial={{ opacity: 0, transform: "scale(0.9)" }}
            animate={{ opacity: 1, transform: "scale(1)" }}
            exit={{ opacity: 0, transform: "scale(0.9)" }}
            transition={springs.snappy}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
