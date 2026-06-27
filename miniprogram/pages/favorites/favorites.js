const { request } = require('../../utils/request');
const app = getApp();

Page({
  data: {
    list: [],
    loading: true
  },

  onShow() {
    this.fetchFavorites();
  },

  fetchFavorites() {
    const userId = app.globalData.userId;
    this.setData({ loading: true });

    request(`/api/favorite/list?userId=${userId}&page=1&pageSize=50`)
      .then(data => {
        this.setData({
          list: data.list || [],
          loading: false
        });
      })
      .catch(() => {
        this.setData({ loading: false });
      });
  }
});
