// pages/detail/detail.js
const { getSpeciesColorTheme } = require('../../utils/color');
const {
  getArtworkUrl,
  getCaptureRatePercent,
  FALLBACK_ARTWORK,
} = require('../../utils/api');

const app = getApp();

Page({
  data: {
    pokemon: null,
    artworkUrl: FALLBACK_ARTWORK,
    colorTheme: getSpeciesColorTheme('white'),
  },

  onLoad(options) {
    const selected = app.globalData.selectedPokemon;

    if (selected && (!options.id || String(selected.id) === String(options.id))) {
      const theme = selected.colorTheme || getSpeciesColorTheme(selected.colorName);
      const captureRatePercent =
        typeof selected.captureRatePercent === 'number'
          ? selected.captureRatePercent
          : getCaptureRatePercent(selected.captureRate);

      this.setData({
        pokemon: Object.assign({}, selected, { captureRatePercent }),
        artworkUrl: selected.artworkUrl || getArtworkUrl(selected.id),
        colorTheme: theme,
      });
      return;
    }

    if (options && options.name) {
      const decodedName = decodeURIComponent(options.name);
      this.setData({
        pokemon: {
          id: options.id || '',
          name: decodedName,
          abilities: [],
          speciesName: '',
          captureRate: null,
          captureRatePercent: 0,
          colorName: 'white',
        },
        artworkUrl: getArtworkUrl(options.id),
        colorTheme: getSpeciesColorTheme('white'),
      });
    }
  },

  handleArtworkError() {
    if (this.data.artworkUrl !== FALLBACK_ARTWORK) {
      this.setData({ artworkUrl: FALLBACK_ARTWORK });
    }
  },

  handleReturn() {
    const pages = getCurrentPages();
    if (pages.length > 1) {
      // navigateBack keeps the Home page instance in memory, retaining search results & pagination.
      wx.navigateBack({ delta: 1 });
    } else {
      wx.reLaunch({ url: '/pages/index/index' });
    }
  },
});
