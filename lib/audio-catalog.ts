import { gameMap, type AudioTrack } from "./game-data"

/** Retrouve une piste dans le catalogue unique du jeu, musique ou effet. */
export function findAudioTrack(trackId: string): AudioTrack | undefined {
  return gameMap.audio_tracks.find((track) => track.id === trackId)
}
