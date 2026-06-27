const { request } = require('../../utils/request');
const app = getApp();

Page({
  data: {
    mode: 'login', // 'login' | 'register'
    phone: '',
    password: '',
    nickname: '',
    loading: false,
  },

  onLoad() {
    // 已登录直接跳转
    if (app.globalData.token) {
      wx.switchTab({ url: '/pages/index/index' });
    }
  },

  switchMode() {
    this.setData({ mode: this.data.mode === 'login' ? 'register' : 'login' });
  },

  onPhoneInput(e) { this.setData({ phone: e.detail.value }); },
  onPasswordInput(e) { this.setData({ password: e.detail.value }); },
  onNicknameInput(e) { this.setData({ nickname: e.detail.value }); },

  onSubmit() {
    const { mode, phone, password, nickname } = this.data;
    if (!phone || !password) {
      wx.showToast({ title: '请填写手机号和密码', icon: 'none' });
      return;
    }
    if (phone.length < 11) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' });
      return;
    }

    this.setData({ loading: true });
    const url = mode === 'login' ? '/api/user/login' : '/api/user/register';
    const data = mode === 'login' ? { phone, password } : { phone, password, nickname };

    request(url, 'POST', data)
      .then(res => {
        app.globalData.token = res.accessToken;
        app.globalData.refreshToken = res.refreshToken;
        app.globalData.userId = res.user.id;
        app.globalData.userInfo = res.user;
        wx.setStorageSync('token', res.accessToken);
        wx.setStorageSync('refreshToken', res.refreshToken);
        wx.setStorageSync('userId', res.user.id);
        wx.setStorageSync('userInfo', res.user);
        wx.showToast({ title: mode === 'login' ? '登录成功' : '注册成功', icon: 'success' });
        setTimeout(() => wx.switchTab({ url: '/pages/index/index' }), 1000);
      })
      .catch(() => {
        this.setData({ loading: false });
      });
  },

  // 微信一键登录（演示版，直接模拟登录）
  onWxLogin() {
    this.setData({ loading: true });
    wx.login({
      success: (res) => {
        request('/api/user/wx-login', 'POST', {
          code: res.code,
          nickname: '微信用户',
        })
          .then(data => {
            app.globalData.token = data.accessToken;
            app.globalData.refreshToken = data.refreshToken;
            app.globalData.userId = data.user.id;
            app.globalData.userInfo = data.user;
            wx.setStorageSync('token', data.accessToken);
            wx.setStorageSync('refreshToken', data.refreshToken);
            wx.setStorageSync('userId', data.user.id);
            wx.setStorageSync('userInfo', data.user);
            wx.showToast({ title: '登录成功', icon: 'success' });
            setTimeout(() => wx.switchTab({ url: '/pages/index/index' }), 1000);
          })
          .catch(() => {
            this.setData({ loading: false });
          });
      },
      fail: () => {
        wx.showToast({ title: '微信登录失败', icon: 'none' });
        this.setData({ loading: false });
      },
    });
  },
});
