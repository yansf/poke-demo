// app.js
const STORAGE_KEY_LAUNCHED = 'mp_quiz_has_launched';

App({
  globalData: {
    isFirstLaunch: false,
    selectedPokemon: null,
  },

  onLaunch() {
    const hasLaunched = wx.getStorageSync(STORAGE_KEY_LAUNCHED);
    this.globalData.isFirstLaunch = !hasLaunched;
  },

  markWelcomeSeen() {
    wx.setStorageSync(STORAGE_KEY_LAUNCHED, true);
    this.globalData.isFirstLaunch = false;
  },
});
