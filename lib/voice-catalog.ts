/**
 * Catalogue unique des voix attribuées.
 *
 * Chaque entrée est une prise locale, documentée dans docs/voix-casting.md et
 * docs/audio-provenance.md. Les transcriptions sont visibles dans le lecteur
 * et dans le carnet sonore, même quand la lecture est en pause.
 */
export interface VoiceClip {
  id: string
  title: string
  subtitle: string
  src: string
  transcript: string
  attribution: string
  actionLabel: string
  duration: string
  /** Effet local joué avec le début de la prise, jamais en autoplay. */
  sfx?: string
}

export const voiceClips: Record<string, VoiceClip> = {
  "etienne-radio": {
    id: "etienne-radio",
    title: "Le message de la station",
    subtitle: "Voix attribuée à Étienne, enregistrement non daté",
    src: "./audio/voice/etienne-radio.mp3",
    transcript:
      "Le gardien ne doit pas être sauvé contre son gré. La montagne ouvrira le passage, mais seule la vérité décidera de la sortie. Choisis avec soin.",
    attribution:
      "Voix attribuée, identité non confirmée. L'année de l'enregistrement reste inconnue.",
    actionLabel: "Écouter le message",
    duration: "0:11",
    sfx: "./audio/sfx/radio-static.mp3",
  },
  "lagune-porte": {
    id: "lagune-porte",
    title: "La voix sous la porte noyée",
    subtitle: "Voix attribuée au gardien, écho de la lagune",
    src: "./audio/voice/lagune-porte.mp3",
    transcript: "Le gardien n'est pas prisonnier. Il est celui qui dit non.",
    attribution:
      "Voix attribuée, identité non confirmée. La réverbération ne permet pas de nommer le gardien.",
    actionLabel: "Écouter la voix",
    duration: "0:05",
    sfx: "./audio/sfx/lagoon-breath.mp3",
  },
  "marie-cloche": {
    id: "marie-cloche",
    title: "La voix sous la cloche",
    subtitle: "Voix attribuée à Marie, réponse de la chapelle",
    src: "./audio/voice/marie-cloche.mp3",
    transcript:
      "Nous t'avons entendu. Maintenant, choisis ce que le monde mérite de savoir.",
    attribution:
      "Voix attribuée, identité non confirmée. La cloche et la montagne répondent, sans prouver qui parle.",
    actionLabel: "Écouter la voix",
    duration: "0:06",
  },
}

export function findVoiceClip(voiceId: string | undefined): VoiceClip | undefined {
  if (!voiceId) return undefined
  return voiceClips[voiceId]
}
