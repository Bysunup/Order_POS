<template>
  <view class="page-root" @touchmove.stop.prevent="onPageTouchMove">
    <!-- ===== 顶部导航 ===== -->
    <view class="nav-bar">
      <view class="nav-left">
        <text class="nav-logo">🍽</text>
        <text class="nav-title">点餐系统1.0</text>
      </view>
      <view class="nav-center">
        <view class="nav-tab" :class="{ active: currentTab === 'order' }" @click="switchTab('order')">点餐</view>
        <view class="nav-tab" :class="{ active: currentTab === 'orders' }" @click="switchTab('orders')">订单管理</view>
        <view class="nav-tab" :class="{ active: currentTab === 'products' }" @click="switchTab('products')">商品管理</view>
        <view class="nav-tab" :class="{ active: currentTab === 'report' }" @click="switchTab('report')">营业报表</view>
      </view>
      <view class="nav-right">
        <view class="nav-datetime">
          <text class="nav-date">{{ nowDate }}</text>
          <text class="nav-week">{{ nowWeek }}</text>
          <text class="nav-clock">{{ nowTime }}</text>
        </view>
		<view class="setting-btn" @click="goSettings">
		  <text class="setting-text">设置</text>
		</view>
        <view class="close-btn" @click="closeShop">
          <text class="close-icon">X</text>
          <text class="close-text">闭店</text>
        </view>
      </view>
    </view>

    <!-- ===== Tab: 点餐 ===== -->
    <view v-show="currentTab === 'order'" class="main-body">
      <view class="left-area">
        <view class="category-bar">
          <scroll-view scroll-x class="cat-scroll" :show-scrollbar="false">
            <view class="cat-list">
              <view class="cat-item" :class="{ active: curCat === '' }" @click="curCat = ''">全部</view>
              <view v-for="c in categories" :key="c.id" class="cat-item"
                :class="{ active: curCat === c.id }" @click="curCat = c.id">{{ c.name }}</view>
            </view>
          </scroll-view>
        </view>
        <view class="product-scroll-wrap">
          <ProductGrid :products="showProducts" :cart="cart" @add="addToCart" @minus="handleMinus" />
        </view>
      </view>
      <view class="right-area">
        <TableSelector
          :tableCount="tableCount"
          :selTable="selTable"
          :pending="pending"
          @select="selectTable"
          @change-count="changeTableCount"
        />
        <CartPanel
          :cart="cart"
          :selTable="selTable"
          @change-qty="changeQty"
          @clear="clearCart"
          @park="parkOrder"
          @settle="settleOrder"
        />
      </view>
    </view>

    <!-- ===== Tab: 商品管理 ===== -->
    <view v-show="currentTab === 'products'" class="main-body">
      <view class="side-panel">
        <view class="sp-header">
          <text class="sp-title">📂 分类管理</text>
          <view class="sp-add-btn" @click="openCatForm()">+ 新增</view>
        </view>
        <scroll-view scroll-y class="sp-list" :bounces="false" :show-scrollbar="false">
          <!-- 分类筛选按钮集成到分类管理栏 -->
          <view class="sp-filter-section">
            <view class="sp-filter-item" :class="{ active: prodFilterCat === '' }" @click="prodFilterCat = ''">
              <text class="sfi-name">全部</text>
              <text class="sfi-count">{{ products.length }}款</text>
            </view>
          </view>
          <view v-for="c in categories" :key="c.id" class="sp-item"
            :class="{ 'sp-item-active': prodFilterCat === c.id }" @click="prodFilterCat = c.id">
            <text class="spi-name">{{ c.name }}</text>
            <text class="spi-count">{{ countByCategory(c.id) }}款</text>
            <view class="spi-acts">
              <view class="spi-btn edit" @click.stop="openCatForm(c)">✎</view>
              <view class="spi-btn del" @click.stop="delCat(c)">✕</view>
            </view>
          </view>
          <view v-if="categories.length === 0" class="sp-empty">暂无分类</view>
        </scroll-view>
      </view>
      <view class="content-panel">
        <ProductList
          :products="products"
          :categories="categories"
          :filterCat="prodFilterCat"
          @open-form="openProdForm()"
          @edit="openProdForm($event)"
          @toggle-status="toggleStatus"
          @delete="delProd"
		  @reorder="handleReorder"
        />
      </view>
    </view>

	<!-- ===== Tab: 订单管理 ===== -->
	<view v-show="currentTab === 'orders'" class="main-body orders-vertical">
	  <view class="tab-topbar">
		<view class="tt-item" :class="{ active: orderTab === 'pending' }" @click="orderTab = 'pending'">
		  <text class="tt-icon">📌</text>
		  <text class="tt-label">挂单管理</text>
		  <view v-if="pendingCountNum > 0" class="tt-badge">{{ pendingCountNum }}</view>
		</view>
		<view class="tt-item" :class="{ active: orderTab === 'history' }" @click="orderTab = 'history'">
		  <text class="tt-icon">📋</text>
		  <text class="tt-label">订单历史</text>
		</view>
	  </view>
	  <view class="order-content-v">
		<view v-show="orderTab === 'pending'" class="order-inner-v">
		  <PendingList
			:pending="pending"
			@pick="pickOrder"
			@settle="openSettleFromPending"
			@clear="clearPending"
		  />
		</view>
		<view v-show="orderTab === 'history'" class="order-inner-v">
		  <OrderList :orders="orders" @cancel="cancelOrder" @delete="deleteOrder" />
		</view>
	  </view>
	</view>

    <!-- ===== Tab: 营业报表 ===== -->
    <view v-show="currentTab === 'report'" class="main-body report-wrapper">
      <view class="report-topbar">
        <view class="rt-left">
          <view class="rt-date-nav">
            <view class="rdn-btn" @click="changeReportDay(-1)">◀</view>
            <picker mode="date" @change="reportDate = $event.detail.value; calcReport()">
              <text class="rdn-date">📅 {{ reportDate }}</text>
            </picker>
            <view class="rdn-btn" @click="changeReportDay(1)">▶</view>
          </view>
          <view class="rt-quick">
            <view class="rq-btn" @click="reportGoToday">今日</view>
            <view class="rq-btn" @click="reportGoYesterday">昨日</view>
          </view>
        </view>
        <view class="rt-right">
		  <view class="clear-btn" @click="clearAllOrders">
		    <text class="ep-icon">🗑️</text> 清空全部订单
		  </view>
          <view class="export-btn" @click="doExport">
            <text class="ep-icon">📤</text> 导出CSV
          </view>
        </view>
      </view>

      <scroll-view scroll-y class="report-content" :bounces="false" :show-scrollbar="false">
        <MetricCards :today="rptToday" :yesterday="rptYesterday" :lastWeek="rptLastWeek" />

        <view class="charts-row">
          <!-- 竖向时段分布 -->
          <view class="chart-card">
            <text class="card-title">📊 时段订单分布</text>
            <view v-if="timeSlots.length === 0" class="empty-s">暂无销售数据</view>
            <view v-else class="slot-list">
              <view v-for="(s, idx) in timeSlots" :key="s.label" class="slot-row">
				<view class="slot-rank">{{ idx + 1 }}</view>
                <text class="slot-label">{{ s.label }}</text>
                <view class="slot-bar-wrap">
                  <view class="slot-bar" :style="{ width: s.pct + '%' }"></view>
                </view>
                <text class="slot-count">{{ s.count }}单</text>
				<text class="slot-amt">¥{{ s.amount.toFixed(2) }}</text>
              </view>
            </view>
          </view>

          <view class="chart-card">
            <text class="card-title">🔥 热销商品 TOP10</text>
            <view v-if="hotProducts.length === 0" class="empty-s">暂无销售数据</view>
            <view class="hot-list">
              <view v-for="(item, idx) in hotProducts" :key="idx" class="hot-row">
                <view :class="['hot-rank', idx < 3 ? 'top' : '']">{{ idx + 1 }}</view>
                <text class="hot-name">{{ item.name }}</text>
                <view class="hot-bar-wrap">
                  <view class="hot-bar" :style="{ width: item.pct + '%' }"></view>
                </view>
                <text class="hot-qty">{{ item.quantity }}份</text>
                <text class="hot-amt">¥{{ item.amount.toFixed(2) }}</text>
              </view>
            </view>
          </view>
        </view>

        <view class="detail-card">
          <text class="card-title">📋 订单明细 ({{ rptTodayOrders.length }}单)</text>
          <view v-if="rptTodayOrders.length === 0" class="empty-s">暂无订单</view>
          <view class="detail-table">
            <view v-if="rptTodayOrders.length > 0" class="dth">
              <text class="dtc c1">单号</text>
              <text class="dtc c2">桌号</text>
              <text class="dtc c3">状态</text>
              <text class="dtc c4">时间</text>
              <text class="dtc c5">明细</text>
              <text class="dtc c6">金额</text>
            </view>
            <view v-for="o in rptTodayOrders" :key="o.id" class="dtr">
              <text class="dtc c1">{{ o.orderNo }}</text>
              <text class="dtc c2">{{ o.tableNo }}桌</text>
              <view class="dtc c3">
                <text :class="['st', o.status]">{{ o.status === 'completed' ? '完成' : '取消' }}</text>
              </view>
              <text class="dtc c4">{{ o.createTime ? o.createTime.slice(11) : '' }}</text>
              <text class="dtc c5 detail-text">{{ o.items.map(i => i.name + '×' + i.quantity).join('、') }}</text>
              <text class="dtc c6 amt-text">¥{{ o.totalAmount.toFixed(2) }}</text>
            </view>
          </view>
        </view>
        <view style="height:30rpx"></view>
      </scroll-view>
    </view>

    <!-- ===== 结算确认弹窗 ===== -->
    <view v-if="showSettleModal" class="modal-mask" @click.self="showSettleModal = false">
      <view class="settle-card animated-zoom">
        <!-- 头部：标题/桌号 (左) + 时间/关闭 (右) -->
        <view class="sc-header">
          <view class="sc-h-left">
            <text class="sc-title">结算确认</text>
            <view class="sc-table-tag">
              <text class="stt-no">{{ settleData.tableNo }}号桌</text>
            </view>
          </view>
          <view class="sc-h-right">
            <text class="sc-time">下单：{{ settleData.time }}</text>
            <view class="sc-close" @click="showSettleModal = false">✕</view>
          </view>
        </view>

        <!-- 列表表头 (4列) -->
        <view class="sc-list-head">
          <text class="lh-col c-name">商品名称</text>
          <text class="lh-col c-price">单价</text>
          <text class="lh-col c-qty">数量</text>
          <text class="lh-col c-amt">小计</text>
        </view>

        <!-- 滚动商品列表 (高度自适应) -->
        <scroll-view scroll-y class="sc-list-body" :bounces="false">
          <view v-for="(item, idx) in settleData.items" :key="idx" class="sc-item-row">
            <text class="td c-name">{{ item.name }}</text>
            <text class="td c-price">¥{{ item.price }}</text>
            <text class="td c-qty">x{{ item.quantity }}</text>
            <text class="td c-amt">¥{{ (item.price * item.quantity).toFixed(2) }}</text>
          </view>
          <view v-if="settleData.items.length === 0" class="sc-empty">无商品数据</view>
        </scroll-view>

        <!-- 底部：左侧数量，右侧金额 + 按钮 -->
        <view class="sc-footer">
          <view class="sc-summary-line">
            <view class="sc-sum-left">
              <text class="label">共</text>
              <text class="val-qty">{{ settleData.itemCount }}</text>
              <text class="label">件商品</text>
            </view>
            <view class="sc-sum-right">
              <text class="label">合计应收：</text>
              <text class="val-symbol">¥</text>
              <text class="val-total">{{ settleData.totalAmount.toFixed(2) }}</text>
            </view>
          </view>
          
          <view class="sc-actions">
            <view class="sc-btn cancel" @click="showSettleModal = false">取消</view>
            <view class="sc-btn confirm" @click="doSettle">确认结算</view>
          </view>
        </view>
      </view>
    </view>

    <!-- ===== 闭店确认弹窗 ===== -->
    <view v-if="showCloseModal" class="modal-mask">
      <view class="close-card">
        <view class="cc-header">
          <text class="cc-icon">X</text>
          <text class="cc-title">确认闭店</text>
        </view>
        <view class="cc-body">
          <text class="cc-desc">闭店将执行以下操作：</text>
          <view class="cc-list">
            <text class="cc-item">• 清空所有桌台挂单数据</text>
            <text class="cc-item">• 当日订单数据将保留</text>
          </view>
          <view v-if="pendingCountNum > 0" class="cc-warn">
            <text>⚠️ 当前还有 {{ pendingCountNum }} 桌未结算的挂单</text>
          </view>
        </view>
        <view class="cc-actions">
          <view class="sc-btn cancel" @click="showCloseModal = false">取消</view>
          <view class="sc-btn confirm" style="background:#C62828" @click="doCloseShop">确认闭店</view>
        </view>
      </view>
    </view>

    <!-- ===== 分类编辑弹窗 ===== -->
    <view v-if="showCatModal" class="modal-mask" @click.self="showCatModal = false">
      <view class="form-card" style="width:380rpx">
        <view class="fc-header">
          <text class="fc-title">{{ editCat ? '编辑分类' : '新增分类' }}</text>
          <view class="fc-close" @click="showCatModal = false">✕</view>
        </view>
        <view class="fc-body">
          <view class="field">
            <text class="field-label">分类名称</text>
            <input class="field-input" v-model="catForm.name" placeholder="请输入分类名称（最多10字）" maxlength="10" />
          </view>
        </view>
        <view class="fc-footer">
          <view class="fc-btn cancel" @click="showCatModal = false">取消</view>
          <view class="fc-btn confirm" @click="saveCat">保存</view>
        </view>
      </view>
    </view>

    <!-- ===== 商品编辑弹窗 ===== -->
    <ProductForm
      :visible="showProdModal"
      :editProd="editProd"
      :categories="categories"
      @close="showProdModal = false"
      @save="saveProd"
    />
  </view>
</template>

<script>
import {
  getCategories, saveCategories, getProducts, saveProducts,
  getOrders, saveOrders, getPending, savePending,
  getTableCount, setTableCount,
  genId, genOrderNo, timeStr, dateStr, getWeekDay, exportCSV
} from '../../utils/helper.js';
import { getPrinterSettings, connectAndPrint, buildParkReceipt } from '../../utils/printer.js';

import ProductGrid from '../../components/ProductGrid.vue';
import TableSelector from '../../components/TableSelector.vue';
import CartPanel from '../../components/CartPanel.vue';
import ProductList from '../../components/ProductList.vue';
import ProductForm from '../../components/ProductForm.vue';
import PendingList from '../../components/PendingList.vue';
import OrderList from '../../components/OrderList.vue';
import MetricCards from '../../components/MetricCards.vue';

export default {
  components: {
    ProductGrid, TableSelector, CartPanel, ProductList,
    ProductForm, PendingList, OrderList, MetricCards
  },
  data() {
    return {
      currentTab: 'order',
      categories: [],
      products: [],
      orders: [],
      pending: {},
      tableCount: 6,
      nowDate: '',
      nowWeek: '',
      nowTime: '',
      _timer: null,

      curCat: '',
      selTable: 1,
      cart: [],

      showSettleModal: false,
      settleData: { tableNo: 0, items: [], totalAmount: 0, itemCount: 0, time: '' },
      settleSource: '',
      settleSourceTable: 0,

      showCloseModal: false,

      prodFilterCat: '',
      showCatModal: false,
      editCat: null,
      catForm: { name: '' },
      showProdModal: false,
      editProd: null,

      orderTab: 'pending',

      reportDate: '',
      rptToday: { count: 0, amount: 0 },
      rptYesterday: { count: 0, amount: 0 },
      rptLastWeek: { count: 0, amount: 0 },
      rptTodayOrders: [],
      hotProducts: [],

      // 改：时段分布数据（竖向）
      timeSlots: []
    };
  },
  computed: {
    showProducts() {
      let list = this.products.filter(p => p.status === 1);
      if (this.curCat) list = list.filter(p => p.categoryId === this.curCat);
      return list;
    },
    totalAmt() {
      return this.cart.reduce((s, i) => s + i.price * i.quantity, 0);
    },
    cartCount() {
      return this.cart.reduce((s, i) => s + i.quantity, 0);
    },
    pendingCountNum() {
      return Object.keys(this.pending).length;
    }
  },
  onLoad() {
    this.loadData();
    this.startClock();
    this.reportDate = dateStr();
    this.calcReport();
  },
  onUnload() {
    this.autoSaveCurrent();
    clearInterval(this._timer);
  },
  methods: {
    onPageTouchMove(e) {},

    // ========== 全局 ==========
    switchTab(tab) {
      if (tab === this.currentTab) return;
      if (this.currentTab === 'order') this.autoSaveCurrent();
      this.currentTab = tab;

      if (tab === 'order') {
        this.loadData();
      } else if (tab === 'products') {
        this.categories = getCategories();
        this.products = getProducts();
      } else if (tab === 'orders') {
        this.pending = getPending();
        this.orders = getOrders();
      } else if (tab === 'report') {
        this.orders = getOrders();
        this.calcReport();
      }
    },
    startClock() {
      const tick = () => {
        const d = new Date();
        this.nowDate = dateStr(d);
        this.nowWeek = getWeekDay(d);
        this.nowTime = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      };
      tick();
      this._timer = setInterval(tick, 10000);
    },
    loadData() {
      this.categories = getCategories();
      this.products = getProducts();
      this.orders = getOrders();
      this.pending = getPending();
      this.tableCount = getTableCount();
	  this.normalizeProductSort();
      if (this.pending[this.selTable]) {
        this.cart = JSON.parse(JSON.stringify(this.pending[this.selTable].items));
      } else {
        this.cart = [];
      }
    },
	
	normalizeProductSort() {
      let changed = false;
      this.products.forEach((p, index) => {
        if (typeof p.sort !== 'number') {
          // 如果没有 sort 字段，则按照当前在数组里的自然顺序赋值
          // 乘以 10 是为了以后如果需要在中间插入留出余量，不过直接给 index 也可以
          p.sort = index + 1; 
          changed = true;
        }
      });
      // 如果有老数据被更新了，静默保存一次
      if (changed) {
        saveProducts(this.products);
      }
    },

    // 处理排序互换
    handleReorder({ p1, p2 }) {
      // 找到在总数组中的这两个商品
      const index1 = this.products.findIndex(p => p.id === p1.id);
      const index2 = this.products.findIndex(p => p.id === p2.id);
      
      if (index1 > -1 && index2 > -1) {
        // 直接交换它俩的 sort 值，这是最安全且不会影响其他分类商品排序的做法
        const tempSort = this.products[index1].sort;
        this.products[index1].sort = this.products[index2].sort;
        this.products[index2].sort = tempSort;
        
        // 重新对总数组按 sort 排序
        this.products.sort((a, b) => (a.sort || 0) - (b.sort || 0));
        
        // 存入本地缓存
        saveProducts(this.products);
      }
    },
	
    autoSaveCurrent() {
      if (this.cart.length > 0 && this.selTable) {
        this.pending[this.selTable] = {
          tableNo: this.selTable,
          items: JSON.parse(JSON.stringify(this.cart)),
          totalAmount: this.totalAmt,
          createTime: this.pending[this.selTable] ? this.pending[this.selTable].createTime : timeStr()
        };
        savePending(this.pending);
      }
    },

    // ========== 点餐 ==========
    selectTable(t) {
      if (t === this.selTable) return;
      //this.autoSaveCurrent();
      this.selTable = t;
      if (this.pending[t]) this.cart = JSON.parse(JSON.stringify(this.pending[t].items));
      else this.cart = [];
    },
    changeTableCount(d) {
      const nv = this.tableCount + d;
      if (nv < 1 || nv > 30) return;
      this.tableCount = nv;
      setTableCount(nv);
    },
    addToCart(p) {
      if (!this.selTable) { uni.showToast({ title: '请先选择桌号', icon: 'none' }); return; }
      if (!p.noStock && p.stock <= 0) { uni.showToast({ title: '"' + p.name + '" 已售罄', icon: 'none' }); return; }
      const idx = this.cart.findIndex(i => i.productId === p.id);
      if (idx >= 0) {
        if (!p.noStock && this.cart[idx].quantity >= p.stock) {
          uni.showToast({ title: '库存不足（剩余' + p.stock + '）', icon: 'none' }); return;
        }
        this.$set(this.cart, idx, { ...this.cart[idx], quantity: this.cart[idx].quantity + 1 });
      } else {
        this.cart.push({ productId: p.id, name: p.name, price: p.price, quantity: 1 });
      }
    },
	handleMinus(product) {
	  const item = this.cart.find(i => i.productId === product.id);
	  if (item && item.quantity > 0) {
	    item.quantity--;
	    if (item.quantity === 0) {
	      this.cart = this.cart.filter(i => i.productId !== product.id);
	    }
	  }
	},
    changeQty(idx, delta) {
      const item = this.cart[idx];
      const newQty = item.quantity + delta;
      if (newQty <= 0) { this.cart.splice(idx, 1); return; }
      if (delta > 0) {
        const prod = this.products.find(p => p.id === item.productId);
        if (prod && !prod.noStock && newQty > prod.stock) {
          uni.showToast({ title: '库存不足（剩余' + prod.stock + '）', icon: 'none' }); return;
        }
      }
      this.$set(this.cart, idx, { ...item, quantity: newQty });
    },
    clearCart() {
      if (this.cart.length === 0) return;
      uni.showModal({
        title: '确认清空',
        content: '确定清空' + this.selTable + '号桌当前订单？',
        success: (r) => {
          if (r.confirm) {
            this.cart = [];
            if (this.pending[this.selTable]) {
              delete this.pending[this.selTable];
              savePending(this.pending);
              this.pending = { ...this.pending };
            }
          }
        }
      });
    },
	parkOrder() {
	  if (!this.selTable) { uni.showToast({ title: '请先选择桌号', icon: 'none' }); return; }
	  if (this.cart.length === 0) { uni.showToast({ title: '订单为空，无法挂单', icon: 'none' }); return; }

	  // 先保存打印所需数据（cart 后面可能清空）
	  const printData_ = {
		tableNo: this.selTable,
		items: JSON.parse(JSON.stringify(this.cart)),
		totalAmount: this.totalAmt,
		time: this.pending[this.selTable] ? this.pending[this.selTable].createTime : timeStr()
	  };

	  this.pending[this.selTable] = {
		tableNo: this.selTable,
		items: JSON.parse(JSON.stringify(this.cart)),
		totalAmount: this.totalAmt,
		createTime: printData_.time
	  };
	  savePending(this.pending);
	  this.pending = { ...this.pending };

	  const parkedTable = this.selTable;
	  let nextTable = 0;
	  for (let i = 1; i <= this.tableCount; i++) {
		if (i !== parkedTable && !this.pending[i]) { nextTable = i; break; }
	  }
	  if (nextTable > 0) { this.selTable = nextTable; this.cart = []; }

	  // 检查打印机是否启用
	  const allSettings = getPrinterSettings();
	  const printer = allSettings.printer;
	  if (printer.enabled && printer.deviceId) {
		uni.showModal({
		  title: '挂单成功',
		  content: parkedTable + '号桌已挂单，是否打印小票？',
		  confirmText: '打印',
		  cancelText: '不打印',
		  success: (res) => {
			if (res.confirm) {
			  this.doPrintPark(printData_, printer);
			}
		  }
		});
	  } else {
		uni.showToast({ title: parkedTable + '号桌已挂单', icon: 'success' });
	  }
	},
    settleOrder() {
      if (!this.selTable) { uni.showToast({ title: '请先选择桌号', icon: 'none' }); return; }
      if (this.cart.length === 0) { uni.showToast({ title: '订单为空，无法结算', icon: 'none' }); return; }

      // 改：items 深拷贝，避免弹窗展示与购物车联动
      const itemsCopy = JSON.parse(JSON.stringify(this.cart));

      this.settleData = {
        tableNo: this.selTable,
        items: itemsCopy,
        totalAmount: this.totalAmt,
        itemCount: this.cartCount,
        time: timeStr()
      };
      this.settleSource = 'cart';
      this.showSettleModal = true;
    },
    openSettleFromPending(t) {
      const p = this.pending[t];
      if (!p) return;

      const itemsCopy = JSON.parse(JSON.stringify(p.items));

      this.settleData = {
        tableNo: t,
        items: itemsCopy,
        totalAmount: p.totalAmount,
        itemCount: itemsCopy.reduce((s, i) => s + i.quantity, 0),
        time: p.createTime
      };
      this.settleSource = 'pending';
      this.settleSourceTable = t;
      this.showSettleModal = true;
    },
    doSettle() {
      const items = this.settleSource === 'cart'
        ? this.cart
        : (this.pending[this.settleSourceTable] ? this.pending[this.settleSourceTable].items : []);
      const tableNo = this.settleData.tableNo;

      const prods = getProducts();
      for (const item of items) {
        const pi = prods.findIndex(p => p.id === item.productId);
        if (pi >= 0 && !prods[pi].noStock) {
          prods[pi].stock = Math.max(0, prods[pi].stock - item.quantity);
        }
      }
      saveProducts(prods);
      this.products = prods;

      const order = {
        id: genId(), orderNo: genOrderNo(), tableNo,
        items: JSON.parse(JSON.stringify(items)),
        totalAmount: this.settleData.totalAmount,
        status: 'completed',
        createTime: this.settleData.time,
        completeTime: timeStr()
      };
      this.orders.unshift(order);
      saveOrders(this.orders);

      delete this.pending[tableNo];
      savePending(this.pending);
      this.pending = { ...this.pending };

      if (this.settleSource === 'cart') {
        this.cart = [];
        let nextTable = 0;
        for (let i = 1; i <= this.tableCount; i++) {
          if (i !== tableNo && !this.pending[i]) { nextTable = i; break; }
        }
      }

      this.showSettleModal = false;
      uni.showToast({ title: '结算成功 ' + order.orderNo, icon: 'success', duration: 2000 });
    },

    // ========== 订单管理 ==========
	parkOrder() {
	  if (!this.selTable) { uni.showToast({ title: '请先选择桌号', icon: 'none' }); return; }
	  if (this.cart.length === 0) { uni.showToast({ title: '订单为空，无法挂单', icon: 'none' }); return; }

	  // 保存打印所需快照（后面 cart 会被清空）
	  const snapshot = {
		tableNo: this.selTable,
		items: JSON.parse(JSON.stringify(this.cart)),
		totalAmount: this.totalAmt,
		time: this.pending[this.selTable] ? this.pending[this.selTable].createTime : timeStr()
	  };

	  // 挂单逻辑（保持不变）
	  this.pending[this.selTable] = {
		tableNo: this.selTable,
		items: JSON.parse(JSON.stringify(this.cart)),
		totalAmount: this.totalAmt,
		createTime: snapshot.time
	  };
	  savePending(this.pending);
	  this.pending = { ...this.pending };

	  const parkedTable = this.selTable;
	  let nextTable = 0;
	  for (let i = 1; i <= this.tableCount; i++) {
		if (i !== parkedTable && !this.pending[i]) { nextTable = i; break; }
	  }
	  if (nextTable > 0) { this.selTable = nextTable; this.cart = []; }

	  // 检查是否需要打印
	  const allSettings = getPrinterSettings();
	  const p = allSettings.printer;
	  if (p.enabled && p.address) {
		uni.showModal({
		  title: '挂单成功',
		  content: parkedTable + '号桌已挂单，是否打印小票？',
		  confirmText: '打印',
		  cancelText: '不打印',
		  success: (res) => {
			if (res.confirm) this.doPrintPark(snapshot, p);
		  }
		});
	  } else {
		uni.showToast({ title: parkedTable + '号桌已挂单', icon: 'success' });
	  }
	},
    pickOrder(t) {
      this.selTable = t;
      if (this.pending[t]) this.cart = JSON.parse(JSON.stringify(this.pending[t].items));
      this.currentTab = 'order';
      uni.showToast({ title: '已载入' + t + '号桌挂单', icon: 'none', duration: 1500 });
    },
    clearPending(t) {
      uni.showModal({
        title: '确认清空',
        content: '确定清空' + t + '号桌的挂单？此操作不可恢复。',
        success: (r) => {
          if (r.confirm) {
            delete this.pending[t];
            savePending(this.pending);
            this.pending = { ...this.pending };
            if (this.selTable === t) this.cart = [];
            uni.showToast({ title: '已清空', icon: 'success' });
          }
        }
      });
    },
    cancelOrder(o) {
      uni.showModal({
        title: '确认撤销订单',
        content: '撤销' + o.orderNo + '？库存将恢复。',
        success: (r) => {
          if (r.confirm) {
            const prods = getProducts();
            o.items.forEach(item => {
              const pi = prods.findIndex(p => p.id === item.productId);
              if (pi >= 0 && !prods[pi].noStock) prods[pi].stock += item.quantity;
            });
            saveProducts(prods);
            this.products = prods;
            const idx = this.orders.findIndex(x => x.id === o.id);
            if (idx >= 0) {
              this.$set(this.orders, idx, { ...o, status: 'cancelled' });
              saveOrders(this.orders);
            }
            uni.showToast({ title: '已撤销', icon: 'success' });
          }
        }
      });
    },
	deleteOrder(o) {
		uni.showModal({
			title: '确认删除订单',
			content: '确定删除订单 ' + o.orderNo + '？\n此操作将永久移除记录且不会恢复库存！',
			confirmColor: '#D84315',
			success: (r) => {
				if (r.confirm) {
					this.orders = this.orders.filter(x => x.id !== o.id);
					saveOrders(this.orders);
					uni.showToast({ title: '已删除', icon: 'success' });
					if (this.currentTab === 'report') this.calcReport();
				}
			}
		});
	},

    // ========== 商品管理 ==========
    countByCategory(id) { return this.products.filter(p => p.categoryId === id).length; },
    openCatForm(c) {
      this.editCat = c || null;
      this.catForm = { name: c ? c.name : '' };
      this.showCatModal = true;
    },
    saveCat() {
      const name = this.catForm.name.trim();
      if (!name) { uni.showToast({ title: '请输入分类名称', icon: 'none' }); return; }
      if (this.categories.some(c => c.name === name && (!this.editCat || c.id !== this.editCat.id))) {
        uni.showToast({ title: '分类名称已存在', icon: 'none' }); return;
      }
      if (this.editCat) {
        const idx = this.categories.findIndex(c => c.id === this.editCat.id);
        if (idx >= 0) this.$set(this.categories, idx, { ...this.categories[idx], name });
      } else {
        this.categories.push({ id: genId(), name, sort: this.categories.length + 1 });
      }
      saveCategories(this.categories);
      this.showCatModal = false;
      uni.showToast({ title: '保存成功', icon: 'success' });
    },
    delCat(c) {
      const hasP = this.products.some(p => p.categoryId === c.id);
      uni.showModal({
        title: '确认删除分类',
        content: '删除「' + c.name + '」？' + (hasP ? '\n该分类下有商品，将变为未分类。' : ''),
        success: (r) => {
          if (r.confirm) {
            this.categories = this.categories.filter(x => x.id !== c.id);
            saveCategories(this.categories);
            if (hasP) {
              this.products.forEach(p => { if (p.categoryId === c.id) p.categoryId = ''; });
              saveProducts(this.products);
            }
            if (this.prodFilterCat === c.id) this.prodFilterCat = '';
            uni.showToast({ title: '已删除', icon: 'success' });
          }
        }
      });
    },
    openProdForm(p) { this.editProd = p || null; this.showProdModal = true; },
    saveProd(formData) {
      if (this.editProd) {
        const idx = this.products.findIndex(p => p.id === this.editProd.id);
        if (idx >= 0) this.$set(this.products, idx, { ...this.products[idx], ...formData });
      } else {
        this.products.push({ id: genId(), ...formData, status: 1 });
      }
      saveProducts(this.products);
      this.showProdModal = false;
      uni.showToast({ title: '保存成功', icon: 'success' });
    },
    toggleStatus(p) {
      const idx = this.products.findIndex(x => x.id === p.id);
      this.$set(this.products, idx, { ...p, status: p.status ? 0 : 1 });
      saveProducts(this.products);
    },
    delProd(p) {
      uni.showModal({
        title: '确认删除商品',
        content: '确定删除「' + p.name + '」？此操作不可恢复。',
        success: (r) => {
          if (r.confirm) {
            this.products = this.products.filter(x => x.id !== p.id);
            saveProducts(this.products);
            uni.showToast({ title: '已删除', icon: 'success' });
          }
        }
      });
    },

    // ========== 报表 ==========
    changeReportDay(d) {
      const dt = new Date(this.reportDate);
      dt.setDate(dt.getDate() + d);
      this.reportDate = dateStr(dt);
      this.calcReport();
    },
    reportGoToday() { this.reportDate = dateStr(); this.calcReport(); },
    reportGoYesterday() {
      const d = new Date(); d.setDate(d.getDate() - 1);
      this.reportDate = dateStr(d); this.calcReport();
    },
    calcReport() {
      const cur = this.reportDate;
      const dCur = new Date(cur);
      const dYes = new Date(dCur); dYes.setDate(dYes.getDate() - 1);
      const dWeek = new Date(dCur); dWeek.setDate(dWeek.getDate() - 7);
      const yesStr = dateStr(dYes);
      const weekStr = dateStr(dWeek);

      const completed = this.orders.filter(o => o.status === 'completed');
      const todayList = completed.filter(o => o.createTime && o.createTime.startsWith(cur));
      const yesList = completed.filter(o => o.createTime && o.createTime.startsWith(yesStr));
      const weekList = completed.filter(o => o.createTime && o.createTime.startsWith(weekStr));

      this.rptTodayOrders = this.orders.filter(o => o.createTime && o.createTime.startsWith(cur));
      this.rptToday = this.sumOrders(todayList);
      this.rptYesterday = this.sumOrders(yesList);
      this.rptLastWeek = this.sumOrders(weekList);
      this.hotProducts = this.calcHot(todayList);

      // 计算竖向时段分布
      this.timeSlots = this.calcTimeSlots(todayList);
    },
    sumOrders(list) { return { count: list.length, amount: list.reduce((s, o) => s + o.totalAmount, 0) }; },
    calcHot(list) {
      const map = {};
      list.forEach(o => {
        o.items.forEach(i => {
          if (!map[i.name]) map[i.name] = { name: i.name, quantity: 0, amount: 0 };
          map[i.name].quantity += i.quantity;
          map[i.name].amount += i.price * i.quantity;
        });
      });
      const arr = Object.values(map).sort((a, b) => b.quantity - a.quantity).slice(0, 9);
      const maxQ = arr.length > 0 ? arr[0].quantity : 1;
      arr.forEach(a => a.pct = (a.quantity / maxQ * 100));
      return arr;
    },

	// 时段（0-8点一段；8点开始每两小时）
	calcTimeSlots(list) {
	  const slots = [
		{ label: '00:00-07:59', range: { from: 0, to: 8 }, count: 0, amount: 0 } 
	  ];
	  
	  for (let h = 8; h < 24; h += 2) {
		const start = h;
		const end = h + 2;
		const endLabel = end === 24 ? '24:00' : `${String(end).padStart(2, '0')}:59`;
		
		slots.push({
		  label: `${String(start).padStart(2, '0')}:00-${endLabel}`,
		  range: { from: start, to: end }, // [from, to)
		  count: 0,
		  amount: 0
		});
	  }

	  const hourCounts = new Array(24).fill(0);
	  const hourAmounts = new Array(24).fill(0); // 增加金额数组
	  
	  list.forEach(o => {
		if (!o.createTime) return;
		const hh = parseInt(o.createTime.slice(11, 13));
		if (!Number.isNaN(hh)) {
		    hourCounts[hh] += 1;
		    hourAmounts[hh] += o.totalAmount; // 累加该小时的金额
		}
	  });

	  slots.forEach(slot => {
		const { from, to } = slot.range;
		let c = 0;
		let a = 0;
		for (let h = from; h < to; h++) {
		  c += hourCounts[h];
		  a += hourAmounts[h]; // 合并该时段的金额
		}
		slot.count = c;
		slot.amount = a;
	  });

	  const max = Math.max(...slots.map(s => s.count), 1);
	  return slots.map(s => ({
		label: s.label,
		count: s.count,
		amount: s.amount, // 输出金额
		pct: s.count / max * 100 // 进度条依然按照单量比例显示
	  }));
	},

	clearAllOrders() {
	  if (this.rptTodayOrders.length === 0) {
		uni.showToast({ title: '暂无订单可清空', icon: 'none' });
		return;
	  }
	  uni.showModal({
		title: '高危操作确认',
		content: `确定要清空 ${this.reportDate} 的所有 ${this.rptTodayOrders.length} 条订单记录吗？\n此操作不可恢复，且不会恢复库存！`,
		confirmColor: '#D84315',
		success: (res) => {
		  if (res.confirm) {
			const keptOrders = this.orders.filter(o => !o.createTime.startsWith(this.reportDate));
			this.orders = keptOrders;
			saveOrders(keptOrders);
			
			this.calcReport();
			
			uni.showToast({ title: '已清空当日订单', icon: 'success' });
		  }
		}
	  });
	},

	doExport() {
	  uni.showModal({
		title: '确认导出',
		content: `确定导出 ${this.reportDate} 的 ${this.rptTodayOrders.length} 条订单记录为CSV文件吗？`,
		confirmText: '导出',
		cancelText: '取消',
		success: (res) => {
		  if (!res.confirm) return;
		  
		  if (this.rptTodayOrders.length === 0) { 
			uni.showToast({ title: '暂无数据可导出', icon: 'none' }); 
			return; 
		  }
		  let csv = '订单号，桌号，状态，下单时间，商品明细，合计金额\n';
		  this.rptTodayOrders.forEach(o => {
			const items = o.items.map(i => i.name + '×' + i.quantity).join('; ');
			const status = o.status === 'completed' ? '已完成' : '已取消';
			csv += `${o.orderNo},${o.tableNo}桌，${status},${o.createTime},"${items}",${o.totalAmount.toFixed(2)}\n`;
		  });
		  csv += `\n汇总\n日期，${this.reportDate}\n`;
		  csv += `有效订单数，${this.rptToday.count}\n`;
		  csv += `总销售额，${this.rptToday.amount.toFixed(2)}\n`;
		  csv += `客单价，${this.rptToday.count ? (this.rptToday.amount / this.rptToday.count).toFixed(2) : '0'}\n`;
		  csv += '\n热销排行\n排名，商品，销量，销售额\n';
		  this.hotProducts.forEach((p, i) => { 
			csv += `${i + 1},${p.name},${p.quantity},${p.amount.toFixed(2)}\n`; 
		  });
		  exportCSV(csv, '营业报表_' + this.reportDate + '.csv');
		  
		  uni.showToast({ 
			title: '导出成功', 
			icon: 'success',
			duration: 2000 
		  });
		}
	  });
	},

    // ========== 闭店 ==========
    closeShop() { this.showCloseModal = true; },
	doCloseShop() {
		  this.pending = {};
		  savePending({});
		  this.cart = [];
		  this.selTable = 1;
		  this.showCloseModal = false;
		  uni.showToast({ 
			title: '已闭店，即将退出系统', 
			icon: 'success',
			duration: 1500
		  });
		  setTimeout(() => {
			// #ifdef APP-PLUS
			plus.runtime.quit();
			// #endif
		  }, 1500);
		},
		
	goSettings() {
	  this.autoSaveCurrent();
	  uni.navigateTo({ url: '/pages/settings/settings' });
	},

	async doPrintPark(orderData, printerCfg) {
	  uni.showLoading({ title: '正在打印...' });
	  try {
		const cmds = buildParkReceipt(orderData, printerCfg);
		await connectAndPrint(printerCfg.address, cmds);
		uni.hideLoading();
		uni.showToast({ title: '打印成功', icon: 'success' });
	  } catch (e) {
		uni.hideLoading();
		uni.showToast({ title: '打印失败: ' + (e.message || ''), icon: 'none', duration: 3000 });
	  }
	},
  }
};
</script>

<style scoped>
/* 关键：统一 box-sizing，防止 gap/calc/ padding 引发溢出 */
.page-root, .page-root * { box-sizing: border-box; }

/* ===== 根布局 ===== */
.page-root {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: #ECEFF1;
  position: fixed;
  top: 0;
  left: 0;
}

/* ===== 导航 ===== */
.nav-bar {
  display: flex; align-items: center; height: 48rpx;
  background: linear-gradient(135deg, #D84315 0%, #BF360C 100%);
  padding: 0 12rpx; flex-shrink: 0; z-index: 100; gap: 3rpx;
}
.nav-left { display: flex; align-items: center; gap: 8rpx; margin-right: 18rpx; flex-shrink: 0; }
.nav-logo { font-size: 24rpx; }
.nav-title { color: #fff; font-size: 18rpx; font-weight: bold; white-space: nowrap; }
.nav-center { display: flex; gap: 4rpx; flex: 1; }
.nav-tab {
  color: rgba(255,255,255,.8); font-size: 15rpx; padding: 4rpx 8rpx; background: rgba(255,255,255,.1);
  border-radius: 12rpx; transition: all .2s; white-space: nowrap;
}
.nav-tab.active { background: rgba(255,255,255,.25); color: #fff; font-weight: bold; }
.nav-right { display: flex; align-items: center; gap: 6rpx; flex-shrink: 0; margin-left: 6rpx}
.nav-datetime { display: flex; align-items: center; gap: 4rpx; color: rgba(255,255,255,.85); }
.nav-date { font-size: 15rpx; }
.nav-week { font-size: 15rpx; opacity: .8; }
.nav-clock { font-size: 18rpx; font-weight: bold; color: #fff; margin-right: 3rpx;}
.setting-btn {
  display: flex; align-items: center; gap: 4rpx; padding: 4rpx 8rpx;
  background: rgba(0,0,0,.2); border-radius: 12rpx; border: 1px solid rgba(255,255,255,.3);
  cursor: pointer; transition: all 0.2s;
}
.setting-text { font-size: 13rpx; color: rgba(255,255,255,.9); }

.close-btn {
  display: flex; align-items: center; gap: 4rpx; padding: 4rpx 8rpx;
  background: rgba(0,0,0,.2); border-radius: 12rpx; border: 1px solid rgba(255,255,255,.3);
}
.close-icon { font-size: 13rpx; color: #FF8A80; }
.close-text { font-size: 13rpx; color: rgba(255,255,255,.9); }

/* ===== 主体 ===== */
.main-body {
  display: flex; flex: 1; overflow: hidden; min-height: 0;
}

/* ===== 点餐-左侧 ===== */
.left-area {
  flex: 1; display: flex; flex-direction: column; overflow: hidden; min-width: 0;
}
.category-bar {
  flex-shrink: 0; background: #fff; border-bottom: 1px solid #E0E0E0;
}
.cat-scroll { white-space: nowrap; width: 100%; }
.cat-list { display: flex; padding: 8rpx 12rpx; gap: 6rpx; }
.cat-item {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 4rpx 12rpx; border-radius: 20rpx; font-size: 14rpx;
  color: #666; background: #F5F5F5; white-space: nowrap; flex-shrink: 0;
}
.cat-item.active { background: #ffe5c4; color: #D84315; font-weight: bold; box-shadow: 0 2rpx 8rpx rgba(216, 67, 21, 0.17);}
.product-scroll-wrap { flex: 1; overflow: hidden; min-height: 0; }

/* ===== 点餐-右侧 ===== */
.right-area {
  width: 280rpx; flex-shrink: 0; display: flex; flex-direction: column;
  background: #fff; border-left: 1px solid #E0E0E0; overflow: hidden;
}

/* ===== 商品管理-左侧分类面板 ===== */
.side-panel {
  width: 200rpx; flex-shrink: 0; background: #fff;
  border-right: 1px solid #E0E0E0;
  display: flex; flex-direction: column; overflow: hidden;
}
.sp-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 8rpx 12rpx; border-bottom: 1px solid #F0F0F0; flex-shrink: 0;
}
.sp-title { font-size: 14rpx; font-weight: bold; }
.sp-add-btn {
  font-size: 13rpx; color: #D84315; font-weight: bold;
  padding: 4rpx 12rpx; background: #FFF3E0; border-radius: 14rpx;
}
.sp-list { flex: 1; overflow: hidden; }
.sp-filter-section { border-bottom: 1.2px solid #eeeeee; }
.sp-filter-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12rpx; cursor: pointer;
}
.sp-filter-item.active { background: #FFF3E0; }
.sp-filter-item.active .sfi-name { color: #D84315; font-weight: bold; }
.sfi-name { font-size: 14rpx; }
.sfi-count { font-size: 12rpx; color: #999; }
.sp-item {
  display: flex; align-items: center; padding: 7rpx 12rpx;
  border-bottom: 1.2px solid #F0F0F0; gap: 6rpx;
}
.sp-item-active { background: #FFF3E0; }
.sp-item-active .spi-name { color: #D84315; font-weight: bold; }
.spi-name { flex: 1; font-size: 14rpx; font-weight: 500; }
.spi-count { font-size: 12rpx; color: #999; }
.spi-acts { display: flex; gap: 4rpx; }
.spi-btn {
  width: 26rpx; height: 26rpx; border-radius: 8rpx;
  display: flex; align-items: center; justify-content: center; font-size: 13rpx;
}
.spi-btn.edit { background: #E3F2FD; color: #1565C0; }
.spi-btn.del { background: #FFEBEE; color: #C62828; }
.sp-empty { text-align: center; color: #ccc; padding: 30rpx 0; font-size: 14rpx; }

/* ===== 商品管理-右侧 ===== */
.content-panel { flex: 1; display: flex; flex-direction: column; overflow: hidden; min-width: 0; }

/* ===== 订单管理-上下布局 ===== */
.orders-vertical { flex-direction: column ;}
.tab-topbar {
  display: flex; align-items: center; gap: 12rpx; padding: 10rpx 14rpx;
  background: #fff; border-bottom: 1px solid #E0E0E0; flex-shrink: 0;
}
.tt-item {
  display: flex; align-items: center; gap: 8rpx; padding: 4rpx 16rpx; border-radius: 10rpx;
  font-size: 14rpx; color: #666; background: #F5F5F5; position: relative; cursor: pointer;
  transition: all 0.2s;
}
.tt-item.active { background: #ffefdc; color: #D84315; font-weight: bold; box-shadow: 0 2rpx 8rpx rgba(216, 67, 21, 0.2);}
.tt-icon { font-size: 18rpx;}
.tt-label { font-size: 14rpx;}
.tt-badge {
  position: absolute; top: -6rpx; right: -6rpx; min-width: 20rpx; height: 20rpx;
  border-radius: 12rpx; background: #F44336; color: #fff; font-size: 12rpx; font-weight: bold;
  display: flex; align-items: center; justify-content: center; padding: 0 6rpx;
  box-shadow: 0 2rpx 4rpx rgba(244, 67, 54, 0.3);
}
.order-content-v { flex: 1; display: flex; flex-direction: column; overflow: hidden; min-height: 0; background: #ECEFF1;}
.order-inner-v { width: 100%; height: 100%; overflow: hidden;}

/* ===== 报表部分 ===== */
.report-wrapper { display: flex; flex-direction: column; width: 100%; height: 100%; }
.report-topbar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 5rpx 20rpx; background: #fff; border-bottom: 1px solid #E0E0E0;
  flex-shrink: 0; min-height: 54rpx;
}
.rt-left { display: flex; align-items: center; gap: 16rpx; }
.rt-date-nav {
  display: flex; align-items: center; gap: 6rpx;
  background: #f0f0f0; border-radius: 8rpx; padding: 4rpx;
}
.rdn-btn {
  width: 28rpx; height: 28rpx; background: #fff; border-radius: 6rpx;
  display: flex; align-items: center; justify-content: center;
  font-size: 14rpx; color: #666; font-weight: bold; transition: all 0.2s ease;
  box-shadow: 0 1px 3rpx rgba(0,0,0,.08); cursor: pointer;
}
.rdn-btn:active { transform: scale(0.96); background: #dddddd;}

.rdn-date {
  font-size: 14rpx; font-weight: bold; color: #333;
  min-width: 110rpx; text-align: center; padding: 0 6rpx;
}
.rt-quick { display: flex; gap: 8rpx; }
.rq-btn {
  padding: 6rpx 14rpx; background: #f0f0f0; font-weight: 500;
  border-radius: 6rpx; font-size: 13rpx; color: #555; cursor: pointer; transition: all 0.2s ease;
}
.rq-btn:active { transform: scale(0.96); background: #dddddd;}

.rt-right { display: flex; gap: 8rpx; }
.clear-btn {
  display: flex; align-items: center; gap: 6rpx;
  padding: 4rpx 8rpx; background: #FFEBEE; color: #C62828;
  border-radius: 8rpx; border: 1px solid #e6b6ad;
  font-size: 12rpx; font-weight: bold; cursor: pointer;
}
.export-btn {
  display: flex; align-items: center; gap: 6rpx;
  padding: 4rpx 8rpx; background: #E8F5E9; color: #2E7D32;
  border-radius: 8rpx; border: 1px solid #C8E6C9;
  font-size: 12rpx; font-weight: bold; cursor: pointer;
}
.ep-icon { font-size: 15rpx; }

.report-content { flex: 1; padding: 16rpx; overflow: hidden; background: #ECEFF1; }

.charts-row { display: flex; gap: 14rpx; margin-top: 14rpx; flex-wrap: wrap; }
.chart-card {
  flex: 1 1 300rpx; 
  background: #fff; border-radius: 12rpx; padding: 16rpx 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,.1); min-width: 0; overflow: hidden;
}
.card-title { font-size: 15rpx; font-weight: bold; display: block; margin-bottom: 8rpx; }

/* 竖向时段列表 */
.slot-list { display: flex; flex-direction: column; gap: 4rpx; }
.slot-row { display: flex; align-items: center; gap: 6rpx; padding: 1rpx 0; min-width: 0; }
.slot-rank {
  width: 20rpx; height: 20rpx; border-radius: 50%;
  background: #E3F2FD; color: #1565C0; font-size: 12rpx; font-weight: bold;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.slot-label { width: 80rpx; flex-shrink: 0; font-size: 14rpx; color: #555; font-weight: 400; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;}
.slot-bar-wrap { flex: 1; height: 16rpx; background: #F5F5F5; border-radius: 8rpx; overflow: hidden; min-width: 0; }
.slot-bar { height: 100%; background: linear-gradient(90deg, #64B5F6, #1565C0); border-radius: 8rpx; transition: width 0.5s ease;}
.slot-count { width: 25rpx; flex-shrink: 0; text-align: right; font-size: 14rpx; color: #666;}
.slot-amt { width: 60rpx; flex-shrink: 0; text-align: right; font-size: 14rpx; color: #D84315; font-weight: bold; }

.hot-list { display: flex; flex-direction: column; gap: 4rpx; }
.hot-row { display: flex; align-items: center; gap: 4rpx; padding: 1rpx 0; min-width: 0; }
.hot-rank {
  width: 20rpx; height: 20rpx; border-radius: 50%;
  background: #F0F0F0; color: #666; font-size: 12rpx; font-weight: bold;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.hot-rank.top { background: #FF8A65; color: #fff; }
.hot-name {
  width: 70rpx; font-size: 13rpx; overflow: hidden; text-overflow: ellipsis;
  white-space: nowrap; flex-shrink: 0;
}
.hot-bar-wrap { flex: 1; height: 16rpx; background: #F5F5F5; border-radius: 8rpx; overflow: hidden; min-width: 0; }
.hot-bar { height: 100%; background: linear-gradient(90deg, #FF8A65, #D84315); border-radius: 8rpx; }
.hot-qty { width: 40rpx; font-size: 14rpx; color: #666; text-align: right; flex-shrink: 0; }
.hot-amt { width: 60rpx; font-size: 14rpx; color: #D84315; font-weight: bold; text-align: right; flex-shrink: 0; }
.empty-s { text-align: center; color: #bbb; padding: 30rpx 0; font-size: 14rpx; }

.detail-card {
  background: #fff; border-radius: 12rpx; padding: 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,.1); margin-top: 14rpx; overflow: hidden;
}
.detail-table { width: 100%; overflow: hidden; }
.dth {
  display: flex; align-items: center; padding: 4rpx 0;
  border-bottom: 2rpx solid #E0E0E0; font-size: 12rpx; color: #999; font-weight: bold;
}
.dtr {
  display: flex; align-items: center; padding: 8rpx 0;
  border-bottom: 1px solid #F5F5F5; font-size: 13rpx;
}
.dtc { padding: 0 4rpx; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.c1 { width: 85rpx; flex-shrink: 0; }
.c2 { width: 40rpx; flex-shrink: 0; }
.c3 { width: 50rpx; flex-shrink: 0; }
.c4 { width: 60rpx; flex-shrink: 0; }
.c5 { flex: 1; min-width: 0; }
.c6 { width: 70rpx; flex-shrink: 0; text-align: right; }
.st { font-size: 11rpx; padding: 2rpx 8rpx; border-radius: 8rpx; }
.st.completed { background: #E8F5E9; color: #2E7D32; }
.st.cancelled { background: #FFEBEE; color: #C62828; }
.detail-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #666; }
.amt-text { color: #D84315; font-weight: bold; }

/* ===== 弹窗公共 ===== */
.modal-mask {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,.5); display: flex; align-items: center;
  justify-content: center; z-index: 999;
}

/* ===== 结算确认弹窗样式 ===== */
.settle-card {
  width: 380rpx;
  max-width: 92vw;
  height: 80vh; 
  max-height: 800rpx;
  background: #fff;
  border-radius: 12rpx;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 12rpx 40rpx rgba(0,0,0,0.25);
}

.animated-zoom { animation: zoomIn 0.2s ease-out forwards; }
@keyframes zoomIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }

.sc-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10rpx 20rpx 5rpx;
  background: #fff;
  border-bottom: 1px solid #F0F0F0;
  flex-shrink: 0;
}
.sc-h-left { display: flex; align-items: center; gap: 10rpx; }
.sc-title { font-size: 18rpx; font-weight: 800; color: #333; }
.sc-table-tag {
  background: #E8F5E9; padding: 3rpx 8rpx; border-radius: 4rpx;
  color: #2E7D32; font-weight: bold; font-size: 14rpx;
}

.sc-h-right { display: flex; align-items: center; gap: 12rpx; }
.sc-time { font-size: 13rpx; color: #999; font-family: sans-serif; }
.sc-close {
  width: 32rpx; height: 32rpx; border-radius: 50%; background: #FFEBEE;
  color: #C62828; display: flex; align-items: center; justify-content: center;
  font-size: 16rpx; cursor: pointer;
}

.sc-list-head {
  display: flex; padding: 4rpx 20rpx;
  background: #f7f7f7; border-bottom: 1.2px solid #eee;
  flex-shrink: 0;
}
.lh-col { font-size: 12rpx; color: #888; font-weight: bold; }

.c-name  { flex: 1; min-width: 0; }
.c-price { width: 70rpx; text-align: right; }
.c-qty   { width: 50rpx; text-align: center; }
.c-amt   { width: 80rpx; text-align: right; }

.sc-list-body {
  flex: 1; min-height: 0; 
  padding: 0 20rpx; background: #fff;
}
.sc-item-row {
  display: flex; align-items: center;
  padding: 6rpx 0; 
  border-bottom: 1.2px dashed #eeeeee;
}
.td { font-size: 14rpx; color: #333; }
.td.c-name  { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.td.c-price { color: #999; font-size: 13rpx; }
.td.c-qty   { color: #333; font-weight: bold; }
.td.c-amt   { color: #D84315; font-weight: bold; font-size: 14rpx; }

.sc-empty { padding: 40rpx 0; text-align: center; color: #ccc; font-size: 13rpx; }

.sc-footer {
  padding: 6rpx 20rpx 16rpx;
  background: #fff;
  border-top: 1px solid #E0E0E0;
  flex-shrink: 0;
  display: flex; flex-direction: column; gap: 8rpx;
  box-shadow: 0 -4rpx 12rpx rgba(0,0,0,0.03);
}

.sc-summary-line {
  display: flex; align-items: flex-end; justify-content: space-between;
}
.sc-sum-left { display: flex; align-items: baseline; gap: 4rpx; }
.sc-sum-left .label { font-size: 13rpx; color: #666; }
.sc-sum-left .val-qty { font-size: 18rpx; font-weight: bold; color: #333; }

.sc-sum-right { display: flex; align-items: baseline; }
.sc-sum-right .label { font-size: 14rpx; color: #333; font-weight: bold; margin-right: 6rpx; }
.sc-sum-right .val-symbol { font-size: 16rpx; color: #D84315; font-weight: bold; margin-right: 2rpx; }
.sc-sum-right .val-total { font-size: 30rpx; color: #D84315; font-weight: 800; line-height: 1; font-family: sans-serif; }

.sc-actions { display: flex; gap: 12rpx; }
.sc-btn {
  flex: 1; height: 36rpx; border-radius: 8rpx;
  display: flex; align-items: center; justify-content: center;
  font-size: 16rpx; font-weight: bold; cursor: pointer;
}
.sc-btn.cancel { background: #F5F5F5; color: #666; border: 1px solid #E0E0E0; }
.sc-btn.confirm {
  background: linear-gradient(135deg, #FF7043 0%, #D84315 100%);
  color: #fff;
  box-shadow: 0 4rpx 10rpx rgba(216, 67, 21, 0.3);
}
.sc-btn:active { opacity: 0.9; transform: scale(0.99); }

/* ===== 闭店弹窗 ===== */
.close-card {
  width: 440rpx; max-width: 90vw; background: #fff; border-radius: 16rpx; overflow: hidden;
}
.cc-header { display: flex; align-items: center; gap: 10rpx; padding: 20rpx 24rpx 12rpx; }
.cc-icon { font-size: 24rpx; }
.cc-title { font-size: 20rpx; font-weight: bold; color: #C62828; }
.cc-body { padding: 0 24rpx 16rpx; }
.cc-desc { font-size: 14rpx; color: #666; display: block; margin-bottom: 10rpx; }
.cc-list { display: flex; flex-direction: column; gap: 6rpx; }
.cc-item { font-size: 14rpx; color: #555; }
.cc-warn {
  margin-top: 12rpx; padding: 10rpx 14rpx; background: #FFF3E0;
  border-radius: 8rpx; font-size: 14rpx; color: #E65100; font-weight: bold;
}
.cc-actions { display: flex; gap: 12rpx; padding: 0 24rpx 20rpx; }

/* ===== 分类编辑弹窗 ===== */
.form-card {
  background: #fff; border-radius: 16rpx; overflow: hidden;
  max-height: 90vh; display: flex; flex-direction: column; max-width: 90vw;
}
.fc-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10rpx 20rpx; border-bottom: 1px solid #F0F0F0; flex-shrink: 0;
}
.fc-title { font-size: 15rpx; font-weight: bold; }
.fc-close {
  width: 32rpx; height: 32rpx; border-radius: 50%; background: #FFEBEE;
  display: flex; align-items: center; justify-content: center;
  font-size: 16rpx; color: #C62828;
}
.fc-body { padding: 12rpx 24rpx; overflow-y: auto; }
.fc-footer {
  display: flex; gap: 12rpx; padding: 16rpx 24rpx;
  border-top: 1px solid #F0F0F0; flex-shrink: 0;
}
.fc-btn {
  flex: 1; height: 36rpx; border-radius: 10rpx;
  display: flex; align-items: center; justify-content: center;
  font-size: 15rpx; font-weight: bold;
}
.fc-btn.cancel { background: #F5F5F5; color: #666; }
.fc-btn.confirm { background: #D84315; color: #fff; }
.field { display: flex; flex-direction: column; gap: 6rpx; }
.field-label { font-size: 14rpx; color: #555; font-weight: bold; }
.field-input {
  height: 36rpx; border: 1px solid #E0E0E0; border-radius: 10rpx;
  padding: 0 14rpx; font-size: 14rpx; background: #FAFAFA;
}

</style>