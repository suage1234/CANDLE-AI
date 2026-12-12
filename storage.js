
"use strict";

/**
 * CANDLE-AI Local Storage Manager
 */

const CandleStorage = (() => {

  const PREFIX = "candle_ai_";

  function save(key, value) {
    try {
      localStorage.setItem(
        PREFIX + key,
        JSON.stringify(value)
      );
      return true;
    } catch (error) {
      console.error("Storage save failed:", error);
      return false;
    }
  }

  function load(key, defaultValue = null) {
    try {
      const data = localStorage.getItem(PREFIX + key);

      if (data === null) return defaultValue;

      return JSON.parse(data);
    } catch (error) {
      console.error("Storage load failed:", error);
      return defaultValue;
    }
  }

  function remove(key) {
    try {
      localStorage.removeItem(PREFIX + key);
      return true;
    } catch (error) {
      console.error("Storage remove failed:", error);
      return false;
    }
  }

  function clear() {
    try {
      Object.keys(localStorage)
        .filter(key => key.startsWith(PREFIX))
        .forEach(key => localStorage.removeItem(key));

      return true;
    } catch (error) {
      console.error("Storage clear failed:", error);
      return false;
    }
  }

  return Object.freeze({
    save,
    load,
    remove,
    clear
  });

})();
