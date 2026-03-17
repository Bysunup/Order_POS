<template>
  <view class="settings-root">
    <view class="s-nav">
      <view class="s-back" @click="goBack">◀ 返回</view>
      <text class="s-nav-title">⚙ 系统设置</text>
      <view style="width:80rpx"></view>
    </view>

    <scroll-view scroll-y class="s-body" :show-scrollbar="false">
      <!-- ===== 通用设置 ===== -->
      <view class="s-section">
        <view class="s-section-head">
          <text class="ssh-title">🔧 通用设置</text>
        </view>
        <view class="s-card">
          <view class="s-row">
            <view class="sr-left">
              <text class="sr-label">屏幕常亮</text>
              <text class="sr-desc">开启后屏幕不会自动熄灭</text>
            </view>
            <switch :checked="settings.wakelock" color="#D84315" @change="toggleWakelock" />
          </view>
        </view>
      </view>

      <!-- ===== 小票打印机 ===== -->
      <view class="s-section">
        <view class="s-section-head">
          <text class="ssh-title">🖨 小票打印机</text>
        </view>
        <view class="s-card">
          <!-- 总开关 -->
          <view class="s-row bb">
            <view class="sr-left">
              <text class="sr-label">启用打印</text>
              <text class="sr-desc">开启后挂单时可选择打印小票</text>
            </view>
            <switch :checked="settings.printer.enabled" color="#D84315" @change="togglePrinter" />
          </view>

          <template v-if="settings.printer.enabled">
            <!-- 当前绑定 -->
            <view class="s-row bb" v-if="settings.printer.address">
              <view class="sr-left">
                <text class="sr-label">✅ 已绑定打印机</text>
                <text class="sr-desc dev-addr">{{ settings.printer.deviceName }} ({{ settings.printer.address }})</text>
              </view>
              <view class="tag-btn danger" @click="unbindDevice">解绑</view>
            </view>

            <!-- 蓝牙状态提示 -->
            <view v-if="!btEnabled" class="s-row bb">
              <text class="sr-warn">⚠️ 蓝牙未开启，请先开启蓝牙</text>
              <view class="tag-btn primary" @click="openSysBT">打开蓝牙设置</view>
            </view>

            <!-- 已配对设备列表 -->
            <view class="s-row bb col" v-if="btEnabled">
              <view class="sr-top-row">
                <text class="sr-label">📱 系统已配对设备</text>
                <view style="display:flex;gap:8rpx">
                  <view class="tag-btn primary" @click="refreshBonded">🔄 刷新</view>
                  <view class="tag-btn plain" @click="openSysBT">去系统配对</view>
                </view>
              </view>
              <view v-if="bondedList.length === 0" class="s-empty">
                暂无已配对设备，请先在系统蓝牙设置中配对打印机
              </view>
              <view v-else class="dev-list">
                <view v-for="d in bondedList" :key="d.address" class="dev-item"
                  :class="{ bound: d.address === settings.printer.address }" @click="bindDevice(d)">
                  <view class="di-info">
                    <text class="di-name">{{ d.name }}</text>
                    <text class="di-addr">{{ d.address }}</text>
                  </view>
                  <text v-if="d.address === settings.printer.address" class="di-tag cur">当前</text>
                  <text v-else class="di-tag sel">选择</text>
                </view>
              </view>
            </view>

            <!-- 搜索新设备（补充） -->
            <view class="s-row bb col" v-if="btEnabled">
              <view class="sr-top-row">
                <text class="sr-label">🔍 搜索附近新设备</text>
                <view class="tag-btn primary" @click="toggleScan">{{ scanning ? '⏹ 停止' : '▶ 开始搜索' }}</view>
              </view>
              <text v-if="scanTip" class="sr-desc" style="margin-top:4rpx">{{ scanTip }}</text>
              <view v-if="discoveredList.length > 0" class="dev-list">
                <view v-for="d in discoveredList" :key="d.address" class="dev-item" @click="bindDevice(d)">
                  <view class="di-info">
                    <text class="di-name">{{ d.name }}</text>
                    <text class="di-addr">{{ d.address }}</text>
                  </view>
                  <text class="di-tag sel">选择</text>
                </view>
              </view>
            </view>

            <!-- 纸张规格 -->
            <view class="s-row bb">
              <text class="sr-label">纸张规格</text>
              <view class="radio-group">
                <view class="radio-item" :class="{ active: settings.printer.paperSize === '58' }" @click="setPaper('58')">
                  <view class="radio-dot"></view><text>58mm</text>
                </view>
                <view class="radio-item" :class="{ active: settings.printer.paperSize === '80' }" @click="setPaper('80')">
                  <view class="radio-dot"></view><text>80mm</text>
                </view>
              </view>
            </view>

            <!-- 小票格式 -->
            <view class="s-row bb col">
              <text class="sr-label">小票格式</text>
              <view class="field-row">
                <text class="fr-label">店铺名称</text>
                <input class="fr-input" v-model="settings.printer.storeName" placeholder="显示在小票顶部" maxlength="20" @blur="save" />
              </view>
              <view class="field-row">
                <text class="fr-label">页脚文字</text>
                <input class="fr-input" v-model="settings.printer.footerText" placeholder="显示在小票底部" maxlength="40" @blur="save" />
              </view>
            </view>

            <!-- 测试打印 -->
            <view class="s-row">
              <text class="sr-label">功能测试</text>
              <view style="display:flex;gap:8rpx">
                <view class="tag-btn" :class="settings.printer.address ? 'success' : 'disabled'" @click="testConnect">🔗 测试连接</view>
                <view class="tag-btn" :class="settings.printer.address ? 'primary' : 'disabled'" @click="testPrint">🖨 测试打印</view>
              </view>
            </view>
          </template>
        </view>
      </view>

      <view style="height:40rpx"></view>
    </scroll-view>
  </view>
</template>

<script>
import {
  getPrinterSettings, saveAllSettings,
  isBluetoothOn, requestPermissions, openSystemBluetooth,
  getBondedDevices, startDiscovery, stopDiscovery,
  connectAndPrint, buildTestReceipt
} from '../../utils/printer.js';

export default {
  data() {
    return {
      settings: getPrinterSettings(),
      btEnabled: false,
      bondedList: [],
      discoveredList: [],
      scanning: false,
      scanTip: ''
    };
  },
  onLoad() {
    this.checkBluetooth();
  },
  onShow() {
    // 从系统蓝牙设置返回后刷新列表
    this.checkBluetooth();
  },
  onUnload() {
    if (this.scanning) stopDiscovery();
  },
  methods: {
    goBack() { uni.navigateBack(); },
    save() { saveAllSettings(this.settings); },

    checkBluetooth() {
      this.btEnabled = isBluetoothOn();
      if (this.btEnabled) this.refreshBonded();
    },

    toggleWakelock(e) {
      this.settings.wakelock = e.detail.value;
      // #ifdef APP-PLUS
      plus.device.setWakelock(e.detail.value);
      // #endif
      this.save();
    },

    togglePrinter(e) {
      this.settings.printer.enabled = e.detail.value;
      this.save();
      if (e.detail.value) this.checkBluetooth();
    },

    setPaper(v) { this.settings.printer.paperSize = v; this.save(); },

    openSysBT() { openSystemBluetooth(); },

    async refreshBonded() {
      await requestPermissions();
      this.btEnabled = isBluetoothOn();
      this.bondedList = getBondedDevices();
    },

    bindDevice(d) {
      this.settings.printer.address = d.address;
      this.settings.printer.deviceName = d.name;
      this.save();
      uni.showToast({ title: '已选择: ' + d.name, icon: 'success' });
    },

    unbindDevice() {
      uni.showModal({
        title: '确认解绑', content: '确定解绑当前打印机？',
        success: r => {
          if (r.confirm) {
            this.settings.printer.address = '';
            this.settings.printer.deviceName = '';
            this.save();
            uni.showToast({ title: '已解绑', icon: 'success' });
          }
        }
      });
    },

    // ---- 搜索新设备 ----
    async toggleScan() {
      if (this.scanning) {
        stopDiscovery();
        this.scanning = false;
        this.scanTip = '搜索已停止';
        return;
      }
      await requestPermissions();
      if (!isBluetoothOn()) {
        uni.showToast({ title: '请先开启蓝牙', icon: 'none' }); return;
      }
      this.discoveredList = [];
      this.scanning = true;
      this.scanTip = '正在搜索附近蓝牙设备...';

      const seenAddr = new Set(this.bondedList.map(d => d.address));
      startDiscovery(
        (d) => {
          if (!seenAddr.has(d.address)) {
            seenAddr.add(d.address);
            this.discoveredList = [...this.discoveredList, d];
          }
        },
        () => {
          this.scanning = false;
          this.scanTip = this.discoveredList.length > 0
            ? '搜索完成，找到 ' + this.discoveredList.length + ' 个新设备'
            : '搜索完成，未找到新设备';
        }
      );
      // 20秒安全超时
      setTimeout(() => {
        if (this.scanning) {
          stopDiscovery();
          this.scanning = false;
          this.scanTip = '搜索超时已自动停止';
        }
      }, 20000);
    },

    // ---- 测试连接 ----
    async testConnect() {
      if (!this.settings.printer.address) {
        uni.showToast({ title: '请先选择打印机', icon: 'none' }); return;
      }
      uni.showLoading({ title: '正在连接...' });
      try {
        // 发送空的 INIT 指令来测试连接
        await connectAndPrint(this.settings.printer.address, [{ type: 'bytes', data: [0x1B, 0x40] }]);
        uni.hideLoading();
        uni.showToast({ title: '连接成功 ✓', icon: 'success' });
      } catch (e) {
        uni.hideLoading();
        uni.showModal({
          title: '连接失败',
          content: (e.message || '') + '\n\n请检查：\n1. 打印机是否已开机\n2. 是否已在系统蓝牙中配对\n3. 打印机是否在有效范围内',
          showCancel: false
        });
      }
    },

    // ---- 测试打印 ----
    async testPrint() {
      if (!this.settings.printer.address) {
        uni.showToast({ title: '请先选择打印机', icon: 'none' }); return;
      }
      uni.showLoading({ title: '正在打印...' });
      try {
        const cmds = buildTestReceipt(this.settings.printer);
        await connectAndPrint(this.settings.printer.address, cmds);
        uni.hideLoading();
        uni.showToast({ title: '打印成功', icon: 'success' });
      } catch (e) {
        uni.hideLoading();
        uni.showToast({ title: '打印失败: ' + (e.message || ''), icon: 'none', duration: 3000 });
      }
    }
  }
};
</script>

<style scoped>
.settings-root { display:flex; flex-direction:column; height:100vh; width:100vw; overflow:hidden; background:#ECEFF1; position:fixed; top:0; left:0; }
.settings-root * { box-sizing:border-box; }

.s-nav { display:flex; align-items:center; justify-content:space-between; height:48rpx; background:linear-gradient(135deg,#D84315,#BF360C); padding:0 16rpx; flex-shrink:0; }
.s-back { color:rgba(255,255,255,.9); font-size:15rpx; font-weight:bold; padding:4rpx 10rpx; background:rgba(255,255,255,.15); border-radius:8rpx; }
.s-nav-title { color:#fff; font-size:18rpx; font-weight:bold; }

.s-body { flex:1; padding:14rpx 20rpx; overflow:hidden; }

.s-section { margin-bottom:14rpx; }
.s-section-head { margin-bottom:8rpx; }
.ssh-title { font-size:16rpx; font-weight:bold; color:#333; }

.s-card { background:#fff; border-radius:12rpx; overflow:hidden; box-shadow:0 2rpx 8rpx rgba(0,0,0,.06); }

.s-row { display:flex; align-items:center; justify-content:space-between; padding:10rpx 16rpx; min-height:40rpx; }
.s-row.bb { border-bottom:1px solid #F0F0F0; }
.s-row.col { flex-direction:column; align-items:stretch; gap:8rpx; }

.sr-left { display:flex; flex-direction:column; gap:2rpx; }
.sr-label { font-size:14rpx; font-weight:bold; color:#333; }
.sr-desc { font-size:12rpx; color:#999; }
.sr-warn { font-size:13rpx; color:#E65100; font-weight:bold; }
.sr-top-row { display:flex; align-items:center; justify-content:space-between; width:100%; }
.dev-addr { word-break:break-all; max-width:400rpx; }

.tag-btn { padding:4rpx 12rpx; border-radius:8rpx; font-size:12rpx; font-weight:bold; white-space:nowrap; }
.tag-btn.primary { background:#E3F2FD; color:#1565C0; }
.tag-btn.success { background:#E8F5E9; color:#2E7D32; }
.tag-btn.danger  { background:#FFEBEE; color:#C62828; }
.tag-btn.plain   { background:#F5F5F5; color:#555; border:1px solid #E0E0E0; }
.tag-btn.disabled { background:#F5F5F5; color:#bbb; }

.s-empty { font-size:12rpx; color:#aaa; padding:10rpx 0; text-align:center; }

.dev-list { display:flex; flex-direction:column; gap:4rpx; max-height:180rpx; overflow-y:auto; }
.dev-item { display:flex; align-items:center; justify-content:space-between; padding:7rpx 10rpx; background:#FAFAFA; border-radius:8rpx; border:1.5px solid transparent; }
.dev-item.bound { border-color:#D84315; background:#FFF8F5; }
.di-info { display:flex; flex-direction:column; gap:1rpx; flex:1; min-width:0; }
.di-name { font-size:14rpx; font-weight:500; color:#333; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.di-addr { font-size:11rpx; color:#aaa; font-family:monospace; }
.di-tag { font-size:11rpx; padding:2rpx 10rpx; border-radius:6rpx; font-weight:bold; flex-shrink:0; }
.di-tag.cur { background:#FFF3E0; color:#D84315; }
.di-tag.sel { background:#E3F2FD; color:#1565C0; }

.radio-group { display:flex; gap:20rpx; }
.radio-item { display:flex; align-items:center; gap:6rpx; font-size:14rpx; color:#666; }
.radio-item.active { color:#D84315; font-weight:bold; }
.radio-dot { width:16rpx; height:16rpx; border-radius:50%; border:2px solid #ccc; }
.radio-item.active .radio-dot { border-color:#D84315; background:#D84315; box-shadow:inset 0 0 0 2px #fff; }

.field-row { display:flex; align-items:center; gap:10rpx; }
.fr-label { font-size:13rpx; color:#666; width:70rpx; flex-shrink:0; }
.fr-input { flex:1; height:32rpx; border:1px solid #E0E0E0; border-radius:8rpx; padding:0 10rpx; font-size:13rpx; background:#FAFAFA; }
</style>