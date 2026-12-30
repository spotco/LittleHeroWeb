const DEFAULTS = {
  _gold: 0,
  _health: 5,
  _energy: 0,
  _just_used_energy_ct: 0,

  _max_health: 5,
  _max_energy: 100,

  _bow_just_used_energy_ct: 20,
  _bow_damage: 3,
  _bow_stun: 25,
  _bow_knockback: 3,

  _bow_focus_factor: 0.96,
  _bow_spread_factor: 2,
  _bow_num_arrows: 1,

  _sword_just_used_energy_ct: 50,
  _sword_damage: 5,
  _sword_knockback: 10,
  _sword_stun: 1,
  _sword_scale: 1,
  _sword_can_spin: false,

  _knockback_damage: 10,

  _health_regen: 0,
  _armor_mult: 1,

  _story: 0,
};

export class GameStats {
  static _gold = DEFAULTS._gold;
  static _health = DEFAULTS._health;
  static _energy = DEFAULTS._energy;
  static _just_used_energy_ct = DEFAULTS._just_used_energy_ct;

  static _max_health = DEFAULTS._max_health;
  static _max_energy = DEFAULTS._max_energy;

  static _bow_just_used_energy_ct = DEFAULTS._bow_just_used_energy_ct;
  static _bow_damage = DEFAULTS._bow_damage;
  static _bow_stun = DEFAULTS._bow_stun;
  static _bow_knockback = DEFAULTS._bow_knockback;

  static _bow_focus_factor = DEFAULTS._bow_focus_factor;
  static _bow_spread_factor = DEFAULTS._bow_spread_factor;
  static _bow_num_arrows = DEFAULTS._bow_num_arrows;

  static _sword_just_used_energy_ct = DEFAULTS._sword_just_used_energy_ct;
  static _sword_damage = DEFAULTS._sword_damage;
  static _sword_knockback = DEFAULTS._sword_knockback;
  static _sword_stun = DEFAULTS._sword_stun;
  static _sword_scale = DEFAULTS._sword_scale;
  static _sword_can_spin = DEFAULTS._sword_can_spin;

  static _knockback_damage = DEFAULTS._knockback_damage;

  static _health_regen = DEFAULTS._health_regen;
  static _armor_mult = DEFAULTS._armor_mult;

  static _story = DEFAULTS._story;

  static _freeze_frame = 0;
  static _boss_1_health = false;

  static reset() {
    for (const key of Object.keys(DEFAULTS)) {
      GameStats[key] = DEFAULTS[key];
    }
  }

  static toJSON() {
    const out = {};
    for (const key of Object.keys(DEFAULTS)) {
      out[key] = GameStats[key];
    }
    return out;
  }

  static fromJSON(obj) {
    if (!obj || typeof obj !== 'object') return;
    for (const key of Object.keys(DEFAULTS)) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        const expectedType = typeof DEFAULTS[key];
        if (typeof obj[key] === expectedType) {
          GameStats[key] = obj[key];
        }
      }
    }
  }
}
