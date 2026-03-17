<template>
  <view class="cart-panel-root">
    <view class="module-header">
      <text class="module-title">当前订单</text>
      <text v-if="selTable" class="module-sub">{{ selTable }}号桌</text>
    </view>
    
    <scroll-view 
      scroll-y 
      class="cart-scroll" 
      :show-scrollbar="false"
      :scroll-into-view="scrollTarget"
      scroll-with-animation
    >
      <view v-if="cart.length === 0" class="cart-empty">
        <text class="ce-icon">📝</text>
        <text class="ce-text">点击左侧商品添加</text>
      </view>
      
      <view 
        v-for="(item, idx) in cart" 
        :key="item.productId" 
        :id="'item-' + item.productId"
        class="cart-item"
        :class="{ 'highlight-anim': highlightId === item.productId }"
      >
        <view class="ci-left">
          <text class="ci-name">{{ item.name }}</text>
          <text class="ci-price">¥{{ item.price }}/份</text>
        </view>
        <view class="ci-right">
          <text class="ci-amt">¥{{ (item.price * item.quantity).toFixed(2) }}</text>
          <view class="qty-group">
            <view class="qty-btn minus" @click="$emit('change-qty', idx, -1)">−</view>
            <text class="qty-val">{{ item.quantity }}</text>
            <view class="qty-btn plus" @click="$emit('change-qty', idx, 1)">+</view>
          </view>
        </view>
      </view>
    </scroll-view>
    
    <view class="action-module">
      <view class="total-bar">
        <view class="total-left">
          <text class="total-count">共 {{ cartCount }} 件</text>
        </view>
        <view class="total-right">
          <text class="total-label">合计</text>
          <text class="total-amount">¥{{ totalAmt.toFixed(2) }}</text>
        </view>
      </view>
      <view class="action-btns">
        <view class="action-btn btn-clear" @click="$emit('clear')">
          <text class="ab-icon">🗑</text>
          <text>清空</text>
        </view>
        <view class="action-btn btn-park" @click="$emit('park')">
          <text class="ab-icon">📌</text>
          <text>挂单</text>
        </view>
        <view class="action-btn btn-settle" @click="$emit('settle')">
          <text class="ab-icon">💰</text>
          <text>结算</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  props: {
    cart: { type: Array, default: () => [] },
    selTable: { type: Number, default: 0 }
  },
  data() {
    return {
      scrollTarget: '',      // 控制滚动到某个元素的ID
      highlightId: null,     // 当前需要高亮显示的商品ID
      prevCartMap: {}        // 记录上一次商品列表的ID与数量映射
    };
  },
  computed: {
    totalAmt() { return this.cart.reduce((s, i) => s + i.price * i.quantity, 0); },
    cartCount() { return this.cart.reduce((s, i) => s + i.quantity, 0); }
  },
  watch: {
    cart: {
      handler(newCart) {
        let changedId = null;
        
        // 找出新增的或数量增加了的商品
        for (const item of newCart) {
          const prevQty = this.prevCartMap[item.productId] || 0;
          if (item.quantity > prevQty) {
            changedId = item.productId;
            break; // 找到第一个增加的商品即可
          }
        }
        // 更新历史映射表，供下次对比使用
        const newMap = {};
        newCart.forEach(item => {
          newMap[item.productId] = item.quantity;
        });
        this.prevCartMap = newMap;

        // 如果发现了新增或增加数量的商品
        if (changedId) {
          this.highlightId = changedId;
          
          // 等待 DOM 更新后执行滚动
          this.$nextTick(() => {
            this.scrollTarget = 'item-' + changedId;
          });

          // 设置高亮效果持续时间，结束后清除高亮状态 (与 CSS 动画时间保持一致)
          if (this.highlightTimer) clearTimeout(this.highlightTimer);
          this.highlightTimer = setTimeout(() => {
            this.highlightId = null;
          }, 800);
        }
      },
      deep: true,
      immediate: true // 初始化时执行一次以填充 prevCartMap
    }
  }
};
</script>

<style scoped>
* { box-sizing: border-box; } /* 强制包含内边距，解决溢出视口问题 */

.cart-panel-root {
  width: 100%; height: 100%; 
  display: flex; flex-direction: column; overflow: hidden;
}
.module-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 5rpx 14rpx 5rpx; flex-shrink: 0;
}
.module-title { font-size: 12rpx; font-weight: bold; color: #333; }
.module-sub {
  font-size: 12rpx; color: #d87249; font-weight: bold;
  background: #FFF3E0; padding: 1rpx 8rpx; border-radius: 8rpx;
}
.cart-scroll {border-top: 1.5rpx solid #d87249; flex-shrink: 0; flex: 1; padding: 0 10rpx; overflow: hidden; width: 100%; }
.cart-scroll ::-webkit-scrollbar {  display: none ;}
.cart-empty {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; padding: 32rpx 0; gap: 4rpx;
}
.ce-icon { font-size: 30rpx; }
.ce-text { font-size: 13rpx; color: #bbb; }
.cart-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 7rpx 4rpx; /* 微调内边距让高亮效果更柔和 */
  border-bottom: 1.2px dashed #eeeeee; width: 100%;
  border-radius: 6rpx; /* 增加圆角使高亮时显得像一个卡片 */
}

/* ---------------------------------------------------- */
/* 新增：商品高亮动画渐变效果 */
@keyframes flash-highlight {
  0% { background-color: #FFF3E0; }    /* 起始为亮橘色 */
  100% { background-color: transparent; } /* 渐变回透明色 */
}
.highlight-anim {
  animation: flash-highlight 2s ease-out forwards;
}
/* ---------------------------------------------------- */

.ci-left { 
  flex: 1; min-width: 0; 
  display: flex; align-items: baseline; gap: 6rpx; 
  padding-right: 6rpx;
}
.ci-name {
  font-size: 14rpx; color: #333; font-weight: 500;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.ci-price { font-size: 12rpx; color: #999; flex-shrink: 0; }

.ci-right { display: flex; align-items: center; gap: 8rpx; flex-shrink: 0; }
.ci-amt { font-size: 14rpx; color: #D84315; font-weight: bold; min-width: 50rpx; text-align: right; }
.qty-group { display: flex; align-items: center; gap: 2rpx; }
.qty-btn {
  width: 22rpx; height: 22rpx; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 15rpx; font-weight: bold;
}
.qty-btn.minus { background: #F5F5F5; color: #666; }
.qty-btn.plus { background: #FFF3E0; color: #D84315; }
.qty-val { width: 24rpx; text-align: center; font-size: 15rpx; font-weight: bold; }

.action-module {
  border-top: 1.5rpx solid #d87249; flex-shrink: 0;
  padding: 0 14rpx 10rpx; background: #FAFAFA; width: 100%;
}
.total-bar {
  display: flex; align-items: center; justify-content: space-between; margin-bottom: 5rpx;
}
.total-count { font-size: 14rpx; color: #999; }
.total-right { display: flex; align-items: baseline; gap: 8rpx; }
.total-label { font-size: 14rpx; color: #333; }
.total-amount { font-size: 26rpx; font-weight: bold; color: #D84315; }
.action-btns { display: flex; gap: 8rpx; }
.action-btn {
  flex: 1; height: 36rpx; border-radius: 12rpx;
  display: flex; align-items: center; justify-content: center;
  gap: 4rpx; font-size: 16rpx; font-weight: bold; letter-spacing: 1px;
}
.ab-icon { font-size: 16rpx; }
.btn-clear { background: #EEEEEE; color: #888; }
.btn-park { background: #FFF3E0; color: #E65100; border: 1px solid #FFB74D; }
.btn-settle { background: #D84315; color: #fff; flex: 1; }
</style>