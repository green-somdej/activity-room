/* Green Somdej — ระบบลงทะเบียนกิจกรรมสิ่งแวดล้อม (PWA) */
(function () {
  'use strict';

  const APP_VERSION = '2.14.0'; // ให้ตรงกับ ?v= ใน index.html และ sw.js
  const CONFIG = window.APP_CONFIG || {};
  const PRIVACY = Object.assign({ VERSION: '1', CONTROLLER: '-', CONTACT: '-', RETENTION_YEARS: 3 }, CONFIG.PRIVACY || {});
  const MIN_PW = 8; // ให้ตรงกับ MIN_PASSWORD_LENGTH ใน Api.gs
  const DEMO = !CONFIG.API_URL;
  const view = document.getElementById('view');

  /* ============================ ICONS ============================ */
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
    calCheck: '<rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="m9 15 2 2 4-4"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20.5 14v.01M14 20.5h.01M17 20.5h3.5V17"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
    logout: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17-5-5 5-5"/><path d="M5 12h12"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2A6.5 6.5 0 0 1 21.5 20"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2.5"/><path d="M16 8V5.5A2.5 2.5 0 0 0 13.5 3h-8A2.5 2.5 0 0 0 3 5.5v8A2.5 2.5 0 0 0 5.5 16H8"/>',
    monitor: '<rect x="2" y="3.5" width="20" height="13" rx="2.5"/><path d="M8 21h8M12 16.5V21"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
    chevR: '<path d="m9 6 6 6-6 6"/>',
    chevL: '<path d="m15 6-6 6 6 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    install: '<path d="M12 3v11"/><path d="m7.5 9.5 4.5 4.5 4.5-4.5"/><rect x="3" y="15" width="18" height="6" rx="2"/>',
    book: '<path d="M2 5h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 5h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/>',
    megaphone: '<path d="M3 11v3a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>',
    present: '<path d="M3 4h18M5 4v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4"/><path d="m9 21 3-5 3 5"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.1 4M6.6 6.6A17.6 17.6 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    plusCal: '<rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4M12 13v5M9.5 15.5h5"/>',
    shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrowDown: '<path d="M12 4v15"/><path d="m6 13 6 6 6-6"/>',
    zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13a1.5 1.5 0 0 0 1.5 1.4h7A1.5 1.5 0 0 0 17 20l1-13"/><path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    scan: '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><path d="M4 12h16"/>',
    star2: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
    broom: '<path d="M14.5 3.5 9 9"/><path d="M6.5 8.5 15.5 17.5"/><path d="M6.5 8.5 3 12c2 3.5 5.5 7 9 9l3.5-3.5"/><path d="M7 15.5 5 17.5M10 18l-1.5 1.5"/>',
    calYear: '<rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="M7.5 13h2M11 13h2M14.5 13h2M7.5 17h2M11 17h2"/>',
    camera: '<path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h2l1.5-2h6l1.5 2h2A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><circle cx="12" cy="13" r="3.5"/>',
    sprout: '<path d="M12 21v-9"/><path d="M12 12C12 8 9 5 4 5c0 4 3 7 8 7z"/><path d="M12 14c0-3.5 2.5-6 7-6 0 3.5-2.5 6-7 6z"/>',
    tree: '<path d="M12 22v-6"/><path d="M12 2 5 11h3l-4 5h16l-4-5h3z"/>',
    panelL: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/><path d="m15 10-2 2 2 2"/>'
  };
  const ic = (name, cls) => `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  const TYPES = {
    'อบรม': { cls: 't-train', icon: 'book', color: '#4f46e5' },
    'กิจกรรมรณรงค์': { cls: 't-camp', icon: 'megaphone', color: '#f59e0b' },
    'กิจกรรมสิ่งแวดล้อม': { cls: 't-env', icon: 'leaf', color: '#10a37f' },
    'ประชุม/สัมมนา': { cls: 't-meet', icon: 'present', color: '#8b5cf6' }
  };
  const typeInfo = (t) => TYPES[t] || { cls: 't-other', icon: 'star', color: '#0d9488' };

  /* =========================== HELPERS =========================== */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  };
  const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const MON_FULL = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  const DOW = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  const DOW_S = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
  const parseD = (s) => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const pad = (n) => String(n).padStart(2, '0');
  const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const fmtD = (s) => { const d = parseD(s); return d ? `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear() + 543}` : '-'; };
  const fmtDShort = (s) => { const d = parseD(s); return d ? `${DOW_S[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}` : '-'; };
  const fmtDLong = (s) => { const d = parseD(s); return d ? `วัน${DOW[d.getDay()]}ที่ ${d.getDate()} ${MON_FULL[d.getMonth()]} ${d.getFullYear() + 543}` : '-'; };
  const timeLabel = (s) => (s && s.start ? `${s.start}–${s.end} น.` : 'ทั้งวัน');
  const dateRange = (a) => {
    const first = a.slots && a.slots.length ? a.slots[0].date : a.date;
    const last = a.lastDate || first;
    if (!first) return '-';
    if (first === last) return fmtD(first);
    const d1 = parseD(first), d2 = parseD(last);
    if (d1.getMonth() === d2.getMonth() && d1.getFullYear() === d2.getFullYear()) return `${d1.getDate()}–${fmtD(last)}`;
    return `${fmtD(first)} – ${fmtD(last)}`;
  };
  const daysUntil = (s) => Math.round((parseD(s) - parseD(todayStr())) / 86400000);
  const relDay = (s) => { const n = daysUntil(s); return n === 0 ? 'วันนี้' : n === 1 ? 'พรุ่งนี้' : n > 1 ? `อีก ${n} วัน` : ''; };
  const initials = (name) => { const p = String(name || '?').trim().split(/\s+/); return (p[0] ? p[0][0] : '?') + (p[1] ? p[1][0] : ''); };
  const firstName = (name) => String(name || '').trim().split(/\s+/)[0] || '';
  const safeFile = (s) => String(s || 'file').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, '_').slice(0, 60);
  const actUrl = (id) => `${location.origin}${location.pathname}?act=${encodeURIComponent(id)}`;
  const slotOf = (a, id) => (a.slots || []).find((s) => String(s.id) === String(id));

  /* ประเภทผู้ใช้ — ให้ตรงกับ USER_TYPES ใน Api.gs */
  const USER_TYPES = [
    { id: 'staff', label: 'พนักงาน/เจ้าหน้าที่', short: 'พนักงาน', icon: 'shield', desc: 'เฉพาะบุคลากรของโรงพยาบาลที่มีรหัสพนักงาน 7 หลัก' },
    { id: 'public', label: 'ประชาชนทั่วไป', short: 'ประชาชน', icon: 'users', desc: 'ผู้ที่สนใจร่วมกิจกรรม · สมัครด้วยอีเมล' },
    { id: 'volunteer', label: 'จิตอาสาภายนอก รพ.', short: 'จิตอาสา', icon: 'leaf', desc: 'อาสาสมัคร กลุ่ม มูลนิธิ ชมรม · สมัครด้วยอีเมล' },
    { id: 'intern', label: 'นักศึกษาฝึกงาน', short: 'นักศึกษา', icon: 'book', desc: 'ฝึกงาน/ฝึกปฏิบัติใน รพ. · สมัครด้วยอีเมล + ระบุที่ฝึกงาน' },
    { id: 'contractor', label: 'บริษัทผู้รับจ้าง', short: 'ผู้รับจ้าง', icon: 'award', desc: 'พนักงานบริษัทที่รับจ้างใน รพ. (แม่บ้าน รปภ. ฯลฯ) · สมัครด้วยอีเมล + ระบุที่ปฏิบัติงาน' }
  ];
  const utInfo = (id) => USER_TYPES.find((t) => t.id === id) || USER_TYPES[0];
  const isExternalUser = (u) => !!(u && u.userType && u.userType !== 'staff');
  const ORG_LABEL = { volunteer: 'ชื่อกลุ่ม / มูลนิธิ / องค์กร (ถ้ามี)', intern: 'สถาบันการศึกษา', contractor: 'ชื่อบริษัท / ห้างร้าน' };
  const HOST_LABEL = { intern: 'หน่วยงานที่ฝึกงานในโรงพยาบาล', contractor: 'หน่วยงานที่ปฏิบัติงาน / ผู้ว่าจ้างใน รพ.' };
  /** ป้ายกลุ่มที่ลงทะเบียนได้ของกิจกรรม */
  const audienceHtml = (a, glass) => {
    const aud = a.audience && a.audience.length ? a.audience : ['staff'];
    if (glass === 'admin') {   // มุมมองผู้ดูแล: บอกการมองเห็นให้ครบ
      const ext = aud.filter((t) => t !== 'staff');
      return `<span class="pill ${a.isPublic ? 'pill-ok' : 'pill-soft'}">${ic(a.isPublic ? 'eye' : 'lock', 'ic-sm')} ${a.isPublic ? 'สาธารณะ' : 'ต้องเข้าสู่ระบบ'}</span>
        <span class="pill pill-info">${ic('users', 'ic-sm')} พนักงาน${ext.length ? ' + ' + ext.map((t) => esc(utInfo(t).short)).join(' · ') : ' เท่านั้น'}</span>`;
    }
    if (aud.length === USER_TYPES.length) return `<span class="pill ${glass ? 'pill-glass' : 'pill-info'}">${ic('users', 'ic-sm')} เปิดรับทุกกลุ่ม</span>`;
    if (aud.length === 1 && aud[0] === 'staff') return glass ? `<span class="pill pill-glass">${ic('shield', 'ic-sm')} เฉพาะพนักงาน</span>` : '';
    return `<span class="pill ${glass ? 'pill-glass' : 'pill-info'}">${ic('users', 'ic-sm')} ${aud.map((t) => esc(utInfo(t).short)).join(' · ')}</span>`;
  };
  /** ขั้นตอนสำหรับผู้ใช้ใหม่: ครั้งแรกต้องได้รับอนุมัติจากผู้ดูแลก่อน จึงลงทะเบียนเข้าร่วมกิจกรรมได้ (active = ขั้นที่กำลังอยู่) */
  const newUserStepsHtml = (active) => `
    <div class="tip warn" style="margin:12px 0 0">${ic('info')}<div><b>ผู้ใช้ใหม่ — ลงทะเบียนครั้งแรกได้ทันที แต่ต้องได้รับอนุมัติจากผู้ดูแลระบบ</b><br>
      สมัครแล้วเข้าสู่ระบบและลงทะเบียนกิจกรรมได้เลย การลงทะเบียนจะมีสถานะ <b>"รออนุมัติ"</b> จนกว่าผู้ดูแลตรวจสอบและอนุมัติบัญชี
      (แจ้งผลทางอีเมล) · อนุมัติครั้งเดียว ครั้งต่อไปลงทะเบียนได้ทันที</div></div>
    <div class="newuser-steps">
      <div class="${active === 1 ? 'on' : ''}"><b>1. สมัครใช้งาน</b>กรอกข้อมูลตามประเภท</div>
      <div class="${active === 2 ? 'on' : ''}"><b>2. ลงทะเบียนกิจกรรม</b>ได้ทันที · สถานะรออนุมัติ</div>
      <div class="${active === 3 ? 'on' : ''}"><b>3. ผู้ดูแลอนุมัติ</b>ยืนยันการลงทะเบียน · แจ้งทางอีเมล</div>
    </div>`;
  const isPendingUser = () => !!(state.user && state.user.status === 'pending');
  /** แถบแจ้งเตือนทุกหน้า สำหรับบัญชีที่ยังรออนุมัติ */
  function renderPendingBar() {
    let bar = document.getElementById('pending-bar');
    if (!bar) { bar = document.createElement('div'); bar.id = 'pending-bar'; const sh = document.getElementById('shell') || view; sh.parentNode.insertBefore(bar, sh); }
    bar.innerHTML = isPendingUser() && state.route !== 'login' ? `<div class="tip warn pending-bar">${ic('clock')}<div>
      <b>บัญชีของคุณรอผู้ดูแลระบบอนุมัติ (ลงทะเบียนครั้งแรก)</b> — ลงทะเบียนกิจกรรมได้ตามปกติ แต่การลงทะเบียนจะยืนยันเมื่อได้รับอนุมัติแล้ว
      ${state.user.email ? `ระบบจะแจ้งผลไปที่ <b>${esc(state.user.email)}</b>` : 'หากรอนานกรุณาติดต่อผู้ดูแลระบบ'}</div></div>` : '';
  }
  /** อัปเดตสถานะบัญชีจากเซิร์ฟเวอร์ (เช่น เพิ่งได้รับอนุมัติ) — ไม่เกินนาทีละครั้ง */
  let lastMeCheck = 0;
  async function refreshMe() {
    if (!state.token || Date.now() - lastMeCheck < 60000) return;
    lastMeCheck = Date.now();
    const wasPending = isPendingUser();
    try {
      const u = await api('me');
      state.user = u; LS.set('gs_user', u);
      if (wasPending && u.status !== 'pending') {
        state.acts = null; state.history = null;
        toast('บัญชีของคุณได้รับการอนุมัติแล้ว — การลงทะเบียนได้รับการยืนยัน', 'ok');
        route();
      } else { renderChrome(); }
    } catch (e) { /* ข้าม */ }
  }
  /** วิธีเช็คอินหน้างานของผู้ใช้คนนี้ */
  const checkinHowHtml = () => {
    const u = state.user;
    if (!u) return 'กรอกรหัสพนักงาน (พนักงาน) หรืออีเมลที่ใช้สมัคร (บุคคลภายนอก)';
    return isExternalUser(u) ? `เลือก <b>บุคคลภายนอก</b> และกรอกอีเมล <b>${esc(u.email || u.loginId)}</b>` : `กรอกรหัสพนักงาน <b>${esc(u.employeeId)}</b>`;
  };

  /* ============================ STATE ============================ */
  const state = {
    token: LS.get('gs_token'),
    user: LS.get('gs_user'),
    depts: LS.get('gs_depts'),
    acts: null,
    history: null,
    current: null,
    route: 'home',
    returnTo: null,
    histFilter: 'all',
    typeFilter: 'all',
    search: ''
  };

  /* ============================= API ============================= */
  async function api(action, params) {
    const body = Object.assign({ action }, params || {});
    if (state.token && !('token' in body)) body.token = state.token;
    let res;
    try {
      if (DEMO) {
        res = await window.MockApi.call(action, body);
      } else {
        const r = await fetch(CONFIG.API_URL, { method: 'POST', body: JSON.stringify(body), redirect: 'follow' });
        res = await r.json();
      }
    } catch (e) {
      throw new Error('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่');
    }
    if (!res || !res.ok) {
      const err = new Error((res && res.error) || 'เกิดข้อผิดพลาด');
      err.code = res && res.code;
      if (err.code === 'AUTH') { clearSession(); state.returnTo = location.hash; setTimeout(() => go('login'), 0); }
      throw err;
    }
    return res.data;
  }

  function setSession(token, user) {
    state.token = token; state.user = user;
    LS.set('gs_token', token); LS.set('gs_user', user);
    LS.set('gs_last_emp', user.loginId || user.employeeId); LS.set('gs_last_mode', isExternalUser(user) ? 'external' : 'staff');
    state.acts = null; state.history = null;
  }
  function clearSession() {
    state.token = null; state.user = null; state.history = null; state.acts = null; state.adminActs = null;
    adm.data = null; adm.reg = null;
    // ภาพภายใน (ไม่เผยแพร่) ที่ผู้ดูแลเคยเปิด ไม่ค้างในหน่วยความจำหลังออกจากระบบ
    Object.assign(ph, { act: null, list: [], thumbs: {}, full: {}, lb: null });
    LS.del('gs_token'); LS.del('gs_user');
  }

  // โหลดซ้ำพร้อมกัน (หน้าหลัก + แถบตารางปีด้านซ้าย) → ใช้คำขอเดียวกัน ไม่ยิง API ซ้ำ
  const inflight = {};
  const once = (key, fn) => inflight[key] || (inflight[key] = fn().finally(() => { delete inflight[key]; }));
  async function loadActs(force) {
    if (state.acts && !force) return state.acts;
    const tok = state.token;
    return once('acts' + (force ? 'F' : ''), async () => {
      const r = await api('activities');
      if (state.token === tok) state.acts = r;   // ไม่เขียนทับถ้าเข้า/ออกจากระบบระหว่างโหลด
      return r;
    });
  }
  async function loadHistory(force) {
    if (!state.token) return null;
    if (state.history && !force) return state.history;
    const tok = state.token;
    return once('hist' + (force ? 'F' : ''), async () => {
      const r = await api('history');
      if (state.token === tok) state.history = r;
      return r;
    });
  }
  async function loadDepts() {
    if (state.depts && state.depts.length) return state.depts;
    state.depts = await api('departments');
    LS.set('gs_depts', state.depts);
    return state.depts;
  }
  function putAct(a) {
    if (state.acts) {
      const i = state.acts.findIndex((x) => x.id === a.id);
      if (i >= 0) state.acts[i] = a; else state.acts.push(a);
    }
    if (state.current && state.current.id === a.id) state.current = a;
    drawSidebar();
  }

  /* ============================ ROUTER ============================ */
  const AUTH_ROUTES = { history: 1, profile: 1, admin: 1 };
  const go = (path) => { location.hash = '#/' + path; };

  function route() {
    const parts = (location.hash || '#/home').replace(/^#\/?/, '').split('/');
    let name = parts[0] || 'home';
    const arg = decodeURIComponent(parts.slice(1).join('/') || '');
    if (!ROUTES[name]) name = 'home';
    if (AUTH_ROUTES[name] && !state.token) { state.returnTo = location.hash; go('login'); return; }
    if (name === 'login' && state.token) { go('home'); return; }
    state.route = name;
    renderChrome();
    renderSidebar();
    closeModal();
    view.classList.remove('view-enter'); void view.offsetWidth; view.classList.add('view-enter');
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    ROUTES[name](arg).catch((e) => {
      view.innerHTML = emptyHtml('alert', 'โหลดข้อมูลไม่สำเร็จ', esc(e.message), `<button class="btn btn-primary" data-action="reload">${ic('history')} ลองใหม่</button>`);
    });
  }

  /* ============================ CHROME ============================ */
  const NAV_BASE = [
    { id: 'home', label: 'หน้าแรก', icon: 'home' },
    { id: 'calendar', label: 'ตารางปี', icon: 'calYear' },
    { id: 'activities', label: 'กิจกรรม', icon: 'calendar' },
    { id: 'gallery', label: 'ผลงาน', icon: 'image' },
    { id: 'history', label: 'ประวัติของฉัน', short: 'ประวัติ', icon: 'history' },
    { id: 'profile', label: 'บัญชี', icon: 'user' }
  ];

  function renderChrome() {
    renderPendingBar();
    const active = state.route === 'act' ? 'activities' : state.route;
    const NAV = state.user && state.user.isAdmin
      ? NAV_BASE.slice(0, 5).concat([{ id: 'admin', label: 'ผู้ดูแล', icon: 'shield' }], NAV_BASE.slice(5)) : NAV_BASE;
    const links = NAV.map((n) => `<a href="#/${n.id}" class="${active === n.id ? 'active' : ''}">${ic(n.icon)}<span>${n.label}</span></a>`).join('');
    document.getElementById('topnav').innerHTML = links;
    document.getElementById('tabbar').innerHTML = NAV.map((n) =>
      `<a href="#/${n.id}" class="${active === n.id ? 'active' : ''}">${ic(n.icon)}<span>${n.short || n.label}</span></a>`).join('');

    const dark = resolvedTheme() === 'dark';
    let right = '';
    if (!isStandalone()) {
      right += `<button class="icon-btn" data-action="install" title="ติดตั้งแอปลงเครื่อง" aria-label="ติดตั้งแอป">${ic('install')}</button>`;
    }
    right += `<button class="icon-btn" data-action="toggleTheme" title="สลับโหมดสว่าง/มืด" aria-label="สลับธีม">${ic(dark ? 'sun' : 'moon')}</button>`;
    if (state.user) {
      right += `<a class="user-chip" href="#/profile" title="${esc(fullName(state.user))}"><span class="avatar">${esc(initials(state.user.name))}</span><span>${esc(firstName(state.user.name))}</span></a>`;
    } else {
      right += `<a class="btn btn-primary btn-sm" href="#/login">${ic('user', 'ic-sm')} เข้าสู่ระบบ</a>`;
    }
    document.getElementById('topbar-right').innerHTML = right;
  }

  /* ========================== COMPONENTS ========================== */
  function emptyHtml(icon, title, sub, extra) {
    return `<div class="empty">${ic(icon)}<h3 style="color:var(--ink);font-size:17px">${title}</h3><p style="margin:4px 0 16px">${sub || ''}</p>${extra || ''}</div>`;
  }
  const skeletonGrid = (n) => `<div class="grid">${Array.from({ length: n || 3 }).map(() => '<div class="skeleton" style="height:290px"></div>').join('')}</div>`;

  function statusPill(a, glass) {
    const cls = glass ? 'pill pill-glass' : 'pill';
    if (a.isPast) return `<span class="${cls} ${glass ? '' : 'pill-soft'}">จัดไปแล้ว</span>`;
    if (a.regStatus === 'not_yet') return `<span class="${cls} ${glass ? '' : 'pill-warn'}"><span class="dot"></span>เปิดรับ ${fmtD(a.regStart)}</span>`;
    if (a.regStatus === 'closed') return `<span class="${cls} ${glass ? '' : 'pill-bad'}"><span class="dot"></span>ปิดรับแล้ว</span>`;
    return `<span class="${cls} ${glass ? '' : 'pill-ok'}"><span class="dot"></span>เปิดรับลงทะเบียน</span>`;
  }

  function seatsText(a) {
    const capSum = a.slots.reduce((s, x) => s + (x.cap || 0), 0);
    const allCapped = a.slots.every((x) => x.cap);
    return allCapped && capSum ? `${a.registeredCount}/${capSum} ที่นั่ง` : `${a.registeredCount} คนลงทะเบียน`;
  }

  function cardHtml(a) {
    const t = typeInfo(a.type);
    const first = a.slots[0] || { date: a.date };
    const d = parseD(first.date);
    const rel = relDay(first.date);
    const mine = a.myReg ? slotOf(a, a.myReg.slotId) : null;
    return `
      <article class="act-card" data-action="open" data-id="${esc(a.id)}" tabindex="0" role="link" aria-label="${esc(a.name)}">
        ${a.myReg ? `<span class="mine-ribbon ${a.myReg.pendingApproval ? 'is-pending' : ''}">${ic(a.myReg.pendingApproval ? 'clock' : 'check', 'ic-sm')} ${a.myReg.pendingApproval ? 'ลงทะเบียนแล้ว · รออนุมัติ' : 'ลงทะเบียนแล้ว'}</span>` : ''}
        <div class="act-cover ${t.cls}">
          ${ic(t.icon, 'cover-ic')}
          <div class="cover-top"><span class="pill pill-glass">${esc(a.type || 'กิจกรรม')}</span>${a.myReg ? '' : statusPill(a, true)}</div>
          ${!state.user && a.audience && !(a.audience.length === 1 && a.audience[0] === 'staff') ? `<div class="cover-aud">${audienceHtml(a, true)}</div>` : ''}
          <div class="cover-date">${d ? `<b>${d.getDate()}</b><span>${MON_FULL[d.getMonth()]} ${d.getFullYear() + 543}${rel ? ' · ' + rel : ''}</span>` : ''}</div>
        </div>
        <div class="act-body">
          <h3>${esc(a.name)}</h3>
          <div class="meta">${ic('calendar', 'ic-sm')}<span>${dateRange(a)} · ${a.slots.length} รอบ</span></div>
          ${mine ? `<div class="meta" style="color:var(--brand-600);font-weight:600">${ic('clock', 'ic-sm')}<span>รอบของคุณ: ${fmtDShort(mine.date)} ${timeLabel(mine)}</span></div>
                    ${a.requireCheckIn ? `<div class="meta">${a.myReg.checkedIn ? `<span class="pill pill-ok">${ic('check', 'ic-sm')} เช็คอินแล้ว · เข้าร่วมสำเร็จ</span>` : `<span class="pill pill-warn">${ic('scan', 'ic-sm')} รอเช็คอินหน้างาน</span>`}</div>` : ''}`
                 : (a.slots.length === 1 ? `<div class="meta">${ic('clock', 'ic-sm')}<span>${timeLabel(a.slots[0])}</span></div>` : '')}
          ${a.location ? `<div class="meta">${ic('pin', 'ic-sm')}<span>${esc(a.location)}</span></div>` : ''}
          ${quickRegHtml(a)}
          <div class="act-foot">
            <span class="people">${ic('users', 'ic-sm')} ${seatsText(a)}</span>
            <span style="display:flex;gap:6px">
              <button class="btn btn-ghost btn-sm" data-action="qr" data-id="${esc(a.id)}" title="QR Code ลงทะเบียน (ดาวน์โหลดได้)">${ic('qr', 'ic-sm')} QR</button>
              <span class="btn btn-primary btn-sm">${a.myReg ? 'ดูรายละเอียด' : (a.canRegister ? 'เลือกรอบ' : 'รายละเอียด')} ${ic('chevR', 'ic-sm')}</span>
            </span>
          </div>
        </div>
      </article>`;
  }

  /** ปุ่มลงทะเบียนด่วนบนการ์ด — ไม่ต้องเข้าไปหน้ารายละเอียด */
  function quickRegHtml(a) {
    if (a.myReg || !a.canRegister) return '';
    const avail = a.slots.filter((s) => !s.past && !s.full);
    if (!avail.length) return '';
    const shown = avail.length > 3 ? avail.slice(0, 2) : avail;
    const btn = (s) => `<button class="qbtn" data-action="quickReg" data-id="${esc(a.id)}" data-slot="${esc(s.id)}">
      ${a.slots.length === 1 ? `${ic('zap', 'ic-sm')} ลงทะเบียนทันที <small>${timeLabel(s)}</small>`
        : `<b>${fmtDShort(s.date)}</b><small>${timeLabel(s)}</small>`}</button>`;
    return `<div class="quick-reg">
      <span class="qlabel">${ic('zap', 'ic-sm')} ลงทะเบียนด่วน — แตะรอบที่ต้องการ</span>
      <div class="qbtns ${a.slots.length === 1 ? 'one' : ''}">${shown.map(btn).join('')}
        ${avail.length > shown.length ? `<button class="qbtn more" data-action="open" data-id="${esc(a.id)}"><b>+${avail.length - shown.length} รอบ</b><small>ดูทั้งหมด</small></button>` : ''}</div>
    </div>`;
  }

  async function quickRegister(el) {
    const a = findAct(el.dataset.id);
    if (!a) return;
    if (!state.token) {
      state.returnTo = '#/act/' + encodeURIComponent(a.id);
      toast('กรุณาเข้าสู่ระบบก่อน แล้วระบบจะพากลับมาที่กิจกรรมนี้ (ผู้ใช้ใหม่: สมัครและรอผู้ดูแลอนุมัติครั้งแรกก่อน)'); go('login'); return;
    }
    const html = el.innerHTML;
    el.closest('.qbtns').querySelectorAll('.qbtn').forEach((b) => { b.disabled = true; });
    el.innerHTML = '<span class="spinner" style="width:18px;height:18px"></span>';
    try {
      const res = await api('register', { activityId: a.id, slotId: el.dataset.slot });
      putAct(res.activity); state.current = res.activity; state.history = null;
      const card = el.closest('.act-card');
      if (card) card.outerHTML = cardHtml(res.activity);
      successModal(res.activity, slotOf(res.activity, el.dataset.slot), res.moved);
    } catch (e) {
      toast(e.message, 'err');
      if (document.body.contains(el)) {
        el.innerHTML = html;
        el.closest('.qbtns').querySelectorAll('.qbtn').forEach((b) => { b.disabled = false; });
      }
    }
  }

  function installCardHtml() {
    if (isStandalone()) return '';
    return `
      <div class="install-card">
        <img src="icons/icon-192.png" alt="" width="64" height="64">
        <div><h3>ติดตั้งแอป Green Somdej</h3><p>ใช้งานได้ทั้งคอมพิวเตอร์และมือถือ เปิดเร็ว ไม่ต้องจำลิงก์ มีไอคอนบนหน้าจอ</p></div>
        <button class="btn btn-primary" data-action="install">${ic('download')} ดาวน์โหลดแอป</button>
      </div>`;
  }

  /* ============================= HOME ============================= */
  const mascotHtml = (say) => `
    <div class="hero-mascot" aria-hidden="true">
      <div class="hero-mascot-say">${esc(say)}</div>
      <img src="mascot/leelawadee-wave.jpg" alt="" width="150" height="150">
      <small>น้องลีลาวดี</small>
    </div>`;

  /** แถวการ์ดเลื่อน "เปิดรับลงทะเบียน" — ปัดบนมือถือ หรือกดลูกศรบนคอมพิวเตอร์ */
  const openSectionHtml = () => `
    <section class="section open-now" id="open-now" aria-label="กิจกรรมที่เปิดรับลงทะเบียน">
      <div class="section-head">
        <div><h2><span class="live-dot"></span>เปิดรับลงทะเบียนตอนนี้ <span class="open-count" id="open-count"></span></h2>
          <p>เลื่อนเพื่อเลือกกิจกรรม แล้วแตะรอบเวลาเพื่อลงทะเบียน</p></div>
        <div class="open-tools">
          <button class="icon-btn open-nav" data-action="openNav" data-v="-1" aria-label="เลื่อนไปทางซ้าย" hidden>${ic('chevL')}</button>
          <button class="icon-btn open-nav" data-action="openNav" data-v="1" aria-label="เลื่อนไปทางขวา" hidden>${ic('chevR')}</button>
          <a class="link-more" href="#/activities">ทั้งหมด ${ic('chevR', 'ic-sm')}</a>
        </div>
      </div>
      <div id="home-acts">${skeletonGrid(3)}</div>
    </section>`;

  /** แสดง/ปิดลูกศรตามตำแหน่งเลื่อน */
  function syncOpenNav() {
    const t = document.getElementById('open-track');
    const btns = document.querySelectorAll('.open-nav');
    if (!t || btns.length < 2) return;
    const max = t.scrollWidth - t.clientWidth;
    btns.forEach((b) => { b.hidden = max <= 4; });
    btns[0].disabled = t.scrollLeft <= 4;
    btns[1].disabled = t.scrollLeft >= max - 4;
  }
  window.addEventListener('resize', syncOpenNav);

  async function renderHome() {
    const u = state.user;
    const hero = u ? `
      <section class="hero has-mascot">
        <svg class="hero-leaf" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1">${ICONS.leaf}</svg>
        ${mascotHtml('วันนี้มีกิจกรรมอะไรบ้างน้า~')}
        <span class="eyebrow">${ic('leaf', 'ic-sm')} ${esc(u.deptName || '')}</span>
        <h1>สวัสดี คุณ${esc(firstName(u.name))}</h1>
        <p>ร่วมกิจกรรมสิ่งแวดล้อม สะสมประวัติการเข้าร่วมได้ที่นี่ แตะเลือกรอบเวลา = ลงทะเบียนทันที</p>
        <div class="hero-stats" id="hero-stats">
          <div class="hero-stat"><b>–</b><span>เข้าร่วมแล้ว</span></div>
          <div class="hero-stat"><b>–</b><span>ปีนี้</span></div>
          <div class="hero-stat"><b>–</b><span>กำลังจะมาถึง</span></div>
        </div>
        <div class="hero-actions">
          <a class="btn btn-white" href="#/activities">${ic('calendar')} ดูกิจกรรมทั้งหมด</a>
          <a class="btn btn-glass" href="#/calendar">${ic('calYear')} ตารางกิจกรรมทั้งปี</a>
          <a class="btn btn-glass" href="#/history">${ic('history')} ประวัติของฉัน</a>
        </div>
      </section>` : `
      <section class="hero has-mascot">
        <svg class="hero-leaf" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1">${ICONS.leaf}</svg>
        ${mascotHtml('สวัสดีค่ะ! มาร่วมกิจกรรมกันนะคะ')}
        <span class="eyebrow">${ic('leaf', 'ic-sm')} Green Somdej Hospital</span>
        <h1>ร่วมสร้างโรงพยาบาลสีเขียว<br>ไปด้วยกัน</h1>
        <p>เข้าสู่ระบบครั้งเดียว แล้วแตะเลือกวันและเวลาเพื่อลงทะเบียนกิจกรรมได้ทันที พร้อมดูประวัติการเข้าร่วมกิจกรรมสิ่งแวดล้อมของคุณ</p>
        <div class="hero-actions">
          <a class="btn btn-white btn-lg" href="#/login">${ic('user')} เข้าสู่ระบบ</a>
          <a class="btn btn-white btn-lg" href="#/login/signup">${ic('users')} สมัครใช้งาน (พนักงาน / บุคคลภายนอก)</a>
          <a class="btn btn-glass btn-lg" href="#/calendar">${ic('calYear')} ตารางกิจกรรมทั้งปี</a>
        </div>
      </section>`;
    const signup = u ? '' : `
      <section class="section">
        <div class="section-head"><div><h2>สมัครใช้งานตามกลุ่มของคุณ</h2><p>เลือกกลุ่มที่ตรงกับคุณ แล้วลงทะเบียนกิจกรรมได้ทันที</p></div></div>
        <div class="type-picks home-types">${USER_TYPES.map((t) => `
          <a class="type-pick" href="#/login/signup/${t.id}">
            <span class="tp-ic">${ic(t.icon)}</span>
            <span class="tp-txt"><b>${esc(t.label)}</b><small>${esc(t.desc)}</small></span>${ic('chevR', 'ic-sm')}
          </a>`).join('')}</div>
        ${newUserStepsHtml(0)}
      </section>`;

    view.innerHTML = `${hero}
      ${openSectionHtml()}
      <section class="section" id="my-upcoming"></section>
      <section class="section" id="home-later" hidden></section>
      <section class="section only-narrow" id="home-plan">${homePlanHtml()}</section>
      ${signup}
      <section class="section" id="home-gallery"></section>
      <section class="section">${installCardHtml()}</section>
      <div class="footer">Green Somdej · ระบบลงทะเบียนกิจกรรมสิ่งแวดล้อม</div>`;
    homeGalleryStrip();

    if (u) {
      loadHistory().then((h) => {
        const el = document.getElementById('hero-stats');
        if (el && h) el.innerHTML = `
          <div class="hero-stat"><b>${h.stats.attended}</b><span>เข้าร่วมแล้ว</span></div>
          <div class="hero-stat"><b>${h.stats.thisYear}</b><span>ปีนี้</span></div>
          <div class="hero-stat"><b>${h.stats.upcoming}</b><span>กำลังจะมาถึง</span></div>`;
      }).catch(() => {});
    }

    const acts = await loadActs();
    if (state.route !== 'home') return;
    const hp = document.getElementById('home-plan');
    if (hp) hp.innerHTML = homePlanHtml();
    const mine = acts.filter((a) => a.myReg && !a.isPast);
    const upEl = document.getElementById('my-upcoming');
    if (mine.length) {
      upEl.innerHTML = `<div class="section-head"><div><h2>กิจกรรมที่คุณลงทะเบียนไว้</h2><p>อย่าลืมไปตามวันและเวลาที่เลือกนะ</p></div></div>
        <div class="hscroll">${mine.map((a) => {
          const s = slotOf(a, a.myReg.slotId) || a.slots[0];
          const t = typeInfo(a.type); const d = parseD(s.date);
          return `<div class="mini-reg" data-action="open" data-id="${esc(a.id)}">
            <div class="tl-date ${t.cls}"><b>${d.getDate()}</b><span>${MON[d.getMonth()]}</span></div>
            <div class="tl-main"><h4>${esc(a.name)}</h4>
              <div class="meta">${ic('clock', 'ic-sm')}<span>${fmtDShort(s.date)} · ${timeLabel(s)}</span></div>
              ${relDay(s.date) ? `<span class="pill pill-info" style="margin-top:4px">${relDay(s.date)}</span>` : ''}
            </div></div>`;
        }).join('')}</div>`;
    } else upEl.remove();

    // เปิดรับอยู่ = เลื่อนเลือกได้ (เรียงวันจัดใกล้สุดก่อน) · ที่เหลือ (ยังไม่เปิด/ปิดรับ) แสดงด้านล่าง
    const nextDate = (a) => ((a.slots || []).find((s) => !s.past) || {}).date || a.date || '';
    const upcoming = acts.filter((a) => !a.isPast).sort((x, y) => nextDate(x).localeCompare(nextDate(y)));
    const open = upcoming.filter((a) => a.regStatus === 'open');
    const later = upcoming.filter((a) => a.regStatus !== 'open').slice(0, 6);
    document.getElementById('open-count').textContent = open.length ? `${open.length} กิจกรรม` : '';
    const laterEl = document.getElementById('home-later');
    if (later.length) {
      laterEl.hidden = false;
      laterEl.innerHTML = `<div class="section-head"><div><h2>กิจกรรมอื่นที่กำลังจะมาถึง</h2><p>ยังไม่เปิดรับ หรือปิดรับลงทะเบียนแล้ว</p></div></div>
        <div class="grid">${later.map(cardHtml).join('')}</div>`;
    }
    document.getElementById('home-acts').innerHTML = open.length
      ? `<div class="open-track" id="open-track">${open.map(cardHtml).join('')}</div>`
      : emptyHtml('calendar', state.user ? 'ยังไม่มีกิจกรรมที่เปิดรับ' : 'ยังไม่มีกิจกรรมที่เปิดให้บุคคลทั่วไปเห็น', state.user ? (state.user.isAdmin ? 'ตั้งค่าว่าใครเห็นกิจกรรมใดได้ที่ปุ่มด้านล่าง' : 'กลับมาตรวจสอบใหม่เร็วๆ นี้') : 'กิจกรรมส่วนใหญ่แสดงเฉพาะผู้ที่เข้าสู่ระบบ — เข้าสู่ระบบเพื่อดูกิจกรรมทั้งหมดที่คุณเข้าร่วมได้',
          state.user ? (state.user.isAdmin ? `<a class="btn btn-primary" href="#/admin">ไปหน้าผู้ดูแล</a> <button class="btn btn-ghost" data-action="admVis">กำหนดการมองเห็นกิจกรรม</button>` : '') : '<a class="btn btn-primary" href="#/login">เข้าสู่ระบบ / สมัครใช้งาน</a>');
    const track = document.getElementById('open-track');
    if (track) { track.addEventListener('scroll', syncOpenNav, { passive: true }); syncOpenNav(); }
  }

  /* ========================== ACTIVITIES ========================== */
  async function renderActivities() {
    view.innerHTML = `
      <div class="section-head" style="align-items:center;flex-wrap:wrap">
        <div><h1 class="page-title">กิจกรรมที่เปิดให้ลงทะเบียน</h1><p class="page-sub">แตะการ์ดเพื่อเลือกวันและเวลา หรือกดไอคอน QR เพื่อดาวน์โหลด QR Code ของกิจกรรม</p></div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:8px 0 18px">
        <div class="seg" id="type-seg"></div>
        <div class="input-wrap" style="flex:1;min-width:220px;max-width:360px;margin-left:auto">
          <input class="input" id="act-search" placeholder="ค้นหากิจกรรม / สถานที่" value="${esc(state.search)}" style="padding-left:40px">
          <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--muted)">${ic('search', 'ic-sm')}</span>
        </div>
      </div>
      <div id="act-list">${skeletonGrid(6)}</div>`;

    const acts = await loadActs();
    if (state.route !== 'activities') return;
    const types = Array.from(new Set(acts.map((a) => a.type).filter(Boolean)));
    const draw = () => {
      document.getElementById('type-seg').innerHTML = ['all'].concat(types).map((t) =>
        `<button class="${state.typeFilter === t ? 'on' : ''}" data-action="filterType" data-v="${esc(t)}">${t === 'all' ? 'ทั้งหมด' : esc(t)}</button>`).join('');
      const q = state.search.trim().toLowerCase();
      const list = acts.filter((a) => (state.typeFilter === 'all' || a.type === state.typeFilter) &&
        (!q || (a.name + ' ' + a.location + ' ' + a.description).toLowerCase().includes(q)));
      document.getElementById('act-list').innerHTML = list.length
        ? `<div class="grid">${list.map(cardHtml).join('')}</div>`
        : emptyHtml('search', 'ไม่พบกิจกรรม', state.user ? 'ลองเปลี่ยนคำค้นหาหรือประเภทกิจกรรม' : 'กิจกรรมบางรายการแสดงเฉพาะผู้ที่เข้าสู่ระบบ', state.user ? '' : '<a class="btn btn-primary" href="#/login">เข้าสู่ระบบ</a>');
    };
    state.redrawActs = draw;
    draw();
    document.getElementById('act-search').addEventListener('input', (e) => { state.search = e.target.value; draw(); });
  }

  /* ============================ DETAIL ============================ */
  async function renderDetail(id) {
    const cached = state.acts && state.acts.find((a) => a.id === id);
    if (cached) drawDetail(cached);
    else view.innerHTML = '<div class="skeleton" style="height:220px"></div><div class="skeleton" style="height:320px;margin-top:20px"></div>';
    let a;
    try { a = await api('activity', { id }); } catch (e) {
      if (state.route !== 'act') return;
      if (e.code === 'LOGIN_REQUIRED') {
        state.returnTo = location.hash;
        view.innerHTML = emptyHtml('lock', 'กรุณาเข้าสู่ระบบเพื่อดูกิจกรรมนี้', esc(e.message),
          `<a class="btn btn-primary" href="#/login">เข้าสู่ระบบ / สมัครใช้งาน</a> <a class="btn btn-ghost" href="#/activities">กิจกรรมสาธารณะ</a>`);
        return;
      }
      if (e.code === 'NOT_FOUND') {
        view.innerHTML = emptyHtml('search', 'ไม่พบกิจกรรม', esc(e.message), `<a class="btn btn-primary" href="#/activities">ดูกิจกรรมที่เข้าร่วมได้</a>`);
        return;
      }
      throw e;
    }
    if (state.route !== 'act') return;
    putAct(a);
    drawDetail(a);
  }

  function drawDetail(a) {
    state.current = a;
    const t = typeInfo(a.type);
    view.innerHTML = `
      <a class="back" href="#/activities">${ic('chevL', 'ic-sm')} กิจกรรมทั้งหมด</a>
      <section class="detail-hero ${t.cls}">
        ${ic(t.icon, 'cover-ic')}
        <div class="chips">
          <span class="pill pill-glass">${ic(t.icon, 'ic-sm')} ${esc(a.type || 'กิจกรรม')}</span>
          ${statusPill(a, true)}
          ${a.requireCheckIn ? (state.user && state.user.isAdmin
            ? `<button class="btn btn-glass btn-sm" data-action="admCiQr" data-id="${esc(a.id)}" title="เปิด/ดาวน์โหลด QR เช็คอินหน้างาน">${ic('scan', 'ic-sm')} QR เช็คอินหน้างาน</button>`
            : `<span class="pill pill-glass">${ic('qr', 'ic-sm')} เช็คอินด้วย QR หน้างาน</span>`) : ''}
          ${audienceHtml(a, true)}
          ${state.user && state.user.isAdmin ? `<button class="btn btn-glass btn-sm" data-action="admVisOne" data-id="${esc(a.id)}">${ic(a.isPublic ? 'eye' : 'lock', 'ic-sm')} ${a.isPublic ? 'สาธารณะ' : 'ไม่แสดงต่อสาธารณะ'} · ตั้งค่าการมองเห็น</button>` : ''}
        </div>
        <h1>${esc(a.name)}</h1>
        <div class="chips" style="gap:16px">
          <span class="meta" style="color:#fff">${ic('calendar', 'ic-sm')} ${dateRange(a)}</span>
          ${a.location ? `<span class="meta" style="color:#fff">${ic('pin', 'ic-sm')} ${esc(a.location)}</span>` : ''}
          <span class="meta" style="color:#fff">${ic('users', 'ic-sm')} ${seatsText(a)}</span>
          <button class="btn btn-glass btn-sm" data-action="scrollQr">${ic('qr', 'ic-sm')} QR Code ลงทะเบียน</button>
        </div>
      </section>
      <div class="detail-grid">
        <div style="display:grid;gap:20px;min-width:0">
          <section class="card card-pad" id="slot-card">${slotCardHtml(a)}</section>
          <section class="card card-pad">
            <h2 class="card-title">${ic('info')} รายละเอียดกิจกรรม</h2>
            <ul class="info-list" style="margin-top:14px">
              <li><span class="ii">${ic('calendar')}</span><div><small>วันที่จัด</small><b>${dateRange(a)}</b> · ${a.slots.length} รอบ</div></li>
              ${a.location ? `<li><span class="ii">${ic('pin')}</span><div><small>สถานที่</small><b>${esc(a.location)}</b></div></li>` : ''}
              <li><span class="ii">${ic('calCheck')}</span><div><small>ช่วงเปิดรับลงทะเบียน</small><b>${regWindow(a)}</b></div></li>
              <li><span class="ii">${ic('user')}</span><div><small>ผู้ที่ลงทะเบียนได้</small><b>${(a.audience && a.audience.length ? a.audience : ['staff']).map((t) => esc(utInfo(t).label)).join(', ')}</b></div></li>
              <li><span class="ii">${ic('users')}</span><div><small>ผู้ลงทะเบียน</small><b>${seatsText(a)}</b></div></li>
            </ul>
            ${a.description ? `<p class="desc">${esc(a.description)}</p>` : ''}
          </section>
        </div>
        <aside class="card card-pad qr-card">${qrPanelHtml(a)}</aside>
      </div>`;
    drawQRInto(document.getElementById('qr-canvas'), actUrl(a.id));
  }

  function regWindow(a) {
    if (!a.regStart && !a.regEnd) return 'เปิดรับตลอดจนถึงวันจัดกิจกรรม';
    if (a.regStart && a.regEnd) return `${fmtD(a.regStart)} – ${fmtD(a.regEnd)}`;
    if (a.regStart) return `ตั้งแต่ ${fmtD(a.regStart)}`;
    return `ถึง ${fmtD(a.regEnd)}`;
  }

  function slotCardHtml(a) {
    const mine = a.myReg;
    const mySlot = mine ? slotOf(a, mine.slotId) : null;
    let notice = '';
    if (mine) {
      const canCancel = !mine.checkedIn && !(mySlot && mySlot.past);
      notice = `<div class="tip ok my-reg">
          <div style="display:flex;gap:10px;align-items:flex-start">${ic('calCheck')}<div>
            <b>คุณลงทะเบียนแล้ว</b>${mine.pendingApproval ? ' <span class="pill pill-warn">รอผู้ดูแลอนุมัติ</span>' : ''}<br>${mySlot ? `${fmtDLong(mySlot.date)} · ${timeLabel(mySlot)}` : esc(mine.slotLabel)}
            ${mine.checkedIn ? `<br>${ic('check', 'ic-sm')} เช็คอินแล้ว ${esc(mine.checkedInAt)}` : ''}
          </div></div>
          <span style="display:flex;gap:8px;flex-wrap:wrap">
            ${mySlot ? `<button class="btn btn-ghost btn-sm" data-action="ics">${ic('plusCal', 'ic-sm')} เพิ่มลงปฏิทิน</button>` : ''}
            ${canCancel ? `<button class="btn btn-danger btn-sm" data-action="cancel">${ic('x', 'ic-sm')} ยกเลิก</button>` : ''}
          </span>
        </div>`;
      if (canCancel && a.canRegister && a.slots.length > 1) notice += `<div class="tip">${ic('info')}<div>ต้องการเปลี่ยนรอบ? แตะรอบใหม่ที่ต้องการได้เลย</div></div>`;
    } else if (a.isPast) {
      notice = `<div class="tip warn">${ic('alert')}<div>กิจกรรมนี้จัดไปแล้ว</div></div>`;
    } else if (state.token && a.forMe === false) {
      notice = `<div class="tip warn">${ic('lock')}<div>กิจกรรมนี้เปิดรับเฉพาะ <b>${(a.audience || []).map((t) => esc(utInfo(t).label)).join(', ')}</b>
        — บัญชีของคุณ (${esc(utInfo(state.user && state.user.userType).label)}) จึงลงทะเบียนกิจกรรมนี้ไม่ได้</div></div>`;
    } else if (a.regStatus === 'not_yet') {
      notice = `<div class="tip warn">${ic('clock')}<div>ยังไม่เปิดรับลงทะเบียน — เปิดรับ ${regWindow(a)}</div></div>`;
    } else if (a.regStatus === 'closed') {
      notice = `<div class="tip warn">${ic('alert')}<div>ปิดรับลงทะเบียนแล้ว</div></div>`;
    } else if (!state.token) {
      notice = `<div class="tip my-reg"><div style="display:flex;gap:10px">${ic('lock')}<div>เข้าสู่ระบบก่อน แล้วแตะรอบที่ต้องการเพื่อลงทะเบียนได้ทันที</div></div>
        <button class="btn btn-primary btn-sm" data-action="gotoLogin">เข้าสู่ระบบ</button></div>${newUserStepsHtml(0)}`;
    }

    const byDate = {};
    a.slots.forEach((s) => { (byDate[s.date] = byDate[s.date] || []).push(s); });
    const days = Object.keys(byDate).sort().map((date) => {
      const d = parseD(date);
      return `<div class="slot-day">
        <h4><span class="day-num">${d ? d.getDate() : '?'}</span>${fmtDLong(date)} ${relDay(date) ? `<span class="pill pill-info">${relDay(date)}</span>` : ''}</h4>
        <div class="slots">${byDate[date].map((s) => slotBtnHtml(a, s)).join('')}</div>
      </div>`;
    }).join('');

    const pickable = a.canRegister && !(mine && mine.checkedIn) && a.slots.some((s) => !s.past && !s.full);
    const prompt = !mine && pickable
      ? `<div class="pick-prompt"><span class="pick-arrow">${ic('arrowDown')}</span>
          <div><b>โปรดเลือกรอบวันและเวลาที่ต้องการ</b><span>แตะปุ่มสีเขียวด้านล่าง 1 ครั้ง = ลงทะเบียนเรียบร้อย</span></div></div>` : '';
    return `<h2 class="card-title">${ic('clock')} เลือกวันและเวลา</h2>
      <p class="muted" style="margin:0;font-size:13.5px">แตะรอบที่ต้องการ = ลงทะเบียนทันที ไม่ต้องกรอกข้อมูลซ้ำ</p>
      ${checkinNoticeHtml(a)}${notice}${prompt}${days}`;
  }

  /** แจ้งเงื่อนไข: การเข้าร่วมจะสำเร็จเมื่อเช็คอินหน้างาน */
  function checkinNoticeHtml(a) {
    if (!a.requireCheckIn) return '';
    if (a.myReg && a.myReg.checkedIn) {
      return `<div class="tip ok">${ic('check')}<div><b>เข้าร่วมกิจกรรมสำเร็จ</b> — เช็คอินหน้างานแล้ว ${esc(a.myReg.checkedInAt || '')}</div></div>`;
    }
    return `<div class="tip checkin-note">${ic('scan')}<div><b>การเข้าร่วมกิจกรรมจะสำเร็จ เมื่อท่านเช็คอินหน้างาน</b><br>
      ในวันจัดกิจกรรม สแกน QR เช็คอินที่จุดลงทะเบียน แล้ว${checkinHowHtml()}
      ${a.myReg ? '<br><span class="pill pill-warn" style="margin-top:6px">สถานะ: ลงทะเบียนแล้ว · รอเช็คอินหน้างาน</span>' : ''}</div></div>`;
  }

  function slotBtnHtml(a, s) {
    const isMine = !!a.myReg && String(a.myReg.slotId) === String(s.id);
    const locked = a.myReg && a.myReg.checkedIn;
    const disabled = !isMine && (s.past || s.full || !a.canRegister || locked);
    const pct = s.cap ? Math.min(100, Math.round((s.count / s.cap) * 100)) : 0;
    let seats;
    if (s.past) seats = 'รอบนี้ผ่านไปแล้ว';
    else if (s.cap) seats = s.full ? 'เต็มแล้ว' : `เหลือ ${s.cap - s.count} ที่ · ${s.count}/${s.cap}`;
    else seats = `${s.count} คน · ไม่จำกัดจำนวน`;
    let cta;
    if (isMine) cta = `${ic('check', 'ic-sm')} ลงทะเบียนรอบนี้แล้ว`;
    else if (s.past) cta = 'ผ่านไปแล้ว';
    else if (s.full) cta = 'เต็มแล้ว';
    else if (!a.canRegister || locked) cta = 'ไม่เปิดรับ';
    else cta = `${a.myReg ? 'เปลี่ยนมารอบนี้' : 'แตะเพื่อลงทะเบียน'} ${ic('chevR', 'ic-sm')}`;
    return `<button class="slot ${isMine ? 'mine' : ''} ${disabled ? '' : 'open'}" data-action="slot" data-slot="${esc(s.id)}" ${disabled ? 'disabled' : ''} aria-pressed="${isMine ? 'true' : 'false'}">
      <span class="time">${timeLabel(s)}</span>
      <span class="seats">${seats}</span>
      ${s.cap ? `<span class="bar"><i style="width:${pct}%"></i></span>` : ''}
      <span class="slot-cta">${cta}</span>
    </button>`;
  }

  function qrPanelHtml(a) {
    return `<h2 class="card-title" style="justify-content:center">${ic('qr')} QR Code ลงทะเบียน</h2>
      <p class="muted" style="margin:0;font-size:13.5px">สแกนเพื่อเปิดหน้าลงทะเบียนกิจกรรมนี้ เหมาะสำหรับติดประกาศหรือส่งต่อ</p>
      <div class="qr-frame"><canvas id="qr-canvas" width="600" height="600" aria-label="QR Code"></canvas></div>
      <div class="qr-url">${esc(actUrl(a.id))}</div>
      <div class="qr-actions">
        <button class="btn btn-primary full" data-action="downloadQr">${ic('download')} ดาวน์โหลด QR (PNG HD)</button>
        <button class="btn btn-ghost" data-action="poster">${ic('image')} โปสเตอร์</button>
        <button class="btn btn-ghost" data-action="copyLink">${ic('copy')} คัดลอกลิงก์</button>
        ${navigator.share ? `<button class="btn btn-ghost full" data-action="share">${ic('share')} แชร์</button>` : ''}
        ${a.requireCheckIn && state.user && state.user.isAdmin ? `<button class="btn btn-ghost full" data-action="admCiQr" data-id="${esc(a.id)}">${ic('scan')} QR เช็คอินหน้างาน (แอดมิน)</button>` : ''}
      </div>`;
  }

  async function onSlot(btn) {
    const a = state.current;
    if (!a) return;
    const slotId = btn.dataset.slot;
    const s = slotOf(a, slotId);
    if (!state.token) { state.returnTo = location.hash; toast('กรุณาเข้าสู่ระบบก่อนลงทะเบียน (ผู้ใช้ใหม่: สมัครและรอผู้ดูแลอนุมัติครั้งแรกก่อน)'); go('login'); return; }
    if (a.myReg && String(a.myReg.slotId) === String(slotId)) return;
    if (a.myReg) {
      const old = slotOf(a, a.myReg.slotId);
      const ok = await confirmModal('เปลี่ยนรอบ?', `ย้ายจาก <b>${old ? fmtDShort(old.date) + ' ' + timeLabel(old) : 'รอบเดิม'}</b><br>ไปเป็น <b>${fmtDShort(s.date)} ${timeLabel(s)}</b>`, 'ยืนยันเปลี่ยนรอบ');
      if (!ok) return;
    }
    btn.classList.add('loading');
    btn.insertAdjacentHTML('beforeend', '<span class="spinner" style="position:absolute;right:12px;bottom:12px;width:18px;height:18px;color:var(--brand-600);z-index:1"></span>');
    try {
      const res = await api('register', { activityId: a.id, slotId });
      putAct(res.activity);
      state.history = null;
      document.getElementById('slot-card').innerHTML = slotCardHtml(res.activity);
      successModal(res.activity, slotOf(res.activity, slotId), res.moved);
    } catch (e) {
      toast(e.message, 'err');
      btn.classList.remove('loading');
      const sp = btn.querySelector('.spinner'); if (sp) sp.remove();
      if (/เต็ม|ผ่านไปแล้ว/.test(e.message)) renderDetail(a.id);
    }
  }

  async function onCancel() {
    const a = state.current;
    const s = slotOf(a, a.myReg.slotId);
    const ok = await confirmModal('ยกเลิกการลงทะเบียน?', `${esc(a.name)}<br><b>${s ? fmtDLong(s.date) + ' · ' + timeLabel(s) : ''}</b>`, 'ยืนยันยกเลิก', true);
    if (!ok) return;
    try {
      const res = await api('cancel', { activityId: a.id });
      putAct(res.activity); state.history = null;
      document.getElementById('slot-card').innerHTML = slotCardHtml(res.activity);
      toast('ยกเลิกการลงทะเบียนแล้ว', 'ok');
    } catch (e) { toast(e.message, 'err'); }
  }

  function successModal(a, s, moved) {
    openModal(`
      <div style="text-align:center">
        <div class="success-ic">${ic('check')}</div>
        <h3>${moved ? 'เปลี่ยนรอบเรียบร้อย' : (a.myReg && a.myReg.pendingApproval ? 'ลงทะเบียนแล้ว — รออนุมัติ' : 'ลงทะเบียนสำเร็จ!')}</h3>
        <p style="margin:6px 0 0"><b>${esc(a.name)}</b></p>
        <p class="muted" style="margin:6px 0 0">${s ? `${fmtDLong(s.date)}<br>${timeLabel(s)}` : ''}${a.location ? `<br>${esc(a.location)}` : ''}</p>
        ${a.myReg && a.myReg.pendingApproval ? `<div class="tip warn" style="text-align:left">${ic('clock')}<div><b>ลงทะเบียนครั้งแรก — รอผู้ดูแลระบบอนุมัติ</b><br>
          บันทึกการลงทะเบียนของคุณแล้ว และจะยืนยันเมื่อผู้ดูแลอนุมัติบัญชี${state.user && state.user.email ? ` ระบบจะแจ้งผลไปที่ <b>${esc(state.user.email)}</b>` : ''}
          · หากไม่อนุมัติ การลงทะเบียนนี้จะถูกยกเลิก</div></div>` : ''}
        ${a.requireCheckIn ? `<div class="tip checkin-note" style="text-align:left">${ic('scan')}<div><b>การเข้าร่วมกิจกรรมจะสำเร็จ เมื่อท่านเช็คอินหน้างาน</b><br>
          วันงานให้สแกน QR เช็คอินที่จุดลงทะเบียน แล้ว${checkinHowHtml()}</div></div>` : ''}
        <div style="display:grid;gap:8px;margin-top:20px">
          <button class="btn btn-primary" data-action="ics">${ic('plusCal')} เพิ่มลงปฏิทิน</button>
          <a class="btn btn-ghost" href="#/history">${ic('history')} ดูประวัติของฉัน</a>
          <button class="btn btn-ghost" data-action="closeModal">ปิด</button>
        </div>
      </div>`);
  }

  function downloadIcs() {
    const a = state.current; if (!a || !a.myReg) return;
    const s = slotOf(a, a.myReg.slotId); if (!s) return;
    const d = s.date.replace(/-/g, '');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Green Somdej//Activity//TH', 'BEGIN:VEVENT',
      `UID:${a.id}-${s.id}@green-somdej`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`];
    if (s.start) {
      lines.push(`DTSTART:${d}T${s.start.replace(':', '')}00`, `DTEND:${d}T${s.end.replace(':', '')}00`);
    } else {
      const nd = parseD(s.date); nd.setDate(nd.getDate() + 1);
      lines.push(`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${nd.getFullYear()}${pad(nd.getMonth() + 1)}${pad(nd.getDate())}`);
    }
    const icsEsc = (v) => String(v || '').replace(/[\\;,]/g, (m) => '\\' + m).replace(/\n/g, '\\n');
    lines.push(`SUMMARY:${icsEsc(a.name)}`, `LOCATION:${icsEsc(a.location)}`, `DESCRIPTION:${icsEsc(actUrl(a.id))}`,
      'BEGIN:VALARM', 'TRIGGER:-PT1H', 'ACTION:DISPLAY', 'DESCRIPTION:Reminder', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR');
    saveBlob(new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' }), `${safeFile(a.name)}.ics`);
  }

  /* ============================== QR ============================== */
  const logoImg = new Image();
  const logoReady = new Promise((res) => { logoImg.onload = res; logoImg.onerror = res; });
  logoImg.src = 'icons/icon-512.png';

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  /** วาด QR ลงแคนวาส ความละเอียดสูง (ค่าเริ่มต้น 1200px) พร้อมโลโก้ตรงกลาง */
  function renderQR(canvas, text, size) {
    if (!window.qrcode) throw new Error('โหลดตัวสร้าง QR ไม่สำเร็จ');
    const q = window.qrcode(0, 'H'); q.addData(text); q.make();
    const n = q.getModuleCount(); const quiet = 3;
    const cell = Math.max(2, Math.floor(size / (n + quiet * 2)));
    const dim = cell * (n + quiet * 2);
    canvas.width = dim; canvas.height = dim;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, dim, dim);
    ctx.fillStyle = '#053b33';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (q.isDark(r, c)) ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
    }
    if (logoImg.naturalWidth) {
      const lg = Math.round(n * 0.2) * cell; const x = Math.round((dim - lg) / 2); const padL = cell;
      ctx.fillStyle = '#fff'; roundRect(ctx, x - padL, x - padL, lg + padL * 2, lg + padL * 2, lg * 0.28); ctx.fill();
      ctx.save(); roundRect(ctx, x, x, lg, lg, lg * 0.24); ctx.clip(); ctx.drawImage(logoImg, x, x, lg, lg); ctx.restore();
    }
    return canvas;
  }
  async function drawQRInto(canvas, text) {
    if (!canvas) return;
    await logoReady;
    try { renderQR(canvas, text, 1200); } catch (e) { toast(e.message, 'err'); }
  }

  function saveBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  const canvasToBlob = (c) => new Promise((res) => c.toBlob(res, 'image/png'));

  async function downloadQr(a) {
    await logoReady;
    const c = renderQR(document.createElement('canvas'), actUrl(a.id), 1600);
    saveBlob(await canvasToBlob(c), `QR_${safeFile(a.name)}.png`);
    toast('ดาวน์โหลด QR Code แล้ว', 'ok');
  }

  function wrapText(ctx, text, maxW) {
    let tokens;
    if (window.Intl && Intl.Segmenter) tokens = Array.from(new Intl.Segmenter('th', { granularity: 'word' }).segment(text), (s) => s.segment);
    else tokens = Array.from(text);
    const lines = []; let line = '';
    tokens.forEach((tk) => {
      const test = line + tk;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line.trim()); line = tk.trimStart(); } else line = test;
    });
    if (line.trim()) lines.push(line.trim());
    return lines;
  }

  /* ===================== โปสเตอร์ประชาสัมพันธ์ ===================== */
  // พรีเซ็นเตอร์: น้องลีลาวดี (เปลี่ยนรูปได้ที่ docs/mascot/)
  const MASCOT_SRC = CONFIG.MASCOT_URL || 'mascot/leelawadee-main.jpg';
  const MASCOT_MSG = 'มาร่วมกิจกรรม\nด้วยกันนะคะ!';
  const mascotImg = new Image();
  const mascotReady = new Promise((res) => { mascotImg.onload = res; mascotImg.onerror = res; });
  mascotImg.src = MASCOT_SRC;
  const PF = '"IBM Plex Sans Thai", "Noto Sans Thai", sans-serif';

  async function posterAssets() {
    await Promise.all([logoReady, mascotReady]);
    try { await Promise.all([400, 500, 600, 700].map((w) => document.fonts.load(`${w} 40px ${PF}`))); } catch (e) { /* ignore */ }
  }

  const circle = (ctx, x, y, r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };

  /** ดอกลีลาวดีเล็กๆ สำหรับตกแต่ง */
  function plumeria(ctx, x, y, r, rot, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.globalAlpha = alpha == null ? 1 : alpha;
    for (let i = 0; i < 5; i++) {
      ctx.save(); ctx.rotate((i * Math.PI * 2) / 5);
      const g = ctx.createLinearGradient(0, 0, 0, -r);
      g.addColorStop(0, '#ffd43b'); g.addColorStop(0.45, '#fff8dc'); g.addColorStop(1, '#ffffff');
      ctx.fillStyle = g; ctx.strokeStyle = 'rgba(214,170,40,.45)'; ctx.lineWidth = Math.max(1, r * 0.03);
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-r * 0.45, -r * 0.2, -r * 0.55, -r * 0.85, -r * 0.1, -r);
      ctx.bezierCurveTo(r * 0.3, -r * 1.05, r * 0.4, -r * 0.45, 0, 0);
      ctx.fill(); ctx.stroke(); ctx.restore();
    }
    circle(ctx, 0, 0, r * 0.14, '#f5b700');
    ctx.restore();
  }

  function leafShape(ctx, x, y, s, rot, color) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, 40);
    ctx.bezierCurveTo(-30, 12, -22, -28, 0, -40); ctx.bezierCurveTo(22, -28, 30, 12, 0, 40); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 34); ctx.lineTo(0, -32); ctx.stroke();
    ctx.restore();
  }

  function shadowed(ctx, blur, offY, color, fn) {
    ctx.save(); ctx.shadowColor = color || 'rgba(5,59,51,.22)'; ctx.shadowBlur = blur; ctx.shadowOffsetY = offY; fn(); ctx.restore();
  }

  /** รูปน้องลีลาวดีในกรอบมุมโค้ง พร้อมขอบขาว */
  function drawMascotCard(ctx, x, y, w, h, r) {
    shadowed(ctx, 40, 16, 'rgba(5,59,51,.28)', () => { ctx.fillStyle = '#fff'; roundRect(ctx, x - 10, y - 10, w + 20, h + 20, r + 10); ctx.fill(); });
    ctx.save(); roundRect(ctx, x, y, w, h, r); ctx.clip();
    if (mascotImg.naturalWidth) {
      const ir = mascotImg.naturalWidth / mascotImg.naturalHeight, br = w / h;
      let sw = mascotImg.naturalWidth, sh = mascotImg.naturalHeight, sx = 0, sy = 0;
      if (ir > br) { sw = sh * br; sx = (mascotImg.naturalWidth - sw) / 2; } else { sh = sw / br; }
      ctx.drawImage(mascotImg, sx, sy, sw, sh, x, y, w, h);
    } else {
      const g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, '#dff7ec'); g.addColorStop(1, '#b8ebd6');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h); plumeria(ctx, x + w / 2, y + h / 2, Math.min(w, h) * 0.3, 0.2);
    }
    ctx.restore();
  }

  /** กล่องคำพูดของพรีเซ็นเตอร์ (หางชี้ไปที่ tx,ty) */
  function speechBubble(ctx, x, y, w, h, tx, ty, text, size) {
    shadowed(ctx, 24, 10, 'rgba(5,59,51,.22)', () => {
      ctx.fillStyle = '#fff'; roundRect(ctx, x, y, w, h, h * 0.3); ctx.fill();
      const bx = Math.min(Math.max(tx, x + 50), x + w - 50);
      ctx.beginPath(); ctx.moveTo(bx - 26, y + h - 2); ctx.lineTo(tx, ty); ctx.lineTo(bx + 26, y + h - 2); ctx.closePath(); ctx.fill();
    });
    ctx.strokeStyle = '#34c79a'; ctx.lineWidth = 4; roundRect(ctx, x + 8, y + 8, w - 16, h - 16, h * 0.26); ctx.stroke();
    ctx.fillStyle = '#0b6b55'; ctx.font = `700 ${size}px ${PF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lines = [];
    String(text || '').split('\n').forEach((ln) => wrapText(ctx, ln, w - 60).forEach((l) => lines.push(l)));
    const shown = lines.slice(0, 3); const lh = size * 1.3;
    shown.forEach((l, i) => ctx.fillText(l, x + w / 2, y + h / 2 + (i - (shown.length - 1) / 2) * lh));
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }

  function pill(ctx, x, y, text, size, bg, fg) {
    ctx.font = `600 ${size}px ${PF}`;
    const w = ctx.measureText(text).width + size * 1.6, h = size * 1.9;
    ctx.fillStyle = bg; roundRect(ctx, x, y, w, h, h / 2); ctx.fill();
    ctx.fillStyle = fg; ctx.textBaseline = 'middle'; ctx.fillText(text, x + size * 0.8, y + h / 2 + 1); ctx.textBaseline = 'alphabetic';
    return w;
  }

  function inviteText(a) {
    const t = (a.type || '').trim();
    if (!t || t === 'อื่นๆ') return 'ขอเชิญร่วมกิจกรรม';
    return 'ขอเชิญร่วม' + (t.startsWith('กิจกรรม') ? t : 'กิจกรรม' + t);
  }

  function slotLines(a, max) {
    if (a.slots.length <= max) return a.slots.map((s) => `${fmtDShort(s.date)} · ${timeLabel(s)}`);
    const days = new Set(a.slots.map((s) => s.date)).size;
    return [`${a.slots.length} รอบ ใน ${days} วัน — เลือกรอบที่สะดวกได้`];
  }

  function drawLogoHeader(ctx, x, y, s, dark) {
    if (logoImg.naturalWidth) { ctx.save(); roundRect(ctx, x, y, s, s, s * 0.26); ctx.clip(); ctx.drawImage(logoImg, x, y, s, s); ctx.restore(); }
    ctx.fillStyle = dark ? '#053b33' : '#fff';
    ctx.font = `700 ${s * 0.5}px ${PF}`; ctx.fillText('Green Somdej', x + s * 1.22, y + s * 0.5);
    ctx.fillStyle = dark ? '#5b6b66' : 'rgba(255,255,255,.85)';
    ctx.font = `500 ${s * 0.27}px ${PF}`; ctx.fillText('ร่วมสร้างโรงพยาบาลสีเขียวไปด้วยกัน', x + s * 1.22, y + s * 0.92);
  }

  /** โปสเตอร์แนวตั้ง A4 (1240×1754 ≈ 150dpi) สำหรับพิมพ์ติดบอร์ด */
  function posterA4(a, msg) {
    const W = 1240, H = 1754;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, W * 0.4, H);
    bg.addColorStop(0, '#e6fbf1'); bg.addColorStop(0.5, '#f4fcff'); bg.addColorStop(1, '#e3f7ec');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    circle(ctx, W - 60, 120, 300, 'rgba(52,199,154,.16)');
    circle(ctx, 40, 1080, 220, 'rgba(14,165,233,.08)');
    circle(ctx, W - 40, 1180, 170, 'rgba(245,183,0,.10)');
    leafShape(ctx, 1150, 420, 1.3, 0.6, 'rgba(16,163,127,.18)');
    leafShape(ctx, 60, 760, 1.1, -0.5, 'rgba(16,163,127,.14)');
    plumeria(ctx, 1150, 300, 46, 0.3, 0.9);
    plumeria(ctx, 1080, 360, 28, 1.1, 0.8);
    plumeria(ctx, 90, 1180, 34, 0.7, 0.75);

    drawLogoHeader(ctx, 70, 60, 92, true);
    pill(ctx, 70, 196, inviteText(a), 30, '#0e8a6a', '#fff');

    ctx.fillStyle = '#053b33'; ctx.font = `700 76px ${PF}`;
    const title = wrapText(ctx, a.name, W - 160).slice(0, 3);
    title.forEach((l, i) => ctx.fillText(l, 70, 360 + i * 96));
    const titleEnd = 360 + (title.length - 1) * 96 + 30;

    // แถวพรีเซ็นเตอร์ + รายละเอียด
    const bottomY = 1236, heroH = 600;
    const heroY = Math.round(titleEnd + Math.max(30, (bottomY - titleEnd - heroH) / 2));
    const mW = 430, mH = 520, mX = W - 70 - mW, mY = heroY + 80;
    drawMascotCard(ctx, mX, mY, mW, mH, 40);
    speechBubble(ctx, mX - 120, heroY - 30, 400, 120, mX + 120, mY + 40, msg, 36);
    ctx.font = `600 22px ${PF}`;
    pill(ctx, mX + 20, mY + mH - 64, 'น้องลีลาวดี ชวนมาร่วมกิจกรรม', 22, 'rgba(5,59,51,.78)', '#fff');

    // การ์ดรายละเอียด
    const cX = 70, cY = heroY + 110, cW = mX - 120 - 40 - cX + 80, cH = heroH - 110;
    shadowed(ctx, 40, 14, 'rgba(5,59,51,.14)', () => { ctx.fillStyle = '#fff'; roundRect(ctx, cX, cY, cW, cH, 36); ctx.fill(); });
    let y = cY + 74;
    const row = (label, lines, color) => {
      circle(ctx, cX + 48, y - 10, 12, color);
      ctx.fillStyle = '#5b6b66'; ctx.font = `600 26px ${PF}`; ctx.fillText(label, cX + 76, y);
      y += 46; ctx.fillStyle = '#0d1f1a'; ctx.font = `600 32px ${PF}`;
      lines.forEach((l) => wrapText(ctx, l, cW - 110).slice(0, 2).forEach((ln) => { ctx.fillText(ln, cX + 76, y); y += 44; }));
      y += 18;
    };
    row('วันที่จัดกิจกรรม', [dateRange(a)], '#10a37f');
    row('รอบเวลา', slotLines(a, 3), '#0ea5e9');
    if (a.location && y < cY + cH - 90) row('สถานที่', [a.location], '#f59e0b');
    if (a.description && y < cY + cH - 60) {
      ctx.strokeStyle = '#e3ece8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cX + 40, y - 14); ctx.lineTo(cX + cW - 40, y - 14); ctx.stroke();
      y += 22; ctx.fillStyle = '#5b6b66'; ctx.font = `400 26px ${PF}`;
      const maxL = Math.max(1, Math.floor((cY + cH - 30 - y) / 38) + 1);
      const dl = wrapText(ctx, a.description.replace(/\s+/g, ' '), cW - 80);
      dl.slice(0, maxL).forEach((l, i) => ctx.fillText(i === maxL - 1 && dl.length > maxL ? l.replace(/.{0,2}$/, '…') : l, cX + 40, y + i * 38));
    }

    // กล่อง QR + 3 ขั้นตอน
    const qX = 70, qY = bottomY + 10, qW = W - 140, qH = 390;
    shadowed(ctx, 50, 18, 'rgba(5,59,51,.18)', () => { ctx.fillStyle = '#fff'; roundRect(ctx, qX, qY, qW, qH, 40); ctx.fill(); });
    ctx.fillStyle = '#053b33'; ctx.font = `700 40px ${PF}`; ctx.fillText('ลงทะเบียนง่ายๆ ใน 3 ขั้นตอน', qX + 50, qY + 82);
    ['สแกน QR Code ด้วยกล้องมือถือ', 'เข้าสู่ระบบ (รหัสพนักงาน หรืออีเมล)', 'แตะเลือกวันและเวลา = เสร็จเรียบร้อย!'].forEach((t, i) => {
      const sy = qY + 160 + i * 74;
      circle(ctx, qX + 76, sy - 11, 26, ['#10a37f', '#0ea5e9', '#f59e0b'][i]);
      ctx.fillStyle = '#fff'; ctx.font = `700 28px ${PF}`; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), qX + 76, sy - 1); ctx.textAlign = 'left';
      ctx.fillStyle = '#0d1f1a'; ctx.font = `500 31px ${PF}`; ctx.fillText(t, qX + 122, sy);
    });
    const qs = 320, qx = qX + qW - qs - 40, qy = qY + 36;
    const g2 = ctx.createLinearGradient(qx, qy, qx + qs, qy + qs); g2.addColorStop(0, '#34c79a'); g2.addColorStop(1, '#0e8a6a');
    ctx.fillStyle = g2; roundRect(ctx, qx - 14, qy - 14, qs + 28, qs + 28, 30); ctx.fill();
    ctx.fillStyle = '#fff'; roundRect(ctx, qx - 4, qy - 4, qs + 8, qs + 8, 22); ctx.fill();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(renderQR(document.createElement('canvas'), actUrl(a.id), 1200), qx, qy, qs, qs);
    ctx.imageSmoothingEnabled = true;
    pill(ctx, qx + qs / 2 - 92, qY - 30, 'สแกนเลย!', 30, '#f59e0b', '#fff');

    // แถบท้าย
    const fg = ctx.createLinearGradient(0, H - 100, W, H); fg.addColorStop(0, '#053b33'); fg.addColorStop(1, '#0e8a6a');
    ctx.fillStyle = fg; ctx.fillRect(0, H - 96, W, 96);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = `600 26px ${PF}`;
    ctx.fillText('Green Somdej · ลงทะเบียนและดูประวัติกิจกรรมสิ่งแวดล้อมของคุณ', W / 2, H - 54);
    ctx.globalAlpha = 0.7; ctx.font = `400 19px ${PF}`; ctx.fillText(actUrl(a.id), W / 2, H - 22); ctx.globalAlpha = 1; ctx.textAlign = 'left';
    return c;
  }

  /** โปสเตอร์สี่เหลี่ยมจัตุรัส (1080×1080) สำหรับ LINE / Facebook */
  function posterSquare(a, msg) {
    const W = 1080, H = 1080;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#053b33'); bg.addColorStop(0.55, '#0e8a6a'); bg.addColorStop(1, '#0891b2');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    circle(ctx, W - 40, 60, 260, 'rgba(255,255,255,.08)');
    circle(ctx, 120, H - 40, 220, 'rgba(255,255,255,.06)');
    plumeria(ctx, W - 110, 120, 50, 0.4, 0.95);
    plumeria(ctx, W - 190, 190, 26, 1.2, 0.85);
    leafShape(ctx, W - 60, 300, 1, 0.5, 'rgba(255,255,255,.14)');

    drawLogoHeader(ctx, 56, 48, 76, false);
    pill(ctx, 56, 156, inviteText(a), 26, 'rgba(255,255,255,.18)', '#fff');

    ctx.fillStyle = '#fff'; ctx.font = `700 62px ${PF}`;
    const title = wrapText(ctx, a.name, W - 112).slice(0, 2);
    title.forEach((l, i) => ctx.fillText(l, 56, 290 + i * 78));
    let y = 290 + (title.length - 1) * 78 + 66;
    ctx.font = `500 30px ${PF}`; ctx.fillStyle = 'rgba(255,255,255,.95)';
    const info = [`วันที่  ${dateRange(a)}`].concat(slotLines(a, 2).map((s) => `เวลา  ${s}`));
    if (a.location) info.push(`สถานที่  ${a.location}`);
    info.slice(0, 4).forEach((t) => { ctx.fillText(wrapText(ctx, t, W - 112)[0], 56, y); y += 46; });

    const mW = 330, mH = 400, mX = 56, mY = H - mH - 56;
    drawMascotCard(ctx, mX, mY, mW, mH, 34);
    speechBubble(ctx, mX + mW - 20, mY - 10, 300, 112, mX + mW - 40, mY + 110, msg, 30);

    const qs = 300, qx = W - qs - 76, qy = H - qs - 116;
    shadowed(ctx, 40, 14, 'rgba(0,0,0,.25)', () => { ctx.fillStyle = '#fff'; roundRect(ctx, qx - 24, qy - 24, qs + 48, qs + 104, 32); ctx.fill(); });
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(renderQR(document.createElement('canvas'), actUrl(a.id), 1200), qx, qy, qs, qs);
    ctx.imageSmoothingEnabled = true;
    ctx.fillStyle = '#0b6b55'; ctx.font = `700 30px ${PF}`; ctx.textAlign = 'center';
    ctx.fillText('สแกนลงทะเบียน', qx + qs / 2, qy + qs + 54); ctx.textAlign = 'left';
    return c;
  }

  const POSTER_FORMATS = {
    a4: { label: 'A4 แนวตั้ง', sub: 'พิมพ์ติดบอร์ด', build: posterA4, suffix: 'A4' },
    square: { label: 'สี่เหลี่ยม', sub: 'LINE / Facebook', build: posterSquare, suffix: 'โซเชียล' }
  };
  const poster = { a: null, fmt: 'a4', msg: MASCOT_MSG, blob: null, url: null, timer: null };

  const PLAN_POSTER_FORMATS = {
    a4: { label: 'A4 แนวตั้ง', sub: 'พิมพ์ติดบอร์ด', build: planPosterA4, suffix: 'A4' },
    square: { label: 'สี่เหลี่ยม', sub: 'LINE / Facebook', build: planPosterSquare, suffix: 'โซเชียล' }
  };
  const posterFormats = () => (poster.a && poster.a.plan ? PLAN_POSTER_FORMATS : POSTER_FORMATS);

  async function openPosterModal(a) {
    poster.a = a; poster.blob = null;
    const FMT = posterFormats();
    openModal(`
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
        <div style="display:flex;gap:12px;align-items:center">
          <img src="mascot/leelawadee-wave.jpg" alt="" width="52" height="52" style="border-radius:50%;object-fit:cover;box-shadow:0 0 0 3px var(--brand-100)">
          <div><h3>${a.plan ? 'โปสเตอร์รวมกิจกรรม' : 'โปสเตอร์ประชาสัมพันธ์'}</h3><p class="muted" style="margin:0;font-size:13.5px">พรีเซ็นเตอร์: น้องลีลาวดี · ${a.plan ? `${esc(PLAN.title)} · ${a.all.length} กิจกรรมที่กำลังจะมาถึง` : esc(a.name)}</p></div>
        </div>
        <button class="icon-btn" data-action="closeModal" aria-label="ปิด">${ic('x')}</button>
      </div>
      <div class="poster-tools">
        ${a.plan ? planPosterPickHtml(a) : ''}
        <div class="seg" id="poster-seg">${Object.entries(FMT).map(([k, f]) =>
          `<button class="${poster.fmt === k ? 'on' : ''}" data-action="posterFmt" data-v="${k}">${f.label} <span class="muted">· ${f.sub}</span></button>`).join('')}</div>
        <div class="field" style="margin:0">
          <label for="poster-msg">คำพูดของน้องลีลาวดี</label>
          <textarea class="input" id="poster-msg" rows="2" maxlength="60" style="resize:none">${esc(poster.msg)}</textarea>
        </div>
      </div>
      <div class="poster-preview" id="poster-preview"><span class="spinner" style="color:var(--brand-500)"></span></div>
      <div class="qr-actions" style="margin-top:14px">
        <button class="btn btn-primary ${navigator.canShare ? '' : 'full'}" data-action="posterDownload">${ic('download')} ดาวน์โหลดโปสเตอร์ (PNG)</button>
        ${navigator.canShare ? `<button class="btn btn-ghost" data-action="posterShare">${ic('share')} แชร์ไป LINE / อื่นๆ</button>` : ''}
      </div>`, 'wide');
    document.getElementById('poster-msg').addEventListener('input', (e) => {
      poster.msg = e.target.value;
      clearTimeout(poster.timer); poster.timer = setTimeout(renderPosterPreview, 450);
    });
    const pl = document.getElementById('pp-list');
    if (pl) pl.addEventListener('change', () => {
      a.sel = Array.from(pl.querySelectorAll('input:checked')).map((x) => Number(x.value));
      clearTimeout(poster.timer); poster.timer = setTimeout(renderPosterPreview, 250);
    });
    renderPosterPreview();
  }

  async function renderPosterPreview() {
    const box = document.getElementById('poster-preview');
    if (!box || !poster.a) return;
    box.classList.add('busy');
    await posterAssets();
    try {
      if (poster.a.plan && !poster.a.sel.length) throw new Error('กรุณาเลือกกิจกรรมอย่างน้อย 1 รายการ');
      const canvas = posterFormats()[poster.fmt].build(poster.a, poster.msg.trim() || MASCOT_MSG);
      poster.blob = await canvasToBlob(canvas);
      if (poster.url) URL.revokeObjectURL(poster.url);
      poster.url = URL.createObjectURL(poster.blob);
      if (!document.body.contains(box)) return;
      box.innerHTML = `<img src="${poster.url}" alt="ตัวอย่างโปสเตอร์" class="${poster.fmt}">`;
    } catch (e) {
      poster.blob = null;
      box.innerHTML = `<p class="muted">${esc(e.message)}</p>`;
    }
    box.classList.remove('busy');
  }

  const posterFileName = () => poster.a.plan ? `โปสเตอร์รวมกิจกรรม_ปีงบ${FY.be}_${posterFormats()[poster.fmt].suffix}.png`
    : `โปสเตอร์_${POSTER_FORMATS[poster.fmt].suffix}_${safeFile(poster.a.name)}.png`;

  function openQrModal(a) {
    openModal(`
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
        <div><h3>QR Code ลงทะเบียน</h3><p class="muted" style="margin:2px 0 0;font-size:14px">${esc(a.name)}</p></div>
        <button class="icon-btn" data-action="closeModal" aria-label="ปิด">${ic('x')}</button>
      </div>
      <div class="qr-frame"><canvas id="qr-modal-canvas" width="600" height="600"></canvas></div>
      <div class="qr-url" style="text-align:center">${esc(actUrl(a.id))}</div>
      <div class="qr-actions">
        <button class="btn btn-primary full" data-action="downloadQr" data-id="${esc(a.id)}">${ic('download')} ดาวน์โหลด QR (PNG HD)</button>
        <button class="btn btn-ghost" data-action="poster" data-id="${esc(a.id)}">${ic('image')} โปสเตอร์</button>
        <button class="btn btn-ghost" data-action="copyLink" data-id="${esc(a.id)}">${ic('copy')} คัดลอกลิงก์</button>
      </div>`);
    drawQRInto(document.getElementById('qr-modal-canvas'), actUrl(a.id));
  }

  /* ============================ HISTORY ============================ */
  async function renderHistory() {
    view.innerHTML = `<h1 class="page-title">ประวัติการเข้าร่วมกิจกรรม</h1><p class="page-sub">${esc(state.user.name)} · ${esc(state.user.deptName || '')}</p>
      <div class="stats" style="margin-top:20px">${Array.from({ length: 4 }).map(() => '<div class="skeleton" style="height:86px"></div>').join('')}</div>
      <div class="skeleton" style="height:300px;margin-top:20px"></div>`;
    const h = await loadHistory(true);
    if (state.route !== 'history') return;
    const st = h.stats;
    const counts = { all: h.items.length, upcoming: 0, attended: 0, missed: 0 };
    h.items.forEach((i) => { counts[i.status] = (counts[i.status] || 0) + 1; });
    const typeEntries = Object.entries(st.byType || {}).sort((x, y) => y[1] - x[1]);
    const maxType = Math.max(1, ...typeEntries.map((e) => e[1]));

    const draw = () => {
      const f = state.histFilter;
      const list = h.items.filter((i) => f === 'all' || i.status === f);
      document.getElementById('hist-seg').innerHTML = [['all', 'ทั้งหมด'], ['upcoming', 'กำลังจะมาถึง'], ['attended', 'เข้าร่วมแล้ว'], ['missed', 'ไม่ได้เช็คอิน']]
        .filter(([k]) => k === 'all' || counts[k])
        .map(([k, l]) => `<button class="${f === k ? 'on' : ''}" data-action="filterHist" data-v="${k}">${l} <span class="muted">${counts[k] || 0}</span></button>`).join('');
      document.getElementById('hist-list').innerHTML = list.length ? list.map(tlItemHtml).join('')
        : emptyHtml('history', 'ยังไม่มีประวัติในหมวดนี้', 'เริ่มลงทะเบียนกิจกรรมแรกของคุณได้เลย', '<a class="btn btn-primary" href="#/activities">ดูกิจกรรม</a>');
    };

    view.innerHTML = `
      <div class="section-head" style="align-items:center;flex-wrap:wrap">
        <div><h1 class="page-title">ประวัติการเข้าร่วมกิจกรรม</h1><p class="page-sub">${esc(h.user.name)} · ${esc(h.user.deptName || '')}${isExternalUser(h.user) ? '' : ` · รหัส ${esc(h.user.employeeId)}`}</p></div>
        <a class="btn btn-primary" href="#/activities">${ic('calendar')} ลงทะเบียนกิจกรรมเพิ่ม</a>
      </div>
      <div class="stats" style="margin-top:12px">
        <div class="stat"><span class="si si-green">${ic('award')}</span><div><b>${st.attended}</b><span>เข้าร่วมแล้ว</span></div></div>
        <div class="stat"><span class="si si-blue">${ic('calCheck')}</span><div><b>${st.thisYear}</b><span>เข้าร่วมปี ${new Date().getFullYear() + 543}</span></div></div>
        <div class="stat"><span class="si si-amber">${ic('clock')}</span><div><b>${st.upcoming}</b><span>กำลังจะมาถึง</span></div></div>
        <div class="stat"><span class="si si-violet">${ic('history')}</span><div><b>${st.total}</b><span>ลงทะเบียนทั้งหมด</span></div></div>
      </div>
      <div class="detail-grid hist-grid">
        <section>
          <div class="seg" id="hist-seg"></div>
          <div class="timeline" id="hist-list"></div>
        </section>
        <aside class="card card-pad">
          <h2 class="card-title">${ic('leaf')} ตามประเภทกิจกรรม</h2>
          ${typeEntries.length ? `<div class="type-bars">${typeEntries.map(([t, n]) => `
            <div class="type-bar"><span>${esc(t)}</span><span class="track"><i style="width:${Math.round(n / maxType * 100)}%;background:${typeInfo(t).color}"></i></span><b>${n}</b></div>`).join('')}</div>`
            : '<p class="muted" style="font-size:13.5px">ยังไม่มีกิจกรรมที่เข้าร่วมแล้ว</p>'}
          <div class="tip" style="margin-top:18px">${ic('info')}<div>${isExternalUser(h.user) ? 'รวมกิจกรรมที่ลงทะเบียนผ่านแอปนี้ด้วยบัญชีของคุณ' : 'รวมกิจกรรมที่ลงทะเบียนผ่านแอปนี้ หน้าเว็บเดิม และการลงทะเบียนหน้างาน โดยอ้างอิงรหัสพนักงาน'}</div></div>
        </aside>
      </div>`;
    draw();
    state.redrawHist = draw;
  }

  function tlItemHtml(i) {
    const t = typeInfo(i.type); const d = parseD(i.date);
    const pill = i.pendingApproval && !i.checkedIn ? '<span class="pill pill-warn">รอผู้ดูแลอนุมัติ</span>'
      : i.status === 'upcoming' ? `<span class="pill pill-info">${relDay(i.date) || 'ลงทะเบียนแล้ว'}</span>`
      : i.status === 'missed' ? '<span class="pill pill-bad">ไม่ได้เช็คอิน</span>'
      : `<span class="pill pill-ok">${ic('check', 'ic-sm')} ${i.checkedIn ? 'เช็คอินแล้ว' : 'เข้าร่วมแล้ว'}</span>`;
    const time = i.start ? `${i.start}–${i.end} น.` : (i.slotLabel && /\d{2}:\d{2}/.test(i.slotLabel) ? i.slotLabel.replace(/^\S+\s/, '') : '');
    return `<div class="tl-item" data-action="open" data-id="${esc(i.activityId)}">
      <div class="tl-date ${t.cls}"><b>${d ? d.getDate() : '-'}</b><span>${d ? MON[d.getMonth()] + ' ' + String(d.getFullYear() + 543).slice(2) : ''}</span></div>
      <div class="tl-main"><h4>${esc(i.activityName)}</h4>
        <div class="meta">${ic(t.icon, 'ic-sm')}<span>${esc(i.type || 'กิจกรรม')}</span>${time ? ` · ${ic('clock', 'ic-sm')}<span>${esc(time)}</span>` : ''}${i.location ? ` · ${ic('pin', 'ic-sm')}<span>${esc(i.location)}</span>` : ''}</div>
      </div>
      <div class="tl-side">${pill}
        ${i.evalUrl && i.status === 'attended' ? `<a class="btn btn-ghost btn-sm" href="${esc(i.evalUrl)}" target="_blank" rel="noopener" data-stop="1">${ic('star', 'ic-sm')} ประเมิน</a>` : ''}
      </div>
    </div>`;
  }

  /* ============================= ADMIN ============================= */
  const adm = { data: null, filter: 'upcoming', q: '', reg: null, regFilter: 'all', regSlot: 'all', regQ: '', ci: null };
  const statHtml = (icon, cls, n, label) => `<div class="stat"><span class="si ${cls}">${ic(icon)}</span><div><b>${n}</b><span>${label}</span></div></div>`;

  async function loadAdmin(force) {
    if (adm.data && !force) return adm.data;
    adm.data = await api('adminOverview');
    state.adminActs = adm.data.activities;
    return adm.data;
  }
  function putAdminAct(a) {
    if (!state.adminActs) return;
    const i = state.adminActs.findIndex((x) => x.id === a.id);
    if (i >= 0) state.adminActs[i] = Object.assign({}, state.adminActs[i], a); else state.adminActs.unshift(a);
  }

  function adminDenied() {
    view.innerHTML = emptyHtml('lock', 'สำหรับผู้ดูแลระบบเท่านั้น',
      `บัญชีที่เข้าสู่ระบบอยู่ (รหัสพนักงาน <b>${esc(state.user ? state.user.employeeId : '-')}</b>) ยังไม่มีสิทธิ์ผู้ดูแล<br>
       ให้เจ้าของระบบเพิ่มรหัสนี้ที่เมนู <b>"8) จัดการผู้ดูแลระบบ"</b> ใน Google Sheet แล้วกดปุ่มตรวจสอบอีกครั้ง`,
      '<button class="btn btn-primary" data-action="reload">ตรวจสอบสิทธิ์อีกครั้ง</button> <a class="btn btn-ghost" href="#/home">กลับหน้าแรก</a>');
  }

  async function renderAdmin(arg) {
    if (!state.user || !state.user.isAdmin) {
      // อาจเพิ่งได้รับสิทธิ์ — ตรวจสอบกับเซิร์ฟเวอร์อีกครั้ง
      view.innerHTML = '<div class="skeleton" style="height:140px"></div>';
      const u = await api('me');
      state.user = u; LS.set('gs_user', u); renderChrome();
      if (!u.isAdmin) { adminDenied(); return; }
    }
    try {
      const m = /^act\/(.+)$/.exec(arg || '');
      if (m) await renderAdminAct(m[1]); else await renderAdminHome();
    } catch (e) {
      if (e.code === 'FORBIDDEN') { state.user.isAdmin = false; LS.set('gs_user', state.user); renderChrome(); adminDenied(); return; }
      throw e;
    }
  }

  const adminHeadHtml = () => `
    <div class="section-head" style="align-items:center;flex-wrap:wrap">
      <div><span class="pill pill-info">${ic('shield', 'ic-sm')} ผู้ดูแลระบบ</span>
        <h1 class="page-title" style="margin-top:8px">จัดการกิจกรรม</h1>
        <p class="page-sub">เพิ่ม/แก้ไขกิจกรรม ดูรายชื่อผู้ลงทะเบียน เช็คอินแทน และดาวน์โหลด QR / โปสเตอร์</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-ghost" data-action="admPending">${ic('user')} ตรวจสอบบัญชีใหม่${adm.data && adm.data.stats.pendingUsers ? ` <span class="pill pill-warn" style="margin-left:4px">${adm.data.stats.pendingUsers}</span>` : ''}</button>
        <button class="btn btn-ghost" data-action="admUsers">${ic('users')} จัดการบัญชีผู้ใช้</button>
        <button class="btn btn-ghost btn-vis" data-action="admVis">${ic('eye')} กำหนดการมองเห็นกิจกรรม</button>
        <button class="btn btn-ghost" data-action="admAdmins">${ic('shield')} ผู้ดูแลระบบ</button>
        <button class="btn btn-primary" data-action="admNew">${ic('plus')} เพิ่มกิจกรรม</button>
      </div>
    </div>`;

  async function renderAdminHome() {
    view.innerHTML = `${adminHeadHtml()}<div class="stats" style="margin-top:12px">${Array.from({ length: 4 }).map(() => '<div class="skeleton" style="height:86px"></div>').join('')}</div>
      <div class="skeleton" style="height:360px;margin-top:20px"></div>`;
    const d = await loadAdmin(true);
    if (state.route !== 'admin') return;
    const st = d.stats; const by = Number(st.year) + 543;
    // กิจกรรมที่กำลังจะมาถึงแต่คนนอก/คนที่ยังไม่เข้าสู่ระบบมองไม่เห็นเลย → เตือนให้ตั้งค่า
    const hidden = d.activities.filter((a) => !a.isPast && !a.isPublic && (a.audience || ['staff']).length <= 1);
    view.innerHTML = `${adminHeadHtml()}
      ${hidden.length ? `<div class="tip warn vis-callout">${ic('eye')}<div><b>${hidden.length} กิจกรรมที่กำลังจะมาถึง เห็นได้เฉพาะพนักงานที่เข้าสู่ระบบ</b><br>
        คนที่ยังไม่เข้าสู่ระบบและบุคคลภายนอกจะเห็นว่า "ไม่มีกิจกรรมที่เปิด" — กดปุ่มเพื่อเลือกว่าจะให้กลุ่มใดเห็น หรือติ๊ก "สาธารณะ"</div>
        <button class="btn btn-primary btn-sm" data-action="admVis">${ic('eye', 'ic-sm')} กำหนดการมองเห็น</button></div>` : ''}
      <div class="stats" style="margin-top:12px">
        ${statHtml('calendar', 'si-green', st.activities, `กิจกรรมปี ${by}`)}
        ${statHtml('users', 'si-blue', st.registrations, `ลงทะเบียนปี ${by}`)}
        ${statHtml('check', 'si-amber', st.checkedIn, 'เช็คอินแล้ว')}
        ${statHtml('award', 'si-violet', st.people, 'ผู้เข้าร่วม (คน)')}
      </div>
      <div class="adm-toolbar">
        <div class="seg" id="adm-seg"></div>
        <div class="input-wrap adm-search">
          <input class="input" id="adm-search" placeholder="ค้นหาชื่อกิจกรรม / สถานที่" value="${esc(adm.q)}">
          <span class="search-ic">${ic('search', 'ic-sm')}</span>
        </div>
      </div>
      <div id="adm-list" class="adm-list"></div>`;
    const draw = () => {
      const acts = d.activities;
      const counts = { upcoming: acts.filter((a) => !a.isPast).length, past: acts.filter((a) => a.isPast).length, all: acts.length };
      document.getElementById('adm-seg').innerHTML = [['upcoming', 'กำลังจะมาถึง'], ['past', 'จัดไปแล้ว'], ['all', 'ทั้งหมด']]
        .map(([k, l]) => `<button class="${adm.filter === k ? 'on' : ''}" data-action="admFilter" data-v="${k}">${l} <span class="muted">${counts[k]}</span></button>`).join('');
      const q = adm.q.trim().toLowerCase();
      let list = acts.filter((a) => (adm.filter === 'all' || (adm.filter === 'past') === !!a.isPast) &&
        (!q || (a.name + ' ' + (a.location || '') + ' ' + (a.type || '')).toLowerCase().includes(q)));
      if (adm.filter === 'upcoming') list = list.slice().reverse();
      document.getElementById('adm-list').innerHTML = list.length ? list.map(admRowHtml).join('')
        : emptyHtml('calendar', 'ไม่พบกิจกรรม', adm.filter === 'upcoming' ? 'ยังไม่มีกิจกรรมที่กำลังจะมาถึง' : 'ลองเปลี่ยนตัวกรองหรือคำค้นหา',
          `<button class="btn btn-primary" data-action="admNew">${ic('plus')} เพิ่มกิจกรรม</button>`);
    };
    state.redrawAdmin = draw;
    draw();
    document.getElementById('adm-search').addEventListener('input', (e) => { adm.q = e.target.value; draw(); });
  }

  function admRowHtml(a) {
    const t = typeInfo(a.type);
    const d = parseD((a.slots[0] || {}).date || a.date);
    const id = esc(a.id);
    return `<div class="adm-act">
      <div class="tl-date ${t.cls}"><b>${d ? d.getDate() : '-'}</b><span>${d ? MON[d.getMonth()] + ' ' + String(d.getFullYear() + 543).slice(2) : ''}</span></div>
      <div class="adm-main" data-action="admOpen" data-id="${id}">
        <h4>${esc(a.name)}</h4>
        <div class="meta">${ic(t.icon, 'ic-sm')}<span>${esc(a.type || 'กิจกรรม')}</span> · ${ic('calendar', 'ic-sm')}<span>${dateRange(a)} · ${a.slots.length} รอบ</span></div>
        <div class="adm-nums">
          ${statusPill(a)}
          ${audienceHtml(a, 'admin')}
          <span>${ic('users', 'ic-sm')} ${seatsText(a)}</span>
          ${a.requireCheckIn || a.checkedInCount ? `<span>${ic('check', 'ic-sm')} เช็คอิน ${a.checkedInCount || 0}/${a.registeredCount}</span>` : ''}
          ${a.photoCount ? `<span class="ph-count">${ic('image', 'ic-sm')} ${a.photoCount} ภาพ</span>` : ''}
        </div>
      </div>
      <div class="adm-actions">
        <button class="btn btn-primary btn-sm" data-action="admOpen" data-id="${id}">${ic('users', 'ic-sm')} รายชื่อ</button>
        <button class="btn btn-ghost btn-sm" data-action="admDept" data-id="${id}">${ic('download', 'ic-sm')} หน่วยงาน</button>
        <button class="btn btn-ghost btn-sm" data-action="admPhotos" data-id="${id}">${ic('image', 'ic-sm')} ภาพ</button>
        <button class="btn btn-ghost btn-sm" data-action="admEdit" data-id="${id}">${ic('edit', 'ic-sm')} แก้ไข</button>
        <button class="btn btn-ghost btn-sm" data-action="admVisOne" data-id="${id}">${ic('eye', 'ic-sm')} การมองเห็น</button>
        <button class="btn btn-ghost btn-sm" data-action="qr" data-id="${id}">${ic('qr', 'ic-sm')} QR</button>
        <button class="btn btn-ghost btn-sm" data-action="poster" data-id="${id}">${ic('image', 'ic-sm')} โปสเตอร์</button>
      </div>
    </div>`;
  }

  /* ---------- รายชื่อผู้ลงทะเบียน ---------- */
  /* ---------- ใบลงทะเบียนหน้างาน (พิมพ์ A4 แนวนอน) v2.11 ----------
   * ตามแบบฟอร์มของงาน: ที่ | คำนำหน้า | ชื่อ-นามสกุล | ลายเซ็น | ตำแหน่ง | หน่วยงาน — หน้าละ 16 แถว
   * แยกหน้าตามหน่วยงาน (แถวที่เหลือให้คนในหน่วยงานนั้นมาเขียนเพิ่ม) + หน้าว่าง + หน้าบุคคลภายนอก */
  // คอลัมน์ที่เลือกได้ (w = สัดส่วนความกว้าง) — "ชื่อ-นามสกุล" ต้องมีเสมอ
  const SIGN_COLS = [
    { id: 'no', label: 'ที่', w: 4, on: true },
    { id: 'prefix', label: 'คำนำหน้า', w: 8, on: true },
    { id: 'name', label: 'ชื่อ-นามสกุล', w: 21, on: true, fixed: true },
    { id: 'empId', label: 'รหัสพนักงาน', w: 9, on: false },
    { id: 'sign', label: 'ลายเซ็น', w: 12, on: true },
    { id: 'position', label: 'ตำแหน่ง', w: 14, on: true },
    { id: 'dept', label: 'หน่วยงาน', w: 25, on: true },
    { id: 'phone', label: 'เบอร์โทร', w: 11, on: false },
    { id: 'time', label: 'เวลามา', w: 8, on: false },
    { id: 'note', label: 'หมายเหตุ', w: 12, on: false }
  ];
  const SIGN_LOGOS = { hospital: 'icons/hospital-logo.jpg', app: 'icons/favicon.svg' };
  /** บุคคลภายนอก: ดูทั้งประเภทผู้เข้าร่วม รหัสสมาชิก (X/W) และรหัสหน่วยงาน EXT- — กันแถวที่ประเภทว่าง/ผิดหลุดไปอยู่หน้าบุคลากร */
  const signIsExt = (x) => (!!x.participantType && x.participantType !== 'staff') || /^EXT-/.test(String(x.deptId || '')) ||
    /^[XW][0-9A-Z]{7}$/.test(String(x.employeeId || ''));
  /** เลือกรอบ: รายการที่ไม่มีรอบ (เช่น ลงทะเบียนหน้างาน) นับเข้ารอบที่ตรงวันเดียวกัน */
  const signInSlot = (a, x, slot) => {
    if (slot === 'all' || x.slotId === slot) return true;
    if (x.slotId && a.slots.some((s) => s.id === x.slotId)) return false;
    const s = a.slots.find((y) => y.id === slot);
    return !!s && x.date === s.date;
  };

  function openSignSheet() {
    const a = adm.reg.activity;
    const sv = LS.get('gs_sign_opts') || {};
    const cols = sv.cols || SIGN_COLS.filter((c) => c.on).map((c) => c.id);
    const show = Object.assign({ logo: true, title: true, sub: true, group: true, pageNo: true }, sv.show || {});
    const logo = sv.logo || 'hospital';
    const customLogo = LS.get('gs_sign_logo_img') || '';
    const firstDate = a.slots.length ? fmtDLong(a.slots[0].date).replace(/^วัน\S+ที่ /, '') : '';
    const chk = (name, on, label, extra) => `<label class="aud-pick"><input type="checkbox" name="${name}" ${on ? 'checked' : ''} ${extra || ''}> ${label}</label>`;
    openModal(`<h3>${ic('file')} พิมพ์ใบลงทะเบียนหน้างาน</h3>
      <p class="muted" style="margin:4px 0 0;font-size:13.5px">A4 แนวนอน — เลือกได้ว่าจะแสดงส่วนไหนบ้าง ระบบจำค่าที่เลือกไว้ใช้ครั้งต่อไป</p>
      <form id="ss-form" style="margin-top:14px" novalidate>
        <div class="form-error" id="ss-err"></div>
        <div class="field"><label>หัวกระดาษ — เลือกส่วนที่จะแสดง</label>
          <div class="aud-picks">${chk('showLogo', show.logo, 'โลโก้')}${chk('showTitle', show.title, 'ชื่อกิจกรรม')}${chk('showSub', show.sub, 'วันที่/สถานที่')}${chk('showGroup', show.group, 'กลุ่ม/หน่วยงาน')}${chk('showPageNo', show.pageNo, 'เลขหน้า')}</div></div>
        <div class="field" id="ss-logo-f"><label>โลโก้</label>
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
            <select class="input" name="logo" style="flex:1;min-width:200px">
              <option value="hospital" ${logo === 'hospital' ? 'selected' : ''}>ตรา รพ.สมเด็จพระบรมราชเทวี ณ ศรีราชา</option>
              <option value="app" ${logo === 'app' ? 'selected' : ''}>โลโก้ Green Somdej</option>
              <option value="custom" ${logo === 'custom' ? 'selected' : ''}>อัปโหลดโลโก้เอง${customLogo ? ' (ที่อัปโหลดไว้)' : ''}</option>
            </select>
            <img id="ss-logo-prev" alt="" style="height:44px;max-width:140px;object-fit:contain;border:1px solid var(--line);border-radius:8px;padding:3px;background:#fff">
          </div>
          <input type="file" name="logoFile" accept="image/*" style="margin-top:8px;display:none"></div>
        <div class="field"><label>หัวกระดาษบรรทัดที่ 1</label><input class="input" name="title" maxlength="200" value="${esc(a.name)}"></div>
        <div class="field"><label>หัวกระดาษบรรทัดที่ 2</label><input class="input" name="sub" maxlength="200" value="${esc(('วันที่ ' + firstDate + (a.location ? ' ณ ' + a.location : '')).trim())}"></div>
        <div class="field"><label>ชื่อกลุ่มบุคลากร</label><input class="input" name="staffLabel" maxlength="120" value="${esc(sv.staffLabel || 'บุคลากร รพ.สมเด็จฯ ณ ศรีราชา')}"></div>
        <div class="field"><label>คอลัมน์ในตาราง <small class="muted">(ติ๊กเพื่อแสดง · ชื่อ-นามสกุลแสดงเสมอ)</small></label>
          <div class="aud-picks">${SIGN_COLS.map((c) => chk('col_' + c.id, c.fixed || cols.includes(c.id), esc(c.label), c.fixed ? 'disabled' : '')).join('')}</div>
          <input class="input" name="customCol" maxlength="40" style="margin-top:8px" value="${esc(sv.customCol || '')}" placeholder="เพิ่มคอลัมน์เอง (ตั้งชื่อ เช่น อุณหภูมิ / ลายเซ็นออก) — เว้นว่าง = ไม่เพิ่ม"></div>
        <div class="row2">
          ${a.slots.length > 1 ? `<div class="field"><label>รอบ</label><select class="input" name="slot"><option value="all">ทุกรอบ</option>${a.slots.map((s) =>
            `<option value="${esc(s.id)}">${esc(fmtDShort(s.date) + ' ' + timeLabel(s))}</option>`).join('')}</select></div>` : '<input type="hidden" name="slot" value="all">'}
          <div class="field"><label>การจัดหน้า</label><select class="input" name="layout">
            <option value="dept" ${sv.layout !== 'flow' ? 'selected' : ''}>แยกหน้าตามหน่วยงาน</option>
            <option value="flow" ${sv.layout === 'flow' ? 'selected' : ''}>ต่อเนื่อง (เรียงตามหน่วยงาน)</option></select></div>
        </div>
        <div class="row2">
          <div class="field"><label>หน้าว่างเพิ่ม — บุคลากร</label><input class="input" name="blank" type="number" min="0" max="20" value="${sv.blank != null ? sv.blank : 2}"></div>
          <div class="field"><label>หน้าว่างเพิ่ม — บุคคลภายนอก</label><input class="input" name="extBlank" type="number" min="0" max="20" value="${sv.extBlank != null ? sv.extBlank : 1}"></div>
        </div>
        <div class="row2">
          <div class="field"><label>แถวต่อหน้า</label><input class="input" name="rows" type="number" min="8" max="20" value="${sv.rows || 16}"></div>
          <div></div>
        </div>
        <div class="aud-picks" style="margin-bottom:8px">${chk('fillNames', sv.fillNames !== false, 'ใส่รายชื่อผู้ลงทะเบียน (ไม่ติ๊ก = ฟอร์มเปล่า)')}${chk('extPage', sv.extPage !== false, 'หน้าบุคคลภายนอก')}</div>
        <div class="tip" id="ss-count" style="margin-bottom:12px">${ic('info')}<div>กำลังนับรายชื่อ…</div></div>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="closeModal">ยกเลิก</button>
          <button class="btn btn-primary">${ic('file', 'ic-sm')} เปิดหน้าพิมพ์</button></div>
      </form>`, 'wide');
    const f = document.getElementById('ss-form');
    let uploaded = customLogo;
    const prev = document.getElementById('ss-logo-prev');
    const syncLogo = () => {
      const v = f.logo.value;
      f.logoFile.style.display = v === 'custom' ? '' : 'none';
      prev.src = v === 'custom' ? (uploaded || '') : SIGN_LOGOS[v];
      prev.style.visibility = (v !== 'custom' || uploaded) ? 'visible' : 'hidden';
      document.getElementById('ss-logo-f').style.opacity = f.showLogo.checked ? '' : '.45';
    };
    f.logo.addEventListener('change', syncLogo);
    f.showLogo.addEventListener('change', syncLogo);
    f.logoFile.addEventListener('change', () => {
      const file = f.logoFile.files[0];
      if (!file) return;
      const img = new Image();
      img.onload = () => {   // ย่อให้ไม่เกินสูง 240px เก็บในเครื่องนี้ (ไม่ส่งขึ้นเซิร์ฟเวอร์)
        const k = Math.min(1, 240 / img.height);
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        uploaded = c.toDataURL('image/png');
        URL.revokeObjectURL(img.src);
        syncLogo();
      };
      img.onerror = () => toast('อ่านไฟล์ภาพไม่ได้', 'err');
      img.src = URL.createObjectURL(file);
    });
    syncLogo();
    // แสดงจำนวนที่จะพิมพ์ (ตามรอบที่เลือก) — ตรวจกับรายชื่อในระบบได้ก่อนพิมพ์
    const countEl = document.getElementById('ss-count');
    const syncCount = () => {
      const regs = (adm.reg && adm.reg.registrants || []).filter((x) => signInSlot(a, x, f.slot.value));
      const nExt = regs.filter(signIsExt).length;
      const rows = Math.max(8, Math.min(20, Number(f.rows.value) || 16));
      const extPages = !f.extPage.checked ? 0 : (nExt ? Math.ceil(nExt / rows) : 0) + Math.max(0, Number(f.extBlank.value) || 0);
      countEl.innerHTML = `${ic('info')}<div>${f.fillNames.checked
        ? `จะใส่รายชื่อ <b>บุคลากร ${regs.length - nExt} คน</b> · <b>บุคคลภายนอก ${nExt} คน</b>${f.slot.value === 'all' ? '' : ' (เฉพาะรอบที่เลือก)'}`
        : 'ฟอร์มเปล่า (ไม่ใส่รายชื่อ)'}
        ${f.extPage.checked ? ` · หน้าบุคคลภายนอก ${extPages} หน้า` : ' · <span class="muted">ไม่พิมพ์หน้าบุคคลภายนอก</span>'}</div>`;
      f.extBlank.disabled = !f.extPage.checked;
    };
    ['slot', 'rows', 'extBlank', 'fillNames', 'extPage'].forEach((n) => f[n] && f[n].addEventListener(f[n].type === 'checkbox' || f[n].tagName === 'SELECT' ? 'change' : 'input', syncCount));
    syncCount();
    bindForm('ss-form', 'ss-err', async (f) => {
      const o = { title: f.title.value.trim(), sub: f.sub.value.trim(), staffLabel: f.staffLabel.value.trim(), slot: f.slot.value,
        layout: f.layout.value, blank: Math.max(0, Math.min(20, Number(f.blank.value) || 0)),
        extBlank: f.extPage.checked ? Math.max(0, Math.min(20, Number(f.extBlank.value) || 0)) : 0, rows: Math.max(8, Math.min(20, Number(f.rows.value) || 16)),
        cols: SIGN_COLS.filter((c) => c.fixed || f['col_' + c.id].checked).map((c) => c.id), customCol: f.customCol.value.trim(),
        show: { logo: f.showLogo.checked, title: f.showTitle.checked, sub: f.showSub.checked, group: f.showGroup.checked, pageNo: f.showPageNo.checked },
        logo: f.logo.value, fillNames: f.fillNames.checked, extPage: f.extPage.checked };
      if (o.show.logo && o.logo === 'custom' && !uploaded) throw new Error('กรุณาเลือกไฟล์โลโก้ที่จะอัปโหลด หรือเลือกโลโก้อื่น');
      if (o.logo === 'custom') LS.set('gs_sign_logo_img', uploaded);
      LS.set('gs_sign_opts', { staffLabel: o.staffLabel, layout: o.layout, blank: o.blank, extBlank: Number(f.extBlank.value) || 0, rows: o.rows, cols: o.cols, customCol: o.customCol,
        show: o.show, logo: o.logo, fillNames: o.fillNames, extPage: o.extPage });
      o.logoSrc = !o.show.logo ? '' : o.logo === 'custom' ? uploaded : await logoDataUrl(SIGN_LOGOS[o.logo]);
      if (o.show.logo && !o.logoSrc) throw new Error('โหลดไฟล์โลโก้ไม่ได้ (' + SIGN_LOGOS[o.logo] + ') — ตรวจว่าอัปโหลดไฟล์ขึ้นเว็บแล้ว หรือเลือก "อัปโหลดโลโก้เอง"');
      // โหลดรายชื่อใหม่ทุกครั้งก่อนพิมพ์ — ได้ชื่อ/คำนำหน้า/หน่วยงานล่าสุดจากบัญชี (ไม่ใช้รายการที่เปิดค้างไว้)
      let regs = [];
      if (o.fillNames) {
        const fresh = await api('adminRegistrants', { activityId: a.id });
        if (adm.reg && adm.reg.activity && adm.reg.activity.id === a.id) adm.reg = fresh;
        regs = fresh.registrants || [];
      }
      printHtml(signSheetHtml(a, regs, o));
      closeModal();
      // Api.gs เวอร์ชันใหม่ส่ง baseName มากับทุกรายการ — ไม่มี = หลังบ้านยังไม่ได้ Deploy เวอร์ชันที่เชื่อมชื่อกับบัญชี
      if (regs.length && !regs.some((x) => 'baseName' in x)) {
        toast('หลังบ้าน (Api.gs) ยังเป็นเวอร์ชันเก่า — ชื่อในใบลงทะเบียนเป็นชื่อ ณ วันที่ลงทะเบียน กรุณา Deploy Api.gs เป็น New version', 'err');
      }
    });
  }

  /** โหลดโลโก้แล้วฝังเป็น data URL ในหน้าพิมพ์ (ไม่ต้องรอโหลดรูปใน iframe) — โหลดไม่ได้คืน '' */
  async function logoDataUrl(path) {
    try {
      const res = await fetch(new URL(path, location.href).href, { cache: 'no-cache' });
      if (!res.ok) return '';
      const blob = await res.blob();
      return await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = () => ok(''); fr.readAsDataURL(blob); });
    } catch (e) { return ''; }
  }

  function signSheetHtml(a, regs, o) {
    const N = o.rows;
    const PRE = /^(นางสาว|นายแพทย์|แพทย์หญิง|เภสัชกรหญิง|เภสัชกร|นาง|นาย|น\.ส\.|พว\.|นพ\.|พญ\.|ภก\.|ภญ\.)\s*/;
    const clean = (s) => String(s || '').replace(/[\t​]/g, ' ').replace(/\s+/g, ' ').trim();
    const list = o.fillNames ? regs.filter((x) => signInSlot(a, x, o.slot)) : [];
    const isExt = signIsExt;
    const byDept = {};
    // ชื่อจากบัญชีปัจจุบัน (prefix + baseName จากเซิร์ฟเวอร์) ถ้าไม่มีบัญชีผูกอยู่ใช้ชื่อในรายการลงทะเบียน แล้วแยกคำนำหน้าด้วย PRE
    const person = (x, dept, id) => (x.baseName ? { pre: clean(x.prefix), name: clean(x.baseName), dept, id } : { name: clean(x.name), dept, id });
    list.filter((x) => !isExt(x)).forEach((x) => { const d = clean(x.deptName) || '-'; (byDept[d] = byDept[d] || []).push(person(x, d, x.employeeId || '')); });
    const depts = Object.keys(byDept).sort((p, q) => p.localeCompare(q, 'th'));
    depts.forEach((d) => byDept[d].sort((p, q) => p.name.replace(PRE, '').localeCompare(q.name.replace(PRE, ''), 'th')));
    const ext = list.filter(isExt).map((x) => person(x, clean(x.deptName).replace(/^[^·]+·\s*/, '') || utInfo(x.participantType).label, ''))
      .sort((p, q) => (p.dept + p.name).localeCompare(q.dept + q.name, 'th'));
    const pages = [];
    const chunk = (rows, head) => { for (let i = 0; i < Math.max(rows.length, 1); i += N) pages.push(Object.assign({ rows: rows.slice(i, i + N) }, head)); };
    const staffHead = (right) => ({ group: o.staffLabel, right, deptCol: 'หน่วยงาน', idCol: 'รหัสพนักงาน' });
    if (o.layout === 'flow') chunk([].concat(...depts.map((d) => byDept[d])), staffHead(''));
    else depts.forEach((d) => chunk(byDept[d], staffHead('หน่วยงาน: ' + d)));
    for (let i = 0; i < o.blank; i++) pages.push(Object.assign({ rows: [] }, staffHead(o.layout === 'flow' ? '' : 'หน่วยงาน: ..........................................................')));
    if (o.extPage && (ext.length || o.extBlank || !o.fillNames || a.audience.some((t) => t !== 'staff'))) {
      const extHead = { group: 'บุคคลภายนอก', right: 'บริษัทผู้รับจ้าง / นักศึกษาฝึกงาน / จิตอาสา / ประชาชน', deptCol: 'บริษัท / Company', idCol: 'เลขบัตร / ID', en: { no: 'No.', prefix: 'Title', name: 'ชื่อ-นามสกุล / Name', sign: 'ลายเซ็น / Sign', position: 'ตำแหน่ง / Position', phone: 'โทร / Tel.', time: 'เวลา / Time', note: 'Note' } };
      if (ext.length || !o.extBlank) chunk(ext, extHead);
      // หน้าว่างต่อท้ายสำหรับบุคคลภายนอกที่มาหน้างานโดยไม่ได้ลงทะเบียนล่วงหน้า
      for (let i = 0; i < o.extBlank; i++) pages.push(Object.assign({ rows: [] }, extHead));
    }
    if (!pages.length) pages.push(Object.assign({ rows: [] }, staffHead('')));

    const cols = SIGN_COLS.filter((c) => o.cols.includes(c.id)).map((c) => Object.assign({}, c));
    if (o.customCol) cols.push({ id: 'custom', label: o.customCol, w: 12 });
    const total = cols.reduce((s, c) => s + c.w, 0);
    const head = (c, p) => (c.id === 'dept' ? p.deptCol : c.id === 'empId' ? p.idCol : (p.en && p.en[c.id]) || c.label);   // หน้าบุคคลภายนอกมีหัวภาษาอังกฤษ
    const showHd = o.show.logo || o.show.title || o.show.sub;
    // ความสูงแถวปรับตามพื้นที่ที่เหลือ (หัวกระดาษที่ไม่แสดง = แถวสูงขึ้น เขียนง่ายขึ้น)
    const used = (o.show.logo ? 21 : 0) + (o.show.title ? 8 : 0) + (o.show.sub ? 7 : 0) + (o.show.group ? 7.5 : 0) + (o.show.pageNo ? 6 : 0) + 3;
    const rowH = Math.min(12, (188 - used - 6) / (N + 1)).toFixed(2);   // เผื่อ 6 มม. กันล้นหน้า
    let seq = 0;
    const body = pages.map((p, pi) => `<section class="pg">
      ${showHd ? `<div class="hd">${o.show.logo && o.logoSrc ? `<img src="${esc(o.logoSrc)}" alt="">` : ''}${o.show.title ? `<h1>${esc(o.title)}</h1>` : ''}${o.show.sub ? `<h2>${esc(o.sub)}</h2>` : ''}</div>` : ''}
      ${o.show.group ? `<div class="grp"><b>${esc(p.group)}</b><b>${esc(p.right)}</b></div>` : ''}
      <table><colgroup>${cols.map((c) => `<col style="width:${(c.w / total * 100).toFixed(2)}%">`).join('')}</colgroup>
        <thead><tr>${cols.map((c) => `<th>${esc(head(c, p))}</th>`).join('')}</tr></thead>
        <tbody>${Array.from({ length: N }, (_, i) => {
          const r = p.rows[i];
          let pre = '', name = '';
          if (r) {
            name = r.name;
            if (r.pre != null) pre = r.pre;
            else { const m = PRE.exec(name); if (m) { pre = m[1]; name = name.slice(m[0].length); } }
          }
          const no = o.layout === 'flow' ? ++seq : i + 1;
          const val = { no, prefix: pre, name, empId: r ? r.id : '', dept: r ? r.dept : '' };
          return `<tr>${cols.map((c) => `<td${c.id === 'no' || c.id === 'prefix' || c.id === 'empId' ? ' class="c"' : ''}>${esc(val[c.id] != null ? val[c.id] : '')}</td>`).join('')}</tr>`;
        }).join('')}</tbody></table>
      ${o.show.pageNo ? `<div class="ft">หน้า ${pi + 1} / ${pages.length}</div>` : ''}</section>`).join('');
    return `<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><title>ใบลงทะเบียนหน้างาน - ${esc(a.name)}</title>
      <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;700&display=swap" rel="stylesheet">
      <style>
        /* margin 0 = เบราว์เซอร์ไม่พิมพ์หัว/ท้ายกระดาษอัตโนมัติ (วันที่ ชื่อหน้า URL) — ระยะขอบใช้ padding ของ .pg แทน */
        @page { size: A4 landscape; margin: 0; }
        * { box-sizing: border-box; }
        body { margin: 0; font-family: 'TH SarabunPSK', 'TH Sarabun New', 'Sarabun', sans-serif; color: #000; }
        .pg { width: 297mm; height: 208mm; padding: 10mm 12mm; overflow: hidden; display: flex; flex-direction: column; page-break-after: always; break-after: page; }
        .pg:last-child { page-break-after: auto; break-after: auto; }
        .hd { text-align: center; }
        .hd img { display: block; margin: 0 auto; height: 20mm; max-width: 120mm; object-fit: contain; }
        h1 { font-size: 17pt; margin: 1mm 0 0; }
        h2 { font-size: 14pt; margin: 0 0 2mm; font-weight: 700; }
        .grp { display: flex; justify-content: space-between; gap: 10mm; font-size: 14pt; margin-bottom: 1.5mm; }
        table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 14pt; }
        th, td { border: 1px solid #000; padding: 0 2mm; height: ${rowH}mm; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
        th { font-weight: 700; text-align: center; background: #f2f2f2; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        td.c { text-align: center; }
        .ft { margin-top: auto; text-align: right; font-size: 11pt; }
        @media screen { body { background: #888; } .pg { background: #fff; margin: 8mm auto; } }
      </style></head><body>${body}</body></html>`;
  }

  /** พิมพ์เอกสาร HTML ผ่าน iframe ที่ซ่อนไว้ (ไม่ถูกบล็อกแบบหน้าต่างป๊อปอัป ใช้ได้ในแอปที่ติดตั้ง) */
  function printHtml(html) {
    const old = document.getElementById('print-frame');
    if (old) old.remove();
    const fr = document.createElement('iframe');
    fr.id = 'print-frame';
    fr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    document.body.appendChild(fr);
    const doc = fr.contentWindow.document;
    doc.open(); doc.write(html); doc.close();
    const go = () => { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { toast('พิมพ์ไม่สำเร็จ: ' + e.message, 'err'); } };
    const ready = Promise.all([doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve()]
      .concat([...doc.images].map((im) => (im.complete ? Promise.resolve() : new Promise((r) => { im.onload = im.onerror = r; })))));
    Promise.race([ready, new Promise((r) => setTimeout(r, 3500))]).then(() => setTimeout(go, 300));
  }

  async function renderAdminAct(id) {
    view.innerHTML = '<div class="skeleton" style="height:160px"></div><div class="skeleton" style="height:380px;margin-top:20px"></div>';
    const [r] = await Promise.all([api('adminRegistrants', { activityId: id }), loadPhotos(id)]);
    if (state.route !== 'admin') return;
    if (!adm.reg || adm.reg.activity.id !== id) { adm.regFilter = 'all'; adm.regSlot = 'all'; adm.regQ = ''; adm.regType = 'all'; }
    adm.reg = r;
    putAdminAct(r.activity);
    drawAdminAct();
  }

  function slotShort(a, slotId, fallback) {
    const s = slotOf(a, slotId);
    return s ? `${fmtDShort(s.date)} · ${timeLabel(s)}` : (fallback || '-');
  }

  function drawAdminAct() {
    const a = adm.reg.activity; const list = adm.reg.registrants;
    const t = typeInfo(a.type);
    const inN = list.filter((x) => x.checkedIn).length;
    const pct = list.length ? Math.round((inN / list.length) * 100) : 0;
    const id = esc(a.id);
    view.innerHTML = `
      <a class="back" href="#/admin">${ic('chevL', 'ic-sm')} จัดการกิจกรรม</a>
      <section class="detail-hero ${t.cls}" style="padding-bottom:22px">
        ${ic(t.icon, 'cover-ic')}
        <div class="chips"><span class="pill pill-glass">${ic(t.icon, 'ic-sm')} ${esc(a.type || 'กิจกรรม')}</span>${statusPill(a, true)}${audienceHtml(a, true)}<span class="pill pill-glass">${ic(a.isPublic ? 'eye' : 'lock', 'ic-sm')} ${a.isPublic ? 'สาธารณะ' : 'ต้องเข้าสู่ระบบ'}</span></div>
        <h1>${esc(a.name)}</h1>
        <div class="chips" style="gap:16px">
          <span class="meta" style="color:#fff">${ic('calendar', 'ic-sm')} ${dateRange(a)} · ${a.slots.length} รอบ</span>
          ${a.location ? `<span class="meta" style="color:#fff">${ic('pin', 'ic-sm')} ${esc(a.location)}</span>` : ''}
        </div>
        <div class="adm-hero-actions">
          <button class="btn btn-white btn-sm" data-action="admEdit" data-id="${id}">${ic('edit', 'ic-sm')} แก้ไขกิจกรรม</button>
          <button class="btn btn-glass btn-sm" data-action="admVisOne" data-id="${id}">${ic('eye', 'ic-sm')} การมองเห็น</button>
          <button class="btn btn-glass btn-sm" data-action="admCiQr" data-id="${id}">${ic('scan', 'ic-sm')} QR เช็คอินหน้างาน</button>
          <button class="btn btn-glass btn-sm" data-action="qr" data-id="${id}">${ic('qr', 'ic-sm')} QR ลงทะเบียน</button>
          <button class="btn btn-glass btn-sm" data-action="admEvQr" data-id="${id}">${ic('star', 'ic-sm')} QR ประเมิน</button>
          <button class="btn btn-glass btn-sm" data-action="poster" data-id="${id}">${ic('image', 'ic-sm')} โปสเตอร์</button>
          <a class="btn btn-glass btn-sm" href="#/act/${encodeURIComponent(a.id)}">${ic('eye', 'ic-sm')} มุมมองผู้ใช้</a>
        </div>
      </section>
      <div class="stats" style="margin-top:18px">
        ${statHtml('users', 'si-blue', list.length, 'ลงทะเบียน')}
        ${statHtml('check', 'si-green', inN, 'เช็คอินแล้ว')}
        ${statHtml('clock', 'si-amber', list.length - inN, 'ยังไม่เช็คอิน')}
        ${statHtml('award', 'si-violet', pct + '%', 'อัตราการเข้าร่วม')}
      </div>
      ${a.slots.length > 1 ? `<div class="adm-slots">${a.slots.map((s) => {
        const n = list.filter((x) => x.slotId === s.id).length;
        return `<div class="adm-slot"><b>${fmtDShort(s.date)}</b><span>${timeLabel(s)}</span><small>${n}${s.cap ? '/' + s.cap : ''} คน</small>
          ${s.cap ? `<span class="bar"><i style="width:${Math.min(100, Math.round(n / s.cap * 100))}%"></i></span>` : ''}</div>`;
      }).join('')}</div>` : ''}
      ${photoSectionHtml()}
      <section class="card card-pad" style="margin-top:20px">
        <div class="section-head" style="align-items:center;flex-wrap:wrap;margin-bottom:6px">
          <div><h2 class="card-title" style="margin:0">${ic('users')} รายชื่อผู้ลงทะเบียน</h2></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-primary btn-sm" data-action="admAddPeople">${ic('plus', 'ic-sm')} ลงชื่อจากใบรายชื่อ</button>
            <button class="btn btn-ghost btn-sm" data-action="admDept" data-id="${id}">${ic('download', 'ic-sm')} รายงานหน่วยงาน (Excel)</button>
            <button class="btn btn-ghost btn-sm" data-action="admSignSheet">${ic('file', 'ic-sm')} พิมพ์ใบลงทะเบียนหน้างาน</button>
            <button class="btn btn-ghost btn-sm" data-action="admCsv" ${list.length ? '' : 'disabled'}>${ic('file', 'ic-sm')} รายชื่อทั้งหมด (CSV)</button>
          </div>
        </div>
        <div class="adm-toolbar" style="margin:10px 0 14px">
          <div class="seg" id="reg-seg"></div>
          ${a.slots.length > 1 ? `<select class="input adm-select" id="reg-slot"><option value="all">ทุกรอบ</option>${a.slots.map((s) =>
            `<option value="${esc(s.id)}" ${adm.regSlot === s.id ? 'selected' : ''}>${esc(fmtDShort(s.date) + ' ' + timeLabel(s))}</option>`).join('')}</select>` : ''}
          ${new Set(list.map((x) => x.participantType || 'staff')).size > 1 ? `<select class="input adm-select" id="reg-ptype"><option value="all">ทุกกลุ่ม</option>${USER_TYPES
            .filter((t) => list.some((x) => (x.participantType || 'staff') === t.id))
            .map((t) => `<option value="${t.id}" ${adm.regType === t.id ? 'selected' : ''}>${esc(t.label)} (${list.filter((x) => (x.participantType || 'staff') === t.id).length})</option>`).join('')}</select>` : ''}
          <div class="input-wrap adm-search">
            <input class="input" id="reg-search" placeholder="ค้นหาชื่อ / รหัส / หน่วยงาน" value="${esc(adm.regQ)}">
            <span class="search-ic">${ic('search', 'ic-sm')}</span>
          </div>
        </div>
        <div id="reg-list" class="reg-list"></div>
      </section>`;
    drawRegList();
    drawPhotoSection();
    if (adm.scrollPhotos) {
      adm.scrollPhotos = false;
      const sec = document.getElementById('ph-sec');
      if (sec) setTimeout(() => sec.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    }
    document.getElementById('reg-search').addEventListener('input', (e) => { adm.regQ = e.target.value; drawRegList(); });
    const sel = document.getElementById('reg-slot');
    if (sel) sel.addEventListener('change', (e) => { adm.regSlot = e.target.value; drawRegList(); });
    const pt = document.getElementById('reg-ptype');
    if (pt) pt.addEventListener('change', (e) => { adm.regType = e.target.value; drawRegList(); });
  }

  function filteredRegs() {
    const q = adm.regQ.trim().toLowerCase();
    return adm.reg.registrants.filter((x) =>
      (adm.regFilter === 'all' || (adm.regFilter === 'in') === x.checkedIn) &&
      (adm.regSlot === 'all' || x.slotId === adm.regSlot) &&
      (!adm.regType || adm.regType === 'all' || (x.participantType || 'staff') === adm.regType) &&
      (!q || (x.name + ' ' + x.employeeId + ' ' + x.deptName).toLowerCase().includes(q)));
  }

  function drawRegList() {
    const all = adm.reg.registrants; const a = adm.reg.activity;
    const c = { all: all.length, in: all.filter((x) => x.checkedIn).length };
    c.out = c.all - c.in;
    document.getElementById('reg-seg').innerHTML = [['all', 'ทั้งหมด'], ['in', 'เช็คอินแล้ว'], ['out', 'ยังไม่เช็คอิน']]
      .map(([k, l]) => `<button class="${adm.regFilter === k ? 'on' : ''}" data-action="regFilter" data-v="${k}">${l} <span class="muted">${c[k]}</span></button>`).join('');
    const list = filteredRegs();
    document.getElementById('reg-list').innerHTML = list.length ? list.map((x, i) => `
      <div class="reg-row ${x.checkedIn ? 'is-in' : ''}">
        <span class="reg-no">${i + 1}</span>
        <span class="avatar">${esc(initials(x.name))}</span>
        <div class="reg-main">
          <b>${esc(x.name)}</b>${x.pendingAccount ? ` <button class="pill pill-warn" style="font-size:11.5px;padding:1px 8px;border:0;cursor:pointer" data-action="admPending" title="บัญชีลงทะเบียนครั้งแรก ยังไม่ได้อนุมัติ — แตะเพื่อตรวจสอบ">${ic('clock', 'ic-sm')} รออนุมัติบัญชี</button>` : ''}${x.participantType && x.participantType !== 'staff' ? ` <span class="pill pill-info" style="font-size:11.5px;padding:1px 8px">${esc(utInfo(x.participantType).short)}</span>` : ''}
          <small>${x.participantType && x.participantType !== 'staff' ? '' : esc(x.employeeId) + ' · '}${esc(x.deptName || '-')}</small>
          <small class="muted">${ic('clock', 'ic-sm')} ${esc(slotShort(a, x.slotId, x.slotLabel))}${/walk-in|หน้างาน/i.test(x.source) ? ' · <b>หน้างาน</b>' : ''}</small>
        </div>
        <div class="reg-side">
          <button class="chk ${x.checkedIn ? 'on' : ''}" data-action="admCheck" data-reg="${esc(x.regId)}" data-v="${x.checkedIn ? 0 : 1}"
            title="${x.checkedIn ? 'แตะเพื่อยกเลิกเช็คอิน' : 'เช็คอินแทนผู้เข้าร่วม'}">
            <span class="chk-l">${ic('check', 'ic-sm')} ${x.checkedIn ? 'เช็คอินแล้ว' : 'เช็คอิน'}</span>${x.checkedIn ? `<small>${esc(x.checkedInAt)}</small>` : ''}</button>
          <button class="icon-btn sm" data-action="admRemove" data-reg="${esc(x.regId)}" title="ลบการลงทะเบียน" aria-label="ลบการลงทะเบียน">${ic('trash', 'ic-sm')}</button>
        </div>
      </div>`).join('')
      : emptyHtml('users', all.length ? 'ไม่พบรายชื่อที่ตรงกับตัวกรอง' : 'ยังไม่มีผู้ลงทะเบียน', all.length ? '' : 'แชร์ QR ลงทะเบียนหรือโปสเตอร์เพื่อประชาสัมพันธ์กิจกรรม');
  }

  /* ---------- ลงชื่อจากใบรายชื่อ (v2.14) ----------
   * หน้างานคนเยอะ ลงทะเบียนไม่ทัน → เขียนชื่อ/รหัส/หน่วยงานในกระดาษ แล้วผู้ดูแลบันทึกทีหลัง (กิจกรรมที่ผ่านไปแล้วก็ได้)
   * บุคคลภายนอก: เลือกบริษัท → ติ๊กชื่อคนที่เคยมา หรือพิมพ์ชื่อใหม่ (ภาษาใดก็ได้) ไม่ต้องมีอีเมล */
  const nameKey = (s) => String(s || '').replace(/^(นางสาว|นายแพทย์|แพทย์หญิง|เภสัชกรหญิง|เภสัชกร|นาง|นาย|น\.ส\.|พว\.|นพ\.|พญ\.|ภก\.|ภญ\.)\s*/, '').replace(/\s+/g, '').toLowerCase();

  async function openAddPeople() {
    const a = adm.reg.activity;
    openModal(`<h3>ลงชื่อจากใบรายชื่อ</h3><div style="display:grid;place-items:center;padding:36px"><span class="spinner"></span></div>`, 'wide');
    const root = document.getElementById('modal-root');
    const loading = root.firstElementChild;
    let dir, depts;
    try {
      [dir, depts] = await Promise.all([api('adminPeople'), api('departments')]);
    } catch (e) {
      if (root.firstElementChild === loading) closeModal();
      toast(/ไม่รู้จักคำสั่ง/.test(e.message) ? 'หลังบ้านยังเป็นเวอร์ชันเก่า — ต้องแทนที่ Api.gs แล้ว Deploy เป็น New version ก่อน' : e.message, 'err');
      return;
    }
    if (root.firstElementChild !== loading || !adm.reg || adm.reg.activity.id !== a.id) return;   // ปิดหน้าต่างไปแล้วระหว่างโหลด

    const staffById = new Map(dir.staff.map((p) => [p.employeeId, p]));
    const deptByKey = new Map(depts.map((d) => [deptKey(d.name), d]));
    const regById = new Map(adm.reg.registrants.map((x) => [x.employeeId, x]));
    const today = todayStr();
    // ค่าเริ่มต้น: รอบล่าสุดที่จัดไปแล้ว (หรือวันนี้) ถ้ายังไม่ถึงวันใช้รอบแรก
    const done = a.slots.filter((s) => s.date <= today);
    const defSlot = done.length ? done[done.length - 1] : a.slots[0];

    openModal(`<div data-keep><h3>${ic('edit')} ลงชื่อจากใบรายชื่อ</h3>
      <p class="muted" style="margin:4px 0 14px;font-size:13.5px">${esc(a.name)}</p>
      <form id="ap-form" novalidate>
        <div class="field"><label for="ap-slot">รอบที่เข้าร่วม</label><select class="input" id="ap-slot" name="slot">${a.slots.map((s) =>
          `<option value="${esc(s.id)}" ${s === defSlot ? 'selected' : ''}>${esc(fmtD(s.date) + ' · ' + timeLabel(s))}</option>`).join('')}</select></div>
        <label class="check-line"><input type="checkbox" name="attended"><span id="ap-att"></span></label>
        <div class="seg seg-block" style="margin:12px 0 14px">
          <button type="button" class="on" data-ap-tab="staff">${ic('shield', 'ic-sm')} บุคลากร รพ. <span class="muted" id="ap-n-staff"></span></button>
          <button type="button" data-ap-tab="ext">${ic('users', 'ic-sm')} ผู้รับจ้าง / ภายนอก <span class="muted" id="ap-n-ext"></span></button></div>

        <div id="ap-staff">
          <datalist id="ap-depts">${depts.map((d) => `<option value="${esc(d.name)}"></option>`).join('')}</datalist>
          <div class="field"><label for="ap-defdept">หน่วยงานของทั้งใบ <small class="muted">(ถ้าเหมือนกันทุกคน — ใช้กับแถวที่ไม่ได้กรอกหน่วยงาน)</small></label>
            <input class="input" id="ap-defdept" name="defDept" list="ap-depts" autocomplete="off" placeholder="พิมพ์เพื่อค้นหาหน่วยงาน"></div>
          <div class="ap-head"><span>รหัส 7 หลัก</span><span>ชื่อ-นามสกุล</span><span>หน่วยงาน</span><span></span></div>
          <div id="ap-rows"></div>
          <button type="button" class="btn btn-ghost btn-sm" id="ap-more">${ic('plus', 'ic-sm')} เพิ่ม 5 แถว</button>
          <details class="ap-paste"><summary>วางรายชื่อจาก Excel</summary>
            <p class="muted" style="font-size:13px;margin:8px 0">คัดลอก 3 คอลัมน์เรียงกัน: รหัส · ชื่อ-นามสกุล · หน่วยงาน แล้ววางที่นี่</p>
            <textarea class="input" id="ap-paste" rows="4" aria-label="วางรายชื่อจาก Excel"></textarea>
            <button type="button" class="btn btn-ghost btn-sm" id="ap-paste-go" style="margin-top:8px">ใส่ลงตาราง</button></details>
        </div>

        <div id="ap-ext" hidden>
          <div class="row2">
            <div class="field"><label for="ap-type">ประเภท</label><select class="input" id="ap-type" name="extType">${['contractor', 'intern', 'volunteer', 'public'].map((t) =>
              `<option value="${t}">${esc(utInfo(t).label)}</option>`).join('')}</select></div>
            <div class="field" id="ap-org-f"><label for="ap-org" id="ap-org-l"></label>
              <input class="input" id="ap-org" name="org" list="ap-orgs" maxlength="150" autocomplete="off" placeholder="เลือกชื่อเดิม หรือพิมพ์ชื่อใหม่"><datalist id="ap-orgs"></datalist></div>
          </div>
          <div id="ap-roster"></div>
          <div class="field"><label for="ap-new">คนใหม่ที่ยังไม่มีในทะเบียน <small class="muted">(บรรทัดละ 1 คน)</small></label>
            <textarea class="input" id="ap-new" name="newNames" rows="4" placeholder="AUNG AUNG&#10;MYA MYA (1024)"></textarea>
            <span class="hint">พิมพ์ตามบัตรพนักงานหรือใบรายชื่อของบริษัท ใช้ภาษาอังกฤษหรือภาษาอื่นได้ ไม่ต้องมีอีเมล ถ้าชื่อซ้ำกันให้ใส่เลขบัตรต่อท้าย</span></div>
        </div>

        <div id="ap-warn"></div>
        <div class="form-error" id="ap-err" role="alert"></div>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="closeModal">ยกเลิก</button>
          <button class="btn btn-primary" id="ap-save">${ic('check', 'ic-sm')} บันทึกรายชื่อ</button></div>
      </form></div>`, 'wide');

    const f = document.getElementById('ap-form');
    const $ = (id) => document.getElementById(id);
    const picked = new Set();

    /* รอบ + มาร่วมแล้ว */
    const syncSlot = (reset) => {
      const s = slotOf(a, f.slot.value);
      const future = s.date > today;
      f.attended.disabled = future;
      if (future) f.attended.checked = false; else if (reset) f.attended.checked = true;
      $('ap-att').innerHTML = future ? 'ยังไม่ถึงวันจัด — เป็นการลงทะเบียนล่วงหน้าให้ (ชื่อจะไปอยู่ในใบลงทะเบียนที่พิมพ์)'
        : 'มาร่วมกิจกรรมแล้ว — เช็คอินให้ทุกคนในรายการนี้ รวมถึงคนที่ลงทะเบียนล่วงหน้าไว้';
    };
    f.slot.addEventListener('change', () => syncSlot(true));
    syncSlot(true);

    /* บุคลากร */
    const rowsEl = $('ap-rows');
    const rowVals = (el) => ({ el, id: el.querySelector('[data-c=id]').value.trim(), name: el.querySelector('[data-c=name]').value.trim(), dept: el.querySelector('[data-c=dept]').value.trim() });
    const filled = () => [...rowsEl.children].map(rowVals).filter((r) => r.id || r.name);
    const mismatch = (r) => { const p = staffById.get(r.id); return !!(p && r.name && nameKey(p.name) !== nameKey(r.name)); };
    const hint = (el) => {
      const r = rowVals(el); const h = el.querySelector('.ap-hint'); const p = staffById.get(r.id); const reg = regById.get(r.id);
      let t = '', warn = false;
      if (r.id && !/^\d{7}$/.test(r.id)) { t = `รหัสต้องเป็นตัวเลข 7 หลัก (ตอนนี้ ${r.id.length} ตัว)`; warn = true; }
      else if (mismatch(r)) { t = `รหัสนี้ในระบบคือ "${p.name}" — ตรวจว่าเขียนรหัสถูกหรือไม่${p.hasAccount ? ' (ถ้าบันทึก จะใช้ชื่อในระบบ)' : ''}`; warn = true; }
      else if (reg) t = reg.checkedIn ? 'ลงชื่อกิจกรรมนี้แล้ว จะไม่บันทึกซ้ำ' : 'ลงทะเบียนล่วงหน้าไว้แล้ว';
      else if (/^\d{7}$/.test(r.id) && !p) t = 'ยังไม่เคยมีในระบบ — กรอกชื่อและหน่วยงาน';
      h.textContent = t; h.classList.toggle('warn', warn);
    };
    const count = () => {
      const ns = filled().length, ne = picked.size + newNames().length;
      $('ap-n-staff').textContent = ns || ''; $('ap-n-ext').textContent = ne || '';
      $('ap-save').innerHTML = `${ic('check', 'ic-sm')} บันทึกรายชื่อ${ns + ne ? ` ${ns + ne} คน` : ''}`;
    };
    const addRow = (v) => {
      const el = document.createElement('div');
      el.className = 'ap-row';
      el.innerHTML = `<input class="input" data-c="id" inputmode="numeric" maxlength="7" autocomplete="off" placeholder="รหัส 7 หลัก" aria-label="รหัสพนักงาน 7 หลัก">
        <input class="input" data-c="name" maxlength="120" autocomplete="off" placeholder="ชื่อ-นามสกุล" aria-label="ชื่อ-นามสกุล">
        <input class="input" data-c="dept" list="ap-depts" autocomplete="off" placeholder="หน่วยงาน" aria-label="หน่วยงาน">
        <button type="button" class="icon-btn sm" title="ลบแถว" aria-label="ลบแถว">${ic('x', 'ic-sm')}</button><small class="ap-hint"></small>`;
      rowsEl.appendChild(el);
      const [id, name, dep] = el.querySelectorAll('input');
      const fill = () => {
        const p = staffById.get(id.value);
        if (!p) return;
        if (!name.value.trim()) name.value = p.name;
        if (!dep.value.trim() && !f.defDept.value.trim() && deptByKey.has(deptKey(p.deptName))) dep.value = p.deptName;
      };
      id.addEventListener('input', () => { id.value = id.value.replace(/\D/g, ''); if (id.value.length === 7) fill(); });
      el.addEventListener('input', () => { hint(el); count(); clearWarn(); });
      el.querySelector('button').addEventListener('click', () => { el.remove(); if (!rowsEl.children.length) addRow(); count(); clearWarn(); });
      if (v) { id.value = v.id; name.value = v.name; dep.value = v.dept; fill(); hint(el); }
      return el;
    };
    // Enter = ไปช่องถัดไป (ไม่ส่งฟอร์ม) — แถวสุดท้ายเพิ่มแถวใหม่ให้
    f.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
      e.preventDefault();
      if (!rowsEl.contains(e.target)) return;
      let all = [...rowsEl.querySelectorAll('input')];
      const i = all.indexOf(e.target);
      if (i === all.length - 1) { addRow(); all = [...rowsEl.querySelectorAll('input')]; }
      all[i + 1].focus();
    });
    $('ap-more').addEventListener('click', () => { const first = addRow(); for (let i = 0; i < 4; i++) addRow(); first.querySelector('input').focus(); });
    $('ap-paste-go').addEventListener('click', () => {
      const lines = $('ap-paste').value.split(/\r?\n/).map((l) => l.split('\t').map((c) => c.trim())).filter((c) => c.some(Boolean) && /\d/.test(c[0]));
      if (!lines.length) { toast('ไม่พบรายชื่อ — คอลัมน์แรกต้องเป็นรหัสพนักงาน', 'err'); return; }
      [...rowsEl.children].forEach((el) => { const r = rowVals(el); if (!r.id && !r.name) el.remove(); });
      lines.forEach((c) => addRow({ id: c[0].replace(/\D/g, ''), name: c[1] || '', dept: c[2] || '' }));
      $('ap-paste').value = ''; count(); clearWarn();
      toast(`ใส่ลงตารางแล้ว ${lines.length} คน — ตรวจแล้วกดบันทึก`, 'ok');
    });

    /* บุคคลภายนอก */
    const newNames = () => f.newNames.value.split(/\r?\n/).map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const drawRoster = () => {
      const type = f.extType.value, org = type === 'public' ? '' : f.org.value.trim();
      const needOrg = type === 'contractor' || type === 'intern';
      const list = needOrg && !org ? [] : dir.external.filter((p) => p.userType === type && deptKey(p.org) === deptKey(org))
        .sort((p, q) => p.name.localeCompare(q.name, 'th'));
      const isIn = (p) => { const x = regById.get(p.employeeId); return !!(x && x.checkedIn); };
      const free = list.filter((p) => !isIn(p));
      $('ap-roster').innerHTML = list.length ? `<div class="field"><div class="ap-roster-h"><b>มีในทะเบียนแล้ว ${list.length} คน — ติ๊กคนที่มา</b>
          ${free.length ? '<button type="button" class="btn btn-ghost btn-sm" id="ap-all">เลือกทั้งหมด</button>' : ''}</div>
          <div class="aud-picks ap-roster">${list.map((p) => `<label class="aud-pick"><input type="checkbox" value="${esc(p.employeeId)}" ${isIn(p) ? 'disabled' : ''} ${picked.has(p.employeeId) ? 'checked' : ''}> ${esc(p.name)}${isIn(p) ? ' <small class="muted">ลงชื่อแล้ว</small>' : ''}</label>`).join('')}</div></div>`
        : `<div class="tip" style="margin:0 0 14px">${ic('info')}<div>${needOrg && !org ? 'เลือกชื่อบริษัท/สถาบันก่อน ถ้าเคยมาแล้วจะมีรายชื่อเดิมให้ติ๊ก' : 'ยังไม่มีรายชื่อเดิม พิมพ์ชื่อด้านล่างครั้งแรก ครั้งต่อไปจะมีให้ติ๊กที่นี่'}</div></div>`;
      const all = $('ap-all');
      if (all) all.addEventListener('click', () => { free.forEach((p) => picked.add(p.employeeId)); drawRoster(); count(); });
    };
    $('ap-roster').addEventListener('change', (e) => { if (e.target.checked) picked.add(e.target.value); else picked.delete(e.target.value); count(); });
    const syncType = () => {
      const t = f.extType.value;
      $('ap-org-f').style.display = t === 'public' ? 'none' : '';
      $('ap-org-l').textContent = ORG_LABEL[t] || '';
      $('ap-orgs').innerHTML = [...new Set(dir.external.filter((p) => p.userType === t && p.org).map((p) => p.org))].sort((p, q) => p.localeCompare(q, 'th'))
        .map((o) => `<option value="${esc(o)}"></option>`).join('');
      picked.clear(); drawRoster(); count();
    };
    f.extType.addEventListener('change', () => { f.org.value = ''; syncType(); });
    f.org.addEventListener('input', () => { picked.clear(); drawRoster(); count(); });   // บันทึกครั้งละ 1 บริษัท
    f.newNames.addEventListener('input', count);

    f.querySelectorAll('[data-ap-tab]').forEach((b) => b.addEventListener('click', () => {
      f.querySelectorAll('[data-ap-tab]').forEach((x) => x.classList.toggle('on', x === b));
      $('ap-staff').hidden = b.dataset.apTab !== 'staff'; $('ap-ext').hidden = b.dataset.apTab !== 'ext';
    }));

    function clearWarn() { $('ap-warn').innerHTML = ''; }
    for (let i = 0; i < 5; i++) addRow();
    syncType();
    rowsEl.querySelector('input').focus();

    bindForm('ap-form', 'ap-err', async () => {
      const staff = filled();
      const defDept = f.defDept.value.trim();
      if (defDept && !deptByKey.has(deptKey(defDept))) throw new Error(`ไม่พบหน่วยงาน "${defDept}" — กรุณาเลือกจากรายการ`);
      const people = staff.map((r) => {
        const who = r.name || r.id;
        if (!/^\d{7}$/.test(r.id)) throw new Error(`${who}: รหัสพนักงานต้องเป็นตัวเลข 7 หลัก`);
        if (!r.name) throw new Error(`${who}: ยังไม่ได้กรอกชื่อ-นามสกุล`);
        const d = r.dept || defDept;
        if (!d) throw new Error(`${who}: ยังไม่ได้กรอกหน่วยงาน`);
        if (!deptByKey.has(deptKey(d))) throw new Error(`${who}: ไม่พบหน่วยงาน "${d}" — กรุณาเลือกจากรายการ`);
        return { userType: 'staff', employeeId: r.id, name: r.name, deptId: deptByKey.get(deptKey(d)).id };
      });
      const type = f.extType.value, org = type === 'public' ? '' : f.org.value.trim();
      picked.forEach((id) => people.push({ employeeId: id }));
      const fresh = newNames();
      if (fresh.length && !org && (type === 'contractor' || type === 'intern')) throw new Error('กรุณากรอก' + ORG_LABEL[type]);
      fresh.forEach((name) => people.push({ userType: type, org, name }));
      if (!people.length) throw new Error('ยังไม่ได้กรอกรายชื่อ');
      const bad = staff.filter(mismatch);
      if (bad.length && !(f.okMismatch && f.okMismatch.checked)) {
        if (!f.okMismatch) $('ap-warn').innerHTML = `<div class="tip warn" style="margin-bottom:12px">${ic('alert')}<div><b>ชื่อไม่ตรงกับรหัสในระบบ ${bad.length} คน</b><br>
          ${bad.map((r) => `${esc(r.id)}: เขียนว่า ${esc(r.name)} / ในระบบ ${esc(staffById.get(r.id).name)}`).join('<br>')}
          <label class="check-line" style="margin-top:8px"><input type="checkbox" name="okMismatch"><span>ตรวจแล้ว รหัสถูกต้อง</span></label></div></div>`;
        throw new Error('รหัสอาจเขียนผิด กรุณาแก้ไข หรือติ๊ก "ตรวจแล้ว รหัสถูกต้อง"');
      }
      const r = await api('adminAddAttendees', { activityId: a.id, slotId: f.slot.value, attended: f.attended.checked, people });
      adm.reg = r; adm.data = null; state.acts = null; state.history = null;
      closeModal();
      if (state.route === 'admin') drawAdminAct();
      const n = r.result;
      toast([n.added && `เพิ่ม ${n.added} คน`, n.checkedIn && `เช็คอินให้คนที่ลงทะเบียนไว้ ${n.checkedIn} คน`, n.skipped.length && `มีชื่ออยู่แล้ว ${n.skipped.length} คน`].filter(Boolean).join(' · '), 'ok');
    });
  }

  async function admToggleCheck(el) {
    const a = adm.reg.activity;
    const checked = el.dataset.v === '1';
    const x = adm.reg.registrants.find((r) => r.regId === el.dataset.reg);
    if (!checked) {
      const ok = await confirmModal('ยกเลิกเช็คอิน?', `${esc(x ? x.name : '')}<br><span class="muted">เวลาเช็คอินเดิมจะถูกลบ</span>`, 'ยกเลิกเช็คอิน', true);
      if (!ok) return;
    }
    el.disabled = true; el.innerHTML = '<span class="spinner" style="width:16px;height:16px"></span>';
    try {
      adm.reg = await api('adminCheckIn', { activityId: a.id, regId: el.dataset.reg, checked });
      adm.data = null;
      drawAdminAct();
      toast(checked ? `เช็คอินให้ ${x ? x.name : ''} แล้ว` : 'ยกเลิกเช็คอินแล้ว', 'ok');
    } catch (e) { toast(e.message, 'err'); drawRegList(); }
  }

  async function admRemoveReg(el) {
    const a = adm.reg.activity;
    const x = adm.reg.registrants.find((r) => r.regId === el.dataset.reg);
    if (!x) return;
    const ok = await confirmModal('ลบการลงทะเบียน?', `<b>${esc(x.name)}</b> (${esc(x.employeeId)})<br>${esc(slotShort(a, x.slotId, x.slotLabel))}<br><span class="muted">ลบแล้วกู้คืนไม่ได้ ผู้ใช้ลงทะเบียนใหม่เองได้</span>`, 'ลบรายการนี้', true);
    if (!ok) return;
    try {
      adm.reg = await api('adminRemoveReg', { activityId: a.id, regId: x.regId });
      adm.data = null; state.acts = null;
      drawAdminAct(); toast('ลบการลงทะเบียนแล้ว', 'ok');
    } catch (e) { toast(e.message, 'err'); }
  }

  function admCsv() {
    const a = adm.reg.activity;
    const cell = (v) => {
      let s = String(v == null ? '' : v);
      if (/^[=+\-@]/.test(s)) s = "'" + s; // กันสูตร Excel
      return '"' + s.replace(/"/g, '""') + '"';
    };
    const head = ['ลำดับ', 'รหัสพนักงาน/รหัสสมาชิก', 'ชื่อ-นามสกุล', 'กลุ่มผู้เข้าร่วม', 'หน่วยงาน/สังกัด', 'รอบ', 'ลงทะเบียนเมื่อ', 'ช่องทาง', 'เช็คอิน', 'เวลาเช็คอิน'];
    const rows = filteredRegs().map((x, i) => [i + 1, null, x.name, utInfo(x.participantType).label, x.deptName, slotShort(a, x.slotId, x.slotLabel),
      x.registeredAt, x.source, x.checkedIn ? 'เช็คอินแล้ว' : 'ยังไม่เช็คอิน', x.checkedInAt]
      .map((v, j) => (j === 1 ? `="${x.employeeId}"` : cell(v))).join(','));
    const csv = '﻿' + [head.map(cell).join(',')].concat(rows).join('\r\n');
    saveBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `รายชื่อ_${safeFile(a.name)}.csv`);
    toast('ดาวน์โหลดรายชื่อแล้ว (เปิดด้วย Excel ได้)', 'ok');
  }

  /* ---------- รายงานหน่วยงาน: ลงทะเบียนแล้ว / ยังไม่ลงทะเบียน (Excel) ----------
   * เทียบ "ทุกหน่วยงานในชีต Departments" กับผู้ลงทะเบียนที่เป็นพนักงานของกิจกรรมนั้น
   * บุคคลภายนอกไม่นับเป็นหน่วยงาน (แยกแผ่นงานต่างหาก) */
  let dept = null;
  const deptKey = (s) => String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();

  function buildDeptReport(activity, registrants, depts) {
    const rows = depts.map((d) => ({ id: String(d.id), name: String(d.name), people: [] }));
    const byId = new Map(rows.map((r) => [r.id, r]));
    const byName = new Map(rows.map((r) => [deptKey(r.name), r]));
    const extra = new Map();   // หน่วยงานในรายการลงทะเบียนที่ไม่มีในชีต Departments (เช่น ถูกเปลี่ยนชื่อ)
    const external = [];
    registrants.forEach((x) => {
      if ((x.participantType || 'staff') !== 'staff') { external.push(x); return; }
      let row = byId.get(String(x.deptId || '')) || byName.get(deptKey(x.deptName));
      if (!row) {
        const k = deptKey(x.deptName);
        if (!extra.has(k)) extra.set(k, { id: '', name: x.deptName || '(ไม่ระบุหน่วยงาน)', people: [], unlisted: true });
        row = extra.get(k);
      }
      row.people.push(x);
    });
    const th = (a, b) => a.name.localeCompare(b.name, 'th', { numeric: true });
    return {
      activity,
      done: rows.filter((r) => r.people.length).concat(Array.from(extra.values())).sort(th),
      missing: rows.filter((r) => !r.people.length).sort(th),
      total: rows.length,
      external
    };
  }

  async function openDeptReport(id) {
    openModal(`<h3>รายงานหน่วยงาน</h3><div style="display:grid;place-items:center;padding:36px"><span class="spinner"></span></div>`);
    const root = document.getElementById('modal-root');
    const waiting = root.firstElementChild;
    try {
      const [r, depts] = await Promise.all([api('adminRegistrants', { activityId: id }), api('departments')]);
      if (root.firstElementChild !== waiting) return;   // ผู้ใช้ปิดหน้าต่างระหว่างโหลด
      state.depts = depts; LS.set('gs_depts', depts);
      dept = Object.assign(buildDeptReport(r.activity, r.registrants, depts), { inDone: true, inMissing: true, view: 'missing' });
      drawDeptReport();
    } catch (e) {
      if (root.firstElementChild === waiting) { closeModal(); toast(e.message, 'err'); }
    }
  }

  function drawDeptReport() {
    const d = dept;
    const done = d.done.filter((r) => !r.unlisted).length;
    const pct = d.total ? Math.round((done / d.total) * 100) : 0;
    const pick = (key, label, sub) => `<label class="dr-pick"><input type="checkbox" data-dr="${key}" ${d[key] ? 'checked' : ''}>
      <span><b>${label}</b><small>${sub}</small></span></label>`;
    openModal(`
      <div class="dr-head">
        <div><h3>รายงานหน่วยงาน</h3><p class="muted">${esc(d.activity.name)}<br>${dateRange(d.activity)}</p></div>
        <button class="icon-btn" data-action="closeModal" aria-label="ปิด">${ic('x')}</button>
      </div>
      <div class="dr-sum">
        <div class="ok"><b>${done}</b><span>ลงทะเบียนแล้ว</span></div>
        <div class="bad"><b>${d.missing.length}</b><span>ยังไม่ลงทะเบียน</span></div>
        <div><b>${pct}%</b><span>จาก ${d.total} หน่วยงาน</span></div>
      </div>
      <h4 class="dr-label">เลือกข้อมูลที่ต้องการดาวน์โหลด</h4>
      <div class="dr-picks">
        ${pick('inMissing', 'หน่วยงานที่ยังไม่ลงทะเบียน', `${d.missing.length} หน่วยงาน`)}
        ${pick('inDone', 'หน่วยงานที่ลงทะเบียนแล้ว', `สรุป ${d.done.length} หน่วยงาน + รายชื่อ${d.external.length ? ` + บุคคลภายนอก ${d.external.length} คน` : ''}`)}
      </div>
      <div class="seg seg-block" style="margin-top:14px">
        <button class="${d.view === 'missing' ? 'on' : ''}" data-action="deptView" data-v="missing">ยังไม่ลง (${d.missing.length})</button>
        <button class="${d.view === 'done' ? 'on' : ''}" data-action="deptView" data-v="done">ลงแล้ว (${d.done.length})</button>
      </div>
      <ul class="dr-list">${(d.view === 'missing' ? d.missing : d.done).map((r) =>
        `<li><span>${esc(r.name)}${r.unlisted ? ' <small class="muted">(ไม่อยู่ในรายชื่อหน่วยงาน)</small>' : ''}</span>${r.people.length ? `<b>${r.people.length} คน</b>` : ''}</li>`).join('')
        || `<li class="muted">${d.view === 'missing' ? 'ทุกหน่วยงานลงทะเบียนแล้ว' : 'ยังไม่มีหน่วยงานลงทะเบียน'}</li>`}</ul>
      <div class="modal-actions">
        <button class="btn btn-ghost" data-action="closeModal">ปิด</button>
        <button class="btn btn-primary" id="dr-download" data-action="deptDownload" ${d.inDone || d.inMissing ? '' : 'disabled'}>${ic('download', 'ic-sm')} ดาวน์โหลด Excel</button>
      </div>`, 'dr-modal');
    document.querySelectorAll('[data-dr]').forEach((box) => box.addEventListener('change', () => {
      d[box.dataset.dr] = box.checked;
      document.getElementById('dr-download').disabled = !(d.inDone || d.inMissing);
    }));
  }

  function downloadDeptReport() {
    const d = dept;
    if (!d || !(d.inDone || d.inMissing)) return;
    const a = d.activity;
    const now = new Date();
    const title = (t) => [t, `กิจกรรม: ${a.name}`, `วันจัด: ${dateRange(a)}`,
      `ข้อมูล ณ ${fmtD(todayStr())} เวลา ${pad(now.getHours())}:${pad(now.getMinutes())} น.`];
    const inCount = (list) => list.filter((x) => x.checkedIn).length;
    const person = (x, i, deptName) => [i + 1, deptName, x.employeeId, x.name, slotShort(a, x.slotId, x.slotLabel),
      x.pendingAccount ? 'รออนุมัติบัญชี' : 'ยืนยันแล้ว', x.checkedIn ? 'เช็คอินแล้ว' : 'ยังไม่เช็คอิน'];
    const sheets = [];
    if (d.inMissing) {
      sheets.push({ name: 'ยังไม่ลงทะเบียน', widths: [8, 48, 16], title: title('หน่วยงานที่ยังไม่ลงทะเบียน'),
        head: ['ลำดับ', 'หน่วยงาน', 'รหัสหน่วยงาน'], rows: d.missing.map((r, i) => [i + 1, r.name, r.id]) });
    }
    if (d.inDone) {
      sheets.push({ name: 'ลงทะเบียนแล้ว (สรุป)', widths: [8, 48, 18, 14, 38], title: title('หน่วยงานที่ลงทะเบียนแล้ว'),
        head: ['ลำดับ', 'หน่วยงาน', 'ลงทะเบียน (คน)', 'เช็คอิน (คน)', 'หมายเหตุ'],
        rows: d.done.map((r, i) => [i + 1, r.name, r.people.length, inCount(r.people), r.unlisted ? 'ไม่อยู่ในรายชื่อหน่วยงาน' : '']) });
      const people = [];
      d.done.forEach((r) => r.people.slice().sort((x, y) => String(x.name).localeCompare(String(y.name), 'th'))
        .forEach((x) => people.push(person(x, people.length, r.name))));
      sheets.push({ name: 'รายชื่อตามหน่วยงาน', widths: [8, 40, 16, 30, 28, 18, 16], title: title('รายชื่อผู้ลงทะเบียนแยกตามหน่วยงาน'),
        head: ['ลำดับ', 'หน่วยงาน', 'รหัสพนักงาน', 'ชื่อ-นามสกุล', 'รอบ', 'สถานะ', 'เช็คอิน'], rows: people });
      if (d.external.length) {
        sheets.push({ name: 'บุคคลภายนอก', widths: [8, 40, 16, 30, 28, 18, 16], title: title('ผู้ลงทะเบียนที่เป็นบุคคลภายนอก'),
          head: ['ลำดับ', 'กลุ่ม / สังกัด', 'รหัสสมาชิก', 'ชื่อ-นามสกุล', 'รอบ', 'สถานะ', 'เช็คอิน'],
          rows: d.external.map((x, i) => person(x, i, x.deptName)) });
      }
    }
    const kind = d.inDone && d.inMissing ? 'หน่วยงาน' : d.inDone ? 'หน่วยงานลงทะเบียนแล้ว' : 'หน่วยงานยังไม่ลงทะเบียน';
    saveBlob(window.Xlsx.build(sheets), `${kind}_${safeFile(a.name)}_${todayStr()}.xlsx`);
    toast('ดาวน์โหลดรายงานหน่วยงานแล้ว', 'ok');
  }

  /* ============================ คลังภาพกิจกรรม ============================
   * ผู้ดูแลอัปโหลดภาพในหน้ารายชื่อของกิจกรรม (ย่อขนาดในเครื่องก่อนส่ง) → เก็บใน Google Drive (Photos.gs)
   * ภาพที่ติ๊ก "เผยแพร่ได้" แสดงในหน้า #/gallery (ผลงานของเรา) ให้คนทั่วไปเห็นโดยไม่ต้องเข้าสู่ระบบ */
  const PHOTO_MAX = 2048;       // ด้านยาวของภาพที่เก็บ (px) — พอสำหรับพิมพ์ A4/วารสาร
  const THUMB_MAX = 480;        // ภาพย่อสำหรับตาราง/แกลเลอรี
  const PHOTO_BATCH_MAX = 30;   // เลือกได้สูงสุดต่อครั้ง
  const ph = {
    act: null, list: [], error: '', folderUrl: '', criteria: [],
    tags: ['ขยะ/รีไซเคิล', 'ขยะติดเชื้อ/อันตราย', 'พลังงาน', 'น้ำ', 'อาหาร/ขยะอาหาร', 'พื้นที่สีเขียว/ต้นไม้',
      'อากาศ/มลพิษ', 'สารเคมี', 'การเดินทาง', 'อบรม/ให้ความรู้', 'รณรงค์', 'ชุมชน/ภาคี'],
    thumbs: {}, full: {}, lb: null, gallery: null, galleryAt: 0, gType: 'all', gMonth: 'all', busy: false
  };

  /* ---------- ภาพย่อ: <img data-ph="ID"> เติมให้อัตโนมัติ (ขอเป็นชุด) ---------- */
  const thumbWant = new Set();
  const thumbPending = new Set();
  let thumbTimer = null;
  function fillThumbs() {
    document.querySelectorAll('img[data-ph]').forEach((img) => {
      const id = img.dataset.ph;
      const t = ph.thumbs[id];
      if (t) { if (img.getAttribute('src') !== t) img.src = t; img.classList.add('ready'); }
      else if (t === null) img.classList.add('broken');           // โหลดไม่ได้ (ไฟล์หาย/ไม่มีสิทธิ์)
      else if (!thumbPending.has(id)) thumbWant.add(id);
    });
    if (thumbWant.size && !thumbTimer) thumbTimer = setTimeout(fetchThumbs, 20);
  }
  async function fetchThumbs() {
    thumbTimer = null;
    const ids = Array.from(thumbWant); thumbWant.clear();
    ids.forEach((id) => thumbPending.add(id));
    const batches = [];
    for (let i = 0; i < ids.length; i += 24) batches.push(ids.slice(i, i + 24));
    await Promise.all(batches.map(async (b) => {
      let got = {};
      try { got = await api('photoThumbs', { ids: b }); } catch (e) { /* แสดงเป็นภาพเสีย */ }
      b.forEach((id) => { ph.thumbs[id] = got[id] || null; thumbPending.delete(id); });
    }));
    fillThumbs();
  }
  async function loadFull(id) {
    if (ph.full[id]) return ph.full[id];
    const r = await api('photoFull', { id });
    ph.full[id] = r.dataUrl;
    return r.dataUrl;
  }

  /* ---------- ย่อภาพในเครื่องก่อนอัปโหลด (เร็ว ประหยัดเน็ตและพื้นที่ Drive) ---------- */
  async function loadBitmap(file) {
    if (window.createImageBitmap) {
      try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { /* ใช้วิธีสำรอง */ }
    }
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file); const im = new Image();
      im.onload = () => { URL.revokeObjectURL(url); res(im); };
      im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('เปิดไฟล์ภาพไม่ได้ (รองรับ JPG / PNG / WEBP)')); };
      im.src = url;
    });
  }
  function scaleImage(src, w, h, max, q) {
    const s = Math.min(1, max / Math.max(w, h));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(src, 0, 0, c.width, c.height);
    return { dataUrl: c.toDataURL('image/jpeg', q), w: c.width, h: c.height };
  }
  /** วันที่ถ่ายจาก EXIF (DateTimeOriginal) — อ่านเฉพาะส่วนหัวไฟล์ ไม่พบ = '' */
  async function exifDate(file) {
    try {
      const txt = new TextDecoder('latin1').decode(await file.slice(0, 131072).arrayBuffer());
      const m = /(20\d{2}):(\d{2}):(\d{2}) \d{2}:\d{2}:\d{2}/.exec(txt);
      return m ? `${m[1]}-${m[2]}-${m[3]}` : '';
    } catch (e) { return ''; }
  }
  async function prepPhoto(file) {
    const bm = await loadBitmap(file);
    const w = bm.width || bm.naturalWidth, h = bm.height || bm.naturalHeight;
    const full = scaleImage(bm, w, h, PHOTO_MAX, 0.85);
    const thumb = scaleImage(bm, w, h, THUMB_MAX, 0.72);
    if (bm.close) bm.close();
    return { image: full.dataUrl, thumb: thumb.dataUrl, width: full.w, height: full.h, takenDate: await exifDate(file) };
  }

  /* ---------- ส่วนคลังภาพ ในหน้ารายชื่อผู้ลงทะเบียน (ผู้ดูแล) ---------- */
  async function loadPhotos(actId) {
    try {
      const r = await api('adminPhotos', { activityId: actId });
      Object.assign(ph, { act: actId, list: r.photos || [], error: '', folderUrl: r.folderUrl || '', criteria: r.criteria || [] });
      if (r.tags && r.tags.length) ph.tags = r.tags;
    } catch (e) {
      Object.assign(ph, { act: actId, list: [], error: e.message });
    }
  }

  const photoSectionHtml = () => `
    <section class="card card-pad ph-sec" id="ph-sec" style="margin-top:20px">
      <div class="section-head" style="align-items:center;flex-wrap:wrap;margin-bottom:12px">
        <div><h2 class="card-title" style="margin:0">${ic('image')} คลังภาพกิจกรรม <span class="muted" id="ph-count" style="font-weight:500"></span></h2>
          <p class="muted" style="margin:2px 0 0;font-size:13px">ใช้ทำวารสาร โปสเตอร์ และหลักฐานตรวจประเมิน · ภาพที่ติ๊ก <b>เผยแพร่ได้</b> จะแสดงในหน้า "ผลงาน" ให้คนทั่วไปเห็น</p></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap" id="ph-tools"></div>
      </div>
      <div id="ph-grid"></div>
    </section>`;

  function drawPhotoSection() {
    const sec = document.getElementById('ph-sec');
    if (!sec) return;
    const pub = ph.list.filter((p) => p.isPublic).length;
    document.getElementById('ph-count').textContent = ph.list.length ? `· ${ph.list.length} ภาพ (เผยแพร่ได้ ${pub})` : '';
    document.getElementById('ph-tools').innerHTML = `
      ${ph.folderUrl ? `<a class="btn btn-ghost btn-sm" href="${esc(ph.folderUrl)}" target="_blank" rel="noopener">${ic('file', 'ic-sm')} เปิดโฟลเดอร์ใน Drive</a>` : ''}
      ${ph.list.length ? `<button class="btn btn-ghost btn-sm" data-action="phGallery">${ic('eye', 'ic-sm')} ดูแบบสไลด์</button>` : ''}
      <label class="btn btn-primary btn-sm ph-add">${ic('plus', 'ic-sm')} เพิ่มภาพ<input type="file" accept="image/*" multiple id="ph-input" hidden></label>`;
    const grid = document.getElementById('ph-grid');
    if (ph.error) {
      grid.innerHTML = `<div class="tip warn" style="margin:0">${ic('alert')}<div><b>โหลดคลังภาพไม่สำเร็จ</b> — ${esc(ph.error)}<br>
        <span style="font-size:12.5px">ถ้าเพิ่งอัปเดตระบบ: ตรวจว่าได้เพิ่มไฟล์ <code>Photos.gs</code> ใน Apps Script และ Deploy เวอร์ชันใหม่แล้ว</span></div></div>`;
    } else if (!ph.list.length) {
      grid.innerHTML = `<label class="ph-drop" for="ph-input">${ic('image')}<b>ลากภาพมาวางที่นี่ หรือแตะเพื่อเลือกภาพ / ถ่ายภาพ</b>
        <span>แนะนำ 4–8 ภาพต่อกิจกรรม: ภาพกว้างเห็นบรรยากาศ · ภาพคนกำลังลงมือทำ · ภาพผลลัพธ์ (เช่น ปริมาณขยะที่คัดแยก) · ป้าย/สถานที่</span></label>`;
    } else {
      grid.innerHTML = `<div class="ph-grid">${ph.list.map((p) => `
        <button class="ph-item" data-action="phEdit" data-id="${esc(p.id)}" title="${esc(p.caption || 'แก้ไขรายละเอียดภาพ')}">
          <img data-ph="${esc(p.id)}" alt="${esc(p.caption)}">
          <span class="ph-badge ${p.isPublic ? 'pub' : ''}">${ic(p.isPublic ? 'eye' : 'lock', 'ic-sm')} ${p.isPublic ? 'เผยแพร่ได้' : 'ภายใน'}</span>
          ${p.caption ? `<span class="ph-cap">${esc(p.caption)}</span>` : ''}
        </button>`).join('')}
        <label class="ph-item ph-more" for="ph-input">${ic('plus')}<span>เพิ่มภาพ</span></label></div>`;
    }
    document.getElementById('ph-input').addEventListener('change', (e) => { if (e.target.files.length) openPhotoUpload(e.target.files); e.target.value = ''; });
    if (!sec.dataset.dnd) {
      sec.dataset.dnd = '1';
      sec.addEventListener('dragover', (e) => { e.preventDefault(); sec.classList.add('drag'); });
      sec.addEventListener('dragleave', (e) => { if (!sec.contains(e.relatedTarget)) sec.classList.remove('drag'); });
      sec.addEventListener('drop', (e) => { e.preventDefault(); sec.classList.remove('drag'); if (e.dataTransfer.files.length) openPhotoUpload(e.dataTransfer.files); });
    }
    fillThumbs();
  }

  const tagPickHtml = (sel) => `<div class="tag-picks">${ph.tags.map((t) =>
    `<label class="tag-pick"><input type="checkbox" name="tag" value="${esc(t)}" ${sel.includes(t) ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div>`;
  const criteriaFieldHtml = (v) => `
    <div class="field"><label>หมวดเกณฑ์ประเมิน <small class="muted">(ไม่บังคับ — ใช้จัดแฟ้มหลักฐานตรวจประเมิน)</small></label>
      <input class="input" name="criteria" list="ph-criteria" value="${esc(v || '')}" maxlength="120" placeholder="เช่น หมวด 3 การจัดการขยะ">
      <datalist id="ph-criteria">${ph.criteria.map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
      <span class="hint">พิมพ์ให้ตรงกันทุกครั้ง (เลือกจากรายการที่เคยใช้ได้) เพื่อให้รวบรวมหลักฐานตามหมวดได้ถูกต้อง</span></div>`;
  const publicCheckHtml = (on) => `
    <label class="check-line ph-public"><input type="checkbox" name="isPublic" ${on ? 'checked' : ''}>
      <span><b>เผยแพร่ได้</b> — แสดงในหน้า "ผลงาน" ให้คนทั่วไปเห็น และใช้ทำวารสาร/โปสเตอร์ได้<br>
      <small class="muted">ติ๊กเฉพาะภาพที่ <b>ไม่เห็นหน้าผู้ป่วย</b> หรือข้อมูลผู้ป่วย (ป้ายชื่อ แฟ้ม จอคอมพิวเตอร์) และผู้ที่อยู่ในภาพรับทราบการถ่ายภาพแล้ว · ไม่ติ๊ก = ใช้ภายใน/ตรวจประเมินเท่านั้น</small></span></label>`;

  function openPhotoUpload(fileList) {
    if (ph.busy) { toast('กำลังอัปโหลดชุดก่อนหน้า กรุณารอสักครู่'); return; }
    const a = adm.reg && adm.reg.activity;
    if (!a) return;
    const all = Array.from(fileList).filter((f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp)$/i.test(f.name));
    if (!all.length) { toast('กรุณาเลือกไฟล์ภาพ (JPG / PNG / WEBP)', 'err'); return; }
    const files = all.slice(0, PHOTO_BATCH_MAX);
    const urls = files.map((f) => URL.createObjectURL(f));
    openModal(`
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
        <div><h3 style="display:flex;gap:8px;align-items:center">${ic('image')} อัปโหลด ${files.length} ภาพ</h3><p class="muted" style="margin:2px 0 0;font-size:13.5px">${esc(a.name)}</p></div>
        <button class="icon-btn" data-action="closeModal" aria-label="ปิด">${ic('x')}</button>
      </div>
      ${all.length > files.length ? `<div class="tip warn">${ic('info')}<div>เลือกได้สูงสุด ${PHOTO_BATCH_MAX} ภาพต่อครั้ง — จะอัปโหลด ${files.length} ภาพแรก</div></div>` : ''}
      <div class="ph-prev">${files.map((f, i) => `<div class="ph-prev-item" id="phq-${i}"><img src="${urls[i]}" alt=""><span class="ph-st"></span></div>`).join('')}</div>
      <form id="ph-form" style="margin-top:14px" novalidate>
        <div class="form-error" id="ph-err"></div>
        <div class="field"><label>คำบรรยายภาพ <small class="muted">(ใช้กับทุกภาพในชุดนี้ · แก้รายภาพได้ภายหลัง)</small></label>
          <input class="input" name="caption" maxlength="300" placeholder="เช่น พนักงานร่วมคัดแยกขยะรีไซเคิลบริเวณโรงอาหาร"></div>
        <div class="field"><label>หมวดสิ่งแวดล้อม</label>${tagPickHtml(a.type === 'อบรม' ? ['อบรม/ให้ความรู้'] : a.type === 'กิจกรรมรณรงค์' ? ['รณรงค์'] : [])}</div>
        ${criteriaFieldHtml('')}
        ${publicCheckHtml(false)}
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="closeModal">ยกเลิก</button>
          <button class="btn btn-primary">${ic('arrowDown')} อัปโหลด ${files.length} ภาพ</button></div>
      </form>`, 'wide');
    const done = new Set();   // ภาพที่อัปโหลดสำเร็จแล้ว — กดอัปโหลดอีกครั้งจะส่งเฉพาะภาพที่เหลือ (ไม่ซ้ำ)
    const submitBtn = () => document.querySelector('#ph-form button:not([type="button"])');
    bindForm('ph-form', 'ph-err', async (f) => {
      const meta = {
        caption: f.caption.value.trim(), criteria: f.criteria.value.trim(), isPublic: f.isPublic.checked,
        tags: Array.from(f.querySelectorAll('input[name="tag"]:checked')).map((x) => x.value)
      };
      ph.busy = true;
      let ok = 0; let stop = null; const errs = [];
      const mark = (i, cls, text) => {
        const el = document.getElementById('phq-' + i);
        if (el) { el.className = 'ph-prev-item ' + cls; el.querySelector('.ph-st').innerHTML = text; }
      };
      const todo = files.map((_, i) => i).filter((i) => !done.has(i));
      todo.forEach((i) => mark(i, '', ''));
      let next = 0;
      const worker = async () => {
        while (next < todo.length && !stop) {
          const i = todo[next++];
          mark(i, 'busy', '<span class="spinner" style="width:18px;height:18px"></span>');
          try {
            const img = await prepPhoto(files[i]);
            const p = await api('adminPhotoUpload', Object.assign({ activityId: a.id, fileName: files[i].name }, meta, img));
            ph.thumbs[p.id] = img.thumb;
            if (ph.act === a.id) ph.list.push(p);
            done.add(i); ok++; mark(i, 'done', ic('check'));
          } catch (e) {
            // ปัญหาที่ระบบ (สิทธิ์ Drive / ไม่มีสิทธิ์ผู้ดูแล / หลุดการเข้าสู่ระบบ) → ทุกภาพจะล้มเหมือนกัน หยุดเลย
            if (['DRIVE_AUTH', 'FORBIDDEN', 'AUTH'].includes(e.code)) { stop = e; mark(i, '', ''); }
            else { errs.push(`${files[i].name}: ${e.message}`); mark(i, 'fail', ic('alert')); }
          }
        }
      };
      try { await Promise.all([worker(), worker()]); } finally { ph.busy = false; }
      ph.gallery = null; adm.data = null;
      drawPhotoSection();
      const left = files.length - done.size;
      const retry = () => setTimeout(() => { const b = submitBtn(); if (b) b.innerHTML = `${ic('arrowDown')} อัปโหลดอีกครั้ง (${left} ภาพที่เหลือ)`; }, 0);
      if (stop) { retry(); throw new Error(`${ok ? `อัปโหลดแล้ว ${ok} ภาพ · ` : ''}หยุดอัปโหลด: ${stop.message}`); }
      if (errs.length) { retry(); throw new Error(`อัปโหลดสำเร็จ ${ok} ภาพ · ไม่สำเร็จ ${errs.length} ภาพ — ${errs.slice(0, 3).join(' · ')}`); }
      urls.forEach((u) => URL.revokeObjectURL(u));
      closeModal();
      toast(`อัปโหลด ${done.size} ภาพแล้ว${meta.isPublic ? ' (เผยแพร่ได้)' : ''}`, 'ok');
    });
  }

  function openPhotoEdit(id) {
    const p = ph.list.find((x) => x.id === id);
    if (!p) return;
    const i = ph.list.indexOf(p);
    openModal(`
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
        <div><h3>รายละเอียดภาพ</h3><p class="muted" style="margin:2px 0 0;font-size:13px">ภาพที่ ${i + 1} จาก ${ph.list.length}${p.takenDate ? ' · ถ่ายเมื่อ ' + fmtD(p.takenDate) : ''}</p></div>
        <button class="icon-btn" data-action="closeModal" aria-label="ปิด">${ic('x')}</button>
      </div>
      <div class="ph-view"><img id="ph-big" src="${ph.thumbs[id] || ''}" alt="${esc(p.caption)}"></div>
      <form id="phe-form" novalidate>
        <div class="form-error" id="phe-err"></div>
        <div class="field"><label>คำบรรยายภาพ</label><textarea class="input" name="caption" rows="2" maxlength="300">${esc(p.caption)}</textarea></div>
        <div class="field"><label>หมวดสิ่งแวดล้อม</label>${tagPickHtml(p.tags || [])}</div>
        ${criteriaFieldHtml(p.criteria)}
        ${publicCheckHtml(p.isPublic)}
        <p class="muted" style="font-size:12.5px;margin:8px 0 0">อัปโหลดโดย ${esc(p.uploadedBy || '-')} · ${esc(p.uploadedAt || '')}
          ${p.driveUrl ? ` · <a href="${esc(p.driveUrl)}" target="_blank" rel="noopener">เปิดใน Google Drive</a>` : ''}</p>
        <div class="modal-actions" style="justify-content:space-between">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-ghost btn-danger-ghost" data-action="phDelete" data-id="${esc(id)}">${ic('trash', 'ic-sm')} ลบภาพ</button>
            <button type="button" class="btn btn-ghost" data-action="phDownload" data-id="${esc(id)}">${ic('download', 'ic-sm')} ดาวน์โหลด</button>
          </div>
          <button class="btn btn-primary">${ic('check')} บันทึก</button>
        </div>
      </form>`, 'wide');
    loadFull(id).then((url) => { const el = document.getElementById('ph-big'); if (el) el.src = url; }).catch(() => {});
    bindForm('phe-form', 'phe-err', async (f) => {
      const saved = await api('adminPhotoUpdate', {
        photoId: id, caption: f.caption.value.trim(), criteria: f.criteria.value.trim(), isPublic: f.isPublic.checked,
        tags: Array.from(f.querySelectorAll('input[name="tag"]:checked')).map((x) => x.value)
      });
      const k = ph.list.findIndex((x) => x.id === id);
      if (k >= 0) ph.list[k] = saved;
      if (saved.criteria && !ph.criteria.includes(saved.criteria)) ph.criteria.push(saved.criteria);
      ph.gallery = null;
      closeModal(); drawPhotoSection(); toast('บันทึกแล้ว', 'ok');
    });
  }

  async function deletePhoto(id) {
    const p = ph.list.find((x) => x.id === id);
    if (!p) return;
    const ok = await confirmModal('ลบภาพนี้?', `${p.caption ? esc(p.caption) + '<br>' : ''}<span class="muted">ไฟล์จะถูกย้ายไปถังขยะของ Google Drive (กู้คืนได้ภายใน 30 วัน) และไม่แสดงในแอปอีก</span>`, 'ลบภาพ', true);
    if (!ok) return;
    try {
      await api('adminPhotoDelete', { photoId: id });
      ph.list = ph.list.filter((x) => x.id !== id);
      ph.gallery = null; adm.data = null;
      drawPhotoSection(); toast('ลบภาพแล้ว', 'ok');
    } catch (e) { toast(e.message, 'err'); }
  }

  async function downloadPhoto(id, name) {
    try {
      const url = await loadFull(id);
      const blob = await (await fetch(url)).blob();
      saveBlob(blob, `${safeFile(name || 'ภาพกิจกรรม')}_${id}.${/png/.test(blob.type) ? 'png' : /svg/.test(blob.type) ? 'svg' : 'jpg'}`);
    } catch (e) { toast(e.message, 'err'); }
  }

  /* ---------- ดูภาพขนาดใหญ่ (ใช้ทั้งหน้าผู้ดูแลและหน้าผลงาน) ---------- */
  function openLightbox(list, idx) {
    if (!list.length) return;
    ph.lb = { list, idx: Math.max(0, Math.min(idx, list.length - 1)) };
    drawLightbox();
  }
  function drawLightbox() {
    const { list, idx } = ph.lb; const p = list[idx];
    const open = document.querySelector('.modal.lb-modal');   // เลื่อนภาพ: เปลี่ยนเนื้อหาเดิม ไม่เปิดหน้าต่างใหม่ (ไม่กระพริบ)
    (open ? (html) => { open.innerHTML = html; } : (html) => openModal(html, 'lb-modal'))(`<div class="lb">
      <button class="lb-close" data-action="closeModal" aria-label="ปิด">${ic('x')}</button>
      <div class="lb-stage">
        <img id="lb-img" src="${ph.thumbs[p.id] || ''}" alt="${esc(p.caption || '')}">
        ${list.length > 1 ? `<button class="lb-nav prev" data-action="lbNav" data-v="-1" aria-label="ภาพก่อนหน้า">${ic('chevL')}</button>
          <button class="lb-nav next" data-action="lbNav" data-v="1" aria-label="ภาพถัดไป">${ic('chevR')}</button>` : ''}
      </div>
      <div class="lb-cap">
        <div>${p.caption ? `<b>${esc(p.caption)}</b>` : ''}<span>${p.actName ? esc(p.actName) + ' · ' : ''}${p.actDate ? fmtD(p.actDate) + ' · ' : ''}${idx + 1} / ${list.length}</span></div>
        ${(p.tags || []).length ? `<div class="lb-tags">${p.tags.map((t) => `<span class="pill pill-glass">${esc(t)}</span>`).join('')}</div>` : ''}
      </div>
      ${list.length > 1 && list.length <= 40 ? `<div class="lb-strip">${list.map((q, k) => `<button class="lb-th${k === idx ? ' on' : ''}" data-action="lbGo" data-i="${k}" aria-label="ภาพที่ ${k + 1}"><img data-ph="${esc(q.id)}" alt=""></button>`).join('')}</div>` : ''}
      </div>`);
    fillThumbs();
    const on = document.querySelector('.lb-th.on');
    if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
    loadFull(p.id).then((url) => {
      const el = document.getElementById('lb-img');
      if (el && ph.lb && ph.lb.list[ph.lb.idx].id === p.id) el.src = url;
    }).catch(() => {});
  }
  function lbStep(d) {
    if (!ph.lb || !document.querySelector('.lb')) return;
    ph.lb.idx = (ph.lb.idx + d + ph.lb.list.length) % ph.lb.list.length;
    drawLightbox();
  }

  /* ---------- #/gallery — ผลงานของเรา (สาธารณะ) ---------- */
  async function loadGallery(force) {
    if (ph.gallery && !force && Date.now() - ph.galleryAt < 120000) return ph.gallery;
    return once('gallery', async () => {
      ph.gallery = await api('gallery', { token: '' });
      ph.galleryAt = Date.now();
      return ph.gallery;
    });
  }
  const monthKey = (d) => (d || '').slice(0, 7);
  const monthLabel = (k) => { const [y, m] = k.split('-').map(Number); return `${MON_FULL[m - 1]} ${y + 543}`; };

  async function renderGallery() {
    view.innerHTML = `<div class="skeleton" style="height:220px"></div>
      <div class="gal-list" style="margin-top:20px">${Array.from({ length: 2 }).map(() => '<div class="skeleton" style="height:320px"></div>').join('')}</div>`;
    const g = await loadGallery();
    if (state.route !== 'gallery') return;
    const acts = g.activities || [];
    const months = Array.from(new Set(acts.map((a) => monthKey(a.date)).filter(Boolean)));
    const types = Array.from(new Set(acts.map((a) => a.type || 'อื่นๆ')));
    if (ph.gMonth !== 'all' && !months.includes(ph.gMonth)) ph.gMonth = 'all';
    view.innerHTML = `
      <section class="hero gal-hero">
        <svg class="hero-leaf" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1">${ICONS.leaf}</svg>
        <span class="eyebrow">${ic('leaf', 'ic-sm')} Green Somdej Hospital</span>
        <h1>ผลงานกิจกรรมสิ่งแวดล้อม</h1>
        <p>ภาพบรรยากาศและผลลัพธ์จากกิจกรรมที่ทุกคนร่วมกันสร้าง เพื่อโรงพยาบาลสีเขียว</p>
        <div class="hero-stats">
          <div class="hero-stat"><b>${g.stats.activities}</b><span>กิจกรรม</span></div>
          <div class="hero-stat"><b>${g.stats.participants.toLocaleString('th-TH')}</b><span>ผู้เข้าร่วม (คน-ครั้ง)</span></div>
          <div class="hero-stat"><b>${g.stats.photos}</b><span>ภาพ</span></div>
        </div>
      </section>
      ${acts.length ? `<div class="adm-toolbar" style="margin-top:18px">
        <div class="seg" id="gal-seg">${[['all', 'ทั้งหมด']].concat(types.map((t) => [t, t])).map(([k, l]) =>
          `<button class="${ph.gType === k ? 'on' : ''}" data-action="galType" data-v="${esc(k)}">${esc(l)}</button>`).join('')}</div>
        ${months.length > 1 ? `<select class="input adm-select" id="gal-month"><option value="all">ทุกเดือน</option>${months.map((m) =>
          `<option value="${m}" ${ph.gMonth === m ? 'selected' : ''}>${monthLabel(m)}</option>`).join('')}</select>` : ''}
      </div>` : ''}
      <div id="gal-list" class="gal-list"></div>
      <div class="footer">Green Somdej · ภาพทั้งหมดเผยแพร่โดยผู้ดูแลระบบ เพื่อประชาสัมพันธ์กิจกรรมของโรงพยาบาล</div>`;
    const sel = document.getElementById('gal-month');
    if (sel) sel.addEventListener('change', (e) => { ph.gMonth = e.target.value; drawGalleryList(); });
    drawGalleryList();
  }

  function drawGalleryList() {
    const el = document.getElementById('gal-list');
    if (!el || !ph.gallery) return;
    const acts = (ph.gallery.activities || []).filter((a) =>
      (ph.gType === 'all' || (a.type || 'อื่นๆ') === ph.gType) && (ph.gMonth === 'all' || monthKey(a.date) === ph.gMonth));
    if (!acts.length) {
      el.innerHTML = emptyHtml('image', ph.gallery.activities.length ? 'ไม่พบผลงานในตัวกรองนี้' : 'ยังไม่มีภาพผลงานที่เผยแพร่',
        ph.gallery.activities.length ? 'ลองเปลี่ยนประเภทหรือเดือน' : 'ภาพกิจกรรมจะแสดงที่นี่เมื่อผู้ดูแลอัปโหลดและติ๊ก "เผยแพร่ได้"',
        state.user && state.user.isAdmin ? `<a class="btn btn-primary" href="#/admin">${ic('image')} ไปเพิ่มภาพในหน้าผู้ดูแล</a>` : '');
      return;
    }
    let last = '';
    el.innerHTML = acts.map((a) => {
      const m = monthKey(a.date);
      const head = m && m !== last ? `<h2 class="gal-month">${monthLabel(m)}</h2>` : '';
      last = m;
      const t = typeInfo(a.type); const d = parseD(a.date);
      return `${head}<article class="gal-act">
        <div class="gal-head">
          <div class="tl-date ${t.cls}"><b>${d ? d.getDate() : '-'}</b><span>${d ? MON[d.getMonth()] + ' ' + String(d.getFullYear() + 543).slice(2) : ''}</span></div>
          <div><h3>${esc(a.name)}</h3>
            <div class="meta">${ic(t.icon, 'ic-sm')}<span>${esc(a.type || 'กิจกรรม')}</span>
              ${a.location ? ` · ${ic('pin', 'ic-sm')}<span>${esc(a.location)}</span>` : ''}
              ${a.participants ? ` · ${ic('users', 'ic-sm')}<span>ผู้เข้าร่วม ${a.participants} คน</span>` : ''}</div></div>
        </div>
        ${carouselHtml('g-' + a.id, galleryPhotos(a.id), a.name)}
      </article>`;
    }).join('');
    initCarousels(el);
    fillThumbs();
  }

  function galleryPhotos(actId) {
    const a = (ph.gallery && ph.gallery.activities || []).find((x) => x.id === actId);
    return a ? a.photos.map((p) => Object.assign({ actName: a.name, actDate: a.date }, p)) : [];
  }

  /** หน้าแรก: แถบ "ผลงานล่าสุด" (โหลดทีหลัง ไม่ทำให้หน้าแรกช้า) */
  function homeGalleryStrip() {
    loadGallery().then((g) => {
      const box = document.getElementById('home-gallery');
      if (!box || state.route !== 'home') return;
      const items = [];
      (g.activities || []).forEach((a) => a.photos.slice(0, 2).forEach((p) => items.push({ a, p })));
      if (!items.length) { box.remove(); return; }
      box.innerHTML = `<div class="section-head"><div><h2>ผลงานล่าสุด</h2><p>ภาพจากกิจกรรมสิ่งแวดล้อมที่ผ่านมา</p></div>
          <a class="link-more" href="#/gallery">ดูทั้งหมด ${ic('chevR', 'ic-sm')}</a></div>
        <div class="home-gal">${items.slice(0, 8).map(({ a, p }) => `
          <a class="home-gal-item" href="#/gallery" title="${esc(a.name)}"><img data-ph="${esc(p.id)}" alt="${esc(p.caption || a.name)}">
            <span>${esc(a.name)}</span></a>`).join('')}</div>`;
      fillThumbs();
    }).catch(() => { const box = document.getElementById('home-gallery'); if (box) box.remove(); });
  }

  /* ======================= ตารางกิจกรรมประจำปี (v2.8) =======================
   * รวม 3 แหล่ง: แผนประจำปี (plan.js) + กิจกรรมที่เปิดลงทะเบียนในระบบ (จับคู่ด้วยวันที่) + ภาพผลงานของกิจกรรมที่จัดไปแล้ว
   * ผู้ที่ยังไม่เข้าสู่ระบบเห็นตารางทั้งปี · เข้าสู่ระบบแล้วกด "จองเข้าร่วม" ได้ทันที */
  // v2.9: ผู้ดูแลแก้ไขตารางได้ในแอป (เก็บในชีต AnnualPlan) — ถ้าชีตยังว่าง/ยังไม่ติดตั้ง AnnualPlan.gs ใช้ docs/plan.js
  const FILE_PLAN = window.ANNUAL_PLAN || {};
  const PLAN = Object.assign({ fiscalYear: 0, title: 'ตารางกิจกรรมประจำปี', organizer: '', note: '', items: [] }, FILE_PLAN);
  const planSt = { src: 'file', loaded: false, serverOk: false };
  function calcFY() {
    const now = new Date();
    const be = Number(PLAN.fiscalYear) || (now.getMonth() >= 9 ? now.getFullYear() + 1 : now.getFullYear()) + 543;
    const ce = be - 543;
    return { be, start: `${ce - 1}-10-01`, end: `${ce}-09-30`,
      months: Array.from({ length: 12 }, (_, i) => `${i < 3 ? ce - 1 : ce}-${pad(((9 + i) % 12) + 1)}`) };
  }
  let FY = calcFY();
  /** ใช้ข้อมูลตารางจากเซิร์ฟเวอร์ (ผลจาก annualPlan / adminPlan*) */
  function applyPlan(r) {
    planSt.loaded = true; planSt.serverOk = true;
    if (!r || r.empty) return;
    const m = r.meta || {};
    PLAN.fiscalYear = Number(m.fiscalYear) || Number(FILE_PLAN.fiscalYear) || 0;
    ['title', 'organizer', 'note'].forEach((k) => { PLAN[k] = m[k] || ''; });
    if (!PLAN.title) PLAN.title = FILE_PLAN.title || 'ตารางกิจกรรมประจำปี';
    PLAN.items = r.items || [];
    planSt.src = 'sheet';
    FY = calcFY();
  }
  async function loadPlan(force) {
    if (planSt.loaded && !force) return PLAN;
    return once('plan', async () => {
      try { applyPlan(await api('annualPlan', { token: '' })); } catch (e) { planSt.loaded = true; /* เซิร์ฟเวอร์ยังไม่มี AnnualPlan.gs → ใช้ไฟล์ */ }
      return PLAN;
    });
  }
  const inFY = (d) => !!d && d >= FY.start && d <= FY.end;
  const SB_KEY = 'gs_sb_hide';
  const NO_SB = { login: 1, checkin: 1, admin: 1, calendar: 1, privacy: 1 };
  const LEVELS = [
    { n: 0, name: 'เริ่มต้นการเดินทาง', icon: 'sprout' },
    { n: 1, name: 'ต้นกล้าสีเขียว', icon: 'sprout' },
    { n: 3, name: 'ต้นไม้ใหญ่', icon: 'tree' },
    { n: 6, name: 'ผู้พิทักษ์สิ่งแวดล้อม', icon: 'leaf' },
    { n: 10, name: 'ฮีโร่โลกสีเขียว', icon: 'award' }
  ];
  const cars = {};   // รายการภาพของแต่ละสไลด์ (ใช้เปิดภาพใหญ่)

  const actDates = (a) => (a.slots && a.slots.length ? a.slots.map((s) => s.date) : [a.date]).filter(Boolean);
  const timeRange = (e) => (e.start ? `${e.start.replace(':', '.')}${e.end ? '–' + e.end.replace(':', '.') : ''} น.` : '');
  const addMin = (t, m) => { const [h, mm] = t.split(':').map(Number); const x = Math.min(23 * 60 + 59, h * 60 + mm + m); return `${pad(Math.floor(x / 60))}:${pad(x % 60)}`; };
  const entryHref = (e) => (e.act ? '#/act/' + encodeURIComponent(e.act.id) : '#/calendar/' + encodeURIComponent(e.key));
  const entryIcon = (e) => (e.icon && ICONS[e.icon] ? e.icon : typeInfo(e.type).icon);
  const calUrl = (key) => `${location.origin}${location.pathname}#/calendar${key ? '/' + encodeURIComponent(key) : ''}`;
  const daysText = (d) => { const n = daysUntil(d); return n === 0 ? 'วันนี้' : n === 1 ? 'พรุ่งนี้' : `อีก ${n} วัน`; };

  function planEntries() {
    const acts = (state.acts || []).filter((a) => actDates(a).some(inFY));
    const gal = ((ph.gallery && ph.gallery.activities) || []).filter((g) => inFY(g.date));
    const hist = (state.history && state.history.items) || [];
    const usedA = new Set(); const usedG = new Set();
    const pick = (list, used, test) => { const x = list.find((o) => !used.has(o.id) && test(o)); if (x) used.add(x.id); return x || null; };
    const out = (PLAN.items || []).map((p, i) => ({
      key: p.id || 'p' + (i + 1), plan: p, date: p.date, name: p.name, start: p.start || '', end: p.end || '', location: p.location || '',
      type: p.type || 'กิจกรรมสิ่งแวดล้อม', icon: p.icon, description: p.description || '', act: null, gal: null
    }));
    // ผูกกับกิจกรรมในระบบ: 1) ที่ผู้ดูแลเลือกไว้ (activityId) ก่อน  2) ที่เหลือจับคู่ด้วยวันที่
    out.forEach((e) => {
      const id = e.plan.activityId;
      if (!id) return;
      e.act = pick(acts, usedA, (a) => a.id === id);
      e.gal = pick(gal, usedG, (g) => g.id === id);
      if (e.act) { const d = actDates(e.act).find(inFY); if (d) e.date = d; }
    });
    out.forEach((e) => {
      if (!e.act && !e.plan.activityId) e.act = pick(acts, usedA, (a) => actDates(a).includes(e.date));
      if (!e.gal) e.gal = pick(gal, usedG, (g) => (e.act && g.id === e.act.id) || (!e.plan.activityId && (g.date === e.date || (g.date <= e.date && (g.lastDate || g.date) >= e.date))));
    });
    // กิจกรรมในระบบ/ผลงานที่ไม่อยู่ในแผน (ภายในปีงบเดียวกัน) แสดงต่อท้ายเป็น "กิจกรรมเพิ่มเติม"
    acts.forEach((a) => {
      if (usedA.has(a.id)) return;
      usedA.add(a.id);
      out.push({ key: 'a-' + a.id, extra: true, date: actDates(a).find(inFY), name: a.name, start: '', end: '', location: a.location || '', type: a.type, description: '',
        act: a, gal: pick(gal, usedG, (g) => g.id === a.id) });
    });
    gal.forEach((g) => {
      if (usedG.has(g.id)) return;
      out.push({ key: 'g-' + g.id, extra: true, date: g.date, name: g.name, start: '', end: '', location: g.location || '', type: g.type, description: '', act: null, gal: g });
    });
    const today = todayStr();
    out.forEach((e) => {
      if (e.act) {
        e.name = e.act.name || e.name;
        e.location = e.act.location || e.location;
        e.type = e.act.type || e.type;
        const s = (e.act.slots || []).find((x) => x.date === e.date && x.start);
        if (s) { e.start = s.start; e.end = s.end; }
      }
      e.h = hist.find((i) => (e.act && i.activityId === e.act.id) || (e.gal && i.activityId === e.gal.id)) ||
        hist.find((i) => i.date === e.date && i.status === 'attended') || null;
      e.past = e.act ? !!e.act.isPast : e.date < today;
    });
    return out.sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0));
  }

  function entryStatus(e) {
    const a = e.act;
    if (e.h && e.h.status === 'attended') return { k: 'attended', label: 'คุณเข้าร่วมแล้ว', pill: 'pill-ok', icon: 'award' };
    if (a && a.myReg && !e.past) {
      return a.myReg.pendingApproval ? { k: 'mine', label: 'จองแล้ว · รออนุมัติ', pill: 'pill-warn', icon: 'clock' }
        : { k: 'mine', label: 'คุณจองแล้ว', pill: 'pill-ok', icon: 'check' };
    }
    if (e.past) return { k: 'done', label: e.gal ? 'จัดไปแล้ว · มีภาพ' : 'จัดไปแล้ว', pill: 'pill-soft', icon: e.gal ? 'camera' : 'check' };
    if (a && a.canRegister) {
      return (a.slots || []).some((s) => !s.past && !s.full) ? { k: 'open', label: 'เปิดจองแล้ว', pill: 'pill-ok', icon: 'zap' }
        : { k: 'closed', label: 'ที่นั่งเต็มแล้ว', pill: 'pill-bad', icon: 'users' };
    }
    if (a && a.regStatus === 'not_yet') return { k: 'soon', label: `เปิดจอง ${fmtD(a.regStart)}`, pill: 'pill-warn', icon: 'clock' };
    if (a && a.regStatus === 'closed') return { k: 'closed', label: 'ปิดรับจองแล้ว', pill: 'pill-bad', icon: 'lock' };
    if (a) return { k: 'closed', label: 'ไม่เปิดรับกลุ่มของคุณ', pill: 'pill-soft', icon: 'lock' };
    return { k: 'planned', label: 'เปิดจองเร็วๆ นี้', pill: 'pill-info', icon: 'calendar' };
  }

  function planStats(list) {
    const done = list.filter((e) => e.past).length;
    const attended = state.history ? state.history.items.filter((i) => i.status === 'attended' && inFY(i.date)).length : null;
    const booked = list.filter((e) => e.act && e.act.myReg && !e.past).length;
    return { total: list.length, done, left: list.length - done, attended, booked };
  }
  function levelOf(n) {
    let i = 0;
    LEVELS.forEach((l, k) => { if (n >= l.n) i = k; });
    const cur = LEVELS[i]; const next = LEVELS[i + 1] || null;
    return { cur, next, pct: next ? Math.round((n - cur.n) / (next.n - cur.n) * 100) : 100 };
  }

  /** ปุ่มของแต่ละรายการ (sb = แบบย่อในแถบด้านซ้าย) */
  function entryActionsHtml(e, s, sb) {
    const b = sb ? 'btn-sm btn-block' : 'btn-sm';
    const out = [];
    if (s.k === 'mine') out.push(`<a class="btn btn-ghost ${b}" href="${entryHref(e)}">${ic('check', 'ic-sm')} จองแล้ว · ดูรายละเอียด</a>`);
    else if (!e.past && !state.user && s.k !== 'closed') out.push(`<button class="btn btn-primary ${b}" data-action="calBook" data-key="${esc(e.key)}">${ic('user', 'ic-sm')} เข้าสู่ระบบเพื่อจอง</button>`);
    else if (s.k === 'open') out.push(`<button class="btn btn-primary ${b}" data-action="calBook" data-key="${esc(e.key)}">${ic('zap', 'ic-sm')} จองเข้าร่วม</button>`);
    if (sb) {
      if (e.past && e.gal) out.push(`<button class="btn btn-ghost ${b}" data-action="carOpen" data-key="${esc(e.key)}">${ic('camera', 'ic-sm')} ดูภาพกิจกรรม (${e.gal.photos.length})</button>`);
      return out.join('');
    }
    if (e.act && !e.past && s.k !== 'mine') out.push(`<a class="btn btn-ghost btn-sm" href="${entryHref(e)}">${ic('info', 'ic-sm')} รายละเอียด / รอบเวลา</a>`);
    if (!e.past) {
      out.push(`<button class="btn btn-ghost btn-sm" data-action="calIcs" data-key="${esc(e.key)}">${ic('plusCal', 'ic-sm')} บันทึกลงปฏิทิน</button>`);
      out.push(`<button class="btn btn-ghost btn-sm" data-action="calShare" data-key="${esc(e.key)}">${ic('share', 'ic-sm')} ชวนเพื่อน</button>`);
    }
    return out.join('');
  }

  const isAdm = () => !!(state.user && state.user.isAdmin);
  /** แถบเครื่องมือผู้ดูแล ในแต่ละรายการของตารางปี */
  function entryAdminHtml(e) {
    if (!isAdm()) return '';
    const k = esc(e.key); const out = [];
    if (e.plan) out.push(`<button class="btn btn-ghost btn-sm" data-action="planEdit" data-key="${k}">${ic('edit', 'ic-sm')} แก้ไขวัน/เวลา/สถานที่</button>`);
    else if (e.act) out.push(`<button class="btn btn-ghost btn-sm" data-action="planAddFrom" data-key="${k}">${ic('plus', 'ic-sm')} เพิ่มเข้าตารางปี</button>`);
    if (e.act) out.push(`<button class="btn btn-ghost btn-sm" data-action="calEditAct" data-key="${k}">${ic('calendar', 'ic-sm')} แก้ไขรอบจองในระบบ</button>`);
    else if (!e.past && e.plan) out.push(`<button class="btn btn-ghost btn-sm btn-vis" data-action="calCreate" data-key="${k}">${ic('plus', 'ic-sm')} สร้างในระบบเพื่อเปิดจอง</button>`);
    return `<div class="cal-admin"><span class="cal-admin-tag">${ic('shield', 'ic-sm')} ผู้ดูแล</span>${out.join('')}</div>`;
  }

  /* ---------- แถบด้านซ้าย: ตารางกิจกรรมประจำปี ---------- */
  function renderSidebar() {
    document.body.classList.toggle('sb-off', !!NO_SB[state.route]);
    document.body.classList.toggle('sb-hidden', LS.get(SB_KEY) === 1);
    drawSidebar();
    if (NO_SB[state.route]) return;
    Promise.all(planJobs()).then(() => {
      drawSidebar();
      const hp = state.route === 'home' && document.getElementById('home-plan');
      if (hp) hp.innerHTML = homePlanHtml();
    });
  }
  /** ข้อมูลที่ตารางปีต้องใช้ (โหลดพร้อมกัน แต่ละอย่างพังได้โดยไม่กระทบอย่างอื่น) */
  function planJobs() {
    const jobs = [loadPlan(), loadActs().catch(() => null), loadGallery().catch(() => null)];
    if (state.token) jobs.push(loadHistory().catch(() => null));
    return jobs;
  }

  function drawSidebar() {
    const sb = document.getElementById('sidebar');
    const tab = document.getElementById('sb-tab');
    if (tab && !tab.innerHTML) tab.innerHTML = `${ic('calYear')}<span>ตารางปี</span>`;
    if (!sb || NO_SB[state.route]) return;
    const list = planEntries();
    const st = planStats(list);
    const next = list.find((e) => !e.past);
    const pct = st.total ? Math.round(st.done / st.total * 100) : 0;
    let month = '';
    const items = list.map((e) => {
      const m = e.date.slice(0, 7);
      const head = m !== month ? `<li class="sb-month">${MON_FULL[Number(m.slice(5)) - 1]} ${Number(m.slice(0, 4)) + 543}</li>` : '';
      month = m;
      const s = entryStatus(e); const d = parseD(e.date); const t = typeInfo(e.type);
      return `${head}<li><a class="sb-item is-${s.k}${e === next ? ' is-next' : ''}" href="${entryHref(e)}" title="${esc(e.name)} — ${esc(s.label)}">
        <span class="sb-date ${t.cls}"><b>${d.getDate()}</b><small>${MON[d.getMonth()]}</small></span>
        <span class="sb-txt"><b>${esc(e.name)}</b><small>${e.start ? timeRange(e) + ' · ' : ''}${esc(e.location)}</small></span>
        <span class="sb-st st-${s.k}">${ic(s.icon, 'ic-sm')}</span></a></li>`;
    }).join('');
    let me = '';
    if (state.user && st.attended != null) {
      const lv = levelOf(st.attended);
      me = `<a class="sb-me" href="#/calendar">${ic(lv.cur.icon)}<span><small>ระดับของคุณปีนี้</small><b>${esc(lv.cur.name)}</b>
        <i class="sb-me-bar"><i style="width:${lv.pct}%"></i></i><small>${lv.next ? `ร่วมแล้ว ${st.attended} · อีก ${lv.next.n - st.attended} กิจกรรมเป็น "${esc(lv.next.name)}"` : `ร่วมแล้ว ${st.attended} กิจกรรม สุดยอด!`}</small></span></a>`;
    } else if (!state.user) {
      me = `<a class="sb-me sb-me-guest" href="#/login">${ic('sprout')}<span><b>เข้าสู่ระบบเพื่อจองเข้าร่วม</b><small>สะสมระดับ ต้นกล้า → ฮีโร่โลกสีเขียว</small></span>${ic('chevR', 'ic-sm')}</a>`;
    }
    const nextHtml = next ? (() => {
      const s = entryStatus(next); const n = daysUntil(next.date);
      return `<div class="sb-next">
        <div class="sb-next-top"><span class="sb-kicker">${ic('star2', 'ic-sm')} กิจกรรมถัดไป</span>
          <span class="sb-count"><b>${n <= 1 ? (n === 0 ? 'วันนี้' : 'พรุ่งนี้') : n}</b>${n > 1 ? '<small>วัน</small>' : ''}</span></div>
        <a class="sb-next-name" href="${entryHref(next)}">${esc(next.name)}</a>
        <div class="sb-next-meta">${ic('calendar', 'ic-sm')}<span>${fmtDShort(next.date)}${next.start ? ' · ' + timeRange(next) : ''}</span></div>
        ${next.location ? `<div class="sb-next-meta">${ic('pin', 'ic-sm')}<span>${esc(next.location)}</span></div>` : ''}
        <div class="sb-next-act">${entryActionsHtml(next, s, true) || `<span class="pill ${s.pill}">${ic(s.icon, 'ic-sm')} ${esc(s.label)}</span>`}</div>
      </div>`;
    })() : '';
    const html = `
      <div class="sb-card">
        <div class="sb-head">
          <span class="sb-ic">${ic('calYear')}</span>
          <div><b>ตารางกิจกรรมประจำปี</b><small>ปีงบประมาณ ${FY.be}</small></div>
          <button class="icon-btn sb-hide" data-action="sbToggle" title="ซ่อนแถบตารางปี" aria-label="ซ่อนแถบตารางปี">${ic('panelL', 'ic-sm')}</button>
        </div>
        <div class="sb-prog"><div><b>${st.done}</b>/${st.total} กิจกรรมจัดไปแล้ว</div><span class="sb-track"><i style="width:${pct}%"></i></span></div>
        ${nextHtml}
        ${me}
        <ol class="sb-list">${items || '<li class="muted" style="padding:10px">ยังไม่มีแผนกิจกรรม</li>'}</ol>
        <div class="sb-foot">
          <a class="btn btn-ghost btn-sm" href="#/calendar">${ic('calYear', 'ic-sm')} ดูตารางเต็ม</a>
          <button class="btn btn-ghost btn-sm" data-action="calIcsAll" title="ดาวน์โหลดไฟล์ .ics เพิ่มทุกกิจกรรมลงปฏิทินในมือถือ/Outlook/Google">${ic('plusCal', 'ic-sm')} ลงปฏิทินทั้งปี</button>
        </div>
      </div>`;
    if (sb.dataset.html === html) return;      // ไม่มีอะไรเปลี่ยน — ไม่วาดใหม่ (รายการไม่กระโดด)
    const listEl = sb.querySelector('.sb-list');
    const keep = listEl ? listEl.scrollTop : null;
    sb.innerHTML = html; sb.dataset.html = html;
    const nl = sb.querySelector('.sb-list');
    if (nl) {
      if (keep != null) nl.scrollTop = keep;
      else { const n = nl.querySelector('.is-next'); if (n) nl.scrollTop = Math.max(0, n.parentElement.offsetTop - nl.offsetTop - 60); }
    }
  }

  /** หน้าแรกบนจอแคบ (ไม่มีแถบด้านซ้าย): แถบตารางปีแบบเลื่อนแนวนอน */
  function homePlanHtml() {
    const list = planEntries();
    if (!list.length) return '';
    const st = planStats(list);
    const next = list.find((e) => !e.past);
    const from = Math.max(0, (next ? list.indexOf(next) : list.length) - 1);
    return `<div class="section-head"><div><h2>ตารางกิจกรรมประจำปี ${FY.be}</h2>
        <p>จัดไปแล้ว ${st.done}/${st.total} กิจกรรม${next ? ` · ถัดไป${daysText(next.date)}` : ''}</p></div>
        <a class="link-more" href="#/calendar">ดูทั้งปี ${ic('chevR', 'ic-sm')}</a></div>
      <div class="plan-strip">${list.slice(from, from + 8).map((e) => {
        const s = entryStatus(e); const d = parseD(e.date); const t = typeInfo(e.type);
        return `<a class="ps-item is-${s.k}${e === next ? ' is-next' : ''}" href="${entryHref(e)}">
          <span class="sb-date ${t.cls}"><b>${d.getDate()}</b><small>${MON[d.getMonth()]}</small></span>
          <span class="sb-txt"><b>${esc(e.name)}</b><small>${e.start ? timeRange(e) + ' · ' : ''}${esc(e.location)}</small>
            <span class="pill ${s.pill}">${ic(s.icon, 'ic-sm')} ${e === next ? daysText(e.date) : esc(s.label)}</span></span></a>`;
      }).join('')}</div>`;
  }

  /* ---------- #/calendar — ตารางกิจกรรมทั้งปี (สาธารณะ) ---------- */
  async function renderCalendar(arg) {
    drawCalendar(arg);
    await Promise.all(planJobs());
    if (state.route !== 'calendar') return;
    drawCalendar(arg);
  }

  function calItemHtml(e, next) {
    const s = entryStatus(e); const d = parseD(e.date); const t = typeInfo(e.type);
    const photos = e.gal ? photosOf(e.gal) : [];
    return `<article class="cal-item is-${s.k}${e === next ? ' is-next' : ''}" id="ce-${esc(e.key)}">
      <div class="cal-date ${t.cls}">${ic(entryIcon(e), 'cal-bg')}<b>${d.getDate()}</b><span>${MON[d.getMonth()]} ${String(d.getFullYear() + 543).slice(2)}</span><small>${DOW[d.getDay()]}</small></div>
      <div class="cal-body">
        <div class="cal-top"><span class="pill ${s.pill}">${ic(s.icon, 'ic-sm')} ${esc(s.label)}</span>
          ${e === next ? `<span class="pill pill-next">${ic('star2', 'ic-sm')} กิจกรรมถัดไป · ${daysText(e.date)}</span>` : ''}
          ${e.extra ? '<span class="pill pill-soft">กิจกรรมเพิ่มเติม</span>' : ''}
          ${e.act && !e.past ? audienceHtml(e.act) : ''}</div>
        <h3>${esc(e.name)}</h3>
        <div class="cal-meta"><span>${ic('calendar', 'ic-sm')} ${fmtDLong(e.date)}</span>
          ${e.start ? `<span>${ic('clock', 'ic-sm')} ${timeRange(e)}</span>` : ''}
          ${e.location ? `<span>${ic('pin', 'ic-sm')} ${esc(e.location)}</span>` : ''}
          ${e.act && !e.past ? `<span>${ic('users', 'ic-sm')} ${seatsText(e.act)}</span>` : ''}
          ${e.gal && e.gal.participants ? `<span>${ic('users', 'ic-sm')} ผู้เข้าร่วม ${e.gal.participants} คน</span>` : ''}</div>
        ${e.description ? `<p class="cal-desc">${esc(e.description)}</p>` : ''}
        ${(() => { const x = entryActionsHtml(e, s, false); return x ? `<div class="cal-actions">${x}</div>` : ''; })()}
        ${entryAdminHtml(e)}
        ${photos.length ? carouselHtml('c-' + e.key, photos, e.name)
          : e.past ? `<div class="cal-nophoto">${ic('camera', 'ic-sm')} ภาพบรรยากาศกิจกรรมจะเผยแพร่ที่นี่เร็วๆ นี้</div>` : ''}
      </div>
    </article>`;
  }

  function drawCalendar(focus) {
    const list = planEntries();
    const st = planStats(list);
    const next = list.find((e) => !e.past);
    const curM = todayStr().slice(0, 7);
    const byMonth = {};
    list.forEach((e) => { (byMonth[e.date.slice(0, 7)] = byMonth[e.date.slice(0, 7)] || []).push(e); });
    const lv = state.user && st.attended != null ? levelOf(st.attended) : null;
    const scrollY = window.scrollY;
    view.innerHTML = `
      <section class="hero cal-hero">
        <svg class="hero-leaf" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1">${ICONS.leaf}</svg>
        <span class="eyebrow">${ic('calYear', 'ic-sm')} ปีงบประมาณ ${FY.be} · ต.ค. ${FY.be - 1} – ก.ย. ${FY.be}</span>
        <h1>${esc(PLAN.title)}</h1>
        <p>${PLAN.organizer ? esc(PLAN.organizer) + ' · ' : ''}ร่วมกันทำให้โรงพยาบาลของเราสะอาดและเขียวขึ้นทุกเดือน
          ${state.user ? '— แตะ <b>จองเข้าร่วม</b> เพื่อลงทะเบียนได้ทันที' : '— ดูตารางได้เลย แล้วเข้าสู่ระบบเพื่อจองเข้าร่วม'}</p>
        <div class="hero-stats cal-stats">
          <div class="hero-stat"><b>${st.total}</b><span>กิจกรรมทั้งปี</span></div>
          <div class="hero-stat"><b>${st.done}</b><span>จัดไปแล้ว</span></div>
          <div class="hero-stat"><b>${state.user ? (st.attended == null ? '–' : st.attended) : st.left}</b><span>${state.user ? 'คุณเข้าร่วมแล้ว' : 'รอคุณมาร่วม'}</span></div>
        </div>
        <div class="hero-actions">
          ${next ? `<button class="btn btn-white" data-action="calJump" data-key="${esc(next.key)}">${ic('star2')} กิจกรรมถัดไป · ${daysText(next.date)}</button>` : ''}
          <button class="btn btn-glass" data-action="calIcsAll">${ic('plusCal')} เพิ่มทั้งปีลงปฏิทิน</button>
          ${isAdm() ? `<button class="btn btn-glass" data-action="planPoster">${ic('image')} โปสเตอร์รวมกิจกรรม</button>` : ''}
          ${state.user ? '' : `<a class="btn btn-glass" href="#/login">${ic('user')} เข้าสู่ระบบเพื่อจอง</a>`}
        </div>
      </section>
      ${isAdm() ? `<section class="card plan-admin">
          <div class="pa-head"><span class="pa-ic">${ic('shield')}</span>
            <div><b>จัดการตารางกิจกรรมประจำปี (ผู้ดูแล)</b>
              <small>${planSt.src === 'sheet' ? 'ข้อมูลจากชีต AnnualPlan — แก้ไขแล้วทุกคนเห็นทันที'
                : planSt.serverOk ? 'ตอนนี้ใช้ข้อมูลจากไฟล์ plan.js — แก้ไขครั้งแรกระบบจะนำเข้าตารางทั้งหมดมาไว้ในชีตให้อัตโนมัติ'
                : 'ยังแก้ไขในแอปไม่ได้ — ต้องเพิ่มไฟล์ AnnualPlan.gs ใน Apps Script และ Deploy เวอร์ชันใหม่ก่อน (ดู README v2.9)'}</small></div></div>
          <div class="pa-actions">
            <button class="btn btn-primary btn-sm" data-action="planAdd">${ic('plus', 'ic-sm')} เพิ่มกิจกรรมในตาราง</button>
            <button class="btn btn-ghost btn-sm" data-action="planMeta">${ic('edit', 'ic-sm')} แก้ไขชื่อตาราง / ปีงบ</button>
            <button class="btn btn-ghost btn-sm" data-action="planPoster">${ic('image', 'ic-sm')} ทำโปสเตอร์รวมกิจกรรมที่กำลังจะมาถึง</button>
          </div>
        </section>` : ''}
      ${lv ? `<section class="cal-level card">
          <span class="cl-ic">${ic(lv.cur.icon, 'ic-lg')}</span>
          <div class="cl-main"><small>ระดับนักรักษ์โลกของคุณ ปี ${FY.be}</small><b>${esc(lv.cur.name)}</b>
            <span class="cl-track"><i style="width:${lv.pct}%"></i></span>
            <small>${lv.next ? `เข้าร่วมอีก <b>${lv.next.n - st.attended}</b> กิจกรรม เพื่อเลื่อนเป็น "${esc(lv.next.name)}"` : 'คุณคือแรงบันดาลใจของทุกคน ขอบคุณที่ร่วมทุกกิจกรรม!'}</small></div>
          <div class="cl-nums"><div><b>${st.attended}</b><small>เข้าร่วมแล้ว</small></div><div><b>${st.booked}</b><small>จองไว้</small></div></div>
        </section>`
        : state.user ? '' : `<section class="cal-level card cal-guest">
          <span class="cl-ic">${ic('sprout', 'ic-lg')}</span>
          <div class="cl-main"><b>มาเป็นส่วนหนึ่งของโรงพยาบาลสีเขียว</b>
            <small>เข้าสู่ระบบ (หรือสมัครใช้งาน) แล้วกดจองกิจกรรมได้ทันที ทุกครั้งที่เข้าร่วมจะสะสมระดับของคุณ</small>
            <div class="cl-levels">${LEVELS.slice(1).map((l) => `<span class="pill pill-soft">${ic(l.icon, 'ic-sm')} ${esc(l.name)}</span>`).join(`${ic('chevR', 'ic-sm')}`)}</div></div>
          <a class="btn btn-primary" href="#/login">${ic('user')} เข้าสู่ระบบ / สมัคร</a>
        </section>`}
      <nav class="cal-months" aria-label="เลือกเดือน">${FY.months.map((m) => {
        const es = byMonth[m] || []; const mi = Number(m.slice(5)) - 1;
        const allDone = es.length && es.every((e) => e.past);
        return `<button class="cal-mchip${m === curM ? ' is-now' : ''}${es.length ? '' : ' is-empty'}${allDone ? ' is-done' : ''}" data-action="calMonth" data-v="${m}" ${es.length ? '' : 'disabled'}>
          <b>${MON[mi]}</b><small>${es.length ? es.length + ' กิจกรรม' : '—'}</small>
          <span class="cal-dots">${es.map((e) => `<i class="d-${entryStatus(e).k}"></i>`).join('')}</span></button>`;
      }).join('')}</nav>
      <div class="cal-legend">
        <span><i class="d-open"></i> เปิดจองแล้ว</span><span><i class="d-planned"></i> เปิดจองเร็วๆ นี้</span>
        <span><i class="d-mine"></i> คุณจอง/เข้าร่วมแล้ว</span><span><i class="d-done"></i> จัดไปแล้ว</span>
      </div>
      <div class="cal-list">${FY.months.filter((m) => byMonth[m]).map((m) => {
        const mi = Number(m.slice(5)) - 1;
        return `<section class="cal-month" id="cm-${m}"><h2 class="gal-month">${MON_FULL[mi]} ${Number(m.slice(0, 4)) + 543}${m === curM ? ' <span class="pill pill-info">เดือนนี้</span>' : ''}</h2>
          ${byMonth[m].map((e) => calItemHtml(e, next)).join('')}</section>`;
      }).join('') || emptyHtml('calendar', 'ยังไม่มีแผนกิจกรรม', 'ผู้ดูแลเพิ่มรายการได้ที่ไฟล์ docs/plan.js')}</div>
      ${PLAN.note ? `<div class="tip" style="margin-top:20px">${ic('info')}<div>${esc(PLAN.note)}${PLAN.organizer ? ' · จัดโดย ' + esc(PLAN.organizer) : ''}</div></div>` : ''}
      <div class="footer">Green Somdej · ตารางกิจกรรมสิ่งแวดล้อมประจำปี ${FY.be}</div>`;
    initCarousels(view);
    fillThumbs();
    if (focus) {
      const el = document.getElementById('ce-' + focus);
      if (el) { setTimeout(() => { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('flash'); }, 60); }
    } else if (scrollY) window.scrollTo(0, scrollY);   // วาดใหม่หลังโหลดข้อมูล — ไม่เด้งกลับขึ้นบน
  }

  async function calBook(el) {
    const e = planEntries().find((x) => x.key === el.dataset.key);
    if (!e) return;
    if (!state.token) {
      state.returnTo = e.act ? '#/act/' + encodeURIComponent(e.act.id) : '#/calendar/' + encodeURIComponent(e.key);
      toast('กรุณาเข้าสู่ระบบก่อน แล้วระบบจะพากลับมาให้จองต่อ (ผู้ใช้ใหม่สมัครได้ที่หน้าเดียวกัน)');
      go('login'); return;
    }
    const a = e.act;
    if (!a) { go('calendar/' + encodeURIComponent(e.key)); return; }
    const avail = (a.slots || []).filter((s) => !s.past && !s.full);
    if (avail.length !== 1) { go('act/' + encodeURIComponent(a.id)); return; }   // หลายรอบ → ไปเลือกรอบในหน้ากิจกรรม
    const html = el.innerHTML;
    el.disabled = true; el.innerHTML = '<span class="spinner" style="width:16px;height:16px"></span> กำลังจอง…';
    try {
      const res = await api('register', { activityId: a.id, slotId: avail[0].id });
      state.current = res.activity; state.history = null;
      putAct(res.activity);
      if (state.route === 'calendar') drawCalendar();
      else if (state.route === 'home') { const hp = document.getElementById('home-plan'); if (hp) hp.innerHTML = homePlanHtml(); }
      successModal(res.activity, slotOf(res.activity, avail[0].id), res.moved);
      loadHistory().then(() => { drawSidebar(); if (state.route === 'calendar' && !document.querySelector('.modal')) drawCalendar(); }).catch(() => {});
    } catch (err) {
      toast(err.message, 'err');
      if (document.body.contains(el)) { el.disabled = false; el.innerHTML = html; }
    }
  }

  /* ---------- ผู้ดูแล: เพิ่ม / แก้ไข / ลบ รายการในตารางปี (v2.9) ---------- */
  const PLAN_ICON_OPTS = [['broom', 'เก็บขยะ / ทำความสะอาด'], ['leaf', 'สิ่งแวดล้อม / ต้นไม้'], ['sun', 'Big Cleaning Day'], ['moon', 'ปิดไฟ / Earth Hour'],
    ['megaphone', 'รณรงค์ / Road show'], ['award', 'ประกวด / มอบรางวัล'], ['users', 'ชุมชน / จิตอาสา'], ['book', 'อบรม / ให้ความรู้'], ['zap', 'พลังงาน'], ['star', 'อื่นๆ']];
  const planPayload = (p) => ({ date: p.date, start: p.start || '', end: p.end || '', name: p.name, type: p.type || '', icon: p.icon || '',
    location: p.location || '', description: p.description || '', activityId: p.activityId || '' });

  /** ตารางยังมาจากไฟล์ plan.js → นำเข้าไปไว้ในชีตก่อน (ครั้งแรกครั้งเดียว) · คืน { 'p1': 'Pxxxx', ... } */
  async function ensureSheetPlan() {
    if (planSt.src === 'sheet') return {};
    if (!planSt.serverOk) await loadPlan(true);
    if (planSt.src === 'sheet') return {};
    if (!planSt.serverOk) throw new Error('ยังแก้ไขตารางในแอปไม่ได้ — ต้องเพิ่มไฟล์ AnnualPlan.gs ใน Apps Script และ Deploy เวอร์ชันใหม่ก่อน');
    const r = await api('adminPlanImport', { meta: { fiscalYear: PLAN.fiscalYear, title: PLAN.title, organizer: PLAN.organizer, note: PLAN.note },
      items: PLAN.items.map(planPayload) });
    const map = {};
    (r.importedIds || []).forEach((id, i) => { map['p' + (i + 1)] = id; });
    applyPlan(r);
    toast('นำเข้าตารางจากไฟล์ plan.js ไปไว้ในชีต AnnualPlan แล้ว', 'ok');
    return map;
  }
  function afterPlanChange() {
    drawSidebar();
    if (state.route === 'calendar') drawCalendar();
  }
  async function savePlanItem(item) {
    const map = await ensureSheetPlan();
    if (item.id && map[item.id]) item.id = map[item.id];
    const r = await api('adminPlanSave', { item });
    applyPlan(r);
    afterPlanChange();
    return r.savedId;
  }

  function openPlanForm(key, prefill) {
    const e = key ? planEntries().find((x) => x.key === key) : null;
    const p = Object.assign({ name: '', date: '', start: '', end: '', type: 'กิจกรรมสิ่งแวดล้อม', icon: '', location: '', description: '', activityId: '' },
      e && e.plan ? e.plan : {}, prefill || {});
    const acts = (state.acts || []).filter((a) => actDates(a).some(inFY));
    const linkOpts = acts.map((a) => [a.id, `${fmtD(actDates(a).find(inFY))} · ${a.name}`]);
    if (p.activityId && !acts.some((a) => a.id === p.activityId)) linkOpts.unshift([p.activityId, `กิจกรรมรหัส ${p.activityId} (จัดไปแล้ว/ไม่แสดงในรายการ)`]);
    const types = Array.from(new Set(Object.keys(TYPES).concat(p.type ? [p.type] : [])));
    openModal(`
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
        <div><h3>${e && e.plan ? 'แก้ไขรายการในตารางปี' : 'เพิ่มกิจกรรมในตารางปี'}</h3>
          <p class="muted" style="margin:2px 0 0;font-size:13.5px">${esc(PLAN.title)} · ทุกคนเห็นการเปลี่ยนแปลงทันที (หน้าสาธารณะ)</p></div>
        <button class="icon-btn" data-action="closeModal" aria-label="ปิด">${ic('x')}</button>
      </div>
      <form id="plan-form" style="margin-top:16px" novalidate>
        <div class="form-error" id="plan-err"></div>
        <div class="field"><label>ชื่อกิจกรรม *</label><input class="input" name="name" value="${esc(p.name)}" maxlength="150" required placeholder="เช่น กิจกรรมเก็บขยะและทำความสะอาด"></div>
        <div class="row3">
          <div class="field"><label>วันที่ *</label><input class="input" type="date" name="date" value="${esc(p.date)}" required></div>
          <div class="field"><label>เวลาเริ่ม</label><input class="input" type="time" name="start" value="${esc(p.start)}"></div>
          <div class="field"><label>เวลาสิ้นสุด <small class="muted">(ถ้ามี)</small></label><input class="input" type="time" name="end" value="${esc(p.end)}"></div>
        </div>
        <div class="field"><label>สถานที่</label><input class="input" name="location" value="${esc(p.location)}" maxlength="200" placeholder="เช่น บริเวณสวนสมเด็จและรอบเขา"></div>
        <div class="row2">
          <div class="field"><label>ประเภท</label><select class="input" name="type">${types.map((t) => `<option ${t === p.type ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>
          <div class="field"><label>ไอคอน</label><select class="input" name="icon"><option value="">ตามประเภท</option>${PLAN_ICON_OPTS.map(([v, l]) => `<option value="${v}" ${v === p.icon ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
        </div>
        <div class="field"><label>รายละเอียด <small class="muted">(ไม่บังคับ)</small></label><textarea class="input" name="description" rows="2" maxlength="500">${esc(p.description)}</textarea></div>
        <div class="field"><label>ผูกกับกิจกรรมในระบบ (ปุ่มจองเข้าร่วม)</label>
          <select class="input" name="activityId"><option value="">อัตโนมัติ — จับคู่กิจกรรมในระบบที่จัดวันเดียวกัน</option>
            ${linkOpts.map(([v, l]) => `<option value="${esc(v)}" ${v === p.activityId ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
          <span class="hint">เลือกเองเมื่อวันในตารางกับรอบจองในระบบไม่ตรงกัน · ยังไม่มีกิจกรรมในระบบ = กด "สร้างในระบบเพื่อเปิดจอง" ในหน้าตารางปี</span></div>
        ${e && e.act ? `<div class="tip warn" style="margin-top:4px">${ic('info')}<div>รายการนี้เปิดจองในระบบแล้ว (<b>${esc(e.act.name)}</b>) — หน้าตารางแสดงวัน/เวลา/สถานที่ตาม "รอบจอง" ของกิจกรรมในระบบ
          <label class="check-line" style="margin:8px 0 4px"><input type="checkbox" name="syncAct" checked>
            <span><b>อัปเดตกิจกรรมในระบบให้ตรงด้วย</b> (สถานที่ + วัน/เวลารอบจอง) · ถ้ามีหลายรอบ หรือมีผู้จองแล้ว ระบบจะเปลี่ยนเฉพาะสถานที่ ส่วนรอบจองให้แก้ที่
            <a href="javascript:void 0" data-action="calEditAct" data-key="${esc(e.key)}">แก้ไขรอบจองในระบบ</a></span></label></div></div>` : ''}
        <div class="modal-actions" style="justify-content:space-between">
          <div>${e && e.plan ? `<button type="button" class="btn btn-ghost btn-danger-ghost" data-action="planDelete" data-key="${esc(e.key)}">${ic('trash', 'ic-sm')} ลบออกจากตาราง</button>` : ''}</div>
          <div style="display:flex;gap:10px"><button type="button" class="btn btn-ghost" data-action="closeModal">ยกเลิก</button>
            <button class="btn btn-primary">${ic('check')} ${e && e.plan ? 'บันทึกการแก้ไข' : 'เพิ่มลงตาราง'}</button></div>
        </div>
      </form>`, 'wide');
    bindForm('plan-form', 'plan-err', async (f) => {
      const item = {
        id: e && e.plan ? (e.plan.id || e.key) : '', name: f.name.value.trim(), date: f.date.value, start: f.start.value, end: f.end.value,
        location: f.location.value.trim(), type: f.type.value, icon: f.icon.value, description: f.description.value.trim(), activityId: f.activityId.value
      };
      if (!item.name) throw new Error('กรุณาระบุชื่อกิจกรรม');
      if (!item.date) throw new Error('กรุณาเลือกวันที่');
      if (item.start && item.end && item.start >= item.end) throw new Error('เวลาเริ่มต้องน้อยกว่าเวลาสิ้นสุด');
      if (!inFY(item.date) && !window.confirm(`วันที่นี้อยู่นอกปีงบประมาณ ${FY.be} จึงจะไม่แสดงในตารางปีนี้ — บันทึกต่อหรือไม่?`)) return;
      const linked = e && e.act;
      if (linked && !item.activityId) item.activityId = e.act.id; // คงการผูกไว้ แม้เลื่อนวัน
      const id = await savePlanItem(item);
      let note = '';
      if (linked && f.syncAct && f.syncAct.checked) {
        try { note = await syncLinkedAct(e.act.id, item); } catch (err) { note = 'แต่ยังอัปเดตกิจกรรมในระบบไม่ได้: ' + err.message; }
      }
      closeModal();
      toast((e && e.plan ? 'บันทึกการแก้ไขแล้ว — ทุกคนเห็นทันที' : 'เพิ่มลงตารางปีแล้ว') + (note ? ' · ' + note : ''), note && /ไม่ได้|ให้แก้/.test(note) ? '' : 'ok');
      if (state.route === 'calendar' && id) ACTIONS.calJump({ dataset: { key: id } });
    });
  }

  async function deletePlanItem(key) {
    const e = planEntries().find((x) => x.key === key);
    if (!e || !e.plan) return;
    const ok = await confirmModal('ลบออกจากตารางปี?', `<b>${esc(e.name)}</b><br><span class="muted">${fmtDLong(e.date)} — ลบเฉพาะรายการในตาราง
      ${e.act ? '· กิจกรรมและผู้ลงทะเบียนในระบบยังอยู่ (จะแสดงเป็น "กิจกรรมเพิ่มเติม")' : ''}</span>`, 'ลบรายการ', true);
    if (!ok) return;
    try {
      const map = await ensureSheetPlan();
      applyPlan(await api('adminPlanDelete', { id: map[key] || e.plan.id || key }));
      afterPlanChange();
      toast('ลบออกจากตารางปีแล้ว', 'ok');
    } catch (err) { toast(err.message, 'err'); }
  }

  function openPlanMeta() {
    openModal(`
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
        <div><h3>ชื่อตาราง / ปีงบประมาณ</h3><p class="muted" style="margin:2px 0 0;font-size:13.5px">แสดงที่หัวหน้า "ตารางปี" แถบด้านซ้าย และโปสเตอร์</p></div>
        <button class="icon-btn" data-action="closeModal" aria-label="ปิด">${ic('x')}</button>
      </div>
      <form id="pm-form" style="margin-top:16px" novalidate>
        <div class="form-error" id="pm-err"></div>
        <div class="row2">
          <div class="field"><label>ปีงบประมาณ (พ.ศ.)</label><input class="input" type="number" name="fiscalYear" min="2560" max="2700" value="${esc(FY.be)}">
            <span class="hint">ปีงบ ${FY.be} = ต.ค. ${FY.be - 1} – ก.ย. ${FY.be}</span></div>
          <div class="field"><label>ชื่อตาราง</label><input class="input" name="title" maxlength="150" value="${esc(PLAN.title)}"></div>
        </div>
        <div class="field"><label>ผู้จัด / หน่วยงานรับผิดชอบ</label><input class="input" name="organizer" maxlength="200" value="${esc(PLAN.organizer)}"></div>
        <div class="field"><label>หมายเหตุ</label><input class="input" name="note" maxlength="300" value="${esc(PLAN.note)}" placeholder="เช่น กำหนดการอาจมีการเปลี่ยนแปลงตามความเหมาะสม"></div>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="closeModal">ยกเลิก</button>
          <button class="btn btn-primary">${ic('check')} บันทึก</button></div>
      </form>`, 'wide');
    bindForm('pm-form', 'pm-err', async (f) => {
      const meta = { fiscalYear: Number(f.fiscalYear.value) || 0, title: f.title.value.trim(), organizer: f.organizer.value.trim(), note: f.note.value.trim() };
      if (meta.fiscalYear && (meta.fiscalYear < 2560 || meta.fiscalYear > 2700)) throw new Error('กรุณาระบุปีงบประมาณเป็น พ.ศ. เช่น 2570');
      await ensureSheetPlan();
      applyPlan(await api('adminPlanMeta', { meta }));
      closeModal(); afterPlanChange(); toast('บันทึกแล้ว', 'ok');
    });
  }

  /** แก้ไขกิจกรรมในระบบให้ตรงกับตาราง: สถานที่เสมอ · วัน/เวลาเฉพาะกรณีมีรอบเดียวและยังไม่มีผู้จอง (รหัสรอบผูกกับวัน-เวลา) */
  async function syncLinkedAct(actId, item) {
    await loadAdmin(true);
    const a = (state.adminActs || []).find((x) => x.id === actId);
    if (!a) return 'ไม่พบกิจกรรมในระบบ';
    const lines = String(a.slotsText || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const cap = lines.length === 1 ? ((/\s(\d+)\s*$/.exec(lines[0]) || [])[1] || '') : '';
    const newLine = item.date + (item.start ? ` ${item.start}-${item.end || addMin(item.start, 90)}` : '') + (cap ? ` ${cap}` : '');
    const slotChange = lines.length ? (lines.length === 1 && lines[0] !== newLine) : (a.activityDate !== item.date);
    const canSlot = lines.length <= 1 && !(a.registeredCount > 0);
    const locChange = !!item.location && item.location !== a.location;
    if (!locChange && !(slotChange && canSlot)) return slotChange ? 'มีผู้จองแล้ว/มีหลายรอบ — ให้แก้รอบจองในระบบเอง' : '';
    const payload = {
      id: a.id, name: a.name, type: a.type, location: locChange ? item.location : a.location, description: a.description || '',
      slotsText: slotChange && canSlot && lines.length ? newLine : (a.slotsText || ''),
      activityDate: slotChange && canSlot && !lines.length ? item.date : (lines.length ? '' : a.activityDate),
      regStart: a.regStart || '', regEnd: a.regEnd || '', requireCheckIn: !!a.requireCheckIn,
      audience: a.audience && a.audience.length ? a.audience : ['staff'], isPublic: !!a.isPublic
    };
    await api('adminSaveActivity', { activity: payload });
    adm.data = null; state.acts = null;
    await loadActs(true).catch(() => {});
    afterPlanChange();
    return slotChange && !canSlot ? 'อัปเดตสถานที่แล้ว — มีผู้จองแล้ว/มีหลายรอบ ให้แก้รอบจองในระบบเอง' : 'อัปเดตกิจกรรมในระบบให้ตรงแล้ว';
  }

  /** เปิดฟอร์มแก้ไขกิจกรรมในระบบ (รอบจอง) จากหน้าตารางปี */
  async function editLinkedAct(key) {
    const e = planEntries().find((x) => x.key === key);
    if (!e || !e.act) return;
    try { if (!(state.adminActs || []).some((a) => a.id === e.act.id)) await loadAdmin(true); } catch (err) { toast(err.message, 'err'); return; }
    if (!(state.adminActs || []).some((a) => a.id === e.act.id)) { toast('ไม่พบกิจกรรมนี้ในหน้าผู้ดูแล', 'err'); return; }
    openActForm(e.act.id, null, () => { state.acts = null; loadActs(true).then(afterPlanChange).catch(() => {}); });
  }

  /* ---------- โปสเตอร์รวมกิจกรรมที่กำลังจะมาถึง (v2.9) ---------- */
  const PLAN_POSTER_MAX = { a4: 8, square: 5 };
  function openPlanPoster() {
    const all = planEntries().filter((e) => !e.past);
    if (!all.length) { toast('ไม่มีกิจกรรมที่กำลังจะมาถึงในตารางปีนี้'); return; }
    openPosterModal({ plan: true, name: 'กิจกรรมที่กำลังจะมาถึง', all, sel: all.slice(0, PLAN_POSTER_MAX.a4).map((_, i) => i) });
  }
  const planPosterEntries = (a, fmt) => a.sel.slice().sort((x, y) => x - y).map((i) => a.all[i]).slice(0, PLAN_POSTER_MAX[fmt]);
  function planPosterPickHtml(a) {
    return `<div class="field" style="margin:0"><label>กิจกรรมบนโปสเตอร์ <small class="muted">(A4 สูงสุด ${PLAN_POSTER_MAX.a4} · สี่เหลี่ยมสูงสุด ${PLAN_POSTER_MAX.square} รายการแรกที่เลือก)</small></label>
      <div class="pp-list" id="pp-list">${a.all.map((e, i) => `<label class="pp-item"><input type="checkbox" value="${i}" ${a.sel.includes(i) ? 'checked' : ''}>
        <span><b>${fmtDShort(e.date)}</b> ${esc(e.name)}</span></label>`).join('')}</div></div>`;
  }
  function posterTag(e) {
    const a = e.act;
    if (a && a.canRegister) return ['เปิดจองแล้ว', '#10a37f'];
    if (a && a.regStatus === 'not_yet' && a.regStart) { const d = parseD(a.regStart); return [`เปิดจอง ${d.getDate()} ${MON[d.getMonth()]}`, '#f59e0b']; }
    return ['เร็วๆ นี้', '#0ea5e9'];
  }
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = (s) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f))); return `rgb(${c(16)},${c(8)},${c(0)})`; };
  const fitLine = (ctx, text, maxW) => { const l = wrapText(ctx, text, maxW); return l.length > 1 ? l[0].replace(/.{0,1}$/, '…') : (l[0] || ''); };

  /** แถวกิจกรรม 1 รายการบนโปสเตอร์ (dark = พื้นเข้ม) */
  function posterRow(ctx, e, x, y, w, h, dark) {
    const t = typeInfo(e.type); const d = parseD(e.date);
    shadowed(ctx, dark ? 0 : 22, dark ? 0 : 8, 'rgba(5,59,51,.12)', () => {
      ctx.fillStyle = dark ? 'rgba(255,255,255,.12)' : '#fff'; roundRect(ctx, x, y, w, h, Math.min(26, h * 0.24)); ctx.fill();
    });
    const bw = Math.round(h * 0.92), bx = x + (h - bw) / 2 * 0.6, by = y + (h - bw) / 2;
    const g = ctx.createLinearGradient(bx, by, bx + bw, by + bw); g.addColorStop(0, shade(t.color, 0.78)); g.addColorStop(1, t.color);
    ctx.fillStyle = g; roundRect(ctx, bx, by, bw, bw, bw * 0.22); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.font = `700 ${Math.round(bw * 0.4)}px ${PF}`; ctx.fillText(String(d.getDate()), bx + bw / 2, by + bw * 0.52);
    ctx.font = `600 ${Math.round(bw * 0.17)}px ${PF}`; ctx.fillText(`${MON[d.getMonth()]} ${String(d.getFullYear() + 543).slice(2)}`, bx + bw / 2, by + bw * 0.8);
    ctx.textAlign = 'left';
    const [tag, tc] = posterTag(e);
    const ts = Math.max(16, Math.min(24, Math.round(h * 0.17)));
    ctx.font = `600 ${ts}px ${PF}`;
    const tw = ctx.measureText(tag).width + ts * 1.6;
    const tx = x + w - tw - h * 0.18, ty = y + h * 0.16;
    pill(ctx, tx, ty, tag, ts, tc, '#fff');
    const lx = bx + bw + h * 0.2, nameSize = Math.round(Math.min(38, h * 0.3));
    ctx.fillStyle = dark ? '#fff' : '#0d1f1a'; ctx.font = `700 ${nameSize}px ${PF}`;
    ctx.fillText(fitLine(ctx, e.name, tx - lx - 16), lx, y + h * 0.37);
    const ms = Math.round(Math.min(26, h * 0.2));
    ctx.fillStyle = dark ? 'rgba(255,255,255,.85)' : '#4b5f58'; ctx.font = `500 ${ms}px ${PF}`;
    const when = `วัน${DOW[d.getDay()]}${e.start ? ' · ' + timeRange(e) : ''}`;
    if (h >= 90 && e.location) {
      ctx.fillText(fitLine(ctx, when, w - (lx - x) - 20), lx, y + h * 0.63);
      ctx.fillText(fitLine(ctx, 'สถานที่: ' + e.location, w - (lx - x) - 24), lx, y + h * 0.87);
    } else {
      ctx.fillText(fitLine(ctx, when + (e.location ? ' · ' + e.location : ''), w - (lx - x) - 20), lx, y + h * 0.74);
    }
  }

  function planPosterA4(a, msg) {
    const W = 1240, H = 1754;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, W * 0.4, H);
    bg.addColorStop(0, '#e6fbf1'); bg.addColorStop(0.5, '#f4fcff'); bg.addColorStop(1, '#e3f7ec');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    circle(ctx, W - 60, 120, 300, 'rgba(52,199,154,.16)');
    circle(ctx, 40, 1000, 220, 'rgba(14,165,233,.07)');
    leafShape(ctx, 60, 560, 1.1, -0.5, 'rgba(16,163,127,.12)');
    plumeria(ctx, 860, 120, 40, 0.3, 0.9);
    plumeria(ctx, 90, 1250, 30, 0.7, 0.7);

    drawLogoHeader(ctx, 70, 60, 92, true);
    pill(ctx, 70, 196, `ตารางกิจกรรมสิ่งแวดล้อม ปีงบ ${FY.be}`, 28, '#0e8a6a', '#fff');
    const mW = 220, mH = 252, mX = W - 70 - mW, mY = 56;
    drawMascotCard(ctx, mX, mY, mW, mH, 32);
    speechBubble(ctx, mX - 90, mY + mH + 20, 310, 92, mX + 110, mY + mH, msg, 27);
    ctx.fillStyle = '#053b33'; ctx.font = `700 70px ${PF}`;
    ctx.fillText('กิจกรรมที่กำลังจะมาถึง', 70, 340);
    ctx.fillStyle = '#3d5a52'; ctx.font = `500 29px ${PF}`;
    wrapText(ctx, PLAN.organizer || 'ร่วมกันสร้างโรงพยาบาลสีเขียวไปด้วยกัน', mX - 70 - 120).slice(0, 2).forEach((l, i) => ctx.fillText(l, 70, 396 + i * 40));

    const list = planPosterEntries(a, 'a4');
    const more = a.all.length - list.length;
    const top = 470, bottom = H - 96 - 250 - (more > 0 ? 64 : 34);
    const gap = 14, rowH = Math.min(140, Math.floor((bottom - top) / Math.max(1, list.length)) - gap);
    list.forEach((e, i) => posterRow(ctx, e, 70, top + i * (rowH + gap), W - 140, rowH, false));
    if (more > 0) {
      ctx.fillStyle = '#0b6b55'; ctx.font = `600 28px ${PF}`; ctx.textAlign = 'center';
      ctx.fillText(`และอีก ${more} กิจกรรม — สแกน QR ดูตารางทั้งปี`, W / 2, top + list.length * (rowH + gap) + 30); ctx.textAlign = 'left';
    }

    const qX = 70, qY = H - 96 - 250, qW = W - 140, qH = 222;
    shadowed(ctx, 50, 18, 'rgba(5,59,51,.18)', () => { ctx.fillStyle = '#fff'; roundRect(ctx, qX, qY, qW, qH, 36); ctx.fill(); });
    ctx.fillStyle = '#053b33'; ctx.font = `700 38px ${PF}`; ctx.fillText('สแกนดูตารางทั้งปี & จองเข้าร่วม', qX + 46, qY + 62);
    ['สแกน QR Code ด้วยกล้องมือถือ', 'เข้าสู่ระบบ (รหัสพนักงาน หรืออีเมล)', 'กด "จองเข้าร่วม" กิจกรรมที่สนใจ'].forEach((t, i) => {
      const sy = qY + 112 + i * 44;
      circle(ctx, qX + 66, sy - 10, 21, ['#10a37f', '#0ea5e9', '#f59e0b'][i]);
      ctx.fillStyle = '#fff'; ctx.font = `700 24px ${PF}`; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), qX + 66, sy - 1); ctx.textAlign = 'left';
      ctx.fillStyle = '#0d1f1a'; ctx.font = `500 28px ${PF}`; ctx.fillText(t, qX + 102, sy);
    });
    const qs = 170, qx = qX + qW - qs - 40, qy = qY + 26;
    const g2 = ctx.createLinearGradient(qx, qy, qx + qs, qy + qs); g2.addColorStop(0, '#34c79a'); g2.addColorStop(1, '#0e8a6a');
    ctx.fillStyle = g2; roundRect(ctx, qx - 12, qy - 12, qs + 24, qs + 24, 26); ctx.fill();
    ctx.fillStyle = '#fff'; roundRect(ctx, qx - 4, qy - 4, qs + 8, qs + 8, 20); ctx.fill();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(renderQR(document.createElement('canvas'), calUrl(), 1200), qx, qy, qs, qs);
    ctx.imageSmoothingEnabled = true;

    const fg = ctx.createLinearGradient(0, H - 100, W, H); fg.addColorStop(0, '#053b33'); fg.addColorStop(1, '#0e8a6a');
    ctx.fillStyle = fg; ctx.fillRect(0, H - 96, W, 96);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = `600 26px ${PF}`;
    ctx.fillText(PLAN.note ? `${PLAN.title} · ${PLAN.note}` : PLAN.title, W / 2, H - 54);
    ctx.globalAlpha = 0.7; ctx.font = `400 19px ${PF}`; ctx.fillText(calUrl(), W / 2, H - 22); ctx.globalAlpha = 1; ctx.textAlign = 'left';
    return c;
  }

  function planPosterSquare(a, msg) {
    const W = 1080, H = 1080;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#053b33'); bg.addColorStop(0.55, '#0e8a6a'); bg.addColorStop(1, '#0891b2');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    circle(ctx, W - 40, 60, 260, 'rgba(255,255,255,.08)');
    plumeria(ctx, W - 110, 110, 46, 0.4, 0.95);
    drawLogoHeader(ctx, 56, 44, 72, false);
    pill(ctx, 56, 146, `ตารางกิจกรรมสิ่งแวดล้อม ปีงบ ${FY.be}`, 24, 'rgba(255,255,255,.18)', '#fff');
    ctx.fillStyle = '#fff'; ctx.font = `700 54px ${PF}`; ctx.fillText('กิจกรรมที่กำลังจะมาถึง', 56, 258);
    const list = planPosterEntries(a, 'square');
    const top = 284, bottom = 766, gap = 10;
    const rowH = Math.min(112, Math.floor((bottom - top) / Math.max(1, list.length)) - gap);
    list.forEach((e, i) => posterRow(ctx, e, 56, top + i * (rowH + gap), W - 112, rowH, true));

    const mW = 190, mH = 220, mX = 56, mY = H - mH - 40;
    drawMascotCard(ctx, mX, mY, mW, mH, 28);
    speechBubble(ctx, mX + mW + 20, mY + 40, 330, 104, mX + mW - 10, mY + 120, msg, 27);
    const qs = 190, qx = W - qs - 76, qy = H - qs - 92;
    shadowed(ctx, 40, 14, 'rgba(0,0,0,.25)', () => { ctx.fillStyle = '#fff'; roundRect(ctx, qx - 20, qy - 20, qs + 40, qs + 84, 28); ctx.fill(); });
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(renderQR(document.createElement('canvas'), calUrl(), 1000), qx, qy, qs, qs);
    ctx.imageSmoothingEnabled = true;
    ctx.fillStyle = '#0b6b55'; ctx.font = `700 24px ${PF}`; ctx.textAlign = 'center';
    ctx.fillText('สแกนจองเข้าร่วม', qx + qs / 2, qy + qs + 42); ctx.textAlign = 'left';
    return c;
  }

  /* ---------- เพิ่มลงปฏิทิน (.ics) ---------- */
  function icsEvent(e) {
    const icsEsc = (v) => String(v || '').replace(/[\\;,]/g, (m) => '\\' + m).replace(/\n/g, '\\n');
    const d = e.date.replace(/-/g, '');
    const L = ['BEGIN:VEVENT', `UID:gs${FY.be}-${e.key}-${d}@green-somdej`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`];
    if (e.start) {
      L.push(`DTSTART:${d}T${e.start.replace(':', '')}00`, `DTEND:${d}T${(e.end || addMin(e.start, 90)).replace(':', '')}00`);
    } else {
      const nd = parseD(e.date); nd.setDate(nd.getDate() + 1);
      L.push(`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${nd.getFullYear()}${pad(nd.getMonth() + 1)}${pad(nd.getDate())}`);
    }
    L.push(`SUMMARY:${icsEsc(e.name)}`, `LOCATION:${icsEsc(e.location)}`,
      `DESCRIPTION:${icsEsc((e.description ? e.description + '\n' : '') + 'จองเข้าร่วม: ' + (e.act ? actUrl(e.act.id) : calUrl(e.key)))}`,
      'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:พรุ่งนี้มีกิจกรรมสิ่งแวดล้อม', 'END:VALARM', 'END:VEVENT');
    return L;
  }
  function saveIcs(list, name) {
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Green Somdej//Annual Plan//TH', 'CALSCALE:GREGORIAN',
      `X-WR-CALNAME:${name.replace(/[,;]/g, ' ')}`].concat(...list.map(icsEvent), ['END:VCALENDAR']);
    saveBlob(new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' }), `${safeFile(name)}.ics`);
  }

  /* ---------- สไลด์ภาพกิจกรรม (ปัดซ้าย-ขวา / ลูกศร / จุด / เล่นอัตโนมัติ) ---------- */
  const photosOf = (g) => (g.photos || []).map((p) => Object.assign({ actName: g.name, actDate: g.date }, p));
  function carouselHtml(id, photos, name) {
    if (!photos.length) return '';
    cars[id] = photos;
    const n = photos.length;
    return `<div class="car" data-car="${esc(id)}"${n > 1 ? ' data-auto="1"' : ''}>
      <div class="car-track" tabindex="0" aria-label="ภาพกิจกรรม ${esc(name)} ${n} ภาพ — ปัดหรือกดลูกศรเพื่อเลื่อน">
        ${photos.map((p, i) => `<button class="car-slide" data-action="carView" data-car="${esc(id)}" data-i="${i}" aria-label="ดูภาพที่ ${i + 1} แบบเต็มจอ">
          <img data-ph="${esc(p.id)}" alt="${esc(p.caption || name)}">${p.caption ? `<span class="car-cap">${esc(p.caption)}</span>` : ''}</button>`).join('')}
      </div>
      <span class="car-badge">${ic('camera', 'ic-sm')} <b>1</b>/${n}</span>
      ${n > 1 ? `<button class="car-nav prev" data-action="carNav" data-car="${esc(id)}" data-v="-1" aria-label="ภาพก่อนหน้า">${ic('chevL')}</button>
        <button class="car-nav next" data-action="carNav" data-car="${esc(id)}" data-v="1" aria-label="ภาพถัดไป">${ic('chevR')}</button>
        ${n <= 15 ? `<div class="car-dots">${photos.map((_, i) => `<button class="car-dot${i ? '' : ' on'}" data-action="carGo" data-car="${esc(id)}" data-i="${i}" aria-label="ภาพที่ ${i + 1}"></button>`).join('')}</div>` : ''}` : ''}
    </div>`;
  }
  const carEl = (id) => Array.from(document.querySelectorAll('.car')).find((c) => c.dataset.car === id);
  const carIdx = (car) => { const t = car.querySelector('.car-track'); return Math.round(t.scrollLeft / Math.max(1, t.clientWidth)); };
  function carMark(car, i) {
    car.querySelectorAll('.car-dot').forEach((d, k) => d.classList.toggle('on', k === i));
    const b = car.querySelector('.car-badge b'); if (b) b.textContent = i + 1;
  }
  function carGo(car, i) {
    const t = car.querySelector('.car-track'); const n = t.children.length;
    i = (i + n) % n;
    t.scrollTo({ left: i * t.clientWidth, behavior: 'smooth' });
    carMark(car, i);
  }
  function initCarousels(root) {
    root.querySelectorAll('.car:not([data-init])').forEach((car) => {
      car.dataset.init = '1';
      const t = car.querySelector('.car-track');
      let tm = null;
      t.addEventListener('scroll', () => { clearTimeout(tm); tm = setTimeout(() => carMark(car, carIdx(car)), 60); }, { passive: true });
      const hold = () => { car.dataset.hold = Date.now(); };
      t.addEventListener('touchstart', hold, { passive: true });
      t.addEventListener('wheel', hold, { passive: true });
      t.addEventListener('keydown', (ev) => {
        if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { ev.preventDefault(); hold(); carGo(car, carIdx(car) + (ev.key === 'ArrowLeft' ? -1 : 1)); }
      });
    });
  }
  // เล่นอัตโนมัติทุก 5 วินาที เฉพาะสไลด์ที่มองเห็นอยู่ · หยุดเมื่อเมาส์ชี้/ผู้ใช้เพิ่งปัด/เปิดหน้าต่างอื่น/ตั้งค่าลดการเคลื่อนไหว
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  setInterval(() => {
    if (reduceMotion.matches || document.hidden || document.querySelector('.modal-back')) return;
    document.querySelectorAll('.car[data-auto]').forEach((car) => {
      if (car.matches(':hover') || car.contains(document.activeElement) || Date.now() - (Number(car.dataset.hold) || 0) < 12000) return;
      const r = car.getBoundingClientRect();
      if (!r.width || r.bottom < 60 || r.top > window.innerHeight - 60) return;
      carGo(car, carIdx(car) + 1);
    });
  }, 5000);

  /* ---------- ฟอร์มเพิ่ม/แก้ไขกิจกรรม ---------- */
  async function openActForm(id, prefill, onSaved) {
    let a = null;
    if (id) a = (state.adminActs || []).find((x) => x.id === id) || (adm.reg && adm.reg.activity.id === id ? adm.reg.activity : null);
    const types = (adm.data && adm.data.types) || ['อบรม', 'กิจกรรมรณรงค์', 'กิจกรรมสิ่งแวดล้อม', 'ประชุม/สัมมนา', 'อื่นๆ'];
    const v = a || Object.assign({ name: '', type: types[0], location: '', description: '', activityDate: '', regStart: '', regEnd: '', requireCheckIn: true, slotsText: '', audience: ['staff'], isPublic: true }, prefill || {});
    const aud = v.audience && v.audience.length ? v.audience : ['staff'];
    openModal(`
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
        <div><h3>${a ? 'แก้ไขกิจกรรม' : 'เพิ่มกิจกรรมใหม่'}</h3><p class="muted" style="margin:2px 0 0;font-size:13.5px">${a ? esc(a.name) : 'กรอกข้อมูลแล้วกดบันทึก — พนักงานจะเห็นในแอปทันที'}</p></div>
        <button class="icon-btn" data-action="closeModal" aria-label="ปิด">${ic('x')}</button>
      </div>
      <form id="act-form" style="margin-top:16px" novalidate>
        <div class="form-error" id="act-err"></div>
        <div class="field"><label>ชื่อกิจกรรม *</label><input class="input" name="name" value="${esc(v.name)}" maxlength="150" required></div>
        <div class="row2">
          <div class="field"><label>ประเภท</label><select class="input" name="type">${types.map((t) => `<option ${t === v.type ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>
          <div class="field"><label>สถานที่</label><input class="input" name="location" value="${esc(v.location)}" placeholder="เช่น ห้องประชุมใหญ่ อาคาร 1"></div>
        </div>
        <div class="field"><label>รายละเอียด</label><textarea class="input" name="description" rows="2">${esc(v.description)}</textarea></div>
        <div class="field">
          <label>รอบวันที่ / เวลา</label>
          <div class="slot-builder">
            <input class="input" type="date" id="sb-date">
            <input class="input" type="time" id="sb-start" value="09:00">
            <input class="input" type="time" id="sb-end" value="12:00">
            <input class="input" type="number" id="sb-cap" min="0" placeholder="รับ (คน)">
            <button type="button" class="btn btn-ghost" data-action="sbAdd">${ic('plus', 'ic-sm')} เพิ่มรอบ</button>
          </div>
          <textarea class="input mono" name="slotsText" rows="4" placeholder="2026-11-20 09:00-12:00 30&#10;2026-11-20 13:00-16:00&#10;2026-11-21">${esc(v.slotsText)}</textarea>
          <span class="hint">บรรทัดละ 1 รอบ: <code>ปปปป-ดด-วว ชช:นน-ชช:นน จำนวนที่รับ</code> · ไม่ใส่จำนวน = ไม่จำกัด · ไม่ใส่เวลา = ทั้งวัน</span>
        </div>
        <div class="row3">
          <div class="field"><label>วันที่จัด <small class="muted">(ถ้าไม่ใส่รอบ)</small></label><input class="input" type="date" name="activityDate" value="${esc(v.activityDate || '')}"></div>
          <div class="field"><label>เปิดรับลงทะเบียน</label><input class="input" type="date" name="regStart" value="${esc(v.regStart || '')}"></div>
          <div class="field"><label>ปิดรับลงทะเบียน</label><input class="input" type="date" name="regEnd" value="${esc(v.regEnd || '')}"></div>
        </div>
        <fieldset class="vis-box">
          <legend>${ic('eye', 'ic-sm')} ใครเห็นกิจกรรมนี้บ้าง</legend>
          <div class="aud-picks">${USER_TYPES.map((t) => t.id === 'staff'
            ? `<label class="aud-pick" title="บุคลากรโรงพยาบาลเห็นทุกกิจกรรมเสมอ"><input type="checkbox" checked disabled><span>${ic(t.icon, 'ic-sm')} ${esc(t.label)} <small class="muted">(เสมอ)</small></span></label>`
            : `<label class="aud-pick"><input type="checkbox" name="aud" value="${t.id}" ${aud.includes(t.id) ? 'checked' : ''}><span>${ic(t.icon, 'ic-sm')} ${esc(t.label)}</span></label>`).join('')}
            <button type="button" class="btn btn-ghost btn-sm" data-action="audAll">เลือกบุคคลภายนอกทั้งหมด</button>
          </div>
          <span class="hint">บุคลากร รพ. เห็นและลงทะเบียนได้ทุกกิจกรรม · บุคคลภายนอกกลุ่มที่ไม่ได้เลือก <b>จะไม่เห็นกิจกรรมนี้เลย</b> (รวมถึงเปิดจากลิงก์/QR) และลงทะเบียนหน้างานไม่ได้</span>
          <label class="check-line" style="margin-top:10px"><input type="checkbox" name="isPublic" ${v.isPublic ? 'checked' : ''}>
            <span><b>แสดงต่อสาธารณะ</b> — ผู้ที่ยังไม่เข้าสู่ระบบเห็นรายละเอียดกิจกรรมนี้ได้ (เหมาะกับโปสเตอร์/QR ประชาสัมพันธ์) · ไม่ติ๊ก = ต้องเข้าสู่ระบบก่อนจึงเห็น</span></label>
        </fieldset>
        <label class="check-line"><input type="checkbox" name="requireCheckIn" ${v.requireCheckIn ? 'checked' : ''}> ต้องเช็คอินหน้างานด้วย QR (นับว่าเข้าร่วมเมื่อเช็คอินแล้ว)</label>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="closeModal">ยกเลิก</button>
          <button class="btn btn-primary">${ic('check')} ${a ? 'บันทึกการแก้ไข' : 'เพิ่มกิจกรรม'}</button></div>
      </form>`, 'wide');
    bindForm('act-form', 'act-err', async (f) => {
      const payload = {
        id: a ? a.id : '', name: f.name.value.trim(), type: f.type.value, location: f.location.value.trim(),
        description: f.description.value.trim(), slotsText: f.slotsText.value.trim(), activityDate: f.activityDate.value,
        regStart: f.regStart.value, regEnd: f.regEnd.value, requireCheckIn: f.requireCheckIn.checked,
        audience: ['staff'].concat(Array.from(f.querySelectorAll('input[name="aud"]:checked')).map((x) => x.value)),
        isPublic: f.isPublic.checked
      };
      if (!payload.name) throw new Error('กรุณาระบุชื่อกิจกรรม');
      if (!payload.slotsText && !payload.activityDate) throw new Error('กรุณาเพิ่มรอบวันที่/เวลา หรือระบุวันที่จัดอย่างน้อย 1 อย่าง');
      const saved = await api('adminSaveActivity', { activity: payload });
      closeModal();
      toast(a ? 'บันทึกการแก้ไขแล้ว' : 'เพิ่มกิจกรรมแล้ว', 'ok');
      state.acts = null; adm.data = null;
      if (onSaved) { onSaved(saved); return; }
      if (a && adm.reg && adm.reg.activity.id === a.id && /^#\/admin\/act\//.test(location.hash)) renderAdminAct(a.id);
      else if (!a) go('admin/act/' + encodeURIComponent(saved.id));
      else route();
    });
  }

  function slotBuilderAdd() {
    const d = document.getElementById('sb-date').value;
    const s = document.getElementById('sb-start').value;
    const e = document.getElementById('sb-end').value;
    const cap = document.getElementById('sb-cap').value;
    if (!d) { toast('เลือกวันที่ของรอบก่อน', 'err'); return; }
    if (s && e && s >= e) { toast('เวลาเริ่มต้องน้อยกว่าเวลาสิ้นสุด', 'err'); return; }
    const line = d + (s && e ? ` ${s}-${e}` : '') + (Number(cap) > 0 ? ` ${Number(cap)}` : '');
    const ta = document.querySelector('#act-form [name="slotsText"]');
    ta.value = (ta.value.trim() ? ta.value.trim() + '\n' : '') + line;
  }

  /* ---------- QR เช็คอินหน้างาน ---------- */
  /** ลิงก์เช็คอิน → หน้า #/checkin ในแอปนี้ (?ci=TOKEN) แทนหน้า Apps Script (?page=checkin)
   *  เพราะหน้า Apps Script เปิดไม่ได้/ค้างโหลดบนมือถือที่ล็อกอิน Google หลายบัญชี */
  function fixCheckinUrl(url) {
    if (!url) return url;
    try {
      const token = new URL(url).searchParams.get('actoken');
      if (!token) return url;
      return `${location.origin}${location.pathname}?ci=${encodeURIComponent(token)}`;
    } catch (e) { return url; }
  }

  async function openCheckinQr(a) {
    openModal(`<div style="text-align:center;padding:30px 0"><span class="spinner" style="color:var(--brand-500)"></span><p class="muted">กำลังสร้าง QR เช็คอิน...</p></div>`);
    let r;
    try { r = await api('adminCheckinQr', { activityId: a.id }); } catch (e) { closeModal(); toast(e.message, 'err'); return; }
    r.checkinUrl = fixCheckinUrl(r.checkinUrl);
    adm.ci = { url: r.checkinUrl, name: a.name };
    openModal(`
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
        <div><h3>QR เช็คอินหน้างาน</h3><p class="muted" style="margin:2px 0 0;font-size:14px">${esc(a.name)}</p></div>
        <button class="icon-btn" data-action="closeModal" aria-label="ปิด">${ic('x')}</button>
      </div>
      <div class="tip warn">${ic('info')}<div>ใช้ติดที่จุดลงทะเบียน <b>ในวันจัดกิจกรรม</b> ผู้เข้าร่วมสแกนแล้วกรอกรหัสพนักงาน (หรืออีเมล สำหรับบุคคลภายนอก) เพื่อเช็คอิน — ผู้ที่ยังไม่ได้ลงทะเบียนลงหน้างานได้ทันที (คนละตัวกับ QR ลงทะเบียน)</div></div>
      <div class="qr-frame"><canvas id="ci-canvas" width="600" height="600"></canvas></div>
      <div class="qr-url" style="text-align:center">${esc(r.checkinUrl)}</div>
      <div class="qr-actions">
        <button class="btn btn-primary full" data-action="admCiDownload">${ic('download')} ดาวน์โหลด QR เช็คอิน (PNG)</button>
        <button class="btn btn-ghost" data-action="admCiCopy">${ic('copy')} คัดลอกลิงก์</button>
        <a class="btn btn-ghost" href="${esc(r.checkinUrl)}" target="_blank" rel="noopener" data-stop="1">${ic('eye')} เปิดหน้าเช็คอิน</a>
      </div>`);
    drawQRInto(document.getElementById('ci-canvas'), r.checkinUrl);
  }

  /* ---------- QR แบบประเมินกิจกรรม (ฉายตอนจบกิจกรรมให้ผู้เข้าร่วมสแกนประเมิน) ---------- */
  async function openEvalQr(a) {
    openModal(`<div style="text-align:center;padding:30px 0"><span class="spinner" style="color:var(--brand-500)"></span><p class="muted">กำลังสร้าง QR ประเมิน...</p></div>`);
    let r;
    try { r = await api('adminEvalQr', { activityId: a.id }); } catch (e) { closeModal(); toast(e.message, 'err'); return; }
    adm.ev = { url: r.evalUrl, name: a.name };
    openModal(`
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
        <div><h3>QR แบบประเมินกิจกรรม</h3><p class="muted" style="margin:2px 0 0;font-size:14px">${esc(a.name)}</p></div>
        <button class="icon-btn" data-action="closeModal" aria-label="ปิด">${ic('x')}</button>
      </div>
      <div class="tip">${ic('info')}<div>ฉายบนจอหรือติดที่ทางออก <b>ตอนจบกิจกรรม</b> ให้ผู้เข้าร่วมสแกนเพื่อประเมิน — แบบประเมิน<b>ไม่ระบุตัวตน</b> และเป็นลิงก์เดียวกับที่ระบบส่งทางอีเมล/LINE</div></div>
      <div class="qr-frame"><canvas id="ev-canvas" width="600" height="600"></canvas></div>
      <div class="qr-url" style="text-align:center">${esc(r.evalUrl)}</div>
      <div class="qr-actions">
        <button class="btn btn-primary full" data-action="admEvDownload">${ic('download')} ดาวน์โหลด QR ประเมิน (PNG)</button>
        <button class="btn btn-ghost" data-action="admEvCopy">${ic('copy')} คัดลอกลิงก์</button>
        <a class="btn btn-ghost" href="${esc(r.evalUrl)}" target="_blank" rel="noopener" data-stop="1">${ic('eye')} เปิดแบบประเมิน</a>
      </div>`);
    drawQRInto(document.getElementById('ev-canvas'), r.evalUrl);
  }

  /* ---------- ตารางการมองเห็น: กลุ่มใดเห็นกิจกรรมใด ---------- */
  const VIS_COLS = [{ id: 'public_listing', short: 'สาธารณะ', icon: 'eye', hint: 'ผู้ที่ยังไม่เข้าสู่ระบบเห็นได้' }]
    .concat(USER_TYPES.map((t) => ({ id: t.id, short: t.short, icon: t.icon, hint: t.label })));

  async function openVisibilityMatrix(onlyId) {
    if (!adm.data) {
      openModal(`<div style="text-align:center;padding:30px 0"><span class="spinner" style="color:var(--brand-500)"></span></div>`);
      try { await loadAdmin(true); } catch (e) { closeModal(); toast(e.message, 'err'); return; }
    }
    const all = adm.data.activities;
    const list = onlyId ? all.filter((a) => a.id === onlyId) : all.filter((a) => adm.visAll || !a.isPast);
    const cell = (a, c) => {
      if (c.id === 'staff') return `<td class="vis-c"><input type="checkbox" checked disabled title="พนักงานเห็นทุกกิจกรรมเสมอ"></td>`;
      const on = c.id === 'public_listing' ? !!a.isPublic : (a.audience || []).includes(c.id);
      return `<td class="vis-c"><input type="checkbox" data-vis-act="${esc(a.id)}" data-vis-col="${c.id}" ${on ? 'checked' : ''} aria-label="${esc(c.hint)} — ${esc(a.name)}"></td>`;
    };
    openModal(`
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
        <div><h3>กำหนดการมองเห็นกิจกรรม</h3>
          <p class="muted" style="margin:2px 0 0;font-size:13.5px">ติ๊กว่าแต่ละกลุ่มเห็น (และลงทะเบียน) กิจกรรมใดได้ — บันทึกทันทีที่ติ๊ก · พนักงานเห็นทุกกิจกรรมเสมอ</p></div>
        <button class="icon-btn" data-action="closeModal" aria-label="ปิด">${ic('x')}</button>
      </div>
      ${onlyId ? '' : `<div class="seg" style="margin-top:12px">
        <button class="${adm.visAll ? '' : 'on'}" data-action="visScope" data-v="upcoming">กำลังจะมาถึง</button>
        <button class="${adm.visAll ? 'on' : ''}" data-action="visScope" data-v="all">ทั้งหมด</button></div>`}
      <div class="vis-wrap"><table class="vis-table">
        <thead><tr><th class="vis-name">กิจกรรม</th>${VIS_COLS.map((c) => `<th title="${esc(c.hint)}">${ic(c.icon, 'ic-sm')}<span>${esc(c.short)}</span></th>`).join('')}</tr>
          ${list.length > 1 ? `<tr class="vis-bulk"><th class="vis-name"><small class="muted">ติ๊ก/เอาออกทั้งคอลัมน์ →</small></th>${VIS_COLS.map((c) => c.id === 'staff' ? '<th></th>'
            : `<th><button type="button" class="btn btn-ghost btn-sm" data-action="visCol" data-v="${c.id}" title="ติ๊กหรือเอาออกทุกกิจกรรมในรายการ">ทั้งหมด</button></th>`).join('')}</tr>` : ''}</thead>
        <tbody>${list.length ? list.map((a) => `<tr data-vis-row="${esc(a.id)}">
          <td class="vis-name"><b>${esc(a.name)}</b><small class="muted">${dateRange(a)}${a.isPast ? ' · จัดไปแล้ว' : ''}</small></td>
          ${VIS_COLS.map((c) => cell(a, c)).join('')}</tr>`).join('')
          : `<tr><td colspan="${VIS_COLS.length + 1}" class="muted" style="text-align:center;padding:24px">ไม่มีกิจกรรม</td></tr>`}</tbody>
      </table></div>
      <div class="tip" style="margin-top:12px">${ic('info')}<div><b>สาธารณะ</b> = คนที่ยังไม่เข้าสู่ระบบเห็นรายละเอียด (เหมาะกับโปสเตอร์/QR) ·
        กลุ่มบุคคลภายนอกที่ไม่ได้ติ๊ก <b>จะไม่เห็นกิจกรรมนั้นเลย</b> และลงทะเบียน/ลงหน้างานไม่ได้</div></div>`, 'wide');
    document.querySelectorAll('[data-vis-act]').forEach((el) => el.addEventListener('change', () => saveVisibilityRow(el.dataset.visAct, el)));
  }

  /** ซ่อนคำเตือน "กิจกรรมที่คนนอกมองไม่เห็น" เมื่อตั้งค่าครบแล้ว */
  function refreshVisCallout() {
    const el = document.querySelector('.vis-callout');
    if (!el || !adm.data) return;
    const n = adm.data.activities.filter((a) => !a.isPast && !a.isPublic && (a.audience || ['staff']).length <= 1).length;
    if (!n) el.remove(); else { const b = el.querySelector('b'); if (b) b.textContent = `${n} กิจกรรมที่กำลังจะมาถึง เห็นได้เฉพาะพนักงานที่เข้าสู่ระบบ`; }
  }

  /** ติ๊ก/เอาออกทั้งคอลัมน์ ของกิจกรรมที่แสดงอยู่ในตาราง (บันทึกครั้งเดียว) */
  async function visToggleColumn(col) {
    const list = adm.data.activities.filter((a) => adm.visAll || !a.isPast);
    const has = (a) => (col === 'public_listing' ? !!a.isPublic : (a.audience || []).includes(col));
    const turnOn = !list.every(has);
    const colName = (VIS_COLS.find((c) => c.id === col) || {}).hint || col;
    const ok = await confirmModal(turnOn ? 'เปิดทั้งคอลัมน์?' : 'ปิดทั้งคอลัมน์?',
      `${turnOn ? 'ให้' : 'ไม่ให้'} <b>${esc(colName)}</b> ${col === 'public_listing' ? 'เห็นได้โดยไม่ต้องเข้าสู่ระบบ' : 'เห็นกิจกรรม'} — ${list.length} กิจกรรม`, turnOn ? 'เปิดทั้งหมด' : 'ปิดทั้งหมด', !turnOn);
    if (!ok) { openVisibilityMatrix(); return; }
    const items = list.map((a) => {
      let aud = (a.audience || ['staff']).filter((t) => t !== 'staff');
      let pub = !!a.isPublic;
      if (col === 'public_listing') pub = turnOn;
      else aud = turnOn ? Array.from(new Set(aud.concat(col))) : aud.filter((t) => t !== col);
      return { activityId: a.id, audience: ['staff'].concat(aud), isPublic: pub };
    });
    try {
      const res = await api('adminSetVisibilityBulk', { items });
      res.forEach((a) => { const x = adm.data.activities.find((y) => y.id === a.id); if (x) Object.assign(x, { audience: a.audience, isPublic: a.isPublic }); });
      state.acts = null;
      if (state.redrawAdmin) state.redrawAdmin();
      refreshVisCallout();
      toast(`บันทึกการมองเห็น ${res.length} กิจกรรมแล้ว`, 'ok');
    } catch (e) { toast(e.message, 'err'); }
    openVisibilityMatrix();
  }

  async function saveVisibilityRow(actId, changed) {
    const row = document.querySelector(`tr[data-vis-row="${CSS.escape(actId)}"]`);
    const boxes = Array.from(row.querySelectorAll('[data-vis-act]'));
    const audience = ['staff'].concat(boxes.filter((b) => b.checked && b.dataset.visCol !== 'public_listing').map((b) => b.dataset.visCol));
    const isPublic = boxes.some((b) => b.checked && b.dataset.visCol === 'public_listing');
    boxes.forEach((b) => { b.disabled = true; });
    row.classList.add('saving');
    try {
      const a = await api('adminSetVisibility', { activityId: actId, audience, isPublic });
      const i = adm.data.activities.findIndex((x) => x.id === actId);
      if (i >= 0) Object.assign(adm.data.activities[i], { audience: a.audience, isPublic: a.isPublic });
      putAdminAct(Object.assign({}, adm.data.activities[i] || {}, { audience: a.audience, isPublic: a.isPublic }));
      state.acts = null;
      if (state.redrawAdmin) state.redrawAdmin();
      refreshVisCallout();
      toast('บันทึกการมองเห็นแล้ว', 'ok');
    } catch (e) {
      changed.checked = !changed.checked;
      toast(e.message, 'err');
    } finally {
      boxes.forEach((b) => { b.disabled = false; });
      row.classList.remove('saving');
    }
  }

  /* ---------- จัดการผู้ดูแลระบบ ---------- */
  async function openAdminsModal(list) {
    if (!list) {
      openModal(`<div style="text-align:center;padding:30px 0"><span class="spinner" style="color:var(--brand-500)"></span></div>`);
      try { list = await api('adminAdmins'); } catch (e) { closeModal(); toast(e.message, 'err'); return; }
    }
    openModal(`
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
        <div><h3>ผู้ดูแลระบบ</h3><p class="muted" style="margin:2px 0 0;font-size:13.5px">ผู้ที่อยู่ในรายชื่อนี้จะเห็นเมนู "ผู้ดูแล" หลังเข้าสู่ระบบ</p></div>
        <button class="icon-btn" data-action="closeModal" aria-label="ปิด">${ic('x')}</button>
      </div>
      <div class="admin-list">${list.map((x) => `
        <div class="admin-item">
          <span class="avatar">${esc(initials(x.name || '?'))}</span>
          <div style="flex:1;min-width:0"><b>${esc(fullName(x) || 'ไม่พบชื่อ')}</b>${x.isMe ? ' <span class="pill pill-ok">คุณ</span>' : ''}
            <small class="muted" style="display:block">${esc(x.employeeId)}${x.deptName ? ' · ' + esc(x.deptName) : ''}${x.hasAccount ? '' : ' · <span style="color:var(--warn-fg)">ยังไม่ได้สร้างบัญชีในแอป</span>'}</small></div>
          ${x.isMe ? '' : `<button class="btn btn-ghost btn-sm" data-action="admRevoke" data-emp="${esc(x.employeeId)}">ถอนสิทธิ์</button>`}
        </div>`).join('')}</div>
      <form id="adm-add" class="admin-add" novalidate>
        <div class="form-error" id="adm-add-err"></div>
        <label for="adm-add-id" style="font-size:13.5px;font-weight:600">เพิ่มผู้ดูแล (รหัสพนักงาน 7 หลัก)</label>
        <div style="display:flex;gap:8px;margin-top:6px">
          <input class="input" id="adm-add-id" name="emp" inputmode="numeric" maxlength="7" placeholder="0000000" style="flex:1">
          <button class="btn btn-primary">${ic('plus', 'ic-sm')} เพิ่ม</button>
        </div>
        <span class="hint" style="font-size:12.5px;color:var(--muted)">ผู้ดูแลเข้าสู่ระบบด้วยรหัสพนักงานและรหัสผ่านของตนเอง (ถ้ายังไม่มีบัญชี ให้ "สมัครใช้งาน" ประเภทพนักงานก่อน)</span>
      </form>`);
    const inp = document.getElementById('adm-add-id');
    inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, '').slice(0, 7); });
    bindForm('adm-add', 'adm-add-err', async (f) => {
      if (!/^\d{7}$/.test(f.emp.value)) throw new Error('กรุณากรอกรหัสพนักงานให้ครบ 7 หลัก');
      const r = await api('adminSetAdmin', { employeeId: f.emp.value, isAdmin: true });
      toast('เพิ่มผู้ดูแลแล้ว', 'ok'); openAdminsModal(r);
    });
  }

  /* ---------- ตรวจสอบบัญชีใหม่ (ยืนยันว่าเป็นเจ้าหน้าที่จริง) ---------- */
  async function openPendingUsers(list) {
    if (!list) {
      openModal(`<div style="text-align:center;padding:30px 0"><span class="spinner" style="color:var(--brand-500)"></span></div>`);
      try { list = await api('adminPendingUsers'); } catch (e) { closeModal(); toast(e.message, 'err'); return; }
    }
    if (adm.data) adm.data.stats.pendingUsers = list.length;
    adm.pending = list;
    const f = adm.pendFilter || 'all';
    const counts = {};
    list.forEach((x) => { counts[x.userType || 'staff'] = (counts[x.userType || 'staff'] || 0) + 1; });
    const shown = list.filter((x) => f === 'all' || (x.userType || 'staff') === f);
    const kv = (k, v) => (v ? `<span><small class="muted">${k}</small> ${esc(v)}</span>` : '');
    const detail = (x) => {
      const t = x.userType || 'staff';
      if (t === 'staff') {
        return `<div class="pend-kv">${kv('รหัสพนักงาน', x.employeeId)}${kv('หน่วยงาน', x.deptName)}${kv('อีเมล', x.email)}</div>
          ${x.previousRegistrations ? `<small class="muted" style="display:block">มีประวัติลงทะเบียนเดิมของรหัสนี้ ${x.previousRegistrations} รายการ${x.previousName && x.previousName !== x.name ? ` · ชื่อในประวัติ: <b style="color:var(--warn-fg)">${esc(x.previousName)}</b>` : ''}</small>` : ''}`;
      }
      const period = x.periodStart || x.periodEnd ? `${x.periodStart ? fmtD(x.periodStart) : '?'} – ${x.periodEnd ? fmtD(x.periodEnd) : '?'}` : '';
      return `<div class="pend-kv">${kv('อีเมล (ใช้เข้าสู่ระบบ)', x.email)}${kv('โทร', x.phone)}
        ${kv(t === 'intern' ? 'สถาบัน' : t === 'contractor' ? 'บริษัท' : 'กลุ่ม/องค์กร', x.org)}${kv('คณะ/สาขา', x.faculty)}
        ${kv(t === 'intern' ? 'ฝึกงานที่' : 'ปฏิบัติงานที่', [x.hostDeptName, x.hostDetail].filter(Boolean).join(' · '))}${kv(t === 'intern' ? 'ช่วงฝึกงาน' : 'ช่วงสัญญา', period)}</div>`;
    };
    openModal(`
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
        <div><h3>ตรวจสอบบัญชีใหม่</h3><p class="muted" style="margin:2px 0 0;font-size:13.5px">บัญชีใหม่ทุกประเภทเข้าสู่ระบบไม่ได้จนกว่าจะอนุมัติ — พนักงาน: เทียบกับทะเบียนบุคลากร (HR) · นักศึกษา/ผู้รับจ้าง: สอบถามหน่วยงานที่ระบุ</p></div>
        <button class="icon-btn" data-action="closeModal" aria-label="ปิด">${ic('x')}</button>
      </div>
      ${list.length ? `<div class="seg" style="margin-top:12px;flex-wrap:wrap">${[{ id: 'all', short: 'ทั้งหมด' }].concat(USER_TYPES.filter((t) => counts[t.id]))
        .map((t) => `<button class="${f === t.id ? 'on' : ''}" data-action="pendFilter" data-v="${t.id}">${esc(t.short)} <span class="muted">${t.id === 'all' ? list.length : counts[t.id]}</span></button>`).join('')}</div>` : ''}
      <div class="admin-list">${shown.length ? shown.map((x) => `
        <div class="admin-item" style="flex-wrap:wrap;align-items:flex-start">
          <span class="avatar">${esc(initials(x.name || '?'))}</span>
          <div style="flex:1;min-width:220px"><b>${esc(fullName(x))}</b> <span class="pill ${x.userType && x.userType !== 'staff' ? 'pill-info' : 'pill-soft'}">${esc(utInfo(x.userType).label)}</span>
            ${detail(x)}
            ${(x.pendingRegistrations || []).length ? `<small style="display:block;color:var(--warn-fg)">${ic('calendar', 'ic-sm')} ลงทะเบียนระหว่างรอ ${x.pendingRegistrations.length} กิจกรรม: ${x.pendingRegistrations.map(esc).join(', ')}</small>` : ''}
            <small class="muted" style="display:block">สมัครเมื่อ ${esc(x.createdAt || '-')}</small></div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button class="btn btn-primary btn-sm" data-action="admReview" data-ok="1" data-emp="${esc(x.employeeId)}">${ic('check', 'ic-sm')} อนุมัติ</button>
            <button class="btn btn-ghost btn-sm" data-action="admEditUser" data-from="pending" data-emp="${esc(x.employeeId)}" title="แก้ข้อมูล หรือย้ายประเภทกรณีสมัครผิด">${ic('edit', 'ic-sm')} แก้ไข/ย้ายประเภท</button>
            <button class="btn btn-ghost btn-sm" data-action="admReview" data-ok="0" data-emp="${esc(x.employeeId)}">ไม่อนุมัติ</button>
          </div>
        </div>`).join('') : `<p class="muted" style="text-align:center;padding:24px 0">ไม่มีบัญชีที่รอตรวจสอบ</p>`}</div>`, 'wide');
  }

  async function reviewUser(emp, approve) {
    const x = (adm.pending || []).find((p) => p.employeeId === emp) || { name: emp, userType: 'staff' };
    let reason = '';
    if (!approve) {
      const ok = await new Promise((resolve) => {
        openModal(`<h3>ไม่อนุมัติบัญชีนี้?</h3>
          <p style="margin-top:10px"><b>${esc(x.name)}</b> (${esc(utInfo(x.userType).label)}) — บัญชีจะถูกลบ ผู้สมัครกลับมาสมัครใหม่ได้</p>
          <form id="rej-form" novalidate>
            <div class="form-error" id="rej-err"></div>
            <div class="field"><label>เหตุผล <small class="muted">(ส่งให้ผู้สมัครทางอีเมล${x.email ? '' : ' — บัญชีนี้ไม่มีอีเมล'})</small></label>
              <textarea class="input" name="reason" rows="3" maxlength="300" placeholder="เช่น ไม่พบรายชื่อในทะเบียนบุคลากร / ข้อมูลสถาบันไม่ครบ"></textarea></div>
            <div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="closeModal">ยกเลิก</button>
              <button class="btn btn-danger">ไม่อนุมัติ</button></div>
          </form>`);
        modalResolve = resolve;
        document.getElementById('rej-form').addEventListener('submit', (e) => {
          e.preventDefault(); reason = e.target.reason.value.trim();
          const r = modalResolve; modalResolve = null; r(true);
        });
      });
      if (!ok) { openPendingUsers(adm.pending); return; }
    }
    try {
      const list = await api('adminReviewUser', { employeeId: emp, approve: approve, reason: reason });
      toast(approve ? `อนุมัติ ${x.name} แล้ว${x.email ? ' — ส่งอีเมลแจ้งผลแล้ว' : ''}` : 'ไม่อนุมัติและลบบัญชีแล้ว', 'ok');
      openPendingUsers(list);
    } catch (e) { toast(e.message, 'err'); openPendingUsers(); }
  }

  async function admRevoke(el) {
    const emp = el.dataset.emp;
    const ok = await confirmModal('ถอนสิทธิ์ผู้ดูแล?', `รหัสพนักงาน <b>${esc(emp)}</b> จะใช้งานได้แบบพนักงานทั่วไป`, 'ถอนสิทธิ์', true);
    if (!ok) { openAdminsModal(); return; }
    try { const r = await api('adminSetAdmin', { employeeId: emp, isAdmin: false }); toast('ถอนสิทธิ์แล้ว', 'ok'); openAdminsModal(r); }
    catch (e) { toast(e.message, 'err'); }
  }

  /* ---------- จัดการบัญชีผู้ใช้: ค้นหา แก้ไข ย้ายประเภท (v2.11) ----------
   * กรณีสมัครผิด เช่น บริษัทผู้รับจ้างสมัครเป็น "พนักงาน" ด้วยรหัส 7 หลัก → ผู้ดูแลย้ายเป็น "บริษัทผู้รับจ้าง"
   * ระบบออกรหัสสมาชิกใหม่ เปลี่ยนเป็นเข้าสู่ระบบด้วยอีเมล และย้ายประวัติการลงทะเบียนตามไปให้ */
  async function openUsersModal(reload) {
    if (reload || !adm.users) {
      openModal(`<div style="text-align:center;padding:30px 0"><span class="spinner" style="color:var(--brand-500)"></span></div>`, 'wide');
      try { adm.users = await api('adminUsers'); } catch (e) { closeModal(); toast(e.message, 'err'); return; }
    }
    const list = adm.users;
    const counts = {};
    list.forEach((x) => { counts[x.userType || 'staff'] = (counts[x.userType || 'staff'] || 0) + 1; });
    const f = adm.usrFilter || 'all';
    openModal(`
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
        <div><h3>จัดการบัญชีผู้ใช้</h3><p class="muted" style="margin:2px 0 0;font-size:13.5px">ค้นหาและแก้ไขข้อมูล หรือ <b>ย้ายประเภท</b> กรณีสมัครผิด (เช่น บริษัทผู้รับจ้างที่สมัครเป็นพนักงาน) — ประวัติการลงทะเบียนย้ายตามให้อัตโนมัติ · <b>ลบบัญชี</b> ได้เมื่อจำเป็น</p></div>
        <button class="icon-btn" data-action="closeModal" aria-label="ปิด">${ic('x')}</button>
      </div>
      <div class="usr-tools">
        <input class="input" id="usr-q" type="search" placeholder="ค้นหา ชื่อ / รหัส / อีเมล / หน่วยงาน / บริษัท" value="${esc(adm.usrQ || '')}" autocomplete="off">
        <select class="input" id="usr-status" style="flex:none;width:auto">
          ${[['all', 'ทุกสถานะ'], ['pending', 'รออนุมัติ'], ['approved', 'อนุมัติแล้ว']].map(([k, l]) => `<option value="${k}" ${(adm.usrStatus || 'all') === k ? 'selected' : ''}>${l}</option>`).join('')}
        </select>
      </div>
      <div class="seg" style="margin-top:10px;flex-wrap:wrap">${[{ id: 'all', short: 'ทั้งหมด' }].concat(USER_TYPES.filter((t) => counts[t.id]))
        .map((t) => `<button class="${f === t.id ? 'on' : ''}" data-action="usrFilter" data-v="${t.id}">${esc(t.short)} <span class="muted">${t.id === 'all' ? list.length : counts[t.id]}</span></button>`).join('')}</div>
      <div class="admin-list usr-list" id="usr-list"></div>`, 'wide');
    const q = document.getElementById('usr-q');
    const st = document.getElementById('usr-status');
    const draw = () => { adm.usrQ = q.value; adm.usrStatus = st.value; document.getElementById('usr-list').innerHTML = usersListHtml(); };
    q.addEventListener('input', draw);
    st.addEventListener('change', draw);
    draw();
    if (!('ontouchstart' in window)) q.focus();
  }

  function usersListHtml() {
    const f = adm.usrFilter || 'all';
    const s = adm.usrStatus || 'all';
    const words = String(adm.usrQ || '').toLowerCase().split(/\s+/).filter(Boolean);
    const shown = (adm.users || []).filter((x) => (f === 'all' || (x.userType || 'staff') === f) && (s === 'all' || x.status === s) &&
      words.every((w) => [fullName(x), x.employeeId, x.email, x.deptName, x.org, x.hostDeptName, x.hostDetail, x.phone].join(' ').toLowerCase().includes(w)));
    if (!shown.length) return `<p class="muted" style="text-align:center;padding:24px 0">ไม่พบบัญชีที่ตรงกับการค้นหา</p>`;
    const max = 200;
    return shown.slice(0, max).map((x) => {
      const ext = x.userType && x.userType !== 'staff';
      const host = [x.hostDeptName, x.hostDetail].filter(Boolean).join(' · ');
      return `<div class="admin-item">
        <span class="avatar">${esc(initials(x.name || '?'))}</span>
        <div style="flex:1;min-width:220px"><b>${esc(fullName(x) || '-')}</b>
          <span class="pill ${ext ? 'pill-info' : 'pill-soft'}">${ic(utInfo(x.userType).icon, 'ic-sm')} ${esc(utInfo(x.userType).label)}</span>
          ${x.status === 'pending' ? '<span class="pill pill-warn">รออนุมัติ</span>' : ''}
          ${x.isAdmin ? `<span class="pill pill-info">${ic('shield', 'ic-sm')} ผู้ดูแล</span>` : ''}${x.isMe ? ' <span class="pill pill-ok">คุณ</span>' : ''}
          ${x.hasPassword ? '' : '<span class="pill pill-soft">รอตั้งรหัสผ่านใหม่</span>'}
          <div class="pend-kv">
            <span><small class="muted">เข้าสู่ระบบด้วย</small> ${esc(ext ? (x.email || '-') : x.employeeId)}</span>
            <span><small class="muted">${ext ? 'สังกัด' : 'หน่วยงาน'}</small> ${esc(x.deptName || '-')}</span>
            ${host ? `<span><small class="muted">${x.userType === 'intern' ? 'ฝึกงานที่' : 'ปฏิบัติงานที่'}</small> ${esc(host)}</span>` : ''}
            ${!ext && x.email ? `<span><small class="muted">อีเมล</small> ${esc(x.email)}</span>` : ''}
            ${x.phone ? `<span><small class="muted">โทร</small> ${esc(x.phone)}</span>` : ''}
          </div>
          <small class="muted" style="display:block">ลงทะเบียนกิจกรรม ${x.regCount || 0} รายการ · สมัครเมื่อ ${esc(x.createdAt || '-')}${x.lastLoginAt ? ' · เข้าใช้ล่าสุด ' + esc(x.lastLoginAt) : ''}</small>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px">
          <button class="btn btn-ghost btn-sm" data-action="admEditUser" data-emp="${esc(x.employeeId)}">${ic('edit', 'ic-sm')} แก้ไข / ย้ายประเภท</button>
          ${x.isMe ? '' : x.isAdmin
            ? `<button class="btn btn-ghost btn-sm" disabled title="ต้องถอนสิทธิ์ผู้ดูแลก่อน จึงจะลบบัญชีได้">${ic('trash', 'ic-sm')} ลบบัญชี</button>`
            : `<button class="btn btn-danger btn-sm" data-action="admDeleteUser" data-emp="${esc(x.employeeId)}">${ic('trash', 'ic-sm')} ลบบัญชี</button>`}
        </div>
      </div>`;
    }).join('') + (shown.length > max ? `<p class="muted" style="text-align:center;font-size:13px">แสดง ${max} จาก ${shown.length} บัญชี — พิมพ์ค้นหาเพื่อจำกัดผลลัพธ์</p>` : '');
  }

  /** ผู้ดูแลลบบัญชีสมาชิก: ต้องใส่เหตุผล + ติ๊กยืนยัน — ยกเลิกรายการที่ยังไม่ถึงวัน และปกปิดตัวตนในประวัติ */
  function openDeleteUser(emp) {
    const x = (adm.users || []).find((u) => u.employeeId === emp);
    if (!x) { toast('ไม่พบบัญชีนี้ กรุณาโหลดรายการใหม่', 'err'); return; }
    const ext = x.userType && x.userType !== 'staff';
    const pending = x.status === 'pending';
    openModal(`<h3>ลบบัญชีสมาชิก?</h3>
      <p style="margin:8px 0 0"><b>${esc(fullName(x))}</b> · ${esc(utInfo(x.userType).label)} · ${ext ? 'อีเมล ' + esc(x.email || '-') : 'รหัส ' + esc(x.employeeId)}</p>
      <p class="muted" style="margin:2px 0 0;font-size:13.5px">${esc(x.deptName || '-')} · ลงทะเบียนกิจกรรม ${x.regCount || 0} รายการ</p>
      <div class="tip warn" style="margin:12px 0">${ic('alert')}<div>การลบ<b>ย้อนกลับไม่ได้</b> ระบบจะ
        <ul style="margin:6px 0 0;padding-left:18px">
          <li>ลบบัญชี — ผู้ใช้เข้าสู่ระบบไม่ได้อีก (สมัครใหม่ได้)</li>
          <li>ยกเลิกการลงทะเบียน${pending ? 'ที่ลงระหว่างรออนุมัติ' : 'กิจกรรมที่ยังไม่ถึงวัน'} (ที่ยังไม่เช็คอิน)</li>
          ${pending ? '<li>ไม่แตะประวัติก่อนวันสมัคร (อาจเป็นของเจ้าของรหัสตัวจริง)</li>' : '<li>ปกปิดชื่อในประวัติที่ผ่านมา — ยังนับเป็นสถิติได้ แต่ระบุตัวบุคคลไม่ได้</li>'}
          ${x.email ? '<li>ส่งอีเมลแจ้งผู้ใช้พร้อมเหตุผล</li>' : ''}
        </ul></div></div>
      ${!ext ? '<p class="muted" style="font-size:13px;margin:0 0 10px">ถ้าแค่สมัครผิดประเภทหรือกรอกข้อมูลผิด ให้ใช้ "แก้ไข / ย้ายประเภท" แทน — ประวัติจะไม่หาย</p>' : ''}
      <form id="du-form" novalidate>
        <div class="form-error" id="du-err"></div>
        <div class="field"><label>เหตุผลในการลบ * <small class="muted">(บันทึกใน AuditLog${x.email ? ' และแจ้งผู้ใช้' : ''})</small></label>
          <input class="input" name="reason" maxlength="300" placeholder="เช่น ลาออกแล้ว / บัญชีซ้ำ / สมัครแทนผู้อื่น / เจ้าของบัญชีขอให้ลบ"></div>
        <label style="display:flex;gap:8px;align-items:center;margin:0 0 6px;cursor:pointer;font-weight:600">
          <input type="checkbox" name="confirm" style="width:17px;height:17px;flex:none"> ยืนยันลบบัญชีนี้ถาวร</label>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="euBack">ยกเลิก</button>
          <button class="btn btn-danger">${ic('trash', 'ic-sm')} ลบบัญชีถาวร</button></div>
      </form>`);
    adm.euBack = () => openUsersModal();
    bindForm('du-form', 'du-err', async (f) => {
      const reason = f.reason.value.trim();
      if (!reason) throw new Error('กรุณาระบุเหตุผลในการลบบัญชี');
      if (!f.confirm.checked) throw new Error('กรุณาติ๊ก "ยืนยันลบบัญชีนี้ถาวร" ก่อน');
      const r = await api('adminDeleteUser', { employeeId: x.employeeId, reason, confirm: true });
      adm.users = null; adm.pending = null;
      toast(`ลบบัญชีแล้ว${r.cancelled ? ' · ยกเลิกการลงทะเบียน ' + r.cancelled + ' รายการ' : ''}${r.anonymized ? ' · ปกปิดประวัติ ' + r.anonymized + ' รายการ' : ''}`, 'ok');
      openUsersModal();
    });
  }

  async function openEditUser(emp, from) {
    adm.usrFrom = from || 'users';
    const x = (adm.users || []).find((u) => u.employeeId === emp) || (adm.pending || []).find((u) => u.employeeId === emp);
    if (!x) { toast('ไม่พบบัญชีนี้ กรุณาโหลดรายการใหม่', 'err'); return; }
    let depts;
    try { depts = await loadDepts(); } catch (e) { toast(e.message, 'err'); return; }
    const back = () => (adm.usrFrom === 'pending' ? openPendingUsers() : openUsersModal(true));
    const origType = x.userType || 'staff';
    const origExt = origType !== 'staff';
    openModal(`
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
        <div><h3>แก้ไขบัญชี / ย้ายประเภท</h3><p class="muted" style="margin:2px 0 0;font-size:13.5px">${esc(fullName(x))} · ปัจจุบัน <b>${esc(utInfo(origType).label)}</b> · ${origExt ? 'อีเมล ' + esc(x.email || '-') : 'รหัส ' + esc(x.employeeId)}</p></div>
        <button class="icon-btn" data-action="closeModal" aria-label="ปิด">${ic('x')}</button>
      </div>
      <form id="eu-form" style="margin-top:14px" novalidate>
        <div class="form-error" id="eu-err"></div>
        <div class="field"><label>ประเภทผู้ใช้ *</label><select class="input" name="userType">
          ${USER_TYPES.map((t) => `<option value="${t.id}" ${t.id === origType ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}</select></div>
        <div id="eu-move"></div>
        ${prefixFieldHtml(x.prefix)}
        <div class="field"><label>ชื่อ-นามสกุล * <small class="muted">(ไม่ต้องใส่คำนำหน้า)</small></label><input class="input" name="name" maxlength="120" value="${esc(x.name || '')}"></div>
        <div id="eu-dyn"></div>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="euBack">ย้อนกลับ</button><button class="btn btn-primary">${ic('check', 'ic-sm')} บันทึก</button></div>
      </form>`, 'wide');
    adm.euBack = back;
    const form = document.getElementById('eu-form');
    // เก็บค่าที่กรอกไว้ เมื่อสลับประเภทไปมาจะไม่หาย
    const vals = Object.assign({}, x, { newEmployeeId: origExt ? '' : x.employeeId, hostDeptId: x.hostDeptId || (origExt ? '' : x.deptId) });
    const keep = () => ['email', 'newEmployeeId', 'deptId', 'phone', 'org', 'faculty', 'hostDeptId', 'hostDetail', 'periodStart', 'periodEnd']
      .forEach((n) => { if (form[n]) vals[n] = form[n].value; });
    const draw = () => {
      const type = form.userType.value;
      const ext = type !== 'staff';
      const typeChanged = type !== origType;
      const crossing = ext !== origExt;
      document.getElementById('eu-move').innerHTML = typeChanged ? `<div class="usr-move">${ic('info', 'ic-sm')}
        ย้ายจาก <b>${esc(utInfo(origType).label)}</b> → <b>${esc(utInfo(type).label)}</b>
        · ประวัติการลงทะเบียน <b>${x.regCount != null ? x.regCount + ' รายการ' : 'ทั้งหมด'}</b> จะย้ายตามไป${x.status === 'pending' ? ' (บัญชีรออนุมัติ: เฉพาะรายการที่ลงหลังวันสมัคร)' : ''}
        ${crossing ? `<br>${ext ? 'ระบบจะออกรหัสสมาชิกใหม่ และผู้ใช้ต้อง <b>เข้าสู่ระบบด้วยอีเมล</b> แทนรหัสพนักงาน' : 'ผู้ใช้ต้อง <b>เข้าสู่ระบบด้วยรหัสพนักงาน 7 หลัก</b> แทนอีเมล'} (รหัสผ่านเดิม) — ระบบส่งอีเมลแจ้งผู้ใช้ให้ถ้ามีอีเมล` : ''}
        <label style="display:flex;gap:8px;align-items:center;margin-top:8px;cursor:pointer;font-weight:600"><input type="checkbox" name="confirmMove" style="width:17px;height:17px;flex:none"> ยืนยันย้ายประเภทบัญชีนี้ (บันทึกใน AuditLog)</label></div>` : '';
      document.getElementById('eu-dyn').innerHTML = ext ? `
        <div class="field"><label>อีเมล * <small class="muted">(ใช้เป็นชื่อเข้าสู่ระบบ)</small></label><input class="input" name="email" type="email" value="${esc(vals.email || '')}" placeholder="name@example.com"></div>
        ${extFieldsHtml(type, depts, vals)}` : `
        <div class="field"><label>รหัสพนักงาน (7 หลัก) *</label><input class="input code" name="newEmployeeId" inputmode="numeric" maxlength="7" placeholder="0000000" value="${esc(vals.newEmployeeId || '')}">
          ${origExt ? '' : '<span class="hint" style="font-size:12.5px;color:var(--muted)">แก้ได้กรณีกรอกรหัสพนักงานผิด — ประวัติลงทะเบียนจะย้ายไปรหัสใหม่</span>'}</div>
        <div class="field"><label>หน่วยงาน *</label><select class="input" name="deptId">${deptOptions(depts, vals.deptId || '')}</select></div>
        <div class="field"><label>อีเมล (ไม่บังคับ)</label><input class="input" name="email" type="email" value="${esc(vals.email || '')}"></div>`;
      if (!typeChanged) {
        document.getElementById('eu-dyn').insertAdjacentHTML('beforeend', `<label style="display:flex;gap:10px;align-items:flex-start;margin:0 0 10px;font-size:13.5px;cursor:pointer">
          <input type="checkbox" name="applyToHistory" style="margin-top:3px;width:17px;height:17px;flex:none">
          <span>ปรับชื่อ/หน่วยงานในประวัติการลงทะเบียนเดิม (${x.regCount || 0} รายการ) ให้ตรงด้วย <small class="muted">— ใช้เมื่อข้อมูลเดิมกรอกผิด (ถ้าย้ายหน่วยงานจริง ไม่ต้องติ๊ก)</small></span></label>`);
      }
      const idEl = form.newEmployeeId;
      if (idEl) idEl.addEventListener('input', () => { idEl.value = idEl.value.replace(/\D/g, '').slice(0, 7); });
    };
    form.userType.addEventListener('change', () => { keep(); draw(); });
    bindPrefixField(form);
    draw();
    bindForm('eu-form', 'eu-err', async (f) => {
      const type = f.userType.value;
      const ext = type !== 'staff';
      const name = f.name.value.trim();
      if (!name) throw new Error('กรุณากรอกชื่อ-นามสกุล');
      const email = f.email.value.trim();
      if (ext && !email) throw new Error('บุคคลภายนอกต้องมีอีเมล (ใช้เป็นชื่อเข้าสู่ระบบ)');
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('รูปแบบอีเมลไม่ถูกต้อง');
      const body = { employeeId: x.employeeId, userType: type, prefix: readPrefix(f), name, email, applyToHistory: !!(f.applyToHistory && f.applyToHistory.checked) };
      if (ext) Object.assign(body, readExtFields(type, f));
      else {
        if (!/^\d{7}$/.test(f.newEmployeeId.value)) throw new Error('กรุณากรอกรหัสพนักงานให้ครบ 7 หลัก');
        if (!f.deptId.value) throw new Error('กรุณาเลือกหน่วยงาน');
        Object.assign(body, { newEmployeeId: f.newEmployeeId.value, deptId: f.deptId.value });
      }
      if (type !== origType && !(f.confirmMove && f.confirmMove.checked)) throw new Error('กรุณาติ๊ก "ยืนยันย้ายประเภทบัญชีนี้" ก่อนบันทึก');
      const r = await api('adminUpdateUser', { user: body });
      adm.users = null;
      const u = r.user;
      if (r.loginChanged) {
        openModal(`<div style="text-align:center"><div class="success-ic">${ic('check')}</div><h3>ย้ายประเภทบัญชีแล้ว</h3>
            <p class="muted" style="margin:6px 0 0">${esc(fullName(u))} · ${esc(u.userTypeLabel)} · ย้ายประวัติ ${r.moved} รายการ</p></div>
          <div class="tip" style="margin-top:14px">${ic('info')}<div>แจ้งผู้ใช้: ครั้งต่อไปให้ <b>เข้าสู่ระบบด้วย${u.isExternal ? 'อีเมล' : 'รหัสพนักงาน'} ${esc(u.loginId)}</b> และรหัสผ่านเดิม
            (เลือกแท็บ "${u.isExternal ? 'บุคคลภายนอก' : 'พนักงาน รพ.'}" ที่หน้าเข้าสู่ระบบ)${u.email ? ' — ระบบส่งอีเมลแจ้งแล้ว' : ''}</div></div>
          <div class="modal-actions"><button class="btn btn-primary" data-action="euBack">ตกลง</button></div>`);
      } else {
        toast(`บันทึกแล้ว${r.moved ? ' · ปรับประวัติ ' + r.moved + ' รายการ' : ''}`, 'ok');
        back();
      }
    });
  }

  /* ============================ PROFILE ============================ */
  async function renderProfile() {
    const u = state.user;
    const theme = LS.get('gs_theme') || 'auto';
    const ext = isExternalUser(u);
    const period = u.periodStart || u.periodEnd ? `${u.periodStart ? fmtD(u.periodStart) : '?'} – ${u.periodEnd ? fmtD(u.periodEnd) : '?'}` : '';
    view.innerHTML = `
      <section class="card card-pad">
        <div class="profile-head">
          <span class="avatar xl">${esc(initials(u.name))}</span>
          <div style="flex:1;min-width:200px">
            <h1 style="font-size:24px">${esc(fullName(u))}</h1>
            <p class="muted" style="margin:2px 0 8px">${esc(u.deptName || '')}</p>
            <span class="pill ${ext ? 'pill-info' : 'pill-soft'}">${ic(utInfo(u.userType).icon, 'ic-sm')} ${esc(utInfo(u.userType).label)}</span>
            ${ext ? '' : `<span class="pill pill-soft">รหัสพนักงาน ${esc(u.employeeId)}</span>`}
            ${u.isAdmin ? `<a class="pill pill-info" href="#/admin">${ic('shield', 'ic-sm')} ผู้ดูแลระบบ · ไปหน้าจัดการ</a>` : ''}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-ghost" data-action="editProfile">${ic('edit')} แก้ไขข้อมูล</button>
            <button class="btn btn-ghost" data-action="changePw">${ic('lock')} เปลี่ยนรหัสผ่าน</button>
            <button class="btn btn-danger" data-action="logout">${ic('logout')} ออกจากระบบ</button>
          </div>
        </div>
        <dl class="kv">
          <dt>คำนำหน้า</dt><dd>${esc(u.prefix || '-')}</dd>${ext ? `
          <dt>ประเภทผู้ใช้</dt><dd>${esc(utInfo(u.userType).label)}</dd>
          <dt>อีเมล (ชื่อเข้าสู่ระบบ)</dt><dd>${esc(u.email || '-')}</dd>
          <dt>เบอร์โทรศัพท์</dt><dd>${esc(u.phone || '-')}</dd>
          ${u.userType !== 'public' ? `<dt>${esc(ORG_LABEL[u.userType].replace(' (ถ้ามี)', ''))}</dt><dd>${esc(u.org || '-')}</dd>` : ''}
          ${u.userType === 'intern' ? `<dt>คณะ / สาขา</dt><dd>${esc(u.faculty || '-')}</dd>` : ''}
          ${HOST_LABEL[u.userType] ? `<dt>${esc(HOST_LABEL[u.userType])}</dt><dd>${esc(u.hostDeptName || '-')}${u.hostDetail ? ' · ' + esc(u.hostDetail) : ''}</dd>` : ''}
          ${HOST_LABEL[u.userType] ? `<dt>${u.userType === 'intern' ? 'ช่วงฝึกงาน' : 'ช่วงสัญญา'}</dt><dd>${esc(period || '-')}</dd>` : ''}` : `
          <dt>หน่วยงาน</dt><dd>${esc(u.deptName || '-')}</dd>
          <dt>อีเมล</dt><dd>${esc(u.email || '-')}</dd>
          <dt>สิทธิ์การใช้งาน</dt><dd>${u.isAdmin
            ? `<a href="#/admin" style="color:var(--brand-600)">${ic('shield', 'ic-sm')} ผู้ดูแลระบบ — ไปหน้าจัดการกิจกรรม</a>`
            : `พนักงานทั่วไป <a href="#/admin" class="muted" style="font-weight:500;font-size:13px">(ตรวจสอบสิทธิ์ผู้ดูแล)</a>`}</dd>`}
        </dl>
      </section>

      <section class="section">
        <div class="section-head"><div><h2>ข้อมูลส่วนบุคคลของฉัน</h2><p>ดูว่าระบบเก็บข้อมูลอะไร และลบบัญชีของตนเองได้ (PDPA)</p></div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-ghost" data-action="privacy">${ic('shield')} ประกาศความเป็นส่วนตัว</button>
          <button class="btn btn-danger" data-action="deleteAccount">${ic('trash')} ลบบัญชีและข้อมูลของฉัน</button>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><div><h2>ดาวน์โหลดแอปลงเครื่อง</h2><p>ติดตั้งได้ทั้งคอมพิวเตอร์ (Windows / Mac) และมือถือ (Android / iPhone) ไม่ต้องผ่าน App Store</p></div></div>
        ${isStandalone() ? `<div class="tip ok">${ic('check')}<div>คุณกำลังใช้งานแอปที่ติดตั้งแล้ว</div></div>` : installCardHtml()}
        ${platformsHtml()}
      </section>

      <section class="section">
        <div class="section-head"><div><h2>การแสดงผล</h2></div></div>
        <div class="seg">
          ${[['auto', 'ตามระบบ'], ['light', 'สว่าง'], ['dark', 'มืด']].map(([k, l]) => `<button class="${theme === k ? 'on' : ''}" data-action="setTheme" data-v="${k}">${l}</button>`).join('')}
        </div>
        ${DEMO ? `<div style="margin-top:16px"><button class="btn btn-ghost btn-sm" data-action="resetDemo">ล้างข้อมูลโหมดสาธิต</button></div>` : ''}
      </section>
      <div class="footer">Green Somdej · เวอร์ชันเว็บแอป ${APP_VERSION}${DEMO ? ' · โหมดสาธิต' : ''}${u.isAdmin && !DEMO ? ' · <span id="api-ver">หลังบ้าน …</span>' : ''}</div>`;
    // ผู้ดูแล: แสดงเวอร์ชัน Api.gs ที่ Deploy อยู่ (ไม่มีเลขเวอร์ชัน = ยังเป็นเวอร์ชันก่อน 2.13.4)
    if (u.isAdmin && !DEMO) {
      api('ping').then((p) => {
        const el = document.getElementById('api-ver');
        if (el) el.innerHTML = p && p.version ? `หลังบ้าน (Api.gs) ${esc(p.version)}` : '<b style="color:var(--danger,#c62828)">หลังบ้าน (Api.gs) เวอร์ชันเก่า — กรุณา Deploy New version</b>';
      }).catch(() => {});
    }
  }

  function platformsHtml() {
    return `<div class="platforms">
      <div class="platform"><h4>${ic('monitor')} คอมพิวเตอร์</h4><ol>
        <li>เปิดเว็บนี้ด้วย <b>Chrome</b> หรือ <b>Microsoft Edge</b></li>
        <li>กดปุ่ม <b>ดาวน์โหลดแอป</b> ด้านบน หรือไอคอน ${ic('install', 'ic-sm')} ในแถบที่อยู่</li>
        <li>กด <b>ติดตั้ง</b> — ไอคอนจะอยู่บนเดสก์ท็อปและเมนู Start</li></ol></div>
      <div class="platform"><h4>${ic('phone')} Android</h4><ol>
        <li>เปิดด้วย <b>Chrome</b></li>
        <li>กดปุ่ม <b>ดาวน์โหลดแอป</b> หรือเมนู ⋮ → <b>ติดตั้งแอป</b> / <b>เพิ่มลงในหน้าจอหลัก</b></li>
        <li>ไอคอนแอปจะอยู่บนหน้าจอหลัก</li></ol></div>
      <div class="platform"><h4>${ic('phone')} iPhone / iPad</h4><ol>
        <li>เปิดด้วย <b>Safari</b></li>
        <li>แตะปุ่ม <b>แชร์</b> ${ic('share', 'ic-sm')} ด้านล่าง</li>
        <li>เลือก <b>เพิ่มไปยังหน้าจอโฮม</b> แล้วแตะ <b>เพิ่ม</b></li></ol></div>
    </div>`;
  }

  /* ---------- คำนำหน้าชื่อ: เลือกจากรายการ หรือพิมพ์เอง ---------- */
  const NAME_PREFIXES = ['นาย', 'นางสาว', 'พว.', 'นายแพทย์', 'เภสัชกร'];
  const PREFIX_OTHER = '__other';
  /** ชื่อเต็มพร้อมคำนำหน้า (ใช้ตอนแสดงผล) */
  function fullName(u) {
    if (!u) return '';
    const p = String(u.prefix || '').trim();
    return p ? p + (/[A-Za-z]$/.test(p) ? ' ' : '') + (u.name || '') : (u.name || '');
  }
  function prefixFieldHtml(cur) {
    cur = String(cur || '').trim();
    const custom = !!cur && !NAME_PREFIXES.includes(cur);
    return `<div class="field"><label>คำนำหน้าชื่อ <small class="muted">(ไม่บังคับ)</small></label>
      <div class="row2">
        <select class="input" name="prefixSel">
          <option value="" ${cur ? '' : 'selected'}>— ไม่ระบุ —</option>
          ${NAME_PREFIXES.map((p) => `<option value="${esc(p)}" ${p === cur ? 'selected' : ''}>${esc(p)}</option>`).join('')}
          <option value="${PREFIX_OTHER}" ${custom ? 'selected' : ''}>อื่น ๆ (พิมพ์เอง)</option>
        </select>
        <input class="input" name="prefixCustom" maxlength="30" placeholder="เช่น นาง, แพทย์หญิง, ทพ., ดร." value="${custom ? esc(cur) : ''}" ${custom ? '' : 'style="display:none"'}>
      </div></div>`;
  }
  function bindPrefixField(form) {
    const sel = form.prefixSel, inp = form.prefixCustom;
    if (!sel || !inp) return;
    sel.addEventListener('change', () => {
      const other = sel.value === PREFIX_OTHER;
      inp.style.display = other ? '' : 'none';
      if (other) inp.focus();
    });
  }
  function readPrefix(form) {
    if (!form.prefixSel) return '';
    const v = form.prefixSel.value === PREFIX_OTHER ? form.prefixCustom.value : form.prefixSel.value;
    const p = String(v || '').replace(/\s+/g, ' ').trim();
    if (form.prefixSel.value === PREFIX_OTHER && !p) throw new Error('กรุณาพิมพ์คำนำหน้าชื่อ หรือเลือก "ไม่ระบุ"');
    if (/[<>"]/.test(p)) throw new Error('คำนำหน้าชื่อมีอักขระที่ใช้ไม่ได้');
    return p.slice(0, 30);
  }

  function deptOptions(depts, selected) {
    return '<option value="">— เลือกหน่วยงาน —</option>' +
      depts.map((d) => `<option value="${esc(d.id)}" ${d.id === selected ? 'selected' : ''}>${esc(d.name)}</option>`).join('');
  }

  /** ช่องกรอกเฉพาะของบุคคลภายนอก (ใช้ทั้งหน้าสมัครและแก้ไขข้อมูล) */
  function extFieldsHtml(type, depts, v) {
    v = v || {};
    if (!type || type === 'staff') return '';
    let h = `<div class="field"><label>เบอร์โทรศัพท์มือถือ <small class="muted">(ไม่บังคับ)</small></label><input class="input" name="phone" type="tel" inputmode="tel" maxlength="12" autocomplete="tel" placeholder="0812345678" value="${esc(v.phone || '')}"></div>`;
    if (ORG_LABEL[type]) h += `<div class="field"><label>${esc(ORG_LABEL[type])}${type === 'volunteer' ? '' : ' *'}</label><input class="input" name="org" maxlength="150" value="${esc(v.org || '')}" placeholder="${type === 'intern' ? 'เช่น มหาวิทยาลัย…' : type === 'contractor' ? 'เช่น บริษัท … จำกัด' : 'เช่น ชมรมรักษ์สิ่งแวดล้อม…'}"></div>`;
    if (type === 'intern') h += `<div class="field"><label>คณะ / สาขา</label><input class="input" name="faculty" maxlength="150" value="${esc(v.faculty || '')}"></div>`;
    if (HOST_LABEL[type]) {
      h += `<div class="field"><label>${esc(HOST_LABEL[type])} *</label><select class="input" name="hostDeptId">${deptOptions(depts || [], v.hostDeptId || '')}</select></div>
        <div class="field"><label>จุด/สถานที่ปฏิบัติงานเพิ่มเติม <small class="muted">(ไม่บังคับ)</small></label><input class="input" name="hostDetail" maxlength="150" value="${esc(v.hostDetail || '')}" placeholder="เช่น อาคาร 2 ชั้น 3 / ห้องผ่าตัด / ประจำจุดคัดแยกขยะ"></div>
        <div class="row2">
          <div class="field"><label>${type === 'intern' ? 'วันเริ่มฝึกงาน *' : 'เริ่มสัญญา (ถ้ามี)'}</label><input class="input" type="date" name="periodStart" value="${esc(v.periodStart || '')}"></div>
          <div class="field"><label>${type === 'intern' ? 'วันสิ้นสุดฝึกงาน *' : 'สิ้นสุดสัญญา (ถ้ามี)'}</label><input class="input" type="date" name="periodEnd" value="${esc(v.periodEnd || '')}"></div>
        </div>`;
    }
    return h;
  }
  /** อ่านค่าและตรวจช่องของบุคคลภายนอกจากฟอร์ม */
  function readExtFields(type, f) {
    const g = (n) => (f[n] ? f[n].value.trim() : '');
    const p = { phone: g('phone').replace(/[\s-]/g, ''), org: g('org'), faculty: g('faculty'), hostDeptId: g('hostDeptId'), hostDetail: g('hostDetail'),
      periodStart: g('periodStart'), periodEnd: g('periodEnd') };
    if (p.phone && !/^0\d{8,9}$/.test(p.phone)) throw new Error('เบอร์โทรศัพท์ต้องเป็นตัวเลข 9–10 หลัก ขึ้นต้นด้วย 0 (หรือเว้นว่างได้)');
    if ((type === 'intern' || type === 'contractor') && !p.org) throw new Error('กรุณากรอก' + ORG_LABEL[type]);
    if (HOST_LABEL[type] && !p.hostDeptId) throw new Error('กรุณาเลือก' + HOST_LABEL[type]);
    if (type === 'intern' && (!p.periodStart || !p.periodEnd)) throw new Error('กรุณาระบุช่วงวันที่ฝึกงาน');
    if (p.periodStart && p.periodEnd && p.periodStart > p.periodEnd) throw new Error('วันเริ่มต้องไม่เกินวันสิ้นสุด');
    return p;
  }

  async function editProfile() {
    const depts = await loadDepts();
    const u = state.user;
    const ext = isExternalUser(u);
    openModal(`<h3>แก้ไขข้อมูลส่วนตัว</h3>
      <form id="pf-form" style="margin-top:16px" novalidate>
        <div class="form-error" id="pf-err"></div>
        ${prefixFieldHtml(u.prefix)}
        <div class="field"><label>ชื่อ-นามสกุล <small class="muted">(ไม่ต้องใส่คำนำหน้า)</small></label><input class="input" name="name" maxlength="120" value="${esc(u.name)}" required></div>
        ${ext ? `${extFieldsHtml(u.userType, depts, u)}
          <div class="tip">${ic('info')}<div>อีเมล <b>${esc(u.email)}</b> ใช้เป็นชื่อเข้าสู่ระบบ หากต้องการเปลี่ยนอีเมลหรือประเภทผู้ใช้ กรุณาติดต่อผู้ดูแลระบบ</div></div>` : `
        <div class="field"><label>หน่วยงาน</label><select class="input" name="deptId">${deptOptions(depts, u.deptId)}</select></div>
        <div class="field"><label>อีเมล (ไม่บังคับ)</label><input class="input" name="email" type="email" value="${esc(u.email)}" placeholder="ใช้รับลิงก์แบบประเมินและผลการอนุมัติ"></div>`}
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="closeModal">ยกเลิก</button><button class="btn btn-primary">บันทึก</button></div>
      </form>`);
    bindPrefixField(document.getElementById('pf-form'));
    bindForm('pf-form', 'pf-err', async (f) => {
      if (!f.name.value.trim()) throw new Error('กรุณากรอกชื่อ-นามสกุล');
      const prefix = readPrefix(f);
      if (!ext && !f.deptId.value) throw new Error('กรุณาเลือกหน่วยงาน');
      const body = ext ? Object.assign({ prefix, name: f.name.value }, readExtFields(u.userType, f))
        : { prefix, name: f.name.value, deptId: f.deptId.value, email: f.email.value };
      const user = await api('updateProfile', body);
      state.user = user; LS.set('gs_user', user); state.history = null;
      closeModal(); toast('บันทึกข้อมูลแล้ว', 'ok'); route();
    });
  }

  function changePw() {
    openModal(`<h3>เปลี่ยนรหัสผ่าน</h3>
      <form id="pw-form" style="margin-top:16px">
        <div class="form-error" id="pw-err"></div>
        <div class="field"><label>รหัสผ่านเดิม</label>${pwInput('oldPassword', 'current-password')}</div>
        <div class="field"><label>รหัสผ่านใหม่ (อย่างน้อย ${MIN_PW} ตัวอักษร)</label>${pwInput('newPassword', 'new-password')}</div>
        <div class="field"><label>ยืนยันรหัสผ่านใหม่</label>${pwInput('confirm', 'new-password')}</div>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="closeModal">ยกเลิก</button><button class="btn btn-primary">เปลี่ยนรหัสผ่าน</button></div>
      </form>`);
    bindForm('pw-form', 'pw-err', async (f) => {
      if (f.newPassword.value !== f.confirm.value) throw new Error('รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน');
      const r = await api('changePassword', { oldPassword: f.oldPassword.value, newPassword: f.newPassword.value });
      state.token = r.token; LS.set('gs_token', r.token);
      closeModal(); toast('เปลี่ยนรหัสผ่านแล้ว', 'ok');
    });
  }

  /* ============================= AUTH ============================= */
  const pwInput = (name, ac) => `<div class="input-wrap"><input class="input" type="password" name="${name}" autocomplete="${ac}" required>
    <button type="button" class="eye" data-action="togglePw" aria-label="แสดงรหัสผ่าน">${ic('eye', 'ic-sm')}</button></div>`;
  // ช่องรหัสพนักงาน: ซ่อนตัวเลขขณะพิมพ์ (กดรูปตาเพื่อแสดงได้) ยังรับเฉพาะตัวเลข 7 หลัก
  const idInput = (id, value) => `<div class="input-wrap"><input class="input code" id="${id}" type="password" name="employeeId" inputmode="numeric" maxlength="7" placeholder="0000000" autocomplete="off" value="${esc(value || '')}" required>
    <button type="button" class="eye" data-action="togglePw" aria-label="แสดงรหัสพนักงาน">${ic('eye', 'ic-sm')}</button></div>`;

  /**
   * #/login                 เข้าสู่ระบบ (พนักงาน: รหัสพนักงาน · บุคคลภายนอก: อีเมล)
   * #/login/signup          เลือกประเภทผู้สมัคร
   * #/login/signup/<type>   แบบฟอร์มสมัครตามประเภท
   * #/login/sent            ส่งคำขอแล้ว รอผู้ดูแลอนุมัติ (ยังเข้าสู่ระบบไม่ได้)
   */
  async function renderLogin(arg) {
    const parts = String(arg || '').split('/');
    const mode = parts[0] === 'signup' ? 'signup' : parts[0] === 'sent' ? 'sent' : 'login';
    const suType = mode === 'signup' && USER_TYPES.some((t) => t.id === parts[1]) ? parts[1] : '';
    if (mode === 'sent' && !state.signupDone) { go('login'); return; }
    const loginMode = state.loginMode || LS.get('gs_last_mode') || 'staff';
    const lastId = LS.get('gs_last_mode') === loginMode ? (LS.get('gs_last_emp') || '') : '';

    let right;
    if (mode === 'sent') {
      const d = state.signupDone;
      right = `
        <div style="text-align:center">
          <div class="success-ic">${ic('check')}</div>
          <h2>ส่งคำขอสมัครเรียบร้อย</h2>
          <p class="muted" style="margin:6px 0 0">คุณ${esc(firstName(d.name))} · ${esc(d.userTypeLabel || '')}</p>
        </div>
        ${newUserStepsHtml(2)}
          ผู้ดูแลจะตรวจสอบข้อมูลของคุณ เมื่ออนุมัติแล้วจึงจะเข้าสู่ระบบและลงทะเบียนกิจกรรมได้
          ${d.email ? `<br>ระบบจะแจ้งผลไปที่อีเมล <b>${esc(d.email)}</b>` : '<br>หากรอนานกรุณาติดต่อผู้ดูแลระบบ'}</div></div>
        <dl class="kv" style="margin-top:14px">
          <dt>ชื่อเข้าสู่ระบบของคุณ</dt><dd><b>${esc(d.loginId)}</b></dd>
          <dt>รหัสผ่าน</dt><dd>ตามที่คุณตั้งไว้</dd>
        </dl>
        <div style="display:grid;gap:8px;margin-top:18px">
          <a class="btn btn-primary btn-lg btn-block" href="#/login" data-action="authMode" data-v="login">${ic('user')} ไปหน้าเข้าสู่ระบบ</a>
          <a class="btn btn-ghost btn-block" href="#/activities">${ic('calendar')} ดูกิจกรรมระหว่างรอ</a>
        </div>`;
    } else if (mode === 'login') {
      const staff = loginMode !== 'external';
      right = `
        <h2>ยินดีต้อนรับกลับมา</h2>
        <p class="muted" style="margin:4px 0 0">${staff ? 'พนักงานเข้าสู่ระบบด้วยรหัสพนักงาน 7 หลัก' : 'บุคคลภายนอกเข้าสู่ระบบด้วยอีเมลที่ใช้สมัคร'}</p>
        <div class="tabs2">
          <button class="on" data-action="authMode" data-v="login">เข้าสู่ระบบ</button>
          <button data-action="authMode" data-v="signup">สมัครใช้งาน</button>
        </div>
        <div class="seg seg-block" style="margin-bottom:14px">
          <button class="${staff ? 'on' : ''}" data-action="loginMode" data-v="staff">${ic('shield', 'ic-sm')} พนักงาน รพ.</button>
          <button class="${staff ? '' : 'on'}" data-action="loginMode" data-v="external">${ic('users', 'ic-sm')} บุคคลภายนอก</button>
        </div>
        <form id="login-form" novalidate>
          <div class="form-error" id="auth-err"></div>
          ${staff
            ? `<div class="field"><label for="lg-id">รหัสพนักงาน</label>${idInput('lg-id', lastId)}</div>`
            : `<div class="field"><label for="lg-email">อีเมล</label><input class="input" id="lg-email" name="login" type="email" inputmode="email" autocomplete="username" placeholder="name@example.com" value="${esc(lastId)}" required></div>`}
          <div class="field"><label>รหัสผ่าน</label>${pwInput('password', 'current-password')}</div>
          <button class="btn btn-primary btn-lg btn-block" style="margin-top:6px">${ic('user')} เข้าสู่ระบบ</button>
          <p class="muted" style="font-size:13px;text-align:center;margin-top:14px">ยังไม่มีบัญชี? <a href="#/login/signup" data-action="authMode" data-v="signup"><b>สมัครใช้งาน</b></a> · ลืมรหัสผ่าน ติดต่อผู้ดูแลระบบเพื่อรีเซ็ต</p>
          <div class="tip" style="margin-top:10px">${ic('info')}<div>ผู้ใช้ใหม่ลงทะเบียนกิจกรรมครั้งแรกได้ทันที แต่ <b>ต้องได้รับการอนุมัติจากผู้ดูแลระบบ</b> การลงทะเบียนจึงจะยืนยัน (แจ้งผลทางอีเมล)</div></div>
          ${staff ? `<div class="tip" style="margin-top:10px">${ic('shield')}<div><b>ผู้ดูแลระบบ</b> เข้าสู่ระบบที่นี่ด้วยรหัสพนักงานของตนเอง แล้วจะเห็นเมนู <b>ผู้ดูแล</b> สำหรับจัดการกิจกรรม</div></div>` : ''}
          <p class="muted" style="font-size:13px;text-align:center;margin-top:14px"><a href="#" data-action="privacy">ประกาศความเป็นส่วนตัว</a></p>
        </form>`;
    } else if (!suType) {
      right = `
        <h2>สมัครใช้งาน</h2>
        <p class="muted" style="margin:4px 0 0">เลือกประเภทที่ตรงกับคุณ — ผู้ดูแลระบบจะตรวจสอบและอนุมัติก่อนใช้งาน</p>
        ${newUserStepsHtml(1)}
        <div class="tabs2">
          <button data-action="authMode" data-v="login">เข้าสู่ระบบ</button>
          <button class="on" data-action="authMode" data-v="signup">สมัครใช้งาน</button>
        </div>
        ${(() => {
          const pick = (t) => `
            <button class="type-pick" data-action="suType" data-v="${t.id}">
              <span class="tp-ic">${ic(t.icon)}</span>
              <span class="tp-txt"><b>${esc(t.label)}</b><small>${esc(t.desc)}</small></span>
              ${ic('chevR', 'ic-sm')}
            </button>`;
          return `<p class="type-group">บุคลากรของโรงพยาบาล</p>
            <div class="type-picks">${pick(USER_TYPES[0])}</div>
            <p class="type-group">บุคคลภายนอก — สมัครด้วยอีเมลและชื่อ-นามสกุล <b>ไม่ต้องใช้รหัสพนักงาน</b></p>
            <div class="type-picks">${USER_TYPES.slice(1).map(pick).join('')}</div>
            <div class="tip warn" style="margin-top:12px">${ic('info')}<div><b>บริษัทผู้รับจ้าง</b> (แม่บ้าน รปภ. ช่าง ฯลฯ) และ <b>นักศึกษาฝึกงาน</b> ที่ปฏิบัติงานใน รพ. ไม่ใช่พนักงานของโรงพยาบาล — กรุณาเลือกประเภทของตนเอง ไม่ใช่ "พนักงาน/เจ้าหน้าที่"</div></div>`;
        })()}`;
    } else {
      const t = utInfo(suType);
      const ext = suType !== 'staff';
      right = `
        <a class="back" href="#/login/signup" style="margin-bottom:6px">${ic('chevL', 'ic-sm')} เปลี่ยนประเภท</a>
        <h2>สมัครใช้งาน</h2>
        <p style="margin:6px 0 14px"><span class="pill pill-info">${ic(t.icon, 'ic-sm')} ${esc(t.label)}</span></p>
        <form id="signup-form" novalidate>
          <div class="form-error" id="auth-err"></div>
          ${ext ? '' : `<div class="tip warn" style="margin:0 0 14px">${ic('info')}<div>แบบฟอร์มนี้สำหรับ <b>พนักงานของโรงพยาบาล</b> ที่มีรหัสพนักงาน 7 หลักเท่านั้น — ถ้าเป็นบริษัทผู้รับจ้าง นักศึกษาฝึกงาน จิตอาสา หรือประชาชน
              <a href="#/login/signup" data-action="authMode" data-v="signup"><b>เลือกประเภทใหม่</b></a> แล้วสมัครด้วยอีเมล</div></div>
            <div class="field"><label for="su-id">รหัสพนักงาน (7 หลัก)</label>${idInput('su-id', '')}</div>`}
          <div class="field"><label>ชื่อ-นามสกุล *</label><input class="input" name="name" autocomplete="name" maxlength="120" placeholder="เช่น สมชาย ใจดี" required></div>
          ${ext ? `<div class="field"><label>อีเมล * <small class="muted">(ใช้เป็นชื่อเข้าสู่ระบบ และรับแจ้งผลการอนุมัติ)</small></label><input class="input" name="email" type="email" inputmode="email" autocomplete="email" placeholder="name@example.com" required></div>
            <div id="su-ext">${extFieldsHtml(suType, state.depts || [], {})}</div>`
          : `<div class="field"><label>หน่วยงาน *</label><select class="input" name="deptId" id="su-dept"><option value="">กำลังโหลด...</option></select></div>
            <div class="field"><label>อีเมล (ไม่บังคับ)</label><input class="input" name="email" type="email" autocomplete="email" placeholder="ใช้รับผลการอนุมัติและลิงก์แบบประเมิน"></div>`}
          <div class="row2">
            <div class="field"><label>ตั้งรหัสผ่าน *</label>${pwInput('password', 'new-password')}</div>
            <div class="field"><label>ยืนยันรหัสผ่าน *</label>${pwInput('confirm', 'new-password')}</div>
          </div>
          <span class="hint" style="display:block;margin:-6px 0 14px;font-size:12.5px;color:var(--muted)">อย่างน้อย ${MIN_PW} ตัวอักษร</span>
          <div class="tip" style="margin:0 0 14px">${ic('info')}<div>สมัครแล้ว <b>ลงทะเบียนกิจกรรมได้ทันที</b> แต่การลงทะเบียนครั้งแรกจะมีสถานะ <b>"รออนุมัติ"</b> จนกว่าผู้ดูแลระบบจะตรวจสอบและอนุมัติบัญชี${ext ? ' (แจ้งผลทางอีเมล)' : ''} · หากไม่อนุมัติ การลงทะเบียนจะถูกยกเลิก</div></div>
          <label style="display:flex;gap:10px;align-items:flex-start;margin:0 0 16px;font-size:14px;cursor:pointer">
            <input type="checkbox" name="ack" style="margin-top:4px;width:18px;height:18px;flex:none">
            <span>ข้าพเจ้าได้อ่านและรับทราบ <a href="#" data-action="privacy"><b>ประกาศความเป็นส่วนตัว</b></a> เกี่ยวกับการเก็บและใช้ข้อมูลส่วนบุคคลของระบบนี้แล้ว</span></label>
          <button class="btn btn-primary btn-lg btn-block">${ic('check')} ส่งคำขอสมัครใช้งาน</button>
        </form>`;
    }

    view.innerHTML = `
      <div class="auth">
        <div class="auth-art">
          <svg class="leaf-bg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width=".8">${ICONS.leaf}</svg>
          <div>
            <span class="pill pill-glass">${ic('leaf', 'ic-sm')} Green Somdej Hospital</span>
            <h1>ลงทะเบียนกิจกรรม<br>สิ่งแวดล้อม ง่ายในคลิกเดียว</h1>
            <p>เปิดให้ทั้งพนักงาน ประชาชนทั่วไป จิตอาสา นักศึกษาฝึกงาน และบริษัทผู้รับจ้าง ระบบจำข้อมูลของคุณไว้ ไม่ต้องกรอกชื่อซ้ำทุกครั้ง</p>
            <div class="features">
              <div class="feat"><i>${ic('clock', 'ic-sm')}</i> แตะเลือกวันและเวลา = ลงทะเบียนทันที</div>
              <div class="feat"><i>${ic('history', 'ic-sm')}</i> ดูประวัติการเข้าร่วมกิจกรรมของตนเอง</div>
              <div class="feat"><i>${ic('shield', 'ic-sm')}</i> ทุกบัญชีผ่านการตรวจสอบโดยผู้ดูแลระบบ</div>
              <div class="feat"><i>${ic('install', 'ic-sm')}</i> ติดตั้งเป็นแอปบนคอมพิวเตอร์และมือถือ</div>
            </div>
          </div>
          <small style="opacity:.7;position:relative">© Green Somdej</small>
        </div>
        <div class="auth-form">${right}</div>
      </div>`;

    view.querySelectorAll('input[inputmode="numeric"]').forEach((el) => el.addEventListener('input', () => { el.value = el.value.replace(/\D/g, '').slice(0, 7); }));

    if (mode === 'login') {
      const f = document.getElementById('login-form');
      const idEl = f.employeeId || f.login;
      (lastId ? f.password : idEl).focus();
      bindForm('login-form', 'auth-err', async (f) => {
        let login;
        if (f.employeeId) {
          login = f.employeeId.value;
          if (!/^\d{7}$/.test(login)) throw new Error('กรุณากรอกรหัสพนักงานให้ครบ 7 หลัก');
        } else {
          login = f.login.value.trim();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(login)) throw new Error('กรุณากรอกอีเมลให้ถูกต้อง');
        }
        if (!f.password.value) throw new Error('กรุณากรอกรหัสผ่าน');
        try {
          const r = await api('login', { login, password: f.password.value });
          afterLogin(r);
        } catch (e) {
          if (e.code === 'BAD_LOGIN') LS.del('gs_last_emp');
          throw e;
        }
      });
    } else if (mode === 'signup' && suType) {
      const f = document.getElementById('signup-form');
      (f.employeeId || f.name).focus();
      loadDepts().then((d) => {
        const sel = document.getElementById('su-dept');
        if (sel) sel.innerHTML = deptOptions(d, '');
        const host = f.hostDeptId;
        if (host && host.options.length <= 1) host.innerHTML = deptOptions(d, '');
      }).catch((e) => toast(e.message, 'err'));
      bindForm('signup-form', 'auth-err', async (f) => {
        const ext = suType !== 'staff';
        if (!ext && !/^\d{7}$/.test(f.employeeId.value)) throw new Error('กรุณากรอกรหัสพนักงานให้ครบ 7 หลัก');
        if (!f.name.value.trim()) throw new Error('กรุณากรอกชื่อ-นามสกุล');
        const email = f.email.value.trim();
        if (ext && !email) throw new Error('กรุณากรอกอีเมล (ใช้เป็นชื่อเข้าสู่ระบบ)');
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('รูปแบบอีเมลไม่ถูกต้อง');
        if (!ext && !f.deptId.value) throw new Error('กรุณาเลือกหน่วยงาน');
        const extra = ext ? readExtFields(suType, f) : {};
        if (f.password.value.length < MIN_PW) throw new Error(`รหัสผ่านต้องมีอย่างน้อย ${MIN_PW} ตัวอักษร`);
        if (f.password.value !== f.confirm.value) throw new Error('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
        if (!f.ack.checked) throw new Error('กรุณาติ๊กรับทราบประกาศความเป็นส่วนตัวก่อน');
        const r = await api('signup', Object.assign({ userType: suType, employeeId: ext ? '' : f.employeeId.value, name: f.name.value,
          deptId: ext ? '' : f.deptId.value, email, password: f.password.value, ack: true, noticeVersion: PRIVACY.VERSION }, extra));
        if (r.token) { afterLogin(r, true); if (r.pending) setTimeout(openPendingWelcome, 700); return; }
        state.signupDone = r.user;
        state.loginMode = ext ? 'external' : 'staff';
        LS.set('gs_last_mode', state.loginMode); LS.set('gs_last_emp', r.user.loginId);
        go('login/sent');
      });
    }
  }

  /** หลังสมัคร: แจ้งว่าลงทะเบียนกิจกรรมได้เลย แต่ครั้งแรกต้องรอผู้ดูแลอนุมัติ */
  function openPendingWelcome() {
    const u = state.user || {};
    openModal(`<div style="text-align:center"><div class="success-ic">${ic('check')}</div><h3>สมัครใช้งานเรียบร้อย</h3>
        <p class="muted" style="margin:6px 0 0">คุณ${esc(firstName(u.name))} · ${esc(u.userTypeLabel || '')}</p></div>
      ${newUserStepsHtml(2)}
      <dl class="kv" style="margin-top:6px"><dt>ชื่อเข้าสู่ระบบ</dt><dd><b>${esc(u.loginId || '')}</b></dd>
        ${u.email ? `<dt>แจ้งผลการอนุมัติทาง</dt><dd>${esc(u.email)}</dd>` : ''}</dl>
      <div class="modal-actions"><a class="btn btn-primary" href="#/activities" data-action="closeModal">${ic('calendar')} เลือกกิจกรรมที่จะลงทะเบียน</a></div>`);
  }

  function afterLogin(r, isNew) {
    setSession(r.token, r.user);
    toast(isNew ? `สร้างบัญชีเรียบร้อย — คุณ${firstName(r.user.name)}` : `ยินดีต้อนรับกลับ คุณ${firstName(r.user.name)}`, 'ok');
    if (r.user.isAdmin) setTimeout(() => toast('บัญชีนี้มีสิทธิ์ผู้ดูแลระบบ — ดูเมนู "ผู้ดูแล"'), 600);
    const back = state.returnTo && !/login/.test(state.returnTo) ? state.returnTo : '#/home';
    state.returnTo = null;
    location.hash = back;
    setTimeout(maybeAskNotice, 800);
  }

  /* ========================= PDPA: ประกาศความเป็นส่วนตัว ========================= */
  function noticeHtml() {
    const yrs = PRIVACY.RETENTION_YEARS || 3;
    return `
      <p class="muted" style="margin:0 0 12px;font-size:13px">เวอร์ชัน ${esc(PRIVACY.VERSION)}</p>
      <div style="max-height:56vh;overflow:auto;padding-right:6px;font-size:14.5px;line-height:1.65">
        <p><b>ผู้ควบคุมข้อมูลส่วนบุคคล:</b> ${esc(PRIVACY.CONTROLLER)}<br><b>ติดต่อเรื่องข้อมูลส่วนบุคคล:</b> ${esc(PRIVACY.CONTACT)}</p>
        <p><b>1. ข้อมูลที่เก็บ</b><br><u>พนักงาน</u>: รหัสพนักงาน ชื่อ-นามสกุล หน่วยงาน และอีเมล (ถ้าท่านกรอก) · <u>บุคคลภายนอก</u> (ประชาชนทั่วไป จิตอาสา นักศึกษาฝึกงาน บริษัทผู้รับจ้าง): ประเภทผู้ใช้ ชื่อ-นามสกุล อีเมล เบอร์โทรศัพท์ และตามประเภท ได้แก่ ชื่อกลุ่ม/สถาบัน/บริษัท คณะ หน่วยงานที่ฝึกงานหรือปฏิบัติงานในโรงพยาบาล และช่วงเวลาฝึกงาน/สัญญา · <u>ผู้ลงทะเบียนหน้างาน</u>: ชื่อ-นามสกุล หน่วยงานหรือสังกัด และอีเมล (บุคคลภายนอก) · รหัสผ่านที่ท่านตั้ง (เก็บเป็นค่าเข้ารหัสทางเดียว ไม่มีผู้ใดอ่านรหัสผ่านจริงได้) · ประวัติการลงทะเบียนและเช็คอินกิจกรรม · วันเวลาเข้าสู่ระบบล่าสุด · บันทึกว่าท่านรับทราบประกาศนี้เมื่อใด</p>
        <p><b>2. วัตถุประสงค์</b><br>ยืนยันตัวตนผู้ใช้ (ผู้ดูแลระบบตรวจสอบข้อมูลก่อนอนุมัติบัญชี และแจ้งผลทางอีเมล) · ติดต่อผู้เข้าร่วมกรณีจำเป็นเกี่ยวกับกิจกรรม · ลงทะเบียน/ยกเลิก/เช็คอินเข้าร่วมกิจกรรมด้านสิ่งแวดล้อมและการอบรม · จัดทำรายงานสถิติภายในหน่วยงาน · ส่งลิงก์แบบประเมินกิจกรรม · ตรวจสอบย้อนหลังเพื่อความปลอดภัยของระบบ</p>
        <p><b>3. ผู้ที่เข้าถึงข้อมูลได้</b><br>เฉพาะผู้ดูแลระบบที่ได้รับมอบหมาย โดยทุกครั้งที่ผู้ดูแลเปิดดูรายชื่อหรือแก้ไขข้อมูลจะมีบันทึกไว้ตรวจสอบ ไม่เปิดเผยข้อมูลแก่บุคคลภายนอก ข้อมูลจัดเก็บบนบริการ Google (Google Workspace / Apps Script) ซึ่งเซิร์ฟเวอร์อาจอยู่นอกประเทศไทย</p>
        <p><b>4. ระยะเวลาเก็บ</b><br>คำขอสมัครที่ยังไม่ได้รับการพิจารณาภายใน 30 วันจะถูกลบ · คำขอที่ไม่อนุมัติจะถูกลบทันที · ข้อมูลอื่นเก็บไม่เกิน ${yrs} ปีนับจากวันจัดกิจกรรมหรือวันที่ใช้งานล่าสุด หลังจากนั้นระบบจะลบบัญชี และปกปิดตัวตนในประวัติ (เหลือเฉพาะสถิติที่ระบุตัวบุคคลไม่ได้)</p>
        <p><b>5. สิทธิของท่าน</b><br>ขอเข้าถึง แก้ไข ลบ ระงับหรือคัดค้านการใช้ข้อมูล และถอนความยินยอมได้ — แก้ไขข้อมูลและ <b>ลบบัญชีด้วยตนเอง</b> ได้ที่เมนู “โปรไฟล์” หรือติดต่อตามช่องทางด้านบน ท่านมีสิทธิร้องเรียนต่อสำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคล</p>
        <p><b>6. การรักษาความปลอดภัย</b><br>ตรวจสอบและอนุมัติบัญชีใหม่โดยผู้ดูแลระบบก่อนเข้าใช้งาน · กิจกรรมภายในแสดงเฉพาะผู้ที่มีสิทธิ์ · หน้าเช็คอินหน้างานแสดงชื่อแบบปกปิดบางส่วนและจำกัดจำนวนครั้งการค้นหา · ซ่อนตัวเลขรหัสพนักงานขณะพิมพ์ · จำกัดจำนวนครั้งที่ใส่รหัสผ่านผิด · จำกัดสิทธิ์ผู้ดูแล · เก็บข้อมูลส่วนบุคคลไว้ในไฟล์แยกที่ไม่แชร์ให้ผู้ใช้ทั่วไป</p>
      </div>`;
  }

  /** #/privacy — หน้าประกาศความเป็นส่วนตัว (เปิดได้โดยไม่ต้องเข้าสู่ระบบ ใช้ลิงก์จากหน้าเช็คอิน/โปสเตอร์) */
  async function renderPrivacy() {
    view.innerHTML = `<section class="card card-pad" style="max-width:760px;margin:0 auto">
      <h1 class="page-title">${ic('shield')} ประกาศความเป็นส่วนตัว</h1>${noticeHtml().replace('max-height:56vh;overflow:auto;', '')}</section>`;
  }

  /**
   * #/checkin/<token> — หน้าเช็คอินหน้างาน (จาก QR เช็คอิน: ?ci=<token>)
   * ไม่ต้องเข้าสู่ระบบ · เรียก API ผ่าน fetch แทนหน้า Apps Script (?page=checkin) ซึ่งเปิดไม่ได้บนมือถือ
   * ที่ล็อกอิน Google หลายบัญชี · ใช้เครื่องเดียวเช็คอินหลายคนต่อกันได้ (ปุ่ม "เช็คอินคนถัดไป")
   */
  async function renderCheckin(token) {
    const ORG_LABEL = { volunteer: 'ชื่อกลุ่ม / มูลนิธิ / องค์กร (ถ้ามี)', intern: 'สถาบันการศึกษา *', contractor: 'ชื่อบริษัท / ห้างร้าน *' };
    const wrap = (inner) => `<section class="card card-pad" style="max-width:520px;margin:0 auto">
      <h1 class="page-title" style="display:flex;gap:8px;align-items:center">${ic('scan')} เช็คอินเข้าร่วมกิจกรรม</h1>${inner}</section>`;
    if (!token) { view.innerHTML = wrap(emptyHtml('alert', 'ไม่พบข้อมูล QR', 'กรุณาสแกน QR เช็คอินของกิจกรรมอีกครั้ง')); return; }
    view.innerHTML = wrap(`<div style="text-align:center;padding:30px 0"><span class="spinner" style="color:var(--brand-500)"></span><p class="muted">กำลังโหลดข้อมูลกิจกรรม...</p></div>`);

    const info = await api('checkinInfo', { actToken: token });
    const a = info.activity;
    if (!a) { view.innerHTML = wrap(emptyHtml('alert', 'ไม่พบกิจกรรมนี้', 'QR Code ไม่ถูกต้อง หรือกิจกรรมถูกลบไปแล้ว')); return; }
    const head = `<div style="text-align:center;margin:4px 0 16px"><b style="font-size:17px">${esc(a.name)}</b>
      <div class="muted" style="font-size:13.5px">${ic('calendar', 'ic-sm')} จัดวันที่ ${esc(a.date)}${a.type ? ' · ' + esc(a.type) : ''}</div></div>`;
    if (!a.canCheckInToday) {
      const msg = a.checkinDateStatus === 'before'
        ? `ยังไม่ถึงวันจัดกิจกรรม — เช็คอินได้เฉพาะวันที่ ${esc(a.date)} เท่านั้น`
        : `กิจกรรมนี้จัดไปแล้วเมื่อวันที่ ${esc(a.date)} ไม่สามารถเช็คอินย้อนหลังได้`;
      view.innerHTML = wrap(head + `<div class="tip warn">${ic('alert')}<div>${msg}</div></div>`);
      return;
    }
    const ext = a.externalTypes || [];
    const staffOk = a.staffAllowed !== false;
    let mode = staffOk ? 'staff' : 'external';
    const ack = `<label class="check-line" style="margin-top:8px"><input type="checkbox" name="ack">
      <span>ข้าพเจ้ารับทราบ<a href="#/privacy" target="_blank">ประกาศความเป็นส่วนตัว</a> และยินยอมให้บันทึกข้อมูลข้างต้น เพื่อบันทึกการเข้าร่วมกิจกรรมและจัดทำสถิติของโรงพยาบาล</span></label>`;

    const showEntry = () => {
      view.innerHTML = wrap(head + `
        ${staffOk && ext.length ? `<div class="seg seg-block" style="margin-bottom:14px">
          <button type="button" class="${mode === 'staff' ? 'on' : ''}" data-ci-mode="staff">${ic('shield', 'ic-sm')} พนักงาน รพ.</button>
          <button type="button" class="${mode === 'external' ? 'on' : ''}" data-ci-mode="external">${ic('users', 'ic-sm')} บุคคลภายนอก</button></div>` : ''}
        <form id="ci-form" novalidate>
          <div class="form-error" id="ci-err"></div>
          ${mode === 'staff'
            ? `<div class="field"><label for="ci-id">กรอกรหัสพนักงาน (7 หลัก) ที่ใช้ตอนลงทะเบียน</label>${idInput('ci-id', '')}</div>`
            : `<div class="field"><label for="ci-email">กรอกอีเมลที่ใช้ลงทะเบียน</label><input class="input" id="ci-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="name@example.com" required></div>`}
          <button class="btn btn-primary btn-lg btn-block">${ic('check')} ยืนยันเข้าร่วม</button>
        </form>`);
      view.querySelectorAll('[data-ci-mode]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.ciMode; showEntry(); }));
      const inp = document.getElementById(mode === 'staff' ? 'ci-id' : 'ci-email');
      if (inp) inp.focus();
      bindForm('ci-form', 'ci-err', async (f) => {
        if (mode === 'staff') {
          const id = String(f.employeeId.value || '').replace(/\D/g, '');
          if (id.length !== 7) throw new Error('กรุณากรอกรหัสพนักงานให้ครบ 7 หลัก');
          const r = await api('checkinStaff', { actToken: token, employeeId: id });
          if (r.notRegistered) showWalkIn(id); else showResult(r);
        } else {
          const email = String(f.email.value || '').trim();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('กรุณากรอกอีเมลให้ถูกต้อง');
          const r = await api('checkinEmail', { actToken: token, email });
          if (r.notRegistered) showWalkInExt(r.email || email); else showResult(r);
        }
      });
    };

    const showWalkIn = (empId) => {
      view.innerHTML = wrap(head + `
        <div class="tip warn" style="margin-bottom:12px">${ic('info')}<div><b>ไม่พบการลงทะเบียนล่วงหน้า</b><br>กรอกข้อมูลด้านล่างเพื่อลงทะเบียนหน้างานและเช็คอินได้ทันที</div></div>
        <form id="ci-form" novalidate>
          <div class="form-error" id="ci-err"></div>
          <div class="field"><label>รหัสพนักงาน</label><input class="input code" value="${esc(empId)}" readonly></div>
          <div class="field"><label>ชื่อ-นามสกุล</label><input class="input" name="name" maxlength="120" placeholder="เช่น สมชาย ใจดี" required></div>
          <div class="field"><label>หน่วยงาน</label><select class="input" name="deptId">${deptOptions(info.departments || [], '')}</select></div>
          ${ack}
          <button class="btn btn-primary btn-lg btn-block" style="margin-top:12px">${ic('check')} ลงทะเบียนหน้างาน + เช็คอิน</button>
          <button type="button" class="btn btn-ghost btn-block" id="ci-back" style="margin-top:8px">ยกเลิก / กรอกรหัสใหม่</button>
        </form>`);
      document.getElementById('ci-back').addEventListener('click', showEntry);
      bindForm('ci-form', 'ci-err', async (f) => {
        if (!f.name.value.trim()) throw new Error('กรุณากรอกชื่อ-นามสกุล');
        if (!f.deptId.value) throw new Error('กรุณาเลือกหน่วยงาน');
        if (!f.ack.checked) throw new Error('กรุณาติ๊กรับทราบประกาศความเป็นส่วนตัวก่อน');
        showResult(await api('checkinWalkIn', { actToken: token, employeeId: empId, name: f.name.value.trim(), departmentId: f.deptId.value, ack: true }));
      });
    };

    const showWalkInExt = (email) => {
      view.innerHTML = wrap(head + `
        <div class="tip warn" style="margin-bottom:12px">${ic('info')}<div><b>ไม่พบการลงทะเบียนล่วงหน้า</b><br>กรอกข้อมูลด้านล่างเพื่อลงทะเบียนหน้างานและเช็คอินได้ทันที</div></div>
        <form id="ci-form" novalidate>
          <div class="form-error" id="ci-err"></div>
          <div class="field"><label>อีเมล</label><input class="input" value="${esc(email)}" readonly></div>
          <div class="field"><label>ประเภทผู้เข้าร่วม</label><select class="input" name="userType">
            ${ext.length === 1 ? '' : '<option value="">— เลือกประเภท —</option>'}${ext.map((t) => `<option value="${esc(t.id)}">${esc(t.label)}</option>`).join('')}</select></div>
          <div class="field"><label>ชื่อ-นามสกุล</label><input class="input" name="name" maxlength="120" placeholder="เช่น สมหญิง รักษ์โลก" required></div>
          <div class="field" id="ci-org-wrap"><label id="ci-org-label">สังกัด / องค์กร</label><input class="input" name="org" maxlength="150"></div>
          ${ack}
          <button class="btn btn-primary btn-lg btn-block" style="margin-top:12px">${ic('check')} ลงทะเบียนหน้างาน + เช็คอิน</button>
          <button type="button" class="btn btn-ghost btn-block" id="ci-back" style="margin-top:8px">ยกเลิก / กรอกใหม่</button>
        </form>`);
      const f = document.getElementById('ci-form');
      const syncOrg = () => {
        const t = f.userType.value;
        document.getElementById('ci-org-wrap').style.display = t && t !== 'public' ? '' : 'none';
        document.getElementById('ci-org-label').textContent = ORG_LABEL[t] || 'สังกัด / องค์กร';
      };
      f.userType.addEventListener('change', syncOrg); syncOrg();
      document.getElementById('ci-back').addEventListener('click', showEntry);
      bindForm('ci-form', 'ci-err', async (f) => {
        const t = f.userType.value, name = f.name.value.trim(), org = f.org.value.trim();
        if (!t) throw new Error('กรุณาเลือกประเภทผู้เข้าร่วม');
        if (!name) throw new Error('กรุณากรอกชื่อ-นามสกุล');
        if ((t === 'intern' || t === 'contractor') && !org) throw new Error('กรุณากรอก' + ORG_LABEL[t].replace(' *', ''));
        if (!f.ack.checked) throw new Error('กรุณาติ๊กรับทราบประกาศความเป็นส่วนตัวก่อน');
        showResult(await api('checkinWalkInExt', { actToken: token, email, userType: t, name, org, ack: true }));
      });
    };

    const showResult = (r) => {
      const ok = r.success, again = r.alreadyCheckedIn;
      const bg = ok ? '' : again ? 'background:linear-gradient(135deg,#f59e0b,#fbbf24);box-shadow:0 0 0 10px #fef3c7' : 'background:linear-gradient(135deg,#dc2626,#ef4444);box-shadow:0 0 0 10px #fee2e2';
      view.innerHTML = wrap(head + `<div style="text-align:center">
        <div class="success-ic" style="${bg}">${ic(ok ? 'check' : again ? 'clock' : 'x')}</div>
        <h2 style="margin:0">${ok ? 'เช็คอินสำเร็จ!' : again ? 'เช็คอินไปแล้ว' : 'ไม่สามารถเช็คอินได้'}</h2>
        <p style="margin:8px 0 0">${esc(r.message || '')}</p></div>
        ${r.employeeName ? `<dl class="kv" style="margin-top:14px">
          <dt>ชื่อ-นามสกุล</dt><dd>${esc(r.employeeName)}</dd>
          ${r.deptName ? `<dt>หน่วยงาน/สังกัด</dt><dd>${esc(r.deptName)}</dd>` : ''}
          ${r.checkedInAt ? `<dt>เวลาเช็คอิน</dt><dd>${esc(r.checkedInAt)}</dd>` : ''}</dl>` : ''}
        <button type="button" class="btn btn-primary btn-lg btn-block" id="ci-next" style="margin-top:18px">${ic('users')} เช็คอินคนถัดไป</button>`);
      document.getElementById('ci-next').addEventListener('click', showEntry);
    };

    showEntry();
  }

  function openPrivacy(askAck) {
    openModal(`<h3>ประกาศความเป็นส่วนตัว</h3>${noticeHtml()}
      <div class="modal-actions">${askAck
        ? `<button class="btn btn-primary" data-action="ackNotice">${ic('check')} รับทราบ</button>`
        : `<button class="btn btn-primary" data-action="closeModal">ปิด</button>`}</div>`);
  }

  /** ผู้ใช้เดิมที่ยังไม่เคยรับทราบประกาศฉบับปัจจุบัน → ขอให้รับทราบหลังเข้าสู่ระบบ */
  function maybeAskNotice() {
    if (!state.token || !state.user) return;
    if (state.route === 'checkin') return;   // หน้าเช็คอินหน้างาน: ไม่เด้งกล่องรบกวน
    if (state.user.noticeVersion === PRIVACY.VERSION) return;
    if (document.querySelector('#modal-root .modal')) return;
    openPrivacy(true);
  }

  function openDeleteAccount() {
    openModal(`<h3>ลบบัญชีและข้อมูลของฉัน</h3>
      <div class="tip warn" style="margin:12px 0">${ic('alert')}<div>การลบนี้<b>ย้อนกลับไม่ได้</b> ระบบจะลบบัญชี ยกเลิกการลงทะเบียนกิจกรรมที่ยังไม่ถึงวัน และปกปิดตัวตนในประวัติที่ผ่านมา (เหลือไว้เป็นสถิติที่ระบุตัวท่านไม่ได้) หากต้องการใช้งานอีกต้องสร้างบัญชีใหม่</div></div>
      <form id="del-form">
        <div class="form-error" id="del-err"></div>
        <div class="field"><label>ยืนยันด้วยรหัสผ่านของคุณ</label>${pwInput('password', 'current-password')}</div>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="closeModal">ยกเลิก</button><button class="btn btn-danger">${ic('trash')} ลบบัญชีถาวร</button></div>
      </form>`);
    bindForm('del-form', 'del-err', async (f) => {
      if (!f.password.value) throw new Error('กรุณากรอกรหัสผ่าน');
      await api('deleteAccount', { password: f.password.value });
      closeModal(); clearSession(); LS.del('gs_last_emp');
      toast('ลบบัญชีและข้อมูลของคุณแล้ว', 'ok'); go('home');
    });
  }

  function bindForm(formId, errId, handler) {
    const f = document.getElementById(formId);
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = document.getElementById(errId);
      err.classList.remove('show');
      const btn = f.querySelector('button:not([type="button"])');
      const html = btn.innerHTML;
      btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> กำลังดำเนินการ...';
      try { await handler(f); } catch (ex) {
        err.textContent = ex.message; void err.offsetWidth; err.classList.add('show');
      } finally { if (document.body.contains(btn)) { btn.disabled = false; btn.innerHTML = html; } }
    });
  }

  /* ========================= MODAL / TOAST ========================= */
  let modalResolve = null;
  function openModal(html, cls) {
    document.getElementById('modal-root').innerHTML = `<div class="modal-back" data-action="backdrop"><div class="modal ${cls || ''}" role="dialog" aria-modal="true">${html}</div></div>`;
  }
  function closeModal() {
    document.getElementById('modal-root').innerHTML = '';
    if (modalResolve) { modalResolve(false); modalResolve = null; }
  }
  /** หน้าต่างที่กรอกข้อมูลจำนวนมาก: แตะนอกกรอบ/Esc ไม่ปิด (กันรายชื่อที่พิมพ์ไว้หาย) */
  const modalKeeps = () => !!document.querySelector('#modal-root [data-keep]');
  function confirmModal(title, body, okText, danger) {
    return new Promise((resolve) => {
      openModal(`<h3>${title}</h3><p style="margin-top:10px">${body}</p>
        <div class="modal-actions"><button class="btn btn-ghost" data-action="closeModal">ไม่ใช่ตอนนี้</button>
        <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-action="confirmOk">${okText}</button></div>`);
      modalResolve = resolve;
    });
  }
  function toast(msg, kind) {
    const root = document.getElementById('toast-root');
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.innerHTML = `${ic(kind === 'err' ? 'alert' : kind === 'ok' ? 'check' : 'info')}<span>${esc(msg)}</span>`;
    root.appendChild(el);
    setTimeout(() => { el.style.transition = 'opacity .3s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 320); }, kind === 'err' ? 5000 : 3200);
  }

  /* =========================== INSTALL =========================== */
  let deferredPrompt = null;
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; toast('ติดตั้งแอปเรียบร้อยแล้ว', 'ok'); renderChrome(); });

  async function doInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try { await deferredPrompt.userChoice; } catch (e) { /* ignore */ }
      deferredPrompt = null;
      return;
    }
    openModal(`<div style="display:flex;justify-content:space-between;gap:10px">
        <div style="display:flex;gap:14px;align-items:center"><img src="icons/icon-192.png" width="56" height="56" style="border-radius:16px" alt="">
        <div><h3>ติดตั้งแอป Green Somdej</h3><p class="muted" style="margin:0;font-size:13.5px">${isIOS() ? 'สำหรับ iPhone / iPad' : 'ทำตามขั้นตอนตามอุปกรณ์ของคุณ'}</p></div></div>
        <button class="icon-btn" data-action="closeModal" aria-label="ปิด">${ic('x')}</button></div>
      ${isIOS() ? `<ol style="margin-top:18px;display:grid;gap:8px;padding-left:20px">
          <li>เปิดหน้านี้ด้วย <b>Safari</b></li>
          <li>แตะปุ่ม <b>แชร์</b> ${ic('share', 'ic-sm')} ที่แถบด้านล่าง</li>
          <li>เลื่อนหา <b>เพิ่มไปยังหน้าจอโฮม</b> แล้วแตะ <b>เพิ่ม</b></li></ol>`
        : `<div style="margin-top:6px">${platformsHtml().replace('class="platforms"', 'class="platforms" style="grid-template-columns:1fr"')}</div>`}`);
  }

  /* ============================ THEME ============================ */
  function resolvedTheme() {
    const t = LS.get('gs_theme') || 'auto';
    if (t !== 'auto') return t;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function applyTheme() {
    const t = LS.get('gs_theme') || 'auto';
    if (t === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', t);
  }

  /* ============================ ACTIONS ============================ */
  const findAct = (id) => (state.current && state.current.id === id ? state.current
    : (state.acts || []).find((a) => a.id === id) || (state.adminActs || []).find((a) => a.id === id)
      || (adm.reg && adm.reg.activity.id === id ? adm.reg.activity : null));
  const ACTIONS = {
    quickReg: (el) => quickRegister(el),
    admNew: () => openActForm(''),
    admEdit: (el) => openActForm(el.dataset.id),
    admOpen: (el) => go('admin/act/' + encodeURIComponent(el.dataset.id)),
    admPhotos: (el) => { adm.scrollPhotos = true; go('admin/act/' + encodeURIComponent(el.dataset.id)); },
    phEdit: (el) => openPhotoEdit(el.dataset.id),
    phDelete: (el) => deletePhoto(el.dataset.id),
    phDownload: (el) => downloadPhoto(el.dataset.id, adm.reg && adm.reg.activity.name),
    phGallery: () => openLightbox(ph.list.map((p) => Object.assign({ actName: adm.reg && adm.reg.activity.name }, p)), 0),
    lbNav: (el) => lbStep(Number(el.dataset.v)),
    lbGo: (el) => { if (ph.lb) { ph.lb.idx = Number(el.dataset.i); drawLightbox(); } },
    carView: (el) => { const list = cars[el.dataset.car]; if (list) openLightbox(list, Number(el.dataset.i)); },
    carNav: (el) => { const c = carEl(el.dataset.car); if (c) { c.dataset.hold = Date.now(); carGo(c, carIdx(c) + Number(el.dataset.v)); } },
    carGo: (el) => { const c = carEl(el.dataset.car); if (c) { c.dataset.hold = Date.now(); carGo(c, Number(el.dataset.i)); } },
    carOpen: (el) => { const e = planEntries().find((x) => x.key === el.dataset.key); if (e && e.gal) openLightbox(photosOf(e.gal), 0); },
    calBook: (el) => calBook(el),
    calJump: (el) => { const t = document.getElementById('ce-' + el.dataset.key); if (t) { t.scrollIntoView({ behavior: 'smooth', block: 'center' }); t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); } },
    calMonth: (el) => { const t = document.getElementById('cm-' + el.dataset.v); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    calIcs: (el) => { const e = planEntries().find((x) => x.key === el.dataset.key); if (e) { saveIcs([e], e.name); toast('ดาวน์โหลดไฟล์ปฏิทินแล้ว — เปิดไฟล์เพื่อเพิ่มลงปฏิทิน', 'ok'); } },
    calIcsAll: () => {
      const list = planEntries().filter((e) => !e.past);
      if (!list.length) { toast('ไม่มีกิจกรรมที่กำลังจะมาถึง'); return; }
      saveIcs(list, PLAN.title || 'ตารางกิจกรรมประจำปี');
      toast(`ดาวน์โหลดปฏิทิน ${list.length} กิจกรรมแล้ว — เปิดไฟล์เพื่อเพิ่มทั้งหมดลงปฏิทินของคุณ`, 'ok');
    },
    calShare: async (el) => {
      const e = planEntries().find((x) => x.key === el.dataset.key); if (!e) return;
      const url = e.act ? actUrl(e.act.id) : calUrl(e.key);
      const text = `มาร่วมกิจกรรม "${e.name}" ด้วยกันนะ\n${fmtDLong(e.date)}${e.start ? ' เวลา ' + timeRange(e) : ''}${e.location ? '\n' + e.location : ''}`;
      if (navigator.share) { navigator.share({ title: e.name, text, url }).catch(() => {}); return; }
      try { await navigator.clipboard.writeText(text + '\n' + url); toast('คัดลอกข้อความชวนเพื่อนแล้ว — วางใน LINE ได้เลย', 'ok'); }
      catch (err) { window.prompt('คัดลอกข้อความนี้', text + '\n' + url); }
    },
    calCreate: (el) => {
      const e = planEntries().find((x) => x.key === el.dataset.key); if (!e) return;
      openActForm('', { name: e.name, type: e.type, location: e.location, description: e.description,
        slotsText: e.date + (e.start ? ` ${e.start}-${e.end || addMin(e.start, 90)}` : ''),
        audience: USER_TYPES.map((t) => t.id), isPublic: true, requireCheckIn: true }, async (saved) => {
        // ผูกรายการในตารางปีกับกิจกรรมที่เพิ่งสร้าง (ถ้าหลังบ้านรองรับ) แล้วอยู่หน้าตารางปีต่อ
        if (e.plan && saved && saved.id) {
          try { await savePlanItem(Object.assign(planPayload(e.plan), { id: e.plan.id || e.key, activityId: saved.id })); } catch (err) { /* จับคู่ตามวันที่แทน */ }
        }
        await loadActs(true).catch(() => {});
        afterPlanChange();
        toast('เปิดจองแล้ว — แก้ไขรายละเอียด/รูป/รายชื่อได้ที่หน้า "ผู้ดูแล"', 'ok');
      });
    },
    planAdd: () => openPlanForm('', { date: '' }),
    planEdit: (el) => openPlanForm(el.dataset.key),
    planAddFrom: (el) => {
      const e = planEntries().find((x) => x.key === el.dataset.key); if (!e || !e.act) return;
      openPlanForm('', { name: e.name, date: e.date, start: e.start, end: e.end, type: e.type, location: e.location, description: e.description, activityId: e.act.id });
    },
    planDelete: (el) => deletePlanItem(el.dataset.key),
    planMeta: () => openPlanMeta(),
    planPoster: () => openPlanPoster(),
    calEditAct: (el) => editLinkedAct(el.dataset.key),
    sbToggle: () => {
      const hide = LS.get(SB_KEY) !== 1;
      LS.set(SB_KEY, hide ? 1 : 0);
      document.body.classList.toggle('sb-hidden', hide);
      if (!hide) drawSidebar();
    },
    galType: (el) => {
      ph.gType = el.dataset.v;
      document.querySelectorAll('#gal-seg button').forEach((b) => b.classList.toggle('on', b.dataset.v === ph.gType));
      drawGalleryList();
    },
    galView: (el) => openLightbox(galleryPhotos(el.dataset.act), Number(el.dataset.i)),
    admFilter: (el) => { adm.filter = el.dataset.v; if (state.redrawAdmin) state.redrawAdmin(); },
    regFilter: (el) => { adm.regFilter = el.dataset.v; drawRegList(); },
    admCheck: (el) => admToggleCheck(el),
    admRemove: (el) => admRemoveReg(el),
    admCsv: () => admCsv(),
    admSignSheet: () => openSignSheet(),
    admAddPeople: () => openAddPeople(),
    admDept: (el) => openDeptReport(el.dataset.id),
    deptView: (el) => { if (dept) { dept.view = el.dataset.v; drawDeptReport(); } },
    deptDownload: () => downloadDeptReport(),
    openNav: (el) => { const t = document.getElementById('open-track'); if (t) t.scrollBy({ left: Number(el.dataset.v) * t.clientWidth * 0.9, behavior: 'smooth' }); },
    sbAdd: () => slotBuilderAdd(),
    admCiQr: (el) => { const a = findAct(el.dataset.id); if (a) openCheckinQr(a); },
    admCiDownload: async () => {
      if (!adm.ci) return;
      await logoReady;
      saveBlob(await canvasToBlob(renderQR(document.createElement('canvas'), adm.ci.url, 1600)), `QR_เช็คอิน_${safeFile(adm.ci.name)}.png`);
      toast('ดาวน์โหลด QR เช็คอินแล้ว', 'ok');
    },
    admCiCopy: async () => {
      if (!adm.ci) return;
      try { await navigator.clipboard.writeText(adm.ci.url); toast('คัดลอกลิงก์แล้ว', 'ok'); } catch (e) { window.prompt('คัดลอกลิงก์นี้', adm.ci.url); }
    },
    admEvQr: (el) => { const a = findAct(el.dataset.id); if (a) openEvalQr(a); },
    admEvDownload: async () => {
      if (!adm.ev) return;
      await logoReady;
      saveBlob(await canvasToBlob(renderQR(document.createElement('canvas'), adm.ev.url, 1600)), `QR_ประเมิน_${safeFile(adm.ev.name)}.png`);
      toast('ดาวน์โหลด QR ประเมินแล้ว', 'ok');
    },
    admEvCopy: async () => {
      if (!adm.ev) return;
      try { await navigator.clipboard.writeText(adm.ev.url); toast('คัดลอกลิงก์แล้ว', 'ok'); } catch (e) { window.prompt('คัดลอกลิงก์นี้', adm.ev.url); }
    },
    admAdmins: () => openAdminsModal(),
    admVis: () => openVisibilityMatrix(),
    admVisOne: (el) => openVisibilityMatrix(el.dataset.id),
    visCol: (el) => visToggleColumn(el.dataset.v),
    visScope: (el) => { adm.visAll = el.dataset.v === 'all'; openVisibilityMatrix(); },
    admRevoke: (el) => admRevoke(el),
    open: (el) => go('act/' + encodeURIComponent(el.dataset.id)),
    qr: (el) => { const a = findAct(el.dataset.id); if (a) openQrModal(a); },
    slot: (el) => onSlot(el),
    cancel: () => onCancel(),
    ics: () => downloadIcs(),
    downloadQr: (el) => { const a = findAct(el.dataset.id) || state.current; if (a) downloadQr(a).catch((e) => toast(e.message, 'err')); },
    poster: (el) => { const a = findAct(el.dataset.id) || state.current; if (a) openPosterModal(a); },
    posterFmt: (el) => {
      poster.fmt = el.dataset.v;
      document.querySelectorAll('#poster-seg button').forEach((b) => b.classList.toggle('on', b.dataset.v === poster.fmt));
      renderPosterPreview();
    },
    posterDownload: async () => {
      if (!poster.blob) await renderPosterPreview();
      if (!poster.blob) return;
      saveBlob(poster.blob, posterFileName());
      toast('ดาวน์โหลดโปสเตอร์แล้ว', 'ok');
    },
    posterShare: async () => {
      if (!poster.blob) await renderPosterPreview();
      const file = new File([poster.blob], posterFileName(), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: poster.a.name, text: `ร่วมกิจกรรม: ${poster.a.name}\nลงทะเบียน: ${actUrl(poster.a.id)}` }).catch(() => {});
      } else {
        saveBlob(poster.blob, posterFileName());
        toast('อุปกรณ์นี้แชร์ไฟล์ไม่ได้ — ดาวน์โหลดให้แทนแล้ว');
      }
    },
    copyLink: async (el) => {
      const a = findAct(el.dataset.id) || state.current; if (!a) return;
      try { await navigator.clipboard.writeText(actUrl(a.id)); toast('คัดลอกลิงก์แล้ว', 'ok'); }
      catch (e) { window.prompt('คัดลอกลิงก์นี้', actUrl(a.id)); }
    },
    share: () => { const a = state.current; if (a && navigator.share) navigator.share({ title: a.name, text: `ลงทะเบียนกิจกรรม: ${a.name}`, url: actUrl(a.id) }).catch(() => {}); },
    gotoLogin: () => { state.returnTo = location.hash; go('login'); },
    authMode: (el) => go(el.dataset.v === 'signup' ? 'login/signup' : 'login'),
    loginMode: (el) => { state.loginMode = el.dataset.v; renderLogin(''); },
    suType: (el) => go('login/signup/' + el.dataset.v),
    pendFilter: (el) => { adm.pendFilter = el.dataset.v; openPendingUsers(adm.pending); },
    audAll: () => { document.querySelectorAll('#act-form input[name="aud"]:not(:disabled)').forEach((x) => { x.checked = true; }); },
    togglePw: (el) => {
      const input = el.parentElement.querySelector('input');
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      el.innerHTML = ic(show ? 'eyeOff' : 'eye', 'ic-sm');
    },
    filterHist: (el) => { state.histFilter = el.dataset.v; if (state.redrawHist) state.redrawHist(); },
    filterType: (el) => { state.typeFilter = el.dataset.v; if (state.redrawActs) state.redrawActs(); },
    install: () => doInstall(),
    toggleTheme: () => { LS.set('gs_theme', resolvedTheme() === 'dark' ? 'light' : 'dark'); applyTheme(); renderChrome(); },
    setTheme: (el) => { LS.set('gs_theme', el.dataset.v); applyTheme(); renderChrome(); renderProfile(); },
    editProfile: () => editProfile().catch((e) => toast(e.message, 'err')),
    changePw: () => changePw(),
    privacy: () => openPrivacy(false),
    admPending: () => openPendingUsers(),
    admUsers: () => openUsersModal(true),
    usrFilter: (el) => { adm.usrFilter = el.dataset.v; openUsersModal(); },
    admEditUser: (el) => openEditUser(el.dataset.emp, el.dataset.from),
    admDeleteUser: (el) => openDeleteUser(el.dataset.emp),
    euBack: () => { if (adm.euBack) adm.euBack(); else closeModal(); },
    admReview: (el) => reviewUser(el.dataset.emp, el.dataset.ok === '1'),
    deleteAccount: () => openDeleteAccount(),
    ackNotice: async () => {
      try {
        const u = await api('ackNotice', { noticeVersion: PRIVACY.VERSION });
        state.user = u; LS.set('gs_user', u); closeModal(); toast('บันทึกการรับทราบแล้ว', 'ok');
      } catch (e) { toast(e.message, 'err'); }
    },
    logout: async () => {
      const ok = await confirmModal('ออกจากระบบ?', 'คุณสามารถเข้าสู่ระบบใหม่ได้ทุกเมื่อ', 'ออกจากระบบ', true);
      if (!ok) return;
      clearSession(); toast('ออกจากระบบแล้ว'); go('home');
    },
    resetDemo: () => { window.MockApi.reset(); clearSession(); LS.del('gs_last_emp'); LS.del('gs_depts'); state.depts = null; toast('ล้างข้อมูลสาธิตแล้ว', 'ok'); go('home'); },
    closeModal: () => closeModal(),
    confirmOk: () => { const r = modalResolve; modalResolve = null; closeModal(); if (r) r(true); },
    backdrop: (el, e) => { if (e.target === el && !modalKeeps()) closeModal(); },
    scrollQr: () => { const q = document.querySelector('.qr-card'); if (q) q.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    reload: () => route()
  };

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-stop]')) return;
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const fn = ACTIONS[el.dataset.action];
    if (!fn) return;
    if (el.dataset.action === 'backdrop') { fn(el, e); return; }
    e.preventDefault(); e.stopPropagation();
    fn(el, e);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modalKeeps()) closeModal();
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && document.querySelector('.lb')) { e.preventDefault(); lbStep(e.key === 'ArrowLeft' ? -1 : 1); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.act-card')) { e.preventDefault(); e.target.click(); }
  });
  // ภาพใหญ่: ปัดซ้าย-ขวาบนมือถือเพื่อเลื่อนภาพ
  let lbTouchX = null;
  document.addEventListener('touchstart', (e) => { lbTouchX = e.target.closest('.lb-stage') ? e.touches[0].clientX : null; }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (lbTouchX == null) return;
    const dx = e.changedTouches[0].clientX - lbTouchX; lbTouchX = null;
    if (Math.abs(dx) > 50) lbStep(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* ============================= BOOT ============================= */
  const ROUTES = { home: renderHome, activities: renderActivities, act: renderDetail, history: renderHistory, profile: renderProfile, login: renderLogin, admin: renderAdmin, privacy: renderPrivacy, checkin: renderCheckin, gallery: renderGallery, calendar: renderCalendar };

  applyTheme();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => renderChrome());

  if (DEMO) {
    document.getElementById('demo-bar').innerHTML = `<div class="demo-bar">โหมดสาธิต — ข้อมูลตัวอย่างเก็บในเบราว์เซอร์นี้เท่านั้น · สมัครใหม่ (พนักงาน/บุคคลภายนอก) ต้องให้ผู้ดูแลอนุมัติก่อนจึงเข้าสู่ระบบได้ · ผู้ดูแลทดลอง: <b>9999999</b> / <b>admin1234</b></div>`;
  }

  // ลิงก์จาก QR: ?act=ID → เปิดหน้ากิจกรรมนั้น
  const qs = new URLSearchParams(location.search);
  if (qs.get('act')) {
    history.replaceState(null, '', location.pathname + '#/act/' + encodeURIComponent(qs.get('act')));
  } else if (qs.get('ci')) {
    // ลิงก์จาก QR เช็คอินหน้างาน: ?ci=TOKEN → หน้าเช็คอิน (ไม่ต้องเข้าสู่ระบบ)
    history.replaceState(null, '', location.pathname + '#/checkin/' + encodeURIComponent(qs.get('ci')));
  }

  window.addEventListener('hashchange', route);
  window.addEventListener('hashchange', () => { refreshMe(); });
  setTimeout(refreshMe, 1500);
  route();

  if (state.token) {
    api('me').then((u) => { state.user = u; LS.set('gs_user', u); renderChrome(); maybeAskNotice(); }).catch(() => {});
  }

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
