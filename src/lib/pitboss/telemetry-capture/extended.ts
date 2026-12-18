// extended.ts — Packet types the original capture layer skipped.
//
// Covers Event, FinalClassification, LobbyInfo, SessionHistory, TyreSets,
// MotionEx, TimeTrial, LapPositions and CarTelemetry2 for F1 23-26. Layouts
// are packed little-endian structs from EA's UDP specifications (F1 24/25/26
// output structure files and F1 23 packet sizes from the published spec).
// Packet sizes are validated by listener.ts and forwarder.ts before decode.

import { HEADER_SIZE_BYTES, parseHeader, PacketHeader } from './header';

class Reader {
  private offset: number;
  constructor(private buf: Buffer, offset = 0) {
    this.offset = offset;
  }
  u8(): number {
    const v = this.buf.readUInt8(this.offset);
    this.offset += 1;
    return v;
  }
  i8(): number {
    const v = this.buf.readInt8(this.offset);
    this.offset += 1;
    return v;
  }
  u16(): number {
    const v = this.buf.readUInt16LE(this.offset);
    this.offset += 2;
    return v;
  }
  i16(): number {
    const v = this.buf.readInt16LE(this.offset);
    this.offset += 2;
    return v;
  }
  u32(): number {
    const v = this.buf.readUInt32LE(this.offset);
    this.offset += 4;
    return v;
  }
  f32(): number {
    const v = this.buf.readFloatLE(this.offset);
    this.offset += 4;
    return v;
  }
  f64(): number {
    const v = this.buf.readDoubleLE(this.offset);
    this.offset += 8;
    return v;
  }
  cstr(len: number): string {
    const slice = this.buf.subarray(this.offset, this.offset + len);
    this.offset += len;
    const nullIdx = slice.indexOf(0);
    return (nullIdx === -1 ? slice : slice.subarray(0, nullIdx)).toString('utf-8');
  }
}

function carsFor(year: number): number {
  return year === 26 ? 24 : 22;
}

// ---------------------------------------------------------------------
// Event — 45 bytes in every supported format.
// ---------------------------------------------------------------------

export interface PacketEventData {
  header: PacketHeader;
  eventStringCode: string;
  details: EventDetails;
}

export interface EventDetails {
  raw: string;
  sessionStarted?: boolean;
  sessionEnded?: boolean;
  chequeredFlag?: boolean;
  redFlag?: boolean;
  lightsOut?: boolean;
  drsEnabled?: boolean;
  fastestLap?: { vehicleIdx: number; lapTime: number };
  retirement?: { vehicleIdx: number; reason: number | null };
  drsDisabled?: { reason: number | null };
  teamMateInPits?: { vehicleIdx: number };
  raceWinner?: { vehicleIdx: number };
  penalty?: {
    penaltyType: number;
    infringementType: number;
    vehicleIdx: number;
    otherVehicleIdx: number;
    time: number;
    lapNum: number;
    placesGained: number;
  };
  speedTrap?: {
    vehicleIdx: number;
    speed: number;
    isOverallFastestInSession: number;
    isDriverFastestInSession: number;
    fastestVehicleIdxInSession: number;
    fastestSpeedInSession: number;
  };
  startLights?: { numLights: number };
  driveThroughServed?: { vehicleIdx: number };
  stopGoServed?: { vehicleIdx: number; stopTime: number };
  flashback?: { frameIdentifier: number; sessionTime: number };
  buttons?: { buttonStatus: number };
  overtake?: { overtakingVehicleIdx: number; beingOvertakenVehicleIdx: number };
  safetyCar?: { safetyCarType: number; eventType: number };
  collision?: { vehicle1Idx: number; vehicle2Idx: number; severity: number | null };
  unknownCode?: boolean;
}

export function parseEvent(buf: Buffer, year: number): PacketEventData {
  const header = parseHeader(buf);
  // Event codes are printable ASCII. Strip zero padding / control bytes so a
  // malformed packet cannot put NUL characters into the stored JSON snapshot
  // (Postgres JSONB rejects them with "unsupported Unicode escape sequence").
  const code = buf
    .toString('latin1', HEADER_SIZE_BYTES, HEADER_SIZE_BYTES + 4)
    .replace(/[^\x20-\x7E]/g, '')
    .trim();
  const detailsOffset = HEADER_SIZE_BYTES + 4;
  const raw = buf.subarray(detailsOffset).toString('hex');
  const r = new Reader(buf, detailsOffset);
  const details: EventDetails = { raw };

  switch (code) {
    case 'SSTA':
      details.sessionStarted = true;
      break;
    case 'SEND':
      details.sessionEnded = true;
      break;
    case 'FTLP':
      details.fastestLap = { vehicleIdx: r.u8(), lapTime: r.f32() };
      break;
    case 'RTMT':
      details.retirement = { vehicleIdx: r.u8(), reason: year >= 25 ? r.u8() : null };
      break;
    case 'DRSE':
      details.drsEnabled = true;
      break;
    case 'DRSD':
      details.drsDisabled = { reason: year >= 24 ? r.u8() : null };
      break;
    case 'TMPT':
      details.teamMateInPits = { vehicleIdx: r.u8() };
      break;
    case 'RCWN':
      details.raceWinner = { vehicleIdx: r.u8() };
      break;
    case 'PENA':
      details.penalty = {
        penaltyType: r.u8(),
        infringementType: r.u8(),
        vehicleIdx: r.u8(),
        otherVehicleIdx: r.u8(),
        time: r.u8(),
        lapNum: r.u8(),
        placesGained: r.u8(),
      };
      break;
    case 'SPTP':
      details.speedTrap = {
        vehicleIdx: r.u8(),
        speed: r.f32(),
        isOverallFastestInSession: r.u8(),
        isDriverFastestInSession: r.u8(),
        fastestVehicleIdxInSession: r.u8(),
        fastestSpeedInSession: r.f32(),
      };
      break;
    case 'STLG':
      details.startLights = { numLights: r.u8() };
      break;
    case 'LGOT':
      details.lightsOut = true;
      break;
    case 'DTSV':
      details.driveThroughServed = { vehicleIdx: r.u8() };
      break;
    case 'SGSV':
      details.stopGoServed = { vehicleIdx: r.u8(), stopTime: r.f32() };
      break;
    case 'FLBK':
      details.flashback = { frameIdentifier: r.u32(), sessionTime: r.f32() };
      break;
    case 'BUTN':
      details.buttons = { buttonStatus: r.u32() };
      break;
    case 'RDFL':
      details.redFlag = true;
      break;
    case 'OVTK':
      details.overtake = { overtakingVehicleIdx: r.u8(), beingOvertakenVehicleIdx: r.u8() };
      break;
    case 'SCAR':
      details.safetyCar = { safetyCarType: r.u8(), eventType: r.u8() };
      break;
    case 'COLL':
      details.collision = {
        vehicle1Idx: r.u8(),
        vehicle2Idx: r.u8(),
        severity: year >= 26 ? r.u8() : null,
      };
      break;
    case 'CHQF':
      details.chequeredFlag = true;
      break;
    default:
      details.unknownCode = true;
  }

  return { header, eventStringCode: code, details };
}

// ---------------------------------------------------------------------
// FinalClassification
// ---------------------------------------------------------------------

export interface FinalClassificationData {
  position: number;
  numLaps: number;
  gridPosition: number;
  points: number;
  numPitStops: number;
  resultStatus: number;
  resultReason: number | null;
  bestLapTimeInMS: number;
  totalRaceTime: number;
  penaltiesTime: number;
  numPenalties: number;
  numTyreStints: number;
  tyreStintsActual: number[];
  tyreStintsVisual: number[];
  tyreStintsEndLaps: number[];
}

export interface PacketFinalClassificationData {
  header: PacketHeader;
  numCars: number;
  classificationData: FinalClassificationData[];
}

export function parseFinalClassification(buf: Buffer, year: number): PacketFinalClassificationData {
  const header = parseHeader(buf);
  const r = new Reader(buf, HEADER_SIZE_BYTES);
  const numCars = r.u8();
  const count = carsFor(year);
  const hasReason = year >= 25;
  const classificationData: FinalClassificationData[] = [];
  for (let i = 0; i < count; i++) {
    const position = r.u8();
    const numLaps = r.u8();
    const gridPosition = r.u8();
    const points = r.u8();
    const numPitStops = r.u8();
    const resultStatus = r.u8();
    const resultReason = hasReason ? r.u8() : null;
    const bestLapTimeInMS = r.u32();
    const totalRaceTime = r.f64();
    const penaltiesTime = r.u8();
    const numPenalties = r.u8();
    const numTyreStints = r.u8();
    const read8 = () => Array.from({ length: 8 }, () => r.u8());
    classificationData.push({
      position,
      numLaps,
      gridPosition,
      points,
      numPitStops,
      resultStatus,
      resultReason,
      bestLapTimeInMS,
      totalRaceTime,
      penaltiesTime,
      numPenalties,
      numTyreStints,
      tyreStintsActual: read8(),
      tyreStintsVisual: read8(),
      tyreStintsEndLaps: read8(),
    });
  }
  return { header, numCars, classificationData };
}

// ---------------------------------------------------------------------
// LobbyInfo
// ---------------------------------------------------------------------

export interface LobbyInfoData {
  aiControlled: number;
  teamId: number;
  nationality: number;
  platform: number;
  name: string;
  carNumber: number;
  yourTelemetry: number | null;
  showOnlineNames: number | null;
  techLevel: number | null;
  readyStatus: number;
}

export interface PacketLobbyInfoData {
  header: PacketHeader;
  numPlayers: number;
  lobbyPlayers: LobbyInfoData[];
}

export function parseLobbyInfo(buf: Buffer, year: number): PacketLobbyInfoData {
  const header = parseHeader(buf);
  const r = new Reader(buf, HEADER_SIZE_BYTES);
  const numPlayers = r.u8();
  const count = carsFor(year);
  const nameLen = year >= 25 ? 32 : 48;
  const lobbyPlayers: LobbyInfoData[] = [];
  for (let i = 0; i < count; i++) {
    const aiControlled = r.u8();
    const teamId = year >= 26 ? r.u16() : r.u8();
    const nationality = r.u8();
    const platform = r.u8();
    const name = r.cstr(nameLen);
    const carNumber = r.u8();
    let yourTelemetry: number | null = null;
    let showOnlineNames: number | null = null;
    let techLevel: number | null = null;
    if (year >= 24) {
      yourTelemetry = r.u8();
      showOnlineNames = r.u8();
      techLevel = r.u16();
    }
    const readyStatus = r.u8();
    lobbyPlayers.push({
      aiControlled,
      teamId,
      nationality,
      platform,
      name,
      carNumber,
      yourTelemetry,
      showOnlineNames,
      techLevel,
      readyStatus,
    });
  }
  return { header, numPlayers, lobbyPlayers };
}

// ---------------------------------------------------------------------
// SessionHistory — 1460 bytes in every supported format.
// ---------------------------------------------------------------------

export interface LapHistoryData {
  lapTimeInMS: number;
  sector1TimeMSPart: number;
  sector1TimeMinutesPart: number;
  sector2TimeMSPart: number;
  sector2TimeMinutesPart: number;
  sector3TimeMSPart: number;
  sector3TimeMinutesPart: number;
  lapValidBitFlags: number;
}

export interface TyreStintHistoryData {
  endLap: number;
  tyreActualCompound: number;
  tyreVisualCompound: number;
}

export interface PacketSessionHistoryData {
  header: PacketHeader;
  carIdx: number;
  numLaps: number;
  numTyreStints: number;
  bestLapTimeLapNum: number;
  bestSector1LapNum: number;
  bestSector2LapNum: number;
  bestSector3LapNum: number;
  lapHistoryData: LapHistoryData[];
  tyreStintsHistoryData: TyreStintHistoryData[];
}

export function parseSessionHistory(buf: Buffer): PacketSessionHistoryData {
  const header = parseHeader(buf);
  const r = new Reader(buf, HEADER_SIZE_BYTES);
  const carIdx = r.u8();
  const numLaps = r.u8();
  const numTyreStints = r.u8();
  const bestLapTimeLapNum = r.u8();
  const bestSector1LapNum = r.u8();
  const bestSector2LapNum = r.u8();
  const bestSector3LapNum = r.u8();

  const lapHistoryData: LapHistoryData[] = [];
  for (let i = 0; i < 100; i++) {
    lapHistoryData.push({
      lapTimeInMS: r.u32(),
      sector1TimeMSPart: r.u16(),
      sector1TimeMinutesPart: r.u8(),
      sector2TimeMSPart: r.u16(),
      sector2TimeMinutesPart: r.u8(),
      sector3TimeMSPart: r.u16(),
      sector3TimeMinutesPart: r.u8(),
      lapValidBitFlags: r.u8(),
    });
  }

  const tyreStintsHistoryData: TyreStintHistoryData[] = [];
  for (let i = 0; i < 8; i++) {
    tyreStintsHistoryData.push({
      endLap: r.u8(),
      tyreActualCompound: r.u8(),
      tyreVisualCompound: r.u8(),
    });
  }

  return {
    header,
    carIdx,
    numLaps,
    numTyreStints,
    bestLapTimeLapNum,
    bestSector1LapNum,
    bestSector2LapNum,
    bestSector3LapNum,
    lapHistoryData,
    tyreStintsHistoryData,
  };
}

// ---------------------------------------------------------------------
// TyreSets — 231 bytes in every supported format.
// ---------------------------------------------------------------------

export interface TyreSetData {
  actualTyreCompound: number;
  visualTyreCompound: number;
  wear: number;
  available: number;
  recommendedSession: number;
  lifeSpan: number;
  usableLife: number;
  lapDeltaTime: number;
  fitted: number;
}

export interface PacketTyreSetsData {
  header: PacketHeader;
  carIdx: number;
  tyreSetData: TyreSetData[];
  fittedIdx: number;
}

export function parseTyreSets(buf: Buffer): PacketTyreSetsData {
  const header = parseHeader(buf);
  const r = new Reader(buf, HEADER_SIZE_BYTES);
  const carIdx = r.u8();
  const tyreSetData: TyreSetData[] = [];
  for (let i = 0; i < 20; i++) {
    tyreSetData.push({
      actualTyreCompound: r.u8(),
      visualTyreCompound: r.u8(),
      wear: r.u8(),
      available: r.u8(),
      recommendedSession: r.u8(),
      lifeSpan: r.u8(),
      usableLife: r.u8(),
      lapDeltaTime: r.i16(),
      fitted: r.u8(),
    });
  }
  const fittedIdx = r.u8();
  return { header, carIdx, tyreSetData, fittedIdx };
}

// ---------------------------------------------------------------------
// MotionEx — player car only. 217 (F23), 237 (F24), 273 (F25/F26).
// ---------------------------------------------------------------------

export interface PacketMotionExData {
  header: PacketHeader;
  suspensionPosition: number[];
  suspensionVelocity: number[];
  suspensionAcceleration: number[];
  wheelSpeed: number[];
  wheelSlipRatio: number[];
  wheelSlipAngle: number[];
  wheelLatForce: number[];
  wheelLongForce: number[];
  heightOfCOGAboveGround: number;
  localVelocityX: number;
  localVelocityY: number;
  localVelocityZ: number;
  angularVelocityX: number;
  angularVelocityY: number;
  angularVelocityZ: number;
  angularAccelerationX: number;
  angularAccelerationY: number;
  angularAccelerationZ: number;
  frontWheelsAngle: number;
  wheelVertForce: number[];
  frontAeroHeight?: number;
  rearAeroHeight?: number;
  frontRollAngle?: number;
  rearRollAngle?: number;
  chassisYaw?: number;
  chassisPitch?: number;
  wheelCamber?: number[];
  wheelCamberGain?: number[];
}

export function parseMotionEx(buf: Buffer, year: number): PacketMotionExData {
  const header = parseHeader(buf);
  const r = new Reader(buf, HEADER_SIZE_BYTES);
  const wheel4 = () => Array.from({ length: 4 }, () => r.f32());
  const data: PacketMotionExData = {
    header,
    suspensionPosition: wheel4(),
    suspensionVelocity: wheel4(),
    suspensionAcceleration: wheel4(),
    wheelSpeed: wheel4(),
    wheelSlipRatio: wheel4(),
    wheelSlipAngle: wheel4(),
    wheelLatForce: wheel4(),
    wheelLongForce: wheel4(),
    heightOfCOGAboveGround: r.f32(),
    localVelocityX: r.f32(),
    localVelocityY: r.f32(),
    localVelocityZ: r.f32(),
    angularVelocityX: r.f32(),
    angularVelocityY: r.f32(),
    angularVelocityZ: r.f32(),
    angularAccelerationX: r.f32(),
    angularAccelerationY: r.f32(),
    angularAccelerationZ: r.f32(),
    frontWheelsAngle: r.f32(),
    wheelVertForce: wheel4(),
  };
  if (year >= 24) {
    data.frontAeroHeight = r.f32();
    data.rearAeroHeight = r.f32();
    data.frontRollAngle = r.f32();
    data.rearRollAngle = r.f32();
    data.chassisYaw = r.f32();
  }
  if (year >= 25) {
    data.chassisPitch = r.f32();
    data.wheelCamber = wheel4();
    data.wheelCamberGain = wheel4();
  }
  return data;
}

// ---------------------------------------------------------------------
// TimeTrial — F24/F25 101 bytes, F26 104 bytes (teamId widened).
// ---------------------------------------------------------------------

export interface TimeTrialDataSet {
  carIdx: number;
  teamId: number;
  lapTimeInMS: number;
  sector1TimeInMS: number;
  sector2TimeInMS: number;
  sector3TimeInMS: number;
  tractionControl: number;
  gearboxAssist: number;
  antiLockBrakes: number;
  equalCarPerformance: number;
  customSetup: number;
  valid: number;
}

export interface PacketTimeTrialData {
  header: PacketHeader;
  playerSessionBestDataSet: TimeTrialDataSet;
  personalBestDataSet: TimeTrialDataSet;
  rivalDataSet: TimeTrialDataSet;
}

function readTimeTrialSet(r: Reader, year: number): TimeTrialDataSet {
  return {
    carIdx: r.u8(),
    teamId: year >= 26 ? r.u16() : r.u8(),
    lapTimeInMS: r.u32(),
    sector1TimeInMS: r.u32(),
    sector2TimeInMS: r.u32(),
    sector3TimeInMS: r.u32(),
    tractionControl: r.u8(),
    gearboxAssist: r.u8(),
    antiLockBrakes: r.u8(),
    equalCarPerformance: r.u8(),
    customSetup: r.u8(),
    valid: r.u8(),
  };
}

export function parseTimeTrial(buf: Buffer, year: number): PacketTimeTrialData {
  const header = parseHeader(buf);
  const r = new Reader(buf, HEADER_SIZE_BYTES);
  return {
    header,
    playerSessionBestDataSet: readTimeTrialSet(r, year),
    personalBestDataSet: readTimeTrialSet(r, year),
    rivalDataSet: readTimeTrialSet(r, year),
  };
}

// ---------------------------------------------------------------------
// LapPositions — F25/F26 only.
// ---------------------------------------------------------------------

export interface PacketLapPositionsData {
  header: PacketHeader;
  numLaps: number;
  lapStart: number;
  positions: number[][];
}

export function parseLapPositions(buf: Buffer, year: number): PacketLapPositionsData {
  const header = parseHeader(buf);
  const r = new Reader(buf, HEADER_SIZE_BYTES);
  const numLaps = r.u8();
  const lapStart = r.u8();
  const count = carsFor(year);
  const positions: number[][] = [];
  for (let lap = 0; lap < 50; lap++) {
    const row: number[] = [];
    for (let car = 0; car < count; car++) row.push(r.u8());
    positions.push(row);
  }
  return { header, numLaps, lapStart, positions };
}

// ---------------------------------------------------------------------
// CarTelemetry2 — F26 only.
// ---------------------------------------------------------------------

export interface CarTelemetry2Data {
  activeAeroMode: number;
  activeAeroAvailable: number;
  activeAeroActivationDistance: number;
  overtakeAvailable: number;
  overtakeActive: number;
  overtakeActivationDistance: number;
  regulations2026Applicable: number;
  drivingWrongWay: number;
}

export interface PacketCarTelemetry2Data {
  header: PacketHeader;
  carTelemetry2Data: CarTelemetry2Data[];
}

export function parseCarTelemetry2(buf: Buffer): PacketCarTelemetry2Data {
  const header = parseHeader(buf);
  const r = new Reader(buf, HEADER_SIZE_BYTES);
  const carTelemetry2Data: CarTelemetry2Data[] = [];
  for (let i = 0; i < 24; i++) {
    carTelemetry2Data.push({
      activeAeroMode: r.u8(),
      activeAeroAvailable: r.u8(),
      activeAeroActivationDistance: r.u16(),
      overtakeAvailable: r.u8(),
      overtakeActive: r.u8(),
      overtakeActivationDistance: r.u16(),
      regulations2026Applicable: r.u8(),
      drivingWrongWay: r.u8(),
    });
  }
  return { header, carTelemetry2Data };
}
