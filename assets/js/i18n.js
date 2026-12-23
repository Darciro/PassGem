/**
 * PassGem — Internationalization (English & Portuguese)
 */
(function (root) {
  "use strict";

  var messages = {
    en: {
      aboutTooltip: "About PassGem",
      themeAuto: "Theme: Auto (System)",
      themeLight: "Theme: Light",
      themeDark: "Theme: Dark",
      tabPassword: "Password",
      tabPassphrase: "Passphrase",
      tabPin: "PIN",
      regenerateTitle: "Regenerate (R)",
      copyTitle: "Copy (Ctrl/Cmd+C)",
      generateAndCopy: "Generate & Copy",
      length: "Length",
      uppercase: "Uppercase",
      lowercase: "Lowercase",
      numbers: "Numbers",
      symbols: "Symbols",
      customSymbols: "Custom symbols",
      reset: "Reset",
      excludeAmbiguous: "Exclude ambiguous",
      words: "Words",
      dictionary: "Dictionary",
      separator: "Separator",
      space: "Space",
      capitalizeWords: "Capitalize words",
      includeNumber: "Include number",
      quickLength: "Quick length",
      customLength: "Custom length",
      privacyTitle: "Private by design",
      privacyDesc: "Generated locally. No tracking. No password storage.",
      copied: "Copied to clipboard.",
      copyFallbackError: "Unable to copy automatically. Select and copy manually.",
      errNoCategory: "Select at least one character category.",
      errNoValidChars: "No valid characters available with the current settings.",
      errNoWordlist: "Wordlist not available.",
      strength: {
        "very-weak": "Very weak",
        "weak": "Weak",
        "moderate": "Moderate",
        "strong": "Strong",
        "very-strong": "Very strong"
      },
      // About & Rick Manu terminal identity
      aboutRole: "\"Senior Full-Stack Engineer\"",
      aboutFocus: "[\"Web\", \"Architecture\", \"Security\"]",
      aboutBio: "Built by Ricardo Carvalho (Rick Manu) to make generating strong, local-only passwords effortless — zero permissions, zero tracking.",
      // Buy Me a Beer
      coffeeTitle: "Enjoying PassGem? Buy me a beer",
      coffeeDesc: "PassGem is free, open-source, and ad-free. Support its development:",
      coffeePaypal: "Support via PayPal",
      // Shortcuts
      shortcutsTitle: "Keyboard shortcuts",
      scOpen: "Open PassGem",
      scGenCopy: "Generate & Copy",
      scRegen: "Regenerate",
      scCopy: "Copy",
      scSwitch: "Switch modes",
      githubRepo: "GitHub Repository",
      back: "← Back"
    },
    pt: {
      aboutTooltip: "Sobre o PassGem",
      themeAuto: "Tema: Automático (Sistema)",
      themeLight: "Tema: Claro",
      themeDark: "Tema: Escuro",
      tabPassword: "Senha",
      tabPassphrase: "Frase-senha",
      tabPin: "PIN",
      regenerateTitle: "Gerar novamente (R)",
      copyTitle: "Copiar (Ctrl/Cmd+C)",
      generateAndCopy: "Gerar e Copiar",
      length: "Tamanho",
      uppercase: "Maiúsculas",
      lowercase: "Minúsculas",
      numbers: "Números",
      symbols: "Símbolos",
      customSymbols: "Símbolos personalizados",
      reset: "Restaurar",
      excludeAmbiguous: "Excluir ambíguos",
      words: "Palavras",
      dictionary: "Dicionário",
      separator: "Separador",
      space: "Espaço",
      capitalizeWords: "Capitalizar palavras",
      includeNumber: "Incluir número",
      quickLength: "Tamanho rápido",
      customLength: "Tamanho personalizado",
      privacyTitle: "Privado por padrão",
      privacyDesc: "Gerado localmente. Sem rastreamento. Sem salvar senhas.",
      copied: "Copiado para a área de transferência.",
      copyFallbackError: "Não foi possível copiar automaticamente. Copie manualmente.",
      errNoCategory: "Selecione pelo menos uma categoria de caracteres.",
      errNoValidChars: "Nenhum caractere válido com as opções atuais.",
      errNoWordlist: "Dicionário indisponível.",
      strength: {
        "very-weak": "Muito fraca",
        "weak": "Fraca",
        "moderate": "Moderada",
        "strong": "Forte",
        "very-strong": "Muito forte"
      },
      // About & Rick Manu terminal identity
      aboutRole: "\"Engenheiro Full-Stack Sênior\"",
      aboutFocus: "[\"Web\", \"Arquitetura\", \"Segurança\"]",
      aboutBio: "Criado por Ricardo Carvalho (Rick Manu) para gerar senhas fortes 100% locais com simplicidade — zero permissões e zero rastreamento.",
      // Me pague uma cerveja
      coffeeTitle: "Gostou? Me pague uma cerveja",
      coffeeDesc: "O PassGem é gratuito, open-source e sem anúncios. Apoie o projeto:",
      coffeePaypal: "Apoiar via PayPal",
      // Shortcuts
      shortcutsTitle: "Atalhos de teclado",
      scOpen: "Abrir o PassGem",
      scGenCopy: "Gerar e Copiar",
      scRegen: "Gerar novamente",
      scCopy: "Copiar",
      scSwitch: "Alternar modos",
      githubRepo: "Repositório no GitHub",
      back: "← Voltar"
    }
  };

  function get(lang) {
    return lang === "pt" ? messages.pt : messages.en;
  }

  function detectDefaultLang() {
    try {
      var navLang = (navigator.language || navigator.userLanguage || "en").toLowerCase();
      return navLang.indexOf("pt") === 0 ? "pt" : "en";
    } catch (_) {
      return "en";
    }
  }

  var api = {
    messages: messages,
    get: get,
    detectDefaultLang: detectDefaultLang
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.PassGemI18n = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
