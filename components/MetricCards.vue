<template>
  <view class="metric-row">
    <view class="metric-card">
      <view class="mc-top">
        <view class="mc-icon-wrap s1"><text class="mc-icon">📦</text></view>
        <view class="mc-data">
          <text class="mc-label">订单数</text>
          <text class="mc-value">{{ today.count }}</text>
        </view>
      </view>
      <view class="mc-divider"></view>
      <view class="mc-compare">
        <view class="cmp">
          <text class="cmp-label">较昨日</text>
          <text :class="['cmp-val', cmpClass(today.count, yesterday.count)]">
            {{ cmpText(today.count, yesterday.count) }}
          </text>
        </view>
        <view class="cmp">
          <text class="cmp-label">较上周</text>
          <text :class="['cmp-val', cmpClass(today.count, lastWeek.count)]">
            {{ cmpText(today.count, lastWeek.count) }}
          </text>
        </view>
      </view>
    </view>
    
    <view class="metric-card">
      <view class="mc-top">
        <view class="mc-icon-wrap s2"><text class="mc-icon">💰</text></view>
        <view class="mc-data">
          <text class="mc-label">销售额</text>
          <text class="mc-value">¥{{ today.amount.toFixed(2) }}</text>
        </view>
      </view>
      <view class="mc-divider"></view>
      <view class="mc-compare">
        <view class="cmp">
          <text class="cmp-label">较昨日</text>
          <text :class="['cmp-val', cmpClass(today.amount, yesterday.amount)]">
            {{ cmpText(today.amount, yesterday.amount) }}
          </text>
        </view>
        <view class="cmp">
          <text class="cmp-label">较上周</text>
          <text :class="['cmp-val', cmpClass(today.amount, lastWeek.amount)]">
            {{ cmpText(today.amount, lastWeek.amount) }}
          </text>
        </view>
      </view>
    </view>
    
    <view class="metric-card">
      <view class="mc-top">
        <view class="mc-icon-wrap s3"><text class="mc-icon">👤</text></view>
        <view class="mc-data">
          <text class="mc-label">客单价</text>
          <text class="mc-value">¥{{ today.count ? (today.amount / today.count).toFixed(2) : '0.00' }}</text>
        </view>
      </view>
      <view class="mc-divider"></view>
      <view class="mc-compare">
        <view class="cmp">
          <text class="cmp-label">较昨日</text>
          <text class="cmp-val neutral">
            ¥{{ yesterday.count ? (yesterday.amount / yesterday.count).toFixed(2) : '0.00' }}
          </text>
        </view>
        <view class="cmp">
          <text class="cmp-label">较上周</text>
          <text class="cmp-val neutral">
            ¥{{ lastWeek.count ? (lastWeek.amount / lastWeek.count).toFixed(2) : '0.00' }}
          </text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  props: {
    today: { type: Object, default: () => ({ count: 0, amount: 0 }) },
    yesterday: { type: Object, default: () => ({ count: 0, amount: 0 }) },
    lastWeek: { type: Object, default: () => ({ count: 0, amount: 0 }) }
  },
  methods: {
    cmpText(cur, prev) {
      if (prev === 0) return cur > 0 ? '+∞' : '持平';
      const pct = ((cur - prev) / prev * 100).toFixed(1);
      return (pct > 0 ? '+' : '') + pct + '%';
    },
    cmpClass(cur, prev) {
      if (cur > prev) return 'up';
      if (cur < prev) return 'down';
      return 'neutral';
    }
  }
};
</script>

<style scoped>
* { box-sizing: border-box; } 
.metric-row { 
  display: flex; gap: 14rpx; width: 100%; 
  flex-wrap: wrap; 
}
.metric-card {
  /* 调整缩放逻辑，避免超出宽度挤压 */
  flex: 1 1 calc(33.33% - 10rpx); 
  min-width: 200rpx; /* 提升最小宽度让换行机制更合理 */
  background: #fff; border-radius: 12rpx; padding: 16rpx;
  box-shadow: 0 4rpx 12rpx rgba(0,0,0,.04);
  display: flex; flex-direction: column;
}
.mc-top { display: flex; align-items: center; gap: 12rpx; margin-bottom: 14rpx; }
.mc-icon-wrap {
  width: 42rpx; height: 42rpx; border-radius: 10rpx;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.mc-icon-wrap.s1 { background: #E3F2FD; }
.mc-icon-wrap.s2 { background: #FFF3E0; }
.mc-icon-wrap.s3 { background: #E8F5E9; }

.mc-icon { font-size: 20rpx; }
.mc-data { display: flex; flex-direction: column; gap: 2rpx; overflow: hidden; }
.mc-label { font-size: 13rpx; color: #777; font-weight: 500; }
.mc-value { font-size: 24rpx; font-weight: bold; color: #333; line-height: 1.2; white-space: nowrap; text-overflow: ellipsis; overflow: hidden;}

.mc-divider { width: 100%; height: 1rpx; background: #F0F0F0; margin-bottom: 12rpx; }

.mc-compare { display: flex; flex-direction: column; gap: 4rpx; }
.cmp { display: flex; align-items: center; justify-content: space-between; }
.cmp-label { font-size: 12rpx; color: #999; }
.cmp-val { font-size: 13rpx; font-weight: bold; }
.cmp-val.up { color: #F44336; }
.cmp-val.down { color: #4CAF50; }
.cmp-val.neutral { color: #999; }
</style>