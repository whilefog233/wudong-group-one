const { request } = require('../../utils/request');
const app = getApp();

Page({
  data: {
    order: null,
    loading: true,
  },

  onLoad(options) {
    const id = options.id;
    if (id) this.fetchDetail(id);
  },

  fetchDetail(id) {
    this.setData({ loading: true });
    request(`/api/order/detail/${id}`)
      .then(data => {
        this.setData({ order: data, loading: false });
      })
      .catch(() => {
        this.setData({ loading: false });
      });
  },

  onConfirm() {
    const userId = app.globalData.userId;
    const id = this.data.order.id;
    request(`/api/order/confirm/${id}`, 'PUT', { userId })
      .then(() => {
        wx.showToast({ title: '已确认收货', icon: 'success' });
        this.fetchDetail(id);
      })
      .catch(err => {
        wx.showToast({ title: err?.data?.message || '操作失败', icon: 'none' });
      });
  },

  onRefund() {
    const userId = app.globalData.userId;
    const id = this.data.order.id;
    wx.showModal({
      title: '确认退款',
      content: '确定要申请退款吗？',
      success: (res) => {
        if (res.confirm) {
          request(`/api/order/refund/${id}`, 'PUT', { userId })
            .then(() => {
              wx.showToast({ title: '退款申请已提交', icon: 'success' });
              this.fetchDetail(id);
            })
            .catch(err => {
              wx.showToast({ title: err?.data?.message || '操作失败', icon: 'none' });
            });
        }
      },
    });
  },
});
