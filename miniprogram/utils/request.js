const BASE_URL = 'http://127.0.0.1:3000';

/**
 * 统一请求封装
 * @param {string} url - 接口路径
 * @param {string} method - 请求方法 GET/POST/PUT/DELETE
 * @param {object} data - 请求参数
 * @returns {Promise}
 */
function request(url, method = 'GET', data = {}) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: BASE_URL + url,
      method,
      data,
      header: {
        'Content-Type': 'application/json'
      },
      success(res) {
        const result = res.data;
        if (result.code === 200) {
          resolve(result.data);
        } else {
          wx.showToast({
            title: result.message || '请求失败',
            icon: 'none'
          });
          reject(result);
        }
      },
      fail(err) {
        wx.showToast({
          title: '网络错误，请检查后端服务',
          icon: 'none'
        });
        reject(err);
      }
    });
  });
}

module.exports = { request, BASE_URL };
