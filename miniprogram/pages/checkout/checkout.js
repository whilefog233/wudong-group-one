const { request } = require('../../utils/request');
const app = getApp();

Page({
  data: {
    items: [],
    loading: true,
    submitting: false,
    address: {
      name: '',
      phone: '',
      province: '贵州省',
      city: '黔东南苗族侗族自治州',
      district: '雷山县',
      detail: '',
    },
    totalPrice: 0,
    totalCount: 0,
  },

  onShow() {
    this.fetchSelectedItems();
  },

  fetchSelectedItems() {
    const userId = app.globalData.userId;
    this.setData({ loading: true });
    request(`/api/cart/list?userId=${userId}`)
      .then(data => {
        const selected = (data.list || []).filter(i => i.selected === 1 && !i.invalid);
        if (selected.length === 0) {
          wx.showToast({ title: '没有选中商品', icon: 'none' });
          wx.switchTab({ url: '/pages/cart/cart' });
          return;
        }
        const total = selected.reduce((s, i) => s + i.sku_price * i.quantity, 0);
        const count = selected.reduce((s, i) => s + i.quantity, 0);
        this.setData({
          items: selected,
          totalPrice: total.toFixed(2),
          totalCount: count,
          loading: false,
        });
      })
      .catch(() => {
        this.setData({ loading: false });
      });
  },

  onAddressField(e) {
    const { field } = e.currentTarget.dataset;
    const val = e.detail.value;
    this.setData({ [`address.${field}`]: val });
  },

  onSubmit() {
    const { name, phone, detail } = this.data.address;
    if (!name || !phone || !detail) {
      wx.showToast({ title: '请填写完整收货信息', icon: 'none' });
      return;
    }

    const userId = app.globalData.userId;
    this.setData({ submitting: true });

    request('/api/order/create', 'POST', {
      userId,
      shippingAddress: this.data.address,
    })
      .then(data => {
        wx.showToast({ title: '下单成功', icon: 'success' });
        setTimeout(() => {
          wx.redirectTo({ url: `/pages/order-detail/order-detail?id=${data.id}` });
        }, 1500);
      })
      .catch(err => {
        wx.showToast({ title: err?.data?.message || '下单失败', icon: 'none' });
      })
      .finally(() => {
        this.setData({ submitting: false });
      });
  },
});
