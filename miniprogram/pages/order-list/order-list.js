const { request } = require('../../utils/request');
const app = getApp();

const STATUS_NAMES = { 1: '待付款', 2: '待发货', 3: '待收货', 4: '已完成', 5: '已取消', 6: '退款中', 7: '已退款' };

Page({
  data: {
    orders: [],
    loading: true,
    activeTab: 0, // 0=全部
    tabs: [
      { label: '全部', status: 0 },
      { label: '待发货', status: 2 },
      { label: '待收货', status: 3 },
      { label: '已完成', status: 4 },
    ],
  },

  onShow() {
    this.fetchOrders();
  },

  fetchOrders() {
    const userId = app.globalData.userId;
    const status = this.data.tabs[this.data.activeTab].status;
    this.setData({ loading: true });
    const params = `userId=${userId}&page=1&pageSize=50${status ? `&status=${status}` : ''}`;
    request(`/api/order/list?${params}`)
      .then(data => {
        this.setData({ orders: data.list || [], loading: false });
      })
      .catch(() => {
        this.setData({ loading: false });
      });
  },

  onTabChange(e) {
    const idx = e.currentTarget.dataset.index;
    this.setData({ activeTab: idx }, () => this.fetchOrders());
  },

  onConfirm(e) {
    const id = e.currentTarget.dataset.id;
    const userId = app.globalData.userId;
    request(`/api/order/confirm/${id}`, 'PUT', { userId })
      .then(() => {
        wx.showToast({ title: '已确认收货', icon: 'success' });
        this.fetchOrders();
      })
      .catch(err => {
        wx.showToast({ title: err?.data?.message || '操作失败', icon: 'none' });
      });
  },
});
