/* ===================================================================
   ระบบสหกรณ์กลาโหมออนไลน์ | Defense Coop Market
   script.js — Pure JavaScript (ไม่ใช้ Framework)
=================================================================== */
'use strict';

/* ============ Utilities ============ */
const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
const baht = (n) => Number(n).toLocaleString('th-TH') + ' ฿';
const money2 = (n) => Number(n).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const LS_KEY = 'defenseCoopMarket_v3';

/* ข้อมูลผู้ออกเอกสาร (สำหรับใบเสร็จ/ใบกำกับภาษี) */
const ORG = {
  name: 'สหกรณ์กลาโหม จำกัด',
  taxId: '0 9940 00100 12 3',
  addr: 'เลขที่ 1 ถนนสนามไชย แขวงพระบรมมหาราชวัง เขตพระนคร กรุงเทพมหานคร 10200',
  tel: '0 2222 1234',
};
const VAT_RATE = 0.07;

/* แปลงจำนวนเงินเป็นข้อความภาษาไทย (บาท/สตางค์) */
function bahtText(amount) {
  const numTxt = ['', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
  const unitTxt = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน'];
  function readGroup(str) {
    let s = '';
    const len = str.length;
    for (let i = 0; i < len; i++) {
      const d = +str[i];
      const pos = len - i - 1;
      if (d === 0) continue;
      if (pos === 1 && d === 1) s += 'สิบ';
      else if (pos === 1 && d === 2) s += 'ยี่สิบ';
      else if (pos === 0 && d === 1 && len > 1) s += 'เอ็ด';
      else s += numTxt[d] + unitTxt[pos];
    }
    return s;
  }
  function readFull(str) {
    if (str.length > 6) {
      const head = str.slice(0, str.length - 6);
      const tail = str.slice(str.length - 6);
      return readFull(head) + 'ล้าน' + readGroup(tail);
    }
    return readGroup(str);
  }
  amount = Math.round(Number(amount) * 100) / 100;
  const intPart = Math.floor(amount);
  const satang = Math.round((amount - intPart) * 100);
  let txt = (intPart === 0 ? 'ศูนย์' : readFull(String(intPart))) + 'บาท';
  txt += satang === 0 ? 'ถ้วน' : readGroup(String(satang)) + 'สตางค์';
  return txt;
}

/* ============ ชุดไอคอน SVG (เส้น สม่ำเสมอ) ============ */
const ICONS = {
  home: '<path d="M3 10.4 12 3l9 7.4"/><path d="M5 9.5V21h5v-6h4v6h5V9.5"/>',
  store: '<path d="M4 4h16l1.6 5H2.4z"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 9.5h19"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18"/><circle cx="17" cy="14" r="1.3"/>',
  gift: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8.5h14V12"/><path d="M12 8v12.5"/><path d="M12 8c-1-3-2.5-4-4-3s-.5 3 4 3Z"/><path d="M12 8c1-3 2.5-4 4-3s.5 3-4 3Z"/>',
  clipboard: '<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5V3.5h6v1"/><path d="M9 10h6M9 13.5h6M9 17h4"/>',
  building: '<rect x="4.5" y="3.5" width="15" height="17.5" rx="1.5"/><path d="M9.5 21v-4h5v4"/><path d="M8.5 7.5h2M13.5 7.5h2M8.5 11h2M13.5 11h2"/>',
  message: '<path d="M21 11.5a8 8 0 0 1-11.6 7.1L3 20.5l1.9-6A8 8 0 1 1 21 11.5Z"/>',
  sparkles: '<path d="M12 3.5l1.7 4.3 4.3 1.7-4.3 1.7L12 15.5l-1.7-4.3L6 9.5l4.3-1.7z"/><path d="M18.5 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  chart: '<path d="M3.5 20.5h17"/><rect x="5" y="11" width="3.3" height="6.5" rx=".5"/><rect x="10.3" y="7" width="3.3" height="10.5" rx=".5"/><rect x="15.6" y="13" width="3.3" height="4.5" rx=".5"/>',
  cart: '<circle cx="9.5" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/><path d="M2.5 3.5h2.3l2 12h11l1.7-8.5H6.2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-3.8-3.8"/>',
  plus: '<path d="M12 5.5v13M5.5 12h13"/>',
  minus: '<path d="M5.5 12h13"/>',
  check: '<path d="M5 12.5 10 17l9-10"/>',
  'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.4 2.4 4.6-5"/>',
  'x-circle': '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
  'map-pin': '<path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2.2"/><path d="M5 15V5.5A1.5 1.5 0 0 1 6.5 4H15"/>',
  scan: '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><path d="M4 12h16"/>',
  phone: '<path d="M5 4.5h3l1.4 4.5-2 1.4a12 12 0 0 0 6 6l1.4-2 4.5 1.4v3a1.4 1.4 0 0 1-1.5 1.4A15.5 15.5 0 0 1 4 5.9 1.4 1.4 0 0 1 5 4.5Z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8h.01"/>',
  alert: '<path d="M12 3.5 2.5 20h19L12 3.5Z"/><path d="M12 10v4.5M12 17.3h.01"/>',
  bell: '<path d="M6.5 9.5a5.5 5.5 0 0 1 11 0c0 4.5 2 5.5 2 5.5H4.5s2-1 2-5.5Z"/><path d="M10 19a2 2 0 0 0 4 0"/>',
  star: '<path d="m12 3.5 2.5 5.3 5.7.8-4.2 4 1 5.6L12 16.5 6.9 19.3l1-5.6-4.1-4 5.7-.8z"/>',
  percent: '<path d="M19 5.5 5 18.5"/><circle cx="7.5" cy="8" r="1.8"/><circle cx="16.5" cy="16" r="1.8"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  shield: '<path d="M12 3 5 6v5.2c0 4.7 3 7.8 7 9.6 4-1.8 7-4.9 7-9.6V6z"/>',
  refresh: '<path d="M20.5 12a8.5 8.5 0 1 1-2.5-6"/><path d="M20.5 4v5h-5"/>',
  'trending-down': '<path d="M3.5 7 10 13.5l3.5-3.5L20.5 17"/><path d="M20.5 12.5V17h-4.5"/>',
  'trending-up': '<path d="M3.5 17 10 10.5l3.5 3.5L20.5 7"/><path d="M20.5 11.5V7h-4.5"/>',
  'truck-off': '<path d="M3 6.5h10v9H3z"/><path d="M13 9h4l3.5 3.5v3H18"/><circle cx="8" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/><path d="M3.5 3.5 20.5 20.5"/>',
  'chevron-left': '<path d="m14.5 6-6 6 6 6"/>',
  send: '<path d="M21 11.5 4 4l3 7.5L4 19z"/><path d="M7 11.5h14"/>',
  /* ไอคอนสินค้า */
  wheat: '<path d="M12 21V8.5"/><path d="M12 9.5c-2.4 0-3.5-1.6-3.5-3.5 2.4 0 3.5 1.6 3.5 3.5Z"/><path d="M12 9.5c2.4 0 3.5-1.6 3.5-3.5-2.4 0-3.5 1.6-3.5 3.5Z"/><path d="M12 15c-2.4 0-3.5-1.6-3.5-3.5 2.4 0 3.5 1.6 3.5 3.5Z"/><path d="M12 15c2.4 0 3.5-1.6 3.5-3.5-2.4 0-3.5 1.6-3.5 3.5Z"/>',
  droplet: '<path d="M12 3.5s6 6.3 6 10.5a6 6 0 0 1-12 0c0-4.2 6-10.5 6-10.5Z"/>',
  egg: '<path d="M12 3.5c3.3 0 5.5 5 5.5 9a5.5 5.5 0 0 1-11 0c0-4 2.2-9 5.5-9Z"/>',
  bottle: '<path d="M10 3.5h4V6l1.4 2v11.5a1.5 1.5 0 0 1-1.5 1.5h-3.8a1.5 1.5 0 0 1-1.5-1.5V8L10 6z"/><path d="M9 12.5h6"/>',
  box: '<rect x="4.5" y="7.5" width="15" height="12.5" rx="1.5"/><path d="M4.5 11.5h15M9.5 7.5V4.5h5v3"/>',
  spray: '<rect x="8" y="9" width="7" height="11.5" rx="1.5"/><path d="M9.5 9V5.5h4V9"/><path d="M16 4.5h2M16 7h3M16 9.5h2"/>',
  cup: '<path d="M5.5 8.5h11v5.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16.5 9.5h2a2 2 0 0 1 0 4h-2"/><path d="M8 3.5v2M11 3.5v2M14 3.5v2"/>',
  can: '<rect x="6.5" y="4" width="11" height="16" rx="2"/><path d="M6.5 8h11"/>',
  /* ไอคอนของรางวัล */
  bag: '<path d="M6 8h12l1 11.5H5z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  umbrella: '<path d="M3.5 12a8.5 8.5 0 0 1 17 0z"/><path d="M12 12v6.5a2 2 0 0 1-4 0"/><path d="M12 5V3"/>',
  kettle: '<rect x="6.5" y="7.5" width="9" height="12.5" rx="2"/><path d="M15.5 10h2.6l-1 4.2"/><path d="M9 7.5V5.5h4.5v2"/><path d="M9 12h4.5"/>',
  pot: '<path d="M5 10.5h14V16a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z"/><path d="M3.5 10.5h17"/><path d="M8 10.5V8.5a4 4 0 0 1 8 0v2"/><path d="M12 5.5V3.5"/>',
  fan: '<circle cx="12" cy="9" r="6"/><circle cx="12" cy="9" r="1.4"/><path d="M12 9c-2.5-.8-4-2.2-3.3-3.6S12 5 12 9M12 9c2.5.8 4 2.2 3.3 3.6S12 13 12 9"/><path d="M12 15v4M9 21h6"/>',
  iron: '<path d="M3.5 16a8.5 8.5 0 0 1 8.5-6h7.5a1 1 0 0 1 1 1v2a2.5 2.5 0 0 1-2.5 2.5H3.5z"/><path d="M6 19h9"/>',
  lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  'chevron-down': '<path d="m6 9.5 6 6 6-6"/>',
  logout: '<path d="M15 4.5h3.5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H15"/><path d="M10 17l-5-5 5-5"/><path d="M5 12h11"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1.3"/><circle cx="4" cy="12" r="1.3"/><circle cx="4" cy="18" r="1.3"/>',
  edit: '<path d="M4 20.5h4l10.5-10.5-4-4L4 16.5z"/><path d="m13.5 6.5 4 4"/>',
  'eye-off': '<path d="M3 3l18 18"/><path d="M10.6 5.2A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.1 3.8M6.2 6.2A17.4 17.4 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 3.3-.6"/><path d="M9.5 9.5a3 3 0 0 0 4.2 4.2"/>',
  'file-text': '<path d="M6.5 3.5h7l4 4V20a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z"/><path d="M13 3.5V8h4.5"/><path d="M9 12.5h6M9 16h6"/>',
  receipt: '<path d="M6 3.5h12v17l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3z"/><path d="M9 8h6M9 11.5h6M9 15h3"/>',
  printer: '<path d="M7 9V3.5h10V9"/><rect x="4.5" y="9" width="15" height="7" rx="1.5"/><path d="M7 14h10v6.5H7z"/><path d="M16.5 12h.01"/>',
};
function icon(name, extra = '') {
  return `<svg class="ic ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}
function hydrateIcons(ctx = document) {
  $$('[data-icon]', ctx).forEach(el => { el.innerHTML = icon(el.dataset.icon); el.removeAttribute('data-icon'); });
}

/* รูปสินค้า: ใช้ไฟล์ภาพถ้ามี (images/products/<id>.png หรือกำหนด p.img เอง)
   ถ้าโหลดรูปไม่สำเร็จ จะ fallback กลับเป็นไอคอนเส้นอัตโนมัติ */
function productMedia(p) {
  const src = p.img || `images/products/${p.id}.jpg`;
  return `<img class="prod-img" src="${src}" alt="${p.name}" loading="lazy" data-fb="${p.icon}" onerror="prodImgError(this)">`;
}
function prodImgError(img) {
  const span = document.createElement('span');
  span.innerHTML = icon(img.getAttribute('data-fb') || 'box');
  const svg = span.firstElementChild;
  if (svg) img.replaceWith(svg);
}
function rewardMedia(r) {
  const src = r.img || `images/rewards/${r.id}.jpg`;
  return `<img class="reward-img" src="${src}" alt="${r.name}" loading="lazy" data-fb="${r.icon}" onerror="prodImgError(this)">`;
}
/* QR พร้อมเพย์: ใช้รูปจริง images/qr-code.png ถ้ามี
   ถ้าโหลดไม่สำเร็จ จะ fallback เป็นลาย QR ที่ระบบวาดให้อัตโนมัติ */
function qrPayMedia(seedStr) {
  return `<img class="modal__qr-img" src="images/qr-code.png" alt="QR พร้อมเพย์ สำหรับชำระเงิน" data-fb="${seedStr}" onerror="qrImgError(this)">`;
}
function qrImgError(img) {
  const wrap = document.createElement('div');
  wrap.className = 'modal__qr';
  wrap.innerHTML = qrCells(img.getAttribute('data-fb') || 'PAY');
  img.replaceWith(wrap);
}

/* ============ ข้อมูลเริ่มต้น ============ */
const SEED = {
  member: {
    name: 'สมชาย ใจดี', unit: 'สำนักงานปลัดกระทรวงกลาโหม',
    creditTotal: 10000, creditUsed: 2450, points: 1850, pointsExpiring: 150,
    dividend: 1250, yearSpend: 18650, dueDate: '2026-06-30',
  },
  branches: [
    { id: 'b1', name: 'สาขากลาโหมกลาง',                area: 'ถนนสนามไชย เขตพระนคร' },
    { id: 'b2', name: 'สาขาแจ้งวัฒนะ',                 area: 'ศูนย์ราชการแจ้งวัฒนะ' },
    { id: 'b3', name: 'สาขาพระราม 5',                  area: 'ถนนนครอินทร์ นนทบุรี' },
    { id: 'b4', name: 'ร้านสหกรณ์ย่อยประจำหน่วยงาน',  area: 'ภายในหน่วยงานของท่าน' },
  ],
  products: [
    { id: 'p1',  name: 'ข้าวหอมมะลิ 5 กก.',       cat: 'สินค้าจำเป็น', price: 220, stock: 48, icon: 'wheat',   payLater: true,  promo: false },
    { id: 'p2',  name: 'น้ำดื่มแพ็ก 12 ขวด',      cat: 'เครื่องดื่ม',  price: 60,  stock: 12, icon: 'droplet', payLater: true,  promo: true  },
    { id: 'p3',  name: 'ไข่ไก่ 30 ฟอง',           cat: 'สินค้าจำเป็น', price: 135, stock: 30, icon: 'egg',     payLater: true,  promo: false },
    { id: 'p4',  name: 'น้ำปลา',                   cat: 'อาหารแห้ง',    price: 35,  stock: 60, icon: 'bottle',  payLater: true,  promo: false },
    { id: 'p5',  name: 'กระดาษทิชชู่',             cat: 'ของใช้ในบ้าน', price: 89,  stock: 25, icon: 'box',     payLater: true,  promo: false },
    { id: 'p6',  name: 'ผงซักฟอก',                 cat: 'ของใช้ในบ้าน', price: 129, stock: 18, icon: 'spray',   payLater: true,  promo: true  },
    { id: 'p7',  name: 'บะหมี่กึ่งสำเร็จรูปแพ็ก',  cat: 'อาหารแห้ง',    price: 55,  stock: 40, icon: 'box',     payLater: false, promo: false },
    { id: 'p8',  name: 'น้ำมันพืช',                cat: 'สินค้าจำเป็น', price: 48,  stock: 8,  icon: 'bottle',  payLater: true,  promo: false },
    { id: 'p9',  name: 'นมกล่อง UHT แพ็ก 6',       cat: 'เครื่องดื่ม',  price: 78,  stock: 22, icon: 'box',     payLater: true,  promo: false },
    { id: 'p10', name: 'ปลากระป๋อง 3 กระป๋อง',    cat: 'อาหารแห้ง',    price: 65,  stock: 35, icon: 'can',     payLater: true,  promo: true  },
    { id: 'p11', name: 'สบู่เหลวรีฟิล',           cat: 'ของใช้ในบ้าน', price: 99,  stock: 16, icon: 'droplet', payLater: false, promo: false },
    { id: 'p12', name: 'กาแฟ 3in1 แพ็ก',          cat: 'เครื่องดื่ม',  price: 89,  stock: 27, icon: 'cup',     payLater: true,  promo: false },
    { id: 'p13', name: 'น้ำตาลทรายขาว 1 กก.',     cat: 'สินค้าจำเป็น', price: 28,  stock: 54, icon: 'box',     payLater: true,  promo: false },
    { id: 'p14', name: 'เกลือป่นเสริมไอโอดีน',    cat: 'อาหารแห้ง',    price: 15,  stock: 70, icon: 'box',     payLater: false, promo: false },
    { id: 'p15', name: 'ซอสหอยนางรม',             cat: 'อาหารแห้ง',    price: 42,  stock: 9,  icon: 'bottle',  payLater: true,  promo: true  },
    { id: 'p16', name: 'น้ำส้มสายชูกลั่น',        cat: 'อาหารแห้ง',    price: 22,  stock: 48, icon: 'bottle',  payLater: false, promo: false },
    { id: 'p17', name: 'นมข้นหวาน',               cat: 'เครื่องดื่ม',  price: 32,  stock: 33, icon: 'can',     payLater: true,  promo: false },
    { id: 'p18', name: 'น้ำผลไม้ UHT แพ็ก 6',     cat: 'เครื่องดื่ม',  price: 69,  stock: 20, icon: 'box',     payLater: true,  promo: true  },
    { id: 'p19', name: 'ชาเขียวขวด แพ็ก 6',       cat: 'เครื่องดื่ม',  price: 75,  stock: 7,  icon: 'droplet', payLater: true,  promo: false },
    { id: 'p20', name: 'น้ำยาล้างจาน',            cat: 'ของใช้ในบ้าน', price: 45,  stock: 26, icon: 'spray',   payLater: true,  promo: false },
    { id: 'p21', name: 'น้ำยาถูพื้น',             cat: 'ของใช้ในบ้าน', price: 59,  stock: 14, icon: 'bottle',  payLater: true,  promo: false },
    { id: 'p22', name: 'ถุงขยะม้วน แพ็ก',         cat: 'ของใช้ในบ้าน', price: 39,  stock: 0,  icon: 'box',     payLater: false, promo: false },
    { id: 'p23', name: 'ข้าวกล้องหอมมะลิ 5 กก.',  cat: 'สินค้าจำเป็น', price: 250, stock: 18, icon: 'wheat',   payLater: true,  promo: false },
    { id: 'p24', name: 'ปลากระป๋องซอสมะเขือเทศ',  cat: 'อาหารแห้ง',    price: 23,  stock: 40, icon: 'can',     payLater: true,  promo: true  },
  ],
  cart: {}, orders: [], lastOrder: null, orderSeq: 0, redemptions: [],
  dailySales: [42000, 38500, 51000, 47800, 55200, 61000, 58400],
};

// ของรางวัลแลกแต้ม (เรียงจากแต้มน้อยไปมาก)
const REWARDS = [
  { id: 'rw1', name: 'ถุงผ้าสหกรณ์รักษ์โลก', icon: 'bag',      points: 250 },
  { id: 'rw2', name: 'ร่มพับสหกรณ์',          icon: 'umbrella', points: 400 },
  { id: 'rw3', name: 'ชุดแก้วน้ำเซรามิก',      icon: 'cup',      points: 600 },
  { id: 'rw4', name: 'กล่องถนอมอาหาร 3 ชิ้น',  icon: 'box',      points: 800 },
  { id: 'rw5', name: 'กระติกน้ำร้อนไฟฟ้า',     icon: 'kettle',   points: 1200 },
  { id: 'rw6', name: 'พัดลมตั้งโต๊ะ',          icon: 'fan',      points: 1500 },
  { id: 'rw7', name: 'หม้อหุงข้าวไฟฟ้า',       icon: 'pot',      points: 1800 },
  { id: 'rw8', name: 'เตารีดไอน้ำ',            icon: 'iron',     points: 2200 },
];

const CATEGORIES = ['ทั้งหมด', 'สินค้าจำเป็น', 'อาหารแห้ง', 'เครื่องดื่ม', 'ของใช้ในบ้าน', 'สินค้าโปรโมชัน', 'ใช้ Pay Later ได้'];
const CAT_THUMB = { 'สินค้าจำเป็น': 'essential', 'อาหารแห้ง': 'dry', 'เครื่องดื่ม': 'drink', 'ของใช้ในบ้าน': 'house' };
const HOME_CATS = [
  { label: 'สินค้าจำเป็น', icon: 'wheat' }, { label: 'อาหารแห้ง', icon: 'box' },
  { label: 'เครื่องดื่ม', icon: 'cup' }, { label: 'ของใช้ในบ้าน', icon: 'spray' },
  { label: 'สินค้าโปรโมชัน', icon: 'percent' }, { label: 'ใช้ Pay Later ได้', icon: 'card' },
];

/* ============ Auth & Roles (RBAC) ============ */
const AUTH_KEY = 'defenseCoopMarket_auth';
const REMEMBER_KEY = 'defenseCoopMarket_remember';
const USERS = [
  { username: 'member', password: '1234', role: 'member',    name: 'สมชาย ใจดี',       unit: 'สำนักงานปลัดกระทรวงกลาโหม' },
  { username: 'staff',  password: '1234', role: 'merchant',  name: 'สมศักดิ์ ตั้งใจ',   unit: 'ร้านสหกรณ์ย่อย สาขาแจ้งวัฒนะ' },
  { username: 'admin',  password: '1234', role: 'executive', name: 'พ.อ. วิชัย มั่นคง', unit: 'สหกรณ์กลาโหม (ส่วนกลาง)' },
];
const NAV_ITEMS = {
  home:     { label: 'หน้าแรก',          short: 'หน้าแรก',  icon: 'home' },
  shop:     { label: 'สินค้า',           short: 'สินค้า',   icon: 'store' },
  paylater: { label: 'วงเงิน Pay Later',  short: 'วงเงิน',   icon: 'wallet' },
  points:   { label: 'แต้ม / ปันผล',      short: 'แต้ม',     icon: 'gift' },
  orders:   { label: 'สถานะคำสั่งซื้อ',   short: 'ออเดอร์',  icon: 'clipboard' },
  lineoa:   { label: 'LINE OA',           short: 'LINE',     icon: 'message' },
  merchant: { label: 'ระบบร้านค้า',       short: 'ร้านค้า',  icon: 'building' },
  inventory:{ label: 'คลังสินค้า',        short: 'คลัง',     icon: 'box' },
  admin:    { label: 'ผู้บริหาร',         short: 'ภาพรวม',   icon: 'chart' },
  branches: { label: 'จัดการสาขา',        short: 'สาขา',     icon: 'building' },
  ai:       { label: 'ผู้ช่วยวิเคราะห์',  short: 'ผู้ช่วย',  icon: 'sparkles' },
  cart:     { label: 'ตะกร้า',            short: 'ตะกร้า',   icon: 'cart' },
};
const ROLES = {
  member:    { label: 'สมาชิกสหกรณ์',      home: 'home',     cart: true,  chatbot: true,  line: true,
               nav: ['home', 'shop', 'paylater', 'points', 'orders', 'lineoa'],
               bottomnav: ['home', 'shop', 'cart', 'orders', 'paylater'] },
  merchant:  { label: 'เจ้าหน้าที่ร้านค้า', home: 'merchant', cart: false, chatbot: true, line: false,
               nav: ['merchant', 'inventory', 'ai'],
               bottomnav: ['merchant', 'inventory', 'ai'] },
  executive: { label: 'ผู้บริหารระดับสูง',  home: 'admin',    cart: false, chatbot: true, line: false,
               nav: ['admin', 'branches'],
               bottomnav: ['admin', 'branches'] },
};
let currentUser = null;
function roleCfg() { return ROLES[currentUser ? currentUser.role : 'member']; }
function allowedSections() { const r = roleCfg(); return new Set([...r.nav, ...r.bottomnav]); }

const STATUS = {
  wait:   { label: 'รอร้านยืนยัน',      badge: 'badge--wait',   step: 0 },
  prep:   { label: 'ร้านกำลังจัดสินค้า', badge: 'badge--prep',   step: 1 },
  ready:  { label: 'พร้อมรับสินค้า',     badge: 'badge--ready',  step: 2 },
  done:   { label: 'รับสินค้าแล้ว',      badge: 'badge--done',   step: 3 },
  cancel: { label: 'ยกเลิกแล้ว',         badge: 'badge--cancel', step: -1 },
};
const STATUS_FLOW = ['wait', 'prep', 'ready', 'done'];
const TIMELINE = [
  { key: 'wait',  icon: 'clipboard', label: 'รอร้านยืนยัน' },
  { key: 'prep',  icon: 'box',       label: 'กำลังจัดสินค้า' },
  { key: 'ready', icon: 'check-circle', label: 'พร้อมรับสินค้า' },
  { key: 'done',  icon: 'store',     label: 'รับสินค้าแล้ว' },
];
const STATUS_MSG = {
  wait:   'ร้านได้รับคำสั่งซื้อแล้ว กำลังตรวจสอบก่อนเริ่มจัดของ',
  prep:   'ร้านกำลังจัดเตรียมสินค้าของคุณ',
  ready:  'สินค้าพร้อมแล้ว นำรหัสรับสินค้าไปแสดงที่สาขาได้เลย',
  done:   'รับสินค้าเรียบร้อยแล้ว ขอบคุณที่ใช้บริการสหกรณ์',
  cancel: 'คำสั่งซื้อนี้ถูกยกเลิกแล้ว',
};

/* ============ State ============ */
let state;

function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      state = JSON.parse(raw);
      state.products = SEED.products.map(p => {
        const ex = (state.products || []).find(x => x.id === p.id);
        return ex ? { ...p, stock: ex.stock } : { ...p };
      });
      state.branches = SEED.branches;
      state.dailySales = state.dailySales || SEED.dailySales;
      state.redemptions = state.redemptions || [];
      return;
    }
  } catch (e) { /* ignore */ }
  state = JSON.parse(JSON.stringify(SEED));
  seedDemoOrders();
}
function saveState() { localStorage.setItem(LS_KEY, JSON.stringify(state)); }

function seedDemoOrders() {
  state.orderSeq = 9;
  state.orders = [
    { id: 'ORDER-2026-0001', customer: 'สมชาย ใจดี',
      items: [{ id: 'p1', name: 'ข้าวหอมมะลิ 5 กก.', price: 220, qty: 1, icon: 'wheat' }, { id: 'p3', name: 'ไข่ไก่ 30 ฟอง', price: 135, qty: 1, icon: 'egg' }],
      total: 355, pay: 'later', branchId: 'b2', note: 'ขอรับช่วงเย็น', paid: false,
      status: 'ready', date: '2026-06-03', due: '2026-06-30', points: 3, pickup: 'PK-7741', pickupTime: 'วันนี้ 15:00–18:00 น.' },
    { id: 'ORDER-2026-0002', customer: 'สมหญิง รักชาติ',
      items: [{ id: 'p2', name: 'น้ำดื่มแพ็ก 12 ขวด', price: 60, qty: 2, icon: 'droplet' }],
      total: 120, pay: 'now', branchId: 'b1', note: '', paid: true,
      status: 'wait', date: '2026-06-04', due: null, points: 1, pickup: 'PK-5520', pickupTime: 'วันนี้ 12:00–15:00 น.' },
    { id: 'ORDER-2026-0003', customer: 'ประยุทธ มั่นคง',
      items: [{ id: 'p7', name: 'บะหมี่กึ่งสำเร็จรูปแพ็ก', price: 55, qty: 2, icon: 'box' }, { id: 'p10', name: 'ปลากระป๋อง 3 กระป๋อง', price: 65, qty: 1, icon: 'can' }],
      total: 175, pay: 'qr', branchId: 'b2', note: 'ขอใบเสร็จ', paid: true,
      status: 'prep', date: '2026-06-04', due: null, points: 1, pickup: 'PK-3310', pickupTime: 'วันนี้ 12:00–15:00 น.' },
    { id: 'ORDER-2026-0004', customer: 'สมชาย ใจดี',
      items: [{ id: 'p2', name: 'น้ำดื่มแพ็ก 12 ขวด', price: 60, qty: 1, icon: 'droplet' }, { id: 'p1', name: 'ข้าวหอมมะลิ 5 กก.', price: 220, qty: 1, icon: 'wheat' }],
      total: 280, pay: 'qr', branchId: 'b1', note: '', paid: true,
      status: 'done', date: '2026-06-02', due: null, points: 2, pickup: 'PK-1189', pickupTime: 'วันนี้ 15:00–18:00 น.' },
    { id: 'ORDER-2026-0005', customer: 'วิภา สุขใจ',
      items: [{ id: 'p6', name: 'ผงซักฟอก', price: 129, qty: 1, icon: 'spray' }, { id: 'p5', name: 'กระดาษทิชชู่', price: 89, qty: 2, icon: 'box' }],
      total: 307, pay: 'later', branchId: 'b3', note: '', paid: false,
      status: 'wait', date: '2026-06-04', due: '2026-06-30', points: 3, pickup: 'PK-8842', pickupTime: 'พรุ่งนี้ 09:00–12:00 น.' },
    { id: 'ORDER-2026-0006', customer: 'สมชาย ใจดี',
      items: [{ id: 'p12', name: 'กาแฟ 3in1 แพ็ก', price: 89, qty: 1, icon: 'cup' }, { id: 'p9', name: 'นมกล่อง UHT แพ็ก 6', price: 78, qty: 1, icon: 'box' }],
      total: 167, pay: 'later', branchId: 'b2', note: '', paid: false,
      status: 'prep', date: '2026-06-04', due: '2026-06-30', points: 1, pickup: 'PK-2207', pickupTime: 'พรุ่งนี้ 13:00–16:00 น.' },
    { id: 'ORDER-2026-0007', customer: 'อนุชา กล้าหาญ',
      items: [{ id: 'p8', name: 'น้ำมันพืช', price: 48, qty: 2, icon: 'bottle' }, { id: 'p4', name: 'น้ำปลา', price: 35, qty: 1, icon: 'bottle' }],
      total: 131, pay: 'qr', branchId: 'b3', note: '', paid: true,
      status: 'ready', date: '2026-06-03', due: null, points: 1, pickup: 'PK-6655', pickupTime: 'วันนี้ 15:00–18:00 น.' },
    { id: 'ORDER-2026-0008', customer: 'สมหญิง รักชาติ',
      items: [{ id: 'p11', name: 'สบู่เหลวรีฟิล', price: 99, qty: 1, icon: 'droplet' }, { id: 'p2', name: 'น้ำดื่มแพ็ก 12 ขวด', price: 60, qty: 1, icon: 'droplet' }],
      total: 159, pay: 'now', branchId: 'b1', note: '', paid: true,
      status: 'done', date: '2026-06-01', due: null, points: 1, pickup: 'PK-4471', pickupTime: 'วันนี้ 12:00–15:00 น.' },
    { id: 'ORDER-2026-0009', customer: 'ประยุทธ มั่นคง',
      items: [{ id: 'p7', name: 'บะหมี่กึ่งสำเร็จรูปแพ็ก', price: 55, qty: 1, icon: 'box' }],
      total: 55, pay: 'now', branchId: 'b2', note: 'ลูกค้าขอยกเลิก', paid: true,
      status: 'cancel', date: '2026-06-02', due: null, points: 0, pickup: 'PK-9903', pickupTime: 'วันนี้ 12:00–15:00 น.' },
  ];
}

/* ============ Navigation ============ */
function navigate(section) {
  if (currentUser && !allowedSections().has(section)) section = roleCfg().home;
  $$('.section').forEach(s => s.classList.remove('is-active'));
  const target = $('#section-' + section);
  if (target) target.classList.add('is-active');
  $$('[data-nav]').forEach(el => el.classList.toggle('is-active', el.dataset.nav === section));
  closeDrawer();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  const r = { shop: renderProducts, cart: renderCart, paylater: renderPayLater, points: renderPoints,
              orders: renderOrders, merchant: renderMerchant, inventory: renderInventory, admin: renderAdmin, branches: renderBranches, home: renderHome, ai: renderAi };
  if (r[section]) r[section]();
}

/* ============ Toast / Modal / Drawer ============ */
function toast(msg, type = 'info') {
  const wrap = $('#toastWrap');
  const el = document.createElement('div');
  el.className = 'toast ' + (type ? 'toast--' + type : '');
  const ic = { success: 'check-circle', warning: 'alert', error: 'x-circle', line: 'message', info: 'info' }[type] || 'info';
  el.innerHTML = icon(ic) + `<span>${msg}</span>`;
  wrap.appendChild(el);
  setTimeout(() => { el.classList.add('is-out'); setTimeout(() => el.remove(), 300); }, 3200);
}
function openModal(html) { $('#modalBox').innerHTML = html; hydrateIcons($('#modalBox')); $('#modal').classList.add('is-open'); $('#modal').setAttribute('aria-hidden', 'false'); }
function closeModal() { $('#modal').classList.remove('is-open', 'modal--wide'); $('#modal').setAttribute('aria-hidden', 'true'); }
function openDrawer() { $('#mobileDrawer').classList.add('is-open'); $('#mobileMenuBtn').setAttribute('aria-expanded', 'true'); }
function closeDrawer() { $('#mobileDrawer').classList.remove('is-open'); $('#mobileMenuBtn').setAttribute('aria-expanded', 'false'); }

/* ============ Auth ============ */
function restoreAuth() {
  try { const raw = localStorage.getItem(AUTH_KEY); if (raw) { const d = JSON.parse(raw); currentUser = USERS.find(u => u.username === d.username) || null; } } catch (e) { /* ignore */ }
}
function renderLoginRoles() {
  const meta = {
    member:    { ic: 'user',     d: 'สั่งสินค้า · วงเงิน · แต้ม · ออเดอร์' },
    merchant:  { ic: 'building', d: 'จัดการออเดอร์ · สต็อกสินค้า' },
    executive: { ic: 'chart',    d: 'ภาพรวมทุกสาขา · รายงานผู้บริหาร' },
  };
  $('#loginRoles').innerHTML = USERS.map(u => {
    const m = meta[u.role];
    return `<button class="login-role" data-login-role="${u.role}">
      <span class="login-role__ic login-role__ic--${u.role}">${icon(m.ic)}</span>
      <span class="login-role__body"><span class="login-role__title">${ROLES[u.role].label}</span><span class="login-role__desc">${m.d}</span></span>
      ${icon('arrow-right', 'login-role__arrow')}
    </button>`;
  }).join('');
}
function doLogin(username, password) {
  const u = USERS.find(x => x.username === (username || '').trim() && x.password === password);
  if (!u) {
    const er = $('#loginError'); er.hidden = false;
    er.innerHTML = icon('alert') + '<span>ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง (เดโม: รหัสผ่าน 1234)</span>';
    $('#loginUser').setAttribute('aria-invalid', 'true');
    $('#loginPass').setAttribute('aria-invalid', 'true');
    const card = $('.login__card'); card.classList.remove('is-error'); void card.offsetWidth; card.classList.add('is-error');
    return false;
  }
  currentUser = u;
  localStorage.setItem(AUTH_KEY, JSON.stringify({ username: u.username }));
  if ($('#rememberMe').checked) localStorage.setItem(REMEMBER_KEY, u.username);
  else localStorage.removeItem(REMEMBER_KEY);
  $('#loginError').hidden = true;
  $('#loginUser').removeAttribute('aria-invalid');
  $('#loginPass').removeAttribute('aria-invalid');
  showAuthLoader(u);
  return true;
}
function showAuthLoader(u) {
  const r = ROLES[u.role];
  $('#authLoaderName').textContent = 'ยินดีต้อนรับ, ' + u.name;
  $('#authLoaderMsg').textContent = 'กำลังเตรียมข้อมูลสำหรับ' + r.label + '...';
  const loader = $('#authLoader');
  loader.hidden = false;
  loader.classList.remove('is-out');
  // เริ่ม progress bar ใหม่ทุกครั้ง
  const bar = $('#authLoaderBar');
  bar.classList.remove('is-run'); void bar.offsetWidth; bar.classList.add('is-run');
  setTimeout(() => {
    enterApp();                         // เตรียมแอปไว้ด้านหลัง loader
    loader.classList.add('is-out');     // ค่อย ๆ จางเผยหน้าแอป
    setTimeout(() => { loader.hidden = true; loader.classList.remove('is-out'); }, 420);
  }, 1500);
}
function togglePassword() {
  const inp = $('#loginPass');
  const showing = inp.type === 'text';
  inp.type = showing ? 'password' : 'text';
  const eye = $('#loginEye');
  eye.innerHTML = icon(showing ? 'eye' : 'eye-off');
  eye.setAttribute('aria-label', showing ? 'แสดงรหัสผ่าน' : 'ซ่อนรหัสผ่าน');
  eye.setAttribute('aria-pressed', String(!showing));
}
function checkCapsLock(e) {
  const on = typeof e.getModifierState === 'function' && e.getModifierState('CapsLock');
  $('#capsWarn').hidden = !on;
}
function confirmLogout() {
  closeUserMenu(); closeDrawer();
  openModal(`
    <h3 class="modal__title">${icon('logout')} ออกจากระบบ</h3>
    <p class="modal__desc">คุณต้องการออกจากระบบใช่หรือไม่? ระบบจะกลับไปยังหน้าเข้าสู่ระบบ</p>
    <div class="modal__actions">
      <button class="btn btn--ghost" data-modal-close>ยกเลิก</button>
      <button class="btn btn--danger" id="confirmLogoutBtn">${icon('logout')}ออกจากระบบ</button>
    </div>`);
  $('#confirmLogoutBtn').onclick = () => { closeModal(); logout(); };
}
function quickLogin(role) {
  const u = USERS.find(x => x.role === role);
  $('#loginUser').value = u.username; $('#loginPass').value = u.password;
  doLogin(u.username, u.password);
}
function logout() {
  currentUser = null;
  localStorage.removeItem(AUTH_KEY);
  closeUserMenu(); closeDrawer(); cbClose();
  $('#loginPass').value = '';
  $('#cbFab').hidden = true;
  $('#loginScreen').hidden = false;
  document.documentElement.classList.add('is-auth-open');
}
function resetDemo() {
  closeUserMenu(); closeDrawer();
  openModal(`
    <h3 class="modal__title">${icon('refresh')} รีเซ็ตข้อมูลเดโม</h3>
    <p class="modal__desc">ล้างข้อมูลทั้งหมด (ตะกร้า · ออเดอร์ · สต็อก · แต้ม · การเข้าสู่ระบบ) แล้วเริ่มใหม่จากค่าเริ่มต้น</p>
    <div class="callout callout--warning callout--sm" style="margin:0 0 14px">${icon('alert')}<span>การกระทำนี้ย้อนกลับไม่ได้ ข้อมูลที่ทดลองทั้งหมดจะถูกลบ</span></div>
    <div class="modal__actions">
      <button class="btn btn--ghost" data-modal-close>ยกเลิก</button>
      <button class="btn btn--danger" id="confirmResetBtn">${icon('refresh')}รีเซ็ตข้อมูล</button>
    </div>`);
  $('#confirmResetBtn').onclick = () => { localStorage.clear(); location.reload(); };
}
function enterApp() {
  const r = roleCfg();
  $('#loginScreen').hidden = true;
  document.documentElement.classList.remove('is-auth-open');
  buildNav();
  $('#userChipName').textContent = currentUser.name;
  $('#userChipRole').textContent = r.label;
  $('#userMenuName').textContent = currentUser.name;
  $('#userMenuRole').textContent = r.label;
  $('#userMenuUnit').textContent = currentUser.unit;
  $('#drawerUser').innerHTML = `<span class="drawer__user-ava">${icon('user')}</span><span><strong>${currentUser.name}</strong><small>${r.label}</small></span>`;
  $('#hdrCart').hidden = !r.cart;
  $('#hdrLine').hidden = !r.line;
  $('#cbFab').hidden = !r.chatbot;
  // รีเซ็ตแชทบอทให้ทักทาย/เมนูตรงตามบทบาท
  cbGreeted = false;
  $('#cbBody').innerHTML = '';
  renderCbQuick();
  if (!r.chatbot) { cbClose(); $('#cbHint').classList.add('is-hidden'); }
  applyRoleUI(currentUser.role);
  navigate(r.home);
}
function applyRoleUI(role) {
  const isMerchant = role === 'merchant';
  const memberPanel = $('#aiMemberPanel');
  if (memberPanel) memberPanel.hidden = isMerchant;
  const grid = $('#aiPanelGrid');
  if (grid) grid.style.gridTemplateColumns = isMerchant ? '1fr' : '';
  if ($('#aiIntroTitle')) {
    $('#aiIntroTitle').textContent = isMerchant
      ? 'สวัสดีค่ะ น้องพอเพียงพร้อมช่วยงานร้านค่ะ'
      : 'สวัสดีค่ะ น้องพอเพียงยินดีช่วยดูแลค่ะ';
    $('#aiIntroText').textContent = isMerchant
      ? 'ผู้ช่วยสำหรับเจ้าหน้าที่ร้านสหกรณ์ ช่วยดูออเดอร์ใหม่ เช็กสินค้าใกล้หมด ดูยอดขายและยอด Pay Later วันนี้ พร้อมเตือนแจ้งลูกค้ามารับสินค้าที่สาขา'
      : 'ผู้ช่วยดิจิทัลของสมาชิกสหกรณ์กลาโหม คอยช่วยสั่งสินค้า จัดตะกร้าให้พอดีงบ เช็กวงเงิน Pay Later ดูแต้ม-ปันผล และติดตามสถานะออเดอร์ พร้อมเตือนเสมอว่าใช้จ่ายอย่างพอเพียงและรับสินค้าเองที่สาขา';
  }
}
function buildNav() {
  const r = roleCfg();
  $('#mainNav').innerHTML = r.nav.map(k => `<button class="nav__link" data-nav="${k}">${NAV_ITEMS[k].label}</button>`).join('');
  $('#drawerLinks').innerHTML = r.nav.map(k => `<button class="drawer__link" data-nav="${k}">${icon(NAV_ITEMS[k].icon)}${NAV_ITEMS[k].label}</button>`).join('');
  $('#bottomNav').innerHTML = r.bottomnav.map(k => {
    const isCart = k === 'cart';
    return `<button class="bottomnav__item ${isCart ? 'bottomnav__cart' : ''}" data-nav="${k}">${icon(NAV_ITEMS[k].icon)}<span>${NAV_ITEMS[k].short}</span>${isCart ? '<span class="badge-dot" id="cartBadgeMobile" hidden>0</span>' : ''}</button>`;
  }).join('');
  updateCartBadge();
}
function toggleUserMenu() { const m = $('#userMenu'); const willOpen = m.hidden; m.hidden = !willOpen; $('#userChipBtn').setAttribute('aria-expanded', String(willOpen)); }
function closeUserMenu() { const m = $('#userMenu'); if (m) { m.hidden = true; $('#userChipBtn').setAttribute('aria-expanded', 'false'); } }

/* ============ Stat card helper ============ */
function stat(ic, accent, label, value, sub) {
  return `<div class="stat">
    <div class="stat__top"><span class="stat__icon stat__icon--${accent}">${icon(ic)}</span><span class="stat__label">${label}</span></div>
    <div class="stat__value">${value}</div>
    <div class="stat__sub">${sub}</div>
  </div>`;
}

/* ===================================================================
   HOME
=================================================================== */
function renderHome() {
  const m = state.member;
  const credit = m.creditTotal - m.creditUsed;
  const waiting = state.orders.filter(o => ['wait','prep','ready'].includes(o.status) && o.customer === m.name).length;
  $('#heroCredit').textContent = baht(credit);
  $('#heroCreditTotal').textContent = baht(m.creditTotal);
  $('#heroPoints').textContent = m.points.toLocaleString('th-TH') + ' แต้ม';
  $('#heroDividend').textContent = baht(m.dividend);
  $('#heroWaiting').textContent = waiting + ' รายการ';
  $('#heroName').textContent = m.name;
  $('#heroUnit').textContent = m.unit;

  // หมวดหมู่
  $('#homeCats').innerHTML = HOME_CATS.map(c =>
    `<button class="cat-tile" data-gocat="${c.label}"><span class="cat-tile__ic">${icon(c.icon)}</span><span>${c.label}</span></button>`).join('');
  // สินค้าแนะนำ (8 รายการแรก) และสินค้าโปรโมชัน
  $('#homeFeatured').innerHTML = state.products.slice(0, 8).map(productCard).join('');
  $('#homePromo').innerHTML = state.products.filter(p => p.promo).map(productCard).join('');
}

/* ===================================================================
   SHOP
=================================================================== */
let activeCategory = 'ทั้งหมด';

function renderCategoryChips() {
  $('#categoryChips').innerHTML = CATEGORIES.map(c =>
    `<button class="chip ${c === activeCategory ? 'is-active' : ''}" data-cat="${c}" role="tab">${c}</button>`).join('');
}
function getFilteredProducts() {
  const q = $('#shopSearch').value.trim().toLowerCase();
  const payOnly = $('#payLaterOnly').checked;
  return state.products.filter(p => {
    if (q && !p.name.toLowerCase().includes(q)) return false;
    if (payOnly && !p.payLater) return false;
    if (activeCategory === 'สินค้าโปรโมชัน') return p.promo;
    if (activeCategory === 'ใช้ Pay Later ได้') return p.payLater;
    if (activeCategory !== 'ทั้งหมด' && p.cat !== activeCategory) return false;
    return true;
  });
}
function productCard(p) {
  const low = p.stock <= 10, out = p.stock <= 0;
  const flags = [];
  if (p.promo)    flags.push('<span class="tag tag--promo">โปรโมชัน</span>');
  if (p.payLater) flags.push('<span class="tag tag--paylater">Pay Later</span>');
  return `<div class="product">
    <div class="product__thumb product__thumb--${CAT_THUMB[p.cat] || 'essential'}">
      ${productMedia(p)}
      <div class="product__flags">${flags.join('')}</div>
    </div>
    <div class="product__body">
      <span class="product__cat">${p.cat}</span>
      <span class="product__name">${p.name}</span>
      <div class="product__meta">
        <span class="product__price">${baht(p.price)}</span>
        <span class="product__stock ${low ? 'product__stock--low' : ''}">${out ? 'สินค้าหมด' : 'คงเหลือ ' + p.stock}</span>
      </div>
      <button class="btn btn--primary btn--sm" data-add="${p.id}" ${out ? 'disabled' : ''} aria-label="เพิ่ม ${p.name} ลงตะกร้า">
        ${out ? 'สินค้าหมด' : icon('cart') + 'เพิ่มลงตะกร้า'}
      </button>
    </div>
  </div>`;
}
function renderProducts() {
  renderCategoryChips();
  const list = getFilteredProducts();
  $('#shopEmpty').hidden = list.length > 0;
  $('#productGrid').innerHTML = list.map(productCard).join('');
}

/* ============ Cart ops ============ */
function addToCart(id, qty = 1, silent = false) {
  const p = state.products.find(x => x.id === id);
  if (!p || p.stock <= 0) return;
  const cur = state.cart[id] || 0;
  if (cur + qty > p.stock) { toast('สินค้าคงเหลือไม่พอ', 'warning'); return; }
  state.cart[id] = cur + qty;
  saveState(); updateCartBadge();
  if (!silent) toast(`เพิ่ม "${p.name}" ลงตะกร้าแล้ว`, 'success');
}
function changeQty(id, d) {
  const p = state.products.find(x => x.id === id);
  const next = (state.cart[id] || 0) + d;
  if (next <= 0) delete state.cart[id];
  else if (next > p.stock) { toast('สินค้าคงเหลือไม่พอ', 'warning'); return; }
  else state.cart[id] = next;
  saveState(); updateCartBadge(); renderCart();
}
function removeFromCart(id) { delete state.cart[id]; saveState(); updateCartBadge(); renderCart(); }
function cartEntries() { return Object.entries(state.cart).map(([id, qty]) => { const p = state.products.find(x => x.id === id); return p ? { ...p, qty } : null; }).filter(Boolean); }
function cartCount() { return Object.values(state.cart).reduce((a, b) => a + b, 0); }
function cartSubtotal() { return cartEntries().reduce((s, x) => s + x.price * x.qty, 0); }
function updateCartBadge() {
  const n = cartCount();
  ['#cartBadge', '#cartBadgeMobile'].forEach(sel => { const el = $(sel); if (el) { el.textContent = n; el.hidden = n === 0; } });
}

/* ===================================================================
   CART / CHECKOUT
=================================================================== */
const PICKUP_SLOTS = ['วันนี้ 12:00–15:00 น.', 'วันนี้ 15:00–18:00 น.', 'พรุ่งนี้ 09:00–12:00 น.', 'พรุ่งนี้ 13:00–16:00 น.'];
let selectedPickup = PICKUP_SLOTS[0];
function renderPickupSlots() {
  const el = $('#pickupSlots'); if (!el) return;
  el.innerHTML = PICKUP_SLOTS.map(s => `<button type="button" class="chip ${s === selectedPickup ? 'is-active' : ''}" data-pickup="${s}" aria-pressed="${s === selectedPickup}">${icon('clock')}${s}</button>`).join('');
}
function payLabel(p) { return p === 'later' ? 'Pay Later' : p === 'qr' ? 'ชำระผ่าน QR' : 'จ่ายที่สาขา'; }
function payIcon(p) { return p === 'later' ? 'card' : p === 'qr' ? 'scan' : 'wallet'; }

function renderCart() {
  const entries = cartEntries();
  const empty = entries.length === 0;
  $('#cartEmpty').style.display = empty ? 'block' : 'none';
  $('#cartSummary').hidden = empty;
  $('#checkoutForm').hidden = empty;
  $('#cartItems').innerHTML = empty ? '' : entries.map(x => `
    <div class="cart-item">
      <div class="cart-item__thumb">${productMedia(x)}</div>
      <div class="cart-item__info">
        <div class="cart-item__name">${x.name}</div>
        <div class="cart-item__unit">${baht(x.price)} / ชิ้น</div>
      </div>
      <div class="cart-item__right">
        <div class="qty">
          <button data-qty="${x.id}" data-d="-1" aria-label="ลดจำนวน">${icon('minus')}</button>
          <span>${x.qty}</span>
          <button data-qty="${x.id}" data-d="1" aria-label="เพิ่มจำนวน">${icon('plus')}</button>
        </div>
        <div class="cart-item__sub">${baht(x.price * x.qty)}</div>
        <button class="cart-item__rm" data-remove="${x.id}">${icon('close')}ลบ</button>
      </div>
    </div>`).join('');

  const sel = $('#branchSelect');
  if (!sel.dataset.filled) {
    sel.innerHTML = state.branches.map(b => `<option value="${b.id}">${b.name} — ${b.area}</option>`).join('');
    sel.dataset.filled = '1';
  }
  $('#cartHead').hidden = empty;
  if (!empty) $('#cartCountLabel').textContent = `(${cartCount()} รายการ)`;
  renderPickupSlots();
  updateCartSummary();
}
function updateCartSummary() {
  const subtotal = cartSubtotal();
  const earn = Math.floor(subtotal / 100);
  const usePts = $('#usePoints').checked;
  const maxDiscount = Math.floor(state.member.points / 100) * 50;
  const discount = usePts ? Math.min(maxDiscount, subtotal) : 0;
  $('#sumSubtotal').textContent = baht(subtotal);
  $('#sumEarnPoints').textContent = earn + ' แต้ม';
  $('#usePointsHint').textContent = maxDiscount > 0 ? `(มี ${state.member.points} แต้ม ≈ ${baht(maxDiscount)})` : '(แต้มไม่พอใช้)';
  $('#discountRow').hidden = !(usePts && discount > 0);
  $('#sumDiscount').textContent = '-' + baht(discount);
  $('#sumTotal').textContent = baht(subtotal - discount);
}
function handleCheckout() {
  const entries = cartEntries();
  if (!entries.length) { toast('ตะกร้าว่างเปล่า', 'warning'); return; }
  const pay = ($('input[name="payMethod"]:checked') || {}).value || 'now';
  const subtotal = cartSubtotal();
  const usePts = $('#usePoints').checked;
  const maxDiscount = Math.floor(state.member.points / 100) * 50;
  const discount = usePts ? Math.min(maxDiscount, subtotal) : 0;
  const total = subtotal - discount;
  if (pay === 'later') {
    const credit = state.member.creditTotal - state.member.creditUsed;
    if (total > credit) { toast('วงเงิน Pay Later ไม่พอสำหรับคำสั่งซื้อนี้', 'error'); return; }
    confirmPayLater(total, () => finalizeOrder('later', total, discount, usePts));
  } else if (pay === 'qr') {
    showQrPayment(total, () => finalizeOrder('qr', total, discount, usePts));
  } else finalizeOrder('now', total, discount, usePts);
}
function showQrPayment(amount, onPaid) {
  openModal(`
    <h3 class="modal__title">${icon('scan')} ชำระผ่าน QR พร้อมเพย์</h3>
    <p class="modal__desc">สแกน QR ด้วยแอปธนาคารหรือ Mobile Banking</p>
    <div class="qrpay">
      <div class="qrpay__amount"><span>ยอดที่ต้องชำระ</span><strong>${baht(amount)}</strong></div>
      ${qrPayMedia('PAY' + amount + selectedPickup)}
      <p class="qrpay__name"><img class="brand-logo qrpay__logo" src="images/logo.svg" alt="" /> สหกรณ์กลาโหม (พร้อมเพย์)</p>
    </div>
    <div class="callout callout--info callout--sm" style="margin:0 0 14px">${icon('info')}<span>เมื่อชำระเงินสำเร็จในแอปแล้ว กดปุ่ม “ชำระเงินแล้ว” เพื่อยืนยันคำสั่งซื้อ</span></div>
    <div class="modal__actions">
      <button class="btn btn--ghost" data-modal-close>ยกเลิก</button>
      <button class="btn btn--primary" id="qrPaidBtn">${icon('check')}ชำระเงินแล้ว</button>
    </div>`);
  $('#qrPaidBtn').onclick = (e) => {
    const b = e.currentTarget;
    b.disabled = true; b.innerHTML = icon('refresh') + 'กำลังตรวจสอบ...';
    setTimeout(() => { closeModal(); onPaid(); }, 1100);
  };
}
function confirmPayLater(total, onConfirm) {
  const m = state.member;
  const before = m.creditTotal - m.creditUsed, after = before - total;
  openModal(`
    <h3 class="modal__title">${icon('card')} ยืนยันใช้ Pay Later</h3>
    <p class="modal__desc">ซื้อก่อนจ่ายทีหลังด้วยวงเงินสมาชิก กรุณาตรวจสอบรายละเอียด</p>
    <div class="modal__rows">
      <div class="modal__row"><span>ยอดสั่งซื้อ</span><strong>${baht(total)}</strong></div>
      <div class="modal__row"><span>วงเงินคงเหลือก่อนซื้อ</span><span>${baht(before)}</span></div>
      <div class="modal__row"><span>วงเงินคงเหลือหลังซื้อ</span><strong>${baht(after)}</strong></div>
      <div class="modal__row modal__row--hl"><span>วันครบกำหนดชำระ</span><strong>${formatDate(m.dueDate)}</strong></div>
    </div>
    <div class="callout callout--info callout--sm" style="margin:0 0 14px">${icon('info')}<span>Pay Later เป็นวงเงินสมาชิก กรุณาตรวจสอบยอดชำระและวันครบกำหนดทุกครั้ง</span></div>
    <div class="modal__actions">
      <button class="btn btn--ghost" data-modal-close>เปลี่ยนวิธีชำระเงิน</button>
      <button class="btn btn--accent" id="confirmPayLaterBtn">ยืนยันใช้ Pay Later</button>
    </div>`);
  $('#confirmPayLaterBtn').onclick = () => { closeModal(); onConfirm(); };
}
function finalizeOrder(pay, total, discount, usePts) {
  const entries = cartEntries();
  state.orderSeq += 1;
  const id = 'ORDER-2026-' + String(state.orderSeq).padStart(4, '0');
  const earn = Math.floor(cartSubtotal() / 100);
  const order = {
    id, customer: state.member.name,
    items: entries.map(x => ({ id: x.id, name: x.name, price: x.price, qty: x.qty, icon: x.icon })),
    total, pay, branchId: $('#branchSelect').value, note: $('#orderNote').value.trim(),
    status: 'wait', date: '2026-06-04', due: pay === 'later' ? state.member.dueDate : null,
    points: earn, pickup: 'PK-' + (1000 + (state.orderSeq * 37 + 41) % 9000), paid: pay !== 'later', pickupTime: selectedPickup,
  };
  entries.forEach(x => { const p = state.products.find(pp => pp.id === x.id); if (p) p.stock -= x.qty; });
  if (pay === 'later') state.member.creditUsed += total;
  if (usePts && discount > 0) state.member.points -= Math.ceil(discount / 50) * 100;
  state.member.points += earn;
  state.member.yearSpend += total;
  state.orders.unshift(order);
  state.lastOrder = order.items;
  state.cart = {};
  $('#usePoints').checked = false; $('#orderNote').value = '';
  saveState(); updateCartBadge();
  toast('สร้างคำสั่งซื้อเรียบร้อย กรุณารอร้านยืนยัน', 'success');
  showOrderSuccess(order);
}
function showOrderSuccess(o) {
  const b = state.branches.find(x => x.id === o.branchId);
  openModal(`
    <h3 class="modal__title">${icon('check-circle')} สั่งซื้อสำเร็จ</h3>
    <p class="modal__desc">บันทึกคำสั่งซื้อของคุณเรียบร้อยแล้ว</p>
    <div class="modal__rows">
      <div class="modal__row"><span>เลขออเดอร์</span><strong>${o.id}</strong></div>
      <div class="modal__row"><span>สาขารับสินค้า</span><span>${b.name}</span></div>
      <div class="modal__row"><span>ช่วงเวลารับสินค้า</span><span>${o.pickupTime || '-'}</span></div>
      <div class="modal__row"><span>ยอดสุทธิ</span><strong>${baht(o.total)}</strong></div>
      <div class="modal__row"><span>วิธีชำระ</span><span>${payLabel(o.pay)}</span></div>
      <div class="modal__row"><span>แต้มที่ได้รับ</span><span>+${o.points} แต้ม</span></div>
      <div class="modal__row modal__row--hl"><span>รหัสรับสินค้า</span><strong>${o.pickup}</strong></div>
    </div>
    <div class="callout callout--warning callout--sm" style="margin:0 0 14px">${icon('truck-off')}<span>ไม่มีบริการจัดส่ง กรุณานำรหัสออเดอร์มารับสินค้าที่สาขา หรือเรียกรถมารับสินค้าเอง</span></div>
    ${o.pay === 'qr'
      ? `<button class="btn btn--outline btn--block" data-bill="${o.id}" style="margin-bottom:10px">${icon('receipt')}ดูใบเสร็จ / ใบกำกับภาษี</button>`
      : `<p class="success-billnote">${icon('receipt')}<span>รับใบเสร็จ / ใบกำกับภาษีได้ที่สาขาเมื่อชำระเงิน</span></p>`}
    <div class="modal__actions">
      <button class="btn btn--ghost" data-modal-close>ปิด</button>
      <button class="btn btn--primary" id="goOrdersBtn">ดูสถานะออเดอร์</button>
    </div>`);
  $('#goOrdersBtn').onclick = () => { closeModal(); navigate('orders'); };
}

/* ============ AI basket / reorder ============ */
function aiBuildBasket() {
  const box = $('#aiSuggestBox');
  box.hidden = false;
  $('#aiSuggestText').textContent = 'กำลังคำนวณตะกร้าสินค้าจำเป็น...';
  setTimeout(() => {
    const essentials = ['p1', 'p2', 'p3', 'p4', 'p5', 'p8', 'p9'];
    state.cart = {}; let sum = 0;
    essentials.forEach(id => {
      const p = state.products.find(x => x.id === id);
      if (p && p.stock > 0 && sum + p.price <= 1000) { state.cart[id] = 1; sum += p.price; }
    });
    saveState(); updateCartBadge();
    $('#aiSuggestText').textContent = `แนะนำตะกร้าสินค้าจำเป็นสำหรับครอบครัว 1 สัปดาห์ ยอดรวม ${baht(sum)} ใช้ Pay Later ได้ และได้รับ ${Math.floor(sum/100)} แต้ม`;
    toast('จัดตะกร้าให้แล้ว ตรวจสอบในตะกร้าได้เลย', 'success');
  }, 850);
}
function reorderLast() {
  if (!state.lastOrder || !state.lastOrder.length) { toast('ยังไม่มีรายการให้ซื้อซ้ำ', 'warning'); return; }
  let added = 0;
  state.lastOrder.forEach(it => { const p = state.products.find(x => x.id === it.id); if (p && p.stock > 0) { addToCart(it.id, it.qty, true); added++; } });
  toast(added ? 'เพิ่มรายการเดิมลงตะกร้าแล้ว' : 'สินค้าในรายการเดิมหมดสต็อก', added ? 'success' : 'warning');
}

/* ===================================================================
   PAY LATER
=================================================================== */
function daysUntil(d) {
  if (!d) return 0;
  const ms = new Date(d + 'T00:00:00') - new Date('2026-06-04T00:00:00');
  return Math.max(0, Math.ceil(ms / 86400000));
}

function renderPayLater() {
  const m = state.member;
  const total = m.creditTotal, used = m.creditUsed, remain = total - used;
  const pct = Math.round((used / total) * 100);

  // วงแหวนแสดงสัดส่วนการใช้วงเงิน
  const ring = $('#creditRing');
  ring.style.setProperty('--pct', pct);
  ring.style.setProperty('--ring-color', pct >= 90 ? '#d2606e' : pct >= 70 ? '#e0a23c' : 'var(--gold)');
  $('#clPct').textContent = pct + '%';
  $('#clRemain').textContent = baht(remain);
  $('#clTotal').textContent = baht(total);
  $('#clUsed').textContent = baht(used);
  $('#clStatus').textContent = pct >= 90 ? 'เหลือน้อยมาก' : pct >= 70 ? 'ใช้ค่อนข้างมาก' : 'ปกติ';

  // การ์ดยอดต้องชำระ
  const due = used;
  const dueCard = $('#dueCard');
  if (due <= 0) {
    dueCard.className = 'due-card due-card--clear';
    dueCard.innerHTML = `
      <span class="due-card__icon due-card__icon--ok">${icon('check-circle')}</span>
      <div class="due-card__body">
        <span class="due-card__label">สถานะการชำระ</span>
        <span class="due-card__amount due-card__amount--ok">ไม่มียอดค้างชำระ</span>
        <span class="due-card__date">วงเงินสมาชิกของคุณพร้อมใช้งานเต็มจำนวน</span>
      </div>`;
  } else {
    const days = daysUntil(m.dueDate);
    const soon = days <= 7;
    dueCard.className = 'due-card';
    dueCard.innerHTML = `
      <span class="due-card__icon">${icon('card')}</span>
      <div class="due-card__body">
        <span class="due-card__label">ยอดที่ต้องชำระ</span>
        <span class="due-card__amount">${baht(due)}</span>
        <span class="due-card__date ${soon ? 'due-card__date--soon' : ''}">${icon('clock')} ครบกำหนด ${formatDate(m.dueDate)} · อีก ${days} วัน</span>
      </div>
      <button class="btn btn--accent btn--lg" data-paydue>${icon('check')}ชำระยอด</button>`;
  }

  // ประวัติแบบการ์ด
  const hist = state.orders.filter(o => o.pay === 'later');
  $('#payLaterHistory').innerHTML = hist.length ? hist.map(o => `
    <div class="ph-item">
      <div class="ph-item__info">
        <span class="ph-item__order">${o.id}</span>
        <span class="ph-item__meta">${icon('clock')} สั่งเมื่อ ${formatDate(o.date)} · ครบกำหนด ${formatDate(o.due)}</span>
      </div>
      <div class="ph-item__right">
        <span class="ph-item__amt">${baht(o.total)}</span>
        <span class="badge ${o.paid ? 'badge--done' : 'badge--later'}">${o.paid ? 'ชำระแล้ว' : 'รอชำระ'}</span>
      </div>
    </div>`).join('') : '<p class="empty-line">ยังไม่มีประวัติการใช้ Pay Later</p>';
}

function payDue() {
  const m = state.member;
  const due = m.creditUsed, remain = m.creditTotal - m.creditUsed;
  if (due <= 0) { toast('ไม่มียอดค้างชำระ', 'info'); return; }
  openModal(`
    <h3 class="modal__title">${icon('card')} ชำระยอด Pay Later</h3>
    <p class="modal__desc">ชำระยอดค้างเพื่อคืนวงเงินสมาชิก</p>
    <div class="modal__rows">
      <div class="modal__row"><span>ยอดที่ต้องชำระ</span><strong>${baht(due)}</strong></div>
      <div class="modal__row"><span>วงเงินคงเหลือก่อนชำระ</span><span>${baht(remain)}</span></div>
      <div class="modal__row modal__row--hl"><span>วงเงินคงเหลือหลังชำระ</span><strong>${baht(m.creditTotal)}</strong></div>
    </div>
    <div class="modal__actions">
      <button class="btn btn--ghost" data-modal-close>ยกเลิก</button>
      <button class="btn btn--accent" id="confirmPayDueBtn">ยืนยันชำระ</button>
    </div>`);
  $('#confirmPayDueBtn').onclick = () => { closeModal(); finalizePayDue(); };
}
function finalizePayDue() {
  state.member.creditUsed = 0;
  state.orders.forEach(o => { if (o.pay === 'later') o.paid = true; });
  saveState();
  renderPayLater();
  renderHome();
  toast('ชำระยอด Pay Later เรียบร้อย วงเงินถูกคืนเต็มจำนวน', 'success');
}

/* ===================================================================
   POINTS
=================================================================== */
const ptNum = (n) => Number(n).toLocaleString('th-TH');

function renderPoints() {
  const m = state.member;
  $('#ptBalance').textContent = ptNum(m.points);
  $('#ptDiscount').textContent = baht(Math.floor(m.points / 100) * 50);
  $('#ptExpire').textContent = ptNum(m.pointsExpiring);
  renderRewards();
  $('#dividendCards').innerHTML =
    stat('wallet', 'green', 'ปันผลสะสม', baht(m.dividend), 'ปีบัญชีปัจจุบัน') +
    stat('chart', 'navy', 'ยอดซื้อสะสมปีนี้', baht(m.yearSpend), 'มีผลต่อสิทธิประโยชน์สมาชิก');
  renderRedeemHistory();
}

function renderRewards() {
  const pts = state.member.points;
  $('#rewardsGrid').innerHTML = REWARDS.map(r => {
    const can = pts >= r.points;
    const need = r.points - pts;
    return `<div class="reward ${can ? '' : 'reward--locked'}">
      <div class="reward__thumb">${rewardMedia(r)}${can ? '' : `<span class="reward__lock">${icon('lock')}อีก ${ptNum(need)}</span>`}</div>
      <div class="reward__body">
        <span class="reward__name">${r.name}</span>
        <span class="reward__pts">${ptNum(r.points)} <small>แต้ม</small></span>
        ${can
          ? `<button class="btn btn--accent btn--sm" data-reward="${r.id}">${icon('gift')}แลกเลย</button>`
          : `<button class="btn btn--outline btn--sm" disabled>แต้มยังไม่พอ</button>`}
      </div>
    </div>`;
  }).join('');
}

function renderRedeemHistory() {
  const h = state.redemptions || [];
  $('#redeemHistoryWrap').hidden = h.length === 0;
  if (!h.length) return;
  $('#redeemHistory').innerHTML = h.map(x =>
    `<tr><td>${formatDate(x.date)}</td><td>${x.name}</td><td>${ptNum(x.points)} แต้ม</td><td><strong>${x.pickup}</strong></td></tr>`).join('');
}

// ใช้แต้มเป็นส่วนลดเงิน
function redeemPoints() {
  if (state.member.points < 100) { toast('แต้มยังไม่ถึง 100 แต้ม ใช้เป็นส่วนลดยังไม่ได้', 'warning'); return; }
  $('#usePoints').checked = true;
  toast('เปิดใช้แต้มเป็นส่วนลดแล้ว ระบบจะหักในหน้าตะกร้า', 'success');
  navigate('cart');
}

// แลกของรางวัล
function redeemReward(id) {
  const r = REWARDS.find(x => x.id === id);
  if (!r) return;
  const m = state.member;
  if (m.points < r.points) { toast('แต้มไม่พอสำหรับของรางวัลนี้', 'warning'); return; }
  openModal(`
    <h3 class="modal__title">${icon('gift')} ยืนยันแลกของรางวัล</h3>
    <p class="modal__desc">ใช้แต้มสะสมแลก ${r.name}</p>
    <div class="modal__rows">
      <div class="modal__row"><span>ของรางวัล</span><strong>${r.name}</strong></div>
      <div class="modal__row"><span>ใช้แต้ม</span><strong>${ptNum(r.points)} แต้ม</strong></div>
      <div class="modal__row"><span>แต้มคงเหลือก่อนแลก</span><span>${ptNum(m.points)} แต้ม</span></div>
      <div class="modal__row modal__row--hl"><span>แต้มคงเหลือหลังแลก</span><strong>${ptNum(m.points - r.points)} แต้ม</strong></div>
    </div>
    <div class="callout callout--warning callout--sm" style="margin:0 0 14px">${icon('truck-off')}<span>ของรางวัลรับเองที่สาขา ไม่มีบริการจัดส่ง</span></div>
    <div class="modal__actions">
      <button class="btn btn--ghost" data-modal-close>ยกเลิก</button>
      <button class="btn btn--accent" id="confirmRewardBtn">ยืนยันแลก</button>
    </div>`);
  $('#confirmRewardBtn').onclick = () => { closeModal(); finalizeReward(r); };
}
function finalizeReward(r) {
  state.member.points -= r.points;
  state.redemptions = state.redemptions || [];
  const pickup = 'RW-' + (1000 + (r.points + state.redemptions.length * 13 + 7) % 9000);
  state.redemptions.unshift({ name: r.name, points: r.points, date: '2026-06-04', pickup });
  saveState();
  renderPoints();
  renderHome();
  openModal(`
    <h3 class="modal__title">${icon('check-circle')} แลกของรางวัลสำเร็จ</h3>
    <p class="modal__desc">นำรหัสนี้ไปรับของรางวัลที่สาขา</p>
    <div class="modal__rows">
      <div class="modal__row"><span>ของรางวัล</span><strong>${r.name}</strong></div>
      <div class="modal__row"><span>แต้มที่ใช้</span><span>${ptNum(r.points)} แต้ม</span></div>
      <div class="modal__row"><span>แต้มคงเหลือ</span><span>${ptNum(state.member.points)} แต้ม</span></div>
      <div class="modal__row modal__row--hl"><span>รหัสรับของรางวัล</span><strong>${pickup}</strong></div>
    </div>
    <div class="callout callout--warning callout--sm" style="margin:0 0 14px">${icon('truck-off')}<span>รับของรางวัลเองที่สาขา ไม่มีบริการจัดส่ง</span></div>
    <div class="modal__actions"><button class="btn btn--primary btn--block" data-modal-close>เรียบร้อย</button></div>`);
  toast('แลกของรางวัลสำเร็จ กรุณารับที่สาขา', 'success');
}

/* ===================================================================
   ORDERS
=================================================================== */
function renderOrders() {
  const mine = state.orders.filter(o => o.customer === state.member.name);
  $('#ordersEmpty').style.display = mine.length ? 'none' : 'block';
  $('#ordersList').innerHTML = mine.map(orderCard).join('');
}
function orderCard(o) {
  const b = state.branches.find(x => x.id === o.branchId) || { name: '-', area: '' };
  const st = STATUS[o.status];
  const cancelled = o.status === 'cancel';

  // โฟกัส: ความคืบหน้า + ข้อความสถานะปัจจุบัน
  const focus = cancelled
    ? `<div class="order__focus order__focus--cancel">${icon('x-circle')}<span>${STATUS_MSG.cancel}</span></div>`
    : `<div class="order__focus">
        <div class="oprog" role="img" aria-label="ขั้นที่ ${st.step + 1} จาก 4 ${st.label}">${[0,1,2,3].map(i => `<span class="oprog__seg ${i <= st.step ? 'is-on' : ''}"></span>`).join('')}</div>
        <p class="order__step">ขั้นที่ ${st.step + 1}/4 · <strong>${st.label}</strong></p>
        <p class="order__hint">${STATUS_MSG[o.status]}</p>
      </div>`;

  // สรุปแบบย่อ: ภาพสินค้า + ยอด + รหัสรับ
  const thumbs = o.items.slice(0, 3).map(it => `<span class="order__thumb">${productMedia(it)}</span>`).join('')
    + (o.items.length > 3 ? `<span class="order__thumb order__thumb--more">+${o.items.length - 3}</span>` : '');

  // ปุ่มหลักตามสถานะ + ปุ่มที่เหลือไว้ในรายละเอียด
  const actBtns = {
    qr:   `<button class="btn btn--outline btn--sm" data-qr="${o.id}">${icon('scan')}QR รับสินค้า</button>`,
    copy: `<button class="btn btn--outline btn--sm" data-copy="${o.id}">${icon('copy')}คัดลอกรหัส</button>`,
    bill: cancelled ? '' : `<button class="btn btn--outline btn--sm" data-bill="${o.id}">${icon('receipt')}${o.paid ? 'ใบเสร็จ/ใบกำกับภาษี' : 'ใบแจ้งยอด'}</button>`,
    map:  `<button class="btn btn--outline btn--sm" data-map="${o.branchId}">${icon('map-pin')}แผนที่สาขา</button>`,
    line: `<button class="btn btn--green btn--sm" data-line="${o.id}">${icon('message')}ติดต่อร้าน</button>`,
  };
  let primaryBtn = '', usedKey = null;
  if (o.status === 'ready')      { primaryBtn = `<button class="btn btn--primary btn--sm" data-qr="${o.id}">${icon('scan')}QR รับสินค้า</button>`; usedKey = 'qr'; }
  else if (o.status === 'done')  { primaryBtn = `<button class="btn btn--primary btn--sm" data-bill="${o.id}">${icon('receipt')}ใบเสร็จ/ใบกำกับภาษี</button>`; usedKey = 'bill'; }
  else if (!cancelled)           { primaryBtn = `<button class="btn btn--green btn--sm" data-line="${o.id}">${icon('message')}ติดต่อร้าน</button>`; usedKey = 'line'; }
  const detailBtns = Object.keys(actBtns).filter(k => k !== usedKey).map(k => actBtns[k]).filter(Boolean).join('');

  const timeline = cancelled ? '' : `<div class="timeline">${TIMELINE.map(t => {
        const cls = t.key === o.status ? 'is-current' : (STATUS[t.key].step < st.step ? 'is-done' : '');
        return `<div class="tl-step ${cls}"><div class="tl-dot">${icon(t.icon)}</div><div class="tl-label">${t.label}</div></div>`;
      }).join('')}</div>`;

  return `<div class="order order--${o.status}">
    <div class="order__head">
      <span class="order__title"><span class="order__id">${o.id}</span><span class="order__date">${icon('clock')} สั่งเมื่อ ${formatDate(o.date)}</span></span>
      <span class="badge ${st.badge}">${st.label}</span>
    </div>

    ${focus}

    <div class="order__summary">
      <div class="order__thumbs">${thumbs}</div>
      <div class="order__facts">
        <span class="order__fact-main">${o.items.length} รายการ · ${baht(o.total)}</span>
        <span class="order__fact-sub">${icon('map-pin')}${b.name}${o.pickupTime ? ` · ${o.pickupTime}` : ''}</span>
      </div>
      <div class="order__code">
        <span class="order__code-label">รหัสรับสินค้า</span>
        <strong>${o.pickup}</strong>
      </div>
    </div>

    <div class="order__actions">
      ${primaryBtn}
      <button class="btn btn--ghost btn--sm order__toggle" data-toggle-order aria-expanded="false">${icon('chevron-down')}<span class="order__toggle-label">ดูรายละเอียด</span></button>
    </div>

    <div class="order__details" hidden>
      <ul class="order__items">${o.items.map(it => `<li class="order-item"><span class="order-item__ic">${productMedia(it)}</span><span class="order-item__name">${it.name}</span><span class="order-item__qty">×${it.qty}</span><span class="order-item__price">${baht(it.price * it.qty)}</span></li>`).join('')}</ul>
      ${timeline}
      <div class="order__meta">
        <span>${icon('map-pin')} รับที่ ${b.name}${b.area ? ` (${b.area})` : ''}</span>
        <span>${icon(payIcon(o.pay))} ${payLabel(o.pay)}</span>
        ${o.note ? `<span>${icon('clipboard')} ${o.note}</span>` : ''}
      </div>
      <div class="order__more-actions">${detailBtns}</div>
    </div>
  </div>`;
}
function qrCells(seedStr) {
  let seed = 0; for (const ch of seedStr) seed += ch.charCodeAt(0);
  let cells = '';
  for (let i = 0; i < 64; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    const on = (seed >> 8) % 100 < 52;
    const r = Math.floor(i / 8), c = i % 8;
    const corner = (r < 3 && c < 3) || (r < 3 && c > 4) || (r > 4 && c < 3);
    cells += `<span class="${(corner || on) ? '' : 'off'}"></span>`;
  }
  return cells;
}
function showQR(orderId) {
  const o = state.orders.find(x => x.id === orderId);
  const cells = qrCells(o.pickup + orderId);
  openModal(`
    <h3 class="modal__title">${icon('scan')} QR รับสินค้า</h3>
    <p class="modal__desc">แสดง QR หรือรหัสนี้ที่เคาน์เตอร์สาขา</p>
    <div class="modal__qr">${cells}</div>
    <div class="modal__rows">
      <div class="modal__row"><span>เลขออเดอร์</span><strong>${o.id}</strong></div>
      <div class="modal__row"><span>รหัสรับสินค้า</span><strong>${o.pickup}</strong></div>
    </div>
    <div class="callout callout--warning callout--sm" style="margin:0 0 14px">${icon('truck-off')}<span>รับสินค้าเองที่สาขาเท่านั้น ไม่มีบริการจัดส่ง</span></div>
    <div class="modal__actions"><button class="btn btn--primary btn--block" data-modal-close>ปิด</button></div>`);
}

/* ===================================================================
   ใบเสร็จรับเงิน / ใบกำกับภาษี
=================================================================== */
function showInvoice(orderId) {
  const o = state.orders.find(x => x.id === orderId);
  if (!o) return;
  if (o.status === 'cancel') { toast('ออเดอร์ที่ยกเลิกแล้วออกใบเสร็จไม่ได้', 'warning'); return; }
  const b = state.branches.find(x => x.id === o.branchId) || { name: '-', area: '' };
  const isPaid = !!o.paid;
  const grand = o.total;
  const base = grand / (1 + VAT_RATE);
  const vat = grand - base;
  const docTitle = isPaid ? 'ใบเสร็จรับเงิน / ใบกำกับภาษี' : 'ใบแจ้งยอดค้างชำระ';
  const docNo = o.id.replace('ORDER', isPaid ? 'INV' : 'BILL');
  const buyerDetail = o.customer === state.member.name ? state.member.unit : 'สมาชิกสหกรณ์กลาโหม';
  const rows = o.items.map((it, i) => `<tr>
      <td class="num">${i + 1}</td>
      <td>${it.name}</td>
      <td class="num">${it.qty}</td>
      <td class="num">${money2(it.price)}</td>
      <td class="num">${money2(it.price * it.qty)}</td>
    </tr>`).join('');

  openModal(`
    <div class="bill" id="invoiceSheet">
      <div class="bill__head">
        <div class="bill__org">
          <img class="bill__logo" src="images/logo.svg" alt="" />
          <div class="bill__org-info">
            <h2 class="bill__org-name">${ORG.name}</h2>
            <p class="bill__org-line">${ORG.addr}</p>
            <p class="bill__org-line">เลขประจำตัวผู้เสียภาษี ${ORG.taxId} • สำนักงานใหญ่</p>
            <p class="bill__org-line">โทร. ${ORG.tel}</p>
          </div>
        </div>
        <div class="bill__titlebox">
          <h1 class="bill__title">${docTitle}</h1>
          <span class="bill__copy">ต้นฉบับ (ORIGINAL)</span>
        </div>
      </div>

      <div class="bill__meta">
        <div class="bill__party">
          <span class="bill__label">ลูกค้า / ผู้ซื้อ</span>
          <p class="bill__party-name">${o.customer}</p>
          <p class="bill__party-sub">${buyerDetail}</p>
        </div>
        <div class="bill__docinfo">
          <div><span>เลขที่เอกสาร</span><strong>${docNo}</strong></div>
          <div><span>อ้างอิงออเดอร์</span><strong>${o.id}</strong></div>
          <div><span>วันที่</span><strong>${formatDate(o.date)}</strong></div>
          <div><span>สาขาที่ออก</span><strong>${b.name}</strong></div>
        </div>
      </div>

      <table class="bill__table">
        <thead>
          <tr><th class="num">#</th><th>รายการ</th><th class="num">จำนวน</th><th class="num">ราคา/หน่วย</th><th class="num">จำนวนเงิน</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>

      <div class="bill__summary">
        <div class="bill__amount-text">
          <span class="bill__label">จำนวนเงินรวมทั้งสิ้น (ตัวอักษร)</span>
          <strong>( ${bahtText(grand)} )</strong>
        </div>
        <div class="bill__sum">
          <div><span>มูลค่าสินค้า (ก่อน VAT)</span><span>${money2(base)}</span></div>
          <div><span>ภาษีมูลค่าเพิ่ม 7%</span><span>${money2(vat)}</span></div>
          <div class="bill__grand"><span>รวมทั้งสิ้น</span><span>${money2(grand)} บาท</span></div>
        </div>
      </div>

      <div class="bill__payrow">
        <span>${icon(payIcon(o.pay))} วิธีชำระเงิน: <strong>${payLabel(o.pay)}</strong></span>
        <span class="bill__stamp ${isPaid ? 'is-paid' : 'is-unpaid'}">${isPaid ? icon('check-circle') + 'ชำระเงินแล้ว' : icon('alert') + 'ยังไม่ชำระเงิน'}</span>
      </div>

      <div class="bill__note">${icon('truck-off')}<span>รับสินค้าเองที่สาขา ไม่มีบริการจัดส่ง • ราคารวมภาษีมูลค่าเพิ่มแล้ว • เอกสารออกจากระบบอิเล็กทรอนิกส์</span></div>

      <div class="bill__sign">
        <div class="bill__sign-box"><span class="bill__sign-line"></span>ผู้รับเงิน / ผู้มีอำนาจลงนาม</div>
        <div class="bill__sign-box"><span class="bill__sign-line"></span>ผู้รับสินค้า</div>
      </div>
    </div>

    <div class="modal__actions bill__actions">
      <button class="btn btn--outline btn--block" data-modal-close>ปิด</button>
      <button class="btn btn--primary btn--block" data-print-invoice>${icon('printer')}พิมพ์ / บันทึก PDF</button>
    </div>`);
  $('#modal').classList.add('modal--wide');
}

function printInvoice() {
  const sheet = $('#invoiceSheet');
  if (!sheet) return;
  let root = $('#printRoot');
  if (!root) { root = document.createElement('div'); root.id = 'printRoot'; document.body.appendChild(root); }
  const clone = sheet.cloneNode(true);
  clone.removeAttribute('id');
  root.innerHTML = '';
  root.appendChild(clone);
  window.print();
}

/* ===================================================================
   MERCHANT
=================================================================== */
function renderMerchant() {
  const o = state.orders;
  const cnt = (s) => o.filter(x => x.status === s).length;
  const todaySales = o.filter(x => x.status !== 'cancel').reduce((s, x) => s + x.total, 0);
  const todayLater = o.filter(x => x.pay === 'later' && x.status !== 'cancel').reduce((s, x) => s + x.total, 0);
  const lowStock = state.products.filter(p => p.stock <= 10).length;
  $('#merchantCards').innerHTML =
    stat('clipboard', 'warn', 'ออเดอร์ใหม่', cnt('wait') + ' รายการ', 'รอยืนยัน') +
    stat('box', 'navy', 'กำลังจัดของ', cnt('prep') + ' รายการ', 'อยู่ระหว่างจัด') +
    stat('check-circle', 'green', 'พร้อมรับ', cnt('ready') + ' รายการ', 'รอลูกค้ามารับ') +
    stat('wallet', 'navy', 'ยอดขายวันนี้', baht(todaySales), 'ทุกช่องทาง') +
    stat('card', 'gold', 'ยอด Pay Later วันนี้', baht(todayLater), 'รอเก็บเงินภายหลัง') +
    stat('alert', 'warn', 'สินค้าใกล้หมด', lowStock + ' รายการ', 'ควรเติมสต็อก');
  renderKanban();
}

/* ---- คิวออเดอร์แบบ Kanban ---- */
const KCOLS = [
  { key: 'wait',  label: 'รอยืนยัน',     icon: 'clipboard' },
  { key: 'prep',  label: 'กำลังจัดของ',   icon: 'box' },
  { key: 'ready', label: 'พร้อมรับ',      icon: 'check-circle' },
  { key: 'done',  label: 'เสร็จสิ้น',     icon: 'store' },
];
function renderKanban() {
  const board = $('#kanbanBoard');
  if (!board) return;
  board.innerHTML = KCOLS.map(col => {
    const list = col.key === 'done'
      ? state.orders.filter(o => o.status === 'done' || o.status === 'cancel')
      : state.orders.filter(o => o.status === col.key);
    const cards = list.length ? list.map(kanbanCard).join('') : '<p class="kcol__empty">ไม่มีรายการ</p>';
    return `<section class="kcol kcol--${col.key}" aria-label="ออเดอร์สถานะ ${col.label} ${list.length} รายการ">
      <header class="kcol__head"><span class="kcol__ic">${icon(col.icon)}</span><h4 class="kcol__title">${col.label}</h4><span class="kcol__count">${list.length}</span></header>
      <div class="kcol__body">${cards}</div>
    </section>`;
  }).join('');
}
function kanbanCard(o) {
  const items = o.items.map(i => `${i.name}×${i.qty}`).join(', ');
  const cancelled = o.status === 'cancel';
  const nextLabel = { wait: 'รับออเดอร์', prep: 'จัดเสร็จ พร้อมให้รับ', ready: 'ยืนยันลูกค้ารับแล้ว' };
  let actions = '';
  if (!cancelled) {
    if (o.status !== 'done') {
      actions += `<button class="btn btn--primary btn--sm btn--block" data-advance="${o.id}" aria-label="${nextLabel[o.status]} ออเดอร์ ${o.id}">${nextLabel[o.status]}${icon('arrow-right')}</button>`;
    }
    const sub = [];
    if (o.status === 'prep' || o.status === 'ready') sub.push(`<button class="btn btn--green btn--sm" data-notify="${o.id}" aria-label="แจ้งเตือนลูกค้าผ่าน LINE ออเดอร์ ${o.id}">${icon('message')}แจ้ง LINE</button>`);
    if (o.status === 'wait') sub.push(`<button class="btn btn--danger btn--sm" data-cancel="${o.id}" aria-label="ยกเลิกออเดอร์ ${o.id}">ยกเลิก</button>`);
    sub.push(`<button class="btn btn--outline btn--sm" data-bill="${o.id}" aria-label="ออกใบกำกับภาษีออเดอร์ ${o.id}">${icon('receipt')}ใบกำกับภาษี</button>`);
    actions += `<div class="kard__sub">${sub.join('')}</div>`;
  }
  return `<article class="kard ${cancelled ? 'kard--cancel' : ''}">
    <div class="kard__top"><span class="kard__id">${o.id}</span><span class="badge ${o.pay === 'later' ? 'badge--later' : 'badge--paid'}">${payLabel(o.pay)}</span></div>
    <div class="kard__cust">${icon('user')}<span>${o.customer}</span></div>
    <p class="kard__items">${items}</p>
    <div class="kard__foot"><strong>${baht(o.total)}</strong><span class="kard__pickup">${icon('scan')} ${o.pickup}</span></div>
    ${cancelled ? '<div class="kard__flag kard__flag--cancel">ยกเลิกแล้ว</div>' : ''}
    ${o.status === 'done' ? `<div class="kard__flag kard__flag--done">${icon('check-circle')} รับสินค้าแล้ว</div>` : ''}
    ${actions ? `<div class="kard__actions">${actions}</div>` : ''}
  </article>`;
}

/* ===================================================================
   INVENTORY (POS) — เจ้าหน้าที่ร้าน
=================================================================== */
let invCategory = 'ทั้งหมด';
let invView = 'grid';
const INV_CATS = ['ทั้งหมด', 'สินค้าจำเป็น', 'อาหารแห้ง', 'เครื่องดื่ม', 'ของใช้ในบ้าน'];

function renderInventory() {
  const products = state.products;
  const low = products.filter(p => p.stock <= 10).length;
  const out = products.filter(p => p.stock <= 0).length;
  const stockValue = products.reduce((s, p) => s + p.price * p.stock, 0);

  // การ์ดสรุป
  $('#invCards').innerHTML =
    stat('box', 'navy', 'รายการสินค้า', products.length + ' รายการ', 'ในคลังสาขา') +
    stat('alert', 'warn', 'ต้องเติมสต็อก', low + ' รายการ', 'คงเหลือ ≤ 10') +
    stat('x-circle', 'warn', 'หมดสต็อก', out + ' รายการ', 'สั่งซื้อไม่ได้') +
    stat('wallet', 'green', 'มูลค่าสต็อกรวม', baht(stockValue), 'ราคาทุน × คงเหลือ');

  // แถบแจ้งเตือน
  const alertEl = $('#invAlert');
  if (low > 0) { alertEl.hidden = false; $('#invAlertText').textContent = `มีสินค้าต้องเติม ${low} รายการ`; }
  else alertEl.hidden = true;

  // ตัวกรองหมวด
  $('#invCats').innerHTML = INV_CATS.map(c =>
    `<button class="chip ${c === invCategory ? 'is-active' : ''}" data-invcat="${c}" aria-pressed="${c === invCategory}">${c}</button>`).join('');

  // รายการ
  const q = ($('#invSearch') ? $('#invSearch').value : '').trim().toLowerCase();
  const lowOnly = $('#invLowOnly') ? $('#invLowOnly').checked : false;
  let list = products.filter(p => {
    if (q && !p.name.toLowerCase().includes(q)) return false;
    if (lowOnly && p.stock > 10) return false;
    if (invCategory !== 'ทั้งหมด' && p.cat !== invCategory) return false;
    return true;
  });
  list.sort((a, b) => (a.stock <= 10 ? 0 : 1) - (b.stock <= 10 ? 0 : 1) || a.stock - b.stock);
  $('#invEmpty').hidden = list.length > 0;
  const grid = $('#invGrid');
  grid.className = invView === 'list' ? 'inv-list' : 'inv-grid';
  grid.innerHTML = list.map(invView === 'list' ? invRow : invCard).join('');
}
function invMeta(p) {
  const out = p.stock <= 0, low = p.stock > 0 && p.stock <= 10;
  const badge = out ? '<span class="badge badge--cancel">หมด</span>'
    : low ? '<span class="badge badge--wait">ใกล้หมด</span>'
    : '<span class="badge badge--ready">พอเพียง</span>';
  const pct = Math.max(4, Math.min(100, Math.round(p.stock / 50 * 100)));
  const barCls = out ? 'is-out' : low ? 'is-low' : 'is-ok';
  return { out, low, badge, pct, barCls };
}
function stepper(p, out) {
  return `<div class="stepper">
    <button class="stepper__btn" data-stock="${p.id}" data-d="-1" aria-label="ลดสต็อก ${p.name}" ${out ? 'disabled' : ''}>${icon('minus')}</button>
    <span class="stepper__val" aria-hidden="true">${p.stock}</span>
    <button class="stepper__btn" data-stock="${p.id}" data-d="1" aria-label="เพิ่มสต็อก ${p.name}">${icon('plus')}</button>
  </div>`;
}
function invCard(p) {
  const { out, low, badge, pct, barCls } = invMeta(p);
  return `<article class="inv ${low || out ? 'inv--low' : ''}">
    <div class="inv__top">
      <span class="inv__thumb product__thumb--${CAT_THUMB[p.cat] || 'essential'}">${productMedia(p)}</span>
      <div class="inv__info">
        <strong class="inv__name">${p.name}</strong>
        <span class="inv__cat">${p.cat}</span>
      </div>
      ${badge}
    </div>
    <div class="inv__mid">
      <div class="inv__count"><span class="inv__num ${low || out ? 'stock-low' : ''}">${p.stock}</span><span class="inv__unit">ชิ้นคงเหลือ</span></div>
      <span class="inv__price">${baht(p.price)}</span>
    </div>
    <span class="stock-bar"><span class="stock-bar__fill ${barCls}" style="width:${pct}%"></span></span>
    <div class="inv__actions">
      ${stepper(p, out)}
      <button class="btn btn--accent btn--sm" data-restock="${p.id}" aria-label="เติมสต็อก ${p.name} เพิ่ม 20 ชิ้น">${icon('refresh')}เติม +20</button>
      <button class="btn btn--outline btn--sm inv__set" data-setstock="${p.id}" aria-label="ตั้งจำนวนสต็อก ${p.name}">${icon('edit')}ตั้งจำนวน</button>
    </div>
  </article>`;
}
function invRow(p) {
  const { out, low, badge, pct, barCls } = invMeta(p);
  return `<article class="invrow ${low || out ? 'invrow--low' : ''}">
    <span class="invrow__thumb product__thumb--${CAT_THUMB[p.cat] || 'essential'}">${productMedia(p)}</span>
    <div class="invrow__info">
      <strong class="invrow__name">${p.name}</strong>
      <span class="invrow__cat">${p.cat} · ${baht(p.price)}</span>
    </div>
    <div class="invrow__level">
      <div class="invrow__count"><span class="invrow__num ${low || out ? 'stock-low' : ''}">${p.stock}</span> <small>ชิ้น</small></div>
      <span class="stock-bar"><span class="stock-bar__fill ${barCls}" style="width:${pct}%"></span></span>
    </div>
    <span class="invrow__badge">${badge}</span>
    <div class="invrow__actions">
      ${stepper(p, out)}
      <button class="btn btn--accent btn--sm" data-restock="${p.id}" aria-label="เติมสต็อก ${p.name} เพิ่ม 20 ชิ้น">${icon('refresh')}เติม +20</button>
      <button class="btn btn--outline btn--sm icon-only" data-setstock="${p.id}" aria-label="ตั้งจำนวนสต็อก ${p.name}">${icon('edit')}</button>
    </div>
  </article>`;
}
function adjustStock(id, d) {
  const p = state.products.find(x => x.id === id);
  if (!p) return;
  p.stock = Math.max(0, p.stock + d);
  saveState(); renderInventory();
}
function restock(id) {
  const p = state.products.find(x => x.id === id);
  if (!p) return;
  p.stock += 20;
  saveState(); renderInventory();
  toast(`เติมสต็อก "${p.name}" +20 (คงเหลือ ${p.stock})`, 'success');
}
function bulkRestock() {
  const low = state.products.filter(p => p.stock <= 10);
  if (!low.length) { toast('ไม่มีสินค้าใกล้หมด ทุกรายการพร้อมจำหน่าย', 'info'); return; }
  low.forEach(p => { p.stock += 20; });
  saveState(); renderInventory();
  toast(`เติมสต็อกสินค้าใกล้หมด ${low.length} รายการ (+20 ต่อรายการ)`, 'success');
}
function openSetStock(id) {
  const p = state.products.find(x => x.id === id);
  if (!p) return;
  openModal(`
    <h3 class="modal__title">${icon('box')} ตั้งจำนวนสต็อก</h3>
    <p class="modal__desc">${p.name}</p>
    <label class="login__label" for="setStockInput">จำนวนคงเหลือ (ชิ้น)</label>
    <div class="login__field" style="margin-bottom:16px"><i class="ic-slot" data-icon="box"></i><input id="setStockInput" type="number" min="0" value="${p.stock}" inputmode="numeric" /></div>
    <div class="modal__actions">
      <button class="btn btn--ghost" data-modal-close>ยกเลิก</button>
      <button class="btn btn--primary" id="setStockConfirm">บันทึก</button>
    </div>`);
  const input = $('#setStockInput');
  input.focus(); input.select();
  $('#setStockConfirm').onclick = () => {
    const v = Math.max(0, parseInt(input.value, 10) || 0);
    p.stock = v; saveState(); closeModal(); renderInventory();
    toast(`ตั้งสต็อก "${p.name}" เป็น ${v} ชิ้น`, 'success');
  };
}
function merchantActions(o) {
  if (o.status === 'cancel') return '<span style="color:var(--faint)">—</span>';
  if (o.status === 'done')   return '<span style="color:var(--green)">เสร็จสิ้น</span>';
  const next = { wait: 'รับออเดอร์', prep: 'พร้อมรับสินค้า', ready: 'รับสินค้าแล้ว' };
  const btns = [];
  if (STATUS_FLOW.indexOf(o.status) < STATUS_FLOW.length - 1)
    btns.push(`<button class="btn btn--primary btn--sm" data-advance="${o.id}">${next[o.status]}</button>`);
  if (o.status === 'ready' || o.status === 'prep')
    btns.push(`<button class="btn btn--green btn--sm" data-notify="${o.id}">แจ้ง LINE</button>`);
  if (o.status === 'wait')
    btns.push(`<button class="btn btn--danger btn--sm" data-cancel="${o.id}">ยกเลิก</button>`);
  return `<div style="display:flex;gap:6px;flex-wrap:wrap">${btns.join('')}</div>`;
}
function advanceOrder(id) {
  const o = state.orders.find(x => x.id === id);
  const idx = STATUS_FLOW.indexOf(o.status);
  if (idx < STATUS_FLOW.length - 1) {
    o.status = STATUS_FLOW[idx + 1];
    saveState(); renderMerchant();
    toast(`อัปเดตสถานะ ${o.id} เป็น "${STATUS[o.status].label}"`, 'success');
    if (o.status === 'ready') setTimeout(() => notifyLine(id), 400);
  }
}
function cancelOrder(id) {
  const o = state.orders.find(x => x.id === id);
  o.items.forEach(it => { const p = state.products.find(pp => pp.id === it.id); if (p) p.stock += it.qty; });
  if (o.pay === 'later') state.member.creditUsed = Math.max(0, state.member.creditUsed - o.total);
  o.status = 'cancel';
  saveState(); renderMerchant();
  toast(`ยกเลิกออเดอร์ ${o.id} แล้ว`, 'warning');
}
function notifyLine(id) {
  const o = state.orders.find(x => x.id === id);
  const b = state.branches.find(x => x.id === o.branchId) || { name: '-' };
  const ready = o.status === 'ready';
  const headline = ready ? 'ออเดอร์ของคุณพร้อมให้รับแล้ว 🎉' : 'ร้านกำลังจัดเตรียมออเดอร์ของคุณ';
  const lead = ready
    ? 'กรุณานำรหัสรับสินค้าไปแสดงที่สาขา เพื่อรับสินค้าได้เลยค่ะ'
    : 'เมื่อจัดสินค้าเสร็จเรียบร้อย ร้านจะแจ้งเตือนอีกครั้งให้มารับที่สาขาค่ะ';
  openModal(`
    <h3 class="modal__title">${icon('message')} ส่งแจ้งเตือนผ่าน LINE</h3>
    <p class="modal__desc">ตรวจข้อความก่อนส่งถึง <strong>${o.customer}</strong></p>
    <div class="linechat">
      <div class="linechat__head">
        <span class="linechat__ava"><img class="brand-logo" src="images/logo.svg" alt="" /></span>
        <div class="linechat__oa"><strong>สหกรณ์กลาโหม</strong><span>Official Account</span></div>
        <span class="linechat__to">ถึง ${o.customer}</span>
      </div>
      <div class="linechat__body">
        <div class="linechat__row">
          <span class="linechat__ava linechat__ava--sm"><img class="brand-logo" src="images/logo.svg" alt="" /></span>
          <div class="linechat__bubble">
            <p class="linechat__title">🔔 ${headline}</p>
            <p>สวัสดีค่ะ คุณ${o.customer}</p>
            <p>${lead}</p>
            <div class="linechat__facts">
              <span><b>เลขออเดอร์</b> ${o.id}</span>
              <span><b>รหัสรับสินค้า</b> ${o.pickup}</span>
              <span><b>รับที่</b> ${b.name}</span>
              ${o.pickupTime ? `<span><b>ช่วงเวลา</b> ${o.pickupTime}</span>` : ''}
              <span><b>ยอดรวม</b> ${baht(o.total)}</span>
            </div>
            <p class="linechat__warn">🚫 ไม่มีบริการจัดส่ง รับเองที่สาขาเท่านั้น</p>
            <span class="linechat__time" id="lineTime"></span>
          </div>
        </div>
      </div>
    </div>
    <div class="callout callout--info callout--sm" style="margin:0 0 14px">${icon('info')}<span>ข้อความจะถูกส่งเข้าแชต LINE ของลูกค้าผ่าน Official Account ของสหกรณ์</span></div>
    <div class="modal__actions">
      <button class="btn btn--ghost" data-modal-close>ยกเลิก</button>
      <button class="btn btn--green" id="sendLineBtn">${icon('send')}ส่งแจ้งเตือน</button>
    </div>`);
  $('#sendLineBtn').onclick = (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.classList.add('is-loading');
    btn.innerHTML = icon('refresh') + 'กำลังส่ง...';
    setTimeout(() => {
      const t = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
      const time = $('#lineTime');
      if (time) time.innerHTML = `${icon('check')} ส่งแล้ว · ${t} น.`;
      btn.classList.remove('is-loading');
      btn.innerHTML = icon('check') + 'ส่งแล้ว';
      setTimeout(() => { closeModal(); toast(`ส่งแจ้งเตือนถึง ${o.customer} ผ่าน LINE แล้ว`, 'line'); }, 800);
    }, 1050);
  };
}

/* ===================================================================
   AI
=================================================================== */
function aiMsg(text) { return `<div class="ai-msg"><div class="ai-msg__ava">${mascotAvatar()}</div><div class="ai-msg__text">${text}</div></div>`; }
function aiMemberInit() { $('#aiChatMember').innerHTML = aiMsg('สวัสดีครับ ผมสรุปข้อมูลของคุณไว้ด้านบนแล้ว เลือกหัวข้อด้านล่างให้ช่วยเพิ่มได้เลยครับ'); }
function aiMerchantInit() { $('#aiChatMerchant').innerHTML = aiMsg('สวัสดีครับร้านค้า ผมวิเคราะห์ยอดขายและสต็อกของวันนี้ไว้ด้านบนแล้ว เลือกหัวข้อเพื่อเจาะลึกได้เลยครับ'); }
function aiPush(t, text) { $(t).insertAdjacentHTML('beforeend', aiMsg(text)); hydrateIcons($(t)); $(t).scrollTop = $(t).scrollHeight; }

/* ---- สรุปข้อมูลร้านจาก state จริง (ใช้ทั้งการ์ดสรุปและคำตอบ) ---- */
function merchantStats() {
  const o = state.orders;
  const active = o.filter(x => x.status !== 'cancel');
  const cnt = (s) => o.filter(x => x.status === s).length;
  const todaySales = active.reduce((s, x) => s + x.total, 0);
  const byPay = (k) => active.filter(x => x.pay === k).reduce((s, x) => s + x.total, 0);
  const laterOrders = active.filter(x => x.pay === 'later' && !x.paid);
  const laterOut = laterOrders.reduce((s, x) => s + x.total, 0);
  const low = state.products.filter(p => p.stock > 0 && p.stock <= 10).sort((a, b) => a.stock - b.stock);
  const out = state.products.filter(p => p.stock <= 0);
  const tally = {};
  active.forEach(x => x.items.forEach(it => { tally[it.name] = (tally[it.name] || 0) + it.qty; }));
  const top = Object.keys(tally).map(name => ({ name, qty: tally[name] })).sort((a, b) => b.qty - a.qty);
  return { o, active, cnt, todaySales, byPay, laterOrders, laterOut, low, out, top };
}

/* ---- การ์ดสรุป (แตะได้) ---- */
function aiTile(ic, accent, label, value, attr) {
  return `<button class="ai-tile" ${attr}>
    <span class="ai-tile__ic ai-tile__ic--${accent}">${icon(ic)}</span>
    <span class="ai-tile__val">${value}</span>
    <span class="ai-tile__label">${label}</span>
  </button>`;
}
function aiMerchantInsights() {
  const s = merchantStats();
  const topName = s.top.length ? s.top[0].name : '-';
  return `<div class="ai-insights__head">${icon('sparkles')}<span>น้องพอเพียงวิเคราะห์ข้อมูลร้านของวันนี้ให้แล้ว — แตะการ์ดเพื่อดูรายละเอียด</span></div>
    <div class="ai-tiles">
      ${aiTile('clipboard', 'warn', 'ออเดอร์รอยืนยัน', s.cnt('wait') + ' รายการ', 'data-ai="orders"')}
      ${aiTile('check-circle', 'green', 'พร้อมให้รับ', s.cnt('ready') + ' รายการ', 'data-ai="orders"')}
      ${aiTile('wallet', 'navy', 'ยอดขายวันนี้', baht(s.todaySales), 'data-ai="salestoday"')}
      ${aiTile('star', 'gold', 'ขายดีอันดับ 1', topName, 'data-ai="bestseller"')}
      ${aiTile('alert', 'warn', 'ใกล้/หมดสต็อก', (s.low.length + s.out.length) + ' รายการ', 'data-ai="lowstock"')}
      ${aiTile('card', 'navy', 'Pay Later ค้างชำระ', baht(s.laterOut), 'data-ai="laterdue"')}
    </div>`;
}
function aiMemberInsights() {
  const m = state.member;
  const remain = m.creditTotal - m.creditUsed;
  const mine = state.orders.filter(o => o.customer === m.name);
  const activeOrders = mine.filter(o => ['wait', 'prep', 'ready'].includes(o.status)).length;
  return `<div class="ai-insights__head">${icon('sparkles')}<span>น้องพอเพียงสรุปข้อมูลของคุณให้แล้ว — แตะการ์ดเพื่อดูเพิ่มเติม</span></div>
    <div class="ai-tiles">
      ${aiTile('card', 'navy', 'วงเงิน Pay Later คงเหลือ', baht(remain), 'data-ai="paylater"')}
      ${aiTile('clock', 'warn', 'ครบกำหนดชำระ', formatDate(m.dueDate), 'data-ai="due"')}
      ${aiTile('star', 'gold', 'แต้มสะสม', ptNum(m.points), 'data-ai="mypoints"')}
      ${aiTile('clipboard', 'green', 'ออเดอร์กำลังดำเนินการ', activeOrders + ' รายการ', 'data-nav="orders"')}
    </div>`;
}
function renderAi() {
  const role = currentUser ? currentUser.role : 'member';
  const host = $('#aiInsights');
  if (host) { host.innerHTML = role === 'merchant' ? aiMerchantInsights() : aiMemberInsights(); hydrateIcons(host); }
  aiMemberInit();
  aiMerchantInit();
}

/* ---- คำตอบแบบมีโครงสร้าง (หัวข้อ + เนื้อหา + ปุ่มลัด) ---- */
function aiAnswer(title, bodyHtml, action) {
  return `<div class="ai-ans"><p class="ai-ans__title">${title}</p>${bodyHtml || ''}${action ? `<div class="ai-ans__act">${action}</div>` : ''}</div>`;
}
function aiList(rows) {
  return `<div class="ai-list">${rows.map(r => `<div><span>${r[0]}</span><strong class="${r[2] || ''}">${r[1]}</strong></div>`).join('')}</div>`;
}
function aiGo(section, label) { return `<button class="btn btn--primary btn--xs" data-nav="${section}">${label} ${icon('arrow-right')}</button>`; }

function aiAnswerMerchant(kind) {
  const s = merchantStats();
  if (kind === 'salestoday') {
    return aiAnswer(`ยอดขายวันนี้ ${baht(s.todaySales)}`,
      `<p>จาก ${s.active.length} ออเดอร์ แบ่งตามช่องทางชำระ:</p>` +
      aiList([['QR พร้อมเพย์', baht(s.byPay('qr'))], ['เงินสด / จ่ายที่สาขา', baht(s.byPay('now'))], ['Pay Later', baht(s.byPay('later'))]]),
      aiGo('merchant', 'ไปแดชบอร์ดร้าน'));
  }
  if (kind === 'bestseller') {
    const top3 = s.top.slice(0, 3);
    return aiAnswer('สินค้าขายดีวันนี้',
      (top3.length ? aiList(top3.map((t, i) => [`${i + 1}. ${t.name}`, `${t.qty} ชิ้น`])) : '<p>ยังไม่มียอดขายวันนี้ครับ</p>') +
      (top3.length ? `<p class="ai-hint">${icon('sparkles')}แนะนำเติมสต็อก “${top3[0].name}” เผื่อสัปดาห์หน้าครับ</p>` : ''),
      aiGo('inventory', 'ไปจัดการสต็อก'));
  }
  if (kind === 'lowstock') {
    const items = s.out.concat(s.low).slice(0, 6);
    return aiAnswer(`สินค้าใกล้/หมดสต็อก ${s.out.length + s.low.length} รายการ`,
      items.length ? aiList(items.map(p => [p.name, p.stock <= 0 ? 'หมด' : 'เหลือ ' + p.stock, p.stock <= 0 ? 'is-out' : 'is-low'])) : '<p>ทุกรายการอยู่ในเกณฑ์ปกติครับ</p>',
      aiGo('inventory', 'ไปเติมสต็อก'));
  }
  if (kind === 'orders') {
    return aiAnswer('สรุปคิวออเดอร์ตอนนี้',
      aiList([['รอยืนยัน', s.cnt('wait') + ' รายการ'], ['กำลังจัดสินค้า', s.cnt('prep') + ' รายการ'], ['พร้อมให้รับ', s.cnt('ready') + ' รายการ']]),
      aiGo('merchant', 'ไปจัดการออเดอร์'));
  }
  if (kind === 'laterdue') {
    return aiAnswer(`Pay Later ค้างชำระ ${baht(s.laterOut)}`,
      s.laterOrders.length ? `<p>จาก ${s.laterOrders.length} ออเดอร์:</p>` + aiList(s.laterOrders.slice(0, 5).map(o => [`${o.customer} · ${o.id}`, baht(o.total)])) : '<p>ไม่มียอดค้างชำระครับ</p>',
      aiGo('merchant', 'ดูออเดอร์ทั้งหมด'));
  }
  if (kind === 'promo') {
    return aiAnswer('แนะนำโปรโมชันช่วงนี้',
      `<p>ช่วงสิ้นเดือนแนะนำจับคู่สินค้าจำเป็นเพื่อกระตุ้นยอด เช่น</p>` +
      aiList([['ข้าวสาร + น้ำมันพืช', 'ลด 10฿'], ['ผงซักฟอก + น้ำยาล้างจาน', 'ลด 15฿'], ['ซื้อครบ 500฿', 'รับแต้ม ×2']]) +
      `<p class="ai-hint">${icon('message')}สื่อสารผ่าน LINE OA ของสหกรณ์เพื่อให้สมาชิกรับรู้ทั่วถึงครับ</p>`,
      aiGo('merchant', 'ไปหน้าร้าน'));
  }
  return aiAnswer('ขออภัย', '<p>ยังไม่มีข้อมูลหัวข้อนี้ครับ</p>');
}
function aiAnswerMember(kind) {
  const m = state.member, remain = m.creditTotal - m.creditUsed;
  if (kind === 'budget') {
    return aiAnswer('จัดตะกร้าตามงบ 1,000 บาท',
      `<p>แนะนำสินค้าจำเป็นสำหรับ 1 สัปดาห์:</p>` + aiList([['ข้าวหอมมะลิ 5 กก.', '220฿'], ['น้ำดื่มแพ็ก 12 ขวด', '60฿'], ['ไข่ไก่ 30 ฟอง', '135฿'], ['น้ำปลา + ทิชชู่', '124฿']]),
      aiGo('shop', 'ไปหน้าสินค้า กด “จัดตะกร้าให้ฉัน”'));
  }
  if (kind === 'paylater') {
    return aiAnswer('วงเงิน Pay Later ของคุณ',
      aiList([['วงเงินทั้งหมด', baht(m.creditTotal)], ['ใช้ไปแล้ว', baht(m.creditUsed)], ['คงเหลือใช้ได้', baht(remain), 'is-low']]),
      aiGo('paylater', 'ดูรายละเอียดวงเงิน'));
  }
  if (kind === 'due') {
    return aiAnswer('ยอดครบกำหนดชำระ',
      `<p>ยอด Pay Later จะครบกำหนดวันที่ <strong>${formatDate(m.dueDate)}</strong> แนะนำเตรียมชำระก่อนกำหนดเพื่อรักษาสิทธิประโยชน์สมาชิกนะครับ</p>`,
      aiGo('paylater', 'ไปชำระ / ดูยอด'));
  }
  if (kind === 'mypoints') {
    return aiAnswer('แต้มสะสม & ปันผลของคุณ',
      aiList([['แต้มสะสม', ptNum(m.points) + ' แต้ม'], ['แต้มใกล้หมดอายุ', ptNum(m.pointsExpiring) + ' แต้ม', 'is-low'], ['ปันผลสะสมปีนี้', baht(m.dividend)]]),
      aiGo('points', 'ไปแลกของรางวัล / ดูปันผล'));
  }
  return aiAnswer('ขออภัย', '<p>ยังไม่มีข้อมูลหัวข้อนี้ครับ</p>');
}
function aiRespond(kind) {
  const merchantKinds = ['salestoday', 'bestseller', 'lowstock', 'orders', 'laterdue', 'promo'];
  if (merchantKinds.indexOf(kind) >= 0) aiPush('#aiChatMerchant', aiAnswerMerchant(kind));
  else aiPush('#aiChatMember', aiAnswerMember(kind));
}

/* ===================================================================
   ADMIN
=================================================================== */
const ADMIN = {
  branches: [
    { id: 'b1', name: 'สาขากลาโหมกลาง',  area: 'ถนนสนามไชย เขตพระนคร',  manager: 'ร.อ. สมพงษ์ ทองดี',  status: 'open',    sales: 98400,  orders: 412, change: 6,   lowStock: 1, target: 95000 },
    { id: 'b2', name: 'สาขาแจ้งวัฒนะ',    area: 'ศูนย์ราชการแจ้งวัฒนะ',  manager: 'พ.ต. วีระศักดิ์ ดีงาม', status: 'open',    sales: 128400, orders: 523, change: -12, lowStock: 3, target: 140000 },
    { id: 'b3', name: 'สาขาพระราม 5',     area: 'ถนนนครอินทร์ นนทบุรี',  manager: 'ร.ท. ชัยวัฒน์ ใจเย็น',  status: 'open',    sales: 76200,  orders: 298, change: 9,   lowStock: 0, target: 70000 },
    { id: 'b4', name: 'ร้านสหกรณ์ย่อย',   area: 'ภายในหน่วยงานส่วนกลาง', manager: 'จ.ส.อ. ประเสริฐ มากดี', status: 'limited', sales: 41100,  orders: 176, change: 3,   lowStock: 2, target: 50000 },
  ],
  members: [
    { name: 'สมชาย ใจดี',      unit: 'สำนักงานปลัดกระทรวงกลาโหม', spend: 18650 },
    { name: 'สมหญิง รักชาติ',  unit: 'กรมการเงินกลาโหม',          spend: 15240 },
    { name: 'ประยุทธ มั่นคง',  unit: 'กองทัพบก',                  spend: 12980 },
    { name: 'วิภา สุขใจ',      unit: 'กองทัพเรือ',                spend: 11500 },
    { name: 'อนุชา กล้าหาญ',   unit: 'กองทัพอากาศ',               spend: 9870 },
  ],
  topProducts: [
    { name: 'น้ำดื่มแพ็ก 12 ขวด', sold: 320 }, { name: 'ข้าวหอมมะลิ 5 กก.', sold: 245 },
    { name: 'ไข่ไก่ 30 ฟอง', sold: 198 }, { name: 'บะหมี่กึ่งสำเร็จรูปแพ็ก', sold: 176 }, { name: 'ผงซักฟอก', sold: 142 },
  ],
  totalLater: 84200, outstanding: 52600, activeMembers: 1240,
};
let adminPeriod = '7';
const adminTotalSales = () => ADMIN.branches.reduce((s, b) => s + b.sales, 0);

function trendBadge(c) {
  const up = c >= 0;
  return `<span class="trend trend--${up ? 'up' : 'down'}">${icon(up ? 'trending-up' : 'trending-down')}${Math.abs(c)}%</span>`;
}
function adminStat(ic, accent, label, value, change, sub) {
  return `<div class="stat">
    <div class="stat__top"><span class="stat__icon stat__icon--${accent}">${icon(ic)}</span><span class="stat__label">${label}</span></div>
    <div class="stat__value">${value}</div>
    <div class="stat__sub stat__sub--trend">${trendBadge(change)}<span>${sub}</span></div>
  </div>`;
}
/* ---- ApexCharts: แดชบอร์ดผู้บริหาร ---- */
const ADMIN_COLORS = ['#15233f', '#2f7a52', '#b8923f', '#5b7aa8', '#9aa7bd'];
const AXIS_GRAY = '#7a869c';
const adminCharts = {};
function mountChart(key, el, opts) {
  if (!el) return;
  if (adminCharts[key]) { adminCharts[key].destroy(); adminCharts[key] = null; }
  const chart = new ApexCharts(el, opts);
  chart.render();
  adminCharts[key] = chart;
}
function adminTrendData() {
  if (adminPeriod === '30') {
    const data = []; for (let i = 0; i < 30; i++) data.push(Math.round(45000 + 11000 * Math.sin(i / 3.2) + 520 * i));
    return { data, labels: data.map((_, i) => String(i + 1)), dense: true };
  }
  return { data: state.dailySales.slice(), labels: ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์', 'อาทิตย์'], dense: false };
}
function renderAdminTrend() {
  const { data, labels, dense } = adminTrendData();
  const peak = data.indexOf(Math.max(...data));
  const avg = Math.round(data.reduce((s, v) => s + v, 0) / data.length);
  $('#adminTrendChips').innerHTML =
    `<span class="trendchip">${icon('trending-up')}วันพีค: <strong>${labels[peak]} · ${baht(data[peak])}</strong></span>` +
    `<span class="trendchip">${icon('chart')}เฉลี่ย/วัน: <strong>${baht(avg)}</strong></span>`;
  hydrateIcons($('#adminTrendChips'));
  mountChart('trend', $('#adminTrendChart'), {
    chart: { type: 'area', height: 300, fontFamily: 'inherit', toolbar: { show: false }, zoom: { enabled: false }, animations: { speed: 600 } },
    series: [{ name: 'ยอดขาย', data }],
    colors: ['#15233f'],
    stroke: { curve: 'smooth', width: 3 },
    fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.42, opacityTo: 0.04, stops: [0, 92] } },
    dataLabels: { enabled: false },
    grid: { borderColor: '#eef1f6', strokeDashArray: 4, padding: { left: 10, right: 12 } },
    xaxis: { categories: labels, tickAmount: dense ? 10 : undefined, labels: { rotate: 0, hideOverlappingLabels: true, style: { colors: AXIS_GRAY, fontSize: '12px' } }, axisBorder: { show: false }, axisTicks: { show: false } },
    yaxis: { labels: { formatter: (v) => Math.round(v / 1000) + 'k', style: { colors: AXIS_GRAY, fontSize: '12px' } } },
    markers: { size: dense ? 0 : 5, colors: ['#fff'], strokeColors: '#15233f', strokeWidth: 2, hover: { size: 7 } },
    tooltip: { y: { formatter: (v) => baht(v) }, theme: 'light' },
  });
}
function renderAdminShare() {
  const sorted = ADMIN.branches.slice().sort((a, b) => b.sales - a.sales);
  const total = sorted.reduce((s, b) => s + b.sales, 0);
  mountChart('share', $('#adminShareChart'), {
    chart: { type: 'donut', height: 300, fontFamily: 'inherit', events: { dataPointSelection: (e, c, cfg) => { const b = sorted[cfg.dataPointIndex]; if (b) openBranchDetail(b.id); } } },
    series: sorted.map(b => b.sales),
    labels: sorted.map(b => b.name),
    colors: ADMIN_COLORS,
    stroke: { width: 2, colors: ['#fff'] },
    legend: { position: 'bottom', fontSize: '12.5px', markers: { width: 10, height: 10 }, itemMargin: { horizontal: 7, vertical: 3 } },
    dataLabels: { enabled: true, formatter: (v) => Math.round(v) + '%', style: { fontSize: '12px', fontWeight: 700 }, dropShadow: { enabled: false } },
    plotOptions: { pie: { expandOnClick: true, donut: { size: '66%', labels: { show: true, value: { fontSize: '16px', fontWeight: 700, color: '#15233f', formatter: (v) => baht(+v) }, total: { show: true, label: 'ยอดรวมทุกสาขา', fontSize: '12px', color: AXIS_GRAY, formatter: () => baht(total) } } } } },
    tooltip: { y: { formatter: (v) => baht(v) } },
  });
}
function renderAdminProducts() {
  mountChart('products', $('#adminProductsChart'), {
    chart: { type: 'bar', height: 300, fontFamily: 'inherit', toolbar: { show: false } },
    series: [{ name: 'ขายได้', data: ADMIN.topProducts.map(t => t.sold) }],
    colors: ADMIN_COLORS,
    plotOptions: { bar: { horizontal: true, distributed: true, borderRadius: 5, barHeight: '58%' } },
    dataLabels: { enabled: true, formatter: (v) => v + ' ชิ้น', textAnchor: 'start', offsetX: 6, style: { colors: ['#33415c'], fontSize: '12px', fontWeight: 600 } },
    xaxis: { categories: ADMIN.topProducts.map(t => t.name), labels: { show: false }, axisBorder: { show: false }, axisTicks: { show: false } },
    yaxis: { labels: { style: { colors: '#33415c', fontSize: '12.5px' } } },
    legend: { show: false },
    grid: { show: false, padding: { left: 6, right: 26 } },
    tooltip: { y: { formatter: (v) => v + ' ชิ้น' } },
  });
}
function renderAdminTrendFallback() {
  const { data, labels } = adminTrendData();
  const max = Math.max(...data);
  const el = $('#adminTrendChart');
  if (!el) return;
  el.className = 'chart';
  el.innerHTML = data.map((v, i) => `<div class="chart__col"><span class="chart__val">${Math.round(v / 1000)}k</span><div class="chart__bar" style="height:${(v / max) * 100}%" title="${baht(v)}"></div><span class="chart__lab">${labels[i] || ''}</span></div>`).join('');
}
function renderAdminHighlights() {
  const items = [
    { ic: 'trending-down', tone: 'down', text: 'สาขาแจ้งวัฒนะยอดขายลดลง 12% แม้ยังเป็นสาขายอดสูงสุด — ควรจัดโปรสินค้าจำเป็นช่วงสิ้นเดือนเพื่อกระตุ้นยอด' },
    { ic: 'trending-up', tone: 'up', text: 'สาขาพระราม 5 เติบโต 9% ต่อเนื่อง — รักษาโมเมนตัมและเพิ่มสต็อกสินค้าขายดี' },
    { ic: 'card', tone: 'warn', text: `ยอด Pay Later ค้างชำระรวม ${baht(ADMIN.outstanding)} — มอบหมายทุกสาขาเร่งติดตามก่อนสิ้นเดือน` },
    { ic: 'star', tone: 'neutral', text: 'น้ำดื่มแพ็ก 12 ขวด ครองอันดับ 1 ทุกสาขา — พิจารณาสั่งซื้อรวมเพื่อต่อรองราคาต้นทุน' },
  ];
  $('#adminHighlights').innerHTML = items.map(it =>
    `<li class="exec-brief__item exec-brief__item--${it.tone}"><span class="exec-brief__ic">${icon(it.ic)}</span><span>${it.text}</span></li>`).join('');
}
function renderAdmin() {
  const totalSales = adminTotalSales();
  const totalOrders = ADMIN.branches.reduce((s, b) => s + b.orders, 0);
  $('#adminCards').innerHTML =
    adminStat('wallet', 'navy', 'ยอดขายรวมทุกสาขา', baht(totalSales), 8, 'เทียบเดือนก่อน') +
    adminStat('clipboard', 'gold', 'ออเดอร์รวมเดือนนี้', totalOrders.toLocaleString('th-TH') + ' ออเดอร์', 5, 'ทุกสาขา') +
    adminStat('card', 'green', 'ยอด Pay Later รวม', baht(ADMIN.totalLater), 12, 'รอเก็บเงิน') +
    adminStat('alert', 'warn', 'ยอดค้างชำระ', baht(ADMIN.outstanding), -4, 'ติดตามการชำระ');

  const maxSales = Math.max(...ADMIN.branches.map(b => b.sales));
  const sorted = ADMIN.branches.slice().sort((a, b) => b.sales - a.sales);
  $('#adminBranches').innerHTML = sorted.map(b => {
    const pct = Math.round(b.sales / maxSales * 100);
    return `<button class="brow" data-branch="${b.id}" aria-label="ดูรายละเอียดสาขา ${b.name}">
      <div class="brow__top"><span class="brow__name">${b.name}</span><span class="brow__sales">${baht(b.sales)}</span></div>
      <div class="brow__bar"><span style="width:${pct}%"></span></div>
      <div class="brow__sub"><span>${b.orders.toLocaleString('th-TH')} ออเดอร์</span>${trendBadge(b.change)}<span class="brow__go">${icon('chevron-right')}</span></div>
    </button>`;
  }).join('');

  $('#adminTopMembers').innerHTML = ADMIN.members.map((m, i) =>
    `<li><span class="rank__no">${i + 1}</span><span class="rank__name">${m.name}<small class="rank__unit">${m.unit}</small></span><span class="rank__val">${baht(m.spend)}</span></li>`).join('');

  renderAdminHighlights();

  if (typeof ApexCharts === 'undefined') { renderAdminTrendFallback(); return; }
  renderAdminTrend();
  renderAdminShare();
  renderAdminProducts();
}
/* ---- ออกรายงาน PDF จริง (ดาวน์โหลดได้) ---- */
function buildAdminReportHTML(trendImg, shareImg) {
  const totalSales = adminTotalSales();
  const totalOrders = ADMIN.branches.reduce((s, b) => s + b.orders, 0);
  const sortedBranches = ADMIN.branches.slice().sort((a, b) => b.sales - a.sales);
  const kpi = (label, val, sub) => `<div class="report-kpi"><span class="report-kpi__label">${label}</span><strong>${val}</strong><span class="report-kpi__sub">${sub}</span></div>`;
  const branchRows = sortedBranches.map((b, i) => `<tr><td>${i + 1}. ${b.name}</td><td class="r">${baht(b.sales)}</td><td class="r">${b.orders.toLocaleString('th-TH')}</td><td class="r">${b.change >= 0 ? '+' : ''}${b.change}%</td></tr>`).join('');
  const prodRows = ADMIN.topProducts.map((t, i) => `<tr><td>${i + 1}. ${t.name}</td><td class="r">${t.sold} ชิ้น</td></tr>`).join('');
  const memberRows = ADMIN.members.map((m, i) => `<tr><td>${i + 1}. ${m.name} <small>(${m.unit})</small></td><td class="r">${baht(m.spend)}</td></tr>`).join('');
  const highlights = [
    'สาขาแจ้งวัฒนะยอดขายลดลง 12% แม้ยังเป็นสาขายอดสูงสุด — ควรจัดโปรสินค้าจำเป็นช่วงสิ้นเดือนเพื่อกระตุ้นยอด',
    'สาขาพระราม 5 เติบโต 9% ต่อเนื่อง — รักษาโมเมนตัมและเพิ่มสต็อกสินค้าขายดี',
    `ยอด Pay Later ค้างชำระรวม ${baht(ADMIN.outstanding)} — มอบหมายทุกสาขาเร่งติดตามก่อนสิ้นเดือน`,
    'น้ำดื่มแพ็ก 12 ขวด ครองอันดับ 1 ทุกสาขา — พิจารณาสั่งซื้อรวมเพื่อต่อรองราคาต้นทุน',
  ];
  const stamp = new Date().toLocaleString('th-TH', { dateStyle: 'long', timeStyle: 'short' });
  return `
    <div class="report__head">
      <img class="report__logo" src="images/logo.svg" alt="" />
      <div class="report__titles">
        <h1>รายงานสรุปผลการดำเนินงาน</h1>
        <p>สหกรณ์กลาโหม จำกัด · ภาพรวมทุกสาขา · ประจำเดือนมิถุนายน 2569</p>
      </div>
      <div class="report__meta">ออกรายงานเมื่อ<br>${stamp} น.</div>
    </div>
    <div class="report__kpis">
      ${kpi('ยอดขายรวมทุกสาขา', baht(totalSales), '+8% เทียบเดือนก่อน')}
      ${kpi('ออเดอร์รวมเดือนนี้', totalOrders.toLocaleString('th-TH') + ' ออเดอร์', 'ทุกสาขา')}
      ${kpi('ยอด Pay Later รวม', baht(ADMIN.totalLater), 'รอเก็บเงิน')}
      ${kpi('ยอดค้างชำระ', baht(ADMIN.outstanding), 'ติดตามการชำระ')}
    </div>
    <div class="report__sec"><h2>แนวโน้มยอดขายรวมทุกสาขา (7 วันล่าสุด)</h2>${trendImg ? `<img class="report__chart" src="${trendImg}" alt="" />` : ''}</div>
    <div class="report__cols">
      <div class="report__sec"><h2>สัดส่วนยอดขายรายสาขา</h2>${shareImg ? `<img class="report__chart" src="${shareImg}" alt="" />` : ''}</div>
      <div class="report__sec"><h2>ผลงานรายสาขา</h2>
        <table class="report__table"><thead><tr><th>สาขา</th><th class="r">ยอดขาย</th><th class="r">ออเดอร์</th><th class="r">เทียบ</th></tr></thead><tbody>${branchRows}</tbody></table>
      </div>
    </div>
    <div class="report__cols">
      <div class="report__sec"><h2>สินค้าขายดี 5 อันดับ</h2><table class="report__table"><tbody>${prodRows}</tbody></table></div>
      <div class="report__sec"><h2>สมาชิกใช้งานสูงสุด</h2><table class="report__table"><tbody>${memberRows}</tbody></table></div>
    </div>
    <div class="report__sec"><h2>สรุปประเด็นสำหรับผู้บริหาร</h2><ul class="report__list">${highlights.map(h => `<li>${h}</li>`).join('')}</ul></div>
    <div class="report__foot">หมายเหตุ: ไม่มีบริการจัดส่ง · รับสินค้าเองที่สาขา · เอกสารนี้ออกจากระบบสหกรณ์กลาโหมออนไลน์ (Defense Coop Market)</div>
  `;
}
async function exportAdminPDF() {
  const hasLibs = typeof window.jspdf !== 'undefined' && typeof window.html2canvas !== 'undefined';
  let trendImg = '', shareImg = '';
  try {
    if (adminCharts.trend) trendImg = (await adminCharts.trend.dataURI()).imgURI;
    if (adminCharts.share) shareImg = (await adminCharts.share.dataURI()).imgURI;
  } catch (e) { /* charts optional */ }

  const sheet = document.createElement('div');
  sheet.className = 'report';
  sheet.innerHTML = buildAdminReportHTML(trendImg, shareImg);
  document.body.appendChild(sheet);
  await Promise.all([].map.call(sheet.querySelectorAll('img'), im =>
    new Promise(res => { if (im.complete && im.naturalWidth) res(); else { im.onload = im.onerror = () => res(); } })));

  if (!hasLibs) { // fallback: เปิดหน้าพิมพ์ (Save as PDF)
    let root = $('#printRoot'); if (!root) { root = document.createElement('div'); root.id = 'printRoot'; document.body.appendChild(root); }
    const clone = sheet.cloneNode(true); clone.style.position = 'static'; clone.style.left = '0';
    root.innerHTML = ''; root.appendChild(clone); sheet.remove(); window.print(); return;
  }

  const canvas = await window.html2canvas(sheet, { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false, windowWidth: sheet.scrollWidth });
  sheet.remove();
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const imgW = pageW;
  const imgH = canvas.height * imgW / canvas.width;
  const imgData = canvas.toDataURL('image/jpeg', 0.92);
  let heightLeft = imgH, position = 0;
  pdf.addImage(imgData, 'JPEG', 0, position, imgW, imgH, undefined, 'FAST');
  heightLeft -= pageH;
  while (heightLeft > 0) { position -= pageH; pdf.addPage(); pdf.addImage(imgData, 'JPEG', 0, position, imgW, imgH, undefined, 'FAST'); heightLeft -= pageH; }
  pdf.save('รายงานสรุปผู้บริหาร-สหกรณ์กลาโหม-มิย2569.pdf');
}
function openBranchDetail(id) {
  const b = ADMIN.branches.find(x => x.id === id);
  if (!b) return;
  const later = Math.round(b.sales * 0.28);
  openModal(`
    <h3 class="modal__title">${icon('building')} ${b.name}</h3>
    <p class="modal__desc">${b.area} · ผู้จัดการ ${b.manager}</p>
    <div class="modal__rows">
      <div class="modal__row"><span>สถานะสาขา</span>${branchStatusBadge(b.status)}</div>
      <div class="modal__row"><span>ยอดขายเดือนนี้</span><strong>${baht(b.sales)}</strong></div>
      <div class="modal__row"><span>เป้าเดือนนี้</span><span>${baht(b.target)}</span></div>
      <div class="modal__row"><span>ความคืบหน้าเทียบเป้า</span><strong class="bcard__goal-pct--${branchTone(b)}">${branchPct(b)}% ${b.sales >= b.target ? '(ถึงเป้า)' : '(ขาด ' + baht(b.target - b.sales) + ')'}</strong></div>
      <div class="modal__row"><span>จำนวนออเดอร์</span><span>${b.orders.toLocaleString('th-TH')} ออเดอร์</span></div>
      <div class="modal__row"><span>ยอด Pay Later</span><span>${baht(later)}</span></div>
      <div class="modal__row"><span>เทียบสัปดาห์ก่อน</span><span>${trendBadge(b.change)}</span></div>
      <div class="modal__row"><span>สินค้าใกล้หมด</span><span>${b.lowStock} รายการ</span></div>
      <div class="modal__row modal__row--hl"><span>สินค้าขายดีสุด</span><strong>น้ำดื่มแพ็ก 12 ขวด</strong></div>
    </div>
    <div class="modal__actions">
      <button class="btn btn--ghost" data-modal-close>ปิด</button>
      <button class="btn btn--primary" id="branchNotifyBtn">${icon('message')}แจ้งผู้จัดการสาขา</button>
    </div>`);
  $('#branchNotifyBtn').onclick = () => { closeModal(); openBranchNotify(b.id); };
}
function branchStatusBadge(s) {
  return s === 'limited'
    ? '<span class="badge badge--wait">เปิดบางส่วน</span>'
    : '<span class="badge badge--ready">เปิดทำการ</span>';
}

/* ===================================================================
   BRANCHES — จัดการสาขา (ผู้บริหาร)
=================================================================== */
let branchSort = 'sales';
let branchFilter = 'all';
function branchPct(b) { return Math.round(b.sales / b.target * 100); }
function branchTone(b) { const p = branchPct(b); return p >= 100 ? 'ok' : p >= 80 ? 'warn' : 'low'; }
function branchNeedsAttention(b) { return b.change < 0 || b.sales < b.target; }
const BRANCH_FILTERS = [
  { key: 'all', label: 'ทุกสาขา' },
  { key: 'open', label: 'เปิดทำการ' },
  { key: 'limited', label: 'เปิดบางส่วน' },
  { key: 'attention', label: 'ต้องดูแล' },
];
function branchMatchFilter(b) {
  if (branchFilter === 'open') return b.status === 'open';
  if (branchFilter === 'limited') return b.status === 'limited';
  if (branchFilter === 'attention') return branchNeedsAttention(b);
  return true;
}
function renderBranches() {
  const all = ADMIN.branches;
  const total = all.reduce((s, b) => s + b.sales, 0);
  const onTarget = all.filter(b => b.sales >= b.target).length;
  const attention = all.filter(branchNeedsAttention).length;
  $('#branchKpis').innerHTML =
    stat('building', 'navy', 'จำนวนสาขา', all.length + ' สาขา', 'ในสังกัด') +
    stat('check-circle', 'green', 'ถึงเป้าเดือนนี้', onTarget + '/' + all.length + ' สาขา', `อีก ${all.length - onTarget} สาขายังไม่ถึงเป้า`) +
    stat('wallet', 'gold', 'ยอดขายรวม', baht(total), 'เดือนนี้') +
    stat('alert', attention ? 'warn' : 'green', 'ต้องดูแลเป็นพิเศษ', attention + ' สาขา', attention ? 'ยอดตก/ต่ำกว่าเป้า' : 'ทุกสาขาปกติ');

  $('#branchFilters').innerHTML = BRANCH_FILTERS.map(f => {
    const n = all.filter(b => { const save = branchFilter; branchFilter = f.key; const m = branchMatchFilter(b); branchFilter = save; return m; }).length;
    return `<button class="chip ${f.key === branchFilter ? 'is-active' : ''}" data-branchfilter="${f.key}" aria-pressed="${f.key === branchFilter}">${f.label} <span class="chip__n">${n}</span></button>`;
  }).join('');

  const q = ($('#branchSearch') ? $('#branchSearch').value : '').trim().toLowerCase();
  let list = all.filter(b => branchMatchFilter(b) && (!q || b.name.toLowerCase().includes(q) || b.manager.toLowerCase().includes(q)));
  list.sort((a, b) => branchSort === 'change' ? b.change - a.change : b.sales - a.sales);
  $('#branchEmpty').hidden = list.length > 0;
  $('#branchGrid').innerHTML = list.map(branchCard).join('');
}
function branchCard(b) {
  const pct = branchPct(b);
  const tone = branchTone(b);
  const attention = branchNeedsAttention(b);
  return `<article class="bcard ${attention ? 'bcard--attention' : ''}">
    ${attention ? `<span class="bcard__flag">${icon('alert')}ต้องดูแล</span>` : ''}
    <div class="bcard__head">
      <span class="bcard__ic">${icon('building')}</span>
      <div class="bcard__title"><strong>${b.name}</strong><span>${b.area}</span></div>
      ${branchStatusBadge(b.status)}
    </div>
    <div class="bcard__mgr">${icon('user')} ผู้จัดการ: ${b.manager}</div>
    <div class="bcard__metrics">
      <div class="bcard__metric"><label>ยอดขายเดือนนี้</label><div class="bcard__sales"><strong>${baht(b.sales)}</strong>${trendBadge(b.change)}</div></div>
      <div class="bcard__metric bcard__metric--right"><label>ออเดอร์</label><strong>${b.orders.toLocaleString('th-TH')}</strong></div>
    </div>
    <div class="bcard__goal">
      <div class="bcard__goal-top"><span>ความคืบหน้าเทียบเป้า</span><strong class="bcard__goal-pct bcard__goal-pct--${tone}">${pct}%</strong></div>
      <div class="bcard__bar bcard__bar--${tone}"><span style="width:${Math.min(100, pct)}%"></span></div>
      <div class="bcard__goal-sub">เป้า ${baht(b.target)} · ${b.sales >= b.target ? 'ถึงเป้าแล้ว' : 'ขาดอีก ' + baht(b.target - b.sales)}</div>
    </div>
    <div class="bcard__foot">
      <span class="bcard__low">${b.lowStock > 0 ? icon('alert') + 'สินค้าใกล้หมด ' + b.lowStock + ' รายการ' : icon('check-circle') + 'สต็อกปกติ'}</span>
    </div>
    <div class="bcard__actions">
      <button class="btn btn--outline btn--sm" data-branch="${b.id}">${icon('chart')}รายละเอียด</button>
      <button class="btn btn--outline btn--sm" data-branchtarget="${b.id}">${icon('trending-up')}ตั้งเป้า</button>
      <button class="btn btn--primary btn--sm" data-branchnotify="${b.id}">${icon('message')}แจ้งผู้จัดการ</button>
    </div>
  </article>`;
}
function openBranchTarget(id) {
  const b = ADMIN.branches.find(x => x.id === id);
  if (!b) return;
  const presets = [Math.round(b.sales / 1000) * 1000, b.target, Math.round(b.sales * 1.1 / 1000) * 1000];
  openModal(`
    <h3 class="modal__title">${icon('trending-up')} ตั้งเป้ายอดขาย</h3>
    <p class="modal__desc">${b.name} · กำหนดเป้ายอดขายประจำเดือน</p>
    <div class="modal__rows">
      <div class="modal__row"><span>ยอดขายปัจจุบัน</span><strong>${baht(b.sales)}</strong></div>
      <div class="modal__row"><span>เป้าเดิม</span><span>${baht(b.target)}</span></div>
    </div>
    <label class="formfield">
      <span class="formfield__label">เป้ายอดขายใหม่ (บาท)</span>
      <input type="number" id="branchTargetInput" class="formfield__input" value="${b.target}" min="1000" step="1000" inputmode="numeric" />
    </label>
    <div class="chips" style="margin:10px 0 4px">
      ${Array.from(new Set(presets)).map(v => `<button class="chip" data-targetpreset="${v}">${baht(v)}</button>`).join('')}
    </div>
    <div class="modal__actions" style="margin-top:16px">
      <button class="btn btn--ghost" data-modal-close>ยกเลิก</button>
      <button class="btn btn--primary" id="saveBranchTargetBtn">${icon('check')}บันทึกเป้า</button>
    </div>`);
  $$('#modalBox [data-targetpreset]').forEach(btn => btn.onclick = () => { $('#branchTargetInput').value = btn.dataset.targetpreset; });
  $('#saveBranchTargetBtn').onclick = () => {
    const v = Math.round(Number($('#branchTargetInput').value));
    if (!v || v < 1000) { toast('กรุณากำหนดเป้าอย่างน้อย 1,000 บาท', 'warning'); return; }
    b.target = v; closeModal(); renderBranches();
    toast(`ตั้งเป้ายอดขาย ${b.name} เป็น ${baht(v)} แล้ว`, 'success');
  };
}
function openBranchNotify(id) {
  const b = ADMIN.branches.find(x => x.id === id);
  if (!b) return;
  const pct = branchPct(b);
  const suggested = b.sales < b.target
    ? `เรียน ${b.manager}\nยอดขายเดือนนี้อยู่ที่ ${pct}% ของเป้า ขอให้เร่งจัดโปรสินค้าจำเป็นและสื่อสารผ่าน LINE OA เพื่อกระตุ้นยอดก่อนสิ้นเดือนครับ`
    : `เรียน ${b.manager}\nยอดขายเดือนนี้ทำได้ ${pct}% ของเป้า ขอชื่นชมผลงานและขอให้รักษามาตรฐานการบริการต่อไปครับ`;
  const quicks = ['เร่งกระตุ้นยอดก่อนสิ้นเดือน', 'ติดตามยอด Pay Later ค้างชำระ', 'เติมสต็อกสินค้าขายดี', 'ส่งรายงานผลประจำสัปดาห์'];
  openModal(`
    <h3 class="modal__title">${icon('message')} แจ้งผู้จัดการสาขา</h3>
    <p class="modal__desc">ถึง <strong>${b.manager}</strong> · ${b.name}</p>
    <div class="chips" style="margin-bottom:10px">
      ${quicks.map(q => `<button class="chip" data-quickdirective="${q}">${q}</button>`).join('')}
    </div>
    <label class="formfield">
      <span class="formfield__label">ข้อความสั่งการ</span>
      <textarea id="branchNotifyText" class="formfield__input" rows="4" style="resize:vertical">${suggested}</textarea>
    </label>
    <div class="callout callout--info callout--sm" style="margin:12px 0 14px">${icon('info')}<span>ข้อความจะถูกส่งถึงผู้จัดการสาขาผ่านระบบแจ้งเตือนภายใน</span></div>
    <div class="modal__actions">
      <button class="btn btn--ghost" data-modal-close>ยกเลิก</button>
      <button class="btn btn--primary" id="sendBranchNotifyBtn">${icon('send')}ส่งข้อความ</button>
    </div>`);
  $$('#modalBox [data-quickdirective]').forEach(btn => btn.onclick = () => {
    const ta = $('#branchNotifyText'); ta.value = `เรียน ${b.manager}\n${btn.dataset.quickdirective}ครับ`;
  });
  $('#sendBranchNotifyBtn').onclick = (e) => {
    const btn = e.currentTarget; btn.disabled = true; btn.classList.add('is-loading');
    btn.innerHTML = icon('refresh') + 'กำลังส่ง...';
    setTimeout(() => { closeModal(); toast(`ส่งข้อความถึงผู้จัดการ ${b.name} เรียบร้อยแล้ว`, 'success'); }, 950);
  };
}

/* ===================================================================
   Helpers
=================================================================== */
function formatDate(d) {
  if (!d) return '-';
  const mo = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
  const [y, m, day] = d.split('-').map(Number);
  return `${day} ${mo[m-1]} ${y + 543}`;
}
function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText)
    navigator.clipboard.writeText(text).then(() => toast('คัดลอกแล้ว: ' + text, 'success')).catch(() => toast('รหัส: ' + text, 'info'));
  else toast('รหัส: ' + text, 'info');
}

/* ===================================================================
   Events
=================================================================== */
function bindEvents() {
  document.addEventListener('click', (e) => {
    const nav = e.target.closest('[data-nav]');
    if (nav) { e.preventDefault(); navigate(nav.dataset.nav); return; }
    const rich = e.target.closest('[data-richmenu]');
    if (rich) {
      const k = rich.dataset.richmenu;
      const map = { shop: 'shop', paylater: 'paylater', points: 'points', orders: 'orders' };
      if (map[k]) { toast('เปิดเมนูจาก LINE OA', 'line'); navigate(map[k]); }
      else if (k === 'branch') { toast('เลือกสาขารับสินค้าได้ในหน้าตะกร้า', 'line'); navigate('cart'); }
      else toast('กำลังเชื่อมต่อแชทกับร้านสหกรณ์...', 'line');
      return;
    }
    const add = e.target.closest('[data-add]');     if (add) { addToCart(add.dataset.add); return; }
    const q = e.target.closest('[data-qty]');       if (q) { changeQty(q.dataset.qty, Number(q.dataset.d)); return; }
    const rm = e.target.closest('[data-remove]');   if (rm) { removeFromCart(rm.dataset.remove); return; }
    const chip = e.target.closest('[data-cat]');    if (chip) { activeCategory = chip.dataset.cat; renderProducts(); return; }
    const pk = e.target.closest('[data-pickup]');   if (pk) { selectedPickup = pk.dataset.pickup; renderPickupSlots(); return; }
    const gocat = e.target.closest('[data-gocat]'); if (gocat) { activeCategory = gocat.dataset.gocat; navigate('shop'); return; }
    const cp = e.target.closest('[data-copy]');     if (cp) { copyText(cp.dataset.copy); return; }
    const qr = e.target.closest('[data-qr]');       if (qr) { showQR(qr.dataset.qr); return; }
    const tgl = e.target.closest('[data-toggle-order]'); if (tgl) {
      const card = tgl.closest('.order'); const det = card.querySelector('.order__details');
      const willOpen = det.hidden; det.hidden = !willOpen;
      tgl.setAttribute('aria-expanded', String(willOpen));
      tgl.querySelector('.order__toggle-label').textContent = willOpen ? 'ซ่อนรายละเอียด' : 'ดูรายละเอียด';
      return;
    }
    const bill = e.target.closest('[data-bill]');   if (bill) { showInvoice(bill.dataset.bill); return; }
    if (e.target.closest('[data-print-invoice]')) { printInvoice(); return; }
    const mp = e.target.closest('[data-map]');      if (mp) { const b = state.branches.find(x => x.id === mp.dataset.map); toast('เปิดแผนที่: ' + b.name + ' (' + b.area + ')'); return; }
    const ln = e.target.closest('[data-line]');     if (ln) { toast('กำลังเปิดแชท LINE กับร้านสหกรณ์...', 'line'); return; }
    const stk = e.target.closest('[data-stock]'); if (stk) { adjustStock(stk.dataset.stock, Number(stk.dataset.d)); return; }
    const rstk = e.target.closest('[data-restock]'); if (rstk) { restock(rstk.dataset.restock); return; }
    const sset = e.target.closest('[data-setstock]'); if (sset) { openSetStock(sset.dataset.setstock); return; }
    const ic = e.target.closest('[data-invcat]'); if (ic) { invCategory = ic.dataset.invcat; renderInventory(); return; }
    const btg = e.target.closest('[data-branchtarget]'); if (btg) { openBranchTarget(btg.dataset.branchtarget); return; }
    const bn = e.target.closest('[data-branchnotify]'); if (bn) { openBranchNotify(bn.dataset.branchnotify); return; }
    const bf = e.target.closest('[data-branchfilter]'); if (bf) { branchFilter = bf.dataset.branchfilter; renderBranches(); return; }
    const bs = e.target.closest('[data-branchsort]'); if (bs) {
      branchSort = bs.dataset.branchsort;
      $$('#branchSort .seg__btn').forEach(x => { const on = x.dataset.branchsort === branchSort; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', String(on)); });
      renderBranches(); return;
    }
    const br = e.target.closest('[data-branch]'); if (br) { openBranchDetail(br.dataset.branch); return; }
    const pd = e.target.closest('[data-period]'); if (pd) {
      adminPeriod = pd.dataset.period;
      $$('#adminPeriod .seg__btn').forEach(b => { const on = b.dataset.period === adminPeriod; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
      if (typeof ApexCharts === 'undefined') renderAdminTrendFallback(); else renderAdminTrend();
      return;
    }
    const vv = e.target.closest('[data-invview]'); if (vv) {
      invView = vv.dataset.invview;
      $$('.viewtoggle__btn').forEach(b => { const on = b.dataset.invview === invView; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
      renderInventory(); return;
    }
    const adv = e.target.closest('[data-advance]'); if (adv) { advanceOrder(adv.dataset.advance); return; }
    const cancel = e.target.closest('[data-cancel]'); if (cancel) { cancelOrder(cancel.dataset.cancel); return; }
    const notify = e.target.closest('[data-notify]'); if (notify) { notifyLine(notify.dataset.notify); return; }
    const ai = e.target.closest('[data-ai]');       if (ai) { aiRespond(ai.dataset.ai); return; }
    const cbq = e.target.closest('[data-cbq]');      if (cbq) { cbHandle(cbq.dataset.cbq); return; }
    const cbgo = e.target.closest('[data-cbgo]');    if (cbgo) { navigate(cbgo.dataset.cbgo); cbAutoMin(); return; }
    const rwd = e.target.closest('[data-reward]');   if (rwd) { redeemReward(rwd.dataset.reward); return; }
    if (e.target.closest('[data-paydue]')) { payDue(); return; }
    const lr = e.target.closest('[data-login-role]'); if (lr) { quickLogin(lr.dataset.loginRole); return; }
    if (e.target.closest('[data-modal-close]')) { closeModal(); return; }
  });
  $('#mobileMenuBtn').addEventListener('click', openDrawer);
  $('#drawerClose').addEventListener('click', closeDrawer);
  $('#shopSearch').addEventListener('input', renderProducts);
  $('#payLaterOnly').addEventListener('change', renderProducts);
  $('#aiBasketBtn').addEventListener('click', aiBuildBasket);
  $('#reorderBtn').addEventListener('click', reorderLast);
  $('#checkoutBtn').addEventListener('click', handleCheckout);
  $('#usePoints').addEventListener('change', updateCartSummary);
  $('#redeemPointsBtn').addEventListener('click', redeemPoints);
  $('#seeRewardsBtn').addEventListener('click', () => $('#rewardsGrid').scrollIntoView({ behavior: 'smooth', block: 'start' }));
  $('#adminReportBtn').addEventListener('click', () => toast('ส่งรายงานสรุปประจำเดือนให้ผู้จัดการทุกสาขาแล้ว', 'success'));
  const adminExportBtn = $('#adminExportBtn');
  if (adminExportBtn) adminExportBtn.addEventListener('click', async (e) => {
    const b = e.currentTarget; if (b.disabled) return;
    const html = b.innerHTML; b.disabled = true; b.classList.add('is-loading');
    b.innerHTML = icon('refresh') + 'กำลังสร้าง PDF...';
    try { await exportAdminPDF(); toast('ดาวน์โหลดรายงานสรุปผู้บริหาร (PDF) เรียบร้อยแล้ว', 'success'); }
    catch (err) { console.error('exportAdminPDF error', err); toast('สร้างรายงานไม่สำเร็จ กรุณาลองใหม่อีกครั้ง', 'error'); }
    finally { b.disabled = false; b.classList.remove('is-loading'); b.innerHTML = html; }
  });
  const adminAnnounceBtn2 = $('#adminAnnounceBtn2');
  if (adminAnnounceBtn2) adminAnnounceBtn2.addEventListener('click', () => toast('แจ้งผู้จัดการทุกสาขาให้เร่งกระตุ้นยอดช่วงสิ้นเดือนแล้ว', 'success'));
  $('#branchAnnounceBtn').addEventListener('click', () => toast('ส่งประกาศถึงผู้จัดการทุกสาขาเรียบร้อยแล้ว', 'success'));
  $('#branchSearch').addEventListener('input', renderBranches);
  $('#invBulkBtn').addEventListener('click', bulkRestock);
  $('#invSearch').addEventListener('input', renderInventory);
  $('#invLowOnly').addEventListener('change', renderInventory);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeModal(); closeDrawer(); } });
}

/* ===================================================================
   น้องพอเพียง — Mascot (SVG วาดด้วยเวกเตอร์)
=================================================================== */
const MC = { sk:'#f1c6a0', skd:'#e3aa80', hair:'#33384a', navy:'#15233f', navy2:'#26406b', green:'#2f7a52', gold:'#caa14e', dark:'#2b2f3a', pink:'#ef9f96', mouth:'#b06b45' };

function mascotFace(shoulders) {
  const c = MC;
  return `
    ${shoulders ? `
      <path d="M16 100 V90 a34 30 0 0 1 68 0 V100 Z" fill="${c.navy}"/>
      <path d="M38 78 L50 92 L62 78 L66 88 L50 104 L34 88 Z" fill="${c.green}"/>
      <circle cx="50" cy="95" r="2.6" fill="${c.gold}"/>` : ''}
    <path d="M43 60 h14 v10 q-7 6 -14 0 Z" fill="${c.skd}"/>
    <ellipse cx="50" cy="42" rx="27" ry="28" fill="${c.hair}"/>
    <circle cx="25" cy="48" r="5.5" fill="${c.sk}"/>
    <circle cx="75" cy="48" r="5.5" fill="${c.sk}"/>
    <ellipse cx="50" cy="46" rx="24" ry="25" fill="${c.sk}"/>
    <path d="M26 42 C28 28 40 22 50 22 C60 22 72 28 74 42 C69 35 62 33 57 35 C54 30 46 30 43 35 C38 33 31 35 26 42 Z" fill="${c.hair}"/>
    <path d="M25 44 A26 25 0 0 1 75 44" fill="none" stroke="${c.navy2}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="24" cy="49" r="6" fill="${c.navy2}"/><circle cx="24" cy="49" r="2.4" fill="${c.gold}"/>
    <circle cx="76" cy="49" r="6" fill="${c.navy2}"/><circle cx="76" cy="49" r="2.4" fill="${c.gold}"/>
    <path d="M24 55 Q22 66 38 66" fill="none" stroke="${c.navy2}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="39" cy="66" r="2.4" fill="${c.gold}"/>
    <path d="M35 40 q5 -3 10 0" stroke="${c.hair}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M55 40 q5 -3 10 0" stroke="${c.hair}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="41" cy="48" rx="3.3" ry="4.2" fill="${c.dark}"/>
    <ellipse cx="59" cy="48" rx="3.3" ry="4.2" fill="${c.dark}"/>
    <circle cx="42.2" cy="46.4" r="1.1" fill="#fff"/>
    <circle cx="60.2" cy="46.4" r="1.1" fill="#fff"/>
    <circle cx="33" cy="55" r="4" fill="${c.pink}" opacity=".5"/>
    <circle cx="67" cy="55" r="4" fill="${c.pink}" opacity=".5"/>
    <path d="M43 55 Q50 62 57 55" fill="none" stroke="${c.mouth}" stroke-width="2.6" stroke-linecap="round"/>`;
}
function mascotAvatar(extra = '') {
  return `<svg class="mascot-svg ${extra}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="น้องพอเพียง">${mascotFace(true)}</svg>`;
}
function mascotBust() {
  const c = MC;
  return `<svg class="mascot-svg" viewBox="22 38 156 174" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="น้องพอเพียง">
    <path d="M30 200 V146 Q30 112 70 104 L130 104 Q170 112 170 146 V200 Z" fill="${c.navy}"/>
    <path d="M80 104 L100 122 L120 104 L126 120 L100 142 L74 120 Z" fill="${c.green}"/>
    <path d="M100 122 V142" stroke="#256b46" stroke-width="1.6"/>
    <circle cx="100" cy="152" r="3.6" fill="${c.gold}"/>
    <g transform="translate(50,30)">${mascotFace(false)}</g>
    <g transform="rotate(-6 100 182)">
      <rect x="64" y="160" width="72" height="48" rx="7" fill="#101c34"/>
      <rect x="69" y="165" width="62" height="36" rx="3.5" fill="#e7eef8"/>
      <path d="M100 197 V181" stroke="${c.green}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M100 187 q-11 -1 -13 -11 q11 0 13 11Z" fill="${c.green}"/>
      <path d="M100 183 q11 -1 13 -11 q-11 0 -13 11Z" fill="#3f9866"/>
      <circle cx="86" cy="196" r="4.6" fill="${c.gold}"/>
    </g>
    <ellipse cx="70" cy="200" rx="8" ry="5.5" fill="${c.sk}"/>
    <ellipse cx="130" cy="200" rx="8" ry="5.5" fill="${c.sk}"/>
  </svg>`;
}

/* ===================================================================
   น้องพอเพียง — Chatbot
=================================================================== */
const CB_QUICK_MEMBER = [
  { q: 'สั่งสินค้ายังไง',        icon: 'store' },
  { q: 'จัดตะกร้าในงบ 1,000',    icon: 'sparkles' },
  { q: 'วงเงินเหลือเท่าไหร่',     icon: 'wallet' },
  { q: 'ดูแต้มและปันผล',         icon: 'gift' },
  { q: 'ออเดอร์ถึงไหนแล้ว',      icon: 'clipboard' },
  { q: 'มีบริการจัดส่งไหม',      icon: 'truck-off' },
  { q: 'ติดต่อร้าน',             icon: 'message' },
];
const CB_QUICK_MERCHANT = [
  { q: 'ออเดอร์ใหม่วันนี้',      icon: 'clipboard' },
  { q: 'สินค้าใกล้หมด',          icon: 'alert' },
  { q: 'ยอดขายวันนี้',           icon: 'wallet' },
  { q: 'ยอด Pay Later วันนี้',   icon: 'card' },
  { q: 'สินค้าขายดี',            icon: 'chart' },
  { q: 'แจ้งเตือนลูกค้า',        icon: 'message' },
];
const CB_QUICK_EXECUTIVE = [
  { q: 'ยอดขายรวมทุกสาขา',       icon: 'wallet' },
  { q: 'สาขาขายดีที่สุด',        icon: 'store' },
  { q: 'สาขาที่ยอดตก',           icon: 'trending-down' },
  { q: 'ยอดค้างชำระ',            icon: 'alert' },
  { q: 'สินค้าขายดี',            icon: 'chart' },
  { q: 'สมาชิกใช้งานสูงสุด',     icon: 'user' },
];
function cbQuickList() {
  const role = currentUser ? currentUser.role : 'member';
  if (role === 'merchant') return CB_QUICK_MERCHANT;
  if (role === 'executive') return CB_QUICK_EXECUTIVE;
  return CB_QUICK_MEMBER;
}
let cbGreeted = false;

function renderCbQuick() {
  $('#cbQuick').innerHTML = cbQuickList().map(c => `<button class="cb-chip" data-cbq="${c.q}">${icon(c.icon)}${c.q}</button>`).join('');
}
function cbScroll() { const b = $('#cbBody'); b.scrollTop = b.scrollHeight; }
function cbAddBot(html) {
  $('#cbBody').insertAdjacentHTML('beforeend', `<div class="cb-row"><span class="cb-row__ava">${mascotAvatar()}</span><div class="cb-bubble">${html}</div></div>`);
  cbScroll();
}
function cbAddUser(text) {
  $('#cbBody').insertAdjacentHTML('beforeend', `<div class="cb-row cb-row--user"><div class="cb-bubble">${text}</div></div>`);
  cbScroll();
}
function cbTyping() {
  const el = document.createElement('div');
  el.className = 'cb-row';
  el.innerHTML = `<span class="cb-row__ava">${mascotAvatar()}</span><div class="cb-bubble cb-typing"><span></span><span></span><span></span></div>`;
  $('#cbBody').appendChild(el); cbScroll();
  return el;
}
function cbAutoMin() { if (window.innerWidth < 880) cbClose(); }

// ผู้ใช้พิมพ์/กดหัวข้อ → ตอบในแชท (ไม่เด้งหน้า)
function cbHandle(text) {
  const t = (text || '').trim();
  if (!t) return;
  cbAddUser(t);
  $('#cbInput').value = '';
  const ty = cbTyping();
  setTimeout(() => { ty.remove(); cbAddBot(cbReply(t)); }, 550);
}

function cbOpen() {
  $('#cbWindow').classList.add('is-open');
  $('#cbWindow').setAttribute('aria-hidden', 'false');
  $('#cbFab').classList.add('is-open');
  $('#cbHint').classList.add('is-hidden');
  if (!cbGreeted) {
    cbGreeted = true;
    const role = currentUser ? currentUser.role : 'member';
    const greet = role === 'merchant'
      ? 'สวัสดีค่ะ น้องพอเพียงพร้อมช่วยงานร้านสหกรณ์ค่ะ พิมพ์ถามได้เลยนะคะ เช่น “ออเดอร์ใหม่วันนี้” “สินค้าใกล้หมด” หรือเลือกหัวข้อด้านล่างก็ได้ค่ะ'
      : role === 'executive'
      ? 'สวัสดีค่ะ น้องพอเพียงพร้อมสรุปภาพรวมสหกรณ์ให้ผู้บริหารค่ะ พิมพ์ถามได้เลยนะคะ เช่น “ยอดขายรวมทุกสาขา” “สาขาขายดีที่สุด” หรือเลือกหัวข้อด้านล่างก็ได้ค่ะ'
      : 'สวัสดีค่ะ น้องพอเพียงยินดีช่วยดูแลสมาชิกสหกรณ์ค่ะ พิมพ์ถามได้เลยนะคะ เช่น “วงเงินเหลือเท่าไหร่” “ข้าวสารราคาเท่าไหร่” หรือเลือกหัวข้อที่แนะนำด้านล่างก็ได้ค่ะ';
    const t = cbTyping();
    setTimeout(() => { t.remove(); cbAddBot(greet); }, 500);
  }
}
function cbClose() {
  $('#cbWindow').classList.remove('is-open');
  $('#cbWindow').setAttribute('aria-hidden', 'true');
  $('#cbFab').classList.remove('is-open', 'cb-fab--tuck');
}

// ซ่อนปุ่มลอยเมื่อเลื่อนลง แสดงเมื่อเลื่อนขึ้น/อยู่ด้านบน
let cbLastY = 0, cbTick = false;
function cbOnScroll() {
  const y = window.scrollY || document.documentElement.scrollTop || 0;
  if (!$('#cbWindow').classList.contains('is-open')) {
    const fab = $('#cbFab');
    if (y > cbLastY + 8 && y > 240) { fab.classList.add('cb-fab--tuck'); $('#cbHint').classList.add('is-hidden'); }
    else if (y < cbLastY - 8 || y < 120) { fab.classList.remove('cb-fab--tuck'); }
  }
  cbLastY = y; cbTick = false;
}
function cbToggle() { $('#cbWindow').classList.contains('is-open') ? cbClose() : cbOpen(); }

function cbBuildBasket() {
  const ess = ['p1', 'p2', 'p3', 'p4', 'p5', 'p8', 'p9'];
  state.cart = {}; let sum = 0;
  ess.forEach(id => { const p = state.products.find(x => x.id === id); if (p && p.stock > 0 && sum + p.price <= 1000) { state.cart[id] = 1; sum += p.price; } });
  saveState(); updateCartBadge();
  return { sum, points: Math.floor(sum / 100), remaining: state.member.creditTotal - state.member.creditUsed - sum };
}

// ปุ่มลิงก์ในคำตอบ (ผู้ใช้กดเองถ้าต้องการไปหน้านั้น)
function cbGoBtn(section, label) {
  return `<br><button class="cb-act" data-cbgo="${section}">${label}${icon('chevron-right')}</button>`;
}
function cbHas(q, arr) { return arr.some(k => q.includes(k)); }
function cbFindProduct(q) {
  const map = [
    ['ข้าว', 'p1'], ['น้ำดื่ม', 'p2'], ['ไข่', 'p3'], ['น้ำปลา', 'p4'],
    ['ทิชชู', 'p5'], ['กระดาษ', 'p5'], ['ผงซักฟอก', 'p6'], ['ซักผ้า', 'p6'],
    ['บะหมี่', 'p7'], ['มาม่า', 'p7'], ['น้ำมัน', 'p8'], ['ปลากระป๋อง', 'p10'],
    ['ปลากระ', 'p10'], ['นม', 'p9'], ['สบู่', 'p11'], ['กาแฟ', 'p12'],
  ];
  for (const [k, id] of map) if (q.includes(k)) return state.products.find(p => p.id === id);
  return null;
}

// สมองของน้องพอเพียง — จับใจความคำถามภาษาไทยแล้วตอบจากข้อมูลจริง
function cbReplyMerchant(q) {
  const o = state.orders;
  const wait = o.filter(x => x.status === 'wait');
  const ready = o.filter(x => x.status === 'ready');
  const low = state.products.filter(p => p.stock <= 10);
  const todaySales = o.filter(x => x.status !== 'cancel').reduce((s, x) => s + x.total, 0);
  const todayLater = o.filter(x => x.pay === 'later' && x.status !== 'cancel').reduce((s, x) => s + x.total, 0);
  const goDash = cbGoBtn('merchant', 'ไปแดชบอร์ดร้านค้า');

  if (!q) return 'พิมพ์ถามได้เลยค่ะ เช่น “ออเดอร์ใหม่วันนี้” หรือ “สินค้าใกล้หมด”';
  if (cbHas(q, ['สวัสดี', 'หวัดดี', 'hello', 'hi'])) return 'สวัสดีค่ะ น้องพอเพียงพร้อมช่วยงานร้านสหกรณ์ค่ะ สอบถามเรื่องออเดอร์ สต็อก หรือยอดขายได้เลยนะคะ';
  if (cbHas(q, ['ขอบคุณ', 'ขอบใจ', 'thank'])) return 'ยินดีค่ะ มีอะไรให้ช่วยอีกพิมพ์ถามได้เลยนะคะ';

  if (cbHas(q, ['ออเดอร์ใหม่', 'รอยืนยัน', 'ออเดอร์', 'คำสั่งซื้อ', 'order'])) {
    if (!wait.length) return 'ตอนนี้ไม่มีออเดอร์ใหม่ที่รอยืนยันค่ะ' + goDash;
    const list = wait.map(x => `• ${x.id} (${x.customer}) ${baht(x.total)}`).join('<br>');
    return `มีออเดอร์ใหม่รอยืนยัน <strong>${wait.length}</strong> รายการค่ะ<br>${list}<br><br>กดรับออเดอร์และเปลี่ยนสถานะได้ในแดชบอร์ดนะคะ` + cbGoBtn('merchant', 'จัดการออเดอร์');
  }
  if (cbHas(q, ['ใกล้หมด', 'สต็อก', 'สต๊อก', 'เหลือน้อย', 'เติมของ', 'คงเหลือ', 'เติมสต'])) {
    if (!low.length) return 'ตอนนี้สต็อกสินค้าทุกรายการอยู่ในเกณฑ์ปกติค่ะ' + cbGoBtn('merchant', 'ดูสต็อกสินค้า');
    const list = low.map(p => `• ${p.name} เหลือ ${p.stock}`).join('<br>');
    return `สินค้าใกล้หมด <strong>${low.length}</strong> รายการค่ะ<br>${list}<br><br>แนะนำเติมสต็อกในตาราง “จัดการสต็อกสินค้า” นะคะ` + cbGoBtn('merchant', 'เติมสต็อก');
  }
  if (cbHas(q, ['ยอดขาย', 'ขายได้', 'รายได้', 'ยอดวันนี้'])) return `ยอดขายวันนี้รวม <strong>${baht(todaySales)}</strong> ค่ะ (ทุกช่องทาง)` + goDash;
  if (cbHas(q, ['pay later', 'เพย์', 'วงเงิน', 'เครดิต', 'ค้างชำระ', 'เก็บเงิน'])) return `ยอด Pay Later ที่รอเก็บเงินภายหลังวันนี้รวม <strong>${baht(todayLater)}</strong> ค่ะ` + goDash;
  if (cbHas(q, ['ขายดี', 'นิยม', 'bestseller'])) return 'วันนี้สินค้าขายดีคือ น้ำดื่ม ข้าวสาร และไข่ไก่ค่ะ แนะนำเพิ่มสต็อกน้ำดื่มอีก 20 แพ็กนะคะ' + cbGoBtn('merchant', 'เติมสต็อก');
  if (cbHas(q, ['โปร', 'โปรโมชัน', 'ลดราคา'])) return 'แนะนำจัดโปรสินค้าจำเป็นช่วงสิ้นเดือน เช่น ข้าวสารคู่กับน้ำมันพืช และแจ้งลูกค้าผ่าน LINE OA ค่ะ';
  if (cbHas(q, ['แจ้งเตือน', 'แจ้งลูกค้า', 'line', 'ไลน์', 'พร้อมรับ', 'มารับ'])) {
    return ready.length
      ? `มีออเดอร์พร้อมรับ <strong>${ready.length}</strong> รายการค่ะ ควรกดปุ่ม “แจ้ง LINE” เพื่อแจ้งลูกค้ามารับที่สาขานะคะ` + cbGoBtn('merchant', 'ไปแจ้งเตือน')
      : 'เมื่อจัดสินค้าเสร็จและเปลี่ยนสถานะเป็น “พร้อมรับสินค้า” กดปุ่ม “แจ้ง LINE” เพื่อแจ้งลูกค้ามารับที่สาขาได้เลยค่ะ' + goDash;
  }
  if (cbHas(q, ['จัดส่ง', 'เดลิเวอ', 'ส่งของ', 'ขนส่ง'])) return 'ทางร้านไม่มีบริการจัดส่งนะคะ ลูกค้ารับสินค้าเองที่สาขา หรือเรียกรถมารับสินค้าค่ะ';
  if (cbHas(q, ['ทำอะไร', 'ช่วยอะไร', 'help', 'เมนู'])) return 'น้องพอเพียงช่วยงานร้านได้ค่ะ เช่น ดูออเดอร์ใหม่ เช็กสินค้าใกล้หมด ดูยอดขาย/ยอด Pay Later วันนี้ และเตือนแจ้งลูกค้ามารับสินค้าค่ะ';
  return 'ขออภัยค่ะ ลองถามเรื่องออเดอร์ใหม่ สินค้าใกล้หมด ยอดขายวันนี้ หรือการแจ้งเตือนลูกค้าได้นะคะ' + goDash;
}

function cbReplyExecutive(q) {
  const total = adminTotalSales();
  const sorted = ADMIN.branches.slice().sort((a, b) => b.sales - a.sales);
  const best = sorted[0];
  const worst = ADMIN.branches.slice().sort((a, b) => a.change - b.change)[0];
  const go = cbGoBtn('admin', 'ไปแดชบอร์ดผู้บริหาร');

  if (!q) return 'พิมพ์ถามได้เลยค่ะ เช่น “ยอดขายรวมทุกสาขา” หรือ “สาขาขายดีที่สุด”';
  if (cbHas(q, ['สวัสดี', 'หวัดดี', 'hello', 'hi'])) return 'สวัสดีค่ะ น้องพอเพียงพร้อมสรุปภาพรวมสหกรณ์ให้ผู้บริหารค่ะ สอบถามยอดขาย สาขา ยอดค้างชำระ หรือสมาชิกได้เลยนะคะ';
  if (cbHas(q, ['ขอบคุณ', 'thank'])) return 'ยินดีค่ะ มีอะไรให้สรุปเพิ่มพิมพ์ถามได้เลยนะคะ';

  if (cbHas(q, ['ยอดขายรวม', 'ทุกสาขา', 'ยอดรวม', 'ภาพรวม', 'รายได้รวม'])) {
    const orders = ADMIN.branches.reduce((s, b) => s + b.orders, 0);
    return `ยอดขายรวมทุกสาขาเดือนนี้อยู่ที่ <strong>${baht(total)}</strong> จาก ${orders.toLocaleString('th-TH')} ออเดอร์ เติบโต 8% เทียบเดือนก่อนค่ะ` + go;
  }
  if (cbHas(q, ['ขายดีที่สุด', 'สาขาขายดี', 'สาขาดีที่สุด', 'สาขาเด่น', 'สาขาไหนดี'])) {
    return `สาขายอดสูงสุดคือ <strong>${best.name}</strong> ยอดขาย ${baht(best.sales)} (${best.orders.toLocaleString('th-TH')} ออเดอร์) ค่ะ` + go;
  }
  if (cbHas(q, ['ยอดตก', 'ลดลง', 'แย่', 'ตกที่สุด', 'น่าห่วง', 'สาขาที่ตก'])) {
    return `สาขาที่ยอดลดลงมากสุดคือ <strong>${worst.name}</strong> (${worst.change}% เทียบสัปดาห์ก่อน) แนะนำจัดโปรและสื่อสารผ่าน LINE OA เพื่อกระตุ้นยอดค่ะ` + go;
  }
  if (cbHas(q, ['ค้างชำระ', 'ค้าง', 'หนี้', 'ยังไม่จ่าย'])) return `ยอดค้างชำระรวมทุกสาขาอยู่ที่ <strong>${baht(ADMIN.outstanding)}</strong> ควรติดตามการชำระเพื่อรักษาสภาพคล่องค่ะ` + go;
  if (cbHas(q, ['pay later', 'เพย์', 'วงเงินรวม'])) return `ยอด Pay Later รวมทุกสาขาอยู่ที่ <strong>${baht(ADMIN.totalLater)}</strong> ค่ะ` + go;
  if (cbHas(q, ['ขายดี', 'สินค้า', 'นิยม'])) {
    const list = ADMIN.topProducts.slice(0, 3).map((t, i) => `${i + 1}. ${t.name} (${t.sold} ชิ้น)`).join('<br>');
    return `สินค้าขายดีรวมทุกสาขาค่ะ<br>${list}` + go;
  }
  if (cbHas(q, ['สมาชิก', 'ลูกค้า', 'ใช้งานสูง', 'ใช้งานมาก'])) {
    const list = ADMIN.members.slice(0, 3).map((m, i) => `${i + 1}. ${m.name} (${baht(m.spend)})`).join('<br>');
    return `สมาชิกที่ใช้งานสูงสุดค่ะ<br>${list}<br><br>มีสมาชิกใช้งานรวม ${ADMIN.activeMembers.toLocaleString('th-TH')} คนเดือนนี้ค่ะ` + go;
  }
  if (cbHas(q, ['แนะนำ', 'insight', 'ข้อเสนอ', 'วิเคราะห์', 'ควรทำ'])) return 'ข้อเสนอแนะ: สาขาแจ้งวัฒนะยอดตก 12% แม้ยังสูงสุด ควรจัดโปรสินค้าจำเป็นช่วงสิ้นเดือน ส่วนสาขาพระราม 5 โต 9% ควรเพิ่มสต็อกสินค้าขายดีเพื่อรักษาโมเมนตัมค่ะ' + go;
  if (cbHas(q, ['ทำอะไร', 'ช่วยอะไร', 'help', 'เมนู'])) return 'น้องพอเพียงสรุปให้ผู้บริหารได้ค่ะ เช่น ยอดขายรวมทุกสาขา สาขาขายดี/ยอดตก ยอดค้างชำระ สินค้าขายดี และสมาชิกใช้งานสูงสุดค่ะ';
  return 'ขออภัยค่ะ ลองถามเรื่องยอดขายรวม สาขาขายดี/ยอดตก ยอดค้างชำระ สินค้าขายดี หรือสมาชิกใช้งานสูงสุดได้นะคะ' + go;
}

function cbReply(raw) {
  const q = raw.toLowerCase().trim();
  if (currentUser && currentUser.role === 'merchant') return cbReplyMerchant(q);
  if (currentUser && currentUser.role === 'executive') return cbReplyExecutive(q);
  const m = state.member;
  const remain = m.creditTotal - m.creditUsed;

  if (!q) return 'พิมพ์คำถามได้เลยค่ะ เช่น “วงเงินเหลือเท่าไหร่” หรือ “ข้าวสารราคาเท่าไหร่”';

  // ทักทาย / ขอบคุณ
  if (cbHas(q, ['สวัสดี', 'หวัดดี', 'hello', 'hi', 'ดีจ้า', 'ดีครับ', 'ดีค่ะ']))
    return 'สวัสดีค่ะ ยินดีช่วยดูแลค่ะ อยากให้น้องพอเพียงช่วยเรื่องสั่งสินค้า วงเงิน แต้ม หรือสถานะออเดอร์ดีคะ?';
  if (cbHas(q, ['ขอบคุณ', 'ขอบใจ', 'thank']))
    return 'ยินดีค่ะ ถ้ามีอะไรให้ช่วยอีก พิมพ์ถามน้องพอเพียงได้ตลอดเลยนะคะ';

  // ไม่มีบริการจัดส่ง (สำคัญ ตอบก่อน)
  if (cbHas(q, ['จัดส่ง', 'เดลิเวอ', 'delivery', 'ส่งถึง', 'ส่งบ้าน', 'ขนส่ง', 'ส่งของ', 'ส่งไหม', 'ส่งฟรี']))
    return 'ทางร้านไม่มีบริการจัดส่งนะคะ สมาชิกสามารถมารับสินค้าเองที่สาขา หรือเรียกรถมารับสินค้าได้ค่ะ เมื่อสินค้าพร้อม น้องพอเพียงจะแจ้งเตือนให้มารับที่สาขาค่ะ' + cbGoBtn('orders', 'ดูสถานะออเดอร์');

  // วงเงิน / Pay Later
  if (cbHas(q, ['วงเงิน', 'pay later', 'เพย์', 'เครดิต', 'ซื้อก่อน', 'จ่ายทีหลัง', 'จ่ายทีหลัง', 'ผ่อน', 'เหลือเท่า'])) {
    const pct = Math.round((m.creditUsed / m.creditTotal) * 100);
    return `ขณะนี้วงเงินคงเหลือของสมาชิกอยู่ที่ <strong>${baht(remain)}</strong> จากวงเงินทั้งหมด ${baht(m.creditTotal)} (ใช้ไปแล้ว ${pct}%) ครบกำหนดชำระวันที่ ${formatDate(m.dueDate)} ค่ะ<br><br>ก่อนยืนยันใช้ Pay Later กรุณาตรวจสอบยอดรวม วงเงินคงเหลือ และวันครบกำหนดทุกครั้งนะคะ Pay Later เป็นวงเงินสมาชิก ไม่ใช่สินค้าฟรีค่ะ` + cbGoBtn('paylater', 'ดูรายละเอียดวงเงิน');
  }

  // วันครบกำหนด / ค้างชำระ
  if (cbHas(q, ['ครบกำหนด', 'วันชำระ', 'จ่ายเมื่อ', 'กี่วัน', 'due', 'ค้างชำระ', 'ต้องจ่าย']))
    return `ยอด Pay Later ของสมาชิกจะครบกำหนดชำระวันที่ <strong>${formatDate(m.dueDate)}</strong> ค่ะ แนะนำให้เตรียมชำระให้ตรงเวลา เพื่อรักษาสิทธิประโยชน์สมาชิกนะคะ` + cbGoBtn('paylater', 'ดูยอดที่ต้องชำระ');

  // จัดตะกร้าในงบ (มี side effect จัดของจริง)
  if (cbHas(q, ['จัดตะกร้า', 'งบ', '1000', '1,000', 'พันบาท', 'ซื้ออะไรดี', 'แนะนำสินค้า', 'ของจำเป็น', 'แนะนำของ'])) {
    const r = cbBuildBasket();
    return `น้องพอเพียงจัดตะกร้าสินค้าจำเป็นในงบ 1,000 บาทให้แล้วค่ะ ยอดรวม <strong>${baht(r.sum)}</strong> ได้รับ ${r.points} แต้ม และใช้ Pay Later ได้ โดยวงเงินคงเหลือหลังซื้อจะอยู่ที่ <strong>${baht(r.remaining)}</strong> ค่ะ<br><br>ตรวจสอบและยืนยันได้ที่หน้าตะกร้า ซื้อเท่าที่จำเป็นกำลังพอดีนะคะ` + cbGoBtn('cart', 'ไปที่ตะกร้า');
  }

  // แลก/ใช้แต้มเป็นส่วนลด
  if (cbHas(q, ['แลกแต้ม', 'ใช้แต้ม', 'ส่วนลด', 'ลดราคา', 'แลกของ'])) {
    const max = Math.floor(m.points / 100) * 50;
    return `สมาชิกมี ${m.points} แต้ม ใช้เป็นส่วนลดได้ประมาณ <strong>${baht(max)}</strong> ค่ะ (ทุก 100 แต้ม = ส่วนลด 50 บาท) เลือกใช้แต้มได้ในหน้าตะกร้าตอนชำระเงินนะคะ` + cbGoBtn('cart', 'ไปที่ตะกร้า');
  }

  // แต้ม
  if (cbHas(q, ['แต้ม', 'พอยต์', 'point', 'สะสม']))
    return `ตอนนี้สมาชิกมีแต้มสะสม <strong>${m.points} แต้ม</strong> (ใช้เป็นส่วนลดได้ประมาณ ${baht(Math.floor(m.points/100)*50)}) และมีแต้มใกล้หมดอายุ ${m.pointsExpiring} แต้มค่ะ ทุกคำสั่งซื้อ 100 บาทจะได้รับ 1 แต้มนะคะ` + cbGoBtn('points', 'ดูแต้มและสิทธิ์');

  // ปันผล
  if (cbHas(q, ['ปันผล', 'dividend', 'เงินปันผล']))
    return `ปันผลสะสมของสมาชิกปีบัญชีนี้อยู่ที่ <strong>${baht(m.dividend)}</strong> ค่ะ ยอดซื้อสะสมและการชำระตรงเวลามีผลต่อสิทธิประโยชน์สมาชิกนะคะ` + cbGoBtn('points', 'ดูปันผล');

  // สถานะออเดอร์
  if (cbHas(q, ['สถานะ', 'ออเดอร์', 'คำสั่งซื้อ', 'order', 'ถึงไหน', 'พร้อมรับ', 'ติดตาม', 'ของถึง'])) {
    const mine = state.orders.filter(o => o.customer === m.name);
    if (!mine.length) return 'ตอนนี้ยังไม่มีคำสั่งซื้อนะคะ ลองเลือกสินค้าแล้วสั่งซื้อได้เลยค่ะ' + cbGoBtn('shop', 'เลือกสินค้า');
    const ready = mine.find(o => o.status === 'ready');
    if (ready) return `ออเดอร์ <strong>${ready.id}</strong> พร้อมรับแล้วค่ะ กรุณานำรหัสรับสินค้า ${ready.pickup} ไปแจ้งที่สาขา หมายเหตุ: ร้านไม่มีบริการจัดส่ง มารับเองหรือเรียกรถมารับได้ค่ะ` + cbGoBtn('orders', 'ดูสถานะทั้งหมด');
    return `ออเดอร์ล่าสุด <strong>${mine[0].id}</strong> สถานะตอนนี้คือ “${STATUS[mine[0].status].label}” ค่ะ` + cbGoBtn('orders', 'ดูรายละเอียด');
  }

  // สาขา / รับของ
  if (cbHas(q, ['สาขา', 'รับของ', 'รับสินค้า', 'มารับ', 'ที่ไหน', 'รับที่'])) {
    const list = state.branches.map(b => '• ' + b.name).join('<br>');
    return `รับสินค้าได้ที่สาขาต่อไปนี้ค่ะ<br>${list}<br><br>เลือกสาขาที่สะดวกได้ตอนยืนยันคำสั่งซื้อในหน้าตะกร้านะคะ (ไม่มีบริการจัดส่ง รับเองที่สาขาค่ะ)` + cbGoBtn('cart', 'ไปที่ตะกร้า');
  }

  // โปรโมชัน
  if (cbHas(q, ['โปร', 'โปรโมชัน', 'ของถูก', 'ลดพิเศษ', 'ลดราคา'])) {
    const promo = state.products.filter(p => p.promo).map(p => `• ${p.name} ${baht(p.price)}`).join('<br>');
    return `สินค้าโปรโมชันตอนนี้มีค่ะ<br>${promo}` + cbGoBtn('shop', 'ดูสินค้าทั้งหมด');
  }

  // วิธีสั่งซื้อ
  if (cbHas(q, ['สั่งยังไง', 'วิธีสั่ง', 'สั่งซื้อ', 'ซื้อยังไง', 'เริ่มสั่ง', 'สั่งสินค้า', 'how']))
    return 'สั่งซื้อง่าย ๆ 4 ขั้นตอนค่ะ<br>1) เลือกสินค้าใส่ตะกร้า<br>2) เลือกวิธีชำระและสาขารับสินค้า<br>3) รอร้านจัดของและแจ้งเตือนผ่าน LINE<br>4) นำรหัสไปรับที่สาขา (ไม่มีบริการจัดส่งนะคะ)' + cbGoBtn('shop', 'เริ่มเลือกสินค้า');

  // ติดต่อร้าน / LINE
  if (cbHas(q, ['ติดต่อ', 'line', 'ไลน์', 'โทร', 'เบอร์', 'แชทร้าน', 'สอบถามร้าน'])) {
    toast('กำลังเปิดแชท LINE กับร้านสหกรณ์...', 'line');
    return 'ติดต่อร้านสหกรณ์ได้ผ่าน LINE OA ของร้านค่ะ สมาชิกสามารถสอบถามและติดตามออเดอร์ผ่าน LINE ได้เลยนะคะ' + cbGoBtn('lineoa', 'ดูช่องทาง LINE');
  }

  // ช่วยอะไรได้บ้าง
  if (cbHas(q, ['ทำอะไร', 'ช่วยอะไร', 'เมนู', 'help', 'คุยอะไร', 'ถามอะไร']))
    return 'น้องพอเพียงช่วยได้หลายเรื่องค่ะ เช่น เช็กวงเงิน Pay Later, ดูแต้มและปันผล, จัดตะกร้าให้พอดีงบ, เช็กราคาสินค้า, ดูสถานะออเดอร์ และดูสาขารับสินค้า ลองพิมพ์ถามได้เลยนะคะ';

  // ค้นหาสินค้า/ราคา
  const prod = cbFindProduct(q);
  if (prod) {
    const stockTxt = prod.stock > 0 ? `มีของพร้อมจำหน่าย คงเหลือ ${prod.stock} ชิ้น` : 'ขณะนี้สินค้าหมดชั่วคราวค่ะ';
    const plTxt = prod.payLater ? 'รายการนี้ใช้ Pay Later ได้และได้รับแต้มสะสมด้วยนะคะ' : 'รายการนี้ได้รับแต้มสะสมค่ะ';
    return `<strong>${prod.name}</strong> ราคา <strong>${baht(prod.price)}</strong> ค่ะ ${stockTxt} ${plTxt}` + cbGoBtn('shop', 'เปิดหน้าสินค้า');
  }

  // ไม่เข้าใจ
  return 'ขออภัยค่ะ น้องพอเพียงยังไม่แน่ใจในคำถามนี้ ลองถามเรื่องวงเงิน Pay Later, แต้ม, ปันผล, ราคาสินค้า, สถานะออเดอร์ หรือสาขารับสินค้าได้นะคะ' + cbGoBtn('shop', 'ดูสินค้า');
}

/* ===================================================================
   Init
=================================================================== */
function init() {
  loadState();
  hydrateIcons();
  bindEvents();
  updateCartBadge();
  renderHome();
  renderProducts();
  aiMemberInit();
  aiMerchantInit();

  // น้องพอเพียง — mascot & chatbot
  $('#cbFabMascot').innerHTML = mascotAvatar();
  $('#cbHeadMascot').innerHTML = mascotAvatar();
  $('#aiMascot').innerHTML = mascotBust();
  renderCbQuick();
  $('#cbFab').addEventListener('click', cbToggle);
  $('#cbClose').addEventListener('click', cbClose);
  $('#openCbBtn').addEventListener('click', cbOpen);
  $('#cbForm').addEventListener('submit', (e) => { e.preventDefault(); cbHandle($('#cbInput').value); });
  window.addEventListener('scroll', () => { if (!cbTick) { cbTick = true; requestAnimationFrame(cbOnScroll); } }, { passive: true });
  setTimeout(() => { const h = $('#cbHint'); if (h && !cbGreeted && currentUser) h.classList.add('is-hidden'); }, 8000);

  // Auth / Login
  renderLoginRoles();
  $('#loginForm').addEventListener('submit', (e) => { e.preventDefault(); doLogin($('#loginUser').value, $('#loginPass').value); });
  $('#loginEye').addEventListener('click', togglePassword);
  $('#forgotBtn').addEventListener('click', () => { $('#loginHint').hidden = !$('#loginHint').hidden; });
  $('#loginPass').addEventListener('keydown', checkCapsLock);
  $('#loginPass').addEventListener('keyup', checkCapsLock);
  $('#loginPass').addEventListener('blur', () => { $('#capsWarn').hidden = true; });
  $('#userChipBtn').addEventListener('click', (e) => { e.stopPropagation(); toggleUserMenu(); });
  $('#logoutBtn').addEventListener('click', confirmLogout);
  $('#drawerLogout').addEventListener('click', confirmLogout);
  $('#resetDemoBtn').addEventListener('click', resetDemo);
  $('#drawerReset').addEventListener('click', resetDemo);
  $('#loginResetBtn').addEventListener('click', () => { if (window.confirm('ล้างข้อมูลเดโมทั้งหมดและเริ่มใหม่?')) { localStorage.clear(); location.reload(); } });
  document.addEventListener('click', (e) => { if (!e.target.closest('#userChip')) closeUserMenu(); });

  // จดจำการเข้าสู่ระบบ (prefill ชื่อผู้ใช้)
  const remembered = localStorage.getItem(REMEMBER_KEY);
  if (remembered) { $('#loginUser').value = remembered; $('#rememberMe').checked = true; }

  restoreAuth();
  if (currentUser) { enterApp(); }
  else { $('#cbFab').hidden = true; $('#loginScreen').hidden = false; document.documentElement.classList.add('is-auth-open'); }
}
document.addEventListener('DOMContentLoaded', init);
