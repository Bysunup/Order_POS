<template>
  <view class="pending-list-root">
    <view class="content-header">
      <text class="ch-title">当前挂单 ({{ pendingCount }}桌)</text>
    </view>
    <scroll-view scroll-y class="content-scroll" :bounces="false" :show-scrollbar="false">
      <view v-if="pendingCount === 0" class="empty-block">
        <text class="eb-icon">📭</text>
        <text class="eb-text">暂无挂单</text>
        <text class="eb-sub">在点餐页面下单后挂单会显示在这里</text>
      </view>
      <view class="pending-cards">
        <view v-for="t in sortedTables" :key="t" class="pend-card">
          <view class="pc-header">
            <view class="pc-table-badge">{{ t }}号桌</view>
            <text class="pc-time">{{ pending[t].createTime }}</text>
          </view>
          
          <!-- 中间滚动区域 -->
          <scroll-view scroll-y class="pc-items-scroll">
            <view class="pc-items">
              <view v-for="item in pending[t].items" :key="item.productId" class="pci-row">
                <text class="pci-name">{{ item.name }}</text>
                <text class="pci-qty">×{{ item.quantity }}</text>
                <text class="pci-amt">¥{{ (item.price * item.quantity).toFixed(2) }}</text>
              </view>
            </view>
          </scroll-view>

          <!-- 底部操作栏 -->
          <view class="pc-footer">
            <view class="pc-total">
              <text class="pct-label">合计</text>
              <text class="pct-amount">¥{{ pending[t].totalAmount.toFixed(2) }}</text>
            </view>
            <view class="pc-actions">
              <view class="pca-btn del" @click="$emit('clear', t)">
                <text>删除</text>
              </view>
              <view class="pca-btn edit" @click="$emit('pick', t)">
                <text>编辑</text>
              </view>
              <view class="pca-btn settle" @click="$emit('settle', t)">
                <text>结算</text>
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
    pending: { type: Object, default: () => ({}) }
  },
  computed: {
    pendingCount() { return Object.keys(this.pending).length; },
    sortedTables() { return Object.keys(this.pending).map(Number).sort((a, b) => a - b); }
  }
};
</script>

<style scoped>
.pending-list-root {
  width: 100%; height: 100%;
  display: flex; flex-direction: column; overflow: hidden;
}
.content-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 8rpx 20rpx; background: #fff; border-bottom: 1px solid #E0E0E0; flex-shrink: 0;
}
.ch-title { font-size: 15rpx; font-weight: bold; }
.content-scroll { flex: 1; padding: 12rpx 12rpx; overflow: hidden; box-sizing: border-box; }
.empty-block {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; padding: 60rpx 0; gap: 8rpx;
}
.eb-icon { font-size: 48rpx; }
.eb-text { font-size: 16rpx; color: #999; }
.eb-sub { font-size: 13rpx; color: #ccc; }

.pending-cards { 
  display: grid; 
  /* 关键：定义列模式 */
  /* repeat(auto-fill, minmax(220px, 1fr)) 的含义：
     1. 尽可能多地填充列 (auto-fill)
     2. 每列最小 220px
     3. 如果有剩余空间，所有列平分 (1fr) -> 这就是你要的自适应！
  */
  grid-template-columns: repeat(auto-fill, minmax(230rpx, 1fr)); 
  gap: 12rpx; 
  align-content: flex-start; 
}

.pend-card {
  height: 260rpx; 
  display: flex; 
  flex-direction: column; 
  background: #fff; 
  border-radius: 12rpx;
  box-shadow: 0 2rpx 10rpx rgba(0,0,0,.06); 
  overflow: hidden; 
}

.pc-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 6rpx 8rpx; 
  background: linear-gradient(135deg, #FFF3E0, #FFE0B2); 
  flex-shrink: 0; 
}
.pc-table-badge {
  font-size: 15rpx; font-weight: bold; color: #D84315;
  background: rgba(255,255,255,.7); padding: 4px 10px; border-radius: 20rpx;
}
.pc-time { font-size: 13px; color: #999; }

.pc-items-scroll {flex: 1;  overflow: hidden; }
.pc-items { padding: 4rpx 14rpx;  min-height: 100%; }

.pci-row {
  display: flex; align-items: center; padding: 5rpx 0;
  border-bottom: 1.2px dashed #F0F0F0;
}
/*.pci-row:last-child { border-bottom: none; }*/
.pci-name { flex: 1; font-size: 13rpx; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pci-qty { width: 45rpx; text-align: center; color: #888; font-size: 13rpx; }
.pci-amt { width: 65rpx; text-align: right; font-size: 13rpx; color: #D84315; font-weight: bold; }

.pc-footer {
  padding: 8rpx 8rpx; 
  border-top: 1.2rpx solid #F0F0F0;
  display: flex; align-items: center; justify-content: space-between; 
  background: #FAFAFA; 
  flex-shrink: 0; /* 底部高度固定，不压缩 */
}
.pc-total { display: flex; align-items: baseline; gap: 6rpx; }
.pct-label { font-size: 11rpx; color: #999; }
.pct-amount { font-size: 16rpx; font-weight: bold; color: #D84315; }
.pc-actions { display: flex; gap: 4rpx; }
.pca-btn {
  padding: 5rpx 6rpx; border-radius: 6rpx; font-size: 12rpx;
  font-weight: bold; display: flex; align-items: center; justify-content: center;
}
.pca-btn.edit { background: #E3F2FD; color: #1565C0; }
.pca-btn.settle { background: #D84315; color: #fff; }
.pca-btn.del { background: #FFEBEE; color: #C62828; }
</style>