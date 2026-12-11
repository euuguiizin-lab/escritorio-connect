// Studios Connect — escritório virtual
const SUPA_URL = 'https://mubhmzytgurqjsasnlxe.supabase.co';
const SUPA_KEY = 'sb_publishable_A1x-xgrFKpfqfZ3vEnMryg_6pLUb09u';
const OFFLINE = new URLSearchParams(location.search).has('offline');
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }, { urls: 'stun:stun.cloudflare.com:3478' }];

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// ---------------- rooms ----------------
const ROOM_IDS = ['diretor-geral', 'diretor-criativo', 'chefe-edicao', 'diretoria', 'edicao', 'design', 'reuniao'];
const ROOM_META = {
  'diretor-geral': { icon: '👑', bg: 'rgba(255,200,60,.18)', mode: 'room', locked: true, name: 'Diretor Geral' },
  'diretor-criativo': { icon: '✨', bg: 'rgba(255,120,60,.2)', mode: 'room', locked: true, name: 'Diretor Criativo' },
  'chefe-edicao': { icon: '🎬', bg: 'rgba(125,211,252,.18)', mode: 'room', locked: true, name: 'Chefe de Edição' },
  'diretoria': { icon: '🗂️', bg: 'rgba(255,255,255,.1)', mode: 'room', locked: true, name: 'Diretoria' },
  'edicao': { icon: '🎞️', bg: 'rgba(255,120,60,.2)', mode: 'prox', locked: false, name: 'Sala de Edição' },
  'design': { icon: '🎨', bg: 'rgba(244,114,182,.2)', mode: 'prox', locked: false, name: 'Sala de Design' },
  'reuniao': { icon: '💬', bg: 'rgba(125,211,252,.18)', mode: 'room', locked: false, name: 'Sala de Reunião' },
  'recepcao': { icon: '🏠', bg: 'rgba(255,200,60,.15)', mode: 'prox', locked: false, name: 'Recepção' },
};
const PROX_R = 190, PROX_KEEP = 250;
let ROOMS = []; // {id,x,y,w,h}
let DOORS = []; // {room,x,y,w,h,locked}
let WALLS = [], OBST = [];
const WORLD = { w: 2400, h: 1500 };

// ---------------- avatar art ----------------
const SKINS = [['#F7D2B0', '#C98E66'], ['#E8B48F', '#A8714C'], ['#C99470', '#7A4E32'], ['#8D5A3B', '#4A2C1A']];
const HAIRS = ['#1A1210', '#2B1B12', '#6B3A1E', '#C2410C', '#E8C27A', '#9CA3AF'];
const SHIRTS = ['#FFB020', '#38BDF8', '#EF4444', '#A78BFA', '#F472B6', '#34D399', '#F5F2EC', '#2A2730'];
const HSTYLES = ['Curto', 'Longo', 'Cacheado', 'Raspado'];
function avatarSVG(a) {
  const [s1, s2] = SKINS[a.skin] || SKINS[0], hair = HAIRS[a.hair] || HAIRS[0], shirt = SHIRTS[a.shirt] || SHIRTS[0];
  let h = '';
  if (a.hs == 0) h = `<path d="M-13 -12q0-15 13-15t13 15q-4-7-13-7t-13 7z" fill="${hair}"/>`;
  if (a.hs == 1) h = `<path d="M-14 -7q-2-20 14-20t14 20q-2-10-14-11q-12 1-14 11z" fill="${hair}"/><path d="M-14 -9q-2 13 2 19M14 -9q2 13-2 19" stroke="${hair}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  if (a.hs == 2) h = `<circle cx="0" cy="-19" r="9" fill="${hair}"/><circle cx="-8" cy="-14" r="6.5" fill="${hair}"/><circle cx="8" cy="-14" r="6.5" fill="${hair}"/>`;
  if (a.hs == 3) h = `<path d="M-12.5 -14q0-11 12.5-11t12.5 11q-5-4-12.5-4t-12.5 4z" fill="${hair}" opacity=".85"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-32 -36 64 64" width="192" height="192"><defs><radialGradient id="sk" cx="40%" cy="35%"><stop offset="0" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></radialGradient><linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shirt}"/><stop offset="1" stop-color="${shirt}" stop-opacity=".75"/></linearGradient><filter id="d" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#000" flood-opacity=".5"/></filter></defs>
  <g filter="url(#d)"><path d="M-16 18q0-22 16-22t16 22z" fill="url(#sh)"/><ellipse cx="-6" cy="3" rx="5" ry="2.5" fill="#fff" opacity=".25"/><circle cx="0" cy="-11" r="13" fill="url(#sk)"/>${h}
  <circle cx="-4.5" cy="-9" r="1.7" fill="#1a1010"/><circle cx="4.5" cy="-9" r="1.7" fill="#1a1010"/><path d="M-3 -4.5q3 2 6 0" stroke="#5a2a1a" stroke-width="1.2" fill="none" stroke-linecap="round"/><ellipse cx="-5" cy="-18" rx="4" ry="2" fill="#fff" opacity=".3"/></g></svg>`;
}
const avCache = new Map();
function avatarURL(a) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(avatarSVG(a)); }
function avatarImg(a) {
  const k = JSON.stringify(a);
  if (!avCache.has(k)) { const im = new Image(); im.src = avatarURL(a); avCache.set(k, im); }
  return avCache.get(k);
}
const randAv = () => ({ skin: Math.floor(Math.random() * 4), hs: Math.floor(Math.random() * 4), hair: Math.floor(Math.random() * 6), shirt: Math.floor(Math.random() * 8) });

// ---------------- state ----------------
let sb = null, office = null, roomCh = null, roomChId = null;
const me = { uid: null, name: '', av: null, x: 1200, y: 880, room: 'recepcao', mic: false, cam: false, screen: false, moving: false };
const others = new Map();
const access = new Set();
const keys = new Set();
let path = [], pathGoal = null, pendingDoor = null;
let cam = { x: 1200, y: 800, z: 1 };
let hoverRoom = null, mouse = { x: 0, y: 0, in: false };
let worldCanvas = null;
let talking = new Set();

// ---------------- boot ----------------
async function dataURL(src) { const b = await (await fetch(src)).blob(); return new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); }); }

async function buildWorldAssets() {
  const inner = DEFS + buildWorld({});
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="2400" height="1500" viewBox="0 0 2400 1500">${inner}</svg>`;
  // obstacles from DOM
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:0;top:0;width:2400px;height:1500px;visibility:hidden;pointer-events:none;z-index:-1';
  host.innerHTML = svg; document.body.appendChild(host);
  const root = host.firstChild.getBoundingClientRect();
  OBST = [...host.querySelectorAll('[data-ob]')].map((el) => { const r = el.getBoundingClientRect(); return { x: r.left - root.left + 3, y: r.top - root.top + 3, w: r.width - 6, h: r.height - 6 }; }).filter((r) => r.w > 4 && r.h > 4);
  host.remove();
  // rooms, walls, doors
  ROOMS = ROOMRECTS.map((r, i) => ({ id: ROOM_IDS[i], x: r.x, y: r.y, w: r.w, h: r.h }));
  WALLS = []; DOORS = [];
  ROOMRECTS.forEach((r, i) => {
    const t = 14, ds = r.doors.map((d) => ({ room: ROOM_IDS[i], x: d[0], y: d[1], w: d[2], h: d[3], locked: !!d[4] }));
    DOORS.push(...ds);
    const hseg = (y) => { let segs = [[r.x - 7, r.x + r.w + 7]]; ds.filter((d) => Math.abs(d.y - y) < 3).forEach((d) => { segs = segs.flatMap(([a, b]) => (d.x >= b || d.x + d.w <= a) ? [[a, b]] : [[a, d.x], [d.x + d.w, b]].filter(([p, q]) => q - p > 1)); }); segs.forEach(([a, b]) => WALLS.push({ x: a, y, w: b - a, h: t })); };
    hseg(r.y - 7); hseg(r.y + r.h - 7);
    WALLS.push({ x: r.x - 7, y: r.y - 7, w: t, h: r.h + t }, { x: r.x + r.w - 7, y: r.y - 7, w: t, h: r.h + t });
  });
  // rasterize
  const S = Math.min(2, Math.max(1.25, devicePixelRatio || 1));
  const img = new Image();
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); });
  worldCanvas = document.createElement('canvas'); worldCanvas.width = 2400 * S; worldCanvas.height = 1500 * S; worldCanvas.S = S;
  worldCanvas.getContext('2d').drawImage(img, 0, 0, worldCanvas.width, worldCanvas.height);
  buildGrid();
}

// ---------------- collision & pathfinding ----------------
const FEET = { dy: 16, hw: 11, hh: 7 };
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
function canAccess(room) { return !ROOM_META[room]?.locked || access.has(room); }
function blockedAt(x, y) {
  const f = { x: x - FEET.hw, y: y + FEET.dy - FEET.hh, w: FEET.hw * 2, h: FEET.hh * 2 };
  if (f.x < 30 || f.y < 30 || f.x + f.w > 2370 || f.y + f.h > 1470) return { wall: true };
  for (const r of WALLS) if (hit(f, r)) return { wall: true };
  for (const d of DOORS) if (d.locked && !canAccess(d.room) && hit(f, { x: d.x, y: d.y - 4, w: d.w, h: d.h + 8 })) return { door: d };
  for (const r of OBST) if (hit(f, r)) return { obst: true };
  return null;
}
const CELL = 16; let GW, GH, GRID;
function buildGrid() {
  GW = Math.ceil(2400 / CELL); GH = Math.ceil(1500 / CELL); GRID = new Uint8Array(GW * GH);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) GRID[j * GW + i] = blockedAt(i * CELL + CELL / 2, j * CELL + CELL / 2 - FEET.dy) ? 1 : 0;
}
function nearestFree(i, j) {
  for (let r = 0; r < 12; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
    const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < GW && b < GH && !GRID[b * GW + a]) return [a, b];
  }
  return null;
}
function astar(sx, sy, tx, ty) {
  const toC = (x, y) => [clamp(Math.floor(x / CELL), 0, GW - 1), clamp(Math.floor((y + FEET.dy) / CELL), 0, GH - 1)];
  let s = toC(sx, sy), t = toC(tx, ty);
  if (GRID[s[1] * GW + s[0]]) s = nearestFree(...s) || s;
  if (GRID[t[1] * GW + t[0]]) { t = nearestFree(...t); if (!t) return []; }
  const N = GW * GH, g = new Float32Array(N).fill(Infinity), came = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
  const heap = []; const push = (n, f) => { heap.push([f, n]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  const si = s[1] * GW + s[0], ti = t[1] * GW + t[0]; g[si] = 0; push(si, 0);
  const H = (n) => Math.hypot((n % GW) - t[0], ((n / GW) | 0) - t[1]);
  while (heap.length) {
    const [, n] = pop(); if (closed[n]) continue; closed[n] = 1; if (n === ti) break;
    const x = n % GW, y = (n / GW) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
      const m = ny * GW + nx; if (GRID[m] || closed[m]) continue;
      if (dx && dy && (GRID[y * GW + nx] || GRID[ny * GW + x])) continue;
      const c = g[n] + (dx && dy ? 1.414 : 1); if (c < g[m]) { g[m] = c; came[m] = n; push(m, c + H(m)); }
    }
  }
  if (came[ti] < 0 && ti !== si) return [];
  const pts = []; for (let n = ti; n !== -1 && n !== si; n = came[n]) pts.push({ x: (n % GW) * CELL + CELL / 2, y: ((n / GW) | 0) * CELL + CELL / 2 - FEET.dy });
  pts.reverse();
  // smooth with line of sight
  const out = []; let from = { x: sx, y: sy }, k = 0;
  while (k < pts.length) { let far = k; for (let q = pts.length - 1; q > k; q--) if (los(from, pts[q])) { far = q; break; } out.push(pts[far]); from = pts[far]; k = far + 1; }
  return out;
}
function los(a, b) { const n = Math.ceil(dist(a, b) / 8); for (let i = 1; i <= n; i++) if (blockedAt(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false; return true; }
function roomAt(x, y) { const fy = y + FEET.dy; for (const r of ROOMS) if (x >= r.x && x <= r.x + r.w && fy >= r.y && fy <= r.y + r.h) return r.id; return 'recepcao'; }
function roomRect(id) { return ROOMS.find((r) => r.id === id); }
function roomName(id) { return ROOM_META[id]?.name || id; }

function goTo(x, y, opts = {}) {
  const rid = roomAt(x, y - FEET.dy);
  if (rid !== 'recepcao' && !canAccess(rid) && me.room !== rid) {
    const d = DOORS.find((q) => q.room === rid); const r = roomRect(rid);
    const outside = d.y > r.y + r.h / 2 ? d.y + 40 : d.y - 40;
    path = astar(me.x, me.y, d.x + d.w / 2, outside - FEET.dy); pendingDoor = rid; pathGoal = { x: d.x + d.w / 2, y: outside - FEET.dy };
    return;
  }
  pendingDoor = null; path = astar(me.x, me.y, x, y); pathGoal = path.length ? path[path.length - 1] : null;
}

// ---------------- canvas ----------------
const cv = $('cv'), ctx = cv.getContext('2d'), overlay = $('overlay');
let DPR = 1;
function resize() { DPR = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * DPR; cv.height = innerHeight * DPR; cam.z = clamp(Math.min(innerWidth / 1500, innerHeight / 900) * 1.05, .55, 1.1) * (cam.userZ || 1); }
addEventListener('resize', resize);
const w2s = (x, y) => [(x - cam.x) * cam.z + innerWidth / 2, (y - cam.y) * cam.z + innerHeight / 2];
const s2w = (x, y) => [(x - innerWidth / 2) / cam.z + cam.x, (y - innerHeight / 2) / cam.z + cam.y];

const labelEls = {}, nameEls = new Map();
function makeLabels() {
  overlay.innerHTML = '';
  [...ROOMS.map((r) => r.id), 'recepcao'].forEach((id) => {
    const el = document.createElement('div'); el.className = 'lbl glass'; overlay.appendChild(el); labelEls[id] = el;
  });
  refreshLabels();
}
function refreshLabels() {
  for (const id in labelEls) {
    const m = ROOM_META[id]; const n = [...others.values()].filter((o) => o.room === id).length + (me.room === id ? 1 : 0);
    const lock = m.locked ? (access.has(id) ? '<span class="lock open">🔓 liberada</span>' : '<span class="lock">🔒 senha</span>') : '';
    const extra = id === 'recepcao' ? 'área comum' : (m.locked ? '' : 'aberta') + (n ? (m.locked ? '' : ' · ') + n : '');
    labelEls[id].innerHTML = `<span class="ic" style="background:${m.bg}">${m.icon}</span>${esc(m.name)} ${lock}${extra ? ` <small>· ${extra}</small>` : (m.locked && n ? ` <small>· ${n}</small>` : '')}`;
  }
}
function nameEl(uid) {
  if (!nameEls.has(uid)) { const el = document.createElement('div'); el.className = 'name glass'; overlay.appendChild(el); nameEls.set(uid, { el, bubble: null, bubbleT: 0 }); }
  return nameEls.get(uid);
}

let last = performance.now(), tick = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; tick += dt;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

function update(dt) {
  // input
  let ix = 0, iy = 0;
  if (keys.has('a') || keys.has('arrowleft')) ix--; if (keys.has('d') || keys.has('arrowright')) ix++;
  if (keys.has('w') || keys.has('arrowup')) iy--; if (keys.has('s') || keys.has('arrowdown')) iy++;
  const SPEED = 230; let vx = 0, vy = 0;
  if (ix || iy) { path = []; pendingDoor = null; pathGoal = null; const l = Math.hypot(ix, iy); vx = ix / l * SPEED; vy = iy / l * SPEED; }
  else if (path.length) {
    const p = path[0], d = Math.hypot(p.x - me.x, p.y - me.y);
    if (d < 6) { path.shift(); if (!path.length) { pathGoal = null; if (pendingDoor) { openPin(pendingDoor); pendingDoor = null; } } }
    else { vx = (p.x - me.x) / d * SPEED; vy = (p.y - me.y) / d * SPEED; }
  }
  me.moving = !!(vx || vy);
  if (me.moving) {
    const nx = me.x + vx * dt, ny = me.y + vy * dt;
    const bx = blockedAt(nx, me.y); if (!bx) me.x = nx; else if (bx.door) bumpDoor(bx.door);
    const by = blockedAt(me.x, ny); if (!by) me.y = ny; else if (by.door) bumpDoor(by.door);
    if (bx && by && path.length) { path = astar(me.x, me.y, pathGoal.x, pathGoal.y); }
  }
  const r = roomAt(me.x, me.y);
  if (r !== me.room) { me.room = r; onRoomChange(); }
  // others interpolate
  for (const o of others.values()) {
    if (o.tx == null) continue; const k = 1 - Math.pow(.0005, dt);
    const ox = o.x, oy = o.y; o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; o.moving = Math.hypot(o.x - ox, o.y - oy) > .3;
  }
  // camera
  const k = 1 - Math.pow(.001, dt);
  const vw = innerWidth / cam.z, vh = innerHeight / cam.z;
  const tx = vw >= 2400 ? 1200 : clamp(me.x, vw / 2, 2400 - vw / 2), ty = vh >= 1500 ? 750 : clamp(me.y, vh / 2, 1500 - vh / 2);
  cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
  net.tick(dt);
}

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function draw() {
  const W = innerWidth, H = innerHeight;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = '#08070A'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
  const S = worldCanvas.S, vx = cam.x - W / 2 / cam.z, vy = cam.y - H / 2 / cam.z, vw = W / cam.z, vh = H / cam.z;
  const sx = clamp(vx, 0, 2400), sy = clamp(vy, 0, 1500), ex = clamp(vx + vw, 0, 2400), ey = clamp(vy + vh, 0, 1500);
  if (ex > sx && ey > sy) ctx.drawImage(worldCanvas, sx * S, sy * S, (ex - sx) * S, (ey - sy) * S, sx, sy, ex - sx, ey - sy);
  // hover glow
  if (hoverRoom && hoverRoom !== 'recepcao') {
    const r = roomRect(hoverRoom); const a = .55 + .25 * Math.sin(tick * 4);
    ctx.save(); ctx.shadowColor = 'rgba(255,200,60,.9)'; ctx.shadowBlur = 30; ctx.strokeStyle = `rgba(255,201,58,${a})`; ctx.lineWidth = 3;
    rr(ctx, r.x - 7, r.y - 7, r.w + 14, r.h + 14, 22); ctx.stroke(); ctx.restore();
    ctx.fillStyle = 'rgba(255,200,60,.04)'; rr(ctx, r.x, r.y, r.w, r.h, 18); ctx.fill();
  }
  // locked door pulse
  for (const d of DOORS) if (d.locked && !canAccess(d.room)) {
    const cx = d.x + d.w / 2, cy = d.y + d.h / 2; const a = .25 + .2 * Math.sin(tick * 3);
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 40); g.addColorStop(0, `rgba(255,190,40,${a})`); g.addColorStop(1, 'rgba(255,190,40,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - 40, cy - 40, 80, 80);
  }
  // unlocked doors
  for (const d of DOORS) if (d.locked && canAccess(d.room)) {
    const cx = d.x + d.w / 2, cy = d.y + d.h / 2;
    ctx.fillStyle = '#121115'; ctx.fillRect(d.x, d.y, d.w, d.h); ctx.beginPath(); ctx.arc(cx, cy, 19, 0, 7); ctx.fill();
    ctx.save(); ctx.shadowColor = '#34D399'; ctx.shadowBlur = 12; ctx.fillStyle = '#34D399'; rr(ctx, d.x + 4, cy - 3, d.w - 8, 6, 3); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#1b1720'; ctx.strokeStyle = '#34D399'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 15, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#34D399'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(cx - 5, cy - 1); ctx.lineTo(cx - 5, cy - 5); ctx.arc(cx, cy - 5, 5, Math.PI, 0); ctx.stroke(); ctx.fillStyle = '#34D399'; rr(ctx, cx - 7, cy - 1, 14, 10, 3); ctx.fill();
  }
  // path
  if (path.length) {
    ctx.save(); ctx.strokeStyle = 'rgba(255,201,58,.75)'; ctx.lineWidth = 2.4; ctx.setLineDash([3, 8]); ctx.lineDashOffset = -tick * 30;
    ctx.beginPath(); ctx.moveTo(me.x, me.y + 18); path.forEach((p) => ctx.lineTo(p.x, p.y + 18)); ctx.stroke(); ctx.setLineDash([]);
    const g = path[path.length - 1]; ctx.beginPath(); ctx.arc(g.x, g.y + 18, 7 + Math.sin(tick * 6), 0, 7); ctx.stroke(); ctx.restore();
  }
  // proximity ring
  if (net.peerCount() && ROOM_META[me.room].mode === 'prox') {
    ctx.save(); ctx.strokeStyle = 'rgba(255,200,60,.35)'; ctx.fillStyle = 'rgba(255,200,60,.035)'; ctx.setLineDash([5, 7]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(me.x, me.y + 18, PROX_R, PROX_R * .62, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  // avatars
  const list = [...others.values(), me].filter((p) => p.av).sort((a, b) => a.y - b.y);
  for (const p of list) drawAvatar(p);
  ctx.restore();
  placeOverlay();
  drawMini();
}
function drawAvatar(p) {
  const isMe = p === me, tk = talking.has(isMe ? me.uid : p.uid);
  const bob = p.moving ? Math.abs(Math.sin(tick * 11 + (p.x % 7))) * 3 : Math.sin(tick * 2 + (p.x % 5)) * .6;
  if (isMe) { const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 46); g.addColorStop(0, 'rgba(255,201,58,.35)'); g.addColorStop(1, 'rgba(255,201,58,0)'); ctx.fillStyle = g; ctx.fillRect(p.x - 46, p.y - 46, 92, 92); }
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 22, 17 - bob, 5.5, 0, 0, 7); ctx.fill();
  if (isMe || tk) { ctx.strokeStyle = tk ? `rgba(52,211,153,${.6 + .4 * Math.sin(tick * 10)})` : '#FFC93A'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(p.x, p.y + 22, 24, 7.5, 0, 0, 7); ctx.stroke(); }
  const im = avatarImg(p.av); if (im.complete && im.naturalWidth) ctx.drawImage(im, p.x - 32, p.y - 36 - bob, 64, 64);
}
function placeOverlay() {
  for (const r of ROOMS) { const [x, y] = w2s(r.x + 24, r.y - 20); labelEls[r.id].style.transform = `translate(${x}px,${y}px) scale(${clamp(cam.z, .8, 1)})`; }
  { const [x, y] = w2s(700, 622); labelEls.recepcao.style.transform = `translate(${x}px,${y}px) scale(${clamp(cam.z, .8, 1)})`; }
  const now = performance.now();
  const seen = new Set();
  for (const p of [me, ...others.values()]) {
    if (!p.av || !p.uid) continue; seen.add(p.uid);
    const n = nameEl(p.uid); const [x, y] = w2s(p.x, p.y + 28);
    const html = `<i></i>${esc(p.name)}${p.mic ? '' : ' <span style="opacity:.55">🔇</span>'}`;
    if (n.el._h !== html) { n.el.innerHTML = html; n.el._h = html; }
    n.el.classList.toggle('me', p === me); n.el.classList.toggle('talk', talking.has(p.uid));
    n.el.style.left = x + 'px'; n.el.style.top = y + 'px';
    if (n.bubble) { const [bx, by] = w2s(p.x, p.y - 44); n.bubble.style.left = bx + 'px'; n.bubble.style.top = by + 'px'; if (now > n.bubbleT) { n.bubble.remove(); n.bubble = null; } }
    if (n.emojis) n.emojis = n.emojis.filter((e) => { if (now > e.t) { e.el.remove(); return false; } const [ex, ey] = w2s(p.x + e.dx, p.y - 40); e.el.style.left = ex + 'px'; e.el.style.top = ey + 'px'; return true; });
  }
  for (const [uid, n] of nameEls) if (!seen.has(uid)) { n.el.remove(); n.bubble?.remove(); n.emojis?.forEach((e) => e.el.remove()); nameEls.delete(uid); }
  // tooltip
  const tip = $('tipEl');
  if (hoverRoom && mouse.in && !hoverRoom.startsWith('recepcao')) {
    const m = ROOM_META[hoverRoom]; const n = [...others.values()].filter((o) => o.room === hoverRoom); if (me.room === hoverRoom) n.unshift({ name: 'você' });
    const who = n.length ? n.slice(0, 3).map((o) => esc(o.name)).join(', ') + (n.length > 3 ? '…' : '') : 'ninguém por lá';
    const state = m.locked && !access.has(hoverRoom) ? '🔒 precisa de senha' : (me.room === hoverRoom ? 'você está aqui' : 'clique para ir');
    const html = `<b>${m.icon} ${esc(m.name)}</b><span>${n.length} ${n.length === 1 ? 'pessoa' : 'pessoas'} · ${who}</span>${me.room === hoverRoom ? '' : `<div class="go">${state === 'clique para ir' ? 'Clique para ir →' : state}</div>`}`;
    if (tip._h !== html) { tip.innerHTML = html; tip._h = html; }
    tip.style.display = 'block'; tip.style.left = clamp(mouse.x + 18, 10, innerWidth - 240) + 'px'; tip.style.top = clamp(mouse.y + 18, 60, innerHeight - 140) + 'px';
  } else tip.style.display = 'none';
}
function drawMini() {
  const m = $('mini'), c = m.getContext('2d'), s = 300 / 2400;
  c.clearRect(0, 0, 300, 188);
  c.fillStyle = 'rgba(255,255,255,.05)'; rr(c, 40 * s, 640 * s, 2320 * s, 250 * s, 4); c.fill();
  for (const r of ROOMS) { c.fillStyle = r.id === me.room ? 'rgba(255,201,58,.3)' : 'rgba(255,255,255,.08)'; c.strokeStyle = r.id === me.room ? '#FFC93A' : 'rgba(255,255,255,.2)'; c.lineWidth = 1.5; rr(c, r.x * s, r.y * s, r.w * s, r.h * s, 5); c.fill(); c.stroke(); }
  for (const o of others.values()) { c.fillStyle = '#7DD3FC'; c.beginPath(); c.arc(o.x * s, o.y * s, 3.5, 0, 7); c.fill(); }
  c.fillStyle = '#FFC93A'; c.beginPath(); c.arc(me.x * s, me.y * s, 5, 0, 7); c.fill();
  const vw = innerWidth / cam.z, vh = innerHeight / cam.z; c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.strokeRect((cam.x - vw / 2) * s, (cam.y - vh / 2) * s, vw * s, vh * s);
}

// ---------------- input ----------------
const typing = () => ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeAll(); return; }
  if (typing() || $('game').classList.contains('hidden')) return;
  const k = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { keys.add(k); e.preventDefault(); }
  if (k === 'enter') { openPanel('chatPanel'); $('chatInput').focus(); e.preventDefault(); }
  if (k === 'm') { autoMic = false; media.toggleMic(); } if (k === 'v') media.toggleCam();
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());
cv.addEventListener('mousemove', (e) => {
  mouse = { x: e.clientX, y: e.clientY, in: true }; const [x, y] = s2w(e.clientX, e.clientY);
  let h = null; for (const r of ROOMS) if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) h = r.id; hoverRoom = h;
});
cv.addEventListener('mouseleave', () => { mouse.in = false; hoverRoom = null; });
cv.addEventListener('click', (e) => {
  const [x, y] = s2w(e.clientX, e.clientY);
  // clicked person?
  for (const o of others.values()) if (Math.hypot(o.x - x, o.y - y) < 26) { goTo(o.x + (me.x < o.x ? -40 : 40), o.y); return; }
  goTo(x, y - FEET.dy);
});
cv.addEventListener('wheel', (e) => { e.preventDefault(); cam.userZ = clamp((cam.userZ || 1) * (e.deltaY > 0 ? .92 : 1.08), .6, 1.6); resize(); }, { passive: false });
$('mini').addEventListener('click', (e) => { const r = e.target.getBoundingClientRect(); goTo((e.clientX - r.left) / r.width * 2400, (e.clientY - r.top) / r.height * 1500 - FEET.dy); });

// ---------------- panels / toasts ----------------
function openPanel(id) { ['chatPanel', 'peoplePanel'].forEach((p) => $(p).classList.toggle('hidden', p !== id)); if (id === 'chatPanel') { unread = 0; updBadge(); scrollMsgs(); } if (id === 'peoplePanel') renderPeople(); }
function closeAll() { ['chatPanel', 'peoplePanel', 'reactBar'].forEach((p) => $(p).classList.add('hidden')); if (!$('pinModal').classList.contains('hidden')) closePin(); $('viewer').classList.add('hidden'); document.activeElement?.blur?.(); }
document.addEventListener('click', (e) => { const c = e.target.closest('[data-close]'); if (c) { $(c.dataset.close).classList.add('hidden'); if (c.dataset.close === 'viewer') $('viewerVid').srcObject = null; } });
function toast(html, opts = {}) {
  const el = document.createElement('div'); el.className = 'toast glass'; el.innerHTML = html; $('toasts').appendChild(el);
  if (opts.action) { const b = document.createElement('button'); b.textContent = opts.action; b.onclick = () => { opts.onAction(); el.remove(); }; el.appendChild(b); }
  setTimeout(() => el.remove(), opts.ms || 4500); return el;
}

// ---------------- room change ----------------
function onRoomChange() {
  const m = ROOM_META[me.room];
  $('whereTxt').innerHTML = `Você está em <b>${esc(m.name)}</b>`;
  refreshLabels(); net.trackSoon(); net.syncRoomChannel();
  // microfone automático: entrou numa sala, liga; voltou para a Recepção, desliga se foi ligado automaticamente
  if (me.room !== 'recepcao') { if (!me.mic) { autoMic = true; media.setMic(true).then(() => { if (me.mic) toast(`🎙️ Microfone ligado · <b>${esc(m.name)}</b>. Aperte <b>M</b> para desligar.`, { ms: 3500 }); }); } }
  else if (autoMic && me.mic) { autoMic = false; media.setMic(false); }
}
let autoMic = false;

// ---------------- PIN ----------------
let pinRoom = null, lastBump = 0;
function bumpDoor(d) { if (performance.now() - lastBump < 1500 || !$('pinModal').classList.contains('hidden')) return; lastBump = performance.now(); keys.clear(); openPin(d.room); }
function openPin(room) {
  if (canAccess(room)) return; pinRoom = room; $('pinTitle').textContent = roomName(room); $('pinErr').textContent = '';
  const box = $('pins'); box.innerHTML = '';
  for (let i = 0; i < 4; i++) { const inp = document.createElement('input'); inp.inputMode = 'numeric'; inp.maxLength = 1; inp.type = 'password'; box.appendChild(inp); }
  const ins = [...box.children];
  ins.forEach((inp, i) => {
    inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, ''); if (inp.value && i < 3) ins[i + 1].focus(); if (ins.every((x) => x.value)) submitPin(); });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Backspace' && !inp.value && i) ins[i - 1].focus(); });
  });
  $('pinModal').classList.remove('hidden'); setTimeout(() => ins[0].focus(), 50);
}
function closePin() { $('pinModal').classList.add('hidden'); pinRoom = null; }
async function submitPin() {
  const ins = [...$('pins').children]; const pin = ins.map((x) => x.value).join(''); if (pin.length < 4 || !pinRoom) return;
  $('pinGo').disabled = true;
  const res = await net.enterRoom(pinRoom, pin); $('pinGo').disabled = false;
  if (res === 'ok') { const r = pinRoom; closePin(); grantAccess(r); toast(`🔓 Bem-vindo à <b>${esc(roomName(r))}</b>`); walkInto(r); }
  else { ins.forEach((x) => { x.value = ''; x.classList.add('err'); setTimeout(() => x.classList.remove('err'), 400); }); ins[0].focus(); $('pinErr').textContent = res === 'rate' ? 'Muitas tentativas. Espere alguns minutos.' : 'Senha incorreta.'; }
}
function grantAccess(r) { access.add(r); buildGrid(); refreshLabels(); }
function walkInto(r) { const R = roomRect(r); goTo(R.x + R.w / 2, R.y + R.h / 2 + 40); }
$('pinGo').onclick = submitPin; $('pinCancel').onclick = closePin;
$('pinKnock').onclick = () => { if (!pinRoom) return; const inside = [...others.values()].filter((o) => o.room === pinRoom); if (!inside.length) { $('pinErr').textContent = 'Não tem ninguém na sala agora.'; return; } net.send('knock', { room: pinRoom, u: me.uid, name: me.name }); $('pinErr').textContent = ''; toast(`🚪 Você bateu na porta da <b>${esc(roomName(pinRoom))}</b>. Aguarde alguém abrir.`); closePin(); };

// ---------------- chat ----------------
let unread = 0;
function updBadge() { $('chatBadge').textContent = unread; $('chatBadge').classList.toggle('hidden', !unread); }
function scrollMsgs() { const m = $('msgs'); m.scrollTop = m.scrollHeight; }
function addMsg(m, live) {
  const el = document.createElement('div'); el.className = 'msg';
  const t = new Date(m.created_at || Date.now()); el.innerHTML = `<b>${esc(m.name)}</b><small>${t.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</small><p>${esc(m.body)}</p>`;
  $('msgs').appendChild(el); scrollMsgs();
  if (live) {
    if ($('chatPanel').classList.contains('hidden') && m.uid !== me.uid) { unread++; updBadge(); }
    const n = nameEl(m.uid); n.bubble?.remove(); const b = document.createElement('div'); b.className = 'bubble glass'; b.textContent = m.body.length > 90 ? m.body.slice(0, 90) + '…' : m.body; overlay.appendChild(b); n.bubble = b; n.bubbleT = performance.now() + 6000;
  }
}
$('chatForm').addEventListener('submit', (e) => { e.preventDefault(); const v = $('chatInput').value.trim(); if (!v) return; $('chatInput').value = ''; net.sendChat(v); });
$('bChat').onclick = () => $('chatPanel').classList.contains('hidden') ? (openPanel('chatPanel'), $('chatInput').focus()) : $('chatPanel').classList.add('hidden');

// ---------------- reactions ----------------
const EMOJIS = ['👍', '👏', '😂', '❤️', '🔥', '🎉', '👋', '🤔'];
$('reactBar').innerHTML = EMOJIS.map((e) => `<button>${e}</button>`).join('');
$('reactBar').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; showEmoji(me.uid, b.textContent); net.send('react', { u: me.uid, e: b.textContent }); });
$('bReact').onclick = () => $('reactBar').classList.toggle('hidden');
function showEmoji(uid, em) { const n = nameEl(uid); const el = document.createElement('div'); el.className = 'emoji'; el.textContent = em; overlay.appendChild(el); (n.emojis ||= []).push({ el, t: performance.now() + 2000, dx: (Math.random() - .5) * 24 }); }

// ---------------- people ----------------
function renderPeople() {
  const all = [me, ...others.values()];
  $('plist').innerHTML = all.map((p) => `<div class="pi"><div class="av"><img src="${avatarURL(p.av || randAv())}"></div><div class="meta">${esc(p.name)}${p === me ? ' (você)' : ''}<small>${esc(roomName(p.room))}</small></div><div class="st"><svg class="${p.mic ? 'on' : ''}"><use href="#i-${p.mic ? 'mic' : 'micoff'}"/></svg><svg class="${p.cam ? 'on' : ''}"><use href="#i-${p.cam ? 'cam' : 'camoff'}"/></svg></div></div>`).join('');
}
function renderOnline() {
  const all = [me, ...others.values()];
  $('onlineCount').textContent = `${all.length} online`;
  $('onlineStack').innerHTML = all.slice(0, 4).map((p) => `<div class="av"><img src="${avatarURL(p.av || randAv())}"></div>`).join('') + (all.length > 4 ? `<div class="av" style="background:#7C3AED">+${all.length - 4}</div>` : '');
  if (!$('peoplePanel').classList.contains('hidden')) renderPeople();
}
$('bPeople').onclick = () => $('peoplePanel').classList.contains('hidden') ? openPanel('peoplePanel') : $('peoplePanel').classList.add('hidden');
$('onlineBtn').onclick = $('bPeople').onclick;

// ---------------- avatar builder ----------------
let draftAv = null;
function openBuilder(fromGame) {
  draftAv = { ...(me.av || randAv()) }; $('bName').value = me.name;
  const sw = (box, arr, key, render) => { $(box).innerHTML = arr.map((v, i) => render(v, i)).join(''); [...$(box).children].forEach((el, i) => el.onclick = () => { draftAv[key] = i; paintBuilder(); }); };
  sw('sSkin', SKINS, 'skin', (v) => `<div class="sw" style="background:linear-gradient(135deg,${v[0]},${v[1]})"></div>`);
  sw('sHairStyle', HSTYLES, 'hs', (v) => `<div class="sw txt">${v}</div>`);
  sw('sHair', HAIRS, 'hair', (v) => `<div class="sw" style="background:${v}"></div>`);
  sw('sShirt', SHIRTS, 'shirt', (v) => `<div class="sw" style="background:${v}"></div>`);
  paintBuilder(); $('builder').classList.remove('hidden'); $('builder').style.zIndex = fromGame ? 45 : 5;
  $('builder').style.background = fromGame ? 'rgba(5,4,8,.6)' : '';
}
function paintBuilder() {
  $('avPreview').src = avatarURL(draftAv);
  [['sSkin', 'skin'], ['sHairStyle', 'hs'], ['sHair', 'hair'], ['sShirt', 'shirt']].forEach(([b, k]) => [...$(b).children].forEach((el, i) => el.classList.toggle('on', i === draftAv[k])));
}
$('builderGo').onclick = () => {
  const n = $('bName').value.trim().slice(0, 24); if (!n) { $('bName').focus(); return; }
  me.name = n; me.av = { ...draftAv }; localStorage.setItem('sc_profile', JSON.stringify({ name: me.name, av: me.av }));
  $('builder').classList.add('hidden');
  if ($('game').classList.contains('hidden')) startGame(); else { net.trackSoon(true); renderOnline(); }
};
$('editAvatar').onclick = () => openBuilder(true);

// ---------------- admin ----------------
let adminPw = '';
$('openAdmin').onclick = () => { $('adminModal').classList.remove('hidden'); $('adminLogin').classList.remove('hidden'); $('adminBody').classList.add('hidden'); $('adminPw').value = ''; $('adminErr').textContent = ''; setTimeout(() => $('adminPw').focus(), 50); };
$('adminEnter').onclick = async () => {
  adminPw = $('adminPw').value; const ok = await net.rpc('admin_check', { p_admin: adminPw });
  if (ok !== true) { $('adminErr').textContent = 'Senha de admin incorreta (ou muitas tentativas).'; return; }
  $('adminLogin').classList.add('hidden'); $('adminBody').classList.remove('hidden'); $('adminMsg').textContent = '';
  $('adminRooms').innerHTML = ROOM_IDS.filter((id) => ROOM_META[id].locked).map((id) => `<div class="arow" data-room="${id}"><input class="rn" value="${esc(ROOM_META[id].name)}" maxlength="40"><input class="pin" inputmode="numeric" maxlength="4" placeholder="Nova senha (4 números)"><button class="ghost sm">Salvar</button></div>`).join('');
  [...$('adminRooms').children].forEach((row) => row.querySelector('button').onclick = async () => {
    const id = row.dataset.room, name = row.querySelector('.rn').value.trim(), pin = row.querySelector('.pin').value.trim();
    if (pin && !/^\d{4}$/.test(pin)) { $('adminMsg').textContent = 'A senha da sala precisa ter 4 números.'; return; }
    const r = await net.rpc('admin_set_room', { p_admin: adminPw, p_room: id, p_name: name || null, p_pin: pin || null });
    $('adminMsg').textContent = r === 'ok' ? `✅ ${name} salva.${pin ? ' Quem estava dentro vai precisar da senha nova.' : ''}` : 'Não deu certo. Confira a senha de admin.';
    if (r === 'ok') { row.querySelector('.pin').value = ''; await net.loadRooms(); net.send('rooms', {}); }
  });
};
$('adminPw').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('adminEnter').click(); });
$('saveEntry').onclick = async () => { const v = $('newEntry').value.trim(); if (v.length < 6) { $('adminMsg').textContent = 'Use pelo menos 6 caracteres.'; return; } const r = await net.rpc('admin_set_entry', { p_admin: adminPw, p_new: v }); $('adminMsg').textContent = r === 'ok' ? '✅ Senha de entrada trocada.' : 'Não deu certo.'; if (r === 'ok') $('newEntry').value = ''; };
$('saveAdmin').onclick = async () => { const v = $('newAdmin').value.trim(); if (v.length < 6) { $('adminMsg').textContent = 'Use pelo menos 6 caracteres.'; return; } const r = await net.rpc('admin_set_admin', { p_admin: adminPw, p_new: v }); $('adminMsg').textContent = r === 'ok' ? '✅ Senha de admin trocada.' : 'Não deu certo.'; if (r === 'ok') { adminPw = v; $('newAdmin').value = ''; } };

// ---------------- media (WebRTC mesh) ----------------
const media = (() => {
  const local = { mic: null, cam: null, screen: null }; const ls = { cam: null, screen: null };
  const peers = new Map(); // uid -> peer
  let ac = null; const analysers = new Map();
  const ensureAC = () => (ac ||= new (window.AudioContext || window.webkitAudioContext)());
  function watchLevel(uid, stream) {
    try { const a = ensureAC(); if (a.state === 'suspended') a.resume(); const src = a.createMediaStreamSource(stream); const an = a.createAnalyser(); an.fftSize = 512; src.connect(an); analysers.set(uid, { an, buf: new Uint8Array(an.fftSize), src }); } catch (e) { }
  }
  setInterval(() => {
    const t = new Set();
    for (const [uid, { an, buf }] of analysers) { an.getByteTimeDomainData(buf); let s = 0; for (const v of buf) s += (v - 128) ** 2; const rms = Math.sqrt(s / buf.length); if (rms > 6) t.add(uid); }
    if (!me.mic) t.delete(me.uid); for (const uid of t) if (uid !== me.uid && !others.get(uid)?.mic) t.delete(uid);
    talking = t; document.querySelectorAll('.tile[data-uid]').forEach((el) => el.classList.toggle('talk', t.has(el.dataset.uid)));
  }, 150);

  async function setMic(on) { if (!!local.mic !== on) await toggleMic(); }
  async function toggleMic() {
    try {
      if (local.mic) { local.mic.stop(); local.mic = null; analysers.delete(me.uid); }
      else { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); local.mic = s.getAudioTracks()[0]; watchLevel(me.uid, new MediaStream([local.mic])); }
    } catch (e) { toast('🎤 Não consegui acessar o microfone. Libere a permissão no navegador.'); }
    me.mic = !!local.mic; applyTracks(); uiButtons(); net.trackSoon(true); renderTiles();
  }
  async function toggleCam() {
    try {
      if (local.cam) { local.cam.stop(); local.cam = null; }
      else { const s = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 24 } } }); local.cam = s.getVideoTracks()[0]; }
      ls.cam = local.cam ? new MediaStream([local.cam]) : null;
    } catch (e) { toast('📷 Não consegui acessar a câmera. Libere a permissão no navegador.'); }
    me.cam = !!local.cam; applyTracks(); uiButtons(); net.trackSoon(true); renderTiles();
  }
  async function toggleScreen() {
    try {
      if (local.screen) { local.screen.stop(); local.screen = null; ls.screen = null; }
      else { const s = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 15 }, audio: false }); local.screen = s.getVideoTracks()[0]; ls.screen = new MediaStream([local.screen]); local.screen.onended = () => { local.screen = null; ls.screen = null; me.screen = false; applyTracks(); uiButtons(); net.trackSoon(true); renderTiles(); }; }
    } catch (e) { }
    me.screen = !!local.screen; applyTracks(); uiButtons(); net.trackSoon(true); renderTiles();
  }
  function uiButtons() {
    $('bMic').className = 'btn ' + (me.mic ? 'on' : 'off'); $('bMic').innerHTML = `<svg><use href="#i-${me.mic ? 'mic' : 'micoff'}"/></svg>`;
    $('bCam').className = 'btn ' + (me.cam ? 'on' : 'off'); $('bCam').innerHTML = `<svg><use href="#i-${me.cam ? 'cam' : 'camoff'}"/></svg>`;
    $('bScreen').className = 'btn ' + (me.screen ? 'on' : '');
  }
  function applyTracks() { for (const p of peers.values()) setSenders(p); }
  function setSenders(p) { const t = p.pc.getTransceivers(); if (t.length < 3) return; t[0].sender.replaceTrack(local.mic).catch(() => { }); t[1].sender.replaceTrack(local.cam).catch(() => { }); t[2].sender.replaceTrack(local.screen).catch(() => { }); }

  function makePeer(uid, initiator) {
    const pc = new RTCPeerConnection({ iceServers: ICE });
    const p = { uid, pc, initiator, created: performance.now(), pendingIce: [], streams: {}, audio: new Audio(), connected: false };
    p.audio.autoplay = true;
    pc.onicecandidate = (e) => { if (e.candidate) net.signal(uid, { ice: e.candidate.toJSON() }); };
    pc.ontrack = (e) => {
      const idx = pc.getTransceivers().indexOf(e.transceiver); const st = new MediaStream([e.track]);
      if (idx === 0) { p.streams.audio = st; p.audio.srcObject = st; p.audio.play().catch(() => { }); watchLevel(uid, st); }
      if (idx === 1) p.streams.cam = st; if (idx === 2) p.streams.screen = st;
      renderTiles();
    };
    pc.onconnectionstatechange = () => { p.connected = pc.connectionState === 'connected'; if (['failed', 'closed'].includes(pc.connectionState)) closePeer(uid); renderTiles(); };
    peers.set(uid, p); return p;
  }
  async function connect(uid) {
    const p = makePeer(uid, true);
    ['audio', 'video', 'video'].forEach((k) => p.pc.addTransceiver(k, { direction: 'sendrecv' }));
    setSenders(p);
    await p.pc.setLocalDescription(await p.pc.createOffer());
    net.signal(uid, { sdp: p.pc.localDescription.toJSON() });
  }
  async function onSignal(from, data) {
    let p = peers.get(from);
    if (data.bye) { closePeer(from, true); return; }
    if (data.sdp) {
      if (data.sdp.type === 'offer') {
        if (!shouldConnect(from, true)) return;
        if (p) closePeer(from, true);
        p = makePeer(from, false);
        await p.pc.setRemoteDescription(data.sdp);
        p.pc.getTransceivers().forEach((t) => t.direction = 'sendrecv'); setSenders(p);
        await p.pc.setLocalDescription(await p.pc.createAnswer());
        net.signal(from, { sdp: p.pc.localDescription.toJSON() });
      } else if (p && data.sdp.type === 'answer' && p.pc.signalingState === 'have-local-offer') await p.pc.setRemoteDescription(data.sdp);
      if (p) { for (const c of p.pendingIce) await p.pc.addIceCandidate(c).catch(() => { }); p.pendingIce = []; }
    } else if (data.ice && p) {
      if (p.pc.remoteDescription) await p.pc.addIceCandidate(data.ice).catch(() => { }); else p.pendingIce.push(data.ice);
    }
  }
  function closePeer(uid, silent) {
    const p = peers.get(uid); if (!p) return; peers.delete(uid);
    try { p.pc.close(); } catch (e) { } p.audio.srcObject = null; analysers.delete(uid);
    if (!silent) net.signal(uid, { bye: 1 }); renderTiles();
  }
  function shouldConnect(uid, lenient) {
    const o = others.get(uid); if (!o || !o.room || o.room !== me.room) return false;
    if (ROOM_META[me.room].mode === 'room') return true;
    return dist(me, o) < (lenient || peers.has(uid) ? PROX_KEEP + 40 : PROX_R);
  }
  setInterval(() => {
    if (!me.uid) return;
    for (const o of others.values()) {
      const want = shouldConnect(o.uid), p = peers.get(o.uid);
      if (want && !p && me.uid < o.uid) connect(o.uid).catch(() => { });
      if (p && !want) closePeer(o.uid);
      if (p && p.initiator && !p.connected && performance.now() - p.created > 9000) { closePeer(o.uid, true); }
    }
    for (const uid of peers.keys()) if (!others.has(uid)) closePeer(uid, true);
    // distance volume
    for (const p of peers.values()) { const o = others.get(p.uid); if (!o) continue; p.audio.volume = ROOM_META[me.room].mode === 'room' ? 1 : clamp(1 - (dist(me, o) - 90) / 200, .15, 1); }
  }, 400);

  // tiles
  const tileEls = new Map();
  function tile(key, { uid, name, stream, video, av, mic, screen }) {
    let el = tileEls.get(key);
    if (!el) {
      el = document.createElement('div'); el.className = 'tile glass' + (screen ? ' screen' : ''); el.dataset.uid = uid;
      el.innerHTML = `<div class="ph"><img></div><video autoplay playsinline muted></video><div class="t"></div>`; $('tiles').appendChild(el); tileEls.set(key, el);
      if (screen) el.onclick = () => { $('viewerVid').srcObject = el.querySelector('video').srcObject; $('viewerLbl').textContent = `Tela de ${name}`; $('viewer').classList.remove('hidden'); };
    }
    const v = el.querySelector('video'); if (v.srcObject !== (video ? stream : null)) v.srcObject = video ? stream : null;
    v.style.display = video ? 'block' : 'none'; el.querySelector('.ph').style.display = video ? 'none' : 'grid';
    const img = el.querySelector('.ph img'), src = avatarURL(av || randAv()); if (img._s !== src) { img.src = src; img._s = src; }
    el.querySelector('.t').innerHTML = screen ? `🖥️ Tela de ${esc(name)}` : `<svg><use href="#i-${mic ? 'mic' : 'micoff'}"/></svg>${esc(name)}`;
    el._seen = true;
  }
  function renderTiles() {
    tileEls.forEach((el) => el._seen = false);
    const any = peers.size > 0;
    if (any || me.cam || me.screen) {
      tile('me', { uid: me.uid, name: 'Você', stream: ls.cam, video: !!local.cam, av: me.av, mic: me.mic });
      if (local.screen) tile('me-s', { uid: me.uid, name: 'você', stream: ls.screen, video: true, screen: true });
    }
    for (const p of peers.values()) {
      const o = others.get(p.uid); if (!o) continue;
      tile(p.uid, { uid: p.uid, name: o.name, stream: p.streams.cam, video: !!(o.cam && p.streams.cam), av: o.av, mic: o.mic });
      if (o.screen && p.streams.screen) tile(p.uid + '-s', { uid: p.uid, name: o.name, stream: p.streams.screen, video: true, screen: true });
    }
    tileEls.forEach((el, k) => { if (!el._seen) { el.remove(); tileEls.delete(k); } });
  }
  function stopAll() { Object.values(local).forEach((t) => t?.stop()); for (const uid of [...peers.keys()]) closePeer(uid); }
  return { setMic, toggleMic, toggleCam, toggleScreen, onSignal, renderTiles, uiButtons, stopAll, peerCount: () => peers.size, closePeer };
})();
$('bMic').onclick = () => { autoMic = false; media.toggleMic(); }; $('bCam').onclick = () => media.toggleCam(); $('bScreen').onclick = () => media.toggleScreen();

// ---------------- network ----------------
const net = (() => {
  let lastPos = 0, lastTrack = 0, trackDirty = false, sentX = 0, sentY = 0;
  const presence = () => ({ uid: me.uid, name: me.name, av: me.av, x: Math.round(me.x), y: Math.round(me.y), room: me.room, mic: me.mic, cam: me.cam, screen: me.screen });
  function send(event, payload) { if (OFFLINE || !office) return; office.send({ type: 'broadcast', event, payload }); }
  function signal(to, data) {
    if (OFFLINE) return; const o = others.get(to);
    const viaRoom = roomCh && ROOM_META[me.room].locked && o?.room === me.room;
    (viaRoom ? roomCh : office)?.send({ type: 'broadcast', event: 'signal', payload: { from: me.uid, to, data } });
  }
  function handleSignal(payload, via) {
    if (payload.to !== me.uid) return;
    const inLocked = ROOM_META[me.room].locked;
    if (inLocked && via !== 'room') return; if (!inLocked && via !== 'office') return;
    media.onSignal(payload.from, payload.data).catch((e) => console.warn(e));
  }
  function upsert(meta) {
    if (!meta?.uid || meta.uid === me.uid) return;
    let o = others.get(meta.uid); const isNew = !o;
    if (!o) { o = { uid: meta.uid, x: meta.x, y: meta.y, tx: meta.x, ty: meta.y }; others.set(meta.uid, o); }
    const prevCam = o.cam, prevScreen = o.screen, prevMic = o.mic;
    Object.assign(o, { name: meta.name, av: meta.av, room: meta.room, mic: meta.mic, cam: meta.cam, screen: meta.screen });
    if (isNew) { o.x = o.tx = meta.x; o.y = o.ty = meta.y; }
    if (prevCam !== o.cam || prevScreen !== o.screen || prevMic !== o.mic) media.renderTiles();
    return isNew;
  }
  async function start() {
    if (OFFLINE) { me.uid = 'me-offline'; return; }
    await sb.realtime.setAuth((await sb.auth.getSession()).data.session.access_token);
    office = sb.channel('office', { config: { private: true, broadcast: { self: false }, presence: { key: me.uid } } });
    office.on('presence', { event: 'sync' }, () => {
      const st = office.presenceState(); const seen = new Set();
      for (const k in st) { const m = st[k][st[k].length - 1]; if (!m?.uid || m.uid === me.uid) continue; seen.add(m.uid); upsert(m); }
      for (const uid of [...others.keys()]) if (!seen.has(uid)) { others.delete(uid); media.closePeer(uid, true); }
      renderOnline(); refreshLabels();
    });
    office.on('presence', { event: 'join' }, ({ newPresences }) => { for (const m of newPresences) if (m.uid !== me.uid && !others.has(m.uid)) toast(`👋 <b>${esc(m.name)}</b> entrou no escritório`, { ms: 3000 }); });
    office.on('broadcast', { event: 'pos' }, ({ payload: p }) => { const o = others.get(p.u); if (!o) return; o.tx = p.x; o.ty = p.y; if (o.room !== p.r) { o.room = p.r; refreshLabels(); } });
    office.on('broadcast', { event: 'chat' }, ({ payload }) => addMsg(payload, true));
    office.on('broadcast', { event: 'react' }, ({ payload }) => showEmoji(payload.u, payload.e));
    office.on('broadcast', { event: 'signal' }, ({ payload }) => handleSignal(payload, 'office'));
    office.on('broadcast', { event: 'rooms' }, () => loadRooms());
    office.on('broadcast', { event: 'knock' }, ({ payload }) => {
      if (me.room !== payload.room) return;
      toast(`🚪 <b>${esc(payload.name)}</b> está batendo na porta`, { action: 'Deixar entrar', ms: 15000, onAction: async () => { const r = await rpc('admit_to_room', { p_room: payload.room, p_uid: payload.u }); if (r === 'ok') send('admitted', { u: payload.u, room: payload.room, by: me.name }); } });
    });
    office.on('broadcast', { event: 'admitted' }, async ({ payload }) => { if (payload.u !== me.uid) return; await loadAccess(); toast(`🔓 <b>${esc(payload.by)}</b> abriu a porta da ${esc(roomName(payload.room))}`); walkInto(payload.room); });
    office.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') { await office.track(presence()); lastTrack = performance.now(); }
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') toast('⚠️ Conexão instável. Tentando reconectar…', { ms: 3000 });
    });
    sb.auth.onAuthStateChange((_e, s) => { if (s?.access_token) sb.realtime.setAuth(s.access_token); });
  }
  function syncRoomChannel() {
    if (OFFLINE) return;
    const want = ROOM_META[me.room].locked && access.has(me.room) ? me.room : null;
    if (want === roomChId) return;
    if (roomCh) { sb.removeChannel(roomCh); roomCh = null; roomChId = null; }
    if (want) {
      roomChId = want; roomCh = sb.channel('room:' + want, { config: { private: true, broadcast: { self: false } } });
      roomCh.on('broadcast', { event: 'signal' }, ({ payload }) => handleSignal(payload, 'room'));
      roomCh.subscribe();
    }
  }
  function trackSoon(force) { trackDirty = true; if (force) lastTrack = 0; }
  function tickNet() {
    if (OFFLINE || !office) return;
    const now = performance.now();
    if (now - lastPos > 80 && (Math.abs(me.x - sentX) > .5 || Math.abs(me.y - sentY) > .5)) { lastPos = now; sentX = me.x; sentY = me.y; send('pos', { u: me.uid, x: Math.round(me.x), y: Math.round(me.y), r: me.room }); trackDirty = trackDirty || false; }
    if ((trackDirty && now - lastTrack > 300) || now - lastTrack > 4000) { lastTrack = now; trackDirty = false; office.track(presence()).catch(() => { }); }
  }
  async function rpc(fn, args) { if (OFFLINE) return 'ok'; const { data, error } = await sb.rpc(fn, args); if (error) { console.warn(error); return null; } return data; }
  async function enterRoom(room, pin) { return await rpc('enter_room', { p_room: room, p_pw: pin }); }
  async function loadAccess() {
    if (OFFLINE) return; const { data } = await sb.from('room_access').select('room_id,expires_at').gt('expires_at', new Date().toISOString());
    access.clear(); (data || []).forEach((r) => access.add(r.room_id)); buildGrid(); refreshLabels(); syncRoomChannel();
  }
  async function loadRooms() {
    if (OFFLINE) return; const { data } = await sb.from('rooms').select('id,name,locked');
    (data || []).forEach((r) => { if (ROOM_META[r.id]) { ROOM_META[r.id].name = r.name; } }); refreshLabels(); onRoomChange();
    await loadAccess();
  }
  async function loadChat() {
    if (OFFLINE) return; const { data } = await sb.from('chat_messages').select('uid,name,body,created_at').order('created_at', { ascending: false }).limit(60);
    (data || []).reverse().forEach((m) => addMsg(m, false));
  }
  async function sendChat(body) {
    const m = { uid: me.uid, name: me.name, body, created_at: new Date().toISOString() };
    addMsg(m, true); send('chat', m);
    if (!OFFLINE) { const { error } = await sb.from('chat_messages').insert({ uid: me.uid, name: me.name, body }); if (error) console.warn(error); }
  }
  function leave() { try { office?.untrack(); } catch (e) { } media.stopAll(); if (sb) sb.removeAllChannels(); }
  return { start, send, signal, tick: tickNet, trackSoon, syncRoomChannel, rpc, enterRoom, loadAccess, loadRooms, loadChat, sendChat, leave, peerCount: () => media.peerCount() };
})();

// ---------------- flow ----------------
$('bLeave').onclick = () => { net.leave(); $('game').classList.add('hidden'); $('left').classList.remove('hidden'); };
addEventListener('beforeunload', () => net.leave());

async function startGame() {
  $('entry').classList.add('hidden'); $('builder').classList.add('hidden'); $('game').classList.remove('hidden');
  const tip = document.createElement('div'); tip.id = 'tipEl'; tip.className = 'tip glass'; tip.style.display = 'none'; $('game').appendChild(tip);
  resize(); makeLabels();
  // spawn in the lobby near the logo
  for (let i = 0; i < 40; i++) { const x = 1100 + Math.random() * 200, y = 850 + Math.random() * 20; if (!blockedAt(x, y)) { me.x = x; me.y = y; break; } }
  cam.x = me.x; cam.y = me.y;
  media.uiButtons(); onRoomChange();
  requestAnimationFrame((t) => { last = t; frame(t); });
  await net.start(); await net.loadRooms(); await net.loadChat(); renderOnline();
  toast('Use <b>WASD</b> ou clique no mapa para andar. Chegue perto de alguém para conversar.', { ms: 6000 });
}

async function init() {
  const worldReady = buildWorldAssets();
  const saved = JSON.parse(localStorage.getItem('sc_profile') || 'null');
  if (saved) { me.name = saved.name; me.av = saved.av; $('entryName').value = saved.name; }
  if (OFFLINE) { await worldReady; me.uid = 'me-offline'; if (!me.av) { me.name = me.name || 'Você'; openBuilder(false); $('entry').classList.add('hidden'); return; } startGame(); return; }
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  sb = createClient(SUPA_URL, SUPA_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'sc_auth' } });
  const { data: { session } } = await sb.auth.getSession();
  let member = false;
  if (session) { const { data } = await sb.rpc('is_member'); member = data === true; me.uid = session.user.id; }
  await worldReady;
  if (member && me.av) startGame();
  else if (member) { $('entry').classList.add('hidden'); openBuilder(false); }
  // else entry screen stays
}

$('entryForm').addEventListener('submit', async (e) => {
  e.preventDefault(); const name = $('entryName').value.trim(), password = $('entryPw').value;
  $('entryErr').textContent = ''; $('entryBtn').disabled = true; $('entryBtn').textContent = 'Entrando…';
  try {
    const r = await fetch(SUPA_URL + '/functions/v1/join', { method: 'POST', headers: { 'content-type': 'application/json', apikey: SUPA_KEY }, body: JSON.stringify({ name, password }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { $('entryErr').textContent = j.error === 'wrong_password' ? 'Senha incorreta.' : j.error === 'rate' ? 'Muitas tentativas. Espere 10 minutos.' : 'Não consegui entrar agora. Tente de novo.'; return; }
    const { data, error } = await sb.auth.setSession({ access_token: j.access_token, refresh_token: j.refresh_token });
    if (error) throw error; me.uid = data.session.user.id; me.name = name;
    $('entry').classList.add('hidden'); openBuilder(false);
  } catch (err) { console.error(err); $('entryErr').textContent = 'Não consegui entrar agora. Tente de novo.'; }
  finally { $('entryBtn').disabled = false; $('entryBtn').textContent = 'Entrar'; }
});

init().catch((e) => { console.error(e); $('entryErr').textContent = 'Erro ao carregar. Recarregue a página.'; });
if (OFFLINE) window.__dbg = { goTo, me, w2s, others, net, get fps() { return 0; } };
