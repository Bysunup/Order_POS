<template>
  <view class="product-grid-root">
    <scroll-view scroll-y class="product-scroll" :style="{ height: '100%' }"
      :bounces="false" :show-scrollbar="false">
      <view class="prod-grid">
        <view v-for="p in products" :key="p.id" class="prod-card"
          :class="{ disabled: !p.noStock && p.stock <= 0 }" @click="$emit('add', p)">
          <view class="prod-img-box">
            <image v-if="p.image" :src="p.image" class="prod-img" mode="aspectFill" />
            <view v-else class="prod-img prod-placeholder">
              <text class="ph-emoji">🍽</text>
            </view>
            
            <view v-if="getCartQty(p.id) > 0" class="minus-btn" @click.stop="$emit('minus', p)">
              <text class="minus-icon">−</text>
            </view>
            
            <view v-if="!p.noStock && p.stock <= 5 && p.stock > 0" class="stock-badge warn">剩{{ p.stock }}</view>
            <view v-if="!p.noStock && p.stock <= 0" class="stock-badge out">售罄</view>
            <view v-if="getCartQty(p.id) > 0" class="cart-badge">{{ getCartQty(p.id) }}</view>
          </view>
          <view class="prod-info">
            <text class="prod-name">{{ p.name }}</text>
            <view class="prod-bottom">
              <text class="prod-price">¥{{ p.price }}</text>
              <view class="prod-add-btn">
                <text class="add-icon">+</text>
              </view>
            </view>
          </view>
        </view>
      </view>
      <view v-if="products.length === 0" class="empty-hint">
        <text class="empty-icon">🍽</text>
        <text>暂无商品</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
export default {
  props: {
    products: { type: Array, default: () => [] },
    cart: { type: Array, default: () => [] }
  },
  methods: {
    getCartQty(pid) {
      const item = this.cart.find(i => i.productId === pid);
      return item ? item.quantity : 0;
    }
  }
};
</script>

<style scoped>
.product-grid-root { width: 100%; height: 100%; overflow: hidden;}
.product-scroll { width: 100%; height: 100%;}
.prod-grid { display: flex; flex-wrap: wrap; padding: 8rpx; gap: 9rpx;}
.prod-card {
  width: calc(20% - 8rpx);
  min-width: 80rpx;
  max-width: 100rpx;
  background: #fff;
  border-radius: 10rpx;
  overflow: hidden;
  box-shadow: 0 1px 6rpx rgba(0,0,0,.06);
  transition: transform .12s, box-shadow .12s;
  position: relative;
  flex-shrink: 0;
}
.prod-card:active { transform: scale(.96); box-shadow: 0 1px 3rpx rgba(0,0,0,.1); }
.prod-card.disabled { opacity: .5; }
.prod-img-box { position: relative; width: 100%; height: 80rpx; }
.prod-img { width: 100%; height: 100%; }
.prod-placeholder {
  display: flex; align-items: center; justify-content: center;
  background: linear-gradient(135deg, #FFF3E0, #FFE0B2);
}
.ph-emoji { font-size: 32rpx; }

/* 左上角减少按钮 */
.minus-btn {
  position: absolute;
  top: 1rpx;
  left: 1rpx;
  width: 24rpx;
  height: 24rpx;
  border-radius: 50%;
  background: #757575;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  border: 2rpx solid #fff;
  box-shadow: 0 1rpx 4rpx rgba(0,0,0,0.2);
}
.minus-btn:active {
  transform: scale(0.9);
  background: #616161;
}
.minus-icon {
  color: #fff;
  font-size: 18rpx;
  font-weight: bold;
  line-height: 1;
}

.stock-badge {
  position: absolute; font-size: 11rpx; padding: 2rpx 8rpx;
  border-radius: 10rpx; font-weight: bold;
}
.stock-badge.warn { bottom: 4rpx; right: 4rpx; background: #FF9800; color: #fff; }
.stock-badge.out {
  top: 0; left: 0; right: 0; bottom: 0; border-radius: 0;
  background: rgba(0,0,0,.55); color: #fff; font-size: 16rpx;
  display: flex; align-items: center; justify-content: center;
}
.cart-badge {
  position: absolute; top: 1rpx; right: 1rpx; min-width: 24rpx; height: 24rpx;
  background: #D84315; color: #fff; border-radius: 12rpx; font-size: 12rpx;
  font-weight: bold; display: flex; align-items: center; justify-content: center;
  padding: 0 4rpx; border: 2rpx solid #fff;
}
.prod-info { padding: 3rpx 6rpx 6rpx; }
.prod-name {
  font-size: 13rpx; display: block; overflow: hidden;
  text-overflow: ellipsis; white-space: nowrap; margin-bottom: 4rpx;
}
.prod-bottom { display: flex; align-items: center; justify-content: space-between; }
.prod-price { color: #D84315; font-weight: bold; font-size: 15rpx; }
.prod-add-btn {
  width: 22rpx; height: 22rpx; border-radius: 50%; background: #D84315;
  display: flex; align-items: center; justify-content: center;
}
.add-icon { color: #fff; font-size: 20rpx; font-weight: bold; line-height: 1; }
.empty-hint {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; padding: 60rpx 0; gap: 8rpx; color: #bbb; font-size: 15rpx;
}
.empty-icon { font-size: 40rpx; }
</style>