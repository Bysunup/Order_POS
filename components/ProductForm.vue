<template>
  <view v-if="visible" class="modal-mask" @click.self="$emit('close')">
    <view class="form-card prod-form-card">
      <view class="fc-header">
        <text class="fc-title">{{ editProd ? '编辑商品' : '添加商品' }}</text>
        <view class="fc-close" @click="$emit('close')">✕</view>
      </view>
      <view class="fc-body">
        <view class="form-two-col">
          <view class="form-col">
            <view class="field">
              <text class="field-label required">商品名称</text>
              <input class="field-input lg" v-model="form.name" placeholder="输入商品名称" maxlength="20" />
            </view>
            <view class="field">
              <text class="field-label required">所属分类</text>
              <picker :range="categories" range-key="name" @change="pickCat">
                <view class="field-input lg picker-display">
                  <text :class="form.categoryId ? '' : 'placeholder'">
                    {{ getCatName(form.categoryId) || '请选择分类' }}
                  </text>
                  <text class="picker-arrow">▼</text>
                </view>
              </picker>
            </view>
            <view class="field">
              <text class="field-label required">价格（元）</text>
              <view class="price-input-wrap">
                <text class="price-prefix">¥</text>
                <input class="field-input lg price-input" v-model="form.price" type="digit" placeholder="0.00" />
              </view>
            </view>
          </view>
          <view class="form-col">
            <view class="field">
              <text class="field-label">商品图片</text>
              <view class="img-area">
                <view v-if="form.image" class="img-preview-wrap" @click="chooseImg">
                  <image :src="form.image" class="img-preview" mode="aspectFill" />
                  <view class="img-remove" @click.stop="form.image = ''">✕</view>
                </view>
                <view v-else class="img-upload" @click="chooseImg">
                  <text class="iu-icon">??</text>
                  <text class="iu-text">选择图片</text>
                </view>
              </view>
            </view>
            <view class="field">
              <text class="field-label">库存管理</text>
              <view class="stock-switch-row">
                <switch :checked="!form.noStock" @change="form.noStock = !$event.detail.value" color="#D84315" />
                <text class="ss-text">{{ form.noStock ? '无需库存（无限供应）' : '启用库存管理' }}</text>
              </view>
            </view>
            <view v-if="!form.noStock" class="field">
              <text class="field-label">库存数量</text>
              <view class="stock-input-wrap">
                <view class="stock-adj" @click="adjStock(-10)">-10</view>
                <view class="stock-adj" @click="adjStock(-1)">-1</view>
                <input class="field-input stock-input" v-model="form.stock" type="number" />
                <view class="stock-adj" @click="adjStock(1)">+1</view>
                <view class="stock-adj" @click="adjStock(10)">+10</view>
              </view>
            </view>
          </view>
        </view>
      </view>
      <view class="fc-footer">
        <view class="fc-btn cancel" @click="$emit('close')">取消</view>
        <view class="fc-btn confirm" @click="save">保存商品</view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  props: {
    visible: { type: Boolean, default: false },
    editProd: { type: Object, default: null },
    categories: { type: Array, default: () => [] }
  },
  data() {
    return {
      form: { name: '', categoryId: '', price: '', image: '', stock: 0, noStock: false }
    };
  },
  watch: {
    visible(val) {
      if (val) {
        if (this.editProd) {
          this.form = {
            name: this.editProd.name,
            categoryId: this.editProd.categoryId,
            price: String(this.editProd.price),
            image: this.editProd.image,
            stock: this.editProd.noStock ? 0 : this.editProd.stock,
            noStock: this.editProd.noStock
          };
        } else {
          this.form = { name: '', categoryId: '', price: '', image: '', stock: 0, noStock: true };
        }
      }
    }
  },
  methods: {
    getCatName(id) {
      const c = this.categories.find(x => x.id === id);
      return c ? c.name : '';
    },
    pickCat(e) {
      this.form.categoryId = this.categories[e.detail.value].id;
    },
    chooseImg() {
      uni.chooseImage({
        count: 1, sizeType: ['compressed'], sourceType: ['album', 'camera'],
        success: (res) => {
          const tmp = res.tempFilePaths[0];
          uni.saveFile({
            tempFilePath: tmp,
            success: (s) => { this.form.image = s.savedFilePath; },
            fail: () => { this.form.image = tmp; }
          });
        }
      });
    },
    adjStock(d) {
      let v = parseInt(this.form.stock) || 0;
      v = Math.max(0, v + d);
      this.form.stock = v;
    },
    save() {
      const f = this.form;
      if (!f.name.trim()) { uni.showToast({ title: '请输入商品名称', icon: 'none' }); return; }
      if (!f.categoryId) { uni.showToast({ title: '请选择分类', icon: 'none' }); return; }
      const price = parseFloat(f.price);
      if (isNaN(price) || price < 0) { uni.showToast({ title: '请输入有效价格', icon: 'none' }); return; }
      this.$emit('save', {
        name: f.name.trim(),
        categoryId: f.categoryId,
        price,
        image: f.image,
        stock: f.noStock ? 0 : (parseInt(f.stock) || 0),
        noStock: f.noStock
      });
    }
  }
};
</script>

<style scoped>
.modal-mask {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,.5); display: flex; align-items: center;
  justify-content: center; z-index: 999;
}
.form-card {
  background: #fff; border-radius: 16rpx; overflow: hidden;
  max-height: 90vh; display: flex; flex-direction: column;
}
.prod-form-card { width: 500rpx; max-width: 90vw; }
.fc-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 8rpx 24rpx; border-bottom: 1.2rpx solid #F0F0F0; flex-shrink: 0;
}
.fc-title { font-size: 16rpx; font-weight: bold; }
.fc-close {
  width: 32rpx; height: 32rpx; border-radius: 50%; background: #FFEBEE;
  display: flex; align-items: center; justify-content: center;
  font-size: 16rpx; color: #C62828;
}
.fc-body { padding: 12rpx 24rpx; overflow-y: auto; }
.fc-footer {
  display: flex; gap: 12rpx; padding: 12rpx 12rpx;
  border-top: 1.2rpx solid #F0F0F0; flex-shrink: 0;
}
.fc-btn {
  flex: 1; height: 36rpx; border-radius: 10rpx;
  display: flex; align-items: center; justify-content: center;
  font-size: 15rpx; font-weight: bold;
}
.fc-btn.cancel { background: #F5F5F5; color: #666; }
.fc-btn.confirm { background: #D84315; color: #fff; }
.form-two-col { display: flex; gap: 24rpx; }
.form-col { flex: 1; display: flex; flex-direction: column; gap: 10rpx; }
.field { display: flex; flex-direction: column; gap: 6rpx; }
.field-label { font-size: 13rpx; color: #555; font-weight: bold; }
.field-label.required::before { content: '*'; color: #D84315; margin-right: 2rpx; }
.field-input {
  height: 26rpx; border: 1rpx solid #E0E0E0; border-radius: 10rpx;
  padding: 0 14rpx; font-size: 14rpx; background: #FAFAFA;
}
.field-input.lg { height: 32rpx; font-size: 12rpx; }
.picker-display {
  display: flex; align-items: center; justify-content: space-between; line-height: 32rpx;
}
.placeholder { color: #bbb; }
.picker-arrow { color: #999; font-size: 12rpx; }
.price-input-wrap {  align-items: center; position: relative; }
.price-prefix {
  position: absolute; top:6rpx; left: 12rpx; font-size: 16rpx; font-weight: bold;
  color: #D84315; z-index: 1;
}
.price-input { padding-left: 32rpx ; }
.img-area { display: flex; }
.img-preview-wrap { position: relative; }
.img-preview { width: 100rpx; height: 100rpx; border-radius: 10rpx; }
.img-remove {
  position: absolute; top: -6rpx; right: -6rpx; width: 24rpx; height: 24rpx;
  background: #F44336; color: #fff; border-radius: 50%;
  display: flex; align-items: center; justify-content: center; font-size: 12rpx;
  border: 2rpx solid #fff;
}
.img-upload {
  width: 100rpx; height: 100rpx; border: 2rpx dashed #ddd; border-radius: 10rpx;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4rpx;
}
.iu-icon { font-size: 28rpx; }
.iu-text { font-size: 12rpx; color: #999; }
.stock-switch-row { display: flex; align-items: center; gap: 10rpx; }
.ss-text { font-size: 13rpx; color: #666; }
.stock-input-wrap { display: flex; align-items: center; gap: 4rpx; }
.stock-adj {
  padding: 6rpx 10rpx; border-radius: 8rpx; background: #F5F5F5;
  font-size: 12rpx; font-weight: bold; color: #555;
}
.stock-input { width: 30rpx; text-align: center; }
</style>