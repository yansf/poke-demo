// pages/index/index.js
const {
  searchPokemonSpecies,
  DEFAULT_PAGE_SIZE,
  FALLBACK_ARTWORK,
} = require('../../utils/api');

const app = getApp();

Page({
  data: {
    showWelcome: false,
    inputValue: '',
    canSearch: false,
    activeKeyword: '',
    hasSearched: false,
    loading: false,
    errorMsg: '',
    results: [],
    page: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    totalCount: 0,
    totalPages: 1,
    suggestions: [
      { keyword: 'char', label: 'char', dotColor: '#ef4444', bg: '#fef2f2', border: '#fecaca', text: '#b91c1c' },
      { keyword: 'pika', label: 'pika', dotColor: '#eab308', bg: '#fefce8', border: '#fde047', text: '#a16207' },
      { keyword: 'eevee', label: 'eevee', dotColor: '#b45309', bg: '#fffbeb', border: '#fcd34d', text: '#92400e' },
      { keyword: 'mew', label: 'mew', dotColor: '#ec4899', bg: '#fdf2f8', border: '#fbcfe8', text: '#be185d' },
      { keyword: 'saur', label: 'saur', dotColor: '#10b981', bg: '#ecfdf5', border: '#a7f3d0', text: '#047857' },
    ],
  },

  onLoad() {
    this._requestSeq = 0;

    if (app.globalData.isFirstLaunch) {
      this.setData({ showWelcome: true });
    }
  },

  handleWelcomeConfirm() {
    app.markWelcomeSeen();
    this.setData({ showWelcome: false });
  },

  handleInputChange(e) {
    const value = e.detail.value || '';
    this.setData({
      inputValue: value,
      canSearch: value.trim().length > 0,
    });
  },

  handleClearInput() {
    this.setData({
      inputValue: '',
      canSearch: false,
    });
  },

  handleSuggestionTap(e) {
    const keyword = e.currentTarget.dataset.keyword || '';
    if (!keyword) return;

    this.setData({
      inputValue: keyword,
      canSearch: true,
    });
    this.performSearch(keyword, 1);
  },

  handleSearchTap() {
    const keyword = this.data.inputValue.trim();
    if (!keyword || this.data.loading) {
      return;
    }
    this.performSearch(keyword, 1);
  },

  handlePrevPage() {
    if (this.data.loading || this.data.page <= 1) {
      return;
    }
    this.performSearch(this.data.activeKeyword, this.data.page - 1);
  },

  handleNextPage() {
    if (this.data.loading || this.data.page >= this.data.totalPages) {
      return;
    }
    this.performSearch(this.data.activeKeyword, this.data.page + 1);
  },

  handleRetry() {
    if (!this.data.activeKeyword) {
      return;
    }
    this.performSearch(this.data.activeKeyword, this.data.page);
  },

  handleArtworkError(e) {
    const index = e.currentTarget.dataset.index;
    if (index === undefined || !this.data.results[index]) {
      return;
    }
    const key = `results[${index}].artworkUrl`;
    if (this.data.results[index].artworkUrl !== FALLBACK_ARTWORK) {
      this.setData({ [key]: FALLBACK_ARTWORK });
    }
  },

  performSearch(keyword, targetPage) {
    const reqId = ++this._requestSeq;
    const trimmedKeyword = (keyword || '').trim();

    this.setData({
      activeKeyword: trimmedKeyword,
      hasSearched: true,
      loading: true,
      errorMsg: '',
      page: targetPage,
    });

    searchPokemonSpecies({
      keyword: trimmedKeyword,
      page: targetPage,
      pageSize: this.data.pageSize,
    })
      .then((res) => {
        if (reqId !== this._requestSeq) {
          return;
        }
        this.setData({
          loading: false,
          results: res.list,
          totalCount: res.totalCount,
          page: res.page,
          totalPages: res.totalPages,
        });
      })
      .catch((err) => {
        if (reqId !== this._requestSeq) {
          return;
        }
        this.setData({
          loading: false,
          results: [],
          totalCount: 0,
          totalPages: 1,
          errorMsg: err.message || 'Failed to load Pokémon species.',
        });
      });
  },

  handlePokemonTap(e) {
    const { speciesIndex, pokemonIndex } = e.currentTarget.dataset;
    const species = this.data.results[speciesIndex];
    if (!species) {
      return;
    }
    const pokemon = species.pokemons[pokemonIndex];
    if (!pokemon) {
      return;
    }

    // Store selected Pokémon in globalData so detail page renders instantaneously
    // without extra requests. Returning via wx.navigateBack retains this page state.
    app.globalData.selectedPokemon = {
      id: pokemon.id,
      name: pokemon.name,
      abilities: pokemon.abilities,
      artworkUrl: pokemon.artworkUrl || species.artworkUrl || FALLBACK_ARTWORK,
      speciesName: species.name,
      captureRate: species.captureRate,
      captureRatePercent: species.captureRatePercent,
      colorName: species.colorName,
      colorTheme: species.colorTheme,
    };

    wx.navigateTo({
      url: `/pages/detail/detail?id=${pokemon.id}&name=${encodeURIComponent(pokemon.name)}`,
    });
  },
});
