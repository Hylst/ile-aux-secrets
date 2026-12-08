import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { Mp3Encoder } from "@breezystack/lamejs"

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const musicDir = path.join(projectRoot, "public/audio/music")
const sfxDir = path.join(projectRoot, "public/audio/sfx")
const sampleRate = 22050
const bitRate = 64
const frameSize = 1152

fs.mkdirSync(musicDir, { recursive: true })
fs.mkdirSync(sfxDir, { recursive: true })

const musicTracks = [
  { file: "title-theme.mp3", seconds: 24, seed: 251, texture: "beacon", chord: [146.83, 220, 293.66, 440], movement: 0.11 },
  { file: "onboarding-voyage.mp3", seconds: 26, seed: 11, texture: "surf", chord: [110, 164.81, 220, 329.63], movement: 0.12 },
  { file: "shoreline.mp3", seconds: 28, seed: 23, texture: "surf", chord: [98, 146.83, 196, 293.66], movement: 0.1 },
  { file: "woodland.mp3", seconds: 28, seed: 37, texture: "leaves", chord: [110, 164.81, 220, 277.18], movement: 0.13 },
  { file: "glade.mp3", seconds: 28, seed: 41, texture: "glade", chord: [130.81, 196, 261.63, 329.63], movement: 0.16 },
  { file: "cavern.mp3", seconds: 28, seed: 53, texture: "cavern", chord: [73.42, 110, 146.83, 220], movement: 0.07 },
  { file: "ruins.mp3", seconds: 28, seed: 67, texture: "ruins", chord: [82.41, 123.47, 164.81, 246.94], movement: 0.08 },
  { file: "highlands.mp3", seconds: 28, seed: 71, texture: "wind", chord: [87.31, 130.81, 174.61, 261.63], movement: 0.09 },
  { file: "montagne-climax.mp3", seconds: 28, seed: 263, texture: "storm", chord: [65.41, 98, 130.81, 196], movement: 0.15 },
  { file: "cove.mp3", seconds: 28, seed: 83, texture: "cove", chord: [98, 146.83, 185, 246.94], movement: 0.12 },
  { file: "archives.mp3", seconds: 28, seed: 97, texture: "paper", chord: [82.41, 110, 164.81, 220], movement: 0.06 },
  { file: "observatory.mp3", seconds: 28, seed: 101, texture: "stars", chord: [110, 164.81, 220, 277.18], movement: 0.18 },
  { file: "chapel.mp3", seconds: 28, seed: 113, texture: "water", chord: [98, 146.83, 196, 293.66], movement: 0.08 },
  { file: "epave.mp3", seconds: 28, seed: 131, texture: "hull", chord: [73.42, 110, 146.83, 220], movement: 0.06 },
  { file: "ancres.mp3", seconds: 28, seed: 139, texture: "chains", chord: [82.41, 123.47, 164.81, 246.94], movement: 0.08 },
  { file: "phare.mp3", seconds: 28, seed: 151, texture: "beacon", chord: [87.31, 130.81, 174.61, 261.63], movement: 0.1 },
  { file: "sanctuaire.mp3", seconds: 28, seed: 157, texture: "basalt", chord: [73.42, 110, 146.83, 220], movement: 0.06 },
  { file: "jardin.mp3", seconds: 28, seed: 163, texture: "fireflies", chord: [98, 146.83, 196, 293.66], movement: 0.14 },
  { file: "cabane.mp3", seconds: 28, seed: 167, texture: "paper", chord: [87.31, 130.81, 174.61, 220], movement: 0.07 },
  { file: "radio.mp3", seconds: 28, seed: 173, texture: "radio", chord: [77.78, 116.54, 155.56, 233.08], movement: 0.09 },
  { file: "lagune.mp3", seconds: 28, seed: 179, texture: "underwater", chord: [65.41, 98, 130.81, 196], movement: 0.07 },
  { file: "observatoire-jour.mp3", seconds: 28, seed: 181, texture: "brass", chord: [110, 164.81, 220, 277.18], movement: 0.12 },
  { file: "epilogue-tresor.mp3", seconds: 28, seed: 229, texture: "water", chord: [130.81, 196, 261.63, 329.63], movement: 0.1 },
  { file: "epilogue-secret.mp3", seconds: 28, seed: 233, texture: "stars", chord: [110, 164.81, 220, 277.18], movement: 0.16 },
  { file: "epilogue-depart.mp3", seconds: 28, seed: 239, texture: "surf", chord: [98, 146.83, 196, 293.66], movement: 0.09 },
  // cale-1782.mp3, carre-capitaine.mp3 et chambre-cartes.mp3 viennent
  // d'AudioGen Stable Audio 3 et ne sont pas reproduits par ce script.
  { file: "chapelle-basse.mp3", seconds: 28, seed: 277, texture: "water", chord: [82.41, 123.47, 164.81, 220], movement: 0.07 },
  { file: "epilogue-passeuse.mp3", seconds: 28, seed: 281, texture: "water", chord: [110, 164.81, 220, 329.63], movement: 0.11 },
  { file: "maison-emile.mp3", seconds: 28, seed: 331, texture: "hearth", chord: [98, 146.83, 196, 246.94], movement: 0.06 },
]

const soundEffects = [
  { file: "ui-click.mp3", kind: "click", seconds: 0.18, seed: 149 },
  { file: "item-discovery.mp3", kind: "discovery", seconds: 1.15, seed: 163 },
  { file: "clue-reveal.mp3", kind: "clue", seconds: 1.05, seed: 269 },
  { file: "zone-unlock.mp3", kind: "unlock", seconds: 1.45, seed: 179 },
  { file: "scene-transition.mp3", kind: "transition", seconds: 0.72, seed: 191 },
  { file: "journal-page.mp3", kind: "page", seconds: 0.34, seed: 197 },
  { file: "error-thud.mp3", kind: "error", seconds: 0.32, seed: 211 },
  { file: "victory-chime.mp3", kind: "victory", seconds: 2.2, seed: 227 },
  { file: "radio-static.mp3", kind: "radio", seconds: 1.6, seed: 293 },
  { file: "lagoon-breath.mp3", kind: "lagoon", seconds: 2.6, seed: 307 },
]

function randomGenerator(seed) {
  let value = seed >>> 0
  return () => {
    value += 0x6d2b79f5
    let mixed = value
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1)
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61)
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

function encodeMp3(filename, seconds, renderSample) {
  const encoder = new Mp3Encoder(2, sampleRate, bitRate)
  const frameLeft = new Int16Array(frameSize)
  const frameRight = new Int16Array(frameSize)
  const chunks = []
  const totalSamples = Math.ceil(seconds * sampleRate)

  for (let offset = 0; offset < totalSamples; offset += frameSize) {
    frameLeft.fill(0)
    frameRight.fill(0)
    const frameLength = Math.min(frameSize, totalSamples - offset)

    for (let sample = 0; sample < frameLength; sample += 1) {
      const [left, right] = renderSample(offset + sample)
      frameLeft[sample] = Math.max(-32767, Math.min(32767, Math.round(left * 32767)))
      frameRight[sample] = Math.max(-32767, Math.min(32767, Math.round(right * 32767)))
    }

    const encoded = encoder.encodeBuffer(frameLeft, frameRight)
    if (encoded.length) chunks.push(Buffer.from(encoded))
  }

  const lastFrame = encoder.flush()
  if (lastFrame.length) chunks.push(Buffer.from(lastFrame))

  const outputPath = path.join(filename.startsWith("sfx/") ? sfxDir : musicDir, path.basename(filename))
  fs.writeFileSync(outputPath, Buffer.concat(chunks))
  const sizeKb = (fs.statSync(outputPath).size / 1024).toFixed(1)
  process.stdout.write(`${path.relative(projectRoot, outputPath)} ${sizeKb} KB\n`)
}

function createMusicRenderer(track) {
  const random = randomGenerator(track.seed)
  const phasesLeft = track.chord.map(() => random() * Math.PI * 2)
  const phasesRight = track.chord.map(() => random() * Math.PI * 2)
  const lowpass = [0, 0]
  const highpass = [0, 0]
  const duration = track.seconds
  const weights = track.chord.map((_, index) => 1 / (1 + index * 0.7))

  return (index) => {
    const time = index / sampleRate
    const fade = Math.min(1, time / 1.2, (duration - time) / 1.2)
    const slowBreath = 0.72 + 0.18 * Math.sin((time * Math.PI * 2) / 13 + track.seed)
    const swell = (Math.sin((time * Math.PI * 2) / (track.texture === "surf" || track.texture === "cove" ? 8.7 : 15.5) + track.seed) + 1) / 2
    const noise = [random() * 2 - 1, random() * 2 - 1]
    const cutoff = track.texture === "leaves" || track.texture === "paper" ? 0.024 : 0.012
    let leftTexture = 0
    let rightTexture = 0

    for (let side = 0; side < 2; side += 1) {
      lowpass[side] += (noise[side] - lowpass[side]) * cutoff
      const high = noise[side] - lowpass[side]
      highpass[side] += (high - highpass[side]) * 0.16
      const filteredAir = high - highpass[side] * 0.55
      let texture = 0

      if (track.texture === "surf" || track.texture === "cove") {
        texture = lowpass[side] * (0.055 + 0.105 * swell) + filteredAir * 0.025
      } else if (track.texture === "leaves" || track.texture === "paper") {
        texture = lowpass[side] * 0.022 + filteredAir * (0.026 + 0.026 * swell)
      } else if (track.texture === "wind") {
        texture = lowpass[side] * (0.065 + 0.045 * swell) + filteredAir * 0.024
      } else if (track.texture === "cavern") {
        texture = lowpass[side] * 0.08 + filteredAir * 0.012
      } else if (track.texture === "ruins") {
        texture = lowpass[side] * 0.05 + filteredAir * 0.018
      } else if (track.texture === "glade" || track.texture === "stars") {
        texture = lowpass[side] * 0.025 + filteredAir * 0.018
      } else if (track.texture === "hull") {
        texture = lowpass[side] * (0.048 + 0.02 * swell) + filteredAir * 0.01 + Math.sin(time * Math.PI * 2 * 0.19 + track.seed) * 0.004
      } else if (track.texture === "chains") {
        texture = lowpass[side] * 0.04 + filteredAir * (0.018 + 0.022 * swell) + Math.sin(time * Math.PI * 2 * 0.63 + track.seed) * 0.003
      } else if (track.texture === "beacon") {
        texture = lowpass[side] * 0.055 + filteredAir * 0.018 + Math.sin(time * Math.PI * 2 * 0.11 + track.seed) * 0.005
      } else if (track.texture === "storm") {
        texture = lowpass[side] * (0.07 + 0.055 * swell) + filteredAir * 0.03 + Math.sin(time * Math.PI * 2 * 0.27 + track.seed) * 0.005
      } else if (track.texture === "basalt") {
        texture = lowpass[side] * 0.075 + filteredAir * 0.008 + Math.sin(time * Math.PI * 2 * 0.08 + track.seed) * 0.004
      } else if (track.texture === "fireflies") {
        texture = lowpass[side] * 0.022 + filteredAir * 0.014 + Math.sin(time * Math.PI * 2 * 0.07 + track.seed) * 0.006
      } else if (track.texture === "radio") {
        texture = lowpass[side] * 0.03 + filteredAir * 0.04 + Math.sin(time * Math.PI * 2 * 0.5 + track.seed) * 0.002
      } else if (track.texture === "underwater") {
        texture = lowpass[side] * 0.09 + filteredAir * 0.006 + Math.sin(time * Math.PI * 2 * 0.05 + track.seed) * 0.004
      } else if (track.texture === "brass") {
        texture = lowpass[side] * 0.035 + filteredAir * 0.022 + Math.sin(time * Math.PI * 2 * 0.42 + track.seed) * 0.003
      } else if (track.texture === "hearth") {
        texture = lowpass[side] * (0.04 + 0.022 * swell) + filteredAir * 0.01 + Math.sin(time * Math.PI * 2 * 0.13 + track.seed) * 0.003
      } else {
        texture = lowpass[side] * 0.045 + filteredAir * 0.014
      }

      const panNoise = (noise[side] - noise[1 - side]) * 0.012
      if (side === 0) leftTexture = texture + panNoise
      else rightTexture = texture + panNoise
    }

    let leftPad = 0
    let rightPad = 0
    for (let tone = 0; tone < track.chord.length; tone += 1) {
      const frequency = track.chord[tone] * (1 + 0.0007 * Math.sin(time * 0.19 + tone))
      const amplitude = 0.052 * weights[tone]
      leftPad += (Math.sin(phasesLeft[tone]) + 0.16 * Math.sin(phasesLeft[tone] * 2.01)) * amplitude
      rightPad += (Math.sin(phasesRight[tone]) + 0.16 * Math.sin(phasesRight[tone] * 2.01)) * amplitude
      phasesLeft[tone] += (Math.PI * 2 * frequency) / sampleRate
      phasesRight[tone] += (Math.PI * 2 * frequency * 1.001) / sampleRate
    }

    let shimmer = 0
    if (track.texture === "glade" || track.texture === "stars" || track.texture === "water") {
      const shimmerRate = track.texture === "stars" ? 0.17 : 0.095
      shimmer = Math.sin(time * shimmerRate * Math.PI * 2 + track.seed) * (0.012 + 0.012 * swell)
    }

    const motion = 0.84 + track.movement * Math.sin((time * Math.PI * 2) / 19 + track.seed / 3)
    const left = Math.tanh((leftPad * slowBreath + leftTexture + shimmer) * motion * fade * 1.5) * 0.78
    const right = Math.tanh((rightPad * slowBreath + rightTexture + shimmer) * motion * fade * 1.5) * 0.78
    return [left, right]
  }
}

function notesAt(time, notes) {
  let value = 0
  for (const note of notes) {
    const elapsed = time - note.start
    if (elapsed < 0 || elapsed > note.length) continue
    const envelope = Math.exp(-elapsed * note.decay)
    const phase = Math.PI * 2 * note.frequency * elapsed
    const bell = Math.sin(phase) + 0.28 * Math.sin(phase * 2.72) + 0.1 * Math.sin(phase * 4.18)
    value += bell * envelope * note.gain
  }
  return value
}

function createEffectRenderer(effect) {
  const random = randomGenerator(effect.seed)
  const duration = effect.seconds
  const notes = {
    discovery: [523.25, 659.25, 783.99, 1046.5].map((frequency, index) => ({ frequency, start: index * 0.13, length: 0.78, decay: 4.2, gain: 0.14 })),
    clue: [493.88, 659.25, 987.77].map((frequency, index) => ({ frequency, start: index * 0.16, length: 0.92, decay: 5.1, gain: 0.11 })),
    unlock: [261.63, 329.63, 392, 523.25, 659.25].map((frequency, index) => ({ frequency, start: index * 0.12, length: 0.95, decay: 3.4, gain: 0.1 })),
    victory: [392, 493.88, 587.33, 783.99, 987.77].map((frequency, index) => ({ frequency, start: index * 0.19, length: 1.65, decay: 2.15, gain: 0.1 })),
  }[effect.kind] ?? []
  const rightNotes = notes.map((note) => ({ ...note, frequency: note.frequency * 1.003 }))
  let lowpassLeft = 0
  let lowpassRight = 0
  let crackleEnvelope = 0

  return (index) => {
    const time = index / sampleRate
    const fade = Math.min(1, time / 0.012, (duration - time) / 0.12)
    const noiseLeft = random() * 2 - 1
    const noiseRight = random() * 2 - 1
    const bell = notesAt(time, notes)
    let left = 0
    let right = 0

    if (effect.kind === "click") {
      const envelope = Math.exp(-time * 42)
      left = noiseLeft * envelope * 0.17 + Math.sin(time * Math.PI * 2 * 170) * envelope * 0.19
      right = noiseRight * envelope * 0.17 + Math.sin(time * Math.PI * 2 * 174) * envelope * 0.19
    } else if (effect.kind === "discovery" || effect.kind === "clue" || effect.kind === "unlock" || effect.kind === "victory") {
      left = bell
      right = notesAt(time, rightNotes)
    } else if (effect.kind === "page") {
      lowpassLeft += (noiseLeft - lowpassLeft) * 0.035
      lowpassRight += (noiseRight - lowpassRight) * 0.035
      const rustle = (noiseLeft - lowpassLeft) * 0.12
      const rustleRight = (noiseRight - lowpassRight) * 0.12
      const envelope = Math.sin(Math.PI * Math.min(1, time / duration)) ** 1.4
      left = rustle * envelope
      right = rustleRight * envelope
    } else if (effect.kind === "transition") {
      const envelope = Math.sin(Math.PI * Math.min(1, time / duration)) ** 1.5
      lowpassLeft += (noiseLeft - lowpassLeft) * (0.12 - 0.1 * (time / duration))
      lowpassRight += (noiseRight - lowpassRight) * (0.12 - 0.1 * (time / duration))
      const sweep = Math.sin(Math.PI * 2 * (155 - 95 * (time / duration)) * time)
      left = (lowpassLeft * 0.16 + sweep * 0.09) * envelope
      right = (lowpassRight * 0.16 + sweep * 0.09) * envelope
    } else if (effect.kind === "error") {
      const phase = Math.PI * 2 * (128 * time - (24 / duration) * time * time)
      const thud = Math.sin(phase) * Math.exp(-time * 13) * 0.3
      const click = (noiseLeft + noiseRight) * 0.035 * Math.exp(-time * 48)
      left = thud + click
      right = thud * 0.98 + click
    } else if (effect.kind === "radio") {
      lowpassLeft += (noiseLeft - lowpassLeft) * 0.25
      lowpassRight += (noiseRight - lowpassRight) * 0.25
      crackleEnvelope *= 0.86
      if (random() > 0.997) crackleEnvelope = 0.45 + random() * 0.35
      const crackle = (noiseLeft * 0.6 + noiseRight * 0.4) * crackleEnvelope * 0.22
      const hum = Math.sin(time * Math.PI * 2 * 92) * 0.035 + Math.sin(time * Math.PI * 2 * 184) * 0.012
      const envelope = Math.min(1, time / 0.06, (duration - time) / 0.18)
      left = ((noiseLeft - lowpassLeft) * 0.18 + hum + crackle) * envelope
      right = ((noiseRight - lowpassRight) * 0.18 + hum * 0.98 + crackle * 0.9) * envelope
    } else if (effect.kind === "lagoon") {
      lowpassLeft += (noiseLeft - lowpassLeft) * 0.018
      lowpassRight += (noiseRight - lowpassRight) * 0.018
      const swell = Math.sin(Math.PI * Math.min(1, time / duration)) ** 1.2
      const bubble = Math.sin(time * Math.PI * 2 * (70 + 12 * Math.sin(time * 1.7))) * 0.02
      left = (lowpassLeft * 0.35 + bubble) * swell
      right = (lowpassRight * 0.35 + bubble * 0.9) * swell
    }

    const finalLeft = Math.tanh(left * fade * 1.5) * 0.82
    const finalRight = Math.tanh(right * fade * 1.5) * 0.82
    return [finalLeft, finalRight]
  }
}

for (const track of musicTracks) {
  encodeMp3(track.file, track.seconds, createMusicRenderer(track))
}

for (const effect of soundEffects) {
  encodeMp3(`sfx/${effect.file}`, effect.seconds, createEffectRenderer(effect))
}
