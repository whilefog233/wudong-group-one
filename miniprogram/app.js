App({
  globalData: {
    userId: 1,       // 未登录时默认用户
    token: '',
    userInfo: null,
  },

  onLaunch() {
    // 恢复登录状态
    const token = wx.getStorageSync('token');
    const userId = wx.getStorageSync('userId');
    const userInfo = wx.getStorageSync('userInfo');
    if (token) {
      this.globalData.token = token;
      this.globalData.userId = userId || 1;
      this.globalData.userInfo = userInfo || null;
    }
    console.log('衣·非遗商品 小程序启动, userId:', this.globalData.userId);
  }
});
