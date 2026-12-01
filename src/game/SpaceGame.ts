export const GAME_WIDTH = 1000;
export const GAME_HEIGHT = 620;

export type GamePhase = "ready" | "running" | "crashed";

export interface Point {
  x: number;
  y: number;
}

export interface GameSnapshot {
  phase: GamePhase;
  score: number;
  bestScore: number;
  difficultyTier: number;
  currentPlanet: Point;
  targetPlanet: Point;
  ship: Point;
  hazard: Point;
  isFlying: boolean;
  flightProgress: number;
  landingFlash: number;
}

const BEST_SCORE_KEY = "space-escape-best-score";
const PLANET_RADIUS = 48;
const HAZARD_RADIUS = 23;
const FLIGHT_DURATION = 0.92;
const FLIGHT_DURATION_STEP = 0.07;
const HAZARD_SPEED = 1.72;
const HAZARD_SPEED_STEP = 0.38;
const TRAVEL_DISTANCE = 665;
const FLIGHT_ARC = 116;

function randomTargetY(previousY: number): number {
  const minY = 115;
  const maxY = GAME_HEIGHT - 115;
  let nextY = minY + Math.random() * (maxY - minY);

  // Keep consecutive jumps varied without making any landing unreachable.
  if (Math.abs(nextY - previousY) < 90) {
    nextY = nextY < GAME_HEIGHT / 2 ? Math.min(maxY, nextY + 115) : Math.max(minY, nextY - 115);
  }

  return nextY;
}

function readBestScore(): number {
  try {
    return Number(window.localStorage.getItem(BEST_SCORE_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score: number): void {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // The run remains playable if browser storage is unavailable.
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export class SpaceGame {
  private phase: GamePhase = "ready";
  private score = 0;
  private bestScore = readBestScore();
  private hazardPhase = 0;
  private currentPlanet: Point = { x: 168, y: GAME_HEIGHT / 2 };
  private targetPlanet: Point = { x: 833, y: GAME_HEIGHT / 2 };
  private ship: Point = { ...this.currentPlanet };
  private flightProgress = 0;
  private isFlying = false;
  private landingFlash = 0;
  private flightFrom: Point = { ...this.currentPlanet };
  private flightTo: Point = { ...this.targetPlanet };

  start(): void {
    this.phase = "running";
    this.score = 0;
    this.hazardPhase = 0;
    this.currentPlanet = { x: 168, y: GAME_HEIGHT / 2 };
    this.targetPlanet = { x: 833, y: GAME_HEIGHT / 2 };
    this.ship = { ...this.currentPlanet };
    this.isFlying = false;
    this.flightProgress = 0;
    this.landingFlash = 0;
  }

  launch(): void {
    if (this.phase !== "running" || this.isFlying) return;

    this.flightFrom = { ...this.currentPlanet };
    this.flightTo = { ...this.targetPlanet };
    this.flightProgress = 0;
    this.isFlying = true;
  }

  reset(): void {
    this.start();
  }

  update(deltaSeconds: number): void {
    const dt = clamp(deltaSeconds, 0, 0.05);
    this.hazardPhase += dt * (HAZARD_SPEED + this.getDifficultyTier() * HAZARD_SPEED_STEP);
    this.landingFlash = Math.max(0, this.landingFlash - dt * 2.8);

    if (!this.isFlying || this.phase !== "running") return;

    this.flightProgress = Math.min(1, this.flightProgress + dt / this.getFlightDuration());
    this.ship = this.positionAlongFlight(this.flightProgress);

    const hazard = this.getHazard();
    const nearHazard = this.flightProgress > 0.43 && this.flightProgress < 0.57;
    const distance = Math.hypot(this.ship.x - hazard.x, this.ship.y - hazard.y);

    if (nearHazard && distance < HAZARD_RADIUS + 12) {
      this.phase = "crashed";
      this.isFlying = false;
      return;
    }

    if (this.flightProgress >= 1) {
      this.land();
    }
  }

  getSnapshot(): GameSnapshot {
    return {
      phase: this.phase,
      score: this.score,
      bestScore: this.bestScore,
      difficultyTier: this.getDifficultyTier(),
      currentPlanet: { ...this.currentPlanet },
      targetPlanet: { ...this.targetPlanet },
      ship: { ...this.ship },
      hazard: this.getHazard(),
      isFlying: this.isFlying,
      flightProgress: this.flightProgress,
      landingFlash: this.landingFlash,
    };
  }

  private getHazard(): Point {
    return {
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT / 2 + Math.sin(this.hazardPhase) * 164,
    };
  }

  private getDifficultyTier(): number {
    return Math.floor(this.score / 5);
  }

  private getFlightDuration(): number {
    return Math.max(0.5, FLIGHT_DURATION - this.getDifficultyTier() * FLIGHT_DURATION_STEP);
  }

  private positionAlongFlight(progress: number): Point {
    const t = clamp(progress, 0, 1);
    const x = this.flightFrom.x + (this.flightTo.x - this.flightFrom.x) * t;
    const y =
      this.flightFrom.y +
      (this.flightTo.y - this.flightFrom.y) * t -
      Math.sin(Math.PI * t) * FLIGHT_ARC;

    return { x, y };
  }

  private land(): void {
    this.score += 1;
    this.landingFlash = 1;
    this.currentPlanet = { x: 168, y: this.flightTo.y };
    this.targetPlanet = {
      x: 833,
      y: randomTargetY(this.currentPlanet.y),
    };
    this.ship = { ...this.currentPlanet };
    this.isFlying = false;
    this.flightProgress = 0;

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      saveBestScore(this.bestScore);
    }

    // Alternate the arc so consecutive crossings don't feel identical.
    if (this.score % 2 === 0) {
      this.flightFrom = { ...this.currentPlanet };
      this.flightTo = { ...this.targetPlanet };
    }
  }
}

export { HAZARD_RADIUS, PLANET_RADIUS, TRAVEL_DISTANCE };
