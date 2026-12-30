// utils/color.js
// Maps PokéAPI pokemoncolor.name values to rich modern gradient palettes
// and accessible foreground/accent tokens while keeping the exact color name
// in `backgroundColor` to satisfy the specification literally.

const LIGHT_COLORS = new Set(['white', 'yellow', 'pink']);

const COLOR_MAP = {
  black: {
    gradient: 'linear-gradient(135deg, #1e293b 0%, #334155 58%, #0f172a 100%)',
    shadow: 'rgba(15, 23, 42, 0.28)',
    accent: '#475569',
    accentSoft: '#e2e8f0',
    accentText: '#1e293b',
  },
  blue: {
    gradient: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 52%, #06b6d4 100%)',
    shadow: 'rgba(37, 99, 235, 0.28)',
    accent: '#2563eb',
    accentSoft: '#dbeafe',
    accentText: '#1d4ed8',
  },
  brown: {
    gradient: 'linear-gradient(135deg, #92400e 0%, #b45309 55%, #d97706 100%)',
    shadow: 'rgba(146, 64, 14, 0.26)',
    accent: '#b45309',
    accentSoft: '#fef3c7',
    accentText: '#92400e',
  },
  gray: {
    gradient: 'linear-gradient(135deg, #475569 0%, #64748b 55%, #94a3b8 100%)',
    shadow: 'rgba(71, 85, 105, 0.25)',
    accent: '#475569',
    accentSoft: '#e2e8f0',
    accentText: '#334155',
  },
  green: {
    gradient: 'linear-gradient(135deg, #059669 0%, #10b981 52%, #34d399 100%)',
    shadow: 'rgba(5, 150, 105, 0.26)',
    accent: '#059669',
    accentSoft: '#d1fae5',
    accentText: '#047857',
  },
  pink: {
    gradient: 'linear-gradient(135deg, #fce7f3 0%, #fbcfe8 52%, #f9a8d4 100%)',
    shadow: 'rgba(236, 72, 153, 0.22)',
    accent: '#db2777',
    accentSoft: '#fce7f3',
    accentText: '#be185d',
  },
  purple: {
    gradient: 'linear-gradient(135deg, #5b21b6 0%, #7c3aed 55%, #a855f7 100%)',
    shadow: 'rgba(124, 58, 237, 0.28)',
    accent: '#7c3aed',
    accentSoft: '#ede9fe',
    accentText: '#6d28d9',
  },
  red: {
    gradient: 'linear-gradient(135deg, #dc2626 0%, #ef4444 52%, #f97316 100%)',
    shadow: 'rgba(220, 38, 38, 0.26)',
    accent: '#dc2626',
    accentSoft: '#fee2e2',
    accentText: '#b91c1c',
  },
  white: {
    gradient: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 55%, #e2e8f0 100%)',
    shadow: 'rgba(100, 116, 139, 0.16)',
    accent: '#4f46e5',
    accentSoft: '#e0e7ff',
    accentText: '#4338ca',
  },
  yellow: {
    gradient: 'linear-gradient(135deg, #fde047 0%, #facc15 55%, #fbbf24 100%)',
    shadow: 'rgba(234, 179, 8, 0.28)',
    accent: '#ca8a04',
    accentSoft: '#fef9c3',
    accentText: '#a16207',
  },
};

/**
 * Returns theme styling for a given Pokémon species color name.
 * Preserves the exact CSS color name in `backgroundColor` while layering
 * a modern curated gradient (`gradient`) and accessible contrast tokens.
 *
 * @param {string} colorName - Value from pokemoncolor.name
 * @returns {Object} Style tokens for card and detail rendering
 */
function getSpeciesColorTheme(colorName) {
  const normalized = (colorName || 'white').trim().toLowerCase();
  const hasMatch = Object.prototype.hasOwnProperty.call(COLOR_MAP, normalized);
  const palette = hasMatch ? COLOR_MAP[normalized] : COLOR_MAP.white;
  const isLight = LIGHT_COLORS.has(normalized) || !hasMatch;

  return {
    colorName: normalized,
    backgroundColor: hasMatch ? normalized : 'white',
    gradient: palette.gradient,
    shadowColor: palette.shadow,
    accent: palette.accent,
    accentSoft: palette.accentSoft,
    accentText: palette.accentText,
    isLight,
    textColor: isLight ? '#0f172a' : '#ffffff',
    subTextColor: isLight ? 'rgba(15, 23, 42, 0.72)' : 'rgba(255, 255, 255, 0.86)',
    borderColor: isLight ? 'rgba(15, 23, 42, 0.1)' : 'rgba(255, 255, 255, 0.24)',
    chipBg: isLight ? 'rgba(15, 23, 42, 0.07)' : 'rgba(255, 255, 255, 0.22)',
    chipText: isLight ? '#0f172a' : '#ffffff',
    chipBorder: isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.36)',
    trackBg: isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.26)',
    fillBg: isLight ? palette.accent : '#ffffff',
    orbBg: isLight ? 'rgba(255, 255, 255, 0.78)' : 'rgba(255, 255, 255, 0.18)',
  };
}

module.exports = {
  getSpeciesColorTheme,
  LIGHT_COLORS,
};
