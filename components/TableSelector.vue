<template>
  <view class="table-module">
    <view class="table-grid">
      <view v-for="t in tableCount" :key="t" class="table-btn"
        :class="{ active: selTable === t, occupied: !!pending[t] && selTable !== t }"
        @click="$emit('select', t)">
        <text class="tbl-num">{{ t }}</text>
        <text class="tbl-label">桌</text>
        <view v-if="pending[t]" class="tbl-dot"></view>
      </view>

      <view class="table-ctrl-wrapper">
        <view class="module-title-mini">桌号</view>
        <view class="table-ctrl">
          <view class="tc-btn" @click="$emit('change-count', -1)">−</view>
          <text class="tc-num">{{ tableCount }}桌</text>
          <view class="tc-btn" @click="$emit('change-count', 1)">＋</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  props: {
    tableCount: { type: Number, default: 6 },
    selTable: { type: Number, default: 1 },
    pending: { type: Object, default: () => ({}) }
  }
};
</script>

<style scoped>
.table-module { 
  border-bottom: 1px solid #EEEEEE; 
  flex-shrink: 0; 
}

.table-grid {
  display: flex; 
  flex-wrap: wrap; 
  gap: 5rpx; 
  padding: 6rpx 10rpx;
  align-content: flex-start; 
}

.table-btn {
  position: relative; 
  flex: 1 1 calc(16.66% - 6rpx);
  min-width: 28rpx; 
  max-width: 48rpx; 
  height: 30rpx;
  border-radius: 10rpx; 
  display: flex; 
  flex-direction: row;
  align-items: center; 
  justify-content: center; 
  gap: 3rpx; 
  background: #F5F5F5; 
  border: 1.5rpx solid transparent; 
  transition: all .15s;
}

.table-btn.active { background: #FFF3E0; border-color: #D84315; }
.table-btn.occupied { background: #E8F5E9; }
.tbl-num { font-size: 16rpx; font-weight: bold; line-height: 1; }
.table-btn.active .tbl-num { color: #D84315; }
.tbl-label { font-size: 10rpx; color: #999; line-height: 1; }
.table-btn.active .tbl-label { color: #E64A19; }
.tbl-dot {
  position: absolute; top: -2rpx; right: -2rpx; width: 10rpx; height: 10rpx;
  background: #4CAF50; border-radius: 50%; border: 2rpx solid #fff;
}


.table-ctrl-wrapper {
  margin-left: auto; 
  /* 让它表现得像一个桌子按钮的容器，但不需要完全一样的尺寸 */
  /* 如果希望它和桌子一样宽，可以取消下面的注释，但通常自适应更好 */
  /* flex: 1 1 calc(16.66% - 6rpx); */ 
  display: flex;
  align-items: center;
  justify-content: flex-end; /* 内容靠右 */
  gap: 8rpx;
  height: 30rpx; 
  padding-right: 5rpx;
}
.module-title-mini {
  font-size: 12rpx; 
  font-weight: bold; 
  color: #333;
  /* display: none; */ 
}
.table-ctrl { 
  display: flex; 
  align-items: center; 
  gap: 6rpx; 
}
.tc-btn {
  width: 22rpx; height: 22rpx; border-radius: 50%; background: #F5F5F5;
  display: flex; align-items: center; justify-content: center;
  font-size: 12rpx; font-weight: bold; color: #666; border: 1px solid #5a5a5a;
}

.tc-num { font-size: 14rpx; color: #999; }
</style>