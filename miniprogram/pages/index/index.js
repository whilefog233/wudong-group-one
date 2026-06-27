const { request } = require('../../utils/request');

Page({
  data: {
    products: [],
    categories: [],
    categoriesMap: {},
    subCategories: [],
    selectedParentId: null,
    selectedCategory: null,
    total: 0,
    loading: true
  },

  onLoad() {
    this.fetchCategories();
    this.fetchProducts();
  },

  onShow() {
    // 从其他页返回时刷新列表
    if (this.data.products.length > 0) {
      this.fetchProducts();
    }
  },

  fetchCategories() {
    request('/api/product-category/list').then(data => {
      const map = {};
      (data || []).forEach(cat => {
        map[cat.id] = cat.name;
        if (cat.children) {
          cat.children.forEach((child) => { map[child.id] = child.name; });
        }
      });
      this.setData({ categories: data, categoriesMap: map });
    }).catch(() => {});
  },

  fetchProducts() {
    this.setData({ loading: true });
    const params = { page: 1, pageSize: 50 };
    if (this.data.selectedCategory) params.categoryId = this.data.selectedCategory;

    const qs = Object.entries(params).map(([k, v]) => `${k}=${v}`).join('&');
    request(`/api/product/list?${qs}`)
      .then(data => {
        this.setData({
          products: data.list || [],
          total: data.total || 0,
          loading: false
        });
      })
      .catch(() => {
        this.setData({ loading: false });
      });
  },

  onFilterAll() {
    this.setData({ selectedCategory: null, selectedParentId: null, subCategories: [] });
    this.fetchProducts();
  },

  onSelectParentCategory(e) {
    const id = e.currentTarget.dataset.id;
    const parent = this.data.categories.find((c) => c.id === id);
    const children = parent?.children || [];
    this.setData({
      selectedParentId: id,
      subCategories: children,
      selectedCategory: children.length > 0 ? null : id,
    });
    if (children.length === 0) {
      this.fetchProducts();
    }
  },

  onFilterCategory(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ selectedCategory: id });
    this.fetchProducts();
  }
});
