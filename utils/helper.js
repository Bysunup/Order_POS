export function genId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 6);
}

export function genOrderNo() {
  const n = new Date();
  const ds = '' + String(n.getFullYear()).slice(2) +
    String(n.getMonth() + 1).padStart(2, '0') +
    String(n.getDate()).padStart(2, '0');
  const k = 'pos_seq_' + ds;
  let s = uni.getStorageSync(k) || 0;
  s++;
  uni.setStorageSync(k, s);
  return  ds + "-" + String(s).padStart(3, '0');
}

export function dateStr(d) {
  if (!d) d = new Date();
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
}

export function timeStr(d) {
  if (typeof d === 'string') d = new Date(d);
  if (!d) d = new Date();
  return dateStr(d) + ' ' +
    String(d.getHours()).padStart(2, '0') + ':' +
    String(d.getMinutes()).padStart(2, '0') + ':' +
    String(d.getSeconds()).padStart(2, '0');
}

export function getWeekDay(d) {
  if (!d) d = new Date();
  const days = ['日', '一', '二', '三', '四', '五', '六'];
  return '星期' + days[d.getDay()];
}

export function getCategories() { return uni.getStorageSync('pos_categories') || []; }
export function saveCategories(v) { uni.setStorageSync('pos_categories', v); }
export function getProducts() { return uni.getStorageSync('pos_products') || []; }
export function saveProducts(v) { uni.setStorageSync('pos_products', v); }
export function getOrders() { return uni.getStorageSync('pos_orders') || []; }
export function saveOrders(v) { uni.setStorageSync('pos_orders', v); }
export function getPending() { return uni.getStorageSync('pos_pending') || {}; }
export function savePending(v) { uni.setStorageSync('pos_pending', v); }
export function getTableCount() { return uni.getStorageSync('pos_table_count') || 6; }
export function setTableCount(v) { uni.setStorageSync('pos_table_count', v); }

export function exportCSV(content, fileName) {
  // #ifdef APP-PLUS
  plus.io.requestFileSystem(plus.io.PRIVATE_DOC, (fs) => {
    fs.root.getFile(fileName, { create: true }, (fe) => {
      fe.createWriter((w) => {
        w.onwrite = () => {
          uni.showModal({
            title: '导出成功',
            content: '文件已保存: ' + fileName,
            showCancel: false
          });
        };
        w.onerror = () => { uni.showToast({ title: '写入失败', icon: 'none' }); };
        w.write('\ufeff' + content);
      });
    });
  }, () => { uni.showToast({ title: '文件系统错误', icon: 'none' }); });
  // #endif
  // #ifdef H5
  const blob = new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = fileName; a.click();
  URL.revokeObjectURL(url);
  // #endif
}