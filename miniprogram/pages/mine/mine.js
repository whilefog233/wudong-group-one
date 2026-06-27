const app = getApp();

Page({
  data: {
    isLogin: false,
    userInfo: null,
    menuList: [
      { icon: '📋', title: '我的订单', url: '/pages/order-list/order-list' },
      { icon: '❤️', title: '我的收藏', url: '/pages/favorites/favorites' },
      { icon: '💬', title: '我的评价', url: '/pages/order-list/order-list' },
      { icon: '🏪', title: '商家入驻', url: '/pages/merchant-apply/merchant-apply' },
    ],
  },

  onShow() {
    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');
    this.setData({
      isLogin: !!token,
      userInfo: userInfo || null,
    });
  },

  onTapLogin() {
    wx.navigateTo({ url: '/pages/login/login' });
  },

  onTapMenu(e) {
    const url = e.currentTarget.dataset.url;
    if (url) {
      wx.navigateTo({ url });
    } else {
      wx.showToast({ title: '即将开放', icon: 'none' });
    }
  },

  onLogout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          app.globalData.token = '';
          app.globalData.refreshToken = '';
          app.globalData.userId = 1;
          app.globalData.userInfo = null;
          wx.removeStorageSync('token');
          wx.removeStorageSync('refreshToken');
          wx.removeStorageSync('userId');
          wx.removeStorageSync('userInfo');
          this.setData({ isLogin: false, userInfo: null });
          wx.showToast({ title: '已退出', icon: 'success' });
        }
      },
    });
  },
});
