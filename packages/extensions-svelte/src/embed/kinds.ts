import AudioLines from "@lucide/svelte/icons/audio-lines";
import ImageIcon from "@lucide/svelte/icons/image";
import Play from "@lucide/svelte/icons/play";
import Video from "@lucide/svelte/icons/video";

import type { IconComponent } from "../core/icon";
import type { ExtensionLabelKey } from "../core/labels";
import type { EmbedAttributes, EmbedKind } from "./types";

interface KindConfig {
  Icon: IconComponent;
  label: ExtensionLabelKey;
  placeholder: ExtensionLabelKey;
}

export const KINDS: Record<EmbedKind, KindConfig> = {
  audio: {
    Icon: AudioLines,
    label: "embedAudio",
    placeholder: "embedAudioPlaceholder",
  },
  image: { Icon: ImageIcon, label: "image", placeholder: "imagePlaceholder" },
  video: {
    Icon: Video,
    label: "embedVideo",
    placeholder: "embedVideoPlaceholder",
  },
  youtube: {
    Icon: Play,
    label: "embedYouTube",
    placeholder: "embedYouTubePlaceholder",
  },
};

export const resolveKind = (value: unknown): EmbedKind =>
  typeof value === "string" && value in KINDS
    ? (value as EmbedKind)
    : "youtube";

export const dataAttributes = (attrs: EmbedAttributes, kind: EmbedKind) => ({
  "data-align": attrs.align,
  "data-node": kind,
  "data-type": "embed",
  "data-uri": attrs.uri ?? undefined,
});
