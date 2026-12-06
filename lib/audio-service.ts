"use client"

import { gameMap } from "./game-data"

type SoundEffect = "click" | "discovery" | "clue" | "unlock" | "transition" | "page" | "error" | "victory"

const MUSIC_TRACKS: Record<string, string> = {
  theme_titre: "./audio/music/title-theme.mp3",
  "onboarding-voyage": "./audio/music/onboarding-voyage.mp3",
  ambiance_plage: "./audio/music/shoreline.mp3",
  ambiance_epave: "./audio/music/epave.mp3",
  ambiance_foret: "./audio/music/woodland.mp3",
  ambiance_clairiere: "./audio/music/glade.mp3",
  ambiance_grotte: "./audio/music/cavern.mp3",
  ambiance_village: "./audio/music/ruins.mp3",
  ambiance_montagne: "./audio/music/highlands.mp3",
  ambiance_montagne_climax: "./audio/music/montagne-climax.mp3",
  ambiance_crique: "./audio/music/cove.mp3",
  ambiance_ancres: "./audio/music/ancres.mp3",
  ambiance_phare: "./audio/music/phare.mp3",
  ambiance_sanctuaire: "./audio/music/sanctuaire.mp3",
  ambiance_cabane: "./audio/music/cabane.mp3",
  ambiance_lagune: "./audio/music/lagune.mp3",
  ambiance_jardin: "./audio/music/jardin.mp3",
  ambiance_radio: "./audio/music/radio.mp3",
  ambiance_observatoire_jour: "./audio/music/observatoire-jour.mp3",
  ambiance_archives: "./audio/music/archives.mp3",
  ambiance_observatoire: "./audio/music/observatory.mp3",
  ambiance_chapelle: "./audio/music/chapel.mp3",
  ambiance_epilogue_tresor: "./audio/music/epilogue-tresor.mp3",
  ambiance_epilogue_secret: "./audio/music/epilogue-secret.mp3",
  ambiance_epilogue_depart: "./audio/music/epilogue-depart.mp3",
}

const SOUND_EFFECTS: Record<SoundEffect, string> = {
  click: "./audio/sfx/ui-click.mp3",
  discovery: "./audio/sfx/item-discovery.mp3",
  clue: "./audio/sfx/clue-reveal.mp3",
  unlock: "./audio/sfx/zone-unlock.mp3",
  transition: "./audio/sfx/scene-transition.mp3",
  page: "./audio/sfx/journal-page.mp3",
  error: "./audio/sfx/error-thud.mp3",
  victory: "./audio/sfx/victory-chime.mp3",
}

const SOUND_EFFECT_GAINS: Record<SoundEffect, number> = {
  click: 0.32,
  discovery: 0.48,
  clue: 0.4,
  unlock: 0.42,
  transition: 0.3,
  page: 0.28,
  error: 0.3,
  victory: 0.46,
}

const MUSIC_BASE_GAIN = 0.45
const MUSIC_REFERENCE_MODIFIER = 0.8

class AudioService {
  private bgMusic: HTMLAudioElement | null = null
  private _volume = 0.7
  private _sfxEnabled = true
  private _musicEnabled = true
  private currentMusicSrc: string | null = null
  private currentMusicModifier = MUSIC_REFERENCE_MODIFIER
  private requestedMusicSrc: string | null = null
  private isUnlocked = false
  private audioError: string | null = null
  private sfxPlayers = new Map<SoundEffect, HTMLAudioElement>()

  get volume() {
    return this._volume
  }

  get sfxEnabled() {
    return this._sfxEnabled
  }

  get musicEnabled() {
    return this._musicEnabled
  }

  get lastError() {
    return this.audioError
  }

  /** À appeler depuis une interaction utilisateur pour respecter la politique autoplay. */
  unlockFromGesture() {
    if (typeof window === "undefined") return
    this.isUnlocked = true

    if (this.requestedMusicSrc && this._musicEnabled && !this.bgMusic) {
      this.playMusic(this.requestedMusicSrc)
    }
  }

  setVolume(volume: number) {
    this._volume = Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : 0.7
    if (this.bgMusic) {
      const gain = MUSIC_BASE_GAIN * (this.currentMusicModifier / MUSIC_REFERENCE_MODIFIER)
      this.bgMusic.volume = this._volume * gain
    }
    this.sfxPlayers.forEach((player, effect) => {
      player.volume = this._volume * SOUND_EFFECT_GAINS[effect]
    })
  }

  setSfxEnabled(enabled: boolean) {
    this._sfxEnabled = enabled
    if (!enabled) this.stopSoundEffects()
  }

  setMusicEnabled(enabled: boolean) {
    this._musicEnabled = enabled
    if (!enabled) {
      this.stopMusic(false)
    } else if (this.requestedMusicSrc && !this.bgMusic) {
      this.playMusic(this.requestedMusicSrc)
    }
  }

  toggleMusic() {
    this.setMusicEnabled(!this._musicEnabled)
    return this._musicEnabled
  }

  private createPlayer(source: string, loop = false) {
    const player = new Audio(source)
    player.preload = "auto"
    player.loop = loop
    return player
  }

  private fadeAudio(player: HTMLAudioElement, targetVolume: number, duration: number, onComplete?: () => void) {
    const startVolume = player.volume
    const startTime = performance.now()

    const step = (time: number) => {
      const progress = Math.min(1, (time - startTime) / duration)
      player.volume = Math.max(0, Math.min(1, startVolume + (targetVolume - startVolume) * progress))

      if (progress < 1) {
        window.requestAnimationFrame(step)
      } else {
        onComplete?.()
      }
    }

    window.requestAnimationFrame(step)
  }

  private playEffect(effect: SoundEffect) {
    if (typeof window === "undefined" || !this._sfxEnabled || !this.isUnlocked) return

    let player = this.sfxPlayers.get(effect)
    if (!player) {
      player = this.createPlayer(SOUND_EFFECTS[effect])
      player.addEventListener("error", () => {
        this.audioError = "Impossible de charger un effet sonore"
      })
      this.sfxPlayers.set(effect, player)
    }

    player.volume = this._volume * SOUND_EFFECT_GAINS[effect]
    player.currentTime = 0
    player.play().catch(() => {
      this.audioError = "Lecture audio bloquée par le navigateur"
    })
  }

  private stopSoundEffects() {
    this.sfxPlayers.forEach((player) => {
      player.pause()
      player.currentTime = 0
    })
  }

  playClick() {
    this.playEffect("click")
  }

  playItemCollect() {
    this.playEffect("discovery")
  }

  playClue() {
    this.playEffect("clue")
  }

  playUnlock() {
    this.playEffect("unlock")
  }

  playSceneTransition() {
    this.playEffect("transition")
  }

  playDialog() {
    this.playEffect("page")
  }

  playError() {
    this.playEffect("error")
  }

  playVictory() {
    this.playEffect("victory")
  }

  playMusic(src: string) {
    if (!src || typeof window === "undefined") return
    this.requestedMusicSrc = src
    if (!this._musicEnabled || !this.isUnlocked) return

    const musicPath = MUSIC_TRACKS[src]
    if (!musicPath) {
      this.audioError = `Piste musicale inconnue : ${src}`
      return
    }

    if (this.currentMusicSrc === src && this.bgMusic && !this.bgMusic.paused) return
    this.stopMusic(false)

    const track = gameMap.audio_tracks.find((candidate) => candidate.id === src)
    this.currentMusicModifier = track?.volume_modifier ?? MUSIC_REFERENCE_MODIFIER
    const player = this.createPlayer(musicPath, true)
    player.volume = 0
    player.addEventListener("error", () => {
      this.audioError = "Impossible de charger la musique d'ambiance"
    })
    this.bgMusic = player
    this.currentMusicSrc = src

    player.play().then(() => {
      if (this.bgMusic !== player) {
        player.pause()
        return
      }
      this.audioError = null
      const gain = MUSIC_BASE_GAIN * (this.currentMusicModifier / MUSIC_REFERENCE_MODIFIER)
      this.fadeAudio(player, this._volume * gain, 1100)
    }).catch(() => {
      if (this.bgMusic !== player) return
      this.audioError = "Lecture audio bloquée par le navigateur"
      this.bgMusic = null
      this.currentMusicSrc = null
    })
  }

  stopMusic(clearRequested = true) {
    const player = this.bgMusic
    this.bgMusic = null
    this.currentMusicSrc = null
    this.currentMusicModifier = MUSIC_REFERENCE_MODIFIER
    if (clearRequested) this.requestedMusicSrc = null
    if (!player) return

    if (typeof window === "undefined") {
      player.pause()
      player.currentTime = 0
      return
    }

    this.fadeAudio(player, 0, 300, () => {
      player.pause()
      player.currentTime = 0
    })
  }

  stopAll() {
    this.stopMusic()
    this.stopSoundEffects()
  }
}

export const audioService = new AudioService()
