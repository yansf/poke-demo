// components/welcome-modal/index.js
Component({
  properties: {
    visible: {
      type: Boolean,
      value: false,
    },
  },

  methods: {
    handleConfirm() {
      this.triggerEvent('confirm');
    },

    preventTouchMove() {
      // Prevent scrolling the background page while the modal is open.
    },
  },
});
