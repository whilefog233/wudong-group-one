const { request } = require('../../utils/request');
const app = getApp();

const categoryNames = { 1: '银饰', 2: '蜡染', 3: '刺绣' };

Page({
  data: {
    product: null,
    categoriesMap: categoryNames,
    selectedSku: null,
    favorited: false,
    favLoading: false,
    cartLoading: false,
    loading: true,
    evaluations: [],
    avgRating: 0,
    evalTotal: 0,
  },

  onLoad(options) {
    const id = options.id;
    if (id) {
      this.fetchDetail(id);
    }
  },

  fetchDetail(id) {
    const userId = app.globalData.userId;
    this.setData({ loading: true });

    request(`/api/product/detail/${id}?userId=${userId}`)
      .then(data => {
        this.setData({
          product: data,
          favorited: data.is_favorited,
          selectedSku: (data.skus || []).find(s => s.stock > 0) || data.skus[0] || null,
          loading: false
        });
        wx.setNavigationBarTitle({ title: data.name || '商品详情' });
        this.fetchEvaluations(id);
      })
      .catch(() => {
        this.setData({ loading: false });
      });
  },

  onSelectSku(e) {
    const id = e.currentTarget.dataset.id;
    const sku = this.data.product.skus.find(s => s.id === id);
    if (sku && sku.stock > 0) {
      this.setData({ selectedSku: sku });
    }
  },

  fetchEvaluations(productId) {
    Promise.all([
      request(`/api/evaluation/list?productId=${productId}&page=1&pageSize=10`),
      request(`/api/evaluation/summary?productId=${productId}`),
    ])
      .then(([listData, summaryData]) => {
        // Pre-compute star display strings (WXML can't call .repeat())
        const evaluations = (listData.list || []).map(e => ({
          ...e,
          starDisplay: '⭐'.repeat(e.rating) + (e.rating < 5 ? '☆'.repeat(5 - e.rating) : ''),
          created_at: e.created_at ? e.created_at.slice(0, 10) : '',
        }));
        this.setData({
          evaluations,
          avgRating: summaryData.avgRating || 0,
          evalTotal: summaryData.total || 0,
        });
      })
      .catch(() => {});
  },

  checkLogin() {
    if (!app.globalData.token) {
      wx.showModal({
        title: '请先登录',
        content: '登录后即可加购',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) wx.navigateTo({ url: '/pages/login/login' });
        },
      });
      return false;
    }
    return true;
  },

  onAddToCart() {
    if (!this.checkLogin()) return;
    const sku = this.data.selectedSku;
    if (!sku || sku.stock === 0) {
      wx.showToast({ title: '请选择有效规格', icon: 'none' });
      return;
    }
    this.setData({ cartLoading: true });
    const userId = app.globalData.userId;
    request('/api/cart/add', 'POST', {
      userId, productId: this.data.product.id, skuId: sku.id, quantity: 1,
    })
      .then(() => {
        wx.showToast({ title: '已加入购物车', icon: 'success' });
      })
      .catch(err => {
        wx.showToast({ title: err?.data?.message || '操作失败', icon: 'none' });
      })
      .finally(() => {
        this.setData({ cartLoading: false });
      });
  },

  onBuyNow() {
    if (!this.checkLogin()) return;
    const sku = this.data.selectedSku;
    if (!sku || sku.stock === 0) {
      wx.showToast({ title: '请选择有效规格', icon: 'none' });
      return;
    }
    this.setData({ cartLoading: true });
    const userId = app.globalData.userId;
    request('/api/cart/add', 'POST', {
      userId, productId: this.data.product.id, skuId: sku.id, quantity: 1,
    })
      .then(() => {
        wx.navigateTo({ url: '/pages/checkout/checkout' });
      })
      .catch(err => {
        wx.showToast({ title: err?.data?.message || '操作失败', icon: 'none' });
      })
      .finally(() => {
        this.setData({ cartLoading: false });
      });
  },

  onToggleFavorite() {
    if (this.data.favLoading) return;
    this.setData({ favLoading: true });

    const userId = app.globalData.userId;
    const productId = this.data.product.id;

    if (this.data.favorited) {
      request(`/api/favorite/remove/${productId}?userId=${userId}`, 'DELETE')
        .then(() => {
          this.setData({ favorited: false, favLoading: false });
          wx.showToast({ title: '已取消收藏', icon: 'success' });
        })
        .catch(() => {
          this.setData({ favLoading: false });
        });
    } else {
      request('/api/favorite/add', 'POST', { userId, productId })
        .then(() => {
          this.setData({ favorited: true, favLoading: false });
          wx.showToast({ title: '收藏成功', icon: 'success' });
        })
        .catch(() => {
          this.setData({ favLoading: false });
        });
    }
  }
});
