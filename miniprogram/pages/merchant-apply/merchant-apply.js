const { request } = require('../../utils/request');
const app = getApp();

Page({
  data: {
    form: {
      shopName: '',
      module: '衣',
      businessType: '',
      description: '',
      contactName: '',
      contactPhone: '',
    },
    modules: [
      { value: '衣', label: '非遗手工坊（衣）' },
      { value: '食', label: '特色餐厅/农产品（食）' },
      { value: '住', label: '民宿客栈（住）' },
      { value: '行', label: '景区/线路运营商（行）' },
    ],
    submitting: false,
    myApp: null,
  },

  onShow() {
    this.checkExisting();
  },

  checkExisting() {
    const userId = app.globalData.userId;
    request(`/api/merchant/my?userId=${userId}`)
      .then(data => {
        if (data && data.length > 0) {
          this.setData({ myApp: data[0] });
        }
      })
      .catch(() => {});
  },

  onFieldInput(e) {
    const { field } = e.currentTarget.dataset;
    this.setData({ [`form.${field}`]: e.detail.value });
  },
  onModuleChange(e) {
    this.setData({ 'form.module': e.currentTarget.dataset.value });
  },

  onSubmit() {
    const f = this.data.form;
    if (!f.shopName || !f.businessType || !f.contactName || !f.contactPhone) {
      wx.showToast({ title: '请填写完整信息', icon: 'none' });
      return;
    }

    this.setData({ submitting: true });
    request('/api/merchant/apply', 'POST', {
      userId: app.globalData.userId,
      shopName: f.shopName,
      module: f.module,
      businessType: f.businessType,
      description: f.description,
      contactName: f.contactName,
      contactPhone: f.contactPhone,
    })
      .then(() => {
        wx.showToast({ title: '申请已提交', icon: 'success' });
        this.checkExisting();
      })
      .catch(() => {})
      .finally(() => this.setData({ submitting: false }));
  },
});
