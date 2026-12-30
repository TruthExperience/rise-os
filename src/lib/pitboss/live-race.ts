// PitBoss — Live Race Director data shaping.
//
// The UDP forwarder stores the latest decoded packet of every F1 game type in
// pitboss.telemetry_live_data.data = { capturedAt, packets: { session, lapData,
// participants, carTelemetry, carStatus, motion, ... } }. This module turns one
// snapshot into the flat, display-ready shape used by /pitboss/race-director.

export type FlagState = 'red' | 'yellow' | 'blue' | 'green' | 'none'

export interface LiveFlagZone {
  /** Start of the marshal zone as a fraction of the lap (0..1). */
  startFraction: number
  flag: number
  state: FlagState
}

export interface LiveCar {
  carIndex: number
  name: string
  raceNumber: number | null
  teamId: number | null
  ai: boolean
  position: number | null
  gridPosition: number | null
  lap: number
  lastLapMs: number | null
  currentLapMs: number | null
  lapDistanceM: number | null
  gapToLeaderMs: number | null
  /** Gap to the car directly ahead in the timing order, milliseconds. Null when unknown or leading. */
  gapToCarAheadMs: number | null
  /** Gap to the car directly behind in the timing order, milliseconds. Null when unknown or last. */
  gapToCarBehindMs: number | null
  pitStatus: number
  driverStatus: number
  resultStatus: number
  penalties: number
  warnings: number
  speedKph: number | null
  gear: number | null
  fuelKg: number | null
  tyre: string | null
  tyreAgeLaps: number | null
  fiaFlag: number
  drs: boolean
}

export interface LiveRace {
  raceKey: string
  leagueId: string
  leagueName: string
  rawSessionUid: string
  capturedAt: string
  updatedAt: string
  connectedDrivers: Array<{ driverId: string; name: string | null }>
  trackId: number | null
  trackName: string
  /** Circuit name suitable for trackMapFor(); null when the track is unknown. */
  trackMapCircuit: string | null
  sessionType: number
  sessionTypeLabel: string
  weather: number
  weatherLabel: string
  trackTempC: number | null
  airTempC: number | null
  totalLaps: number | null
  trackLengthM: number | null
  sessionTimeLeftS: number | null
  safetyCarStatus: number
  flag: FlagState
  zones: LiveFlagZone[]
  cars: LiveCar[]
}

// Official F1 25 / 2026 Season Pack track IDs. Names match the circuit names
// used by trackMapFor() where an outline exists.
const TRACKS: Record<number, { name: string; circuit: string | null }> = {
  0: { name: 'Melbourne', circuit: 'Albert Park Circuit' },
  2: { name: 'Shanghai', circuit: 'Shanghai International Circuit' },
  3: { name: 'Sakhir (Bahrain)', circuit: 'Bahrain International Circuit' },
  4: { name: 'Catalunya', circuit: 'Circuit de Barcelona-Catalunya' },
  5: { name: 'Monaco', circuit: 'Circuit de Monaco' },
  6: { name: 'Montreal', circuit: 'Circuit Gilles-Villeneuve' },
  7: { name: 'Silverstone', circuit: 'Silverstone Circuit' },
  9: { name: 'Hungaroring', circuit: 'Hungaroring' },
  10: { name: 'Spa', circuit: 'Circuit de Spa-Francorchamps' },
  11: { name: 'Monza', circuit: 'Autodromo Nazionale Monza' },
  12: { name: 'Singapore', circuit: 'Marina Bay Street Circuit' },
  13: { name: 'Suzuka', circuit: 'Suzuka International Racing Course' },
  14: { name: 'Abu Dhabi', circuit: 'Yas Marina Circuit' },
  15: { name: 'Texas', circuit: 'Circuit of the Americas' },
  16: { name: 'Brazil', circuit: 'Autódromo José Carlos Pace (Interlagos)' },
  17: { name: 'Austria', circuit: 'Red Bull Ring' },
  19: { name: 'Mexico', circuit: 'Autódromo Hermanos Rodríguez' },
  20: { name: 'Baku (Azerbaijan)', circuit: 'Baku City Circuit' },
  26: { name: 'Zandvoort', circuit: 'Circuit Zandvoort' },
  27: { name: 'Imola', circuit: 'Autodromo Enzo e Dino Ferrari' },
  29: { name: 'Jeddah', circuit: 'Jeddah Corniche Circuit' },
  30: { name: 'Miami', circuit: 'Miami International Autodrome' },
  31: { name: 'Las Vegas', circuit: 'Las Vegas Street Circuit' },
  32: { name: 'Losail', circuit: 'Losail International Circuit' },
  39: { name: 'Silverstone (Reverse)', circuit: 'Silverstone Circuit' },
  40: { name: 'Austria (Reverse)', circuit: 'Red Bull Ring' },
  41: { name: 'Zandvoort (Reverse)', circuit: 'Circuit Zandvoort' },
  42: { name: 'Madrid', circuit: null },
}

const COMPOUND: Record<number, string> = {
  16: 'SOFT',
  17: 'MEDIUM',
  18: 'HARD',
  7: 'INTER',
  8: 'WET',
}

const WEATHER = ['Clear', 'Light cloud', 'Overcast', 'Light rain', 'Heavy rain', 'Storm']

const SESSION_TYPES: Record<number, string> = {
  0: 'Unknown session',
  1: 'Practice 1',
  2: 'Practice 2',
  3: 'Practice 3',
  4: 'Short practice',
  5: 'Qualifying 1',
  6: 'Qualifying 2',
  7: 'Qualifying 3',
  8: 'Short qualifying',
  9: 'One-shot qualifying',
  10: 'Qualifying (OSQ)',
  11: 'Qualifying (short)',
  12: 'Sprint shootout 1',
  13: 'Sprint shootout 2',
  14: 'Sprint shootout 3',
  15: 'Race',
  16: 'Race (2 laps)',
  17: 'Time trial',
  18: 'Time trial',
}

const FLAG_NAMES: Record<number, FlagState> = {
  0: 'none',
  1: 'green',
  2: 'blue',
  3: 'yellow',
  4: 'red',
}

function stateForFlag(flag: number): FlagState {
  return FLAG_NAMES[flag] ?? 'none'
}

const FLAG_RANK: Record<FlagState, number> = { none: 0, green: 1, blue: 2, yellow: 3, red: 4 }

function historyState(flags: FlagState[]): FlagState {
  return flags.reduce<FlagState>(
    (worst, f) => (FLAG_RANK[f] > FLAG_RANK[worst] ? f : worst),
    'green'
  )
}

const positive = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null

function deltaMs(msPart: unknown, minPart: unknown): number | null {
  if (typeof msPart !== 'number' || !Number.isFinite(msPart)) return null
  if (msPart <= 0) return null
  const mins = typeof minPart === 'number' && Number.isFinite(minPart) ? minPart : 0
  return msPart + mins * 60_000
}

export function sessionTypeLabel(type: number): string {
  return SESSION_TYPES[type] ?? `Session type ${type}`
}

export function buildLiveRace(input: {
  leagueId: string
  leagueName: string
  rawSessionUid: string
  capturedAt: string
  updatedAt: string
  connectedDrivers: Array<{ driverId: string; name: string | null }>
  packets: Record<string, any> | null | undefined
}): LiveRace {
  const packets = input.packets ?? {}
  const session = packets.session ?? {}
  const lapData: any[] = packets.lapData?.lapData ?? []
  const participants: any[] = packets.participants?.participants ?? []
  const telemetry: any[] = packets.carTelemetry?.carTelemetryData ?? []
  const status: any[] = packets.carStatus?.carStatusData ?? []

  const trackId = typeof session.trackId === 'number' ? session.trackId : null
  const trackInfo = trackId !== null ? TRACKS[trackId] : undefined
  const trackLengthM = positive(session.trackLength)

  const numMarshalZones = Number(session.numMarshalZones ?? 0)
  const zones: LiveFlagZone[] = (Array.isArray(session.marshalZones) ? session.marshalZones : [])
    .slice(0, Number.isFinite(numMarshalZones) && numMarshalZones > 0 ? numMarshalZones : undefined)
    .map((z: any) => ({
      startFraction:
        typeof z?.zoneStart === 'number' && Number.isFinite(z.zoneStart)
          ? Math.min(1, Math.max(0, z.zoneStart))
          : 0,
      flag: Number(z?.zoneFlag ?? 0),
      state: stateForFlag(Number(z?.zoneFlag ?? 0)),
    }))

  const numActiveCars = Number(packets.participants?.numActiveCars ?? participants.length)
  const cars: LiveCar[] = []
  for (let i = 0; i < Math.min(participants.length, 24); i++) {
    const p = participants[i]
    if (!p || !p.name) continue
    if (i >= numActiveCars) continue
    const ld = lapData[i] ?? {}
    const tm = telemetry[i] ?? {}
    const st = status[i] ?? {}
    const name = String(p.name).replace(/\0/g, '').trim()
    if (!name) continue
    const gap = deltaMs(ld.deltaToRaceLeaderMSPart, ld.deltaToRaceLeaderMinutesPart)
    const gapAhead = deltaMs(ld.deltaToCarInFrontMSPart, ld.deltaToCarInFrontMinutesPart)
    const gapBehind = deltaMs(ld.deltaToCarBehindMSPart, ld.deltaToCarBehindMinutesPart)
    cars.push({
      carIndex: i,
      name,
      raceNumber: typeof p.raceNumber === 'number' ? p.raceNumber : null,
      teamId: typeof p.teamId === 'number' ? p.teamId : null,
      ai: p.aiControlled === 1,
      position: positive(ld.carPosition),
      gridPosition: positive(ld.gridPosition),
      lap: typeof ld.currentLapNum === 'number' ? ld.currentLapNum : 0,
      lastLapMs: positive(ld.lastLapTimeInMS),
      currentLapMs: positive(ld.currentLapTimeInMS),
      lapDistanceM:
        typeof ld.lapDistance === 'number' && Number.isFinite(ld.lapDistance)
          ? Math.max(0, ld.lapDistance)
          : null,
      gapToLeaderMs: gap,
      gapToCarAheadMs: gapAhead,
      gapToCarBehindMs: gapBehind,
      pitStatus: Number(ld.pitStatus ?? 0),
      driverStatus: Number(ld.driverStatus ?? 0),
      resultStatus: Number(ld.resultStatus ?? 0),
      penalties: Number(ld.penalties ?? 0),
      warnings: Number(ld.totalWarnings ?? 0),
      speedKph: typeof tm.speed === 'number' ? tm.speed : null,
      gear: typeof tm.gear === 'number' ? tm.gear : null,
      fuelKg: typeof st.fuelInTank === 'number' ? st.fuelInTank : null,
      tyre: COMPOUND[Number(st.visualTyreCompound)] ?? null,
      tyreAgeLaps: typeof st.tyresAgeLaps === 'number' ? st.tyresAgeLaps : null,
      fiaFlag: Number(st.vehicleFiaFlags ?? 0),
      drs: st.drsAllowed === 1 || tm.drs === 1,
    })
  }
  cars.sort((a, b) => {
    if (a.position !== null && b.position !== null && a.position !== b.position) {
      return a.position - b.position
    }
    if (a.position !== null) return -1
    if (b.position !== null) return 1
    return a.carIndex - b.carIndex
  })

  const zoneState = historyState(zones.map((z) => z.state).filter((s) => s !== 'none'))
  const safetyCarStatus = Number(session.safetyCarStatus ?? 0)
  let flag: FlagState = zoneState
  if (safetyCarStatus === 1 || safetyCarStatus === 2) {
    if (flag !== 'red') flag = 'yellow'
  }

  return {
    raceKey: `${input.leagueId}:${input.rawSessionUid}`,
    leagueId: input.leagueId,
    leagueName: input.leagueName,
    rawSessionUid: input.rawSessionUid,
    capturedAt: input.capturedAt,
    updatedAt: input.updatedAt,
    connectedDrivers: input.connectedDrivers,
    trackId,
    trackName: trackInfo?.name ?? (trackId !== null ? `Track #${trackId}` : 'Unknown circuit'),
    trackMapCircuit: trackInfo?.circuit ?? null,
    sessionType: Number(session.sessionType ?? 0),
    sessionTypeLabel: sessionTypeLabel(Number(session.sessionType ?? 0)),
    weather: Number(session.weather ?? 0),
    weatherLabel: WEATHER[Number(session.weather ?? 0)] ?? 'Unknown',
    trackTempC: typeof session.trackTemperature === 'number' ? session.trackTemperature : null,
    airTempC: typeof session.airTemperature === 'number' ? session.airTemperature : null,
    totalLaps: positive(session.totalLaps),
    trackLengthM,
    sessionTimeLeftS:
      typeof session.sessionTimeLeft === 'number' ? session.sessionTimeLeft : null,
    safetyCarStatus,
    flag,
    zones,
    cars,
  }
}

export function safetyCarLabel(status: number): string | null {
  if (status === 1) return 'SAFETY CAR'
  if (status === 2) return 'VSC'
  if (status === 3) return 'FORMATION LAP'
  return null
}
