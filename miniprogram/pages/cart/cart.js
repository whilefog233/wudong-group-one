const { request } = require('../../utils/request');
const app = getApp();

Page({
  data: {
    items: [],
    groups: [],
    loading: true,
    allSelected: false,
    totalPrice: 0,
    selectedCount: 0,
  },

  onShow() {
    if (!app.globalData.token) {
      wx.showModal({
        title: '请先登录',
        content: '购物车需要登录后才能使用',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) wx.navigateTo({ url: '/pages/login/login' });
        },
      });
      this.setData({ loading: false });
      return;
    }
    this.fetchCart();
  },

  fetchCart() {
    const userId = app.globalData.userId;
    this.setData({ loading: true });
    request(`/api/cart/list?userId=${userId}`)
      .then(data => {
        const items = data.list || [];
        const groups = data.groups || [];
        this.setData({ items, groups, loading: false });
        this.calcTotal();
      })
      .catch(() => {
        this.setData({ loading: false });
      });
  },

  calcTotal() {
    const items = this.data.items;
    const selected = items.filter(i => i.selected === 1 && !i.invalid);
    const total = selected.reduce((s, i) => s + i.sku_price * i.quantity, 0);
    const allSel = items.filter(i => !i.invalid).length > 0 &&
      items.filter(i => !i.invalid).every(i => i.selected === 1);
    this.setData({
      totalPrice: total.toFixed(2),
      selectedCount: selected.length,
      allSelected: allSel,
    });
  },

  onToggleSelect(e) {
    const id = e.currentTarget.dataset.id;
    request(`/api/cart/select/${id}`, 'PUT')
      .then(() => this.fetchCart());
  },

  onSelectAll() {
    const userId = app.globalData.userId;
    const selected = this.data.allSelected ? 0 : 1;
    request('/api/cart/select-all', 'PUT', { userId, selected })
      .then(() => this.fetchCart());
  },

  onQuantityChange(e) {
    const { id, delta } = e.currentTarget.dataset;
    const item = this.data.items.find(i => i.id === id);
    if (!item) return;
    const newQty = item.quantity + delta;
    if (newQty <= 0) return;
    request(`/api/cart/update/${id}`, 'PUT', { quantity: newQty })
      .then(() => this.fetchCart())
      .catch(err => {
        wx.showToast({ title: err?.data?.message || '操作失败', icon: 'none' });
      });
  },

  onRemove(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要移除此商品吗？',
      success: (res) => {
        if (res.confirm) {
          request(`/api/cart/remove/${id}`, 'DELETE')
            .then(() => this.fetchCart());
        }
      },
    });
  },

  onRemoveSelected() {
    if (this.data.selectedCount === 0) {
      wx.showToast({ title: '请先选择商品', icon: 'none' });
      return;
    }
    wx.showModal({
      title: '批量删除',
      content: `确定要删除选中的 ${this.data.selectedCount} 件商品吗？`,
      success: (res) => {
        if (res.confirm) {
          const userId = app.globalData.userId;
          request(`/api/cart/remove-selected?userId=${userId}`, 'DELETE')
            .then(() => {
              wx.showToast({ title: '已删除', icon: 'success' });
              this.fetchCart();
            });
        }
      },
    });
  },

  onCheckout() {
    if (!app.globalData.token) {
      wx.showModal({
        title: '请先登录',
        content: '登录后即可结算',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) wx.navigateTo({ url: '/pages/login/login' });
        },
      });
      return;
    }
    if (this.data.selectedCount === 0) {
      wx.showToast({ title: '请选择商品', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: '/pages/checkout/checkout' });
  },
});
