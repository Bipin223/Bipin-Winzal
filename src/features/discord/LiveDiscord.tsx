import { motion } from "motion/react";
import type { RefObject } from "react";
import { Lightning, MicrophoneSlash, SpeakerSimpleSlash } from "@phosphor-icons/react";
import { content } from "../../design/motion";
import { useNowPlaying } from "../../platform/media";
import type { DiscordCall } from "../../platform/services";
import { settings } from "../../settings/store";
import { useMinute } from "../../lib/useMinute";
import { useBatteryStatus } from "../overview/battery";
import { BatteryMeter } from "../../ui/BatteryMeter";
import { CompactClock } from "../../notch/ClockFace";
import { TalkDot } from "../privacy/PrivacyDots";
import { Equalizer } from "../now-playing/Equalizer";
import { GuildIcon } from "./DiscordView";
import { LiveEdge } from "../../notch/liveEdges";

/**
 * Closed notch during a Discord call (like a phone call on the Dynamic Island):
 * server icon on the left, the same equalizer as for music (green) on the right while
 * someone talks. Real levels come from loopback (the others' voices); for your own
 * voice it moves synthetically. Muted/deafened = red icon.
 *
 * The device time and battery sit in the middle of the pill during the call,
 * following the closed-clock settings: the clock toggle shows the time, and the
 * battery toggle adds the capsule when the device reports one.
 */
export function LiveDiscord({
  call,
  showClock = false,
  clockRef,
}: {
  call: DiscordCall;
  showClock?: boolean;
  clockRef?: RefObject<HTMLSpanElement | null>;
}) {
  const np = useNowPlaying();
  const title = !showClock && np?.isPlaying ? np.title || np.artist : "";
  return (
    <motion.div
      className={`absolute inset-0 items-center gap-2 px-[9px] ${showClock ? "grid grid-cols-[1fr_auto_1fr]" : "flex"}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: content.enter }}
      exit={{ opacity: 0, transition: content.exit }}
    >
      <LiveEdge side="left" className={`flex items-center ${showClock ? "justify-self-start" : ""}`}>
        <GuildIcon call={call} size={20} />
      </LiveEdge>
      <div className="flex min-w-0 flex-1 items-center justify-center px-1">
        {showClock ? (
          <CallClock rowRef={clockRef} />
        ) : (
          title && (
            <div
              className="w-full whitespace-nowrap text-center text-[11px] leading-[16px] font-semibold text-label"
              style={{ clipPath: "inset(-10px 0 -10px 0)" }}
            >
              {title}
            </div>
          )
        )}
      </div>
      <LiveEdge side="right" className={`flex shrink-0 items-center gap-1.5 ${showClock ? "justify-self-end" : ""}`}>
        {call.deaf ? (
          <SpeakerSimpleSlash size={15} weight="fill" className="text-red" />
        ) : call.mute ? (
          <MicrophoneSlash size={15} weight="fill" className="text-red" />
        ) : (
          <Equalizer playing={call.speaking || call.members.some((m) => m.speaking)} tint="bg-green" />
        )}
        <TalkDot />
      </LiveEdge>
    </motion.div>
  );
}

/** Compact device time + battery capsule centered in the call pill. */
function CallClock({ rowRef }: { rowRef?: RefObject<HTMLSpanElement | null> }) {
  const now = useMinute();
  const appearance = settings.use().appearance;
  const battery = useBatteryStatus();
  const size = appearance.clockClosedSize;
  const showBattery = appearance.clockShowBattery && !!battery?.present;
  return (
    <span ref={rowRef} className="flex shrink-0 items-center gap-2 whitespace-nowrap leading-none text-label">
      <span
        className="flex min-w-0 items-baseline gap-1"
        style={{ fontWeight: appearance.clockClosedWeight }}
      >
        <span className="min-w-0 overflow-hidden tabular leading-none" style={{ fontSize: `${size}px` }}>
          <CompactClock style={appearance.clockStyle} now={now} size={size} height={appearance.islandHeight} />
        </span>
      </span>
      {showBattery && battery && (
        <span className="flex shrink-0 items-center gap-[2px] self-center">
          <BatteryMeter
            percent={battery.percent}
            charging={battery.charging}
            plugged={battery.plugged}
            saver={battery.saver}
            size="xs"
            tone="default"
            showBolt={false}
          />
          {(battery.charging || battery.plugged) && <Lightning size={9} weight="fill" className="text-label-2" aria-hidden />}
        </span>
      )}
    </span>
  );
}
