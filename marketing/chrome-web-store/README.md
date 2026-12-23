# PassGem — Chrome Web Store Promotional Materials

Pacote completo de materiais textuais, visuais e audiovisuais produzidos para a publicação e divulgação da extensão **PassGem (v3.0.0)** na **Chrome Web Store**.

---

## Estrutura de Arquivos

```text
marketing/chrome-web-store/
├── descriptions/
│   ├── description-pt-BR.md          # Descrição comercial em Português (951 caracteres)
│   └── description-en-US.md          # Descrição comercial em Inglês (939 caracteres)
├── screenshots/
│   ├── screenshot-01-1280x800.png    # Screenshot 01 — Apresentação (1280×800, PNG 24-bit)
│   ├── screenshot-01-640x400.png     # Screenshot 01 — Apresentação (640×400, PNG 24-bit)
│   ├── screenshot-02-1280x800.png    # Screenshot 02 — Funcionalidades (1280×800, PNG 24-bit)
│   └── screenshot-02-640x400.png     # Screenshot 02 — Funcionalidades (640×400, PNG 24-bit)
├── promotional/
│   ├── small-promo-440x280.png       # Bloco promocional pequeno (440×280, PNG 24-bit)
│   └── marquee-promo-1400x560.png    # Bloco promocional Marquee (1400×560, PNG 24-bit)
├── video/
│   ├── storyboard.md                 # Roteiro e decupagem técnica do vídeo promocional
│   └── promotional-video.mp4         # Vídeo promocional Full HD (1920×1080, 18s, H.264 + AAC)
└── README.md
```

---

## Inventário e Validação Técnica

### 1. Descrições da Loja (ASO)
- **`descriptions/description-pt-BR.md`**: **951 / 1.000 caracteres** (incluindo espaços).
- **`descriptions/description-en-US.md`**: **939 / 1.000 caracteres** (incluindo espaços).
- Ambas destacam exclusivamente funcionalidades reais da v3.0.0: geração 100% offline via Web Crypto API (`crypto.getRandomValues`), zero permissões (`"permissions": []`), modos Password (4–128), Passphrase (3–12 palavras, dicionários EN/PT), PIN (4–32 dígitos), exclusão de caracteres ambíguos, símbolos personalizáveis, indicador de força em tempo real, botão *Generate & Copy*, temas Auto/Light/Dark, interface bilíngue EN/PT e atalhos de teclado (`Alt+Shift+P`).

### 2. Imagens Promocionais (Conformidade Chrome Web Store)
Todas as imagens foram exportadas em **PNG 24-bit RGB (sem canal alfa / opaco)**, conforme exigência oficial da Chrome Web Store para screenshots e blocos promocionais:

| Arquivo | Dimensões | Formato | Conteúdo |
|---|---|---|---|
| `screenshots/screenshot-01-1280x800.png` | 1280 × 800 px | PNG 24-bit RGB (no alpha) | Apresentação da extensão + captura real da UI (modo Password, Light Mode) |
| `screenshots/screenshot-01-640x400.png` | 640 × 400 px | PNG 24-bit RGB (no alpha) | Versão reduzida de alta nitidez do Screenshot 01 |
| `screenshots/screenshot-02-1280x800.png` | 1280 × 800 px | PNG 24-bit RGB (no alpha) | Funcionalidades e diferenciais + capturas reais (Passphrase Dark Mode + PIN Light Mode) |
| `screenshots/screenshot-02-640x400.png` | 640 × 400 px | PNG 24-bit RGB (no alpha) | Versão reduzida de alta nitidez do Screenshot 02 |
| `promotional/small-promo-440x280.png` | 440 × 280 px | PNG 24-bit RGB (no alpha) | Bloco promocional pequeno com logotipo oficial, nome e tagline |
| `promotional/marquee-promo-1400x560.png` | 1400 × 560 px | PNG 24-bit RGB (no alpha) | Banner Marquee horizontal com marca, proposta de valor e UI real em Dark + Light Mode |

### 3. Vídeo Promocional
- **Arquivo:** `video/promotional-video.mp4`
- **Especificações:** 1920 × 1080 px (Full HD 16:9), 30 fps, 18.0 segundos, MP4 (H.264 High Profile + AAC Stereo 44.1 kHz).
- **Idioma:** Inglês (público internacional), encerrando com o CTA oficial *"Available on Chrome Web Store"*.
- **Áudio:** Trilha ambiente eletrônica minimalista sintetizada proceduralmente (100% original, livre de royalties para uso comercial).

---

## Identidade Visual e Produção

- **Paleta oficial (extraída de `assets/css/popup.css`):** Deep Royal Blue (`#1c2b80`), Sapphire (`#3f88e6`), Sky (`#43a1dd`), Electric Cyan (`#7ef1fd`), Dark Surface (`#0c1426` / `#13203b`) e Light Surface (`#f5faff` / `#ffffff`).
- **Assets originais reutilizados:** Logotipo oficial (`assets/images/passgem-icon.png`) e capturas reais em resolução Retina da própria interface (`popup.html`).
- **Assets gráficos gerados:** Fundos abstratos cristalinos produzidos com **Nano Banana**, mantendo coesão visual entre screenshots, blocos promocionais e vídeo.
- **Isolamento:** Nenhum arquivo do código-fonte da extensão foi modificado ou afetado.

---

## Checklist Pré-Publicação (Chrome Web Store)

- [x] Dimensões exatas e formato PNG 24-bit sem transparência validados em todos os arquivos de imagem
- [x] Limite de 1.000 caracteres respeitado nas descrições PT-BR e EN-US
- [x] Interface real da extensão preservada com fidelidade e alta legibilidade
- [x] Vídeo Full HD 16:9 MP4 (H.264) entre 15–20s renderizado e verificado visualmente
- [x] Sem marcas de terceiros sem autorização e sem funcionalidades inexistentes
- [ ] Revisão final humana e upload manual no Chrome Web Store Developer Dashboard
