<script>
export default {
	onLaunch() {
	  // #ifdef APP-PLUS
	  plus.screen.lockOrientation('landscape-primary');
	  const settings = uni.getStorageSync('pos_settings');
	  const wakelock = settings ? settings.wakelock !== false : true;
	  plus.device.setWakelock(wakelock);
	  plus.navigator.setFullscreen(true);
	  // #endif
	  this.initData();
	},
  methods: {
    initData() {
      if (!uni.getStorageSync('pos_categories') || uni.getStorageSync('pos_categories').length === 0) {
        uni.setStorageSync('pos_categories', [
          { id: 'c1', name: '热菜', sort: 1 },
          { id: 'c2', name: '凉菜', sort: 2 },
          { id: 'c3', name: '主食', sort: 3 },
          { id: 'c4', name: '饮品', sort: 4 },
          { id: 'c5', name: '小吃', sort: 5 }
        ]);
      }
      if (!uni.getStorageSync('pos_products') || uni.getStorageSync('pos_products').length === 0) {
        uni.setStorageSync('pos_products', [
          { id: 'p1', name: '宫保鸡丁', categoryId: 'c1', price: 38, image: '', stock: 50, noStock: false, status: 1 },
          { id: 'p2', name: '鱼香肉丝', categoryId: 'c1', price: 32, image: '', stock: 50, noStock: false, status: 1 },
          { id: 'p3', name: '麻婆豆腐', categoryId: 'c1', price: 28, image: '', stock: 99, noStock: false, status: 1 },
          { id: 'p4', name: '红烧排骨', categoryId: 'c1', price: 58, image: '', stock: 30, noStock: false, status: 1 },
          { id: 'p5', name: '糖醋里脊', categoryId: 'c1', price: 42, image: '', stock: 40, noStock: false, status: 1 },
          { id: 'p6', name: '水煮牛肉', categoryId: 'c1', price: 68, image: '', stock: 20, noStock: false, status: 1 },
          { id: 'p7', name: '辣子鸡', categoryId: 'c1', price: 45, image: '', stock: 35, noStock: false, status: 1 },
          { id: 'p8', name: '凉拌黄瓜', categoryId: 'c2', price: 16, image: '', stock: 30, noStock: false, status: 1 },
          { id: 'p9', name: '皮蛋豆腐', categoryId: 'c2', price: 18, image: '', stock: 30, noStock: false, status: 1 },
          { id: 'p10', name: '口水鸡', categoryId: 'c2', price: 36, image: '', stock: 25, noStock: false, status: 1 },
          { id: 'p11', name: '凉拌木耳', categoryId: 'c2', price: 16, image: '', stock: 30, noStock: false, status: 1 },
          { id: 'p12', name: '白米饭', categoryId: 'c3', price: 3, image: '', stock: 0, noStock: true, status: 1 },
          { id: 'p13', name: '蛋炒饭', categoryId: 'c3', price: 15, image: '', stock: 0, noStock: true, status: 1 },
          { id: 'p14', name: '炸酱面', categoryId: 'c3', price: 18, image: '', stock: 0, noStock: true, status: 1 },
          { id: 'p15', name: '馒头(2个)', categoryId: 'c3', price: 4, image: '', stock: 0, noStock: true, status: 1 },
          { id: 'p16', name: '可乐', categoryId: 'c4', price: 8, image: '', stock: 100, noStock: false, status: 1 },
          { id: 'p17', name: '雪碧', categoryId: 'c4', price: 8, image: '', stock: 100, noStock: false, status: 1 },
          { id: 'p18', name: '酸梅汤', categoryId: 'c4', price: 12, image: '', stock: 50, noStock: false, status: 1 },
          { id: 'p19', name: '王老吉', categoryId: 'c4', price: 10, image: '', stock: 60, noStock: false, status: 1 },
          { id: 'p20', name: '炸鸡翅', categoryId: 'c5', price: 25, image: '', stock: 40, noStock: false, status: 1 },
          { id: 'p21', name: '薯条', categoryId: 'c5', price: 18, image: '', stock: 60, noStock: false, status: 1 },
          { id: 'p22', name: '烤肠', categoryId: 'c5', price: 8, image: '', stock: 80, noStock: false, status: 1 }
        ]);
      }
      if (!uni.getStorageSync('pos_orders')) uni.setStorageSync('pos_orders', []);
      if (!uni.getStorageSync('pos_pending')) uni.setStorageSync('pos_pending', {});
      if (!uni.getStorageSync('pos_table_count')) uni.setStorageSync('pos_table_count', 6);
	  
		if (!uni.getStorageSync('pos_settings')) {
		  uni.setStorageSync('pos_settings', {
			wakelock: true,
			printer: { enabled: false, address: '', deviceName: '', paperSize: '58', storeName: '点餐系统', footerText: '谢谢惠顾，欢迎再次光临！' }
		  });
		}
    }
  }
};
</script>

<style>
page {
  background-color: #f0f2f5;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
  color: #333;
  overflow: hidden;
  height: 100vh;
  /* 禁用页面级滚动 */
  -webkit-overflow-scrolling: auto;
}
view, text {
  box-sizing: border-box;
}
::-webkit-scrollbar {
  width: 4px;
  height: 4px;
}
::-webkit-scrollbar-thumb {
  background: rgba(0,0,0,.15);
  border-radius: 4px;
}
</style>