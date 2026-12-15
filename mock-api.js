/**
 * โหมดสาธิต — จำลอง API ของ Apps Script ไว้ในเบราว์เซอร์ (localStorage)
 * ใช้เมื่อยังไม่ได้ใส่ API_URL ใน config.js เท่านั้น
 * ตัวอย่าง: สมัครที่ "สมัครใช้งาน" (บัญชีใหม่รอผู้ดูแลอนุมัติ — เข้าสู่ระบบไม่ได้จนกว่าจะอนุมัติ)
 * แล้วเข้า 9999999 / admin1234 เพื่อกดอนุมัติ
 */
(function () {
  const KEY = 'gs_demo_db_v3';
  const USER_TYPES = { staff: 'พนักงาน/เจ้าหน้าที่', public: 'ประชาชนทั่วไป', volunteer: 'จิตอาสาภายนอก รพ.',
    intern: 'นักศึกษาฝึกงาน', contractor: 'บริษัทผู้รับจ้าง' };
  const EXT = ['public', 'volunteer', 'intern', 'contractor'];
  const isExt = (t) => EXT.includes(t);
  const typeLabel = (t) => USER_TYPES[t] || USER_TYPES.staff;
  const affiliation = (u) => typeLabel(u.userType) + (u.org ? ' · ' + u.org : '');
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const normEmail = (e) => String(e || '').trim().toLowerCase();
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
  const today = () => ymd(new Date());
  const nowText = () => { const d = new Date(); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const slotId = (date, start) => date.replace(/-/g, '') + (start ? '-' + start.replace(':', '') : '');
  const mkSlot = (date, start, end, cap) => ({ id: slotId(date, start), date, start: start || '', end: end || '', cap: cap || 0 });
  const label = (s) => s.date + (s.start ? ` ${s.start}-${s.end} น.` : ' (ทั้งวัน)');

  function seed() {
    const depts = ['หอผู้ป่วยอายุรกรรม', 'หอผู้ป่วยศัลยกรรม', 'ห้องฉุกเฉิน', 'งานเภสัชกรรม', 'งานโภชนาการ',
      'งานซ่อมบำรุง', 'งานบริหารทั่วไป', 'งานเทคโนโลยีสารสนเทศ', 'งานการพยาบาลผู้ป่วยนอก', 'งานรังสีวิทยา']
      .map((name, i) => ({ id: 'D' + String(i + 1).padStart(3, '0'), name }));
    const acts = [
      { id: 'A1001', name: 'อบรมการคัดแยกขยะติดเชื้อและขยะอันตราย', type: 'อบรม', location: 'ห้องประชุมใหญ่ อาคาร 1 ชั้น 5',
        description: 'เรียนรู้หลักการคัดแยกขยะติดเชื้อ ขยะอันตราย และขยะรีไซเคิลอย่างถูกวิธีตามมาตรฐานโรงพยาบาล', requireCheckIn: true,
        slots: [mkSlot(addDays(3), '09:00', '12:00', 40), mkSlot(addDays(3), '13:00', '16:00', 40), mkSlot(addDays(5), '09:00', '12:00', 2)] },
      { id: 'A1002', name: 'Big Cleaning Day ทำความสะอาดรอบโรงพยาบาล', type: 'กิจกรรมสิ่งแวดล้อม', location: 'ลานหน้าอาคารผู้ป่วยนอก',
        description: 'ร่วมกันทำความสะอาดพื้นที่สีเขียว เก็บขยะ และปลูกต้นไม้รอบโรงพยาบาล — เปิดรับทั้งพนักงานและบุคคลภายนอก', requireCheckIn: true,
        audience: ['staff', 'public', 'volunteer', 'intern', 'contractor'], isPublic: true,
        slots: [mkSlot(addDays(7), '07:30', '10:00', 0)] },
      { id: 'A1003', name: 'รณรงค์ลดใช้ถุงพลาสติก “Green Bag”', type: 'กิจกรรมรณรงค์', location: 'โรงอาหาร',
        description: 'รับถุงผ้าฟรีและร่วมลงชื่อลดการใช้ถุงพลาสติกในโรงพยาบาล', requireCheckIn: false,
        audience: ['staff', 'public', 'volunteer'], isPublic: true,
        slots: [mkSlot(addDays(1)), mkSlot(addDays(2))] },
      { id: 'A1004', name: 'สัมมนา Green & Clean Hospital ประจำปี', type: 'ประชุม/สัมมนา', location: 'หอประชุม',
        description: 'สรุปผลการดำเนินงานด้านสิ่งแวดล้อมประจำปี', requireCheckIn: true, regStart: addDays(10),
        slots: [mkSlot(addDays(21), '13:00', '16:30', 200)] },
      { id: 'A0901', name: 'อบรมการประหยัดพลังงานในหน่วยงาน', type: 'อบรม', location: 'ห้องประชุม 2',
        description: '', requireCheckIn: true, slots: [mkSlot(addDays(-20), '09:00', '12:00', 50)] },
      { id: 'A0902', name: 'ปลูกต้นไม้วันสิ่งแวดล้อมโลก', type: 'กิจกรรมสิ่งแวดล้อม', location: 'สวนสุขภาพ',
        description: '', requireCheckIn: false, slots: [mkSlot(addDays(-60), '08:00', '11:00', 0)] }
    ];
    const regs = [
      { activityId: 'A0901', employeeId: '1234567', name: 'สมชาย ใจดี', deptId: 'D006', deptName: depts[5].name,
        date: acts[4].slots[0].date, slotId: acts[4].slots[0].id, slotLabel: label(acts[4].slots[0]), registeredAt: '01/01/2026 09:00', checkedInAt: '01/01/2026 08:55' },
      { activityId: 'A0902', employeeId: '1234567', name: 'สมชาย ใจดี', deptId: 'D006', deptName: depts[5].name,
        date: acts[5].slots[0].date, slotId: acts[5].slots[0].id, slotLabel: label(acts[5].slots[0]), registeredAt: '01/01/2026 09:00', checkedInAt: '' }
    ];
    // ผู้ลงทะเบียนตัวอย่าง ให้เห็นจำนวนคนในการ์ด
    for (let i = 0; i < 18; i++) {
      const a = acts[i % 3]; const s = a.slots[i % a.slots.length];
      if (s.cap && regs.filter(r => r.slotId === s.id).length >= s.cap) continue;
      regs.push({ activityId: a.id, employeeId: String(2000000 + i), name: 'ผู้ร่วมกิจกรรม ' + (i + 1), deptId: depts[i % 10].id,
        deptName: depts[i % 10].name, date: s.date, slotId: s.id, slotLabel: label(s), registeredAt: nowText(), checkedInAt: '' });
    }
    // บัญชีตัวอย่างที่รออนุมัติ (ให้เห็นหน้าตรวจสอบบัญชีใหม่ทันที)
    const users = [
      { employeeId: 'XDEMO001', userType: 'intern', name: 'ณัฐชา ฝึกงานดี', email: 'intern@example.com', password: 'demo12345', status: 'pending',
        phone: '0812345678', org: 'มหาวิทยาลัยตัวอย่าง', faculty: 'คณะสาธารณสุขศาสตร์', hostDeptId: 'D005', hostDeptName: depts[4].name,
        periodStart: addDays(-10), periodEnd: addDays(80), deptId: 'EXT-intern', deptName: 'นักศึกษาฝึกงาน · มหาวิทยาลัยตัวอย่าง', createdAt: nowText() },
      { employeeId: 'XDEMO002', userType: 'contractor', name: 'วิชัย รับเหมาดี', email: 'contractor@example.com', password: 'demo12345', status: 'pending',
        phone: '0898765432', org: 'บริษัท คลีนเซอร์วิส จำกัด', hostDeptId: 'D006', hostDeptName: depts[5].name, periodStart: '', periodEnd: '',
        deptId: 'EXT-contractor', deptName: 'บริษัทผู้รับจ้าง · บริษัท คลีนเซอร์วิส จำกัด', createdAt: nowText() }
    ];
    return { depts, acts, regs, users };
  }

  const pendingList = (db) => db.users.filter(u => u.password && u.status === 'pending').map(u => {
    const prev = isExt(u.userType) ? [] : db.regs.filter(x => x.employeeId === u.employeeId);
    return Object.assign(pub(u), { createdAt: u.createdAt || '',
      pendingRegistrations: db.regs.filter(x => x.employeeId === u.employeeId && sinceOk(x, u) && x.regTs).map(x => { const a = db.acts.find(y => y.id === x.activityId); return (a ? a.name : x.activityId) + ' (' + x.date + ')'; }),
      previousRegistrations: prev.length, previousName: prev.length ? prev[prev.length - 1].name : '', previousDept: prev.length ? prev[prev.length - 1].deptName : '' });
  });

  // บัญชีผู้ดูแลสำหรับทดลองในโหมดสาธิตเท่านั้น
  const DEMO_ADMIN = { employeeId: '9999999', password: 'admin1234', name: 'ผู้ดูแลระบบ ทดลอง', deptId: 'D007', deptName: 'งานบริหารทั่วไป', email: '' };

  /* ---------- คลังภาพ (โหมดสาธิต) ----------
   * ภาพตัวอย่างเป็น SVG วาดขึ้นเอง · ภาพที่อัปโหลดเก็บภาพย่อใน localStorage และภาพเต็มในหน่วยความจำ (หายเมื่อรีเฟรช) */
  const PHOTO_TAGS = ['ขยะ/รีไซเคิล', 'ขยะติดเชื้อ/อันตราย', 'พลังงาน', 'น้ำ', 'อาหาร/ขยะอาหาร', 'พื้นที่สีเขียว/ต้นไม้',
    'อากาศ/มลพิษ', 'สารเคมี', 'การเดินทาง', 'อบรม/ให้ความรู้', 'รณรงค์', 'ชุมชน/ภาคี'];
  const FULL = {};
  function demoSvg(c1, c2, title, kind) {
    const shapes = {
      tree: '<circle cx="600" cy="300" r="150" fill="#ffffff" opacity=".22"/><rect x="585" y="380" width="30" height="170" fill="#fff" opacity=".35"/><circle cx="520" cy="330" r="90" fill="#fff" opacity=".18"/><circle cx="690" cy="320" r="100" fill="#fff" opacity=".18"/>',
      bulb: '<circle cx="600" cy="290" r="130" fill="#fff" opacity=".25"/><rect x="550" y="420" width="100" height="70" rx="14" fill="#fff" opacity=".35"/><path d="M560 300 L600 230 L640 300 L600 370Z" fill="#fff" opacity=".4"/>',
      bin: '<rect x="470" y="220" width="110" height="200" rx="16" fill="#fff" opacity=".32"/><rect x="600" y="220" width="110" height="200" rx="16" fill="#fff" opacity=".22"/><rect x="460" y="200" width="260" height="22" rx="8" fill="#fff" opacity=".4"/>',
      people: '<circle cx="480" cy="270" r="50" fill="#fff" opacity=".35"/><circle cx="600" cy="250" r="56" fill="#fff" opacity=".4"/><circle cx="720" cy="270" r="50" fill="#fff" opacity=".35"/><rect x="420" y="330" width="360" height="180" rx="90" fill="#fff" opacity=".22"/>'
    };
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="1200" height="800" fill="url(#g)"/>${shapes[kind] || shapes.tree}<text x="600" y="660" text-anchor="middle" font-family="sans-serif" font-size="46" font-weight="700" fill="#fff">${title}</text><text x="600" y="720" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#fff" opacity=".8">ภาพตัวอย่าง (โหมดสาธิต)</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function seedPhotos() {
    const mk = (id, activityId, c1, c2, title, kind, caption, tags, criteria, isPublic) =>
      ({ id, activityId, thumb: demoSvg(c1, c2, title, kind), caption, tags, criteria, isPublic, width: 1200, height: 800,
         takenDate: '', uploadedAt: nowText(), uploadedBy: '9999999 ผู้ดูแลระบบ ทดลอง', fileName: id + '.jpg' });
    return [
      mk('PDEMO01', 'A0902', '#0b6b55', '#34c79a', 'ปลูกต้นไม้วันสิ่งแวดล้อมโลก', 'tree', 'พนักงานและจิตอาสาร่วมปลูกต้นไม้ 120 ต้น ณ สวนสุขภาพ', ['พื้นที่สีเขียว/ต้นไม้', 'ชุมชน/ภาคี'], 'หมวด 5 พื้นที่สีเขียว', true),
      mk('PDEMO02', 'A0902', '#065f46', '#10a37f', 'ร่วมกันดูแลต้นกล้า', 'people', 'ทีมงานซ่อมบำรุงวางระบบรดน้ำหยด', ['พื้นที่สีเขียว/ต้นไม้', 'น้ำ'], 'หมวด 5 พื้นที่สีเขียว', true),
      mk('PDEMO03', 'A0902', '#0d9488', '#0284c7', 'สวนสุขภาพหลังปลูก', 'tree', 'พื้นที่สีเขียวเพิ่มขึ้นประมาณ 300 ตร.ม.', ['พื้นที่สีเขียว/ต้นไม้'], 'หมวด 5 พื้นที่สีเขียว', true),
      mk('PDEMO04', 'A0902', '#14532d', '#65a30d', 'ภาพหมู่ผู้เข้าร่วม', 'people', 'ภาพหมู่ (ภายใน — ยังไม่เผยแพร่)', ['ชุมชน/ภาคี'], '', false),
      mk('PDEMO05', 'A0901', '#92400e', '#f59e0b', 'อบรมประหยัดพลังงาน', 'bulb', 'อบรมการตั้งค่าเครื่องปรับอากาศ 25°C และปิดไฟเมื่อไม่ใช้งาน', ['พลังงาน', 'อบรม/ให้ความรู้'], 'หมวด 2 การจัดการพลังงาน', true),
      mk('PDEMO06', 'A0901', '#7c2d12', '#ea580c', 'ฝึกปฏิบัติตรวจวัดไฟฟ้า', 'bulb', 'ผู้เข้าร่วมฝึกอ่านมิเตอร์ไฟฟ้าของหน่วยงาน', ['พลังงาน'], 'หมวด 2 การจัดการพลังงาน', true)
    ];
  }
  const photoOut = (p, admin) => {
    const o = { id: p.id, activityId: p.activityId, caption: p.caption, tags: p.tags || [], isPublic: !!p.isPublic,
      width: p.width, height: p.height, takenDate: p.takenDate || '' };
    if (admin) Object.assign(o, { criteria: p.criteria || '', uploadedAt: p.uploadedAt, uploadedBy: p.uploadedBy, fileName: p.fileName, driveUrl: '' });
    return o;
  };
  const isAdminTok = (db, token) => { const u = userByToken(db, token); return !!(u && db.admins.includes(u.employeeId)); };
  const cleanTags = (t) => (Array.isArray(t) ? t : []).map(s => String(s).trim()).filter((v, i, a) => v && a.indexOf(v) === i).slice(0, 10);

  /** v2.8: กิจกรรมตัวอย่างที่วันตรงกับตารางประจำปี (plan.js) — ให้เห็นการจับคู่ "จองเข้าร่วม" และสไลด์ภาพในตารางปี */
  function seedPlanDemo(db) {
    const all = ['staff', 'public', 'volunteer', 'intern', 'contractor'];
    const past = { id: 'A2611', name: 'กิจกรรมเก็บขยะและทำความสะอาด', type: 'กิจกรรมสิ่งแวดล้อม', isPublic: true, audience: all,
      location: 'บริเวณชายทะเลของ รพ. และริมทะเลข้างพระบรมราชานุสาวรีย์', description: 'จิตอาสาเก็บขยะชายหาดและคัดแยกขยะรีไซเคิล', requireCheckIn: true,
      slots: [mkSlot('2026-11-26', '15:30', '17:00', 0)] };
    const next = { id: 'A2612', name: 'กิจกรรมเก็บขยะและทำความสะอาด', type: 'กิจกรรมสิ่งแวดล้อม', isPublic: true, audience: all,
      location: 'บริเวณสวนสมเด็จและรอบเขา', description: 'ร่วมเก็บขยะ ตัดแต่งพื้นที่สีเขียว และคัดแยกขยะรีไซเคิล — เตรียมหมวกและขวดน้ำส่วนตัวมาด้วยนะ', requireCheckIn: true,
      slots: [mkSlot('2026-12-22', '15:30', '17:00', 60)] };
    db.acts.push(past, next);
    for (let i = 0; i < 26; i++) {
      db.regs.push({ activityId: past.id, employeeId: String(3000000 + i), name: 'จิตอาสา ' + (i + 1), deptId: db.depts[i % 10].id, deptName: db.depts[i % 10].name,
        date: past.slots[0].date, slotId: past.slots[0].id, slotLabel: label(past.slots[0]), registeredAt: '20/11/2026 09:00', checkedInAt: '26/11/2026 15:25' });
      if (i < 14) db.regs.push({ activityId: next.id, employeeId: String(3100000 + i), name: 'ผู้ร่วมกิจกรรม ' + (i + 1), deptId: db.depts[i % 10].id, deptName: db.depts[i % 10].name,
        date: next.slots[0].date, slotId: next.slots[0].id, slotLabel: label(next.slots[0]), registeredAt: nowText(), checkedInAt: '' });
    }
    const mk = (id, c1, c2, title, kind, caption, tags) => ({ id, activityId: past.id, thumb: demoSvg(c1, c2, title, kind), caption, tags, criteria: 'หมวด 3 การจัดการขยะ',
      isPublic: true, width: 1200, height: 800, takenDate: '2026-11-26', uploadedAt: nowText(), uploadedBy: '9999999 ผู้ดูแลระบบ ทดลอง', fileName: id + '.jpg' });
    db.photos.push(
      mk('PDEMO11', '#0369a1', '#22d3ee', 'เก็บขยะชายทะเล', 'people', 'จิตอาสากว่า 26 คนร่วมเก็บขยะริมชายหาดหน้าโรงพยาบาล', ['ขยะ/รีไซเคิล', 'ชุมชน/ภาคี']),
      mk('PDEMO12', '#0e7490', '#10a37f', 'คัดแยกขยะรีไซเคิล', 'bin', 'คัดแยกขวดพลาสติกและกระป๋องได้ 48 กิโลกรัม', ['ขยะ/รีไซเคิล']),
      mk('PDEMO13', '#075985', '#38bdf8', 'ชายหาดสะอาดขึ้น', 'tree', 'ชายหาดหลังทำกิจกรรม สะอาดน่าเดินเล่น', ['พื้นที่สีเขียว/ต้นไม้']),
      mk('PDEMO14', '#155e75', '#34c79a', 'ภาพหมู่จิตอาสา', 'people', 'ขอบคุณทุกพลังที่มาร่วมกัน แล้วพบกันเดือนหน้า!', ['ชุมชน/ภาคี'])
    );
  }

  function upgrade(db) {
    if (!db.photos) db.photos = seedPhotos();
    if (!db.acts.find(a => a.id === 'A2611')) seedPlanDemo(db);
    if (!db.admins) db.admins = [DEMO_ADMIN.employeeId];
    if (!db.users.find(u => u.employeeId === DEMO_ADMIN.employeeId)) db.users.push(Object.assign({}, DEMO_ADMIN));
    // v2.11: ตัวอย่างบัญชีที่สมัครผิดประเภท (บริษัทผู้รับจ้างสมัครเป็นพนักงานด้วยรหัส 7 หลัก) — ให้ทดลอง "ย้ายประเภท" ได้ทันที
    if (!db.wrongSeeded) {
      db.wrongSeeded = true;
      const s = db.acts[1].slots[0];
      db.users.push({ employeeId: '5551234', userType: 'staff', name: 'สมศักดิ์ รักษาความสะอาด', email: 'somsak@example.com', password: 'demo12345',
        status: 'approved', deptId: db.depts[5].id, deptName: db.depts[5].name, createdAt: '01/12/2026 08:30', createdTs: Date.now() - 864e6 });
      db.regs.push({ activityId: db.acts[1].id, employeeId: '5551234', name: 'สมศักดิ์ รักษาความสะอาด', deptId: db.depts[5].id, deptName: db.depts[5].name,
        date: s.date, slotId: s.id, slotLabel: label(s), registeredAt: '01/12/2026 08:35', regTs: Date.now() - 864e6, checkedInAt: '', participantType: 'staff' });
    }
    db.regs.forEach((r, i) => { if (!r.regId) r.regId = 'R' + String(100000 + i); });
    return db;
  }

  function load() {
    try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.acts) return upgrade(v); } catch (e) { /* ignore */ }
    const db = upgrade(seed()); save(db); return db;
  }
  function save(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* ignore */ } }

  const fail = (message, code) => { const e = new Error(message); e.code = code || 'ERROR'; throw e; };

  /* ตารางปี (v2.9) */
  const planId = () => 'P' + Math.random().toString(16).slice(2, 12).toUpperCase();
  const pTime = (v) => { const m = /^(\d{1,2})[:.](\d{2})$/.exec(String(v || '').trim()); return m ? ('0' + m[1]).slice(-2) + ':' + m[2] : ''; };
  function cleanPlan(it) {
    const s = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n);
    const p = { date: s(it.date, 10), start: pTime(it.start), end: pTime(it.end), name: s(it.name, 150), type: s(it.type, 40) || 'กิจกรรมสิ่งแวดล้อม',
      icon: s(it.icon, 20), location: s(it.location, 200), description: String(it.description || '').trim().slice(0, 500), activityId: s(it.activityId, 40) };
    if (!p.name) fail('กรุณาระบุชื่อกิจกรรม');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date)) fail('กรุณาระบุวันที่ให้ถูกต้อง');
    if (p.start && p.end && p.start >= p.end) fail('เวลาเริ่มต้องน้อยกว่าเวลาสิ้นสุด');
    if (!p.start) p.end = '';
    return p;
  }
  function cleanMeta(m) {
    const fy = Number(m.fiscalYear) || 0;
    if (fy && (fy < 2560 || fy > 2700)) fail('ปีงบประมาณ (พ.ศ.) ไม่ถูกต้อง');
    const s = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
    return { fiscalYear: fy, title: s(m.title, 150), organizer: s(m.organizer, 200), note: s(m.note, 300) };
  }
  const planOut = (db) => {
    const items = (db.plan || []).slice().sort((a, b) => (a.date + a.start < b.date + b.start ? -1 : 1));
    return { empty: !items.length && !db.planMeta, meta: db.planMeta || {}, items };
  };
  let curDb = null; // ให้ pub() รู้รายชื่อผู้ดูแล
  const cleanPrefix = (v) => String(v == null ? '' : v).replace(/[<>"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);
  const fullName = (u) => { const p = cleanPrefix(u.prefix); return p ? p + (/[A-Za-z]$/.test(p) ? ' ' : '') + u.name : u.name; };
  const pub = (u) => {
    const type = u.userType || 'staff'; const ext = isExt(type);
    return { employeeId: u.employeeId, name: u.name, prefix: cleanPrefix(u.prefix), fullName: fullName(u), deptId: u.deptId, deptName: ext ? affiliation(u) : u.deptName, email: u.email || '',
      isAdmin: !ext && !!(curDb && curDb.admins.includes(u.employeeId)), noticeVersion: u.noticeVersion || '', status: u.status || 'approved',
      userType: type, userTypeLabel: typeLabel(type), isExternal: ext, loginId: ext ? (u.email || '') : u.employeeId,
      phone: u.phone || '', org: u.org || '', faculty: u.faculty || '', hostDeptId: u.hostDeptId || '', hostDeptName: u.hostDeptName || '',
      hostDetail: u.hostDetail || '', periodStart: u.periodStart || '', periodEnd: u.periodEnd || '' };
  };
  /** ปรับรายการที่ยังไม่ถึงวัน/ยังไม่เช็คอิน ให้ชื่อและหน่วยงานตรงกับบัญชี (เหมือน syncUpcomingRegistrations_) */
  const syncUpcoming = (db, u) => {
    const t = today(); const p = pub(u);
    db.regs.forEach(x => {
      if (x.employeeId === u.employeeId && !x.checkedInAt && x.date >= t && (u.status !== 'pending' || sinceOk(x, u))) {
        Object.assign(x, { name: fullName(u), deptId: u.deptId, deptName: p.deptName });
      }
    });
  };
  const adminUserView = (db, u, me) => Object.assign(pub(u), { isMe: !!me && u.employeeId === me.employeeId, hasPassword: !!u.password,
    createdAt: u.createdAt || '', createdSort: u.createdTs || 0, lastLoginAt: u.lastLoginAt || '',
    regCount: db.regs.filter(x => x.employeeId === u.employeeId).length });
  // พนักงานเห็นทุกกิจกรรมเสมอ — ผู้ดูแลเลือกเฉพาะกลุ่มบุคคลภายนอก
  const audienceOf = (a) => ['staff'].concat((a.audience || []).filter(t => t !== 'staff' && USER_TYPES[t]));
  const pubOf = (a) => a.isPublic !== false;   // ค่าเริ่มต้น = แสดงต่อสาธารณะ
  const canView = (a, u) => (u ? audienceOf(a).includes(u.userType || 'staff') : pubOf(a));
  function extProfile(db, type, r) {
    const s = (v) => String(v == null ? '' : v).trim();
    const phone = s(r.phone).replace(/[\s-]/g, '');
    if (phone && !/^0\d{8,9}$/.test(phone)) fail('เบอร์โทรศัพท์ต้องเป็นตัวเลข 9–10 หลัก ขึ้นต้นด้วย 0 (หรือเว้นว่างได้)');
    const p = { phone, org: type === 'public' ? '' : s(r.org), faculty: '', hostDeptId: '', hostDeptName: '', hostDetail: '', periodStart: '', periodEnd: '' };
    if (type === 'intern' || type === 'contractor') {
      if (!p.org) fail(type === 'intern' ? 'กรุณากรอกชื่อสถาบันการศึกษา' : 'กรุณากรอกชื่อบริษัท/ห้างร้าน');
      const d = db.depts.find(x => x.id === r.hostDeptId) || fail(type === 'intern' ? 'กรุณาเลือกหน่วยงานที่ฝึกงานในโรงพยาบาล' : 'กรุณาเลือกหน่วยงานที่ปฏิบัติงาน/ผู้ว่าจ้างในโรงพยาบาล');
      p.hostDeptId = d.id; p.hostDeptName = d.name; p.hostDetail = s(r.hostDetail).slice(0, 150);
    }
    const ds = s(r.periodStart), de = s(r.periodEnd);
    if (type === 'intern') { p.faculty = s(r.faculty); if (!ds || !de) fail('กรุณาระบุช่วงวันที่ฝึกงาน (วันเริ่ม–วันสิ้นสุด)'); }
    if (type === 'intern' || type === 'contractor') {
      if (ds && de && ds > de) fail('วันเริ่มต้องไม่เกินวันสิ้นสุด');
      p.periodStart = ds; p.periodEnd = de;
    }
    return p;
  }
  const needAdmin = (db, token) => {
    const u = need(db, token);
    if (!db.admins.includes(u.employeeId)) fail('บัญชีนี้ไม่มีสิทธิ์ผู้ดูแลระบบ', 'FORBIDDEN');
    return u;
  };
  function parseSlots(text) {
    const re = /^(\d{4}-\d{2}-\d{2})(?:\s+(\d{1,2})[:.](\d{2})\s*-\s*(\d{1,2})[:.](\d{2}))?(?:\s+(\d+))?\s*$/;
    const seen = {};
    return String(text || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean).map((line, i) => {
      const m = line.match(re);
      if (!m) fail(`รูปแบบรอบเวลาบรรทัดที่ ${i + 1} ไม่ถูกต้อง: "${line}" (ตัวอย่าง: 2026-11-20 09:00-12:00 30)`);
      const start = m[2] ? m[2].padStart(2, '0') + ':' + m[3] : '';
      const end = m[4] ? m[4].padStart(2, '0') + ':' + m[5] : '';
      if (start && end && start >= end) fail(`เวลาเริ่มต้องน้อยกว่าเวลาสิ้นสุด (บรรทัดที่ ${i + 1})`);
      const s = mkSlot(m[1], start, end, m[6] ? Number(m[6]) : 0);
      if (seen[s.id]) fail(`รอบเวลาซ้ำกัน (บรรทัดที่ ${i + 1})`);
      seen[s.id] = 1;
      return s;
    }).sort((a, b) => (a.date + a.start < b.date + b.start ? -1 : 1));
  }
  const slotsText = (slots) => slots.map(s => s.date + (s.start ? ` ${s.start}-${s.end}` : '') + (s.cap ? ` ${s.cap}` : '')).join('\n');
  function adminAct(db, a) {
    const b = build(db, a, '');
    const regs = db.regs.filter(r => r.activityId === a.id);
    return Object.assign(b, { checkedInCount: regs.filter(r => r.checkedInAt).length, slotsText: a.slotsRaw === false ? '' : slotsText(a.slots),
      activityDate: a.activityDate || b.date, hasCheckinQr: !!a.checkinToken, photoCount: (db.photos || []).filter(p => p.activityId === a.id).length });
  }
  function registrants(db, id) {
    const a = db.acts.find(x => x.id === id) || fail('ไม่พบกิจกรรมนี้ในระบบ', 'NOT_FOUND');
    const t = today();
    const list = db.regs.filter(r => r.activityId === id).map(r => {
      // เชื่อมกับบัญชีปัจจุบัน (เหมือน Api.gs): ชื่อล่าสุดเสมอ, หน่วยงานล่าสุดเฉพาะรายการที่ยังไม่ถึงวัน
      const acc = db.users.find(u => u.employeeId === r.employeeId);
      const linked = acc && (acc.status !== 'pending' || sinceOk(r, acc));
      const upcoming = !r.checkedInAt && r.date >= t;
      const p = linked ? pub(acc) : null;
      return Object.assign({}, r, linked ? { name: fullName(acc), prefix: cleanPrefix(acc.prefix), baseName: acc.name } : {},
        linked && upcoming ? { deptId: acc.deptId, deptName: p.deptName } : {});
    }).map(r => ({
      regId: r.regId, employeeId: r.employeeId, name: r.name, prefix: r.prefix || '', baseName: r.baseName || '', deptId: r.deptId || '', deptName: r.deptName,
      participantType: r.participantType || 'staff', participantTypeLabel: typeLabel(r.participantType || 'staff'),
      slotId: r.slotId, slotLabel: r.slotLabel, date: r.date, registeredAt: r.registeredAt,
      source: r.source || 'ลงทะเบียนผ่านแอป', checkedIn: !!r.checkedInAt, checkedInAt: r.checkedInAt,
      pendingAccount: !!(db.users.find(u => u.employeeId === r.employeeId && u.status === 'pending' && sinceOk(r, u)))
    })).sort((x, y) => (x.date + x.slotId + x.deptName + x.name < y.date + y.slotId + y.deptName + y.name ? -1 : 1));
    return { activity: adminAct(db, a), registrants: list };
  }
  const adminList = (db, me) => db.admins.map(id => {
    const u = db.users.find(x => x.employeeId === id);
    const prev = db.regs.filter(x => x.employeeId === id).pop();
    return { employeeId: id, isMe: id === me.employeeId, name: u ? u.name : (prev ? prev.name : ''),
      deptName: u ? u.deptName : (prev ? prev.deptName : ''), hasAccount: !!(u && u.password) };
  });
  const userByToken = (db, token) => {
    if (!token || !String(token).startsWith('demo.')) return null;
    const [, id, pw] = String(token).split('.');
    const u = db.users.find(x => x.employeeId === id);
    return u && u.password && btoa(unescape(encodeURIComponent(u.password))).slice(0, 6) === pw ? u : null;
  };
  const mkToken = (u) => `demo.${u.employeeId}.${btoa(unescape(encodeURIComponent(u.password))).slice(0, 6)}`;
  const need = (db, token) => userByToken(db, token) || fail('กรุณาเข้าสู่ระบบใหม่อีกครั้ง', 'AUTH');
  const checkId = (id) => (/^\d{7}$/.test(String(id || '').trim()) ? String(id).trim() : fail('รหัสพนักงานต้องเป็นตัวเลข 7 หลัก'));

  function regStatus(a) {
    const t = today();
    if (a.regStart && t < a.regStart) return 'not_yet';
    if (a.regEnd && t > a.regEnd) return 'closed';
    return 'open';
  }

  // บัญชีรออนุมัติเห็น/แก้ไขเฉพาะรายการที่ลงหลังวันสมัคร
  const sinceOk = (reg, u) => !u || u.status !== 'pending' || (reg.regTs || 0) >= (u.createdTs || 0);
  function build(db, a, empId, userType, viewer) {
    const t = today();
    const audience = audienceOf(a);
    const forMe = !userType || audience.includes(userType);
    const regs = db.regs.filter(r => r.activityId === a.id);
    const mine = empId ? regs.find(r => r.employeeId === empId && sinceOk(r, viewer)) : null;
    const lastDate = a.slots.reduce((m, s) => (s.date > m ? s.date : m), '');
    const st = regStatus(a);
    return {
      id: a.id, name: a.name, date: a.slots[0].date, lastDate, type: a.type, description: a.description, location: a.location,
      regStart: a.regStart || '', regEnd: a.regEnd || '', regStatus: st, isPast: lastDate < t,
      canRegister: st === 'open' && lastDate >= t && forMe, requireCheckIn: a.requireCheckIn, registeredCount: regs.length,
      audience, audienceLabels: audience.map(typeLabel), forMe, isPublic: pubOf(a),
      slots: a.slots.map(s => {
        const count = regs.filter(r => r.slotId === s.id).length;
        return { ...s, count, full: !!s.cap && count >= s.cap, past: s.date < t };
      }),
      myReg: mine ? { slotId: mine.slotId, slotLabel: mine.slotLabel, registeredAt: mine.registeredAt, checkedIn: !!mine.checkedInAt, checkedInAt: mine.checkedInAt, pendingApproval: !!(viewer && viewer.status === 'pending') } : null
    };
  }

  const handlers = {
    ping: () => ({ name: 'Demo API', time: new Date().toISOString() }),
    departments: (db) => db.depts.slice().sort((a, b) => a.name.localeCompare(b.name, 'th')),
    userTypes: () => Object.keys(USER_TYPES).map(id => ({ id, label: USER_TYPES[id] })),
    // โหมดสาธิต: เหมือนระบบจริง — บัญชีใหม่ทุกประเภทเป็น pending และไม่ได้ token จนกว่าผู้ดูแลอนุมัติ
    signup: (db, r) => {
      const type = USER_TYPES[r.userType] ? r.userType : 'staff';
      const ext = isExt(type);
      const name = String(r.name || '').trim();
      const email = normEmail(r.email);
      if (!name) fail('กรุณากรอกชื่อ-นามสกุล');
      if (ext && !email) fail('กรุณากรอกอีเมล (ใช้เป็นชื่อเข้าสู่ระบบ)');
      if (email && !EMAIL_RE.test(email)) fail('รูปแบบอีเมลไม่ถูกต้อง');
      if (String(r.password || '').length < 8) fail('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');
      if (r.ack !== true) fail('กรุณารับทราบประกาศความเป็นส่วนตัวก่อนใช้งาน', 'NO_ACK');
      let u; let fields;
      const others = (id) => db.users.filter(x => normEmail(x.email) === email && email && x.employeeId !== id);
      if (ext) {
        const prof = extProfile(db, type, r);
        u = db.users.find(x => isExt(x.userType) && normEmail(x.email) === email);
        if (u && u.password) fail(u.status === 'pending' ? 'อีเมลนี้สมัครไว้แล้ว อยู่ระหว่างรอผู้ดูแลระบบอนุมัติ' : 'อีเมลนี้มีบัญชีแล้ว กรุณาเข้าสู่ระบบ (ลืมรหัสผ่าน ติดต่อผู้ดูแลระบบ)', 'HAS_ACCOUNT');
        if (others(u ? u.employeeId : '').length) fail('อีเมลนี้ถูกใช้กับบัญชีอื่นแล้ว', 'EMAIL_TAKEN');
        if (!u) { u = { employeeId: 'X' + Math.random().toString(36).slice(2, 9).toUpperCase().padEnd(7, '0') }; db.users.push(u); }
        fields = Object.assign({ deptId: 'EXT-' + type, deptName: affiliation({ userType: type, org: prof.org }) }, prof);
      } else {
        const id = checkId(r.employeeId);
        const dept = db.depts.find(d => d.id === r.deptId) || fail('กรุณาเลือกหน่วยงาน');
        u = db.users.find(x => x.employeeId === id);
        if (u && u.password) fail(u.status === 'pending' ? 'รหัสพนักงานนี้สมัครไว้แล้ว อยู่ระหว่างรอผู้ดูแลระบบอนุมัติ' : 'รหัสพนักงานนี้มีบัญชีแล้ว กรุณาเข้าสู่ระบบ (ลืมรหัสผ่าน ติดต่อผู้ดูแลระบบ)', 'HAS_ACCOUNT');
        if (others(id).length) fail('อีเมลนี้ถูกใช้กับบัญชีอื่นแล้ว', 'EMAIL_TAKEN');
        if (!u) { u = { employeeId: id }; db.users.push(u); }
        fields = { deptId: dept.id, deptName: dept.name };
      }
      const isNew = !u.createdAt;
      Object.assign(u, fields, { userType: type, name, email, password: r.password, noticeVersion: String(r.noticeVersion || ''),
        createdAt: u.createdAt || nowText(), status: isNew ? (!ext && db.admins.includes(u.employeeId) ? 'approved' : 'pending') : (u.status || 'approved') });
      if (isNew) u.createdTs = Date.now();
      return { token: mkToken(u), user: pub(u), pending: u.status === 'pending' };
    },
    login: (db, r) => {
      const raw = String(r.login || r.employeeId || '').trim();
      const byEmail = raw.includes('@');
      let u;
      if (byEmail) {
        if (!EMAIL_RE.test(raw)) fail('รูปแบบอีเมลไม่ถูกต้อง', 'BAD_ID');
        u = db.users.find(x => x.password && normEmail(x.email) === normEmail(raw));
      } else u = db.users.find(x => x.employeeId === checkId(raw));
      if (!u || !u.password || u.password !== r.password) fail((byEmail ? 'อีเมล' : 'รหัสพนักงาน') + 'หรือรหัสผ่านไม่ถูกต้อง (ถ้ายังไม่มีบัญชี ให้เลือก "สมัครใช้งาน")', 'BAD_LOGIN');
      return { token: mkToken(u), user: pub(u) };
    },
    adminPendingUsers: (db, r) => { needAdmin(db, r.token); return pendingList(db); },
    adminUsers: (db, r) => { const me = needAdmin(db, r.token); return db.users.map(u => adminUserView(db, u, me)).sort((a, b) => b.createdSort - a.createdSort); },
    adminUpdateUser: (db, r) => {
      const me = needAdmin(db, r.token);
      const q = r.user || {};
      const u = db.users.find(x => x.employeeId === String(q.employeeId || '').trim().toUpperCase()) || fail('ไม่พบบัญชีนี้ (อาจถูกลบไปแล้ว)');
      const type = USER_TYPES[q.userType] ? q.userType : fail('กรุณาเลือกประเภทผู้ใช้');
      const ext = isExt(type), wasExt = isExt(u.userType || 'staff');
      const name = String(q.name || '').trim() || fail('กรุณากรอกชื่อ-นามสกุล');
      const email = normEmail(q.email);
      if (ext && !email) fail('บุคคลภายนอกต้องมีอีเมล (ใช้เป็นชื่อเข้าสู่ระบบ)');
      if (email && !EMAIL_RE.test(email)) fail('รูปแบบอีเมลไม่ถูกต้อง');
      let fields;
      if (ext) {
        const p = extProfile(db, type, q);
        fields = Object.assign({ deptId: 'EXT-' + type, deptName: affiliation({ userType: type, org: p.org }) }, p);
      } else {
        const d = db.depts.find(x => x.id === q.deptId) || fail('กรุณาเลือกหน่วยงาน');
        fields = { deptId: d.id, deptName: d.name, phone: '', org: '', faculty: '', hostDeptId: '', hostDeptName: '', hostDetail: '', periodStart: '', periodEnd: '' };
      }
      const oldId = u.employeeId, oldType = u.userType || 'staff';
      const newId = ext ? (wasExt ? oldId : 'X' + Math.random().toString(36).slice(2, 9).toUpperCase().padEnd(7, '0'))
        : checkId(q.newEmployeeId || (wasExt ? '' : oldId));
      const idChanged = newId !== oldId, typeChanged = type !== oldType;
      const wasAdmin = db.admins.includes(oldId);
      if (oldId === me.employeeId && (idChanged || typeChanged)) fail('ไม่สามารถเปลี่ยนประเภทหรือรหัสของบัญชีตนเองได้ (ให้ผู้ดูแลคนอื่นดำเนินการ)');
      if (wasAdmin && ext) fail('บัญชีนี้เป็นผู้ดูแลระบบ ต้องถอนสิทธิ์ผู้ดูแลก่อน จึงย้ายเป็นบุคคลภายนอกได้');
      if (idChanged && db.users.some(x => x.employeeId === newId)) fail('รหัส ' + newId + ' มีบัญชีอยู่แล้ว — ตรวจสอบว่าเป็นบัญชีซ้ำของคนเดียวกันหรือไม่', 'HAS_ACCOUNT');
      if (email && db.users.some(x => x !== u && normEmail(x.email) === email)) fail('อีเมลนี้ถูกใช้กับบัญชีอื่นแล้ว', 'EMAIL_TAKEN');
      let moved = 0;
      if (idChanged || typeChanged || q.applyToHistory === true) {
        db.regs.forEach(x => {
          if (x.employeeId !== oldId || !sinceOk(x, u)) return;
          Object.assign(x, { employeeId: newId, name: fullName({ prefix: q.prefix, name }), deptId: fields.deptId, deptName: fields.deptName, participantType: type });
          moved += 1;
        });
      }
      Object.assign(u, fields, { employeeId: newId, userType: type, name, email, prefix: cleanPrefix(q.prefix) });
      if (!moved) syncUpcoming(db, u);
      if (wasAdmin && idChanged) db.admins = db.admins.map(id => (id === oldId ? newId : id));
      return { user: adminUserView(db, u, me), moved, loginChanged: idChanged || ext !== wasExt };
    },
    adminDeleteUser: (db, r) => {
      const me = needAdmin(db, r.token);
      const id = String(r.employeeId || '').trim().toUpperCase();
      if (!String(r.reason || '').trim()) fail('กรุณาระบุเหตุผลในการลบบัญชี');
      if (r.confirm !== true) fail('กรุณายืนยันการลบบัญชี');
      if (id === me.employeeId) fail('ไม่สามารถลบบัญชีของตนเองจากหน้านี้ได้ (ใช้เมนู "บัญชี" → ลบบัญชีและข้อมูลของฉัน)');
      if (db.admins.includes(id)) fail('บัญชีนี้เป็นผู้ดูแลระบบ ต้องถอนสิทธิ์ผู้ดูแลก่อน จึงจะลบได้');
      const u = db.users.find(x => x.employeeId === id) || fail('ไม่พบบัญชีนี้ (อาจถูกลบไปแล้ว)');
      const t = today();
      const before = db.regs.length;
      let anonymized = 0;
      if (u.status === 'pending') {
        db.regs = db.regs.filter(x => !(x.employeeId === id && sinceOk(x, u) && !x.checkedInAt));
      } else {
        db.regs = db.regs.filter(x => !(x.employeeId === id && !x.checkedInAt && x.date >= t));
        const anon = 'ANON-' + Math.random().toString(16).slice(2, 10).toUpperCase();
        db.regs.forEach(x => { if (x.employeeId === id) { x.employeeId = anon; x.name = 'ข้อมูลถูกลบตามคำขอ/ครบกำหนด'; anonymized += 1; } });
      }
      const cancelled = before - db.regs.length;
      db.users = db.users.filter(x => x !== u);
      return { deleted: true, anonymized, cancelled };
    },
    adminReviewUser: (db, r) => {
      const me = needAdmin(db, r.token);
      const id = String(r.employeeId || '').trim().toUpperCase();
      if (id === me.employeeId) fail('ไม่สามารถตรวจสอบบัญชีของตนเองได้');
      const u = db.users.find(x => x.employeeId === id) || fail('ไม่พบบัญชีนี้ (อาจถูกจัดการไปแล้ว)');
      if (r.approve === true) { u.status = 'approved'; u.reviewNote = String(r.reason || ''); }
      else { if (u.status !== 'pending') fail('บัญชีนี้ได้รับการอนุมัติแล้ว ไม่สามารถปฏิเสธได้'); db.regs = db.regs.filter(x => !(x.employeeId === u.employeeId && sinceOk(x, u) && !x.checkedInAt)); db.users = db.users.filter(x => x !== u); }
      return pendingList(db);
    },
    ackNotice: (db, r) => {
      const u = need(db, r.token);
      u.noticeVersion = String(r.noticeVersion || '');
      return pub(u);
    },
    deleteAccount: (db, r) => {
      const u = need(db, r.token);
      if (u.password !== r.password) fail('รหัสผ่านไม่ถูกต้อง');
      if (db.admins.includes(u.employeeId)) fail('บัญชีผู้ดูแลระบบต้องให้ผู้ดูแลคนอื่นถอนสิทธิ์ก่อน จึงจะลบบัญชีได้');
      const t = today();
      const anon = 'ANON-' + Math.random().toString(16).slice(2, 10).toUpperCase();
      db.regs = db.regs.filter(x => !(x.employeeId === u.employeeId && !x.checkedInAt && x.date >= t));
      db.regs.forEach(x => { if (x.employeeId === u.employeeId) { x.employeeId = anon; x.name = 'ข้อมูลถูกลบตามคำขอ/ครบกำหนด'; } });
      db.users = db.users.filter(x => x !== u);
      return { deleted: true };
    },
    me: (db, r) => pub(need(db, r.token)),
    updateProfile: (db, r) => {
      const u = need(db, r.token);
      if (!String(r.name || '').trim()) fail('กรุณากรอกชื่อ-นามสกุล');
      u.prefix = cleanPrefix(r.prefix);
      if (isExt(u.userType)) {
        const p = extProfile(db, u.userType, r);
        Object.assign(u, p, { name: r.name.trim(), deptName: affiliation({ userType: u.userType, org: p.org }) });
      } else {
        const dept = db.depts.find(d => d.id === r.deptId) || fail('กรุณาเลือกหน่วยงาน');
        const email = normEmail(r.email);
        if (email && db.users.some(x => x !== u && normEmail(x.email) === email)) fail('อีเมลนี้ถูกใช้กับบัญชีอื่นแล้ว', 'EMAIL_TAKEN');
        Object.assign(u, { name: r.name.trim(), deptId: dept.id, deptName: dept.name, email });
      }
      syncUpcoming(db, u);
      return pub(u);
    },
    changePassword: (db, r) => {
      const u = need(db, r.token);
      if (u.password !== r.oldPassword) fail('รหัสผ่านเดิมไม่ถูกต้อง');
      if (String(r.newPassword || '').length < 6) fail('รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร');
      u.password = r.newPassword;
      return { token: mkToken(u) };
    },
    activities: (db, r) => {
      const u = userByToken(db, r.token);
      return db.acts.map(a => build(db, a, u && u.employeeId, u && (u.userType || 'staff'), u))
        .filter(a => a.lastDate >= today() && (canView(db.acts.find(x => x.id === a.id), u) || a.myReg)).sort((a, b) => (a.date < b.date ? -1 : 1));
    },
    activity: (db, r) => {
      const a = db.acts.find(x => x.id === r.id) || fail('ไม่พบกิจกรรมนี้ในระบบ', 'NOT_FOUND');
      const u = userByToken(db, r.token);
      const b = build(db, a, u && u.employeeId, u && (u.userType || 'staff'), u);
      if (!canView(a, u) && !b.myReg) {
        if (!u) fail('กิจกรรมนี้สำหรับผู้ที่เข้าสู่ระบบเท่านั้น กรุณาเข้าสู่ระบบเพื่อดูรายละเอียด', 'LOGIN_REQUIRED');
        fail('ไม่พบกิจกรรมนี้ หรือบัญชีของคุณไม่มีสิทธิ์ดูกิจกรรมนี้', 'NOT_FOUND');
      }
      return b;
    },
    register: (db, r) => {
      const u = need(db, r.token);
      const a = db.acts.find(x => x.id === r.activityId) || fail('ไม่พบกิจกรรมนี้ในระบบ');
      const st = regStatus(a);
      if (st === 'not_yet') fail('ยังไม่ถึงช่วงเปิดรับลงทะเบียนของกิจกรรมนี้');
      if (st === 'closed') fail('หมดเขตรับลงทะเบียนกิจกรรมนี้แล้ว');
      const ut = u.userType || 'staff';
      if (!audienceOf(a).includes(ut)) fail('กิจกรรมนี้เปิดรับเฉพาะ ' + audienceOf(a).map(typeLabel).join(', '), 'NOT_ALLOWED');
      const s = a.slots.find(x => x.id === r.slotId) || fail('ไม่พบรอบวันที่/เวลาที่เลือก');
      if (s.date < today()) fail('รอบนี้ผ่านไปแล้ว กรุณาเลือกรอบอื่น');
      const mineAll = db.regs.filter(x => x.activityId === a.id && x.employeeId === u.employeeId);
      const mine = mineAll.find(x => sinceOk(x, u));
      if (u.status === 'pending' && !mine && mineAll.length) fail('รหัสนี้มีการลงทะเบียนกิจกรรมนี้ไว้ก่อนแล้ว กรุณาติดต่อผู้ดูแลระบบ');
      if (u.status === 'pending' && !mine && db.regs.filter(x => x.employeeId === u.employeeId && sinceOk(x, u) && x.date >= today()).length >= 5) fail('ระหว่างรอผู้ดูแลอนุมัติบัญชี ลงทะเบียนได้สูงสุด 5 กิจกรรม');
      if (mine && mine.slotId === s.id) fail('คุณลงทะเบียนรอบนี้ไว้แล้ว');
      if (s.cap && db.regs.filter(x => x.slotId === s.id && x.activityId === a.id).length >= s.cap) fail('รอบนี้เต็มแล้ว กรุณาเลือกรอบอื่น');
      if (mine) {
        if (mine.checkedInAt) fail('คุณเช็คอินกิจกรรมนี้แล้ว ไม่สามารถเปลี่ยนรอบได้');
        Object.assign(mine, { slotId: s.id, slotLabel: label(s), date: s.date });
      } else {
        db.regs.push({ activityId: a.id, employeeId: u.employeeId, name: fullName(u), deptId: u.deptId, deptName: pub(u).deptName,
          date: s.date, slotId: s.id, slotLabel: label(s), registeredAt: nowText(), regTs: Date.now(), checkedInAt: '', participantType: ut,
          regId: 'R' + Math.random().toString(16).slice(2, 10).toUpperCase() });
      }
      return { moved: !!mine, pending: u.status === 'pending', activity: build(db, a, u.employeeId, ut, u) };
    },
    cancel: (db, r) => {
      const u = need(db, r.token);
      const a = db.acts.find(x => x.id === r.activityId) || fail('ไม่พบกิจกรรมนี้ในระบบ');
      const i = db.regs.findIndex(x => x.activityId === a.id && x.employeeId === u.employeeId && sinceOk(x, u));
      if (i < 0) fail('คุณยังไม่ได้ลงทะเบียนกิจกรรมนี้');
      if (db.regs[i].checkedInAt) fail('เช็คอินแล้ว ไม่สามารถยกเลิกได้');
      db.regs.splice(i, 1);
      return { activity: build(db, a, u.employeeId, u.userType || 'staff', u) };
    },
    history: (db, r) => {
      const u = need(db, r.token);
      const t = today();
      const items = db.regs.filter(x => x.employeeId === u.employeeId && sinceOk(x, u)).map(x => {
        const a = db.acts.find(y => y.id === x.activityId) || {};
        const s = (a.slots || []).find(y => y.id === x.slotId) || {};
        const status = x.checkedInAt ? 'attended' : (x.date >= t ? 'upcoming' : (a.requireCheckIn ? 'missed' : 'attended'));
        return { activityId: x.activityId, activityName: a.name, type: a.type, location: a.location, date: x.date,
          start: s.start || '', end: s.end || '', slotLabel: x.slotLabel, deptName: x.deptName, registeredAt: x.registeredAt,
          checkedIn: !!x.checkedInAt, checkedInAt: x.checkedInAt, walkIn: false, status, pendingApproval: u.status === 'pending', evalUrl: x.date <= t ? '#demo-evaluate' : '' };
      }).sort((a, b) => (a.date < b.date ? 1 : -1));
      const byType = {};
      items.filter(i => i.status === 'attended').forEach(i => { byType[i.type] = (byType[i.type] || 0) + 1; });
      return { user: pub(u), items, stats: { total: items.length, attended: items.filter(i => i.status === 'attended').length,
        upcoming: items.filter(i => i.status === 'upcoming').length,
        thisYear: items.filter(i => i.status === 'attended' && i.date.slice(0, 4) === t.slice(0, 4)).length, byType } };
    },

    /* ---------- ผู้ดูแลระบบ ---------- */
    adminOverview: (db, r) => {
      const me = needAdmin(db, r.token);
      const y = today().slice(0, 4);
      const activities = db.acts.map(a => adminAct(db, a)).sort((a, b) => (a.date < b.date ? 1 : -1));
      const yearRegs = db.regs.filter(x => String(x.date).slice(0, 4) === y);
      return { me: pub(me), types: ['อบรม', 'กิจกรรมรณรงค์', 'กิจกรรมสิ่งแวดล้อม', 'ประชุม/สัมมนา', 'อื่นๆ'], activities,
        userTypes: Object.keys(USER_TYPES).map(id => ({ id, label: USER_TYPES[id] })),
        stats: { year: y, activities: activities.filter(a => a.date.slice(0, 4) === y).length, upcoming: activities.filter(a => !a.isPast).length,
          registrations: yearRegs.length, checkedIn: yearRegs.filter(x => x.checkedInAt).length,
          people: new Set(yearRegs.map(x => x.employeeId)).size, accounts: db.users.filter(u => u.password).length,
          pendingUsers: pendingList(db).length } };
    },
    adminSaveActivity: (db, r) => {
      needAdmin(db, r.token);
      const p = r.activity || {};
      const name = String(p.name || '').trim();
      if (!name) fail('กรุณาระบุชื่อกิจกรรม');
      if (!p.activityDate && !String(p.slotsText || '').trim()) fail('กรุณาระบุวันที่จัด หรือรอบวันที่/เวลาอย่างน้อย 1 รอบ');
      if (p.regStart && p.regEnd && p.regStart > p.regEnd) fail('วันเปิดรับลงทะเบียนต้องไม่เกินวันปิดรับ');
      const parsed = parseSlots(p.slotsText);
      const slots = parsed.length ? parsed : [mkSlot(p.activityDate)];
      const audience = ['staff'].concat(EXT.filter(t => (p.audience || []).includes(t)));
      let a = p.id ? db.acts.find(x => x.id === p.id) : null;
      if (p.id && !a) fail('ไม่พบกิจกรรมนี้ในระบบ');
      if (!a) { a = { id: 'A' + Math.random().toString(16).slice(2, 10).toUpperCase() }; db.acts.push(a); }
      Object.assign(a, { name, type: p.type || 'อื่นๆ', location: String(p.location || '').trim(), description: String(p.description || '').trim(),
        requireCheckIn: !!p.requireCheckIn, regStart: p.regStart || '', regEnd: p.regEnd || '',
        activityDate: p.activityDate || slots[0].date, slots, slotsRaw: parsed.length > 0, audience, isPublic: p.isPublic === true });
      return build(db, a, '');
    },
    adminRegistrants: (db, r) => { needAdmin(db, r.token); return registrants(db, r.activityId); },
    adminCheckIn: (db, r) => {
      needAdmin(db, r.token);
      const x = db.regs.find(y => y.activityId === r.activityId && y.regId === r.regId) || fail('ไม่พบรายการลงทะเบียนนี้');
      x.checkedInAt = r.checked ? nowText() : '';
      return registrants(db, r.activityId);
    },
    adminRemoveReg: (db, r) => {
      needAdmin(db, r.token);
      const i = db.regs.findIndex(y => y.activityId === r.activityId && y.regId === r.regId);
      if (i < 0) fail('ไม่พบรายการลงทะเบียนนี้');
      db.regs.splice(i, 1);
      return registrants(db, r.activityId);
    },
    adminCheckinQr: (db, r) => {
      needAdmin(db, r.token);
      const a = db.acts.find(x => x.id === r.activityId) || fail('ไม่พบกิจกรรมนี้ในระบบ');
      if (!a.checkinToken) a.checkinToken = Math.random().toString(36).slice(2, 12);
      a.requireCheckIn = true;
      return { checkinUrl: `https://script.google.com/macros/s/DEMO/exec?page=checkin&actoken=${a.checkinToken}` };
    },
    adminEvalQr: (db, r) => {
      needAdmin(db, r.token);
      const a = db.acts.find(x => x.id === r.activityId) || fail('ไม่พบกิจกรรมนี้ในระบบ');
      return { evalUrl: `https://script.google.com/macros/s/DEMO/exec?page=evaluate&id=${encodeURIComponent(a.id)}`, activityName: a.name };
    },
    /* ---------- เช็คอินหน้างาน (หน้า #/checkin ไม่ต้อง Login) ---------- */
    checkinInfo: (db, r) => {
      const a = db.acts.find(x => x.checkinToken && x.checkinToken === r.actToken);
      if (!a) return { activity: null, departments: handlers.departments(db) };
      const dates = (a.slots || []).map(s => s.date).concat(a.activityDate || []);
      const t = today();
      const st = dates.includes(t) ? 'today' : (dates.every(d => d > t) ? 'before' : 'after');
      const aud = a.audience || ['staff'];
      return { departments: handlers.departments(db), activity: { id: a.id, name: a.name, date: a.activityDate, type: a.type,
        checkinDateStatus: st, canCheckInToday: st === 'today', audience: aud,
        externalTypes: aud.filter(isExt).map(id => ({ id, label: typeLabel(id) })), staffAllowed: aud.includes('staff') } };
    },
    checkinStaff: (db, r) => {
      const a = handlers.checkinInfo(db, r).activity || fail('ไม่พบกิจกรรมนี้ หรือ QR Code ไม่ถูกต้อง');
      const x = db.regs.find(y => y.activityId === a.id && y.employeeId === String(r.employeeId));
      if (!x) return { success: false, notRegistered: true, employeeId: r.employeeId, message: 'ไม่พบข้อมูลการลงทะเบียน' };
      const base = { employeeName: String(x.name || '').split(' ')[0], activityName: a.name, activityDate: a.date };
      if (x.checkedInAt) return Object.assign(base, { success: false, alreadyCheckedIn: true, message: 'ท่านเช็คอินไปแล้ว ไม่สามารถเช็คอินซ้ำได้', checkedInAt: x.checkedInAt });
      x.checkedInAt = nowText();
      return Object.assign(base, { success: true, message: 'เช็คอินสำเร็จ! ยินดีต้อนรับเข้าร่วมกิจกรรม', checkedInAt: x.checkedInAt });
    },
    checkinEmail: (db, r) => {
      const a = handlers.checkinInfo(db, r).activity || fail('ไม่พบกิจกรรมนี้ หรือ QR Code ไม่ถูกต้อง');
      const e = normEmail(r.email);
      const x = db.regs.find(y => y.activityId === a.id && normEmail(y.email) === e);
      if (!x) return { success: false, notRegistered: true, email: e, message: 'ไม่พบข้อมูลการลงทะเบียนของอีเมลนี้' };
      if (x.checkedInAt) return { success: false, alreadyCheckedIn: true, message: 'ท่านเช็คอินไปแล้ว', employeeName: x.name, checkedInAt: x.checkedInAt };
      x.checkedInAt = nowText();
      return { success: true, message: 'เช็คอินสำเร็จ!', employeeName: x.name, checkedInAt: x.checkedInAt };
    },
    checkinWalkIn: (db, r) => {
      const a = handlers.checkinInfo(db, r).activity || fail('ไม่พบกิจกรรมนี้ หรือ QR Code ไม่ถูกต้อง');
      const d = db.depts.find(x => x.id === r.departmentId) || fail('ไม่พบหน่วยงานนี้ในระบบ');
      db.regs.push({ activityId: a.id, employeeId: String(r.employeeId), name: r.name, deptId: d.id, deptName: d.name, date: today(),
        registeredAt: nowText(), regTs: Date.now(), checkedInAt: nowText(), participantType: 'staff', regId: 'R' + Math.random().toString(16).slice(2, 10).toUpperCase() });
      return { success: true, message: 'ลงทะเบียนหน้างานและเช็คอินสำเร็จ!', employeeName: r.name, deptName: d.name, activityName: a.name, checkedInAt: nowText() };
    },
    checkinWalkInExt: (db, r) => {
      const a = handlers.checkinInfo(db, r).activity || fail('ไม่พบกิจกรรมนี้ หรือ QR Code ไม่ถูกต้อง');
      if (!a.audience.includes(r.userType)) fail('กิจกรรมนี้ไม่ได้เปิดรับ ' + typeLabel(r.userType));
      db.regs.push({ activityId: a.id, employeeId: 'W' + Math.random().toString(36).slice(2, 9).toUpperCase(), name: r.name, email: normEmail(r.email),
        deptName: typeLabel(r.userType) + (r.org ? ' · ' + r.org : ''), date: today(), registeredAt: nowText(), regTs: Date.now(),
        checkedInAt: nowText(), participantType: r.userType, regId: 'R' + Math.random().toString(16).slice(2, 10).toUpperCase() });
      return { success: true, message: 'ลงทะเบียนหน้างานและเช็คอินสำเร็จ!', employeeName: r.name, deptName: typeLabel(r.userType), activityName: a.name, checkedInAt: nowText() };
    },
    /* ---------- ตารางกิจกรรมประจำปี (v2.9 · เลียนแบบ AnnualPlan.gs) ---------- */
    annualPlan: (db) => planOut(db),
    adminPlanSave: (db, r) => {
      needAdmin(db, r.token);
      const it = r.item || {};
      const p = cleanPlan(it);
      db.plan = db.plan || [];
      let id = String(it.id || '');
      const cur = id ? db.plan.find(x => x.id === id) : null;
      if (id && !cur) fail('ไม่พบรายการนี้ในตาราง (อาจถูกลบไปแล้ว) กรุณารีเฟรชหน้า', 'NOT_FOUND');
      if (!id) id = planId();
      if (cur) Object.assign(cur, p); else db.plan.push(Object.assign({ id }, p));
      return Object.assign(planOut(db), { savedId: id });
    },
    adminPlanDelete: (db, r) => {
      needAdmin(db, r.token);
      const i = (db.plan || []).findIndex(x => x.id === r.id);
      if (i < 0) fail('ไม่พบรายการนี้ในตาราง (อาจถูกลบไปแล้ว)', 'NOT_FOUND');
      db.plan.splice(i, 1);
      return planOut(db);
    },
    adminPlanImport: (db, r) => {
      needAdmin(db, r.token);
      if ((db.plan || []).length) fail('มีตารางปีในระบบแล้ว กรุณารีเฟรชหน้า', 'CONFLICT');
      db.plan = (r.items || []).map(it => Object.assign({ id: planId() }, cleanPlan(it)));
      db.planMeta = cleanMeta(r.meta || {});
      return Object.assign(planOut(db), { importedIds: db.plan.map(p => p.id) });
    },
    adminPlanMeta: (db, r) => {
      needAdmin(db, r.token);
      db.planMeta = cleanMeta(r.meta || {});
      return planOut(db);
    },
    /* ---------- คลังภาพ ---------- */
    gallery: (db) => {
      const pub = db.photos.filter(p => p.isPublic);
      const acts = db.acts.filter(a => pub.some(p => p.activityId === a.id)).map(a => {
        const regs = db.regs.filter(r => r.activityId === a.id);
        const checked = regs.filter(r => r.checkedInAt).length;
        return { id: a.id, name: a.name, type: a.type, location: a.location, description: a.description,
          date: a.slots[0].date, lastDate: a.slots[a.slots.length - 1].date,
          participants: a.requireCheckIn ? checked : Math.max(checked, regs.length),
          photos: pub.filter(p => p.activityId === a.id).map(p => photoOut(p, false)) };
      }).sort((a, b) => (a.date < b.date ? 1 : -1));
      return { activities: acts, stats: { activities: acts.length, photos: pub.length, participants: acts.reduce((s, a) => s + a.participants, 0) } };
    },
    photoThumbs: (db, r) => {
      const admin = isAdminTok(db, r.token); const out = {};
      (r.ids || []).slice(0, 24).forEach(id => { const p = db.photos.find(x => x.id === id); if (p && (p.isPublic || admin)) out[id] = p.thumb; });
      return out;
    },
    photoFull: (db, r) => {
      const p = db.photos.find(x => x.id === r.id);
      if (!p || (!p.isPublic && !isAdminTok(db, r.token))) fail('ไม่พบภาพนี้', 'NOT_FOUND');
      return { id: p.id, dataUrl: FULL[p.id] || p.thumb, caption: p.caption };
    },
    adminPhotos: (db, r) => {
      needAdmin(db, r.token);
      db.acts.find(x => x.id === r.activityId) || fail('ไม่พบกิจกรรมนี้ในระบบ', 'NOT_FOUND');
      return { photos: db.photos.filter(p => p.activityId === r.activityId).map(p => photoOut(p, true)), tags: PHOTO_TAGS,
        criteria: Array.from(new Set(db.photos.map(p => p.criteria).filter(Boolean))).sort(), folderUrl: '' };
    },
    adminPhotoUpload: (db, r) => {
      const me = needAdmin(db, r.token);
      db.acts.find(x => x.id === r.activityId) || fail('ไม่พบกิจกรรมนี้ในระบบ', 'NOT_FOUND');
      if (!/^data:image\/(jpeg|png|webp);base64,/.test(String(r.image || ''))) fail('รูปแบบไฟล์ภาพไม่ถูกต้อง (รองรับ JPG / PNG / WEBP)');
      if (JSON.stringify(db).length + String(r.thumb || '').length > 4500000) fail('พื้นที่เก็บของโหมดสาธิตเต็มแล้ว — กด "ล้างข้อมูลสาธิต" ในหน้าบัญชี');
      const p = { id: 'P' + Math.random().toString(16).slice(2, 12).toUpperCase(), activityId: r.activityId, thumb: r.thumb || r.image,
        caption: String(r.caption || '').trim().slice(0, 300), tags: cleanTags(r.tags), criteria: String(r.criteria || '').trim().slice(0, 120),
        isPublic: r.isPublic === true, width: Number(r.width) || 0, height: Number(r.height) || 0, takenDate: r.takenDate || '',
        uploadedAt: nowText(), uploadedBy: me.employeeId + ' ' + me.name, fileName: String(r.fileName || '') };
      FULL[p.id] = r.image;
      db.photos.push(p);
      return photoOut(p, true);
    },
    adminPhotoUpdate: (db, r) => {
      needAdmin(db, r.token);
      const p = db.photos.find(x => x.id === r.photoId) || fail('ไม่พบภาพนี้ (อาจถูกลบไปแล้ว)', 'NOT_FOUND');
      if (r.caption != null) p.caption = String(r.caption).trim().slice(0, 300);
      if (r.tags != null) p.tags = cleanTags(r.tags);
      if (r.criteria != null) p.criteria = String(r.criteria).trim().slice(0, 120);
      if (r.isPublic != null) p.isPublic = r.isPublic === true;
      return photoOut(p, true);
    },
    adminPhotoDelete: (db, r) => {
      needAdmin(db, r.token);
      const i = db.photos.findIndex(x => x.id === r.photoId);
      if (i < 0) fail('ไม่พบภาพนี้ (อาจถูกลบไปแล้ว)', 'NOT_FOUND');
      db.photos.splice(i, 1); delete FULL[r.photoId];
      return { deleted: true, id: r.photoId };
    },
    adminAdmins: (db, r) => adminList(db, needAdmin(db, r.token)),
    adminSetVisibility: (db, r) => {
      needAdmin(db, r.token);
      const a = db.acts.find(x => x.id === r.activityId) || fail('ไม่พบกิจกรรมนี้ในระบบ', 'NOT_FOUND');
      a.audience = ['staff'].concat(EXT.filter(t => (r.audience || []).includes(t)));
      a.isPublic = r.isPublic === true;
      return build(db, a, '');
    },
    adminSetVisibilityBulk: (db, r) => (r.items || []).map(it => handlers.adminSetVisibility(db, Object.assign({ token: r.token }, it))),
    adminSetAdmin: (db, r) => {
      const me = needAdmin(db, r.token);
      const id = checkId(r.employeeId);
      if (r.isAdmin) { if (!db.admins.includes(id)) db.admins.push(id); }
      else { if (id === me.employeeId) fail('ไม่สามารถถอนสิทธิ์ผู้ดูแลของตนเองได้'); db.admins = db.admins.filter(x => x !== id); }
      return adminList(db, me);
    }
  };

  window.MockApi = {
    call(action, params) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const db = load();
          curDb = db;
          const h = handlers[action];
          try {
            if (!h) fail('ไม่รู้จักคำสั่ง: ' + action);
            const data = h(db, params || {});
            save(db);
            resolve({ ok: true, data: JSON.parse(JSON.stringify(data)) });
          } catch (e) {
            resolve({ ok: false, error: e.message, code: e.code });
          }
        }, 250);
      });
    },
    reset() { localStorage.removeItem(KEY); }
  };
})();
