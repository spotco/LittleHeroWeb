import { GameStats } from './GameStats.js';

const SAVE_KEY = 'little_hero_web_save_v1';

export class SaveManager {
  static save(shopItems) {
    try {
      const owned = [];
      if (shopItems && typeof shopItems === 'object') {
        for (const id of Object.keys(shopItems)) {
          if (shopItems[id] && shopItems[id].owned) {
            owned.push(id);
          }
        }
      }
      const payload = {
        stats: GameStats.toJSON(),
        owned,
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      return true;
    } catch (_) {
      return false;
    }
  }

  static load(shopItems) {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return false;

      if (data.stats) {
        GameStats.fromJSON(data.stats);
      }

      if (shopItems && typeof shopItems === 'object' && Array.isArray(data.owned)) {
        for (const id of Object.keys(shopItems)) {
          if (shopItems[id]) {
            shopItems[id].owned = id === 'root';
          }
        }
        for (let i = 0; i < data.owned.length; i++) {
          const id = data.owned[i];
          if (shopItems[id]) {
            shopItems[id].owned = true;
          }
        }
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  static clear() {
    try {
      localStorage.removeItem(SAVE_KEY);
      return true;
    } catch (_) {
      return false;
    }
  }

  static hasSave() {
    try {
      return localStorage.getItem(SAVE_KEY) != null;
    } catch (_) {
      return false;
    }
  }
}
