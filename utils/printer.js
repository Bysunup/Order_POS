/**
 * 经典蓝牙 SPP 热敏打印机工具
 * 适用于：得力DL581PW 等支持 SPP 协议的热敏打印机
 */

// ===================== 设置读写 =====================
export function getPrinterSettings() {
  const def = {
    wakelock: true,
    printer: {
      enabled: false,
      address: '',
      deviceName: '',
      paperSize: '58',
      storeName: '辉福煎粿',
      footerText: '谢谢惠顾，欢迎再次光临！'
    }
  };
  const s = uni.getStorageSync('pos_settings');
  if (!s) return def;
  return {
    wakelock: s.wakelock !== undefined ? s.wakelock : def.wakelock,
    printer: Object.assign({}, def.printer, s.printer || {})
  };
  delete merged.printer.charsPerLine;
  return merged;
}

export function saveAllSettings(settings) {
  uni.setStorageSync('pos_settings', settings);
}

// ===================== 文字排版工具 =====================
function displayWidth(str) {
  let w = 0;
  for (const ch of str) w += ch.charCodeAt(0) > 0x7f ? 2 : 1;
  return w;
}

// function padLine(left, right, lw) {
//   const gap = Math.max(1, lw - displayWidth(left) - displayWidth(right));
//   return left + ' '.repeat(gap) + right;
// }
	function padLine(left, right, lw) {
	  let rw = displayWidth(right);
	  let lw_ = displayWidth(left);
	  const gap = lw - lw_ - rw;
	  if (gap >= 1) {
		return left + ' '.repeat(gap) + right;
	  }
	  const maxLeft = lw - rw - 1;
	  if (maxLeft > 0) {
		left = truncateToWidth(left, maxLeft);
		const gap2 = lw - displayWidth(left) - rw;
		return left + ' '.repeat(Math.max(1, gap2)) + right;
	  }
	  right = truncateToWidth(right, lw - 2);
	  return left.charAt(0) + ' '.repeat(Math.max(1, lw - 1 - displayWidth(right))) + right;
	}

	function truncateToWidth(str, maxW) {
	  let w = 0;
	  let i = 0;
	  for (const ch of str) {
		const cw = ch.charCodeAt(0) > 0x7f ? 2 : 1;
		if (w + cw > maxW) break;
		w += cw;
		i++;
	  }
	  return [...str].slice(0, i).join('');
	}

function centerText(text, lw) {
  const pad = Math.max(0, Math.floor((lw - displayWidth(text)) / 2));
  return ' '.repeat(pad) + text;
}

// ===================== ESC/POS 指令 =====================
const CMD = {
  INIT:         [0x1B, 0x40],
  FONT_A:       [0x1B, 0x4D, 0x00],
  ALIGN_LEFT:   [0x1B, 0x61, 0x00],
  ALIGN_CENTER: [0x1B, 0x61, 0x01],
  ALIGN_RIGHT:  [0x1B, 0x61, 0x02],
  BOLD_ON:      [0x1B, 0x45, 0x01],
  BOLD_OFF:     [0x1B, 0x45, 0x00],
  FONT_2X:      [0x1D, 0x21, 0x11],
  FONT_NORMAL:  [0x1D, 0x21, 0x00],
  CUT:          [0x1D, 0x56, 0x42, 0x00],
  LF:           [0x0A]
};

function B(bytes) { return { type: 'bytes', data: bytes }; }
function T(text)  { return { type: 'text',  data: text  }; }
function TL(text) { return [T(text), B(CMD.LF)]; }

// ===================== 小票内容构建 =====================
export function buildParkReceipt(order, cfg) {
  const lw = cfg.paperSize === '80' ? 48 : 32;
  const c = [];

  c.push(B(CMD.INIT), B(CMD.FONT_A));

  // ---- 店名(放大居中) ----
  c.push(B(CMD.ALIGN_CENTER), B(CMD.BOLD_ON), B(CMD.FONT_2X));
  c.push(...TL(cfg.storeName || '点餐系统'));
  c.push(B(CMD.FONT_NORMAL), B(CMD.BOLD_OFF));
  c.push(...TL(''));
  c.push(...TL('** 挂单小票 **'));

  // ---- 桌号/时间 ----
  c.push(B(CMD.ALIGN_LEFT));
  c.push(...TL('-'.repeat(lw)));
  c.push(...TL('桌号: ' + order.tableNo + '号桌'));
  c.push(B(CMD.ALIGN_RIGHT));
  c.push(...TL('时间: ' + order.time));  
  c.push(B(CMD.ALIGN_LEFT));
  c.push(...TL('-'.repeat(lw)));

  // ---- 表头 ----
  c.push(B(CMD.BOLD_ON));
  c.push(...TL(padLine('商品', '数量    小计', lw)));
  c.push(B(CMD.BOLD_OFF));

  // ---- 商品 ----
  order.items.forEach(i => {
    const amt = (i.price * i.quantity).toFixed(2);
    c.push(...TL(padLine(i.name, 'x' + i.quantity + '  ￥' + amt, lw)));
  });

  // ---- 合计 ----
  c.push(...TL('-'.repeat(lw)));
  const qty = order.items.reduce((s, i) => s + i.quantity, 0);
  c.push(B(CMD.BOLD_ON));
  c.push(...TL(padLine('合计: ' + qty + '件', '￥' + order.totalAmount.toFixed(2), lw)));
  c.push(B(CMD.BOLD_OFF));
  c.push(...TL('='.repeat(lw)));

  // ---- 页脚 ----
  if (cfg.footerText) {
    c.push(B(CMD.ALIGN_CENTER));
    c.push(...TL(cfg.footerText));
  }

  // ---- 走纸+切刀 ----
  for (let i = 0; i < 4; i++) c.push(B(CMD.LF));
  c.push(B(CMD.CUT));

  return c;
}

export function buildTestReceipt(cfg) {
  const lw = cfg.paperSize === '80' ? 48 : 32;
  const d = new Date();
  const ts = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(v => String(v).padStart(2, '0')).join('-')
    + ' ' + [d.getHours(), d.getMinutes()].map(v => String(v).padStart(2, '0')).join(':');
  const c = [];
  c.push(B(CMD.INIT), B(CMD.FONT_A));
  c.push(B(CMD.ALIGN_CENTER), B(CMD.BOLD_ON));
  c.push(...TL('='.repeat(lw)));
  c.push(...TL('*** 打印测试 ***'));
  c.push(...TL('='.repeat(lw)));
  c.push(B(CMD.BOLD_OFF), B(CMD.ALIGN_LEFT));
  c.push(...TL(padLine('设备:', cfg.deviceName || '-', lw)));
  c.push(...TL(padLine('行宽:', lw + '字符', lw)));
  c.push(...TL(padLine('纸张:', cfg.paperSize + 'mm', lw)));
  c.push(...TL(padLine('时间:', ts, lw)));
  c.push(...TL('-'.repeat(lw)));
  c.push(B(CMD.ALIGN_CENTER));
  c.push(...TL('中文打印测试: 得力DL581PW'));
  c.push(...TL('1234567890 ABCDEF'));
  c.push(...TL('如果您能看到此内容'));
  c.push(...TL('说明打印机工作正常 ✓'));
  c.push(...TL('='.repeat(lw)));
  for (let i = 0; i < 4; i++) c.push(B(CMD.LF));
  c.push(B(CMD.CUT));
  return c;
}

// ===================== Android 经典蓝牙操作 =====================

const SPP_UUID = '00001101-0000-1000-8000-00805F9B34FB';

function getAdapter() {
  // #ifdef APP-PLUS
  const BluetoothAdapter = plus.android.importClass('android.bluetooth.BluetoothAdapter');
  return BluetoothAdapter.getDefaultAdapter();
  // #endif
  // #ifndef APP-PLUS
  return null;
  // #endif
}

/** 蓝牙是否已开启 */
export function isBluetoothOn() {
  // #ifdef APP-PLUS
  try {
    const a = getAdapter();
    return a && a.isEnabled();
  } catch (e) { return false; }
  // #endif
  return false;
}

/** 请求蓝牙相关权限（Android 6+ / 12+） */
export function requestPermissions() {
  return new Promise(resolve => {
    // #ifdef APP-PLUS
    try {
      const Build = plus.android.importClass('android.os.Build');
      let perms;
      if (Build.VERSION.SDK_INT >= 31) {
        perms = ['android.permission.BLUETOOTH_CONNECT', 'android.permission.BLUETOOTH_SCAN', 'android.permission.ACCESS_FINE_LOCATION'];
      } else {
        perms = ['android.permission.ACCESS_FINE_LOCATION'];
      }
      plus.android.requestPermissions(perms,
        (r) => resolve(!(r.deniedAlways && r.deniedAlways.length > 0)),
        () => resolve(false)
      );
    } catch (e) { resolve(true); }
    // #endif
    // #ifndef APP-PLUS
    resolve(false);
    // #endif
  });
}

/** 打开系统蓝牙设置（用于用户手动配对新设备） */
export function openSystemBluetooth() {
  // #ifdef APP-PLUS
  try {
    const Intent = plus.android.importClass('android.content.Intent');
    const Settings = plus.android.importClass('android.provider.Settings');
    const main = plus.android.runtimeMainActivity();
    const intent = new Intent(Settings.ACTION_BLUETOOTH_SETTINGS);
    main.startActivity(intent);
  } catch (e) { console.error(e); }
  // #endif
}

/** 获取系统已配对设备列表 */
export function getBondedDevices() {
  const list = [];
  // #ifdef APP-PLUS
  try {
    const adapter = getAdapter();
    if (!adapter || !adapter.isEnabled()) return list;
    const bonded = adapter.getBondedDevices();
    plus.android.importClass(bonded);
    const it = bonded.iterator();
    plus.android.importClass(it);
    while (it.hasNext()) {
      const d = it.next();
      plus.android.importClass(d);
      list.push({ name: d.getName() || '未知设备', address: d.getAddress() });
    }
  } catch (e) { console.error('getBondedDevices:', e); }
  // #endif
  return list;
}

/** 搜索新蓝牙设备（经典蓝牙 Discovery） */
let _receiver = null;

export function startDiscovery(onDevice, onFinish) {
  // #ifdef APP-PLUS
  try {
    stopDiscovery();
    const adapter = getAdapter();
    if (!adapter || !adapter.isEnabled()) { onFinish && onFinish(); return; }

    const main = plus.android.runtimeMainActivity();
    const IntentFilter = plus.android.importClass('android.content.IntentFilter');
    const BluetoothDevice = plus.android.importClass('android.bluetooth.BluetoothDevice');
    const BluetoothAdapter = plus.android.importClass('android.bluetooth.BluetoothAdapter');

    const filter = new IntentFilter();
    filter.addAction(BluetoothDevice.ACTION_FOUND);
    filter.addAction(BluetoothAdapter.ACTION_DISCOVERY_FINISHED);

    _receiver = plus.android.implements('io.dcloud.feature.internal.reflect.BroadcastReceiver', {
      onReceive(context, intent) {
        plus.android.importClass(intent);
        const action = intent.getAction();
        if (action === BluetoothDevice.ACTION_FOUND) {
          const dev = intent.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE);
          plus.android.importClass(dev);
          const name = dev.getName();
          if (name && onDevice) onDevice({ name, address: dev.getAddress() });
        } else if (action === BluetoothAdapter.ACTION_DISCOVERY_FINISHED) {
          onFinish && onFinish();
        }
      }
    });

    main.registerReceiver(_receiver, filter);
    adapter.startDiscovery();
  } catch (e) {
    console.error('startDiscovery:', e);
    onFinish && onFinish();
  }
  // #endif
}

export function stopDiscovery() {
  // #ifdef APP-PLUS
  try {
    const adapter = getAdapter();
    if (adapter && adapter.isDiscovering()) adapter.cancelDiscovery();
    if (_receiver) {
      plus.android.runtimeMainActivity().unregisterReceiver(_receiver);
      _receiver = null;
    }
  } catch (e) { _receiver = null; }
  // #endif
}

// ===================== SPP 连接并打印 =====================

/**
 * 连接打印机并发送指令
 * @param {string} address  蓝牙 MAC 地址
 * @param {Array}  commands 指令数组 [{type:'bytes',data:[...]},{type:'text',data:'...'}]
 */
export function connectAndPrint(address, commands) {
  return new Promise((resolve, reject) => {
    // setTimeout 让 UI 先渲染 loading
    setTimeout(() => {
      // #ifdef APP-PLUS
      let socket = null;
      try {
        const adapter = getAdapter();
        if (!adapter || !adapter.isEnabled()) throw new Error('蓝牙未开启');
        if (adapter.isDiscovering()) adapter.cancelDiscovery();

        const device = adapter.getRemoteDevice(address);
        plus.android.importClass(device);

        const UUID = plus.android.importClass('java.util.UUID');
        const sppUUID = UUID.fromString(SPP_UUID);

        // 尝试三种连接方式
        socket = _tryConnect(device, sppUUID);
        if (!socket) throw new Error('连接打印机失败，请确认设备已配对且已开机');

        const os = socket.getOutputStream();
        plus.android.importClass(os);

        // 用 ByteArrayOutputStream 拼合所有数据，一次写入
        const BAOS = plus.android.importClass('java.io.ByteArrayOutputStream');
        const JString = plus.android.importClass('java.lang.String');
        const baos = new BAOS();

        for (const cmd of commands) {
          if (cmd.type === 'bytes') {
            for (let i = 0; i < cmd.data.length; i++) baos.write(cmd.data[i]);
          } else if (cmd.type === 'text') {
            const s = new JString(cmd.data);
            const bytes = s.getBytes('GBK');
            baos.write(bytes);
          }
        }

        const allBytes = baos.toByteArray();
        baos.close();
        os.write(allBytes);
        os.flush();
        os.close();
        socket.close();
        socket = null;
        resolve();
      } catch (e) {
        if (socket) try { socket.close(); } catch (x) { /* ignore */ }
        reject(new Error(e.message || '打印失败'));
      }
      // #endif
      // #ifndef APP-PLUS
      reject(new Error('仅支持 APP 端'));
      // #endif
    }, 100);
  });
}

/** 三种方式尝试建立 RFCOMM 连接 */
function _tryConnect(device, sppUUID) {
  // 方式一：标准安全连接
  try {
    const s = device.createRfcommSocketToServiceRecord(sppUUID);
    plus.android.importClass(s);
    s.connect();
    return s;
  } catch (e) { /* fall through */ }

  // 方式二：非安全连接
  try {
    const s = device.createInsecureRfcommSocketToServiceRecord(sppUUID);
    plus.android.importClass(s);
    s.connect();
    return s;
  } catch (e) { /* fall through */ }

  // 方式三：反射 createRfcommSocket(port=1)
  try {
    const Integer = plus.android.importClass('java.lang.Integer');
    const m = device.getClass().getMethod('createRfcommSocket', [Integer.TYPE]);
    plus.android.importClass(m);
    const s = m.invoke(device, [1]);
    plus.android.importClass(s);
    s.connect();
    return s;
  } catch (e) { /* fall through */ }

  return null;
}