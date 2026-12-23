/**
 * PassGem — Cryptographically Secure Password, Passphrase & PIN Engine
 * All generation runs locally using the Web Crypto API (crypto.getRandomValues).
 */
(function (root) {
  "use strict";

  var UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
  var NUMBERS = "0123456789";
  var DEFAULT_SYMBOLS = "!@#$%^&*()-_=+[]{}|;:,.<>?";
  var AMBIGUOUS_CHARS = "O0Il1|";

  var LIMITS = {
    password: { min: 4, max: 128, defaultLength: 20 },
    passphrase: { min: 3, max: 12, defaultWords: 5 },
    pin: { min: 4, max: 32, defaultLength: 6 }
  };

  function getCrypto() {
    if (typeof globalThis !== "undefined" && globalThis.crypto && globalThis.crypto.getRandomValues) {
      return globalThis.crypto;
    }
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
      return crypto;
    }
    throw new Error("Web Crypto API is not available.");
  }

  /**
   * Returns a cryptographically secure uniform integer in [0, max).
   * Uses rejection sampling to completely eliminate modulo bias.
   */
  function secureRandomInt(max) {
    if (!Number.isInteger(max) || max <= 0 || max > 0x100000000) {
      throw new RangeError("max must be an integer between 1 and 2^32");
    }
    if (max === 1) {
      return 0;
    }

    var cryptoApi = getCrypto();
    var uint32Max = 0x100000000;
    var limit = uint32Max - (uint32Max % max);
    var buffer = new Uint32Array(1);
    var value;

    do {
      cryptoApi.getRandomValues(buffer);
      value = buffer[0];
    } while (value >= limit);

    return value % max;
  }

  /**
   * Cryptographically secure Fisher-Yates shuffle (in-place).
   */
  function secureShuffle(items) {
    for (var i = items.length - 1; i > 0; i--) {
      var j = secureRandomInt(i + 1);
      var tmp = items[i];
      items[i] = items[j];
      items[j] = tmp;
    }
    return items;
  }

  function clampInt(value, min, max, fallback) {
    var parsed = parseInt(value, 10);
    if (Number.isNaN(parsed)) {
      return fallback;
    }
    if (parsed < min) return min;
    if (parsed > max) return max;
    return parsed;
  }

  function uniqueChars(str) {
    var seen = Object.create(null);
    var out = "";
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      if (!seen[ch]) {
        seen[ch] = true;
        out += ch;
      }
    }
    return out;
  }

  function stripAmbiguous(str) {
    var out = "";
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      if (AMBIGUOUS_CHARS.indexOf(ch) === -1) {
        out += ch;
      }
    }
    return out;
  }

  function sanitizeSymbols(raw) {
    if (typeof raw !== "string") return "";
    // Remove whitespace/control chars and deduplicate
    var cleaned = raw.replace(/[\s\u0000-\u001F\u007F]/g, "");
    return uniqueChars(cleaned);
  }

  /**
   * Evaluates password/passphrase/PIN strength from effective entropy in bits.
   * Uses honest, standard entropy thresholds without exaggerated crack-time claims.
   */
  function evaluateStrength(entropyBits) {
    var bits = Number.isFinite(entropyBits) && entropyBits > 0 ? entropyBits : 0;

    if (bits < 28) {
      return { level: "very-weak", label: "Very weak", score: 1, bits: Math.round(bits) };
    }
    if (bits < 45) {
      return { level: "weak", label: "Weak", score: 2, bits: Math.round(bits) };
    }
    if (bits < 65) {
      return { level: "moderate", label: "Moderate", score: 3, bits: Math.round(bits) };
    }
    if (bits < 90) {
      return { level: "strong", label: "Strong", score: 4, bits: Math.round(bits) };
    }
    return { level: "very-strong", label: "Very strong", score: 5, bits: Math.round(bits) };
  }

  /**
   * Generates a traditional password with guaranteed category compliance.
   */
  function generatePassword(options) {
    var opts = options || {};
    var length = clampInt(
      opts.length,
      LIMITS.password.min,
      LIMITS.password.max,
      LIMITS.password.defaultLength
    );
    var excludeAmbiguous = Boolean(opts.excludeAmbiguous);

    var categories = [];

    if (opts.uppercase) {
      var upper = excludeAmbiguous ? stripAmbiguous(UPPERCASE) : UPPERCASE;
      if (upper.length > 0) categories.push(upper);
    }
    if (opts.lowercase) {
      var lower = excludeAmbiguous ? stripAmbiguous(LOWERCASE) : LOWERCASE;
      if (lower.length > 0) categories.push(lower);
    }
    if (opts.numbers) {
      var nums = excludeAmbiguous ? stripAmbiguous(NUMBERS) : NUMBERS;
      if (nums.length > 0) categories.push(nums);
    }
    if (opts.symbols) {
      var rawSymbols = typeof opts.customSymbols === "string" ? opts.customSymbols : DEFAULT_SYMBOLS;
      var syms = sanitizeSymbols(rawSymbols);
      if (excludeAmbiguous) {
        syms = stripAmbiguous(syms);
      }
      if (syms.length > 0) {
        categories.push(syms);
      }
    }

    if (categories.length === 0) {
      return {
        value: "",
        errorCode: "NO_CATEGORY",
        error: "Select at least one character category.",
        strength: evaluateStrength(0)
      };
    }

    var combinedPool = uniqueChars(categories.join(""));
    if (combinedPool.length === 0) {
      return {
        value: "",
        errorCode: "NO_VALID_CHARS",
        error: "No valid characters available with the current settings.",
        strength: evaluateStrength(0)
      };
    }

    var chars = [];
    // Guarantee at least one character from each selected category
    for (var i = 0; i < categories.length && chars.length < length; i++) {
      var cat = categories[i];
      chars.push(cat.charAt(secureRandomInt(cat.length)));
    }

    // Fill remaining positions uniformly from the full combined pool
    while (chars.length < length) {
      chars.push(combinedPool.charAt(secureRandomInt(combinedPool.length)));
    }

    // Shuffle uniformly so required category characters have no predictable positions
    secureShuffle(chars);

    var entropyBits = length * Math.log2(combinedPool.length);

    return {
      value: chars.join(""),
      error: null,
      length: length,
      poolSize: combinedPool.length,
      strength: evaluateStrength(entropyBits)
    };
  }

  /**
   * Generates a memorable passphrase using a local wordlist (EN or PT).
   */
  function generatePassphrase(options, wordlists) {
    var opts = options || {};
    var lists = wordlists || (root && root.PassGemWordlists) || {};
    var lang = opts.language === "pt" ? "pt" : "en";
    var dict = Array.isArray(lists[lang]) && lists[lang].length > 0 ? lists[lang] : lists.en;

    if (!Array.isArray(dict) || dict.length === 0) {
      return {
        value: "",
        errorCode: "NO_WORDLIST",
        error: "Wordlist not available.",
        strength: evaluateStrength(0)
      };
    }

    var wordCount = clampInt(
      opts.wordCount,
      LIMITS.passphrase.min,
      LIMITS.passphrase.max,
      LIMITS.passphrase.defaultWords
    );
    var separator = typeof opts.separator === "string" ? opts.separator.slice(0, 3) : "-";
    var capitalize = Boolean(opts.capitalize);
    var includeNumber = Boolean(opts.includeNumber);

    var words = [];
    for (var i = 0; i < wordCount; i++) {
      var word = dict[secureRandomInt(dict.length)];
      if (capitalize && word.length > 0) {
        word = word.charAt(0).toUpperCase() + word.slice(1);
      }
      words.push(word);
    }

    if (includeNumber) {
      var num = secureRandomInt(100);
      var padded = num < 10 ? "0" + num : String(num);
      words.push(padded);
    }

    var entropyBits = wordCount * Math.log2(dict.length) + (includeNumber ? Math.log2(100) : 0);

    return {
      value: words.join(separator),
      error: null,
      wordCount: wordCount,
      dictionarySize: dict.length,
      strength: evaluateStrength(entropyBits)
    };
  }

  /**
   * Generates a numeric PIN using uniform CSPRNG digits.
   */
  function generatePin(options) {
    var opts = options || {};
    var length = clampInt(
      opts.length,
      LIMITS.pin.min,
      LIMITS.pin.max,
      LIMITS.pin.defaultLength
    );

    var digits = "";
    for (var i = 0; i < length; i++) {
      digits += String(secureRandomInt(10));
    }

    var entropyBits = length * Math.log2(10);

    return {
      value: digits,
      error: null,
      length: length,
      strength: evaluateStrength(entropyBits)
    };
  }

  var api = {
    UPPERCASE: UPPERCASE,
    LOWERCASE: LOWERCASE,
    NUMBERS: NUMBERS,
    DEFAULT_SYMBOLS: DEFAULT_SYMBOLS,
    AMBIGUOUS_CHARS: AMBIGUOUS_CHARS,
    LIMITS: LIMITS,
    secureRandomInt: secureRandomInt,
    secureShuffle: secureShuffle,
    clampInt: clampInt,
    evaluateStrength: evaluateStrength,
    generatePassword: generatePassword,
    generatePassphrase: generatePassphrase,
    generatePin: generatePin
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.PassGemEngine = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
