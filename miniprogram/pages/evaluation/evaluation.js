const { request } = require('../../utils/request');
const app = getApp();

Page({
  data: {
    productId: 0,
    orderId: 0,
    rating: 5,
    content: '',
    images: [],
    submitting: false,
  },

  onLoad(options) {
    this.setData({
      productId: Number(options.productId) || 0,
      orderId: Number(options.orderId) || 0,
    });
  },

  onRatingTap(e) {
    this.setData({ rating: e.currentTarget.dataset.rating });
  },

  onContentInput(e) {
    this.setData({ content: e.detail.value });
  },

  onChooseImage() {
    const maxCount = 9 - this.data.images.length;
    if (maxCount <= 0) {
      wx.showToast({ title: '最多上传9张', icon: 'none' });
      return;
    }
    wx.chooseImage({
      count: maxCount,
      sizeType: ['compressed'],
      success: (res) => {
        this.setData({ images: [...this.data.images, ...res.tempFilePaths] });
      },
    });
  },

  onRemoveImage(e) {
    const idx = e.currentTarget.dataset.index;
    const images = [...this.data.images];
    images.splice(idx, 1);
    this.setData({ images });
  },

  onSubmit() {
    if (!this.data.content.trim()) {
      wx.showToast({ title: '请输入评价内容', icon: 'none' });
      return;
    }

    const userId = app.globalData.userId;
    this.setData({ submitting: true });

    request('/api/evaluation/create', 'POST', {
      orderId: this.data.orderId,
      productId: this.data.productId,
      userId,
      rating: this.data.rating,
      content: this.data.content,
      images: this.data.images,
    })
      .then(() => {
        wx.showToast({ title: '评价成功', icon: 'success' });
        setTimeout(() => wx.navigateBack(), 1500);
      })
      .catch(err => {
        wx.showToast({ title: err?.data?.message || '评价失败', icon: 'none' });
      })
      .finally(() => {
        this.setData({ submitting: false });
      });
  },
});
