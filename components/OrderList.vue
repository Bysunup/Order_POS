<template>
  <view class="order-list-root">
    <view class="content-header">
      <text class="ch-title">订单历史</text>
      <view class="ch-filters">
        <view class="ch-filter-item">
          <picker mode="date" @change="filterDate = $event.detail.value">
            <view class="date-picker-btn">📅 {{ filterDate || '全部日期' }}</view>
          </picker>
          <text v-if="filterDate" class="clear-filter" @click="filterDate = ''">✕</text>
        </view>
        <view class="search-wrap">
          <text class="search-icon">🔍 </text>
          <input class="search-input" v-model="searchKey" placeholder="订单号/桌号" />
        </view>
      </view>
    </view>
    <scroll-view scroll-y class="content-scroll" :bounces="false" :show-scrollbar="false">
      <view v-if="displayOrders.length === 0" class="empty-block">
        <text class="eb-icon">📋</text>
        <text class="eb-text">暂无订单记录</text>
      </view>
      <view class="order-items">
        <view v-for="o in displayOrders" :key="o.id" class="order-row" @click="toggleDetail(o.id)">
          <view class="or-main">
            <view class="or-info-top">
              <text class="or-no">单号: {{ o.orderNo }}</text>
              <view class="or-table-tag">{{ o.tableNo }}桌</view>
              <view :class="['or-status', o.status]">
                {{ o.status === 'completed' ? '已完成' : '已取消' }}
              </view>
            </view>
            <view class="or-info-bottom">
              <text class="or-time">{{ o.createTime }}</text>
              <view class="or-amt-wrap">
                <text class="or-amount">¥{{ o.totalAmount.toFixed(2) }}</text>
                <text class="or-arrow">{{ selectedOrder === o.id ? '▲' : '▼' }}</text>
              </view>
            </view>
          </view>
          <view v-if="selectedOrder === o.id" class="or-detail" @click.stop="">
            <view class="ord-items">
              <view v-for="item in o.items" :key="item.productId" class="ord-item">
                <text class="ordi-name">{{ item.name }}</text>
                <text class="ordi-price">¥{{ item.price }}</text>
                <text class="ordi-qty">×{{ item.quantity }}</text>
                <text class="ordi-amt">¥{{ (item.price * item.quantity).toFixed(2) }}</text>
              </view>
            </view>
            <view class="ord-foot">
				<text class="ordf-total">合计：¥{{ o.totalAmount.toFixed(2) }}</text>
				<view v-if="o.status === 'completed'" class="ordf-actions">
					<view class="ordf-cancel" @click.stop="$emit('cancel', o)">撤销订单</view>
					<view class="ordf-delete" @click.stop="$emit('delete', o)">删除订单</view>
				</view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
export default {
  props: {
    orders: { type: Array, default: () => [] }
  },
  data() {
    return { searchKey: '', filterDate: '', selectedOrder: '' };
  },
  computed: {
    displayOrders() {
      let list = this.orders;
      if (this.filterDate) list = list.filter(o => o.createTime && o.createTime.startsWith(this.filterDate));
      if (this.searchKey) {
        const k = this.searchKey.toLowerCase();
        list = list.filter(o => o.orderNo.toLowerCase().includes(k) || String(o.tableNo).includes(k));
      }
      return list.slice(0, 200);
    }
  },
  methods: {
    toggleDetail(id) {
      this.selectedOrder = this.selectedOrder === id ? '' : id;
    }
  }
};
</script>

<style scoped>
* { box-sizing: border-box; } /* 强制包含内边距防止溢出 */
.order-list-root {
  width: 100%; height: 100%;
  display: flex; flex-direction: column; overflow: hidden;
}
.content-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 6rpx 20rpx; background: #fff; border-bottom: 1px solid #E0E0E0;
  flex-shrink: 0; flex-wrap: wrap; gap: 8rpx;
}
.ch-title { font-size: 15rpx; font-weight: bold; }
.ch-filters { display: flex; gap: 10rpx; align-items: center; }
.ch-filter-item { display: flex; align-items: center; gap: 4rpx; }
.date-picker-btn {
  padding: 6rpx 14rpx; background: #F5F5F5; border-radius: 100rpx; font-size: 12rpx; color: #333;
}
.clear-filter { font-size: 12rpx; color: #D84315; font-weight: bold; }
.search-wrap {
  display: flex; align-items: center; gap: 6rpx;
  background: #F3F4F6; border-radius: 100rpx; 
  padding: 0 12rpx; height: 26rpx;
  border: 1px solid transparent;
  transition: all 0.2s;
}
.search-wrap:focus-within {
  background: #FFFFFF;
  border-color: #E36338;
  box-shadow: 0 0 0 2rpx rgba(227, 99, 56, 0.1);
}
.search-icon { font-size: 14rpx; opacity: 0.5; }
.search-input { font-size: 11rpx; width: 140rpx; color: #374151; }
.content-scroll { flex: 1; padding: 12rpx 12rpx; overflow: hidden; }
.empty-block {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; padding: 60rpx 0; gap: 8rpx;
}
.eb-icon { font-size: 48rpx; }
.eb-text { font-size: 16rpx; color: #999; }

.order-items { display: flex; flex-direction: column; gap: 8rpx; padding-bottom: 30rpx; }
.order-row {
  background: #fff; border-radius: 10rpx; overflow: hidden;
  box-shadow: 0 1px 4rpx rgba(0,0,0,.04); width: 100%;
}
.or-main { display: flex; flex-direction: column; padding: 10rpx 14rpx 7rpx; gap: 3rpx; }
.or-info-top { display: flex; align-items: center; gap: 10rpx; flex-wrap: wrap; }
.or-no { font-size: 13rpx; font-weight: bold; flex: 1; min-width: 150rpx; }
.or-table-tag {
  font-size: 12rpx; padding: 2rpx 10rpx; background: #E3F2FD;
  color: #1565C0; border-radius: 10rpx;
}
.or-status { font-size: 12rpx; padding: 2rpx 10rpx; border-radius: 10rpx; }
.or-status.completed { background: #E8F5E9; color: #2E7D32; }
.or-status.cancelled { background: #FFEBEE; color: #C62828; }
.or-info-bottom { display: flex; align-items: center; justify-content: space-between; }
.or-time { font-size: 12rpx; color: #999; }
.or-amt-wrap { display: flex; align-items: center; gap: 6rpx; }
.or-amount { font-size: 16rpx; font-weight: bold; color: #D84315; }
.or-arrow { font-size: 12rpx; color: #ccc; padding-left: 4rpx; }

.or-detail { padding: 0 10rpx 10rpx; border-top: 1px dashed #E8E8E8; width: 100%; }
.ord-items { padding: 4rpx 0; width: 100%; }
.ord-item {
  display: flex; align-items: center; padding: 4rpx 0; 
  border-bottom: 1px solid #F8F8F8; width: 100%;
}
/* 限制商品名称长度，溢出变省略号 */
.ordi-name { 
  flex: 1; font-size: 12rpx; color: #333;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; 
  padding-right: 8rpx;
}
.ordi-price { width: 45rpx; font-size: 12rpx; color: #666; flex-shrink: 0; }
.ordi-qty { width: 35rpx; font-size: 12rpx; color: #888; text-align: center; flex-shrink: 0; }
.ordi-amt { width: 65rpx; text-align: right; font-size: 14rpx; color: #D84315; font-weight: bold; flex-shrink: 0; }

.ord-foot {
    display: flex; justify-content: space-between; align-items: center; padding-top: 0rpx;
}
.ordf-total { font-size: 15rpx; font-weight: bold; color: #D84315; }
.ordf-actions { display: flex; gap: 10rpx; align-items: center;}
.ordf-cancel {
  padding: 5rpx 12rpx; background: #FFEBEE; color: #C62828;
  border-radius: 6rpx; font-size: 12rpx; font-weight: bold;
}
.ordf-delete {
    padding: 5rpx 12rpx; background: #F5F5F5; color: #666;
    border-radius: 6rpx; font-size: 12rpx; font-weight: bold;
}
</style>