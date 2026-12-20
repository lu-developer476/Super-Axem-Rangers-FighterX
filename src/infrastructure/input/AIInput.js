import { ARENA, FLIGHT } from '../../domain/arena/arena.js';
import { FighterState, KI, TIMINGS } from '../../domain/entities/FighterState.js';
import { BODY } from '../../domain/entities/Fighter.js';
import { PICKUP_TYPES } from '../../domain/entities/PowerUpPickup.js';
import { rectsOverlap } from '../../domain/geometry/rect.js';

const PROFILES = Object.freeze([
  Object.freeze({ attackCooldownMs: 1350, targetAltitude: 28, altitudeWave: 7, predictionLeadMs: 25, teleportDistance: 300, teleportCooldownMs: 2100, pickupRadius: 160, laneDeadZone: 10, dodgeCooldownMs: 1200, teleportDodgeRange: 88, punishWindowMs: 140, kiChargeDistance: 220, kiChargeWindowMs: 620, kiChargePauseMs: 1250, kiReserveBonus: 12 }),
  Object.freeze({ attackCooldownMs: 1250, targetAltitude: 32, altitudeWave: 8, predictionLeadMs: 50, teleportDistance: 260, teleportCooldownMs: 1900, pickupRadius: 190, laneDeadZone: 8, dodgeCooldownMs: 950, teleportDodgeRange: 100, punishWindowMs: 155, kiChargeDistance: 205, kiChargeWindowMs: 700, kiChargePauseMs: 1050, kiReserveBonus: 15 }),
  Object.freeze({ attackCooldownMs: 1150, targetAltitude: 36, altitudeWave: 9, predictionLeadMs: 80, teleportDistance: 230, teleportCooldownMs: 1750, pickupRadius: 220, laneDeadZone: 7, dodgeCooldownMs: 780, teleportDodgeRange: 120, punishWindowMs: 170, kiChargeDistance: 190, kiChargeWindowMs: 780, kiChargePauseMs: 900, kiReserveBonus: 18 }),
  Object.freeze({ attackCooldownMs: 1050, targetAltitude: 40, altitudeWave: 10, predictionLeadMs: 110, teleportDistance: 205, teleportCooldownMs: 1600, pickupRadius: 240, laneDeadZone: 6, dodgeCooldownMs: 650, teleportDodgeRange: 140, punishWindowMs: 185, kiChargeDistance: 175, kiChargeWindowMs: 860, kiChargePauseMs: 760, kiReserveBonus: 21 }),
  Object.freeze({ attackCooldownMs: 1000, targetAltitude: 44, altitudeWave: 11, predictionLeadMs: 140, teleportDistance: 180, teleportCooldownMs: 1450, pickupRadius: 260, laneDeadZone: 5, dodgeCooldownMs: 500, teleportDodgeRange: 165, punishWindowMs: 200, kiChargeDistance: 160, kiChargeWindowMs: 940, kiChargePauseMs: 620, kiReserveBonus: 24 }),
]);

const NEUTRAL = Object.freeze({
  x: 0, y: 0, z: 0, attack: false, specialAttack: false, block: false,
  dodge: false, teleport: false, dash: false, levitate: false, chargeKi: false, transform: false,
});
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const sign = (value) => Math.sign(value) || 0;

/** La IA usa el mismo catálogo de acciones y reglas de combate que el jugador. */
export class AIInput {
  constructor(fighter, opponent, { now = () => 0, phase = 0, arena = ARENA, getPickup = () => null, difficulty = 1 } = {}) {
    this.fighter = fighter;
    this.opponent = opponent;
    this.now = now;
    this.phase = phase;
    this.arena = arena;
    this.getPickup = getPickup;
    this.nextAttackAt = 0;
    this.nextTeleportAt = 0;
    this.nextDodgeAt = 0;
    this.nextDashAt = 0;
    this.nextKiChargeAt = 0;
    this.kiChargingUntil = 0;
    this.lastOpponentState = null;
    this.lastOpponentAttackStartedAt = null;
    this.lastOpponentAttackEndedAt = Number.NEGATIVE_INFINITY;
    this.opponentAttackIntervalMs = null;
    this.lastOpponentSampleAt = null;
    this.lastOpponentPosition = null;
    this.opponentVelocity = { x: 0, y: 0 };
    this.setDifficulty(difficulty);
  }

  get difficulty() { return this.level; }

  setDifficulty(level) {
    this.level = clamp(Math.floor(Number(level) || 1), 1, PROFILES.length);
    this.profile = PROFILES[this.level - 1];
    return this.level;
  }

  readIntent() {
    const fighter = this.fighter;
    const opponent = this.opponent;
    if (!fighter.isAlive || !opponent.isAlive) return { ...NEUTRAL };

    const suppliedNow = this.now();
    const now = Number.isFinite(suppliedNow) ? suppliedNow : 0;
    this.#observeOpponent(now);

    const dx = opponent.position.x - fighter.position.x;
    const distanceX = Math.abs(dx);
    const dy = opponent.position.y - fighter.position.y;
    const transform = !fighter.transformed
      && (fighter.transformationCharge ?? 0) >= (fighter.maxTransformationCharge ?? 250);
    const levitate = this.level >= 3 && fighter.canAct && !fighter.isLevitating
      && (fighter.position.z ?? 0) === 0 && distanceX <= this.profile.teleportDistance;

    const threat = this.#isAttackThreatening();
    const guarding = fighter.state === FighterState.BLOCK;
    const chargingKi = fighter.state === FighterState.CHARGE_KI;
    if (threat && (fighter.canAct || guarding || chargingKi)) {
      const facingAttacker = fighter.facing === sign(dx);
      if (
        (this.level <= 2 || guarding || chargingKi)
        && (fighter.position.z ?? 0) === 0
        && facingAttacker
      ) {
        return { ...NEUTRAL, block: true, transform };
      }
      if (fighter.canAct && now >= this.nextDodgeAt) {
        return { ...this.#dodge(now, dx, dy), transform };
      }
      if (chargingKi) return { ...NEUTRAL, x: sign(dx), transform };
      if ((fighter.position.z ?? 0) === 0 && facingAttacker) {
        return { ...NEUTRAL, block: true, transform };
      }
    }

    const pickupIntent = this.#pickupIntent();
    if (pickupIntent) return { ...pickupIntent, transform };

    if (distanceX > this.profile.teleportDistance && fighter.canTeleport && now >= this.nextTeleportAt) {
      this.nextTeleportAt = now + this.profile.teleportCooldownMs;
      return { ...NEUTRAL, teleport: true, transform };
    }

    const charging = this.#kiChargeIntent(now, distanceX, transform, levitate);
    if (charging) return charging;

    const predicted = this.#predictOpponent();
    const predictedDx = predicted.x - fighter.position.x;
    const predictedDy = predicted.y - fighter.position.y;
    const reach = fighter.stats.attackReach;
    const laneAligned = Math.abs(dy) <= FLIGHT.attackDepthTolerance;
    const facingOpponent = fighter.facing === sign(dx);
    const canConnect = laneAligned && facingOpponent
      && rectsOverlap(this.#attackBox(fighter, opponent), opponent.hurtbox)
      && !opponent.isInvulnerable;

    const specialAttack = canConnect && fighter.canAct
      && (fighter.ki ?? 0) >= KI.specialAttackCost
      && (fighter.specialAttackCooldownMs ?? Number.POSITIVE_INFINITY) <= 0;

    const punishWindow = now - this.lastOpponentAttackEndedAt <= this.profile.punishWindowMs;
    const learnedAggression = this.opponentAttackIntervalMs === null
      ? 0 : clamp((1000 - this.opponentAttackIntervalMs) / 1000, 0, 0.05);
    const adaptiveBaseCooldown = this.profile.attackCooldownMs * (1 - learnedAggression);
    const attackCooldown = punishWindow ? Math.max(850, adaptiveBaseCooldown * 0.85) : adaptiveBaseCooldown;
    const attack = !specialAttack && canConnect && fighter.canAct && now >= this.nextAttackAt;
    if (attack) this.nextAttackAt = now + attackCooldown;

    let x = Math.abs(predictedDx) > reach + 18 ? sign(predictedDx) : 0;
    if (Math.abs(dx) <= reach + 18 && !facingOpponent) x = sign(dx);
    const y = Math.abs(predictedDy) > this.profile.laneDeadZone ? sign(predictedDy) : 0;

    const maxAltitude = Number.isFinite(fighter.maxAltitude) ? fighter.maxAltitude : FLIGHT.maxAltitude;
    const oscillation = Math.sin(now / 1750 + this.phase) * this.profile.altitudeWave;
    const targetAltitude = clamp(Math.max(opponent.position.z ?? 0, this.profile.targetAltitude + oscillation), 0, maxAltitude);
    const altitudeDelta = targetAltitude - (fighter.position.z ?? 0);
    const z = Math.abs(altitudeDelta) > 7 ? sign(altitudeDelta) : 0;

    const dash = !attack && !specialAttack && distanceX > reach + 70
      && distanceX < this.profile.teleportDistance && fighter.canDash && now >= this.nextDashAt;
    if (dash) this.nextDashAt = now + 900;

    const block = threat && fighter.canAct && (fighter.position.z ?? 0) === 0
      && fighter.facing === sign(dx) && !attack && !specialAttack;
    return { x, y, z, attack, specialAttack, teleport: false, dash, block, levitate, transform };
  }

  #kiChargeIntent(now, distanceX, transform, levitate) {
    const fighter = this.fighter;
    if (!fighter.canAct && fighter.state !== FighterState.CHARGE_KI) return null;
    const target = KI.specialAttackCost + this.profile.kiReserveBonus;
    if ((fighter.ki ?? 0) >= target) {
      this.kiChargingUntil = 0;
      return null;
    }
    const opponentRecovering = [FighterState.HURT, FighterState.BLOCK_HIT, FighterState.CHARGE_KI].includes(this.opponent.state);
    if (distanceX < this.profile.kiChargeDistance && !opponentRecovering) return null;
    if (this.kiChargingUntil > now) return { ...NEUTRAL, chargeKi: true, transform, levitate };
    if (now < this.nextKiChargeAt) return null;
    this.kiChargingUntil = now + this.profile.kiChargeWindowMs;
    this.nextKiChargeAt = this.kiChargingUntil + this.profile.kiChargePauseMs;
    return { ...NEUTRAL, chargeKi: true, transform, levitate };
  }

  #observeOpponent(now) {
    const opponent = this.opponent;
    const position = opponent.position;
    if (this.lastOpponentPosition && this.lastOpponentSampleAt !== null) {
      const elapsed = now - this.lastOpponentSampleAt;
      if (elapsed > 0 && elapsed <= 500) {
        const seconds = elapsed / 1000;
        this.opponentVelocity = {
          x: clamp((position.x - this.lastOpponentPosition.x) / seconds, -280, 280),
          y: clamp((position.y - this.lastOpponentPosition.y) / seconds, -180, 180),
        };
      } else this.opponentVelocity = { x: 0, y: 0 };
    }

    const state = opponent.state ?? null;
    const attacking = state === FighterState.ATTACK || state === FighterState.SPECIAL_ATTACK;
    const wasAttacking = this.lastOpponentState === FighterState.ATTACK || this.lastOpponentState === FighterState.SPECIAL_ATTACK;
    if (attacking && !wasAttacking) {
      if (this.lastOpponentAttackStartedAt !== null) {
        const interval = now - this.lastOpponentAttackStartedAt;
        if (interval >= 180 && interval <= 5000) {
          this.opponentAttackIntervalMs = this.opponentAttackIntervalMs === null
            ? interval : this.opponentAttackIntervalMs * 0.65 + interval * 0.35;
        }
      }
      this.lastOpponentAttackStartedAt = now;
    }
    if (wasAttacking && !attacking) this.lastOpponentAttackEndedAt = now;

    this.lastOpponentState = state;
    this.lastOpponentPosition = { x: position.x, y: position.y };
    this.lastOpponentSampleAt = now;
  }

  #predictOpponent() {
    const lead = this.profile.predictionLeadMs / 1000;
    return {
      x: this.opponent.position.x + this.opponentVelocity.x * lead,
      y: clamp(this.opponent.position.y + this.opponentVelocity.y * lead, this.arena.minY, this.arena.maxY),
    };
  }

  #attackBox(attacker, target) {
    const direction = attacker.facing || sign(target.position.x - attacker.position.x) || 1;
    const reach = attacker.stats.attackReach;
    return {
      x: direction === 1 ? attacker.position.x + BODY.width / 2 - 6 : attacker.position.x - BODY.width / 2 + 6 - reach,
      y: attacker.position.y - BODY.height + 6 - (attacker.position.z ?? 0),
      w: reach, h: 56,
    };
  }

  #isAttackThreatening() {
    const opponent = this.opponent;
    const basic = opponent.state === FighterState.ATTACK;
    const special = opponent.state === FighterState.SPECIAL_ATTACK;
    if (!basic && !special) return false;
    const timing = special ? TIMINGS.specialAttack : TIMINGS.attack;
    if ((opponent.stateTimeMs ?? Number.POSITIVE_INFINITY) > timing.windupMs + timing.activeMs + 24) return false;
    if (Math.abs(opponent.position.y - this.fighter.position.y) > FLIGHT.attackDepthTolerance + 3) return false;
    const facing = opponent.facing || sign(this.fighter.position.x - opponent.position.x);
    if (facing !== sign(this.fighter.position.x - opponent.position.x)) return false;
    return rectsOverlap(this.#attackBox(opponent, this.fighter), this.fighter.hurtbox);
  }

  #dodge(now, dx, dy) {
    const fighter = this.fighter;
    const distanceX = Math.abs(dx);
    if (this.level >= 3 && distanceX <= this.profile.teleportDodgeRange
      && fighter.canTeleport && now >= this.nextTeleportAt) {
      this.nextTeleportAt = now + this.profile.teleportCooldownMs;
      this.nextDodgeAt = now + this.profile.dodgeCooldownMs;
      return { ...NEUTRAL, teleport: true };
    }

    this.nextDodgeAt = now + this.profile.dodgeCooldownMs;
    const depthRange = this.arena.maxY - this.arena.minY;
    if (fighter.canDodge && depthRange >= FLIGHT.attackDepthTolerance * 2 + 6) {
      let direction = sign(-dy) || (this.phase >= Math.PI ? 1 : -1);
      const nextLane = fighter.position.y + direction * (FLIGHT.attackDepthTolerance + 8);
      if (nextLane < this.arena.minY || nextLane > this.arena.maxY) direction *= -1;
      return { ...NEUTRAL, y: direction, dodge: true };
    }
    return { ...NEUTRAL, x: sign(-dx) || -fighter.facing, dodge: Boolean(fighter.canDodge) };
  }

  #pickupIntent() {
    const pickup = this.getPickup?.();
    const fighter = this.fighter;
    if (!pickup || pickup.remainingMs <= 0 || !this.#pickupIsUseful(pickup)) return null;
    const dx = pickup.x - fighter.position.x;
    if (Math.abs(dx) > this.profile.pickupRadius) return null;
    const targetLane = clamp(fighter.spawn?.y ?? this.arena.groundY ?? ARENA.groundY, this.arena.minY, this.arena.maxY);
    const dy = targetLane - fighter.position.y;
    return {
      x: Math.abs(dx) > 10 ? sign(dx) : 0,
      y: Math.abs(dy) > 4 ? sign(dy) : 0,
      z: fighter.position.z > 8 ? -1 : 0,
      attack: false, specialAttack: false, teleport: false, dash: false,
      block: false, dodge: false, chargeKi: false, levitate: false,
    };
  }

  #pickupIsUseful(pickup) {
    const fighter = this.fighter;
    if (pickup.type === PICKUP_TYPES.HEALTH) return fighter.health <= fighter.maxHealth - Math.max(8, pickup.amount * 0.5);
    return (fighter.powerUps?.[pickup.type] ?? 0) < 1800;
  }
}
