(function () {
  'use strict';

  const MODULE_ID = 'dsh-font-studio';
  const STORAGE_KEY = 'dsh-font-studio.settings.v1';
  const ROLE_IDS = ['ui', 'prose', 'heading', 'code', 'terminal'];
  const EMPTY_FONTS = { ui: '', prose: '', heading: '', code: '', terminal: '' };
  // Only code and terminal share a DSH theme role. UI is kept strictly in our
  // own scoped stylesheet so that choosing a body font cannot drag the chrome
  // along with it (and vice versa).
  const TYPED_ROLE_MAP = { code: 'code', terminal: 'terminal' };
  const TYPED_ROLES = ['code', 'terminal'];
  const EMPTY_CUSTOM_OPEN = { ui: false, prose: false, heading: false, code: false, terminal: false };

  const DEFAULT_UI_FONT =
    'var(--dsw-font-family, "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", system-ui, sans-serif)';
  const DEFAULT_CODE_FONT = 'var(--ds-font-family-code, "Cascadia Mono", Consolas, monospace)';
  const DEFAULT_TERMINAL_FONT = 'var(--dsh-font-family-terminal, "Cascadia Mono", Consolas, monospace)';

  const ROLE_FALLBACKS = {
    ui: '"Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Segoe UI", system-ui, sans-serif',
    prose: '"Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Segoe UI", system-ui, sans-serif',
    heading: '"Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Segoe UI", system-ui, sans-serif',
    code: '"Cascadia Mono", Consolas, "Microsoft YaHei UI", monospace',
    terminal: '"Cascadia Mono", Consolas, "Microsoft YaHei UI", monospace'
  };

  const GENERIC_FAMILIES = new Set([
    'serif',
    'sans-serif',
    'monospace',
    'cursive',
    'fantasy',
    'system-ui',
    'ui-serif',
    'ui-sans-serif',
    'ui-monospace',
    'ui-rounded',
    'math',
    'emoji',
    'fangsong'
  ]);

  const SANS_TAIL = '"Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Segoe UI", sans-serif';
  const SERIF_TAIL = '"Songti SC", "Noto Serif SC", "SimSun", serif';
  const MONO_TAIL = '"Cascadia Mono", Consolas, "Microsoft YaHei UI", monospace';
  const sans = (primary) => primary + ', ' + SANS_TAIL;
  const serif = (primary) => primary + ', ' + SERIF_TAIL;
  const mono = (primary) => primary + ', ' + MONO_TAIL;

  const FONT_GROUPS = [
    {
      label: '中文',
      items: [
        { key: 'Microsoft YaHei', label: '微软雅黑', stack: sans('"Microsoft YaHei", "Microsoft YaHei UI"') },
        { key: 'Microsoft YaHei UI', label: '微软雅黑 UI', stack: sans('"Microsoft YaHei UI", "Microsoft YaHei"') },
        { key: 'DengXian', label: '等线', stack: sans('"DengXian"') },
        { key: 'SimHei', label: '黑体', stack: sans('"SimHei"') },
        { key: 'SimSun', label: '宋体', stack: serif('"SimSun", "NSimSun"') },
        { key: 'NSimSun', label: '新宋体', stack: serif('"NSimSun", "SimSun"') },
        { key: 'KaiTi', label: '楷体', stack: serif('"KaiTi", "STKaiti"') },
        { key: 'FangSong', label: '仿宋', stack: serif('"FangSong", "STFangsong"') },
        {
          key: 'Microsoft JhengHei',
          label: '微軟正黑體',
          stack: sans('"Microsoft JhengHei", "Microsoft JhengHei UI"')
        },
        {
          key: 'Microsoft JhengHei UI',
          label: '微軟正黑體 UI',
          stack: sans('"Microsoft JhengHei UI", "Microsoft JhengHei"')
        },
        { key: 'Yu Gothic UI', label: '游ゴシック UI', stack: sans('"Yu Gothic UI", "Yu Gothic", "Meiryo"') },
        { key: 'Meiryo', label: 'メイリオ', stack: sans('"Meiryo", "Meiryo UI"') },
        { key: 'Malgun Gothic', label: '맑은 고딕', stack: sans('"Malgun Gothic"') }
      ]
    },
    {
      label: '无衬线',
      items: [
        { key: 'Segoe UI', label: 'Segoe UI', stack: sans('"Segoe UI"') },
        { key: 'Segoe UI Variable', label: 'Segoe UI Variable', stack: sans('"Segoe UI Variable"') },
        { key: 'Calibri', label: 'Calibri', stack: sans('"Calibri"') },
        { key: 'Calibri Light', label: 'Calibri Light', stack: sans('"Calibri Light"') },
        { key: 'Arial', label: 'Arial', stack: sans('"Arial"') },
        { key: 'Arial Black', label: 'Arial Black', stack: sans('"Arial Black"') },
        { key: 'Arial Narrow', label: 'Arial Narrow', stack: sans('"Arial Narrow"') },
        { key: 'Verdana', label: 'Verdana', stack: sans('"Verdana"') },
        { key: 'Tahoma', label: 'Tahoma', stack: sans('"Tahoma"') },
        { key: 'Trebuchet MS', label: 'Trebuchet MS', stack: sans('"Trebuchet MS"') },
        { key: 'Corbel', label: 'Corbel', stack: sans('"Corbel"') },
        { key: 'Candara', label: 'Candara', stack: sans('"Candara"') },
        { key: 'Franklin Gothic Medium', label: 'Franklin Gothic Medium', stack: sans('"Franklin Gothic Medium"') },
        { key: 'Bahnschrift', label: 'Bahnschrift', stack: sans('"Bahnschrift"') },
        { key: 'Ebrima', label: 'Ebrima', stack: sans('"Ebrima"') },
        { key: 'Gadugi', label: 'Gadugi', stack: sans('"Gadugi"') }
      ]
    },
    {
      label: '衬线',
      items: [
        { key: 'Georgia', label: 'Georgia', stack: serif('"Georgia"') },
        { key: 'Cambria', label: 'Cambria', stack: serif('"Cambria"') },
        { key: 'Constantia', label: 'Constantia', stack: serif('"Constantia"') },
        { key: 'Palatino Linotype', label: 'Palatino Linotype', stack: serif('"Palatino Linotype"') },
        { key: 'Bookman Old Style', label: 'Bookman Old Style', stack: serif('"Bookman Old Style"') },
        { key: 'Times New Roman', label: 'Times New Roman', stack: serif('"Times New Roman"') },
        { key: 'Sylfaen', label: 'Sylfaen', stack: serif('"Sylfaen"') },
        { key: 'Sitka Text', label: 'Sitka Text', stack: serif('"Sitka Text"') },
        { key: 'Gabriola', label: 'Gabriola', stack: serif('"Gabriola"') }
      ]
    },
    {
      label: '等宽',
      items: [
        { key: 'Consolas', label: 'Consolas', stack: mono('"Consolas"') },
        { key: 'Lucida Console', label: 'Lucida Console', stack: mono('"Lucida Console"') },
        { key: 'Courier New', label: 'Courier New', stack: mono('"Courier New", "Courier"') }
      ]
    },
    {
      label: '手写与装饰',
      items: [
        { key: 'Comic Sans MS', label: 'Comic Sans MS', stack: sans('"Comic Sans MS"') },
        { key: 'Segoe Script', label: 'Segoe Script', stack: sans('"Segoe Script"') },
        { key: 'Segoe Print', label: 'Segoe Print', stack: sans('"Segoe Print"') },
        { key: 'Ink Free', label: 'Ink Free', stack: sans('"Ink Free"') }
      ]
    }
  ];

  const FONT_BY_KEY = new Map();
  FONT_GROUPS.forEach((group) => {
    group.items.forEach((font) => {
      FONT_BY_KEY.set(font.key, font);
    });
  });

  const FONT_RECIPES = [
    {
      id: 'cinnabar',
      name: '朱砂批注',
      desc: '楷体小题、仿宋正文，像在朱丝栏里校书。',
      fonts: { ui: 'DengXian', prose: 'FangSong', heading: 'KaiTi', code: 'Consolas', terminal: 'Consolas' },
      sizes: { text: 15, code: 11, terminal: 13 }
    },
    {
      id: 'broadsheet',
      name: '铅字晨报',
      desc: '黑体压题、宋体排正文，版式利落有书卷气。',
      fonts: { ui: 'Microsoft YaHei UI', prose: 'SimSun', heading: 'SimHei', code: 'Consolas', terminal: 'Consolas' },
      sizes: { text: 14, code: 11, terminal: 13 }
    },
    {
      id: 'manuscript',
      name: '手账随笔',
      desc: '正文与标题都用楷体，像把对话写进随身手账。',
      fonts: { ui: 'Microsoft YaHei UI', prose: 'KaiTi', heading: 'KaiTi', code: 'Consolas', terminal: 'Consolas' },
      sizes: { text: 15, code: 11, terminal: 13 }
    },
    {
      id: 'clear',
      name: '清朗宽读',
      desc: '一路无衬线，字号放宽一点，久看也轻松。',
      fonts: { ui: 'Microsoft YaHei UI', prose: 'Microsoft YaHei', heading: 'Microsoft YaHei UI', code: 'Consolas', terminal: 'Consolas' },
      sizes: { text: 16, code: 12, terminal: 14 }
    }
  ];

  const SIZE_ROLES = [
    { id: 'text', label: '正文', hint: '对话与输入框', min: 10, max: 22, defaultValue: 14 },
    { id: 'code', label: '代码', hint: '行内与代码块', min: 10, max: 16, defaultValue: 11 },
    { id: 'terminal', label: '终端', hint: '内置终端', min: 10, max: 20, defaultValue: 13 }
  ];
  const SIZE_MAP = {};
  SIZE_ROLES.forEach((role) => {
    SIZE_MAP[role.id] = role;
  });

  const ROLE_META = [
    {
      id: 'ui',
      glyph: 'Aa',
      glyphSize: 13,
      glyphFamily: '"Segoe UI", "Microsoft YaHei UI", sans-serif',
      name: '界面字体',
      desc: '菜单、侧栏与按钮',
      sample: '新建对话 · 设置 · 模型切换'
    },
    {
      id: 'prose',
      glyph: '¶',
      glyphSize: 19,
      glyphFamily: 'Georgia, "Times New Roman", serif',
      name: '正文字体',
      desc: '对话正文与输入框',
      sample: '春风有信，花开有期。今天的字，读起来刚刚好。'
    },
    {
      id: 'heading',
      glyph: 'H',
      glyphSize: 18,
      glyphFamily: '"Segoe UI", "Microsoft YaHei UI", sans-serif',
      name: '标题字体',
      desc: '对话里的分级标题',
      sample: '第一章 · 风从海上来'
    },
    {
      id: 'code',
      glyph: '</>',
      glyphSize: 10,
      glyphFamily: '"Cascadia Mono", Consolas, monospace',
      name: '代码字体',
      desc: '行内代码与代码块',
      sample: 'const font = "字体工坊";'
    },
    {
      id: 'terminal',
      glyph: '>_',
      glyphSize: 13,
      glyphFamily: '"Cascadia Mono", Consolas, monospace',
      name: '终端字体',
      desc: '侧栏内置终端',
      sample: '$ dsh --version'
    }
  ];

  function readSize(sizes, id) {
    const meta = SIZE_MAP[id];
    const raw = sizes && Number(sizes[id]);
    if (Number.isFinite(raw)) {
      return Math.min(meta.max, Math.max(meta.min, Math.round(raw)));
    }
    return meta.defaultValue;
  }

  function cleanToken(part) {
    let value = String(part == null ? '' : part).trim();
    if (!value) return '';
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    value = value
      .replace(/["\\\u0000-\u001f\u007f`{}<>;:]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!value) return '';
    value = value.slice(0, 80);
    const lower = value.toLowerCase();
    if (GENERIC_FAMILIES.has(lower)) return lower;
    return '"' + value + '"';
  }

  function toStack(raw, fallback) {
    if (typeof raw !== 'string' || !raw.trim()) return '';
    const tokens = raw
      .split(',')
      .map(cleanToken)
      .filter(Boolean)
      .slice(0, 16);
    if (!tokens.length) return '';
    const last = tokens[tokens.length - 1];
    if (GENERIC_FAMILIES.has(last)) return tokens.join(', ');
    return tokens.join(', ') + ', ' + fallback;
  }

  function resolveRoleStack(role, value) {
    if (typeof value !== 'string' || !value.trim()) return '';
    const entry = FONT_BY_KEY.get(value);
    const raw = entry ? entry.stack : value;
    return toStack(raw, ROLE_FALLBACKS[role] || ROLE_FALLBACKS.ui);
  }

  function buildOverrideCss(stacks) {
    const declarations = [];
    if (stacks.code) {
      declarations.push('--ds-font-family-code:' + stacks.code + '!important');
      declarations.push('--dsh-font-family-code:' + stacks.code + '!important');
      declarations.push('--dsh-claude-font-code:' + stacks.code + '!important');
    }
    if (stacks.terminal) {
      declarations.push('--dsh-font-family-terminal:' + stacks.terminal + '!important');
    }

    let css = '';
    if (declarations.length) {
      css += 'body{' + declarations.join(';') + '}\n';
    }
    if (stacks.ui) {
      // Chrome only: never put these variables on <body>, because DSH and
      // skins use them as inherited defaults for conversation prose too.
      const chromeScopes = [
        '[data-sidebar-scrollport]',
        '[data-sidebar-workspace-header]',
        '[data-sidebar-list-area]',
        '[data-sidebar-toggle]',
        '[data-sidebar-opener]',
        '[data-window-drag]',
        '[data-conversation-header-leading]',
        '[data-conversation-tabs]',
        '[data-shell-leading]',
        '[data-shell-bottom]',
        '[data-shell-overlay]',
        '[data-rightbar-col]',
        '[data-sidebar-right-panel]',
        '[data-sidebar-right-toggle]',
        '[data-sidebar-right-mode]',
        '[data-sidebar-right-tab]',
        '[data-menu-popup]',
        '[data-menu-material]',
        '[data-context-menu]',
        '[role="menu"]',
        '[role="listbox"]',
        '[role="tablist"]',
        '[role="dialog"]',
        '[role="tooltip"]',
        'nav',
        '.dfs-toggle',
        '.dfs-panel'
      ];
      css +=
        'html body :is(' +
        chromeScopes.join(', ') +
        '){--dsw-font-family:' +
        stacks.ui +
        '!important;--maid-workspace-font:' +
        stacks.ui +
        '!important;font-family:' +
        stacks.ui +
        '!important}\n';
      css +=
        'html body :is(button, select, input, [role="menuitem"], [role="tab"], [role="button"])' +
        '{font-family:' +
        stacks.ui +
        '!important}\n';
    }
    if (stacks.prose) {
      const proseSelectors = [
        'html body [data-chat-flow] :is(div[class*="markdown"], p, li, blockquote, td, th, dt, dd, figcaption, summary, h1, h2, h3, h4, h5, h6)',
        'html body [class*="userRow"] [class*="bubble"]:not([role="tooltip"])',
        'html body [data-composer-card] [data-composer-input]',
        'html body [data-composer-card] :where(textarea):not([data-maid-specificity-pad])'
      ];
      css +=
        proseSelectors.join(',\n') +
        '{font-family:' +
        stacks.prose +
        '!important}\n';
    }
    if (stacks.heading) {
      css +=
        'html body [data-chat-flow] div[class*="markdown"] :is(h1, h2, h3, h4, h5, h6)' +
        '{font-family:' +
        stacks.heading +
        '!important}\n';
    }
    if (stacks.code) {
      css +=
        'html body [data-chat-flow] :is(code, pre, kbd, samp), ' +
        'html body [data-composer-card] :is(code, pre, kbd, samp)' +
        '{font-family:' +
        stacks.code +
        '!important}\n';
    }
    return css;
  }

  function loadFonts() {
    const fonts = Object.assign({}, EMPTY_FONTS);
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fonts;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return fonts;
      ROLE_IDS.forEach((role) => {
        const value = parsed[role];
        if (typeof value === 'string' && value.trim() && value.length <= 160) {
          fonts[role] = value;
        }
      });
    } catch (error) {
      console.warn('[dsh-font-studio] could not read saved fonts', error);
    }
    return fonts;
  }

  function sampleStyle(kind, stacks, sizes) {
    const textSize = readSize(sizes, 'text');
    switch (kind) {
      case 'ui':
        return { fontFamily: stacks.ui || DEFAULT_UI_FONT, fontSize: '13px', lineHeight: 1.6 };
      case 'prose':
        return {
          fontFamily: stacks.prose || DEFAULT_UI_FONT,
          fontSize: textSize + 'px',
          lineHeight: 1.65
        };
      case 'heading':
        return {
          fontFamily: stacks.heading || stacks.prose || DEFAULT_UI_FONT,
          fontSize: Math.max(18, Math.min(25, textSize + 4)) + 'px',
          lineHeight: 1.4,
          fontWeight: 650
        };
      case 'code':
        return {
          fontFamily: stacks.code || DEFAULT_CODE_FONT,
          fontSize: readSize(sizes, 'code') + 'px',
          lineHeight: 1.6
        };
      case 'terminal':
        return {
          fontFamily: stacks.terminal || DEFAULT_TERMINAL_FONT,
          fontSize: readSize(sizes, 'terminal') + 'px',
          lineHeight: 1.5
        };
      default:
        return {};
    }
  }

  const BASE_CSS = `
.dfs-panel,
.dfs-toggle {
  --dfs-bg: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-1, #171a24));
  --dfs-surface: var(--dsw-alias-bg-layer-2, rgba(255, 255, 255, 0.05));
  --dfs-text: var(--dsw-alias-label-primary, #f2f4fb);
  --dfs-muted: var(--dsw-alias-label-secondary, #a9b1c6);
  --dfs-faint: var(--dsw-alias-label-tertiary, #8d96ad);
  --dfs-border: var(--dsw-alias-border-l1, rgba(255, 255, 255, 0.11));
  --dfs-border-strong: var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.2));
  --dfs-accent: #cf6a4d;
  --dfs-accent-strong: #a33d27;
  --dfs-seal: #b5462f;
  --dfs-on-accent: #fff7ef;
  --dfs-hover: var(--dsw-alias-interactive-bg-hover, rgba(255, 255, 255, 0.07));
  --dfs-active: var(--dsw-alias-interactive-bg-active, rgba(255, 255, 255, 0.12));
  --dfs-accent-soft: color-mix(in srgb, var(--dfs-accent) 14%, transparent);
  --dfs-shadow: 0 24px 64px rgba(0, 0, 0, 0.42), 0 2px 10px rgba(0, 0, 0, 0.2);
  font-family: var(--dsw-font-family, "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);
}
.dfs-panel,
.dfs-panel *,
.dfs-toggle,
.dfs-toggle * {
  box-sizing: border-box;
}
.dfs-panel button,
.dfs-panel input,
.dfs-panel select {
  font-family: inherit;
}
.dfs-toggle {
  position: fixed;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 30;
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 38px;
  padding: 0 13px 0 8px;
  border-radius: 999px;
  border: 1px solid var(--dfs-border-strong);
  background: var(--dfs-bg);
  color: var(--dfs-text);
  box-shadow: var(--dfs-shadow);
  -webkit-backdrop-filter: blur(16px) saturate(1.1);
  backdrop-filter: blur(16px) saturate(1.1);
  font-size: 12.5px;
  font-weight: 650;
  line-height: 1;
  letter-spacing: 0.02em;
  cursor: pointer;
  -webkit-app-region: no-drag;
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
}
.dfs-toggle:hover {
  border-color: var(--dfs-accent);
  box-shadow: 0 6px 22px color-mix(in srgb, var(--dfs-accent) 24%, transparent);
}
.dfs-toggle:active {
  background: var(--dfs-active);
}
.dfs-toggle-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--dfs-accent-soft);
  color: var(--dfs-accent);
  font-family: Georgia, "Times New Roman", serif;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: -0.02em;
}
.dfs-toggle-text {
  display: inline-block;
}
.dfs-toggle:focus-visible,
.dfs-panel button:focus-visible,
.dfs-panel select:focus-visible {
  outline: 2px solid var(--dfs-accent);
  outline-offset: 2px;
}
.dfs-panel {
  position: fixed;
  left: 14px;
  top: 50%;
  z-index: 40;
  pointer-events: auto;
  width: min(440px, calc(100vw - 28px));
  max-height: calc(100vh - 28px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: var(--dfs-text);
  background: var(--dfs-bg);
  border: 1px solid var(--dfs-border-strong);
  border-radius: 20px;
  box-shadow: var(--dfs-shadow);
  -webkit-backdrop-filter: blur(22px) saturate(1.12);
  backdrop-filter: blur(22px) saturate(1.12);
  transform: translateY(-50%);
  animation: dfs-pop-in 0.18s cubic-bezier(0.2, 0.8, 0.2, 1) both;
  -webkit-app-region: no-drag;
}
@keyframes dfs-pop-in {
  from {
    opacity: 0;
    transform: translate(-8px, -50%) scale(0.985);
  }
  to {
    opacity: 1;
    transform: translate(0, -50%) scale(1);
  }
}
.dfs-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 20px 22px 6px;
  flex-shrink: 0;
}
.dfs-head-main {
  flex: 1;
  min-width: 0;
}
.dfs-eyebrow {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 10px;
  font-weight: 700;
  line-height: 1.4;
  letter-spacing: 0.24em;
  color: var(--dfs-accent);
}
.dfs-eyebrow::before {
  content: "";
  width: 18px;
  height: 2px;
  border-radius: 999px;
  background: var(--dfs-accent);
}
.dfs-title {
  margin: 5px 0 0;
  padding: 0;
  font-size: 22px;
  font-weight: 650;
  line-height: 1.25;
  letter-spacing: 0.02em;
  color: var(--dfs-text);
}
.dfs-sub {
  margin: 5px 0 0;
  padding: 0;
  font-size: 12px;
  line-height: 1.6;
  color: var(--dfs-muted);
}
.dfs-close {
  flex: 0 0 30px;
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  margin-top: -1px;
  border: 1px solid transparent;
  border-radius: 50%;
  background: transparent;
  color: var(--dfs-muted);
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease;
}
.dfs-close:hover {
  background: var(--dfs-hover);
  color: var(--dfs-text);
  border-color: var(--dfs-border);
}
.dfs-close:active {
  background: var(--dfs-active);
}
.dfs-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 0 22px 6px;
  scrollbar-width: thin;
  scrollbar-color: var(--dfs-border-strong) transparent;
  overscroll-behavior: contain;
}
.dfs-body::-webkit-scrollbar {
  width: 6px;
}
.dfs-body::-webkit-scrollbar-track {
  background: transparent;
}
.dfs-body::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: var(--dfs-border-strong);
}
.dfs-specimen {
  position: relative;
  margin: 10px 0 0;
  padding: 15px 17px 15px;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--dfs-accent) 26%, var(--dfs-border));
  border-radius: 16px;
  background-color: var(--dfs-surface);
  background-image: linear-gradient(
    135deg,
    color-mix(in srgb, var(--dfs-accent) 13%, transparent),
    transparent 58%
  );
}
.dfs-specimen::after {
  content: "字";
  position: absolute;
  right: 16px;
  top: -8px;
  font-family: "KaiTi", "STKaiti", "SimSun", serif;
  font-size: 98px;
  font-weight: 400;
  line-height: 1;
  color: var(--dfs-accent);
  opacity: 0.07;
  pointer-events: none;
  user-select: none;
}
.dfs-specimen-kicker {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 10.5px;
  font-weight: 650;
  line-height: 1.4;
  letter-spacing: 0.08em;
  color: var(--dfs-accent);
}
.dfs-specimen-kicker::before {
  content: "";
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--dfs-accent);
  box-shadow: 0 0 0 3px var(--dfs-accent-soft);
}
.dfs-specimen-kicker-en {
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: var(--dfs-faint);
}
.dfs-specimen-trial {
  margin-left: auto;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 3px 8px;
  border: 1px solid color-mix(in srgb, var(--dfs-accent) 34%, transparent);
  border-radius: 999px;
  background: var(--dfs-accent-soft);
  color: var(--dfs-accent);
  font-size: 10.5px;
  font-weight: 650;
  letter-spacing: 0.02em;
}
.dfs-specimen-title {
  position: relative;
  z-index: 1;
  margin: 8px 0 0;
  padding: 0;
  font-size: 24px;
  font-weight: 650;
  line-height: 1.35;
  color: var(--dfs-text);
  overflow-wrap: anywhere;
}
.dfs-specimen-line {
  position: relative;
  z-index: 1;
  margin: 7px 0 0;
  padding: 0;
  font-size: 13.5px;
  line-height: 1.8;
  color: var(--dfs-muted);
  overflow-wrap: anywhere;
}
.dfs-specimen-code {
  position: relative;
  z-index: 1;
  display: inline-block;
  max-width: 100%;
  margin: 10px 0 0;
  padding: 5px 9px;
  border-radius: 8px;
  background: var(--dfs-accent-soft);
  color: var(--dfs-accent);
  font-size: 12px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}
.dfs-specimen-meta {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  margin-top: 9px;
}
.dfs-specimen-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  max-width: 100%;
  padding: 4px 9px;
  border: 1px solid var(--dfs-border);
  border-radius: 8px;
  background: color-mix(in srgb, var(--dfs-surface) 62%, transparent);
  color: var(--dfs-muted);
  line-height: 1.55;
  overflow-wrap: anywhere;
}
.dfs-specimen-chip-label {
  flex: 0 0 auto;
  font-family: var(--dsw-font-family, "Microsoft YaHei UI", "Microsoft YaHei", sans-serif) !important;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--dfs-faint);
}
.dfs-section-label {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 15px 0 8px;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.4;
  letter-spacing: 0.14em;
  color: var(--dfs-muted);
}
.dfs-section-label::after {
  content: "";
  flex: 1;
  height: 1px;
  background: var(--dfs-border);
}
.dfs-section-hint {
  margin-left: auto;
  font-size: 10.5px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: 0;
  color: var(--dfs-faint);
  white-space: nowrap;
}
.dfs-roles {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.dfs-role {
  padding: 11px 12px 11px;
  border: 1px solid var(--dfs-border);
  border-radius: 14px;
  background: var(--dfs-surface);
  transition: border-color 0.16s ease;
}
.dfs-role:hover,
.dfs-role:focus-within {
  border-color: var(--dfs-border-strong);
}
.dfs-role:focus-within {
  border-color: color-mix(in srgb, var(--dfs-accent) 52%, var(--dfs-border));
}
.dfs-role-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 10px;
}
.dfs-glyph {
  flex: 0 0 36px;
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: var(--dfs-surface);
  background: var(--dfs-accent-soft);
  color: var(--dfs-accent);
  font-weight: 700;
  line-height: 1;
  user-select: none;
}
.dfs-role-name {
  flex: 1 1 110px;
  min-width: 0;
}
.dfs-role-title {
  font-size: 13px;
  font-weight: 650;
  line-height: 1.4;
  color: var(--dfs-text);
}
.dfs-role-desc {
  margin-top: 2px;
  font-size: 11px;
  line-height: 1.45;
  color: var(--dfs-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dfs-role-controls {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  margin-left: auto;
}
.dfs-select-shell {
  position: relative;
  display: inline-flex;
  align-items: center;
}
.dfs-select {
  display: inline-flex;
  align-items: center;
  width: 168px;
  height: 32px;
  padding: 0 27px 0 10px;
  border: 1px solid var(--dfs-border);
  border-radius: 9px;
  background-color: var(--dfs-bg);
  color: var(--dfs-text);
  font-size: 12px;
  line-height: 1.2;
  text-align: left;
  outline: none;
  cursor: pointer;
  transition: border-color 0.16s ease, background-color 0.16s ease;
}
.dfs-select-label {
  display: block;
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dfs-select:hover {
  border-color: var(--dfs-border-strong);
  background-color: var(--dfs-hover);
}
.dfs-select.is-open,
.dfs-select.is-open:hover {
  border-color: var(--dfs-accent);
  background-color: var(--dfs-hover);
}
.dfs-select:focus-visible {
  border-color: var(--dfs-accent);
  outline: none;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dfs-accent) 22%, transparent);
}
.dfs-select-chevron {
  position: absolute;
  right: 9px;
  top: 50%;
  transform: translateY(-52%);
  font-size: 10px;
  line-height: 1;
  color: var(--dfs-muted);
  pointer-events: none;
  transition: transform 0.16s ease;
}
.dfs-select-chevron.is-open {
  transform: translateY(-52%) rotate(180deg);
}
.dfs-picker {
  margin-top: 10px;
  padding: 7px;
  max-height: 300px;
  overflow-y: auto;
  overflow-x: hidden;
  border: 1px solid var(--dfs-border-strong);
  border-radius: 12px;
  background: var(--dfs-bg);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04);
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--dfs-border-strong) transparent;
  animation: dfs-picker-in 0.14s ease both;
}
.dfs-picker::-webkit-scrollbar {
  width: 6px;
}
.dfs-picker::-webkit-scrollbar-track {
  background: transparent;
}
.dfs-picker::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: var(--dfs-border-strong);
}
@keyframes dfs-picker-in {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
.dfs-picker-group + .dfs-picker-group {
  margin-top: 7px;
  padding-top: 7px;
  border-top: 1px solid var(--dfs-border);
}
.dfs-picker-group-label {
  padding: 3px 9px 5px;
  font-size: 10px;
  font-weight: 700;
  line-height: 1.4;
  letter-spacing: 0.12em;
  color: var(--dfs-faint);
  user-select: none;
}
.dfs-option {
  width: 100%;
  min-height: 34px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--dfs-text);
  font-size: 15px;
  font-weight: 400;
  line-height: 1.45;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.12s ease, border-color 0.12s ease;
  -webkit-app-region: no-drag;
}
.dfs-option:hover,
.dfs-option:focus-visible {
  background: var(--dfs-hover);
  outline: none;
}
.dfs-option[aria-selected="true"] {
  border-color: color-mix(in srgb, var(--dfs-accent) 55%, transparent);
  background: var(--dfs-accent-soft);
  color: var(--dfs-text);
}
.dfs-option-name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dfs-option-check {
  flex: 0 0 auto;
  font-family: "Microsoft YaHei UI", "Microsoft YaHei", system-ui, sans-serif;
  font-size: 11px;
  line-height: 1;
  color: var(--dfs-accent);
}
.dfs-reset {
  flex: 0 0 32px;
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 1px solid var(--dfs-border);
  border-radius: 9px;
  background: transparent;
  color: var(--dfs-muted);
  font-size: 16px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease, opacity 0.16s ease;
}
.dfs-reset:hover:not(:disabled) {
  background: var(--dfs-hover);
  color: var(--dfs-text);
  border-color: var(--dfs-border-strong);
}
.dfs-reset:active:not(:disabled) {
  background: var(--dfs-active);
}
.dfs-reset:disabled {
  opacity: 0.32;
  cursor: default;
}
.dfs-custom {
  margin-top: 9px;
  padding-left: 46px;
}
.dfs-input {
  width: 100%;
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--dfs-border);
  border-radius: 9px;
  background: var(--dfs-bg);
  color: var(--dfs-text);
  font-size: 12px;
  line-height: 1.4;
  outline: none;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.dfs-input::placeholder {
  color: var(--dfs-faint);
  opacity: 1;
}
.dfs-input:hover {
  border-color: var(--dfs-border-strong);
}
.dfs-input:focus {
  border-color: var(--dfs-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dfs-accent) 22%, transparent);
}
.dfs-sample {
  margin: 7px 0 0;
  padding: 0;
  color: var(--dfs-muted);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  user-select: text;
}
.dfs-sample.is-trial {
  color: var(--dfs-text);
}
.dfs-recipes {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}
.dfs-recipe {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  min-width: 0;
  padding: 10px 12px 11px;
  border: 1px solid var(--dfs-border);
  border-radius: 13px;
  background: var(--dfs-surface);
  color: var(--dfs-text);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
}
.dfs-recipe:hover {
  border-color: color-mix(in srgb, var(--dfs-accent) 62%, var(--dfs-border));
  background: color-mix(in srgb, var(--dfs-accent) 8%, var(--dfs-surface));
}
.dfs-recipe:focus-visible {
  outline: none;
  border-color: var(--dfs-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dfs-accent) 22%, transparent);
}
.dfs-recipe:active {
  background: color-mix(in srgb, var(--dfs-accent) 13%, var(--dfs-surface));
}
.dfs-recipe-name {
  font-size: 13px;
  font-weight: 650;
  line-height: 1.4;
  color: var(--dfs-text);
}
.dfs-recipe-glyphs {
  display: flex;
  align-items: baseline;
  gap: 7px;
  min-width: 0;
  max-width: 100%;
  margin-top: 1px;
  line-height: 1.3;
  color: var(--dfs-text);
  white-space: nowrap;
  overflow: hidden;
}
.dfs-recipe-glyphs span:first-child {
  font-size: 18px;
  font-weight: 650;
}
.dfs-recipe-glyphs span:last-child {
  font-size: 11.5px;
  color: var(--dfs-muted);
  overflow: hidden;
  text-overflow: ellipsis;
}
.dfs-recipe-desc {
  font-size: 10.5px;
  line-height: 1.55;
  color: var(--dfs-muted);
  overflow-wrap: anywhere;
}
.dfs-sizes {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-bottom: 2px;
}
.dfs-size {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 42px;
  padding: 6px 12px;
  border: 1px solid var(--dfs-border);
  border-radius: 13px;
  background: var(--dfs-surface);
  transition: border-color 0.16s ease;
}
.dfs-size:hover,
.dfs-size:focus-within {
  border-color: var(--dfs-border-strong);
}
.dfs-size-name {
  flex: 0 0 auto;
  display: flex;
  align-items: baseline;
  gap: 6px;
  min-width: 104px;
}
.dfs-size-label {
  font-size: 12.5px;
  font-weight: 650;
  line-height: 1.4;
  color: var(--dfs-text);
  white-space: nowrap;
}
.dfs-size-hint {
  font-size: 10.5px;
  line-height: 1.4;
  color: var(--dfs-faint);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dfs-step {
  flex: 0 0 26px;
  width: 26px;
  height: 26px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 1px solid var(--dfs-border);
  border-radius: 8px;
  background: transparent;
  color: var(--dfs-text);
  font-size: 16px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease, opacity 0.16s ease;
}
.dfs-step:hover:not(:disabled) {
  background: var(--dfs-hover);
  border-color: var(--dfs-border-strong);
}
.dfs-step:active:not(:disabled) {
  background: var(--dfs-active);
}
.dfs-step:disabled {
  opacity: 0.3;
  cursor: default;
}
.dfs-range {
  flex: 1 1 90px;
  min-width: 50px;
  height: 22px;
  margin: 0;
  padding: 0;
  accent-color: var(--dfs-accent);
  cursor: pointer;
  background: transparent;
}
.dfs-range:focus-visible {
  outline: 2px solid var(--dfs-accent, #cf6a4d);
  outline-offset: 2px;
}
.dfs-size-value {
  flex: 0 0 40px;
  text-align: right;
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1.4;
  color: var(--dfs-text);
  white-space: nowrap;
}
.dfs-size-value span {
  margin-left: 2px;
  font-size: 10px;
  font-weight: 500;
  color: var(--dfs-faint);
}
.dfs-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-shrink: 0;
  padding: 12px 22px 15px;
  border-top: 1px solid var(--dfs-border);
  background: var(--dfs-bg);
}
.dfs-foot-note {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  font-size: 11px;
  line-height: 1.45;
  color: var(--dfs-muted);
}
.dfs-foot-note > span:last-child {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dfs-saved-dot {
  flex: 0 0 6px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--dfs-accent);
  box-shadow: 0 0 0 3px var(--dfs-accent-soft);
}
.dfs-foot-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
.dfs-btn {
  height: 32px;
  padding: 0 12px;
  border-radius: 9px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease, filter 0.16s ease;
}
.dfs-btn-ghost {
  border: 1px solid var(--dfs-border);
  background: transparent;
  color: var(--dfs-muted);
}
.dfs-btn-ghost:hover {
  background: var(--dfs-hover);
  color: var(--dfs-text);
  border-color: var(--dfs-border-strong);
}
.dfs-btn-ghost:active {
  background: var(--dfs-active);
}
.dfs-btn-primary {
  border: 1px solid var(--dfs-accent-strong);
  background: var(--dfs-accent-strong);
  color: var(--dfs-on-accent);
}
.dfs-btn-primary:hover {
  filter: brightness(1.07);
}
.dfs-btn-primary:active {
  filter: brightness(0.95);
}
@media (max-width: 360px) {
  .dfs-head {
    padding-left: 16px;
    padding-right: 16px;
  }
  .dfs-body {
    padding-left: 16px;
    padding-right: 16px;
  }
  .dfs-foot {
    padding-left: 16px;
    padding-right: 16px;
  }
  .dfs-size-hint {
    display: none;
  }
  .dfs-size-name {
    min-width: 0;
  }
  .dfs-custom {
    padding-left: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .dfs-panel,
  .dfs-picker {
    animation: none;
  }
  .dfs-toggle,
  .dfs-close,
  .dfs-role,
  .dfs-recipe,
  .dfs-select,
  .dfs-select-chevron,
  .dfs-option,
  .dfs-reset,
  .dfs-input,
  .dfs-sample,
  .dfs-step,
  .dfs-btn {
    transition: none;
  }
}
/* The studio is a native main-column page now: no floating button, no dialog. */
.dfs-page {
  --dfs-text: var(--dsw-alias-label-primary, #f2f4fb);
  --dfs-muted: var(--dsw-alias-label-secondary, #a9b1c6);
  --dfs-faint: var(--dsw-alias-label-tertiary, #8d96ad);
  --dfs-border: var(--dsw-alias-border-l1, rgba(255, 255, 255, 0.11));
  --dfs-border-strong: var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.2));
  --dfs-accent: #cf6a4d;
  --dfs-accent-strong: #a33d27;
  --dfs-seal: #b5462f;
  --dfs-on-accent: #fff7ef;
  --dfs-hover: var(--dsw-alias-interactive-bg-hover, rgba(255, 255, 255, 0.07));
  --dfs-active: var(--dsw-alias-interactive-bg-active, rgba(255, 255, 255, 0.12));
  --dfs-accent-soft: color-mix(in srgb, var(--dfs-accent) 14%, transparent);
  position: relative;
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  box-sizing: border-box;
  color: var(--dfs-text);
  background: var(--dsw-alias-bg-base, var(--dsw-alias-bg-layer-1, #111318));
  font-family: var(--dsw-font-family, "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);
}
.dfs-page .dfs-panel {
  --dfs-bg: transparent;
  position: relative;
  left: auto;
  top: auto;
  z-index: auto;
  width: 100%;
  max-width: none;
  height: 100%;
  max-height: none;
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  transform: none;
  animation: dfs-page-in 0.22s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
.dfs-page .dfs-head,
.dfs-page .dfs-body,
.dfs-page .dfs-foot {
  width: 100%;
  max-width: 920px;
  margin-left: auto;
  margin-right: auto;
}
.dfs-page .dfs-head {
  padding: 32px 34px 8px;
}
.dfs-page .dfs-title {
  margin-top: 6px;
  font-size: 28px;
  font-weight: 650;
}
.dfs-page .dfs-sub {
  margin-top: 6px;
  font-size: 13px;
}
.dfs-page .dfs-body {
  padding: 2px 34px 18px;
}
.dfs-page .dfs-specimen {
  margin-top: 14px;
  padding: 19px 22px;
}
.dfs-page .dfs-specimen-title {
  font-size: 27px;
}
.dfs-page .dfs-specimen-line {
  font-size: 14px;
}
.dfs-page .dfs-foot {
  padding: 13px 34px 18px;
  background: transparent;
}
.dfs-page .dfs-close {
  margin-top: 3px;
}
@keyframes dfs-page-in {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@media (max-width: 640px) {
  .dfs-page .dfs-head {
    padding: 22px 18px 8px;
  }
  .dfs-page .dfs-title {
    font-size: 24px;
  }
  .dfs-page .dfs-body {
    padding: 2px 18px 14px;
  }
  .dfs-page .dfs-foot {
    padding: 12px 18px 16px;
  }
  .dfs-section-hint {
    display: none;
  }
  .dfs-recipes {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 1000px) {
  .dfs-recipes {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 420px) {
  .dfs-recipes {
    grid-template-columns: 1fr;
  }
}
@media (prefers-reduced-motion: reduce) {
  .dfs-page .dfs-panel {
    animation: none;
  }
}
`;

  window.__ModuleLoader__.load({
    id: MODULE_ID,
    factory(require) {
      const React = require('react');
      const h = React.createElement;
      const { useCallback, useEffect, useRef, useState, useSyncExternalStore } = React;

      return {
        inject: ['layout', 'slots', 'theme'],
        apply(ctx) {
          let fontsSnapshot = loadFonts();
          const fontListeners = new Set();
          const themeListeners = new Set();

          const readFonts = () => fontsSnapshot;
          const subscribeFonts = (listener) => {
            fontListeners.add(listener);
            return () => {
              fontListeners.delete(listener);
            };
          };
          const notifyFonts = () => {
            fontListeners.forEach((listener) => {
              try {
                listener();
              } catch (error) {
                console.warn('[dsh-font-studio] font listener failed', error);
              }
            });
          };
          const writeFonts = (next) => {
            fontsSnapshot = next;
            try {
              window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            } catch (error) {
              console.warn('[dsh-font-studio] could not save fonts', error);
            }
            notifyFonts();
          };

          const readTheme = () => ctx.theme.getTheme();
          const subscribeTheme = (listener) => {
            themeListeners.add(listener);
            return () => {
              themeListeners.delete(listener);
            };
          };
          const notifyTheme = () => {
            themeListeners.forEach((listener) => {
              try {
                listener();
              } catch (error) {
                console.warn('[dsh-font-studio] theme listener failed', error);
              }
            });
          };

          // Roles that this page has actually written into the DSH theme. The
          // reset button clears these even when localStorage was already wiped
          // or a debounced clear was cancelled by a quick reset.
          const appliedThemeRoles = new Set();

          const setThemeFont = (role, value) => {
            const themeRole = TYPED_ROLE_MAP[role];
            if (!themeRole) return;
            const stack = value ? resolveRoleStack(role, value) : '';
            try {
              ctx.theme.setFontFamily(themeRole, stack);
            } catch (error) {
              console.warn('[dsh-font-studio] setFontFamily failed', error);
              return;
            }
            if (stack) {
              appliedThemeRoles.add(role);
            } else {
              appliedThemeRoles.delete(role);
            }
          };

          const syncStoredTheme = () => {
            TYPED_ROLES.forEach((role) => {
              const value = fontsSnapshot[role];
              if (value && resolveRoleStack(role, value)) {
                setThemeFont(role, value);
              }
            });
          };

          syncStoredTheme();
          ctx.effect(() => ctx.on('theme/change', notifyTheme));

          // Keeps the font overrides live on every panel, not only while the
          // studio page itself is the selected main panel.
          function FontStyleLayer() {
            const fonts = useSyncExternalStore(subscribeFonts, readFonts, readFonts);
            const stacks = {};
            ROLE_IDS.forEach((role) => {
              stacks[role] = resolveRoleStack(role, fonts[role]);
            });
            return h('style', { key: 'dfs-style' }, BASE_CSS + buildOverrideCss(stacks));
          }

          function FontStudioIcon({ size }) {
            const edge = typeof size === 'number' ? size : 18;
            return h(
              'svg',
              {
                width: edge,
                height: edge,
                viewBox: '0 0 24 24',
                'aria-hidden': true,
                focusable: 'false'
              },
              h('rect', {
                x: 1.4,
                y: 1.4,
                width: 21.2,
                height: 21.2,
                rx: 5.6,
                fill: '#F4E7D0',
                stroke: '#CDB68F',
                strokeWidth: 1
              }),
              h('rect', {
                x: 4.9,
                y: 4.4,
                width: 14.2,
                height: 15.2,
                rx: 3.1,
                fill: '#B8482F',
                stroke: '#882D1D',
                strokeWidth: 0.6
              }),
              h('rect', {
                x: 5.8,
                y: 5.3,
                width: 12.4,
                height: 13.4,
                rx: 2.3,
                fill: 'none',
                stroke: '#FFF0D4',
                strokeOpacity: 0.45,
                strokeWidth: 0.5
              }),
              h(
                'text',
                {
                  x: 12,
                  y: 16.4,
                  textAnchor: 'middle',
                  fontFamily: 'KaiTi, STKaiti, SimSun, serif',
                  fontSize: 11.6,
                  fontWeight: 600,
                  fill: '#FFF4DD'
                },
                '字'
              )
            );
          }

          function FontStudioPage() {
            const fonts = useSyncExternalStore(subscribeFonts, readFonts, readFonts);
            const themeSnapshot = useSyncExternalStore(subscribeTheme, readTheme, readTheme);
            const sizes = (themeSnapshot && themeSnapshot.fontSizes) || {};
            const active = themeSnapshot && themeSnapshot.active;
            const colorScheme =
              active && (active.colorScheme === 'light' || active.colorScheme === 'dark')
                ? active.colorScheme
                : undefined;

            const [customOpen, setCustomOpen] = useState(() => {
              const next = Object.assign({}, EMPTY_CUSTOM_OPEN);
              ROLE_IDS.forEach((role) => {
                const value = fontsSnapshot[role];
                next[role] = Boolean(value) && !FONT_BY_KEY.has(value);
              });
              return next;
            });
            const [notice, setNotice] = useState('');
            const [pickerOpen, setPickerOpen] = useState(null);
            const [trialFont, setTrialFont] = useState(null);

            const timersRef = useRef({});
            const pickerButtonRefs = useRef({});
            const pickerListRefs = useRef({});
            const customInputRefs = useRef({});

            const stacks = {};
            ROLE_IDS.forEach((role) => {
              stacks[role] = resolveRoleStack(role, fonts[role]);
            });

            const leavePage = useCallback(() => {
              setPickerOpen(null);
              setTrialFont(null);
              ctx.layout.selectPanel(null);
            }, []);

            const clearTimers = () => {
              Object.keys(timersRef.current).forEach((role) => {
                window.clearTimeout(timersRef.current[role]);
                delete timersRef.current[role];
              });
            };

            useEffect(() => {
              return () => clearTimers();
            }, []);

            useEffect(() => {
              if (!pickerOpen) return undefined;
              const handleKeyDown = (event) => {
                if (event.key !== 'Escape') return;
                event.preventDefault();
                event.stopPropagation();
                const role = pickerOpen;
                setPickerOpen(null);
                setTrialFont(null);
                window.requestAnimationFrame(() => {
                  const button = pickerButtonRefs.current[role];
                  if (button) button.focus({ preventScroll: true });
                });
              };
              document.addEventListener('keydown', handleKeyDown, true);
              return () => document.removeEventListener('keydown', handleKeyDown, true);
            }, [pickerOpen]);

            useEffect(() => {
              if (!pickerOpen) return undefined;
              const handlePointerDown = (event) => {
                const target = event.target;
                if (!(target instanceof Element)) return;
                if (target.closest('[data-dfs-picker="' + pickerOpen + '"]')) return;
                if (target.closest('[data-dfs-picker-trigger="' + pickerOpen + '"]')) return;
                setPickerOpen(null);
                setTrialFont(null);
              };
              document.addEventListener('pointerdown', handlePointerDown, true);
              return () => document.removeEventListener('pointerdown', handlePointerDown, true);
            }, [pickerOpen]);

            useEffect(() => {
              if (!pickerOpen) return undefined;
              const list = pickerListRefs.current[pickerOpen];
              if (!list) return undefined;
              const selected =
                list.querySelector('[role="option"][aria-selected="true"]') ||
                list.querySelector('[role="option"]');
              if (!selected) return undefined;
              selected.focus({ preventScroll: true });
              selected.scrollIntoView({ block: 'nearest', inline: 'nearest' });
              return undefined;
            }, [pickerOpen]);

            const previewCandidate = (role, font) => {
              if (!font || !FONT_BY_KEY.has(font.key)) {
                setTrialFont(null);
                return;
              }
              setTrialFont({ role, key: font.key, label: font.label, stack: font.stack });
            };

            const updateFont = (role, rawValue, options) => {
              const value = typeof rawValue === 'string' ? rawValue.slice(0, 160) : '';
              if (notice) setNotice('');
              const next = Object.assign({}, fonts, { [role]: value });
              writeFonts(next);
              if (!TYPED_ROLE_MAP[role]) return;
              const pending = timersRef.current[role];
              if (pending) {
                window.clearTimeout(pending);
                delete timersRef.current[role];
              }
              if (options && options.debounce) {
                timersRef.current[role] = window.setTimeout(() => {
                  delete timersRef.current[role];
                  setThemeFont(role, value);
                }, 220);
              } else {
                setThemeFont(role, value);
              }
            };

            const handleFontSelect = (role, value) => {
              if (value === '__custom__') {
                setCustomOpen((previous) => Object.assign({}, previous, { [role]: true }));
                if (FONT_BY_KEY.has(fonts[role])) updateFont(role, '');
                return;
              }
              setCustomOpen((previous) => Object.assign({}, previous, { [role]: false }));
              updateFont(role, value);
            };

            const togglePicker = (role) => {
              setTrialFont(null);
              setPickerOpen((current) => (current === role ? null : role));
            };

            const chooseOption = (role, value) => {
              setTrialFont(null);
              handleFontSelect(role, value);
              setPickerOpen(null);
              if (value === '__custom__') {
                window.setTimeout(() => {
                  const input = customInputRefs.current[role];
                  if (!input) return;
                  input.focus({ preventScroll: true });
                  input.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                }, 0);
                return;
              }
              window.requestAnimationFrame(() => {
                const button = pickerButtonRefs.current[role];
                if (button) button.focus({ preventScroll: true });
              });
            };

            const resetRole = (role) => {
              setTrialFont(null);
              setPickerOpen(null);
              setCustomOpen((previous) => Object.assign({}, previous, { [role]: false }));
              updateFont(role, '');
            };

            const resetAll = () => {
              clearTimers();
              setTrialFont(null);
              setPickerOpen(null);
              writeFonts(Object.assign({}, EMPTY_FONTS));
              setCustomOpen(Object.assign({}, EMPTY_CUSTOM_OPEN));
              TYPED_ROLES.forEach((role) => {
                if (!appliedThemeRoles.has(role)) return;
                try {
                  ctx.theme.setFontFamily(TYPED_ROLE_MAP[role], '');
                  appliedThemeRoles.delete(role);
                } catch (error) {
                  console.warn('[dsh-font-studio] clear font failed', error);
                }
              });
              SIZE_ROLES.forEach((role) => {
                if (readSize(sizes, role.id) === role.defaultValue) return;
                try {
                  ctx.theme.setFontSize(role.id, role.defaultValue);
                } catch (error) {
                  console.warn('[dsh-font-studio] reset font size failed', error);
                }
              });
              setNotice('已恢复默认字体与字号');
            };

            const applyRecipe = (recipe) => {
              if (!recipe) return;
              clearTimers();
              setTrialFont(null);
              setPickerOpen(null);
              setCustomOpen(Object.assign({}, EMPTY_CUSTOM_OPEN));
              const nextFonts = {};
              ROLE_IDS.forEach((role) => {
                const key = recipe.fonts && recipe.fonts[role];
                nextFonts[role] = key && FONT_BY_KEY.has(key) ? key : '';
              });
              writeFonts(nextFonts);
              TYPED_ROLES.forEach((role) => setThemeFont(role, nextFonts[role]));
              SIZE_ROLES.forEach((role) => {
                const raw =
                  recipe.sizes && Object.prototype.hasOwnProperty.call(recipe.sizes, role.id)
                    ? recipe.sizes[role.id]
                    : role.defaultValue;
                let next = Math.round(Number(raw));
                if (!Number.isFinite(next)) next = role.defaultValue;
                next = Math.min(role.max, Math.max(role.min, next));
                if (readSize(sizes, role.id) === next) return;
                try {
                  ctx.theme.setFontSize(role.id, next);
                } catch (error) {
                  console.warn('[dsh-font-studio] apply recipe font size failed', error);
                }
              });
              setNotice('已套用「' + recipe.name + '」，可继续逐项微调');
            };

            const changeSize = (roleId, rawValue) => {
              const meta = SIZE_MAP[roleId];
              let next = Math.round(Number(rawValue));
              if (!Number.isFinite(next)) return;
              next = Math.min(meta.max, Math.max(meta.min, next));
              if (next === readSize(sizes, roleId)) return;
              if (notice) setNotice('');
              try {
                ctx.theme.setFontSize(roleId, next);
              } catch (error) {
                console.warn('[dsh-font-studio] setFontSize failed', error);
              }
            };

            const selectValue = (role) => {
              if (customOpen[role]) return '__custom__';
              const value = fonts[role] || '';
              if (!value) return '';
              return FONT_BY_KEY.has(value) ? value : '__custom__';
            };

            const selectLabel = (role) => {
              const value = selectValue(role);
              if (value === '__custom__') {
                const raw = fonts[role] || '';
                return raw && !FONT_BY_KEY.has(raw) ? raw : '自定义字体…';
              }
              if (!value) return '跟随默认';
              const preset = FONT_BY_KEY.get(value);
              return preset ? preset.label : value;
            };

            const selectLabelFont = (role) => {
              const value = selectValue(role);
              if (value === '__custom__') return stacks[role] || undefined;
              if (!value) return undefined;
              const preset = FONT_BY_KEY.get(value);
              return preset ? preset.stack : stacks[role] || undefined;
            };

            const handlePickerKeyDown = (event) => {
              const options = Array.from(event.currentTarget.querySelectorAll('[role="option"]'));
              if (!options.length) return;
              const currentIndex = options.indexOf(document.activeElement);
              let nextIndex = null;
              if (event.key === 'ArrowDown') {
                nextIndex = currentIndex < 0 ? 0 : Math.min(options.length - 1, currentIndex + 1);
              } else if (event.key === 'ArrowUp') {
                nextIndex = currentIndex <= 0 ? 0 : currentIndex - 1;
              } else if (event.key === 'Home') {
                nextIndex = 0;
              } else if (event.key === 'End') {
                nextIndex = options.length - 1;
              } else if (event.key === 'Tab') {
                setTrialFont(null);
                setPickerOpen(null);
                return;
              }
              if (nextIndex === null) return;
              event.preventDefault();
              options[nextIndex].focus();
            };

            const roleRows = ROLE_META.map((role) => {
              const pickerIsOpen = pickerOpen === role.id;
              const currentValue = selectValue(role.id);
              const currentLabel = selectLabel(role.id);
              const currentStack = selectLabelFont(role.id);

              const renderOption = (key, value, label, style, font) =>
                h(
                  'button',
                  {
                    key,
                    type: 'button',
                    role: 'option',
                    className: 'dfs-option',
                    'aria-selected': currentValue === value,
                    title: label,
                    style,
                    onMouseEnter: font ? () => previewCandidate(role.id, font) : () => setTrialFont(null),
                    onFocus: font ? () => previewCandidate(role.id, font) : () => setTrialFont(null),
                    onClick: () => chooseOption(role.id, value)
                  },
                  h('span', { className: 'dfs-option-name' }, label),
                  currentValue === value
                    ? h('span', { className: 'dfs-option-check', 'aria-hidden': true }, '✓')
                    : null
                );

              return h(
                'div',
                { className: 'dfs-role', key: role.id },
                h(
                  'div',
                  { className: 'dfs-role-head' },
                  h(
                    'span',
                    {
                      className: 'dfs-glyph',
                      'aria-hidden': true,
                      style: { fontSize: role.glyphSize + 'px', fontFamily: role.glyphFamily }
                    },
                    role.glyph
                  ),
                  h(
                    'div',
                    { className: 'dfs-role-name' },
                    h('div', { className: 'dfs-role-title' }, role.name),
                    h('div', { className: 'dfs-role-desc' }, role.desc)
                  ),
                  h(
                    'div',
                    { className: 'dfs-role-controls' },
                    h(
                      'span',
                      { className: 'dfs-select-shell' },
                      h(
                        'button',
                        {
                          ref: (node) => {
                            pickerButtonRefs.current[role.id] = node;
                          },
                          type: 'button',
                          className: 'dfs-select' + (pickerIsOpen ? ' is-open' : ''),
                          'data-dfs-picker-trigger': role.id,
                          'aria-haspopup': 'listbox',
                          'aria-expanded': pickerIsOpen,
                          'aria-controls': 'dfs-picker-' + role.id,
                          'aria-label': role.name + '字体：' + currentLabel,
                          title: currentLabel,
                          onClick: () => togglePicker(role.id)
                        },
                        h(
                          'span',
                          {
                            className: 'dfs-select-label',
                            style: currentStack ? { fontFamily: currentStack } : undefined
                          },
                          currentLabel
                        )
                      ),
                      h(
                        'span',
                        {
                          className: 'dfs-select-chevron' + (pickerIsOpen ? ' is-open' : ''),
                          'aria-hidden': true
                        },
                        '▾'
                      )
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'dfs-reset',
                        title: '恢复默认',
                        'aria-label': '重置' + role.name,
                        disabled: !fonts[role.id],
                        onClick: () => resetRole(role.id)
                      },
                      '↺'
                    )
                  )
                ),
                pickerIsOpen
                  ? h(
                      'div',
                      {
                        key: 'picker',
                        ref: (node) => {
                          pickerListRefs.current[role.id] = node;
                        },
                        id: 'dfs-picker-' + role.id,
                        className: 'dfs-picker',
                        role: 'listbox',
                        'aria-label': role.name + '字体列表',
                        'data-dfs-picker': role.id,
                        onKeyDown: handlePickerKeyDown,
                        onMouseLeave: () => setTrialFont(null)
                      },
                      h(
                        'div',
                        { className: 'dfs-picker-group', role: 'group', 'aria-label': '通用' },
                        h(
                          'div',
                          { className: 'dfs-picker-group-label', 'aria-hidden': true },
                          '通用'
                        ),
                        renderOption('__default__', '', '跟随默认'),
                        renderOption('__custom__', '__custom__', '自定义字体…')
                      ),
                      FONT_GROUPS.map((group) =>
                        h(
                          'div',
                          {
                            key: group.label,
                            className: 'dfs-picker-group',
                            role: 'group',
                            'aria-label': group.label
                          },
                          h(
                            'div',
                            { className: 'dfs-picker-group-label', 'aria-hidden': true },
                            group.label
                          ),
                          group.items.map((font) =>
                            renderOption(font.key, font.key, font.label, {
                              fontFamily: font.stack
                            }, font)
                          )
                        )
                      )
                    )
                  : null,
                customOpen[role.id]
                  ? h(
                      'div',
                      { className: 'dfs-custom' },
                      h('input', {
                        ref: (node) => {
                          customInputRefs.current[role.id] = node;
                        },
                        className: 'dfs-input',
                        type: 'text',
                        value: fonts[role.id] || '',
                        placeholder: '输入已安装的字体名或字体栈，多个用逗号隔开',
                        'aria-label': role.name + '自定义字体名称',
                        maxLength: 160,
                        spellCheck: false,
                        autoComplete: 'off',
                        onChange: (event) =>
                          updateFont(role.id, event.target.value, { debounce: true })
                      })
                    )
                  : null,
                h(
                  'div',
                  {
                    className:
                      'dfs-sample' + (pickerIsOpen && trialFont ? ' is-trial' : ''),
                    style: Object.assign(
                      {},
                      sampleStyle(role.id, stacks, sizes),
                      pickerIsOpen && trialFont ? { fontFamily: trialFont.stack } : null
                    ),
                    'aria-hidden': true
                  },
                  role.sample
                )
              );
            });

            const recipeCards = FONT_RECIPES.map((recipe) => {
              const headingFont = FONT_BY_KEY.get(recipe.fonts.heading);
              const proseFont = FONT_BY_KEY.get(recipe.fonts.prose);
              return h(
                'button',
                {
                  key: 'recipe-' + recipe.id,
                  type: 'button',
                  className: 'dfs-recipe',
                  title: '套用「' + recipe.name + '」配方',
                  'aria-label': '套用字风配方：' + recipe.name + '。' + recipe.desc,
                  onClick: () => applyRecipe(recipe)
                },
                h('span', { className: 'dfs-recipe-name' }, recipe.name),
                h(
                  'span',
                  { className: 'dfs-recipe-glyphs', 'aria-hidden': true },
                  h(
                    'span',
                    { style: { fontFamily: headingFont ? headingFont.stack : undefined } },
                    '字'
                  ),
                  h(
                    'span',
                    { style: { fontFamily: proseFont ? proseFont.stack : undefined } },
                    '春风有信'
                  )
                ),
                h('span', { className: 'dfs-recipe-desc' }, recipe.desc)
              );
            });

            const sizeRows = SIZE_ROLES.map((role) => {
              const value = readSize(sizes, role.id);
              return h(
                'div',
                { className: 'dfs-size', key: role.id },
                h(
                  'div',
                  { className: 'dfs-size-name' },
                  h('span', { className: 'dfs-size-label' }, role.label),
                  h('span', { className: 'dfs-size-hint' }, role.hint)
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'dfs-step',
                    'aria-label': '减小' + role.label + '字号',
                    disabled: value <= role.min,
                    onClick: () => changeSize(role.id, value - 1)
                  },
                  '−'
                ),
                h('input', {
                  className: 'dfs-range',
                  type: 'range',
                  min: role.min,
                  max: role.max,
                  step: 1,
                  value: value,
                  'aria-label': role.label + '字号',
                  onChange: (event) => changeSize(role.id, Number(event.target.value))
                }),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'dfs-step',
                    'aria-label': '增大' + role.label + '字号',
                    disabled: value >= role.max,
                    onClick: () => changeSize(role.id, value + 1)
                  },
                  '+'
                ),
                h(
                  'output',
                  { className: 'dfs-size-value', 'aria-live': 'off' },
                  value,
                  h('span', null, 'px')
                )
              );
            });

            const textSize = readSize(sizes, 'text');
            const terminalSize = readSize(sizes, 'terminal');
            const previewStack = (role, fallback) =>
              pickerOpen === role && trialFont ? trialFont.stack : fallback;
            const trialBadge =
              pickerOpen && trialFont
                ? h('span', { className: 'dfs-specimen-trial' }, '试字 · ' + trialFont.label)
                : null;
            const specimen = h(
              'div',
              {
                className: 'dfs-specimen',
                'aria-label': '实时预览',
                'data-trial': trialFont ? trialFont.key : undefined
              },
              h(
                'div',
                { className: 'dfs-specimen-kicker' },
                '实时预览',
                h('span', { className: 'dfs-specimen-kicker-en' }, 'LIVE PREVIEW'),
                trialBadge
              ),
              h(
                'div',
                {
                  className: 'dfs-specimen-title',
                  style: {
                    fontFamily: previewStack(
                      'heading',
                      stacks.heading || stacks.prose || DEFAULT_UI_FONT
                    )
                  }
                },
                '字，是思想的样子。'
              ),
              h(
                'p',
                {
                  className: 'dfs-specimen-line',
                  style: {
                    fontFamily: previewStack('prose', stacks.prose || DEFAULT_UI_FONT),
                    fontSize: Math.max(13, Math.min(18, textSize)) + 'px'
                  }
                },
                '风从海上来，带着潮汐的气息。让每一次阅读，都落在喜欢的笔画里。'
              ),
              h(
                'div',
                {
                  className: 'dfs-specimen-code',
                  style: { fontFamily: previewStack('code', stacks.code || DEFAULT_CODE_FONT) }
                },
                'const type = "按你的心意";'
              ),
              h(
                'div',
                { className: 'dfs-specimen-meta' },
                h(
                  'span',
                  { className: 'dfs-specimen-chip' },
                  h('span', { className: 'dfs-specimen-chip-label' }, '界面'),
                  h(
                    'span',
                    {
                      style: {
                        fontFamily: previewStack('ui', stacks.ui || DEFAULT_UI_FONT),
                        fontSize: '13px',
                        lineHeight: 1.6
                      }
                    },
                    '新建对话 · 设置 · 模型切换'
                  )
                ),
                h(
                  'span',
                  { className: 'dfs-specimen-chip' },
                  h('span', { className: 'dfs-specimen-chip-label' }, '终端'),
                  h(
                    'span',
                    {
                      style: {
                        fontFamily: previewStack(
                          'terminal',
                          stacks.terminal || DEFAULT_TERMINAL_FONT
                        ),
                        fontSize: Math.max(11, Math.min(16, terminalSize)) + 'px',
                        lineHeight: 1.6
                      }
                    },
                    '$ dsh --version'
                  )
                )
              )
            );

            const panelStyle = {};
            if (colorScheme) panelStyle.colorScheme = colorScheme;

            return h(
              'div',
              { className: 'dfs-page', style: panelStyle },
              h(
                'section',
                {
                  key: 'dfs-page-panel',
                  id: 'dsh-font-studio-panel',
                  className: 'dfs-panel',
                  'aria-labelledby': 'dsh-font-studio-title'
                },
                h(
                  'div',
                  { className: 'dfs-head' },
                  h(
                    'div',
                    { className: 'dfs-head-main' },
                    h('div', { className: 'dfs-eyebrow' }, 'FONT STUDIO'),
                    h(
                      'h2',
                      {
                        id: 'dsh-font-studio-title',
                        className: 'dfs-title',
                        style: {
                          fontFamily: previewStack(
                            'heading',
                            stacks.heading || stacks.prose || DEFAULT_UI_FONT
                          )
                        }
                      },
                      '字体工坊'
                    ),
                    h(
                      'p',
                      { className: 'dfs-sub' },
                      '选字体、试字、套用字风配方——把喜欢的字，摆进每一次对话。'
                    )
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'dfs-close',
                      'aria-label': '返回对话',
                      title: '返回对话',
                      onClick: leavePage
                    },
                    h(
                      'svg',
                      {
                        width: 16,
                        height: 16,
                        viewBox: '0 0 24 24',
                        fill: 'none',
                        stroke: 'currentColor',
                        strokeWidth: 1.8,
                        strokeLinecap: 'round',
                        'aria-hidden': true
                      },
                      h('path', { d: 'M6 6l12 12M18 6L6 18' })
                    )
                  )
                ),
                h(
                  'div',
                  { className: 'dfs-body' },
                  specimen,
                  h(
                    'div',
                    { className: 'dfs-section-label' },
                    h('span', null, '字风配方'),
                    h(
                      'span',
                      { className: 'dfs-section-hint' },
                      '一键换整套字风，之后仍可逐项微调'
                    )
                  ),
                  h('div', { className: 'dfs-recipes' }, recipeCards),
                  h('div', { className: 'dfs-section-label' }, h('span', null, '字体')),
                  h('div', { className: 'dfs-roles' }, roleRows),
                  h('div', { className: 'dfs-section-label' }, h('span', null, '字号')),
                  h('div', { className: 'dfs-sizes' }, sizeRows)
                ),
                h(
                  'div',
                  { className: 'dfs-foot' },
                  h(
                    'div',
                    { className: 'dfs-foot-note' },
                    h('span', { className: 'dfs-saved-dot', 'aria-hidden': true }),
                    h('span', { 'aria-live': 'polite' }, notice || '即时生效 · 自动保存')
                  ),
                  h(
                    'div',
                    { className: 'dfs-foot-actions' },
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'dfs-btn dfs-btn-ghost',
                        title: '清空字体覆盖，并还原字号',
                        onClick: resetAll
                      },
                      '恢复默认'
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'dfs-btn dfs-btn-primary',
                        title: '完成并返回对话',
                        onClick: leavePage
                      },
                      '完成'
                    )
                  )
                )
              )
            );
          }

          ctx.slots.inject('shell.overlay', () =>
            ctx.slots.register(
              {
                name: 'shell.overlay',
                id: 'dsh-font-studio-styles',
                order: 90
              },
              FontStyleLayer
            )
          );

          ctx.slots.inject('sidebar.panellist', () =>
            ctx.slots.register(
              {
                name: 'sidebar.panellist',
                id: 'dsh-font-studio',
                order: 30,
                label: '字体工坊'
              },
              FontStudioIcon
            )
          );

          ctx.slots.inject('main', () =>
            ctx.slots.register(
              {
                name: 'main',
                key: 'dsh-font-studio'
              },
              FontStudioPage
            )
          );
        }
      };
    }
  });
})();
