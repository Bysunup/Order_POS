<template>
  <view class="product-list-root">
    <!-- 工具栏 -->
    <view class="toolbar card-box">
      <view class="tb-left">
        <text class="tb-title">商品列表</text>
        <view class="tb-count-badge">
          <text class="tb-count">共 {{ filteredProducts.length }} 款</text>
        </view>
      </view>
      
      <view class="tb-right">
        <view class="search-wrap">
          <text class="search-icon">🔍</text>
          <input class="search-input" v-model="keyword" placeholder="输入商品名称搜索..." placeholder-class="search-ph" />
        </view>
        <view class="add-prod-btn btn-hover" @click="$emit('open-form')">
          <text class="add-icon">+</text> 添加商品
        </view>
      </view>
    </view>

    <!-- 商品表格区域 -->
    <view class="table-container card-box">
      <scroll-view scroll-y class="table-scroll" :bounces="false" :show-scrollbar="false">
        <view class="data-table">
          <!-- 表头 -->
          <view class="dt-header">
			<text class="dt-col c-sort">排序</text>
            <text class="dt-col c-img">图片</text>
            <text class="dt-col c-name">商品名称</text>
            <text class="dt-col c-cat">分类</text>
            <text class="dt-col c-price">价格</text>
            <text class="dt-col c-stock">库存</text>
            <text class="dt-col c-status">状态</text>
            <text class="dt-col c-ops">操作</text>
          </view>
          
          <!-- 表格内容 -->
          <view v-for="(p, idx) in filteredProducts" :key="p.id" class="dt-row">
			<!-- 排序按钮列 -->
			  <view class="dt-col c-sort">
				<view class="sort-action">
				  <view class="sa-btn" :class="{ disabled: idx === 0 }" @click.stop="moveUp(idx)">▲</view>
				  <view class="sa-btn" :class="{ disabled: idx === filteredProducts.length - 1 }" @click.stop="moveDown(idx)">▼</view>
				</view>
			  </view>
            <!-- 图片 -->
            <view class="dt-col c-img">
              <image v-if="p.image" :src="p.image" class="row-img shadow-sm" mode="aspectFill" />
              <view v-else class="row-img-ph shadow-sm">🍽</view>
            </view>
            
            <!-- 名称 -->
            <view class="dt-col c-name">
              <text class="name-text">{{ p.name }}</text>
            </view>
            
            <!-- 分类 -->
            <view class="dt-col c-cat">
              <text class="cat-tag">{{ getCatName(p.categoryId) || '未分类' }}</text>
            </view>
            
            <!-- 价格 -->
            <text class="dt-col c-price price-text">
              <text class="price-symbol">¥</text>{{ p.price.toFixed(2) }}
            </text>
            
            <!-- 库存 -->
            <view class="dt-col c-stock">
              <view v-if="p.noStock" class="stock-badge infinite">
                <text>无限</text>
              </view>
              <view v-else :class="['stock-badge', p.stock <= 5 ? 'danger' : 'normal']">
                <text>{{ p.stock }}</text>
              </view>
            </view>
            
            <!-- 状态 -->
            <view class="dt-col c-status">
              <view :class="['status-dot', p.status ? 'on' : 'off']"></view>
              <text :class="['status-text', p.status ? 't-on' : 't-off']">
                {{ p.status ? '销售中' : '已下架' }}
              </text>
            </view>
            
            <!-- 操作 -->
            <view class="dt-col c-ops">
              <view class="ops-group">
                <view class="op-btn primary btn-hover" @click.stop="$emit('edit', p)">
                  <text>编辑</text>
                </view>
                <view class="op-btn btn-hover" :class="p.status ? 'warning' : 'success'" @click.stop="$emit('toggle-status', p)">
                  <text>{{ p.status ? '下架' : '上架' }}</text>
                </view>
                <view class="op-btn danger btn-hover" @click.stop="$emit('delete', p)">
                  <text>删除</text>
                </view>
              </view>
            </view>
          </view>

          <!-- 空状态 -->
          <view v-if="filteredProducts.length === 0" class="table-empty">
            <view class="te-icon-wrap">
              <text class="te-icon">📭</text>
            </view>
            <text class="te-title">暂无相关商品</text>
            <text class="te-sub">请尝试调整搜索词或添加新商品</text>
          </view>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script>
export default {
  props: {
    products: { type: Array, default: () => [] },
    categories: { type: Array, default: () => [] },
    filterCat: { type: String, default: '' }
  },
  data() {
    return { keyword: '' };
  },
  computed: {
    filteredProducts() {
      let list = this.products.slice().sort((a, b) => (a.sort || 0) - (b.sort || 0));
      if (this.filterCat) list = list.filter(p => p.categoryId === this.filterCat);
      if (this.keyword) {
        const kw = this.keyword.toLowerCase();
        list = list.filter(p => p.name.toLowerCase().includes(kw));
      }
      return list;
    }
  },
  methods: {
    getCatName(id) {
      const c = this.categories.find(x => x.id === id);
      return c ? c.name : '';
    },
	moveUp(idx) {
      if (idx > 0) {
        this.$emit('reorder', {
          p1: this.filteredProducts[idx],     // 当前商品
          p2: this.filteredProducts[idx - 1]  // 上一个商品
        });
      }
    },
    moveDown(idx) {
      if (idx < this.filteredProducts.length - 1) {
        this.$emit('reorder', {
          p1: this.filteredProducts[idx],     // 当前商品
          p2: this.filteredProducts[idx + 1]  // 下一个商品
        });
      }
	}
  }
};
</script>

<style scoped>
/* 全局根节点：加入非常浅的灰底色，凸显卡片 */
.product-list-root {
  width: 100%; height: 100%;
  display: flex; flex-direction: column; 
  background-color: #F4F6F8;
  padding: 10rpx; 
  box-sizing: border-box;
  gap: 10rpx;
}

/* 卡片公用样式 */
.card-box {
  background: #FFFFFF;
  border-radius: 12rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.03);
}

/* 按钮点击反馈 */
.btn-hover:active {
  transform: scale(0.96);
  opacity: 0.85;
}

/* ==== 工具栏 ==== */
.toolbar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 6rpx 12rpx; flex-shrink: 0;
}
.tb-left { display: flex; align-items: center; gap: 8rpx; }
.tb-title { font-size: 14rpx; font-weight: 600; color: #111827; }
.tb-count-badge {
  background: #F3F4F6; padding: 2rpx 8rpx; border-radius: 100rpx;
}
.tb-count { font-size: 11rpx; color: #6B7280; font-weight: 500; }

.tb-right { display: flex; gap: 12rpx; align-items: center; }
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
.search-ph { color: #9CA3AF; }

.add-prod-btn {
  height: 26rpx; padding: 0 12rpx; 
  background: linear-gradient(135deg, #FF6B35, #E34A1B); 
  color: #fff; border-radius: 16rpx; 
  font-size: 12rpx; font-weight: 500;
  display: flex; align-items: center; gap: 4rpx;
  box-shadow: 0 4rpx 10rpx rgba(227, 74, 27, 0.2);
  transition: all 0.2s;
}
.add-icon { font-size: 15rpx; font-weight: bold; }

/* ==== 表格主体 ==== */
.table-container {
  flex: 1; display: flex; flex-direction: column; overflow: hidden;
  padding: 0 12rpx;
}
.table-scroll { flex: 1; height: 100%; box-sizing: border-box; }
.data-table { width: 100%; display: flex; flex-direction: column; min-width: 0; padding-bottom: 10rpx;}

/* 栅格列宽分配 */
.dt-col { padding: 0 6rpx; display: flex; align-items: center; box-sizing: border-box; }
.c-img { width: 50rpx; flex-shrink: 0; justify-content: center; }
.c-name { flex: 1; min-width: 80rpx; } /* 名称自适应占用中间空间 */
.c-cat { width: 55rpx; flex-shrink: 0; justify-content: center;}
.c-price { width: 60rpx; flex-shrink: 0; justify-content: center; }
.c-stock { width: 36rpx; flex-shrink: 0; justify-content: center; }
.c-status { width: 55rpx; flex-shrink: 0; justify-content: center; }
.c-ops { width: 130rpx; flex-shrink: 0; justify-content: center; }

/* 表头 */
.dt-header {
  display: flex; align-items: center; 
  padding: 8rpx 0;
  border-bottom: 1px solid #F3F4F6; 
  font-size: 12rpx; color: #6B7280; font-weight: 600;
  position: sticky; top: 0; background: #FFFFFF; z-index: 10;
}

/* 表格行 */
.dt-row {
  display: flex; align-items: center; padding: 4rpx 0;
  border-bottom: 1.2px dashed #F3F4F6; background: #fff;
  transition: background 0.2s;
}
.dt-row:hover { background: #F9FAFB; } /* 鼠标浮动效果，如果设备支持 */

/* 单元格内容：图片 */
.shadow-sm { box-shadow: 0 2rpx 6rpx rgba(0,0,0,0.08); }
.row-img { width: 34rpx; height: 34rpx; border-radius: 8rpx; border: 1px solid #F3F4F6; }
.row-img-ph {
  width: 34rpx; height: 34rpx; border-radius: 8rpx; 
  background: #FFF7ED; color: #EA580C;
  display: flex; align-items: center; justify-content: center; font-size: 16rpx;
}

/* 单元格内容：文本与标签 */
.name-text {
  font-size: 12rpx; font-weight: 500; color: #1F2937;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.cat-tag { 
  font-size: 11rpx; padding: 2rpx 6rpx; 
  background: #F3F4F6; color: #4B5563; border-radius: 6rpx; 
}
.price-text { color: #E34A1B; font-weight: bold; font-size: 14rpx; }
.price-symbol { font-size: 10rpx; margin-right: 2rpx; font-weight: normal; }

/* 单元格内容：库存与状态 */
.stock-badge { 
  font-size: 10rpx; font-weight: 500; 
}
.stock-badge.infinite { color: #10B981; font-weight: normal;}
.stock-badge.normal { color: #374151; }
.stock-badge.danger { color: #EF4444; }

.c-status { gap: 4rpx; }
.status-dot { width: 6rpx; height: 6rpx; border-radius: 50%; }
.status-dot.on { background: #10B981; box-shadow: 0 0 4rpx rgba(16, 185, 129, 0.4); }
.status-dot.off { background: #9CA3AF; }
.status-text { font-size: 10rpx; }
.t-on { color: #059669; }
.t-off { color: #6B7280; }

/* 单元格内容：操作按钮 */
.ops-group { display: flex; gap: 6rpx; align-items: center; justify-content: flex-end; width: 100%;}
.op-btn {
  display: flex; align-items: center; justify-content: center;
  padding: 4rpx 6rpx; border-radius: 6rpx;
  font-size: 11rpx; font-weight: 600; transition: all 0.2s;
}
.op-btn.primary { background: #EFF6FF; color: #2563EB; }
.op-btn.warning { background: #FFF7ED; color: #EA580C; }
.op-btn.success { background: #ECFDF5; color: #059669; }
.op-btn.danger { background: #FEF2F2; color: #DC2626; }

/* ==== 空状态 ==== */
.table-empty {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  padding: 40rpx 0; flex: 1;
}
.te-icon-wrap {
  width: 50rpx; height: 50rpx; background: #F3F4F6; 
  border-radius: 50%; display: flex; align-items: center; justify-content: center;
  margin-bottom: 12rpx;
}
.te-icon { font-size: 24rpx; }
.te-title { font-size: 14rpx; color: #374151; font-weight: 600; margin-bottom: 4rpx; }
.te-sub { font-size: 12rpx; color: #9CA3AF; }

/* 排序列表宽 */
.c-sort { width: 36rpx; flex-shrink: 0; justify-content: center; }

/* 排序按钮容器 */
.sort-action {
  width: 20rpx; flex-shrink: 0; display: flex; flex-direction: column; 
  align-items: center; justify-content: center; gap: 4rpx;
}

/* 上下移按钮样式 */
.sa-btn {
  font-size: 10rpx; color: #9CA3AF; padding: 2rpx 4rpx;
  background: #F3F4F6; border-radius: 4rpx; cursor: pointer;
}
.sa-btn:active {color: #E34A1B;}
/* 禁用状态（第一行不能上移，最后一行不能下移） */
.sa-btn.disabled { opacity: 0.3; pointer-events: none;}

</style>