/**
 * PassGem — Popup UI Controller
 * Saves user preferences locally (never stores generated passwords).
 */
(function () {
  "use strict";

  var STORAGE_KEY = "passgem_prefs_v3";
  var Engine = window.PassGemEngine;
  var Wordlists = window.PassGemWordlists;
  var I18n = window.PassGemI18n;

  /**
   * Support / Buy Me a Beer configuration.
   */
  var SUPPORT_CONFIG = {
    paypalUrl: "https://www.paypal.com/donate/?business=YTP2WJTAL7KKS&no_recurring=0&item_name=Buy+me+a+Beer+-+Rick+Manu&currency_code=USD"
  };

  function createDefaults() {
    var detectedLang = I18n.detectDefaultLang();
    return {
      uiLang: detectedLang,
      theme: "auto",
      mode: "password",
      password: {
        length: Engine.LIMITS.password.defaultLength,
        uppercase: true,
        lowercase: true,
        numbers: true,
        symbols: true,
        customSymbols: Engine.DEFAULT_SYMBOLS,
        excludeAmbiguous: false
      },
      passphrase: {
        wordCount: Engine.LIMITS.passphrase.defaultWords,
        language: detectedLang,
        separator: "-",
        capitalize: true,
        includeNumber: true
      },
      pin: {
        length: Engine.LIMITS.pin.defaultLength
      }
    };
  }

  function loadPrefs() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaults();
      return mergePrefs(JSON.parse(raw));
    } catch (_) {
      return createDefaults();
    }
  }

  function mergePrefs(saved) {
    var base = createDefaults();
    if (!saved || typeof saved !== "object") return base;

    if (saved.uiLang === "en" || saved.uiLang === "pt") {
      base.uiLang = saved.uiLang;
    }

    if (saved.theme === "auto" || saved.theme === "light" || saved.theme === "dark") {
      base.theme = saved.theme;
    }

    if (saved.mode === "password" || saved.mode === "passphrase" || saved.mode === "pin") {
      base.mode = saved.mode;
    }

    if (saved.password && typeof saved.password === "object") {
      base.password.length = Engine.clampInt(
        saved.password.length,
        Engine.LIMITS.password.min,
        Engine.LIMITS.password.max,
        base.password.length
      );
      if (typeof saved.password.uppercase === "boolean") base.password.uppercase = saved.password.uppercase;
      if (typeof saved.password.lowercase === "boolean") base.password.lowercase = saved.password.lowercase;
      if (typeof saved.password.numbers === "boolean") base.password.numbers = saved.password.numbers;
      if (typeof saved.password.symbols === "boolean") base.password.symbols = saved.password.symbols;
      if (typeof saved.password.customSymbols === "string") base.password.customSymbols = saved.password.customSymbols;
      if (typeof saved.password.excludeAmbiguous === "boolean") base.password.excludeAmbiguous = saved.password.excludeAmbiguous;
    }

    if (saved.passphrase && typeof saved.passphrase === "object") {
      base.passphrase.wordCount = Engine.clampInt(
        saved.passphrase.wordCount,
        Engine.LIMITS.passphrase.min,
        Engine.LIMITS.passphrase.max,
        base.passphrase.wordCount
      );
      if (saved.passphrase.language === "en" || saved.passphrase.language === "pt") {
        base.passphrase.language = saved.passphrase.language;
      }
      if (typeof saved.passphrase.separator === "string") {
        base.passphrase.separator = saved.passphrase.separator.slice(0, 3);
      }
      if (typeof saved.passphrase.capitalize === "boolean") base.passphrase.capitalize = saved.passphrase.capitalize;
      if (typeof saved.passphrase.includeNumber === "boolean") base.passphrase.includeNumber = saved.passphrase.includeNumber;
    }

    if (saved.pin && typeof saved.pin === "object") {
      base.pin.length = Engine.clampInt(
        saved.pin.length,
        Engine.LIMITS.pin.min,
        Engine.LIMITS.pin.max,
        base.pin.length
      );
    }

    return base;
  }

  function savePrefs(prefs) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (_) {
      // Ignore storage errors gracefully
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var prefs = loadPrefs();
    var lastStrength = null;
    var lastErrorCode = null;
    var statusTimer = null;
    var copyIconTimer = null;

    // Views & Header
    var mainView = document.getElementById("main-view");
    var aboutView = document.getElementById("about-view");
    var aboutToggler = document.getElementById("about-toggler");
    var themeToggler = document.getElementById("theme-toggler");
    var themeIconAuto = themeToggler.querySelector(".theme-icon-auto");
    var themeIconLight = themeToggler.querySelector(".theme-icon-light");
    var themeIconDark = themeToggler.querySelector(".theme-icon-dark");
    var backToMain = document.getElementById("back-to-main");
    var uiLangButtons = Array.prototype.slice.call(document.querySelectorAll("[data-ui-lang]"));

    // Tabs & Panels
    var tabButtons = Array.prototype.slice.call(document.querySelectorAll(".tab-btn"));
    var panels = {
      password: document.getElementById("panel-password"),
      passphrase: document.getElementById("panel-passphrase"),
      pin: document.getElementById("panel-pin")
    };

    // Output & Actions
    var outputField = document.getElementById("output-value");
    var regenerateBtn = document.getElementById("regenerate-btn");
    var copyBtn = document.getElementById("copy-btn");
    var copyIcon = copyBtn.querySelector(".copy-icon");
    var checkIcon = copyBtn.querySelector(".check-icon");
    var generateCopyBtn = document.getElementById("generate-copy-btn");
    var strengthFill = document.getElementById("strength-fill");
    var strengthLabel = document.getElementById("strength-label");
    var statusMessage = document.getElementById("status-message");

    // Password controls
    var pwLengthRange = document.getElementById("pw-length-range");
    var pwLengthNum = document.getElementById("pw-length-num");
    var pwUppercase = document.getElementById("pw-uppercase");
    var pwLowercase = document.getElementById("pw-lowercase");
    var pwNumbers = document.getElementById("pw-numbers");
    var pwSymbols = document.getElementById("pw-symbols");
    var customSymbolsWrap = document.getElementById("custom-symbols-wrap");
    var pwCustomSymbols = document.getElementById("pw-custom-symbols");
    var pwResetSymbols = document.getElementById("pw-reset-symbols");
    var pwExcludeAmbiguous = document.getElementById("pw-exclude-ambiguous");

    // Passphrase controls
    var ppWordsRange = document.getElementById("pp-words-range");
    var ppWordsNum = document.getElementById("pp-words-num");
    var langButtons = Array.prototype.slice.call(document.querySelectorAll("[data-lang]"));
    var sepButtons = Array.prototype.slice.call(document.querySelectorAll("[data-sep]"));
    var ppSeparator = document.getElementById("pp-separator");
    var ppCapitalize = document.getElementById("pp-capitalize");
    var ppIncludeNumber = document.getElementById("pp-include-number");

    // PIN controls
    var pinPresetButtons = Array.prototype.slice.call(document.querySelectorAll("[data-pin-len]"));
    var pinLengthRange = document.getElementById("pin-length-range");
    var pinLengthNum = document.getElementById("pin-length-num");

    // Support / Buy Me a Beer control
    var paypalBtn = document.getElementById("paypal-btn");
    paypalBtn.href = SUPPORT_CONFIG.paypalUrl;

    function t() {
      return I18n.get(prefs.uiLang);
    }

    function translateError(errorCode, fallbackMsg) {
      var dict = t();
      if (errorCode === "NO_CATEGORY") return dict.errNoCategory;
      if (errorCode === "NO_VALID_CHARS") return dict.errNoValidChars;
      if (errorCode === "NO_WORDLIST") return dict.errNoWordlist;
      return fallbackMsg || "";
    }

    function applyTranslations() {
      var dict = t();
      document.documentElement.lang = prefs.uiLang === "pt" ? "pt-BR" : "en";

      var nodes = document.querySelectorAll("[data-i18n]");
      for (var i = 0; i < nodes.length; i++) {
        var key = nodes[i].getAttribute("data-i18n");
        if (dict[key]) {
          nodes[i].textContent = dict[key];
        }
      }

      aboutToggler.title = dict.aboutTooltip;
      aboutToggler.setAttribute("aria-label", dict.aboutTooltip);
      updateThemeTooltip();
      regenerateBtn.title = dict.regenerateTitle;
      regenerateBtn.setAttribute("aria-label", dict.regenerateTitle);
      copyBtn.title = dict.copyTitle;
      copyBtn.setAttribute("aria-label", dict.copyTitle);

      uiLangButtons.forEach(function (btn) {
        btn.classList.toggle("active", btn.dataset.uiLang === prefs.uiLang);
      });

      updateStrengthUI(lastStrength, Boolean(lastErrorCode));
      if (lastErrorCode) {
        showStatus(translateError(lastErrorCode, ""), true, true);
      }
    }

    function showStatus(text, isError, persist) {
      if (statusTimer) {
        clearTimeout(statusTimer);
        statusTimer = null;
      }
      statusMessage.textContent = text || "";
      statusMessage.classList.toggle("error", Boolean(isError));
      statusMessage.classList.toggle("visible", Boolean(text));

      if (text && !persist) {
        statusTimer = window.setTimeout(function () {
          statusMessage.classList.remove("visible");
        }, 2000);
      }
    }

    function updateStrengthUI(strength, hasError) {
      strengthFill.className = "strength-fill";
      strengthLabel.className = "strength-label";

      if (hasError || !strength) {
        strengthLabel.textContent = "—";
        return;
      }

      var dict = t();
      strengthFill.classList.add(strength.level);
      strengthLabel.classList.add(strength.level);
      strengthLabel.textContent = (dict.strength && dict.strength[strength.level]) || strength.label;
    }

    function applyPrefsToControls() {
      tabButtons.forEach(function (btn) {
        var isActive = btn.dataset.mode === prefs.mode;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
      });
      Object.keys(panels).forEach(function (key) {
        panels[key].classList.toggle("hidden", key !== prefs.mode);
      });

      pwLengthRange.value = String(prefs.password.length);
      pwLengthNum.value = String(prefs.password.length);
      pwUppercase.checked = prefs.password.uppercase;
      pwLowercase.checked = prefs.password.lowercase;
      pwNumbers.checked = prefs.password.numbers;
      pwSymbols.checked = prefs.password.symbols;
      pwCustomSymbols.value = prefs.password.customSymbols;
      customSymbolsWrap.classList.toggle("hidden", !prefs.password.symbols);
      pwExcludeAmbiguous.checked = prefs.password.excludeAmbiguous;

      ppWordsRange.value = String(prefs.passphrase.wordCount);
      ppWordsNum.value = String(prefs.passphrase.wordCount);
      langButtons.forEach(function (btn) {
        btn.classList.toggle("active", btn.dataset.lang === prefs.passphrase.language);
      });
      ppSeparator.value = prefs.passphrase.separator;
      syncSeparatorChips();
      ppCapitalize.checked = prefs.passphrase.capitalize;
      ppIncludeNumber.checked = prefs.passphrase.includeNumber;

      pinLengthRange.value = String(prefs.pin.length);
      pinLengthNum.value = String(prefs.pin.length);
      syncPinPresetChips();
    }

    function syncSeparatorChips() {
      sepButtons.forEach(function (btn) {
        btn.classList.toggle("active", btn.dataset.sep === prefs.passphrase.separator);
      });
    }

    function syncPinPresetChips() {
      pinPresetButtons.forEach(function (btn) {
        btn.classList.toggle("active", Number(btn.dataset.pinLen) === prefs.pin.length);
      });
    }

    function generateCurrent() {
      var result;
      if (prefs.mode === "password") {
        result = Engine.generatePassword(prefs.password);
      } else if (prefs.mode === "passphrase") {
        result = Engine.generatePassphrase(prefs.passphrase, Wordlists);
      } else {
        result = Engine.generatePin(prefs.pin);
      }

      if (result.error) {
        lastStrength = null;
        lastErrorCode = result.errorCode || "ERROR";
        outputField.value = "";
        generateCopyBtn.disabled = true;
        copyBtn.disabled = true;
        updateStrengthUI(null, true);
        showStatus(translateError(result.errorCode, result.error), true, true);
        return false;
      }

      lastStrength = result.strength;
      lastErrorCode = null;
      outputField.value = result.value;
      generateCopyBtn.disabled = false;
      copyBtn.disabled = false;
      updateStrengthUI(result.strength, false);

      if (statusMessage.classList.contains("error")) {
        showStatus("", false, false);
      }
      return true;
    }

    function copyText(text, onSuccess, onFail) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(onSuccess).catch(function () {
          fallbackCopyText(text, onSuccess, onFail);
        });
      } else {
        fallbackCopyText(text, onSuccess, onFail);
      }
    }

    function fallbackCopyText(text, onSuccess, onFail) {
      var temp = document.createElement("textarea");
      temp.value = text;
      temp.setAttribute("readonly", "");
      temp.style.position = "fixed";
      temp.style.opacity = "0";
      document.body.appendChild(temp);
      temp.select();
      try {
        document.execCommand("copy");
        document.body.removeChild(temp);
        if (onSuccess) onSuccess();
      } catch (_) {
        document.body.removeChild(temp);
        if (onFail) onFail();
      }
    }

    function copyCurrentValue() {
      var text = outputField.value;
      if (!text) return;

      copyText(
        text,
        function () {
          showStatus(t().copied, false, false);
          copyBtn.classList.add("copied");
          copyIcon.classList.add("hidden");
          checkIcon.classList.remove("hidden");

          if (copyIconTimer) clearTimeout(copyIconTimer);
          copyIconTimer = window.setTimeout(function () {
            copyBtn.classList.remove("copied");
            copyIcon.classList.remove("hidden");
            checkIcon.classList.add("hidden");
          }, 1500);
        },
        function () {
          showStatus(t().copyFallbackError, true, false);
        }
      );
    }

    function switchMode(mode) {
      if (prefs.mode === mode) return;
      prefs.mode = mode;
      savePrefs(prefs);
      applyPrefsToControls();
      showStatus("", false, false);
      generateCurrent();
    }

    // UI language toggle
    uiLangButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var nextLang = btn.dataset.uiLang;
        if (prefs.uiLang === nextLang) return;
        prefs.uiLang = nextLang;
        savePrefs(prefs);
        applyTranslations();
      });
    });

    // Tab listeners
    tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchMode(btn.dataset.mode);
      });
    });

    // Main action listeners
    regenerateBtn.addEventListener("click", function () {
      generateCurrent();
    });

    copyBtn.addEventListener("click", function () {
      copyCurrentValue();
    });

    generateCopyBtn.addEventListener("click", function () {
      if (generateCurrent()) {
        copyCurrentValue();
      }
    });

    outputField.addEventListener("click", function () {
      outputField.select();
    });

    // Password control listeners
    function setPasswordLength(val) {
      var clamped = Engine.clampInt(
        val,
        Engine.LIMITS.password.min,
        Engine.LIMITS.password.max,
        Engine.LIMITS.password.defaultLength
      );
      prefs.password.length = clamped;
      pwLengthRange.value = String(clamped);
      pwLengthNum.value = String(clamped);
      savePrefs(prefs);
      generateCurrent();
    }

    pwLengthRange.addEventListener("input", function () {
      setPasswordLength(pwLengthRange.value);
    });

    pwLengthNum.addEventListener("change", function () {
      setPasswordLength(pwLengthNum.value);
    });

    pwUppercase.addEventListener("change", function () {
      prefs.password.uppercase = pwUppercase.checked;
      savePrefs(prefs);
      generateCurrent();
    });

    pwLowercase.addEventListener("change", function () {
      prefs.password.lowercase = pwLowercase.checked;
      savePrefs(prefs);
      generateCurrent();
    });

    pwNumbers.addEventListener("change", function () {
      prefs.password.numbers = pwNumbers.checked;
      savePrefs(prefs);
      generateCurrent();
    });

    pwSymbols.addEventListener("change", function () {
      prefs.password.symbols = pwSymbols.checked;
      customSymbolsWrap.classList.toggle("hidden", !prefs.password.symbols);
      savePrefs(prefs);
      generateCurrent();
    });

    pwCustomSymbols.addEventListener("input", function () {
      prefs.password.customSymbols = pwCustomSymbols.value;
      savePrefs(prefs);
      generateCurrent();
    });

    pwResetSymbols.addEventListener("click", function () {
      prefs.password.customSymbols = Engine.DEFAULT_SYMBOLS;
      pwCustomSymbols.value = Engine.DEFAULT_SYMBOLS;
      savePrefs(prefs);
      generateCurrent();
    });

    pwExcludeAmbiguous.addEventListener("change", function () {
      prefs.password.excludeAmbiguous = pwExcludeAmbiguous.checked;
      savePrefs(prefs);
      generateCurrent();
    });

    // Passphrase control listeners
    function setPassphraseWords(val) {
      var clamped = Engine.clampInt(
        val,
        Engine.LIMITS.passphrase.min,
        Engine.LIMITS.passphrase.max,
        Engine.LIMITS.passphrase.defaultWords
      );
      prefs.passphrase.wordCount = clamped;
      ppWordsRange.value = String(clamped);
      ppWordsNum.value = String(clamped);
      savePrefs(prefs);
      generateCurrent();
    }

    ppWordsRange.addEventListener("input", function () {
      setPassphraseWords(ppWordsRange.value);
    });

    ppWordsNum.addEventListener("change", function () {
      setPassphraseWords(ppWordsNum.value);
    });

    langButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        prefs.passphrase.language = btn.dataset.lang;
        langButtons.forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        savePrefs(prefs);
        generateCurrent();
      });
    });

    sepButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        prefs.passphrase.separator = btn.dataset.sep;
        ppSeparator.value = btn.dataset.sep;
        syncSeparatorChips();
        savePrefs(prefs);
        generateCurrent();
      });
    });

    ppSeparator.addEventListener("input", function () {
      prefs.passphrase.separator = ppSeparator.value.slice(0, 3);
      syncSeparatorChips();
      savePrefs(prefs);
      generateCurrent();
    });

    ppCapitalize.addEventListener("change", function () {
      prefs.passphrase.capitalize = ppCapitalize.checked;
      savePrefs(prefs);
      generateCurrent();
    });

    ppIncludeNumber.addEventListener("change", function () {
      prefs.passphrase.includeNumber = ppIncludeNumber.checked;
      savePrefs(prefs);
      generateCurrent();
    });

    // PIN control listeners
    function setPinLength(val) {
      var clamped = Engine.clampInt(
        val,
        Engine.LIMITS.pin.min,
        Engine.LIMITS.pin.max,
        Engine.LIMITS.pin.defaultLength
      );
      prefs.pin.length = clamped;
      pinLengthRange.value = String(clamped);
      pinLengthNum.value = String(clamped);
      syncPinPresetChips();
      savePrefs(prefs);
      generateCurrent();
    }

    pinPresetButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setPinLength(btn.dataset.pinLen);
      });
    });

    pinLengthRange.addEventListener("input", function () {
      setPinLength(pinLengthRange.value);
    });

    pinLengthNum.addEventListener("change", function () {
      setPinLength(pinLengthNum.value);
    });

    // About view toggle
    function toggleAbout(show) {
      var showAbout = typeof show === "boolean" ? show : aboutView.classList.contains("hidden");
      mainView.classList.toggle("hidden", showAbout);
      aboutView.classList.toggle("hidden", !showAbout);
    }

    aboutToggler.addEventListener("click", function () {
      toggleAbout();
    });

    backToMain.addEventListener("click", function () {
      toggleAbout(false);
    });

    // Keyboard shortcuts inside popup
    document.addEventListener("keydown", function (e) {
      var tag = document.activeElement ? document.activeElement.tagName : "";
      var isTyping = tag === "INPUT" && (document.activeElement.type === "text" || document.activeElement.type === "number");

      if (e.key === "Escape" && !aboutView.classList.contains("hidden")) {
        toggleAbout(false);
        return;
      }

      if (!aboutView.classList.contains("hidden")) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "c" && !isTyping) {
        var selection = window.getSelection ? window.getSelection().toString() : "";
        if (!selection) {
          e.preventDefault();
          copyCurrentValue();
        }
        return;
      }

      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }

      if (e.key === "Enter") {
        if (tag !== "BUTTON") {
          e.preventDefault();
          if (generateCurrent()) {
            copyCurrentValue();
          }
        }
      } else if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        generateCurrent();
      } else if (e.key === "1") {
        switchMode("password");
      } else if (e.key === "2") {
        switchMode("passphrase");
      } else if (e.key === "3") {
        switchMode("pin");
      }
    });

    function updateThemeTooltip() {
      var dict = t();
      var label =
        prefs.theme === "light"
          ? dict.themeLight
          : prefs.theme === "dark"
            ? dict.themeDark
            : dict.themeAuto;
      themeToggler.title = label;
      themeToggler.setAttribute("aria-label", label);
    }

    function applyTheme() {
      if (prefs.theme === "light" || prefs.theme === "dark") {
        document.documentElement.setAttribute("data-theme", prefs.theme);
      } else {
        document.documentElement.removeAttribute("data-theme");
      }

      themeIconAuto.classList.toggle("hidden", prefs.theme !== "auto");
      themeIconLight.classList.toggle("hidden", prefs.theme !== "light");
      themeIconDark.classList.toggle("hidden", prefs.theme !== "dark");
      updateThemeTooltip();
    }

    themeToggler.addEventListener("click", function () {
      var order = ["auto", "light", "dark"];
      var nextIndex = (order.indexOf(prefs.theme) + 1) % order.length;
      prefs.theme = order[nextIndex];
      savePrefs(prefs);
      applyTheme();
    });

    // Initialize UI, theme, language & generate first value
    applyTheme();
    applyPrefsToControls();
    applyTranslations();
    generateCurrent();
  });
})();
