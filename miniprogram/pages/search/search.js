const { request } = require('../../utils/request');

Page({
  data: {
    keyword: '',
    history: [],
    hotSearches: ['银饰', '蜡染', '刺绣', '苗绣', '银花冠', '香囊', '手提包'],
    products: [],
    searched: false,
    loading: false,
  },

  onLoad() {
    const history = wx.getStorageSync('search_history') || [];
    this.setData({ history });
  },

  onInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  onSearchConfirm() {
    const kw = this.data.keyword.trim();
    if (!kw) return;
    this.doSearch(kw);
  },

  onTapKeyword(e) {
    const kw = e.currentTarget.dataset.keyword;
    this.setData({ keyword: kw }, () => this.doSearch(kw));
  },

  doSearch(kw) {
    this.setData({ loading: true, searched: true });

    // 保存搜索历史
    let history = this.data.history;
    history = history.filter(h => h !== kw);
    history.unshift(kw);
    if (history.length > 10) history = history.slice(0, 10);
    wx.setStorageSync('search_history', history);
    this.setData({ history });

    request(`/api/product/list?page=1&pageSize=50&keyword=${encodeURIComponent(kw)}`)
      .then(data => {
        this.setData({ products: data.list || [], loading: false });
      })
      .catch(() => {
        this.setData({ loading: false });
      });
  },

  onClearHistory() {
    wx.removeStorageSync('search_history');
    this.setData({ history: [] });
  },
});
