"use strict";
// a problem in the app shows on screen (so it can be reported) instead of a button silently doing nothing
(function () { let last = 0; const show = m => { const now = Date.now(); if (now - last < 4000) return; last = now; const el = document.getElementById("toast"); if (!el) return; el.textContent = "Something went wrong: " + String(m || "unknown").slice(0, 160) + ". Please send a screenshot."; el.className = "toast err"; el.hidden = false; setTimeout(() => el.hidden = true, 9000); };
  window.addEventListener("error", e => { if (e && e.message && !/ResizeObserver|Script error/i.test(e.message)) show(e.message); });
  window.addEventListener("unhandledrejection", e => { const r = e && e.reason; show(r && r.message ? r.message : r); }); })();
/* ================= native bridge ================= */
// coming back from live camera measuring after Android closed the app: reopen the estimator that asked for it
try { const p = localStorage.getItem("sm_ar_page"); if (p && window.GPNative && window.GPNative.hasAr && window.GPNative.hasAr()) location.replace(p); } catch (e) { }
const NATIVE = !!window.GPNative;
const DESKTOP = (() => { try { return !!(window.GPNative && JSON.parse(window.GPNative.info()).desktop); } catch (e) { return false; } })();
const WEB = (() => { try { return !!(window.GPNative && JSON.parse(window.GPNative.info()).web); } catch (e) { return false; } })();
const IOS = WEB && (() => { try { return !!JSON.parse(window.GPNative.info()).ios; } catch (e) { return false; } })();
// one link for everyone: the page works out whether it's an Android phone, an iPhone or a computer
const APP_SITE = (() => { try { return (WEB && JSON.parse(window.GPNative.info()).site) || "https://falahjoon-prog.github.io/Shopmate/"; } catch (e) { return "https://falahjoon-prog.github.io/Shopmate/"; } })();
const APP_KEY = "LnmV2a_NTHxVOcipT0zy-LaTZPtJuKXt";
let cbN = 0; const cbs = {};
window.onNative = (id, json) => { const f = cbs[id]; delete cbs[id]; if (f) { let v; try { v = JSON.parse(json); } catch (e) { v = { ok: false, error: "Bad answer" }; } f(v); } };
function nat(method, payload) {
  return new Promise(res => {
    if (!NATIVE) return res({ ok: false, error: "This only works in the ShopMate AI app." });
    const id = "c" + (++cbN); cbs[id] = res;
    try { window.GPNative[method](id, JSON.stringify(payload || {})); } catch (e) { delete cbs[id]; res({ ok: false, error: String(e) }); }
  });
}
function nativeInfo() { try { return NATIVE ? JSON.parse(window.GPNative.info()) : {}; } catch (e) { return {}; } }
// owner devices: app key + this business's owner secret; people you share with: their own code
const link = () => (S.data && S.data.memberLink && S.data.memberLink.url) ? { url: S.data.memberLink.url, key: "m:" + S.data.memberLink.token } : { url: (settings().link.url || "").trim(), key: settings().link.owner ? APP_KEY + ":" + settings().link.owner : APP_KEY };
const hasLink = () => /^https:\/\/script\.google\.com\//.test(link().url);

/* ================= data (stored on this phone) ================= */
const KEY = "gp-invoices-v1";
const BIZDEF = {
  id: "", name: "", tagline: "", abn: "", phone: "", email: "", address: "", logo: "", color: "#E3A21A",
  bank: { accountName: "", bankName: "", bsb: "", accountNumber: "", payId: "", payLink: "" },
  prefix: "INV-", nextNo: 1, terms: 7, gstRegistered: false, gstMode: "inc", gstRate: 10, taxRate: 0,
  defaultNote: "Thank you for your business!", products: [], specials: [],
  aba: { apca: "", abbr: "CBA", user: "" }, cost: { ovh: "", sales: "", target: 30 }
};
const GP_PRODUCTS = [
  { id: "p1", name: "Doogh plain 375 mL", price: 0, gst: false },
  { id: "p2", name: "Doogh mint 375 mL", price: 0, gst: false },
  { id: "p3", name: "Doogh plain 2 L", price: 0, gst: false },
  { id: "p4", name: "Doogh mint 2 L", price: 0, gst: false },
  { id: "p5", name: "Saffron ice cream 200 g", price: 0, gst: false }
];
const DEF = {
  businesses: [],
  link: { url: "" },
  smsLink: true,
  quickSend: true,
  msg: {
    sendText: "Hi {name}, here's invoice {number} from {business} for {amount}, due {due}.\nView invoice: {link}\nPay to {bank}, ref {number}.\n{specials}\nThank you!",
    sendSubject: "Invoice {number} from {business}",
    sendBody: "Hi {name},\n\nPlease find attached invoice {number} for {amount}, due {due}.\n\nYou can pay by bank transfer to {bank}. Please use {number} as the reference.\n\n{specials}\n\nThank you!\n{business}",
    remindText: "Hi {name}, a friendly reminder that invoice {number} for {amount} was due on {due}.\nView invoice: {link}\nPay to {bank}, ref {number}. If you've already paid, thank you!\n{business}",
    remindSubject: "Reminder: invoice {number} from {business}",
    remindBody: "Hi {name},\n\nA friendly reminder that invoice {number} for {amount} was due on {due}. A copy is attached.\n\nYou can pay by bank transfer to {bank}, using {number} as the reference.\n\nIf you've already paid, thank you and please ignore this.\n\n{business}",
    promoText: "Hi {name}, {specials}\nOrder any time: {phone}\n{business}",
    promoSubject: "This week at {business}",
    promoBody: "Hi there,\n\n{specials}\n\nOrder any time: {phone}\n\n{business}"
  },
  optOutText: "Reply STOP to opt out.",
  optOutEmail: "Don't want these emails? Reply STOP and we'll take you off the list.",
  auto: { on: true, time: "09:00", text: true, email: true, rules: [{ n: 1, dir: "after" }] },
  ai: { provider: "cloud" },
  payroll: { payDay: 2, time: "09:00", remind: true, until: "" },
  food: { units: [{ name: "Fridge 1", cat: "cold" }, { name: "Freezer 1", cat: "frozen" }], remind: false, t1: "07:30", t2: "17:00", signer: "", until: "", seeded: false },
  rosterText: "Hi {name}, your shifts at {business} for the week of {week}:\n{shifts}\nTotal {hours} hours. Thanks!",
  payslipText: "Hi {name}, your pay for the week of {week}: {hours} hours, {gross} before tax, {net} paid to you. Payslip emailed. Thanks!\n{business}"
};
function gpBusiness() { return { ...clone(BIZDEF), id: "b1", name: "Golden Product", tagline: "Fresh milk · no milk powder · no additives · locally made", prefix: "GP-", products: clone(GP_PRODUCTS) }; }
function firstRun() {
  if (window.__demoStart) return demoRun();
  const st = clone(DEF); st.businesses = [{ ...clone(BIZDEF), id: "b1", name: "", prefix: "INV-", products: [] }];
  return { settings: st, activeBiz: "b1", customers: [], invoices: [], reminders: [], broadcasts: [], stockLog: [], bankSeen: [], staff: [], shifts: [], wagePaid: [], expenses: [], maint: [], foodLog: [], suppliers: [], orders: [], ads: [], waGroups: [], takings: [], lastBackup: null, setupNeeded: true };
}
function demoRun() {
  const now = new Date(), t = todayStr();
  const st = clone(DEF); st.businesses = [gpBusiness()];
  return {
    settings: st, activeBiz: "b1",
    customers: [{ id: "sample-cust", name: "Sample Café", phone: "", email: "", address: "", note: "Example customer so you can see how things look. Delete anytime.", sample: true, createdAt: now.toISOString() }],
    invoices: [{ id: "sample-inv", bizId: "b1", number: "SAMPLE", sample: true, customerId: "sample-cust", customer: { name: "Sample Café", phone: "", email: "", address: "" }, date: t, due: addDays(t, 7),
      lines: [{ name: "Doogh mint 2 L", qty: 6, price: 8.5, gst: false }, { name: "Doogh plain 375 mL", qty: 24, price: 2.8, gst: false }, { name: "Saffron ice cream 200 g", qty: 10, price: 6, gst: false }],
      note: "Example invoice with made-up prices. Delete it once you've set your own.", specials: [], total: 178.2, gst: 0, status: "draft", createdAt: now.toISOString(), history: [{ at: now.toISOString(), what: "Created as a sample" }] }],
    reminders: [], broadcasts: [], stockLog: [], bankSeen: [], staff: [], shifts: [], wagePaid: [], expenses: [], maint: [], foodLog: [], suppliers: [], orders: [], ads: [], waGroups: [], lastBackup: null
  };
}
const S = { staffTab: "roster", week: null, remTab: "customers", view: "invoices", filter: "all", sd: null, sdDirty: false, sheet: null, draft: null, data: null, busy: false, bd: null, rep: { tab: "sales", period: "thisMonth", basis: "invoice", from: "", to: "" } };

/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const money = n => new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(Number(n) || 0);
const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
const pad = n => String(n).padStart(4, "0");
const clone = o => JSON.parse(JSON.stringify(o));
const p2 = n => String(n).padStart(2, "0");
function todayStr(d = new Date()) { return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }
function addDays(s, n) { const d = new Date(s + "T00:00:00"); d.setDate(d.getDate() + Number(n || 0)); return todayStr(d); }
function niceDate(s) { if (!s) return ""; return new Date(s + "T00:00:00").toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" }); }
function niceDT(iso) { return new Date(iso).toLocaleString("en-AU", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); }
function localInput(d) { return todayStr(d) + "T" + p2(d.getHours()) + ":" + p2(d.getMinutes()); }
function mergeDeep(def, v) { const o = clone(def); if (!v) return o; for (const k in v) { if (v[k] && typeof v[k] === "object" && !Array.isArray(v[k]) && o[k] && typeof o[k] === "object" && !Array.isArray(o[k])) o[k] = mergeDeep(o[k], v[k]); else o[k] = v[k]; } return o; }
const D = () => S.data;
const settings = () => S.data.settings;
const bizList = () => settings().businesses;
const bizById = id => bizList().find(b => b.id === id) || bizList()[0];
const bizOf = inv => bizById(inv && inv.bizId);
const activeBiz = () => S.data.activeBiz === "all" ? null : bizById(S.data.activeBiz);
const curBiz = () => activeBiz() || bizList()[0];
const inView = inv => S.data.activeBiz === "all" || inv.bizId === S.data.activeBiz;
const multiBiz = () => bizList().length > 1;
function inkOn(hex) { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ""); if (!m) return "#1B2230"; const n = parseInt(m[1], 16), l = (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; return l < 0.55 ? "#FFFFFF" : "#1B2230"; }

function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); if (raw) { const d = JSON.parse(raw); return normalise(d); } } catch (e) {
    // never let a fresh start overwrite records that failed to open: keep the old text so it can be rescued
    try { if (raw && !localStorage.getItem(KEY + "-rescue")) localStorage.setItem(KEY + "-rescue", raw); } catch (x) { }
  }
  return firstRun();
}
function normalise(d) {
  const raw = d.settings || {};
  let biz = Array.isArray(raw.businesses) && raw.businesses.length ? raw.businesses : null;
  if (!biz) {
    // Older version: one shop stored straight in settings. Turn it into the first business.
    const b = raw.business || {};
    biz = [{ ...clone(BIZDEF), id: "b1", name: b.name || "Golden Product", tagline: b.tagline != null ? b.tagline : gpBusiness().tagline, abn: b.abn || "", phone: b.phone || "", email: b.email || "", address: b.address || "",
      bank: { ...clone(BIZDEF.bank), ...(raw.bank || {}) }, prefix: raw.prefix != null ? raw.prefix : "GP-", nextNo: raw.nextNo || 1, terms: raw.terms != null ? raw.terms : 7,
      gstRegistered: !!raw.gstRegistered, defaultNote: raw.defaultNote != null ? raw.defaultNote : BIZDEF.defaultNote,
      products: raw.products || clone(GP_PRODUCTS), specials: raw.specials || [] }];
  }
  const auto = raw.auto || {};
  if (!Array.isArray(auto.rules)) auto.rules = [{ n: Math.abs(auto.days != null ? Number(auto.days) : 1), dir: Number(auto.days) < 0 ? "before" : "after" }];
  ["business", "bank", "prefix", "nextNo", "terms", "gstRegistered", "defaultNote", "products", "specials"].forEach(k => delete raw[k]);
  delete auto.days;
  raw.auto = auto;
  d.settings = mergeDeep(DEF, raw);
  d.settings.businesses = biz.map(b => { const o = mergeDeep(BIZDEF, b); o.products = (o.products || []).map(p => ({ id: p.id || uid(), name: p.name || "", price: Number(p.price) || 0, gst: !!p.gst, track: !!p.track, stock: Number(p.stock) || 0, low: p.low != null && p.low !== "" ? Number(p.low) : 5, recipe: Array.isArray(p.recipe) ? p.recipe : [], batch: Number(p.batch) > 0 ? Number(p.batch) : 1, prepN: Number(p.prepN) || 0, prepU: p.prepU === "hours" ? "hours" : "days", shopWeek: Number(p.shopWeek) || 0 })); return o; });
  const first = d.settings.businesses[0].id;
  d.customers = d.customers || []; d.invoices = d.invoices || [];
  d.invoices.forEach(i => { if (!i.bizId || !d.settings.businesses.some(b => b.id === i.bizId)) i.bizId = first; });
  d.reminders = (d.reminders || []).filter(r => r.invoiceId); d.broadcasts = d.broadcasts || []; d.payments = d.payments || []; d.tomb = Object.fromEntries(Object.entries(d.tomb || {}).filter(([, v]) => v && Date.now() - new Date(v.at).getTime() < 90 * 864e5)); d.bin = (d.bin || []).filter(x => Date.now() - new Date(x.at).getTime() < 30 * 864e5);
  d.stockLog = d.stockLog || []; d.bankSeen = d.bankSeen || [];
  ["staff", "shifts", "wagePaid", "expenses", "maint", "foodLog", "suppliers", "orders", "ads", "waGroups", "takings"].forEach(k => { d[k] = Array.isArray(d[k]) ? d[k] : []; });
  [d.staff, d.expenses, d.maint].forEach(arr => arr.forEach(x => { if (!x.bizId || !d.settings.businesses.some(b => b.id === x.bizId)) x.bizId = first; }));
  if (d.activeBiz !== "all" && !d.settings.businesses.some(b => b.id === d.activeBiz)) d.activeBiz = first;
  return d;
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(S.data)); return true; }
  catch (e) { toast("Storage is full. Back up to Google Drive, then delete old invoices.", true); return false; }
}
function sortAll() {
  S.data.customers.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  S.data.invoices.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  S.data.reminders.sort((a, b) => (a.when || "").localeCompare(b.when || ""));
}
function saveDoc(coll, obj) { obj.updatedAt = new Date().toISOString(); const arr = S.data[coll]; const i = arr.findIndex(x => x.id === obj.id); if (i >= 0) arr[i] = obj; else arr.unshift(obj); sortAll(); persist(); renderMain(); }
function delDoc(coll, id) { S.data[coll] = S.data[coll].filter(x => x.id !== id); persist(); renderMain(); }
function saveSettings(o) { S.data.settings = clone(o); persist(); renderMain(); }

/* ================= invoice maths ================= */
/* Prices are entered either including GST ("inc") or before GST ("ex"); GST only applies when the business is registered. */
function calc(lines, biz) {
  const reg = !!(biz && biz.gstRegistered), rate = (biz && Number(biz.gstRate) >= 0 && biz.gstRate !== "" ? Number(biz.gstRate) : 10) / 100, ex = !!(biz && biz.gstMode === "ex");
  let gross = 0, taxable = 0;
  for (const l of lines || []) { const a = r2((Number(l.qty) || 0) * (Number(l.price) || 0)); gross += a; if (reg && l.gst) taxable += a; }
  gross = r2(gross); taxable = r2(taxable);
  let gst, total, subtotal, gstFree;
  if (ex) { gst = r2(taxable * rate); subtotal = gross; total = r2(gross + gst); gstFree = r2(gross - taxable); }
  else { gst = r2(taxable * rate / (1 + rate)); total = gross; subtotal = r2(total - gst); gstFree = r2(gross - taxable); }
  return { total, gst, subtotal, gstFree, mode: ex ? "ex" : "inc", rate: Math.round(rate * 1000) / 10, reg };
}
/* Same maths for a saved invoice, using the GST settings it was made with. */
function invCalc(inv) { return calc(inv.lines, { gstRegistered: inv.taxReg != null ? inv.taxReg : (Number(inv.gst) || 0) > 0, gstMode: inv.gstMode || "inc", gstRate: inv.gstRate != null ? inv.gstRate : 10 }); }
const partNote = i => (i.status !== "paid" && i.status !== "draft" && Number(i.paidAmt) > 0) ? '<span class="hint num">' + money(i.paidAmt) + " paid · " + money(invOwing(i)) + " left</span>" : "";
function statusOf(inv) {
  if (inv.status === "paid") return { k: "paid", label: "Paid", cls: "p-paid" };
  if (inv.status === "draft") return { k: "draft", label: "Not sent", cls: "p-draft" };
  if (inv.due && inv.due < todayStr()) return { k: "over", label: "Overdue", cls: "p-over" };
  return { k: "due", label: "Due " + niceDate(inv.due).replace(/ \d{4}$/, ""), cls: "p-due" };
}
const custOf = inv => D().customers.find(c => c.id === inv.customerId) || inv.customer || {};
const pendingRems = invId => D().reminders.filter(r => r.invoiceId === invId && r.status === "scheduled");

/* ================= messages ================= */
const payLinkOf = biz => { const pb = biz || curBiz(); if (typeof bizFeatOn === "function" && !bizFeatOn(pb, "payments")) return ""; const l = String((pb.bank || {}).payLink || "").trim(); return /^https?:\/\/\S+$/i.test(l) ? l : ""; };
function bankText(biz) { const k = (biz || curBiz()).bank, p = []; if (k.payId) p.push("PayID " + k.payId + (k.accountName ? " (" + k.accountName + ")" : "")); if (k.bsb || k.accountNumber) p.push("BSB " + (k.bsb || "-") + " Acc " + (k.accountNumber || "-") + (k.accountName && !k.payId ? " (" + k.accountName + ")" : "")); return p.join(" or ") || "the account on the invoice"; }
function specialsText(inv) { const sp = (inv.specials || []).map(x => x.title + (x.detail ? " – " + x.detail : "")); return sp.length ? "This week's specials: " + sp.join("; ") + "." : ""; }
function firstName(n) { return (n || "").split(" ")[0] || "there"; }
function fill(tpl, inv, keepLink) {
  const c = custOf(inv), s = settings(), biz = bizOf(inv);
  let tp = String(tpl || "");
  if (payLinkOf(biz) && !/\{paylink\}/.test(tp)) tp = tp.replace(/(\{bank\}[^\n]*)/, "$1\n{paylink}");
  let t = tp.replace(/\{paylink\}/g, payLinkOf(biz) ? "Pay online: " + payLinkOf(biz) : "")
    .replace(/\{name\}/g, firstName(c.name)).replace(/\{fullname\}/g, c.name || "")
    .replace(/\{number\}/g, inv.number || "").replace(/\{amount\}/g, money(inv.total))
    .replace(/\{due\}/g, niceDate(inv.due)).replace(/\{date\}/g, niceDate(inv.date))
    .replace(/\{bank\}/g, bankText(biz)).replace(/\{business\}/g, biz.name || "").replace(/\{phone\}/g, biz.phone || "")
    .replace(/\{specials\}/g, specialsText(inv));
  if (!keepLink) t = t.split("\n").filter(l => !l.includes("{link}") || (inv.fileUrl && s.smsLink)).map(l => l.replace(/\{link\}/g, inv.fileUrl || "")).join("\n");
  return t.replace(/\n{3,}/g, "\n\n").trim();
}
function totalsRows(inv) {
  const c = invCalc(inv), rows = [];
  if (c.reg && c.gst) {
    rows.push([c.mode === "ex" ? "Subtotal" : "Subtotal (excl. GST)", money(c.subtotal), false]);
    rows.push(["GST " + c.rate + "%", money(c.gst), false]);
  }
  rows.push(["Total" + (c.reg && c.gst ? " (incl. GST)" : ""), money(c.total), true]);
  return rows;
}
const INV_OPTS = [["bank", "Bank account (name, bank, BSB, account number)"], ["payId", "PayID"], ["payLink", "Pay online link"], ["ref", "Payment reference (invoice number)"], ["abn", "My ABN"], ["logo", "My business logo"], ["custContact", "Customer address, phone and email"], ["due", "Due date"], ["specials", "Specials box"], ["note", "Note at the bottom"], ["footer", "My phone, email and address line"]];
const invOn = k => (prefs().inv || {})[k] !== false;
function invLogo(b) { const o = (b && b.logoAdj) || {}; return { size: Math.max(40, Math.min(250, Number(o.size) || 100)), pos: ["left", "center", "right"].includes(o.pos) ? o.pos : "left", x: Math.max(-30, Math.min(30, Number(o.x) || 0)), y: Math.max(-20, Math.min(20, Number(o.y) || 0)) }; }
function logoTagFor(b, LG, h0, w0) { return b.logo ? '<img src="' + esc(b.logo) + '" alt="" style="height:' + (h0 * LG.size / 100) + 'px;max-width:' + (w0 * LG.size / 100) + 'px;object-fit:contain;flex:none;transform:translate(' + (LG.x * 3.5) + 'px,' + (LG.y * 3.5) + 'px)">' : ""; }
function logoAdjControls(get, attr) {
  const L = invLogo(get());
  return '<label class="ced-r"><span>🔍 Zoom</span><input type="range" data-' + attr + '="size" min="40" max="250" value="' + L.size + '"><b data-lgv>' + L.size + '%</b></label>' +
    '<div class="fseg" role="group" aria-label="Logo position">' + [["left", "Left"], ["center", "Centre"], ["right", "Right"]].map(([v, l]) => '<button type="button" data-' + attr + 'pos="' + v + '" aria-pressed="' + (L.pos === v) + '">' + l + "</button>").join("") + "</div>" +
    '<label class="ced-r"><span>↔ Move</span><input type="range" data-' + attr + '="x" min="-30" max="30" value="' + L.x + '"></label>' +
    '<label class="ced-r"><span>↕ Move</span><input type="range" data-' + attr + '="y" min="-20" max="20" value="' + L.y + '"></label>' +
    '<button class="btn sm" type="button" data-' + attr + 'reset>Reset logo</button>';
}
function pdfModel(inv) {
  const b = bizOf(inv), k = b.bank, c = custOf(inv), cc = invCalc(inv);
  const bank = [invOn("bank") && k.accountName ? "Account name: " + k.accountName : "", invOn("bank") && k.bankName ? "Bank: " + k.bankName : "", invOn("bank") && (k.bsb || k.accountNumber) ? "BSB: " + (k.bsb || "-") + "    Account: " + (k.accountNumber || "-") : "", invOn("payId") && k.payId ? "PayID: " + k.payId : "", invOn("ref") ? "Reference: " + inv.number : "", invOn("payLink") && payLinkOf(b) ? "Pay online: " + payLinkOf(b) : ""].filter(Boolean);
  const taxable = cc.reg && inv.lines.some(l => l.gst) && inv.lines.some(l => !l.gst);
  return {
    title: cc.reg ? "TAX INVOICE" : "INVOICE", number: inv.number, accent: b.color || "", logo: invOn("logo") ? b.logo || "" : "", logoSize: invLogo(b).size, logoPos: invLogo(b).pos, logoX: invLogo(b).x, logoY: invLogo(b).y,
    business: { name: b.name, tagline: b.tagline, abn: invOn("abn") ? b.abn : "", phone: b.phone, email: b.email, address: b.address },
    customer: { name: c.name || "", address: invOn("custContact") ? c.address || "" : "", phone: invOn("custContact") ? c.phone || "" : "", email: invOn("custContact") ? c.email || "" : "" },
    dateText: niceDate(inv.date), dueText: invOn("due") ? niceDate(inv.due) : "",
    lines: inv.lines.map(l => ({ name: l.name + (taxable && l.gst ? " *" : ""), qty: String(l.qty), price: money(l.price), amount: money(l.qty * l.price) })),
    totals: totalsRows(inv), gstText: taxable ? "* GST applies to these items" : (cc.reg && cc.mode === "ex" ? "Prices shown exclude GST" : ""),
    totalText: money(inv.total), bank, specials: invOn("specials") ? inv.specials || [] : [], note: invOn("note") ? inv.note || "" : "",
    footer: invOn("footer") ? [b.name, b.phone, b.email].filter(Boolean).join("   |   ") : ""
  };
}
// file name says what it is at a glance: number, customer, date, amount, business
const pdfName = inv => { const clean = s => String(s || "").replace(/[\\/:*?"<>|#%&{}!'@`=+]+/g, "").replace(/\s+/g, " ").trim();
  return [clean(inv.number) || "Invoice", clean(custOf(inv).name), clean(niceDate(inv.date)), Number(inv.total) ? clean(money(inv.total)) : "", clean(bizOf(inv).name)].filter(Boolean).join(" - ").slice(0, 150) + ".pdf"; };
const sendExtras = inv => ({ fromName: bizOf(inv).name, replyTo: bizOf(inv).email, folder: multiBiz() ? bizOf(inv).name : "" });

/* ================= main views ================= */
/* Duotone icon set: outline in currentColor plus a soft filled shape. */
const ICO = {
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.8-4.8"/>',
  dots: '<circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/>',
  home: '<path class="f" d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M3 11 12 3.5 21 11"/><path d="M5 9.8V20h14V9.8"/><path d="M10 20v-5.5h4V20"/>',
  people: '<circle class="f" cx="9" cy="8" r="3.6"/><circle cx="9" cy="8" r="3.6"/><path d="M2.8 20c.7-3.6 3.2-5.7 6.2-5.7s5.5 2.1 6.2 5.7"/><circle cx="17.2" cy="9" r="2.6"/><path d="M16.6 14.4c2.6.3 4.2 2.2 4.8 5"/>',
  chart: '<rect class="f" x="4" y="11" width="4" height="9" rx="1"/><rect class="f" x="10" y="6" width="4" height="14" rx="1"/><rect class="f" x="16" y="13" width="4" height="7" rx="1"/><rect x="4" y="11" width="4" height="9" rx="1"/><rect x="10" y="6" width="4" height="14" rx="1"/><rect x="16" y="13" width="4" height="7" rx="1"/>',
  grid: '<rect class="f" x="4" y="4" width="7" height="7" rx="2"/><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect class="f" x="13" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  spark: '<path d="M12 2.5c.7 4.6 2.3 6.2 6.9 6.9-4.6.7-6.2 2.3-6.9 6.9-.7-4.6-2.3-6.2-6.9-6.9 4.6-.7 6.2-2.3 6.9-6.9z" fill="currentColor" stroke="none"/><path d="M18.5 14.5c.3 1.9 1 2.6 2.9 2.9-1.9.3-2.6 1-2.9 2.9-.3-1.9-1-2.6-2.9-2.9 1.9-.3 2.6-1 2.9-2.9z" fill="currentColor" stroke="none" opacity=".75"/>',
  staff: '<rect class="f" x="3.5" y="5" width="17" height="15.5" rx="2.5"/><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h3M8 17h6"/>',
  tasks: '<rect class="f" x="4.5" y="4" width="15" height="17" rx="2.5"/><rect x="4.5" y="4" width="15" height="17" rx="2.5"/><path d="M9 3v2.5h6V3M8.5 11l1.8 1.8L14 9M8.5 16.5h7"/>',
  megaphone: '<path class="f" d="M4 10v4l3 .6 10 4.4V5L7 9.4z"/><path d="M4 10v4l3 .6 10 4.4V5L7 9.4z"/><path d="M7 14.6 8.4 20h2.8l-1-4.5M19.5 10a2.5 2.5 0 0 1 0 4"/>',
  truck: '<path class="f" d="M3 6h11v10H3z"/><path d="M3 6h11v10H3zM14 9h4l3 3.5V16h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  shop: '<path class="f" d="M4 10h16v10H4z"/><path d="M3.5 10h17l-1.7-5H5.2z"/><path d="M5 10v10h14V10M10 20v-5h4v5"/>',
  bell: '<path class="f" d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
  snow: '<rect class="f" x="6" y="3" width="12" height="18" rx="2.5"/><rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M6 10h12M9 6.5v1.5M9 13v2.5"/>',
  gear: '<path d="M 21.6 12.0 L 21.5 12.47 L 21.2 12.91 L 20.76 13.3 L 20.24 13.64 L 19.7 13.93 L 19.23 14.19 L 18.87 14.46 L 18.65 14.76 L 18.59 15.12 L 18.66 15.56 L 18.81 16.08 L 18.98 16.67 L 19.12 17.28 L 19.15 17.87 L 19.05 18.39 L 18.79 18.79 L 18.39 19.05 L 17.87 19.15 L 17.28 19.12 L 16.67 18.98 L 16.08 18.81 L 15.56 18.66 L 15.12 18.59 L 14.76 18.65 L 14.46 18.87 L 14.19 19.23 L 13.93 19.7 L 13.64 20.24 L 13.3 20.76 L 12.91 21.2 L 12.47 21.5 L 12.0 21.6 L 11.53 21.5 L 11.09 21.2 L 10.7 20.76 L 10.36 20.24 L 10.07 19.7 L 9.81 19.23 L 9.54 18.87 L 9.24 18.65 L 8.88 18.59 L 8.44 18.66 L 7.92 18.81 L 7.33 18.98 L 6.72 19.12 L 6.13 19.15 L 5.61 19.05 L 5.21 18.79 L 4.95 18.39 L 4.85 17.87 L 4.88 17.28 L 5.02 16.67 L 5.19 16.08 L 5.34 15.56 L 5.41 15.12 L 5.35 14.76 L 5.13 14.46 L 4.77 14.19 L 4.3 13.93 L 3.76 13.64 L 3.24 13.3 L 2.8 12.91 L 2.5 12.47 L 2.4 12.0 L 2.5 11.53 L 2.8 11.09 L 3.24 10.7 L 3.76 10.36 L 4.3 10.07 L 4.77 9.81 L 5.13 9.54 L 5.35 9.24 L 5.41 8.88 L 5.34 8.44 L 5.19 7.92 L 5.02 7.33 L 4.88 6.72 L 4.85 6.13 L 4.95 5.61 L 5.21 5.21 L 5.61 4.95 L 6.13 4.85 L 6.72 4.88 L 7.33 5.02 L 7.92 5.19 L 8.44 5.34 L 8.88 5.41 L 9.24 5.35 L 9.54 5.13 L 9.81 4.77 L 10.07 4.3 L 10.36 3.76 L 10.7 3.24 L 11.09 2.8 L 11.53 2.5 L 12.0 2.4 L 12.47 2.5 L 12.91 2.8 L 13.3 3.24 L 13.64 3.76 L 13.93 4.3 L 14.19 4.77 L 14.46 5.13 L 14.76 5.35 L 15.12 5.41 L 15.56 5.34 L 16.08 5.19 L 16.67 5.02 L 17.28 4.88 L 17.87 4.85 L 18.39 4.95 L 18.79 5.21 L 19.05 5.61 L 19.15 6.13 L 19.12 6.72 L 18.98 7.33 L 18.81 7.92 L 18.66 8.44 L 18.59 8.88 L 18.65 9.24 L 18.87 9.54 L 19.23 9.81 L 19.7 10.07 L 20.24 10.36 L 20.76 10.7 L 21.2 11.09 L 21.5 11.53 Z" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.4"/>',
  finger: '<path class="f" d="M7 12.5V8a5 5 0 0 1 10 0v6"/><path d="M7 12.5V8a5 5 0 0 1 10 0v6c0 3.6-2 6-5 6.8M7 12.5v2a7 7 0 0 0 1.8 4.6"/>',
  palette: '<path class="f" d="M12 3.5a8.5 8.5 0 1 0 0 17c1 0 1.6-.8 1.6-1.6 0-.5-.2-.9-.2-1.4 0-.9.7-1.5 1.6-1.5h1.8a3.4 3.4 0 0 0 3.4-3.4C20.2 7.6 16.6 3.5 12 3.5z"/><circle cx="7.3" cy="10.3" r="1.2" fill="currentColor" stroke="none"/><circle cx="9.8" cy="7" r="1.2" fill="currentColor" stroke="none"/><circle cx="14.3" cy="7" r="1.2" fill="currentColor" stroke="none"/><circle cx="16.7" cy="10.3" r="1.2" fill="currentColor" stroke="none"/>',
  cloud: '<path class="f" d="M7 18.5a4.3 4.3 0 0 1-.6-8.55A5.5 5.5 0 0 1 17.2 9.2a4 4 0 0 1-.7 7.95"/><path d="M7 18.5a4.3 4.3 0 0 1-.6-8.55A5.5 5.5 0 0 1 17.2 9.2a4 4 0 0 1-.7 7.95z"/>',
  link: '<path class="f" d="M9.5 14.5 14.5 9.5"/><path d="M9.5 14.5 14.5 9.5"/><path d="M11 7l1.3-1.3a3.3 3.3 0 0 1 4.7 4.7L15.7 11.7M13 17l-1.3 1.3a3.3 3.3 0 0 1-4.7-4.7L8.3 12.3"/>',
  send: '<path class="f" d="M3.5 11 20 3.5 15.5 20l-4-6.5z"/><path d="M3.5 11 20 3.5 15.5 20l-4-6.5zM11.5 13.5 20 3.5"/>',
  import: '<path class="f" d="M12 3v11"/><path d="M8 10.5 12 14.5 16 10.5M4.5 16v3a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-3"/>',
  print: '<path class="f" d="M6.5 8.5h11v6h-11z"/><path d="M7 8.5V4h10v4.5M6.5 14.5h11v5h-11zM7 8.5h10a2 2 0 0 1 2 2v3h-2.5M5.5 13.5H3v-3a2 2 0 0 1 2-2"/>',
  share: '<circle class="f" cx="6" cy="12" r="2.3"/><circle cx="6" cy="12" r="2.3"/><circle cx="17" cy="6" r="2.3"/><circle cx="17" cy="18" r="2.3"/><path d="M8.1 10.8 14.9 7.2M8.1 13.2l6.8 3.6"/>',
  info: '<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.2M12 8v.1"/>',
  invoice: '<path class="f" d="M6.5 3.5h11v17l-2.5-1.6-2.5 1.6-2.5-1.6-2.5 1.6z"/><path d="M6.5 3.5h11v17l-2.5-1.6-2.5 1.6-2.5-1.6-2.5 1.6zM9 8h6M9 11.5h6M9 15h3.5"/>',
  lock: '<rect class="f" x="5.5" y="11" width="13" height="9" rx="2"/><rect x="5.5" y="11" width="13" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3M12 14.5v2.3"/>',
  scan: '<path class="f" d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><path d="M4 12h16"/>',
  table: '<rect class="f" x="3.5" y="4.5" width="17" height="15" rx="2"/><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M9.5 9.5v10"/>'
};
const icon = (k, cls) => '<svg class="ico ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICO[k] || "") + "</svg>";
function paintIcons(root) { (root || document).querySelectorAll("[data-ico]").forEach(el => { if (el.dataset.icoDone) return; el.insertAdjacentHTML("afterbegin", icon(el.dataset.ico)); el.dataset.icoDone = "1"; }); }
const MORE = [["staff", "staff", "Staff & roster", "Shifts, wages, payslips"], ["reminders", "tasks", "Tasks", "Food safety, reminders, maintenance"], ["marketing", "megaphone", "Marketing", "Ads, Facebook, group texts"], ["orders", "truck", "Supplier orders", "Order stock from suppliers"], ["shop", "gear", "Settings", "PIN, look, printing, backup, businesses"], ["share", "share", "Share app", "Send it to staff to install"], ["ordermsg", "send", "Order from a message", "Turn a WhatsApp or text order into an invoice"], ["importold", "import", "Import old invoices", "AI reads your past invoices and adds the customers"], ["labels", "print", "Label maker", "Product labels with AI: ingredients, allergens, nutrition"], ["painting", "palette", "Painting estimator", "Quotes, measurements, scope & job tracking"], ["tiling", "shop", "Tiling estimator", "Tile take-offs, materials, camera measurement"], ["electrical", "bolt", "Electrical estimator", "Scope, work items, labour & material pricing"], ["civil", "truck", "Civil estimator", "Earthworks, pipes, pavements & kerbs, quote"]];
const MORE_COLOR = { staff: "#7C4FE0", reminders: "#E8A23D", marketing: "#D6409F", orders: "#1FA97E", shop: "#6B7280", share: "#2F9BD6", ordermsg: "#0EA5A4", importold: "#9333EA", labels: "#F43F5E", painting: "#2F7DD1", tiling: "#0E7490", electrical: "#D97706", civil: "#0F5FA8", jobs: "#E8742E", quotes: "#1FA97E" };
const MORE_COLOR_FALLBACK = ["#7C4FE0", "#E8A23D", "#D6409F", "#1FA97E", "#6B7280", "#2F9BD6", "#0EA5A4", "#9333EA", "#F43F5E", "#2F7DD1"];
const MORE_GROUPS = [["Run the shop", ["reminders", "staff", "stock", "orders", "labels"]], ["Sell", ["quotes", "jobs", "painting", "tiling", "electrical", "civil", "ordermsg"]], ["Grow", ["marketing"]], ["App", ["@settings", "share", "importold", "@bin"]]];
function moreHtml() {
  const estKeys = { Painter: "painting", Tiler: "tiling", Electrician: "electrical", "Civil contractor": "civil" };
  const allowEst = estKeys[(curBiz() || {}).kind], M = Object.fromEntries(MORE.map(x => [x[0], x]));
  M.stock = ["stock", "", "Stock", "Stock counts and what is running low"]; M.share = ["share", "", "Share this app", "Android, iPhone and Windows"];
  const nBin = (S.data.bin || []).length;
  const row = (attr, color, t, sub) => '<button class="feat mrow" type="button" ' + attr + '><span class="feat-dot" style="background:' + color + '"></span><span class="ft">' + esc(t) + (sub ? "<small>" + esc(sub) + "</small>" : "") + '</span><span class="chev" aria-hidden="true">›</span></button>';
  const item = v => {
    if (v === "@settings") return row('data-act="openSettings"', "#6B7280", "Settings", "Look, PIN, businesses, backup");
    if (v === "@bin") return row("data-binopen", "#6B7280", "Recently deleted" + (nBin ? " · " + nBin : ""), "Restore deleted invoices and customers");
    if ((v === "painting" || v === "tiling" || v === "electrical") && v !== allowEst) return "";
    if (v === "stock" && typeof featOn === "function" && !featOn("stock")) return "";
    const x = M[v]; if (!x) return "";
    return row('data-morego="' + v + '"', MORE_COLOR[v] || "#0EA5A4", x[2], x[3]);
  };
  return '<div class="pghd"><h2>More</h2></div><div class="featgrid mgroups">' + MORE_GROUPS.map(([g, keys]) => { const h = keys.map(item).join(""); return h ? '<section class="mgrp"><div class="mgrp-h">' + esc(g) + '</div><div class="mcard">' + h + "</div></section>" : ""; }).join("") + "</div>";
}
function openMore() {
  if (S.sheet) closeSheet();
  S.view = "more"; S.viaMore = true; S.setSec = null; S.sd = null; S.sdDirty = false;
  if (S.moreInner) { $("#main").innerHTML = moreHtml(); paintIcons($("#main")); return; }
  renderMain(); window.scrollTo(0, 0);
}
/* ---------- top head: business switcher tabs + banner/logo ---------- */
function bannerStyle(b) { const q = (b && b.bannerPos) || {}, x = q.x == null ? 50 : q.x, y = q.y == null ? 50 : q.y, z = q.z || 1; return "object-position:" + x + "% " + y + "%;transform:scale(" + z + ");transform-origin:" + x + "% " + y + "%"; }
function roundLogo(b) { const o = (b && b.logoRound) || {}; return { z: Math.max(50, Math.min(400, Number(o.z) || 100)), x: Math.max(-60, Math.min(60, Number(o.x) || 0)), y: Math.max(-60, Math.min(60, Number(o.y) || 0)) }; }
const roundLogoStyle = b => { const r = roundLogo(b); return "transform:translate(" + r.x + "%," + r.y + "%) scale(" + r.z / 100 + ")"; };
function renderTopHead() {
  const list = bizList(), cb = curBiz() || {}, active = S.data.activeBiz;
  const el = $("#topHead"); if (!el) return;
  const cur = list.find(b => b.id === active) || list[0];
  // as many business names as fit on one line (up to 3, never wrapped); the rest go in the "+" drop-down on the left
  const build = n => {
    let shown = list.slice(0, n);
    if (cur && !shown.includes(cur)) shown = shown.slice(0, n - 1).concat(cur);
    const hidden = list.filter(b => !shown.includes(b));
    const tabs = shown.map(b => '<button class="t' + (b === cur ? " active" : "") + '" type="button" data-setbiz="' + esc(b.id) + '">' + esc(b.name || "Business") + "</button>").join("");
    const more = hidden.length ? '<button class="more" type="button" data-bizdrop aria-label="Other businesses" aria-expanded="false">+</button><div class="bizdrop" hidden>' + hidden.map(b => '<button type="button" data-setbiz="' + esc(b.id) + '">' + esc(b.name || "Business") + "</button>").join("") + "</div>" : "";
    return list.length ? '<div class="biztabs">' + more + tabs + "</div>" : "";
  };
  let n = Math.min(3, list.length);
  el.innerHTML = build(n);
  for (let bar = el.querySelector(".biztabs"); bar && n > 1 && bar.scrollWidth > bar.clientWidth + 1; bar = el.querySelector(".biztabs")) { n--; el.innerHTML = build(n); }
  el.insertAdjacentHTML("beforeend",
    '<div class="bannerwrap">' +
    (cb.banner ? '<img class="bphoto" src="' + esc(cb.banner) + '" alt="" style="' + bannerStyle(cb) + '">' : '<div class="bphoto" style="height:150px"></div>') +
    (cb.logo ? '<span class="biz-logo"><img src="' + esc(cb.logo) + '" alt="" style="' + roundLogoStyle(cb) + '"></span>' : "") +
    "</div>");
}
function decorOp() { const v = prefs().decorFade; return prefs().decorOff ? 0 : v == null ? .22 : v / 100; }
function decorImgSrc() { const p = prefs(); return p.decorImg || "assets/default-decor.png"; }
function pickDecorImg() {
  const inp = $("#decorFile"); if (!inp) return;
  inp.onchange = () => { const file = inp.files[0]; if (!file) return; const img = new Image(); img.onload = () => { const max = 700, sc = Math.min(1, max / Math.max(img.width, img.height)); const cv = document.createElement("canvas"); cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc); cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); prefs().decorImg = cv.toDataURL("image/png"); persist(); renderMain(); toast("Background art updated"); URL.revokeObjectURL(img.src); inp.value = ""; }; img.src = URL.createObjectURL(file); };
  inp.click();
}
function clearDecorImg() { delete prefs().decorImg; persist(); renderMain(); toast("Back to the default background art"); }
const FAB_ITEMS = [
  ["newInvoice", "#FF6B5E", "New invoice"],
  ["quickSale", "#1FA97E", "Quick sale"],
  ["newCustomer", "#2F9BD6", "New customer"],
  ["newReminder", "#E8A23D", "New reminder"],
  ["newOrder", "#1FA97E", "New supplier order"],
  ["newExpense", "#D6409F", "New expense"],
  ["newWorker", "#7C4FE0", "New staff member"],
  ["goReports", "#0EA5A4", "Reports"]
];
const FAB_ITEMS_MAP = Object.fromEntries(FAB_ITEMS.map(x => [x[0], x]));
function fabPrefKeys() { const p = prefs(); if (!Array.isArray(p.fabItems)) p.fabItems = FAB_ITEMS.map(x => x[0]); return p.fabItems.filter(k => FAB_ITEMS_MAP[k]); }
function closeFabMenu() { const o = $("#fabmenuOv"); if (o) o.remove(); const m = $("#fabmenu"); if (m) m.remove(); }
function openFabMenu() {
  closeFabMenu();
  const b = curBiz() || {};
  const estKeys = { Painter: ["painting", "Painting estimate", "#2F7DD1"], Tiler: ["tiling", "Tiling estimate", "#0E7490"], Electrician: ["electrical", "Electrical estimate", "#D97706"] };
  const est = estKeys[b.kind];
  const rows = fabPrefKeys().map(k => { const x = FAB_ITEMS_MAP[k]; return [x[1], x[2], x[0]]; });
  if (est) rows.splice(Math.min(1, rows.length), 0, [est[2], est[1], "goEst:" + est[0]]);
  const ov = document.createElement("div"); ov.className = "fabmenu-ov"; ov.id = "fabmenuOv";
  const m = document.createElement("div"); m.className = "fabmenu"; m.id = "fabmenu";
  m.innerHTML = rows.map(r => '<button type="button" data-fabgo="' + esc(r[2]) + '"><span class="dot" style="background:' + r[0] + '"></span>' + esc(r[1]) + "</button>").join("");
  document.body.appendChild(ov); document.body.appendChild(m);
}
document.addEventListener("click", e => {
  const go = e.target.closest("[data-fabgo]");
  if (go) { const k = go.dataset.fabgo; closeFabMenu(); if (k === "newInvoice") openInvoiceEditor(newInvoiceDraft()); else if (k === "quickSale") openQuickSale(); else if (k === "newCustomer") openCustomer(null); else if (k === "newOrder") openOrder(null); else if (k === "newExpense") openExpense(null); else if (k === "newReminder") openNewReminder(); else if (k === "newWorker") openWorker(null); else if (k === "goReports") goTab("reports"); else if (k.indexOf("goEst:") === 0) location.href = k.slice(6) + "/index.html"; return; }
  if (e.target.closest("#fabmenuOv")) { closeFabMenu(); return; }
  if ($("#fabmenu") && !e.target.closest("#fabmenu") && !e.target.closest("#fab")) closeFabMenu();
});
// Settings: customize what's in the + menu
function fabCard() {
  const keys = fabPrefKeys(), off = FAB_ITEMS.filter(([k]) => !keys.includes(k));
  return '<div class="card stack"><h3>Quick-create button (+)</h3><p class="hint" style="margin:0">Choose what shows in the + menu. Remove one and add it back any time.</p>' +
    '<div class="ftlist">' + keys.map(k => { const x = FAB_ITEMS_MAP[k]; return '<div class="ftrow" style="cursor:default"><span style="width:10px;height:10px;border-radius:50%;flex:none;background:' + x[1] + '"></span><span style="flex:1"><b>' + esc(x[2]) + '</b></span><button class="ftx" type="button" data-fabitemoff="' + x[0] + '" aria-label="Remove ' + esc(x[2]) + '">✕</button></div>'; }).join("") + "</div>" +
    (off.length ? '<details class="ftadd"><summary class="btn sm" style="display:inline-flex">+ Add to the + menu</summary><div class="ftlist" style="margin-top:8px">' + off.map(x => '<button class="ftrow" type="button" data-fabitemon="' + x[0] + '"><span style="width:10px;height:10px;border-radius:50%;flex:none;background:' + x[1] + '"></span><span><b>' + esc(x[2]) + "</b></span></button>").join("") + "</div></details>" : "") +
    "</div>";
}
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.fabitemoff) { const p = prefs(); p.fabItems = fabPrefKeys().filter(k => k !== t.dataset.fabitemoff); persist(); renderSettings(); return; }
  if (t.dataset.fabitemon) { const p = prefs(); p.fabItems = fabPrefKeys().concat([t.dataset.fabitemon]); persist(); renderSettings(); return; }
});
function renderMain() {
  document.body.classList.toggle("welcome", !!D().setupNeeded);
  if (D().setupNeeded) { $("#banner").innerHTML = ""; $("#fab").hidden = true; $("#main").innerHTML = viewWelcome(); return; }
  renderTopHead();
  $("#topHead").style.display = S.view === "invoices" && !S.invOnly ? "" : "none"; // business tabs, banner and logo: Home only
  if (S.view === "reports" && !["orders", "stock"].includes(S.rep.tab)) S.viaMore = false;
  const inMore = !["invoices", "customers", "reports", "reminders"].includes(S.view) || !!S.viaMore;
  document.querySelectorAll(".tab").forEach(b => b.setAttribute("aria-current", S.view !== "search" && ((b.dataset.tab === S.view && !inMore) || (b.dataset.more && inMore)) ? "page" : "false"));
  const fab = $("#fab");
  fab.hidden = false;
  renderBanner();
  if (S.view === "shop" && S.sdDirty) return;
  const m = $("#main");
  if (S.view === "invoices") m.innerHTML = viewInvoices();
  else if (S.view === "customers") m.innerHTML = viewCustomers();
  else if (S.view === "reminders") m.innerHTML = subHead("Tasks") + viewReminders();
  else if (S.view === "reports") m.innerHTML = viewReports();
  else if (S.view === "staff") m.innerHTML = subHead("Staff and roster") + viewStaff();
  else if (S.view === "marketing") m.innerHTML = subHead("Marketing") + viewMarketing();
  else if (S.view === "more") { S.moreInner = true; try { openMore(); } finally { S.moreInner = false; } }
  else if (S.view === "search") m.innerHTML = viewSearch();
  else m.innerHTML = viewShop();
  updDock();
}
function lowStock() { const out = []; bizList().forEach(b => { if (S.data.activeBiz !== "all" && b.id !== S.data.activeBiz) return; b.products.forEach(p => { if (p.track && Number(p.stock) <= Number(p.low || 0)) out.push({ b, p }); }); }); return out; }
function todayCard() {
  const t = todayStr(), items = [], ab = activeBiz();
  const over = D().invoices.filter(i => inView(i) && statusOf(i).k === "over");
  if (over.length) items.push(["var(--bad)", over.length + " overdue invoice" + (over.length > 1 ? "s" : "") + " · " + money(over.reduce((n, i) => n + (+i.total || 0), 0)), 'data-filter="over"', "Chase"]);
  specialWarnings(ab ? ab.id : null).slice(0, 2).forEach(x => items.push(["var(--bad)", x.sp.title + ": " + x.w.text.replace(/^⚠️\s*/, ""), 'data-edit-biz="' + esc(x.b.id) + '"', "Fix"]));
  const fs = D().foodLog.some(e => e.type === "temp" && e.v.date === t && e.v.sess === "start");
  if (!fs && new Date().getHours() >= 6 && (typeof featOn !== "function" || featOn("food"))) items.push(["var(--warn)", "Start of day food safety check not done yet", 'data-daycheck="start"', "Do it"]);
  else if (fs && new Date().getHours() >= 15 && !D().foodLog.some(e => e.type === "temp" && e.v.date === t && e.v.sess === "end")) items.push(["var(--warn)", "End of day check still to do", 'data-daycheck="end"', "Do it"]);
  if (D().staff.length && new Date().getDay() === Number(settings().payroll.payDay)) { const owe = payLines().filter(l => !l.paid && l.week < mondayOf(t) && l.net > 0); if (owe.length) items.push(["var(--gold)", "Pay day: " + money(owe.reduce((n, l) => n + l.net, 0)) + " wages to pay", 'data-act="goWages"', "Wages"]); }
  const low = lowStock(); if (low.length) items.push(["var(--warn)", low.length + " low on stock: " + low.slice(0, 2).map(x => x.p.name).join(", ") + (low.length > 2 ? "…" : ""), 'data-act="goStock"', "Stock"]);
  maintDueSoon().slice(0, 1).forEach(m => items.push([m.next < t ? "var(--bad)" : "var(--warn)", m.name + (m.next < t ? " overdue" : " due " + niceDate(m.next).replace(/ \d{4}$/, "")), 'data-act="goMaint"', "View"]));
  const ideas = bizList().filter(b => !ab || b.id === ab.id).flatMap(b => saleIdeas(b).map(x => ({ b, x }))).slice(0, 1);
  ideas.forEach(({ b, x }) => items.push(["var(--ok)", "Sale idea: " + x.p.name + " " + x.pct + "% off (" + money(x.price) + "), still profitable", 'data-sale="' + esc(b.id + "|" + b.products.indexOf(x.p)) + '"', "Add"]));
  if (!S.staffMode && !curBiz().products.length) items.unshift(["var(--gold)", "Add your products and prices", 'data-edit-biz="' + esc(curBiz().id) + '"', "Add"]);
  if (!S.staffMode) priceChanges(ab ? ab.id : null, 30).filter(c => c.pct > 0 && !c.seen).slice(0, 2).forEach(c => items.push(["var(--bad)", c.name + " up " + c.pct + "% at " + (c.supplier || "your supplier") + (c.affected.length ? ": check " + c.affected[0].p.name + " price" : ""), 'data-act="goPrices"', "View"]));
  if (!S.staffMode) dueOrders(1).slice(0, 2).reverse().forEach(o => items.unshift(["var(--ok)", o.cust + " usually orders " + dueWhen(o.date) + ": " + o.items.slice(0, 2).map(p => p.qty + " × " + p.name).join(", ") + (o.items.length > 2 ? "…" : ""), 'data-repeat="' + esc(o.ck) + '"', "Make"]));
  if (!S.staffMode) {
    const pt = prepToday(); if (pt.length) items.unshift(["var(--gold)", "Start making today: " + pt.slice(0, 2).map(x => x.qty + " × " + x.o.name).join(", ") + (pt.length > 2 ? "…" : ""), 'data-act="goPrep"', "Plan"]);
    const dow = new Date().getDay(); if (!pt.length && (dow === 0 || dow >= 5)) { const [pf, pto] = prepRange("next"), P = weekPlan(null, pf, pto); if (P.list.length) items.push(["var(--gold)", "Next week: " + P.list.slice(0, 2).map(planLine).join(", ") + (P.list.length > 2 ? "…" : ""), 'data-act="goPrep" data-w="next"', "Plan"]); }
    if ((typeof featOn !== "function" || featOn("takings")) && new Date().getHours() >= 16 && !takList().some(x => x.date === t && (!ab || x.bizId === ab.id))) items.push(["var(--gold)", "Enter today's takings (cash and card)", 'data-act="goTakings"', "Add"]);
    const age = backupAge(), fage = D().lastFileBackup ? (Date.now() - new Date(D().lastFileBackup).getTime()) / 864e5 : null;
    if (hasRealData() && (age == null || age > 3) && (fage == null || fage > 3)) items.push(["var(--warn)", age == null && fage == null ? "Your data isn't backed up yet" : "Not backed up for " + Math.floor(Math.min(age == null ? 999 : age, fage == null ? 999 : fage)) + " days", 'data-act="backupNow"', hasLink() ? "Back up" : "Save file"]);
  }
  const hr = new Date().getHours(), hi = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
  return '<section class="today" aria-label="Today"><h2><span aria-hidden="true">✨</span>' + hi + "</h2><div class=\"date\">" + esc(new Date().toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" })) + (ab ? " · " + esc(ab.name) : "") + "</div>" +
    (items.length ? items.slice(0, S.todayAll ? 99 : 2).map(([c, txt, attr, go]) => '<button class="item" type="button" ' + attr + '><span class="dot" style="background:' + c + '"></span><span>' + esc(txt) + '</span><span class="go">' + esc(go) + "</span></button>").join("") + (items.length > 2 ? '<button class="today-more" type="button" data-act="todayAll" aria-expanded="' + !!S.todayAll + '">' + (S.todayAll ? "Show less" : (items.length - 2) + " more for today") + '<span aria-hidden="true">' + (S.todayAll ? "▲" : "▼") + "</span></button>" : "") : '<div class="allgood">All on track today. Nothing needs you right now.</div>') +
    '<button class="ask" type="button" data-act="openAi"><span aria-hidden="true">✨</span>Ask anything about your business…</button></section>';
}
function renderBanner() {
  let h = "";
  if (S.staffMode) { $("#banner").innerHTML = '<div class="banner"><span><b>Staff mode</b> · food safety and maintenance only</span><button class="btn sm" type="button" data-act="lockNow">' + icon("lock") + " Lock</button></div>"; return; }
  if (!NATIVE) h += '<div class="banner">This is a preview. Sending and reminders work in the ShopMate AI Android app.</div>';
  else if (!hasLink() && S.view !== "shop") h += '<div class="banner"><span>Connect Google to email invoices, copy them to Drive and schedule email reminders.</span><button class="btn sm" type="button" data-goto="shop" data-sec="google">Set up</button></div>';
  if (S.view === "invoices") { $("#banner").innerHTML = S.invOnly ? h + todayCard() : ""; return; }
  const over = D().invoices.filter(i => inView(i) && statusOf(i).k === "over");
  if (over.length && S.view === "invoices") h += '<div class="banner bad"><span><b>' + over.length + " overdue</b> · " + money(over.reduce((n, i) => n + (+i.total || 0), 0)) + '</span><button class="btn sm" type="button" data-filter="over">View</button></div>';
  const spw = specialWarnings(S.data.activeBiz === "all" ? null : S.data.activeBiz);
  if (spw.length && S.view === "invoices") h += '<div class="banner bad"><span>' + esc(spw[0].sp.title + ": " + spw[0].w.text) + (spw.length > 1 ? " (+" + (spw.length - 1) + " more)" : "") + '</span><button class="btn sm" type="button" data-edit-biz="' + esc(spw[0].b.id) + '">Fix</button></div>';
  const mdue = maintDueSoon();
  if (mdue.length && (S.view === "invoices" || (S.view === "reminders" && S.remTab !== "maint"))) h += '<div class="banner' + (mdue.some(m => m.next < todayStr()) ? " bad" : "") + '"><span><b>' + esc(mdue[0].name) + "</b> " + (mdue[0].next < todayStr() ? "overdue since " : "due ") + esc(niceDate(mdue[0].next).replace(/ \d{4}$/, "")) + (mdue.length > 1 ? " · +" + (mdue.length - 1) + " more" : "") + '</span><button class="btn sm" type="button" data-act="goMaint">View</button></div>';
  if (S.view === "invoices" && D().staff.length && new Date().getDay() === Number(settings().payroll.payDay)) { const owe = payLines().filter(l => !l.paid && l.week < mondayOf(todayStr()) && l.net > 0); if (owe.length) h += '<div class="banner"><span><b>Pay day</b> · ' + money(owe.reduce((n, l) => n + l.net, 0)) + " wages to pay</span><button class=\"btn sm\" type=\"button\" data-act=\"goWages\">Wages</button></div>"; }
  const low = lowStock();
  if (low.length && S.view === "invoices") h += '<div class="banner"><span><b>' + low.length + " product" + (low.length > 1 ? "s" : "") + " low on stock</b> · " + esc(low.slice(0, 2).map(x => x.p.name).join(", ")) + (low.length > 2 ? "…" : "") + '</span><button class="btn sm" type="button" data-act="goStock">Stock</button></div>';
  $("#banner").innerHTML = h;
}
function stat(k, v, s, cls, attr) { const tg = attr ? "button" : "div"; return "<" + tg + (attr ? ' type="button" ' + attr : "") + ' class="stat ' + (cls || "") + '"><div class="k">' + k + '</div><div class="v num">' + v + '</div><div class="s">' + s + "</div></" + tg + ">"; }
/* ================= Home: business details + feature launcher ================= */
function homeLauncher() {
  const b = curBiz() || {};
  const inv = D().invoices.filter(inView);
  const R = {
    invoices: ["#FF6F61", "Invoices", "", "goHomeList"],
    customers: ["#2F9BD6", "Customers", "", "goCustomers", "", "customers"],
    tasks: ["#E8A23D", "Tasks", "", "goTasksHome"],
    reports: ["#1FA97E", "Reports", "", "goReportsHome", "", "reports"],
    staff: ["#7C4FE0", "Staff", "", "", "staff"],
    marketing: ["#D6409F", "Marketing", "", "", "marketing"],
    quotes: ["#1FA97E", "Quotes", "", "", "quotes"],
    jobs: ["#E8742E", "Jobs", "", "", "jobs"],
    orders: ["#8B5E34", "Supplier orders", "", "", "orders"],
    labels: ["#F43F5E", "Label maker", "", "", "labels"],
    stock: ["#0EA5A4", "Stock", "", "goStock"],
    painting: ["#2F7DD1", "Painting estimator", "", "", "painting"],
    tiling: ["#0E7490", "Tiling estimator", "", "", "tiling"],
    electrical: ["#D97706", "Electrical estimator", "", "", "electrical"],
    civil: ["#0F5FA8", "Civil estimator", "", "", "civil"],
    more: ["#6B7280", "More", "", "openMore"]
  };
  const est = { Painter: "painting", Tiler: "tiling", Electrician: "electrical", "Civil contractor": "civil" }[b.kind];
  const HOME_BY = {
    trade: [est, "quotes", "jobs", "invoices", "customers", "tasks", "reports", "staff", "marketing"],
    maker: ["invoices", "customers", "orders", "labels", "tasks", "reports", "staff", "marketing"],
    cafe: ["invoices", "customers", "orders", "tasks", "reports", "staff", "marketing"],
    grocery: ["invoices", "customers", "stock", "orders", "reports", "staff", "marketing"],
    retail: ["invoices", "customers", "stock", "orders", "reports", "staff", "marketing"],
    salon: ["invoices", "customers", "tasks", "reports", "staff", "marketing"],
    all: ["invoices", "customers", "tasks", "reports", "staff", "marketing"]
  };
  const FEATS = (HOME_BY[KIND_SET[b.kind] || "all"] || HOME_BY.all).concat("more").filter(Boolean).map(k => R[k]);
  const snap = S.staffMode ? "" : '<div class="homebtns"><button class="newinv" type="button" data-fabgo="newInvoice"><span aria-hidden="true">＋</span> New invoice</button><button class="newinv alt" type="button" data-fabgo="quickSale">⚡ Quick sale</button></div>';
  return '<div class="home-art" style="--decor-op:' + decorOp() + '"><img class="art-layer" src="' + esc(decorImgSrc()) + '" alt="">' + snap +
    '<div class="go-head"><div class="sec-eyebrow">Go to</div><div class="icons"><button class="bareicon" type="button" data-act="openSettings" aria-label="Settings">' + icon("gear") + '</button></div></div>' +
    '<div class="list-wrap">' +
    '<div class="featgrid">' + FEATS.map(([c, t2, , act, more, feat]) => '<div class="feat hf"' + (feat ? ' data-feat="' + feat + '"' : '') + '><button class="featlbl" type="button"' + (act ? ' data-act="' + act + '"' : '') + (more ? ' data-morego="' + more + '"' : '') + '><span class="feat-dot" style="background:' + c + '"></span><span class="ft">' + t2 + '</span></button></div>').join("") + '</div></div></div>' + TAI_SIG("tai-home");
}
function invRow(i) {
  const st = statusOf(i), c = custOf(i), rem = pendingRems(i.id).length;
  return '<button class="row" type="button" data-open-inv="' + esc(i.id) + '" data-q="' + esc([c.name, i.number, i.total, i.status].join(" ").toLowerCase()) + '"><div class="main"><div class="t">' + esc(c.name || "No customer") + '</div><div class="sub num">' + (multiBiz() && S.data.activeBiz === "all" ? esc(bizOf(i).name) + " · " : "") + esc(i.number) + " · " + esc(i.status !== "paid" && i.status !== "draft" && i.due ? "due " + niceDate(i.due).replace(/ \d{4}$/, "") : niceDate(i.date)) + (rem ? " · 🔔" : "") + (i.sample ? ' · <span class="pill p-sample">Sample</span>' : "") + '</div></div><div class="amt"><b class="num">' + money(i.total) + '</b>' + partNote(i) + '<span class="pill ' + st.cls + '">' + esc(st.label) + "</span></div></button>";
}
function viewInvoices() {
  const inv = D().invoices.filter(inView), t = todayStr();
  const unpaid = inv.filter(i => i.status !== "paid" && i.status !== "draft");
  const over = unpaid.filter(i => i.due && i.due < t);
  const sum = a => a.reduce((n, i) => n + (Number(i.total) || 0), 0);
  const sold = inv.filter(i => i.status !== "draft" && (i.date || "").slice(0, 10) === t), got = inv.filter(i => i.status === "paid" && i.paidAt && todayStr(new Date(i.paidAt)) === t);
  let h = '<div class="pghd"><h2>Invoices</h2><small>' + inv.length + '</small></div><div class="todaystrip"><span>Today</span><b class="num">' + money(sum(sold)) + '</b> invoiced · <b class="num">' + money(sum(got)) + '</b> received</div><section class="summary" aria-label="Summary">' + stat("Owed to you", money(sumOwing(unpaid)), unpaid.length + " open", "", 'data-filter="open"') + stat("Overdue", money(sumOwing(over)), over.length + " invoice" + (over.length === 1 ? "" : "s"), over.length ? "bad" : "", 'data-filter="over"') + "</section>";
  const F = [["all", "All"], ["open", "Unpaid"], ["draft", "Not sent"], ["paid", "Paid"]];
  h += boxBtns(F.map(([k, l]) => ['data-filter="' + k + '"', l, S.filter === k || (k === "open" && S.filter === "over")]), "Which invoices");
  const list = inv.filter(i => { const st = statusOf(i).k; return S.filter === "all" || (S.filter === "open" ? (st === "due" || st === "over") : st === S.filter); });
  if (!inv.length) return h + '<div class="empty"><h3>No invoices yet</h3>Fill in <b>My shop</b> first so your details and bank account print on every invoice.<div style="margin-top:12px"><button class="btn pri" type="button" data-fabgo="newInvoice">＋ New invoice</button></div></div>';
  if (!list.length) return h + '<div class="empty">Nothing in this list.</div>';
  const by = INV_SORTS[prefs().invSort] ? prefs().invSort : "new";
  return h + sortDD("inv", INV_SORTS, by) + '<div class="list">' + list.slice().sort(INV_SORTS[by][1]).map(invRow).join("") + "</div>";
}
/* Each business has its own customers. A customer is stamped with its business when created; older ones belong to the business they have invoices/quotes with, else the first business. */
let _cbKey = "", _cbMap = null;
function custBizMap() {
  const k = D().invoices.length + ":" + (S.data.quotes || []).length;
  if (_cbMap && _cbKey === k) return _cbMap;
  _cbMap = {}; _cbKey = k;
  const add = (cid, bid) => { if (cid && bid) (_cbMap[cid] = _cbMap[cid] || new Set()).add(bid); };
  D().invoices.forEach(i => add(i.customerId, i.bizId));
  (S.data.quotes || []).forEach(q => add(q.customerId, q.bizId));
  return _cbMap;
}
function custInBiz(c, bizId) {
  if (!bizId || bizId === "all" || c.sample) return true;
  if (c.bizId) return c.bizId === bizId;
  const set = custBizMap()[c.id];
  return set && set.size ? set.has(bizId) : bizId === (bizList()[0] || {}).id;
}
const bizCusts = bizId => D().customers.filter(c => custInBiz(c, bizId == null ? S.data.activeBiz : bizId));
function allGroups() { const g = new Set(); bizCusts().forEach(c => (c.groups || []).forEach(x => g.add(x))); return [...g].sort((a, b) => a.localeCompare(b)); }
function bcSummary(b) {
  const r = b.recipients || [], sent = r.filter(x => x.status === "sent").length, failed = r.filter(x => x.status === "failed").length, waiting = r.filter(x => x.status === "scheduled").length;
  return { sent, failed, waiting, pill: b.status === "cancelled" ? '<span class="pill p-draft">Cancelled</span>' : waiting ? '<span class="pill p-due">Scheduled</span>' : failed ? '<span class="pill p-over">' + failed + " failed</span>" : '<span class="pill p-paid">Sent</span>' };
}
function viewCustomers() {
  const cs = bizCusts();
  if (!cs.length) return '<div class="sec"><h2>Customers</h2></div><div class="empty"><h3>No customers yet</h3>Add the shops and cafés you supply. Their mobile and email are used to send invoices and reminders.<div style="margin-top:12px"><button class="btn pri" type="button" data-fabgo="newCustomer">＋ Add a customer</button></div></div>';
  const real = cs.filter(c => !c.sample);
  let h = '<div class="pghd"><h2>Customers</h2><small>' + cs.length + "</small></div>";
  const groups = allGroups(), cf = S.cfilt || "all";
  h += boxBtns([["all", "All"], ["owing", "Owing"], ["paid", "Paid up"], ["groups", "Groups"]].map(([k, l]) => ['data-clist="' + k + '"', l, cf === k]), "Which customers");
  if (cf === "groups") return h + (groups.length ? '<div class="list">' + groups.map(g => '<button class="row" type="button" data-bcgroup="' + esc(g) + '"><div class="main"><div class="t">' + esc(g) + '</div><div class="sub">Tap to message this group</div></div><div class="amt"><b class="num">' + cs.filter(c => (c.groups || []).includes(g)).length + '</b><span class="hint">customers</span></div></button>').join("") + "</div>" : '<div class="empty">No groups yet. Open a customer and add them to a group (for example "Cafés").</div>');
  const owedOf = c => sumOwing(D().invoices.filter(i => i.customerId === c.id)), lastOf = {};
  D().invoices.forEach(i => { if (String(i.date || "") > (lastOf[i.customerId] || "")) lastOf[i.customerId] = String(i.date || ""); });
  const by = CUST_SORTS[prefs().custSort] ? prefs().custSort : "name", fresh = x => Date.now() - new Date(addedAt(x.c) || 0).getTime() < 10 * 60e3;
  h += sortDD("cust", CUST_SORTS, by);
  h += '<div class="list">' + cs.map(c => ({ c, owed: owedOf(c), last: lastOf[c.id] })).filter(x => cf === "all" || (cf === "owing" ? x.owed > 0.004 : x.owed <= 0.004)).sort((a, b) => (fresh(b) - fresh(a)) || (fresh(a) && fresh(b) ? addedAt(b.c).localeCompare(addedAt(a.c)) : CUST_SORTS[by][1](a, b))).map(({ c, owed }) => {
    const tags = (c.groups || []).join(", ");
    return '<button class="row" type="button" data-open-cust="' + esc(c.id) + '" data-q="' + esc([c.name, c.phone, c.email, tags].join(" ").toLowerCase()) + '"><div class="main"><div class="t">' + esc(c.name) + (c.sample ? ' <span class="pill p-sample">Sample</span>' : "") + (c.optOut ? ' <span class="pill p-draft">Opted out</span>' : "") + '</div><div class="sub">' + esc([c.phone, c.email, tags].filter(Boolean).join(" · ") || "No contact details") + '</div></div><div class="amt">' + (owed ? '<b class="num">' + money(owed) + '</b><span class="hint">owing</span>' : '<span class="hint">Nothing owing</span>') + "</div></button>";
  }).join("") + "</div>";
  const B = D().broadcasts.slice().sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")).slice(0, 20);
  if (B.length) h += '<div class="sec"><h2>Group messages</h2></div><div class="list">' + B.map(b => { const s = bcSummary(b); return '<button class="row" type="button" data-open-bc="' + esc(b.id) + '"><div class="main"><div class="t">' + esc((b.text || "").split("\n")[0].slice(0, 60)) + '</div><div class="sub">' + esc(niceDT(b.when || b.createdAt)) + " · " + (b.recipients || []).length + " customers" + (b.viaEmail ? " · + email" : "") + '</div></div><div class="amt">' + s.pill + "</div></button>"; }).join("") + "</div>";
  return h;
}
function remState(r) {
  const parts = [];
  if (r.viaText) parts.push("Text " + (r.textStatus || r.status));
  if (r.viaEmail) parts.push("Email " + (r.emailStatus || r.status));
  return parts.join(" · ");
}
function remPill(r) {
  if (r.status === "cancelled") return '<span class="pill p-draft">Cancelled</span>';
  const st = [r.viaText ? r.textStatus : null, r.viaEmail ? r.emailStatus : null].filter(Boolean);
  if (st.some(x => x === "failed")) return '<span class="pill p-over">Problem</span>';
  if (st.length && st.every(x => x === "sent")) return '<span class="pill p-paid">Sent</span>';
  return '<span class="pill p-due">Scheduled</span>';
}
function openWithoutReminder() { return D().invoices.filter(i => !i.sample && i.status === "sent" && !pendingRems(i.id).length && inView(i)); }
function viewReminders() {
  if (S.staffMode && (S.remTab === "customers" || S.remTab === "prep")) S.remTab = "food";
  const seg = '<div class="seg" role="group" aria-label="Tasks">' + (S.staffMode ? "" : '<button type="button" data-remtab="prep" aria-pressed="' + (S.remTab === "prep") + '">Prep</button>') + '<button type="button" data-remtab="food" aria-pressed="' + (S.remTab === "food") + '">Food safety</button>' + (S.staffMode ? "" : '<button type="button" data-remtab="customers" aria-pressed="' + (S.remTab === "customers") + '">Reminders</button>') + '<button type="button" data-remtab="maint" aria-pressed="' + (S.remTab === "maint") + '">Maintenance' + (maintDueSoon().length ? " · " + maintDueSoon().length : "") + "</button></div>";
  if (S.remTab === "maint") return seg + viewMaint();
  if (S.remTab === "food") return seg + viewFood();
  if (S.remTab === "prep") return seg + viewPrep();
  return seg + viewRemindersCust();
}
function viewRemindersCust() {
  const R = D().reminders.filter(r => { const inv = D().invoices.find(i => i.id === r.invoiceId); return !inv || inView(inv); });
  const a = settings().auto;
  let h = '<div class="sec"><h2>Customer reminders</h2></div><p class="hint" style="margin:-2px 2px 10px">Reminders go to your customers by text (from this phone) and email (from your Gmail). Set one yourself with <b>New reminder</b>, or let the app set them automatically when you send an invoice (' + (a.on ? "on: " + esc(autoRulesText()) : "off") + ' · <button class="btn sm" type="button" data-goto="shop" style="min-height:0;padding:2px 8px">change</button>).</p>';
  const gap = openWithoutReminder();
  if (a.on && gap.length) h += '<div class="banner"><span><b>' + gap.length + " sent invoice" + (gap.length > 1 ? "s have" : " has") + " no reminder.</b> Set the automatic ones now?</span>" + '<button class="btn sm" type="button" data-act="autoAll">Set</button></div>';
  if (!R.length) return h + '<div class="empty"><h3>No reminders yet</h3>' + (a.on ? "Automatic reminders are on: they're set each time you send an invoice." : "Tap the <b>＋</b> button to set one.") + "</div>";
  const up = R.filter(r => r.status === "scheduled"), done = R.filter(r => r.status !== "scheduled").reverse();
  const item = r => { const inv = D().invoices.find(i => i.id === r.invoiceId) || {}; const c = custOf(inv); return '<button class="row" type="button" data-open-rem="' + esc(r.id) + '"><div class="main"><div class="t">' + esc(c.name || "Customer") + " · " + esc(inv.number || "") + '</div><div class="sub">' + esc(niceDT(r.when)) + " · " + esc([r.viaText ? "text" : "", r.viaEmail ? "email" : ""].filter(Boolean).join(" + ")) + (r.rule != null ? " · auto" : "") + '</div></div><div class="amt">' + remPill(r) + "</div></button>"; };
  if (up.length) h += '<div class="list">' + up.map(item).join("") + "</div>";
  if (done.length) h += '<div class="sec"><h2>Earlier</h2></div><div class="list">' + done.slice(0, 50).map(item).join("") + "</div>";
  return h;
}
function autoRulesText(rules) {
  const r = rules || settings().auto.rules || [];
  if (!r.length) return "no times set";
  return r.map(x => Number(x.n) ? x.n + " day" + (Number(x.n) === 1 ? "" : "s") + " " + (x.dir === "before" ? "before" : "after") + " due" : "on the due date").join(", ");
}
function viewShop() {
  if (!S.sd) S.sd = clone(settings());
  const d = S.sd, a = d.auto, m = d.msg;
  const f = (path, label, val, type, ph, im) => '<div class="field"><label for="s_' + path + '">' + label + '</label><input id="s_' + path + '" data-sd="' + path + '" type="' + (type || "text") + '"' + (im ? ' inputmode="' + im + '"' : "") + ' value="' + esc(val) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : "") + "></div>";
  const ta = (path, label, val, rows) => '<div class="field"><label for="s_' + path + '">' + label + '</label><textarea id="s_' + path + '" data-sd="' + path + '" style="min-height:' + (rows || 90) + 'px">' + esc(val) + "</textarea></div>";
  const P = {};
  P.biz = '<div class="card stack"><h3>My businesses</h3><p class="hint">Each business has its own name, logo, colour, bank account, invoice numbers, GST settings, products and stock. Every invoice stays with the business it was made under.</p><div class="list">' +
    bizList().map(b => { const n = D().invoices.filter(i => i.bizId === b.id && !i.sample).length; return '<button class="row" style="box-shadow:none;border:1px solid var(--line)" type="button" data-edit-biz="' + esc(b.id) + '">' + (b.logo ? '<img class="logo-sm" src="' + esc(b.logo) + '" alt="">' : '<span class="logo-sm" style="background:' + esc(b.color || "#E3A21A") + '"></span>') + '<div class="main"><div class="t">' + esc(b.name || "Unnamed business") + '</div><div class="sub">' + esc([b.prefix + "…", b.gstRegistered ? "GST registered" : "No GST", n + " invoice" + (n === 1 ? "" : "s")].join(" · ")) + '</div></div><span class="hint">Edit</span></button>'; }).join("") +
    '</div><button class="btn" type="button" data-act="addBiz">＋ Add another business</button></div>';
  P.look = lookCard(); P.fab = fabCard(); P.lock = lockCard();
  P.google = '<div class="card stack"><h3>Google link</h3><p class="hint">Connects the app to your Gmail and Google Drive: emails go from your Gmail with the PDF attached, every PDF is copied to your ShopMate folder in Drive (a sub-folder per business), and reminder emails go out on time even when your phone is off.</p>' +
    f("link.url", "Web app link", d.link.url, "url", "https://script.google.com/macros/s/…/exec") +
    '<div class="grid2"><button class="btn" type="button" data-act="testLink">Test link</button><button class="btn" type="button" data-act="driveBackup">Back up to Drive</button></div><button class="btn sm" type="button" data-act="driveRestore">Restore from Drive backup</button><div id="linkRes"></div>' +
    '<label class="toggle"><input type="checkbox" data-sd="smsLink"' + (d.smsLink ? " checked" : "") + "> Put a link to the PDF in texts (anyone with the link can view that invoice)</label></div>";
  P.storage = typeof storageCard === "function" ? storageCard(d) : "";
  P.backup = backupCard();
  P.sending = '<div class="card stack"><h3>Sending</h3><label class="toggle"><input type="checkbox" data-sd="quickSend"' + (d.quickSend ? " checked" : "") + '> One tap: “Send” goes straight to the customer\'s saved mobile and email</label><p class="hint">Turn this off to check and edit the message every time. You can always tap “Edit message first”.</p></div>';
  P.auto = '<div class="card stack"><h3>Automatic reminders</h3><label class="toggle"><input type="checkbox" data-sd="auto.on"' + (a.on ? " checked" : "") + "> When I send an invoice, set reminders for the customer</label>" +
    (a.rules.length ? a.rules.map((r, i) => '<div class="grid2" style="grid-template-columns:90px 1fr auto;align-items:end"><div class="field"><label for="ar_n' + i + '">Days</label><input id="ar_n' + i + '" type="number" inputmode="numeric" min="0" data-rule="' + i + '" data-f="n" value="' + esc(r.n) + '"></div><div class="field"><label for="ar_d' + i + '">When</label><select id="ar_d' + i + '" data-rule="' + i + '" data-f="dir"><option value="before"' + (r.dir === "before" ? " selected" : "") + '>before the due date</option><option value="after"' + (r.dir !== "before" ? " selected" : "") + '>after the due date</option></select></div><button class="iconbtn" type="button" aria-label="Remove this reminder" data-delrule="' + i + '">✕</button></div>').join("") : '<p class="hint">No reminder times yet.</p>') +
    '<button class="btn sm" type="button" data-act="addRule">＋ Add another reminder</button>' +
    f("auto.time", "Send at", a.time, "time") +
    '<label class="toggle"><input type="checkbox" data-sd="auto.text"' + (a.text ? " checked" : "") + '> By text</label><label class="toggle"><input type="checkbox" data-sd="auto.email"' + (a.email ? " checked" : "") + "> By email</label>" +
    '<p class="hint">0 days = on the due date. Reminders only go out while the invoice is unpaid; marking it paid cancels them.</p></div>';
  P.msgs = '<div class="card stack"><h3>Messages</h3><p class="tokens">These fill in by themselves: <code>{name}</code> <code>{number}</code> <code>{amount}</code> <code>{due}</code> <code>{bank}</code> <code>{paylink}</code> <code>{business}</code> <code>{phone}</code> <code>{specials}</code> <code>{link}</code></p>' +
    ta("msg.sendText", "Text when sending an invoice", m.sendText, 120) + f("msg.sendSubject", "Email subject when sending", m.sendSubject) + ta("msg.sendBody", "Email when sending", m.sendBody, 160) +
    ta("msg.remindText", "Reminder text", m.remindText, 110) + f("msg.remindSubject", "Reminder email subject", m.remindSubject) + ta("msg.remindBody", "Reminder email", m.remindBody, 160) +
    '<button class="btn sm" type="button" data-act="resetMsgs">Reset messages to the standard wording</button></div>';
  const save = '<button class="btn pri" type="button" data-act="saveShop" ' + (S.sdDirty ? "" : "disabled") + '>Save</button>';
  let h = "";
  const info = nativeInfo();
  if (NATIVE && info.exactAlarms === false) h += '<div class="card stack"><p class="hint">Allow “Alarms &amp; reminders” so reminder texts are ready exactly on time.</p><button class="btn sm" type="button" data-act="alarmPerm">Allow</button></div>';
  if (info.version) h += '<p class="hint">ShopMate AI · version ' + esc(info.version) + "</p>"; if (NATIVE && !WEB) h += '<button class="btn sm" type="button" data-act="updCheck">Check for updates</button>';
  P.about = '<div class="card stack"><h3>About</h3>' + h + '<p class="hint">Your data is kept on this phone. Use Backup to keep a copy in Google Drive or a file.</p></div>';
  P.features = typeof featsCard === "function" ? featsCard() : ""; P.licence = typeof licenceCard === "function" ? licenceCard() : ""; P.print = printCard(); P.invoice = invoiceCard(); P.import = importCard(); P.prep = prepSettingsCard(); P.share = shareAppCard(); P.reset = typeof resetCard === "function" ? resetCard() : ""; P.people = typeof peopleCard === "function" ? peopleCard() : ""; P.sync = syncCard();
  return settingsPage(P, save);
}

/* ================= sheets ================= */
function openSheet(kind, title, body, foot) {
  S.sheet = { kind };
  $("#sheet").innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="sheet-h"><button class="x" type="button" data-act="close" aria-label="Close">×</button><h2>' + esc(title) + '</h2></div><div class="sheet-b"><div class="in">' + body + "</div></div>" + (foot ? '<div class="sheet-f"><div class="in">' + foot + "</div></div>" : "") + "</div>";
}
function closeSheet() { S.sheet = null; S.draft = null; S.bc = null; S.bd = null; $("#sheet").innerHTML = ""; }

/* ---- invoice editor ---- */
function newInvoiceDraft(customerId) {
  const b = curBiz(), t = todayStr(), cs = bizCusts(b.id);
  return { id: null, bizId: b.id, customerId: customerId || (cs.find(c => !c.sample) || cs[0] || {}).id || "__new", newCust: { name: "", phone: "", email: "" }, custEdit: null, date: t, due: addDays(t, b.terms || 7), lines: [], note: b.defaultNote || "", showSpecials: true };
}
function openInvoiceEditor(d) {
  S.draft = d;
  const b = bizById(d.bizId);
  const custOpts = bizCusts(b.id).map(c => '<option value="' + esc(c.id) + '"' + (c.id === d.customerId ? " selected" : "") + ">" + esc(c.name) + "</option>").join("") + '<option value="__new"' + (d.customerId === "__new" ? " selected" : "") + ">＋ New customer…</option>";
  const bizSel = multiBiz() ? (d.id ? '<div class="kv"><span>Business</span><b>' + esc(b.name) + "</b></div>" : '<div class="field"><label for="e_biz">Business</label><select id="e_biz" data-d="bizId">' + bizList().map(x => '<option value="' + esc(x.id) + '"' + (x.id === d.bizId ? " selected" : "") + ">" + esc(x.name || "Unnamed") + "</option>").join("") + "</select></div>") : "";
  const body =
    '<div class="step-h">1 · Customer</div><div class="card stack">' + bizSel + '<div class="field"><label for="e_cust">Customer</label><select id="e_cust" data-d="customerId">' + custOpts + '</select></div><div id="newCustBox"></div></div>' +
    '<div class="step-h">2 · Items</div><div class="card stack"><div id="picks"></div><div id="lines"></div><button class="btn sm" type="button" data-act="addLine">＋ Other item (not in your list)</button><div id="totals"></div></div>' +
    '<div class="step-h">3 · Dates</div><div class="card stack"><div class="grid2"><div class="field"><label for="e_date">Date</label><input id="e_date" type="date" data-d="date" value="' + esc(d.date) + '"></div><div class="field"><label for="e_due">Payment due</label><input id="e_due" type="date" data-d="due" value="' + esc(d.due) + '"></div></div></div>' +
    '<div class="step-h">4 · Payment reminder</div><div class="card stack" id="remBox"></div>' +
    '<div class="step-h">Note (optional)</div><div class="card stack"><div class="field"><label for="e_note">Note to customer</label><textarea id="e_note" data-d="note" placeholder="Delivery details, thank-you, anything you want them to read">' + esc(d.note) + '</textarea></div><div id="specBox"></div></div>';
  openSheet("invEdit", d.id ? "Edit " + (d.number || "invoice") : "New invoice", body, '<div class="ftot"><span>Total</span><b class="num" id="ftotal">$0.00</b></div><button class="btn" type="button" data-act="cancelInv">Cancel</button><button class="btn" type="button" data-act="saveInvoice">Save</button><button class="btn pri" type="button" data-act="saveSend">Save &amp; send</button>');
  renderNewCust(); renderPicks(); renderSpecBox(); renderLines(); renderRemBox();
}
/* when to remind the customer if this invoice isn't paid: starts from Settings → Reminders, change it per invoice */
const REM_OPTS = [[-1, "1 day before due"], [0, "On the due date"], [1, "1 day after"], [3, "3 days after"], [7, "1 week after"], [14, "2 weeks after"]];
function draftRemDays(d) { if (Array.isArray(d.remDays)) return d.remDays; const a = settings().auto; return a.on ? [...new Set((a.rules || []).map(ruleKey))] : []; }
function renderRemBox() {
  const d = S.draft, el = $("#remBox"); if (!d || !el) return;
  const on = draftRemDays(d), c = d.customerId === "__new" ? d.newCust : (D().customers.find(x => x.id === d.customerId) || {});
  const how = [c.phone ? "text" : "", c.email && hasLink() ? "email" : ""].filter(Boolean).join(" and ");
  el.innerHTML = '<div class="lbl">If it isn\'t paid, remind them</div>' + boxBtns(REM_OPTS.map(([k, l]) => ['data-remday="' + k + '"', l, on.includes(k)]), "Reminders") +
    '<p class="hint" style="margin:0">' + (on.length ? "Sent by " + (how || "text or email once you add their mobile or email") + " at " + esc(settings().auto.time || "09:00") + ", after you send the invoice. Marking it paid cancels them." : "No reminders for this invoice.") + "</p>";
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-remday]"); if (!b || !S.draft) return;
  const k = Number(b.dataset.remday), cur = draftRemDays(S.draft).slice();
  S.draft.remDays = cur.includes(k) ? cur.filter(x => x !== k) : cur.concat(k).sort((x, y) => x - y);
  renderRemBox();
});
function renderPicks() {
  const d = S.draft, b = bizById(d.bizId), el = $("#picks"); if (!el) return;
  if (!b.products.length) { el.innerHTML = '<p class="hint">Add products to ' + esc(b.name) + " under Settings → Businesses and products to pick them here.</p>"; return; }
  // every product as a button, two to a row: tap = add it (tap again = one more); the added items show underneath
  const n = p => d.lines.filter(l => l.pid === p.id).reduce((t, l) => t + (Number(l.qty) || 0), 0);
  el.innerHTML = '<div class="lbl" style="margin-bottom:6px">Tap a product to add it</div>' + boxBtns(b.products.map((p, i) => ['data-quick="' + i + '"', p.name + (n(p) ? " · " + n(p) : ""), n(p) > 0]), "Products");
}

document.addEventListener("click", e => {
  const q = e.target.closest("[data-quick]"); if (!q || !S.draft) return;
  const pr = bizById(S.draft.bizId).products[+q.dataset.quick]; if (!pr) return;
  const ex = S.draft.lines.find(l => l.pid === pr.id && Number(l.price) === Number(pr.price));
  if (ex) ex.qty = (Number(ex.qty) || 0) + 1; else S.draft.lines.push({ pid: pr.id, name: pr.name, qty: 1, price: Number(pr.price) || 0, gst: !!pr.gst });
  renderLines(); renderPicks();
});
function renderSpecBox() {
  const d = S.draft, b = bizById(d.bizId), sb = $("#specBox");
  if (sb) sb.innerHTML = b.specials.some(x => x.active) ? '<label class="toggle"><input type="checkbox" data-d="showSpecials"' + (d.showSpecials ? " checked" : "") + "> Show this week's specials</label>" : '<p class="hint">Add specials to this business under My shop to advertise them on invoices.</p>';
}
/* Stock left for a tracked product if this draft is saved (the draft's own earlier use is given back first). */
function stockAfterDraft(p) {
  const d = S.draft, old = d.id ? ((D().invoices.find(x => x.id === d.id) || {}).stockUsed || {}) : {};
  const used = d.lines.filter(l => l.pid === p.id).reduce((n, l) => n + (Number(l.qty) || 0), 0);
  return r2((Number(p.stock) || 0) + (Number(old[p.id]) || 0) - used);
}
function renderNewCust() {
  const d = S.draft, box = $("#newCustBox"); if (!box) return;
  if (d.customerId === "__new") { box.innerHTML = '<div class="stack"><div class="field"><label for="n_name">Customer name</label><input id="n_name" data-nc="name" value="' + esc(d.newCust.name) + '" placeholder="e.g. Corner Café"></div><div class="grid2"><div class="field"><label for="n_phone">Mobile</label><input id="n_phone" type="tel" data-nc="phone" value="' + esc(d.newCust.phone) + '" placeholder="04xx xxx xxx"></div><div class="field"><label for="n_email">Email</label><input id="n_email" type="email" data-nc="email" value="' + esc(d.newCust.email) + '"></div></div><p class="hint">The invoice is sent to this mobile and email.</p></div>'; return; }
  const c = D().customers.find(x => x.id === d.customerId) || {};
  if (!d.custEdit || d.custEdit.id !== c.id) d.custEdit = { id: c.id, phone: c.phone || "", email: c.email || "" };
  box.innerHTML = '<div class="grid2"><div class="field"><label for="n_cphone">Mobile</label><input id="n_cphone" type="tel" data-ce="phone" value="' + esc(d.custEdit.phone) + '" placeholder="04xx xxx xxx"></div><div class="field"><label for="n_cemail">Email</label><input id="n_cemail" type="email" data-ce="email" value="' + esc(d.custEdit.email) + '" placeholder="Add email"></div></div><p class="hint">Saved to ' + esc(c.name || "the customer") + "'s details. Sending goes to these.</p>";
}
function renderLines() {
  const d = S.draft, el = $("#lines"); if (!el) return;
  el.innerHTML = d.lines.length ? d.lines.map((l, i) => '<div class="line"><input class="nm" aria-label="Item name" data-line="' + i + '" data-f="name" value="' + esc(l.name) + '" placeholder="Item"><button class="iconbtn" type="button" aria-label="Remove line" data-delline="' + i + '">✕</button><div class="ctrls"><div class="step"><button type="button" aria-label="Less" data-qty="' + i + '" data-dir="-1">−</button><input type="number" inputmode="decimal" aria-label="Quantity" data-line="' + i + '" data-f="qty" value="' + esc(l.qty) + '"><button type="button" aria-label="More" data-qty="' + i + '" data-dir="1">+</button></div><div class="price">$<input type="number" inputmode="decimal" step="0.01" aria-label="Unit price" data-line="' + i + '" data-f="price" value="' + esc(l.price) + '"></div><label class="toggle" style="min-height:0;font-size:12px"><input type="checkbox" data-line="' + i + '" data-f="gst"' + (l.gst ? " checked" : "") + ' style="width:16px;height:16px"> GST</label><span class="tot num" id="lt' + i + '"></span></div></div>').join("") : '<p class="hint">No items yet.</p>';
  renderTotals();
}
function renderTotals() {
  const d = S.draft, el = $("#totals"); if (!el) return;
  const b = bizById(d.bizId);
  d.lines.forEach((l, i) => { const t = $("#lt" + i); if (t) t.textContent = money((Number(l.qty) || 0) * (Number(l.price) || 0)); });
  const c = calc(d.lines, b);
  let h = '<div class="totals">';
  if (c.reg && c.gst) h += '<div><span>' + (c.mode === "ex" ? "Subtotal" : "Subtotal (excl. GST)") + '</span><span class="num">' + money(c.subtotal) + '</span></div><div><span>GST ' + c.rate + '%</span><span class="num">' + money(c.gst) + "</span></div>";
  const ft = $("#ftotal"); if (ft) ft.textContent = money(c.total);
  if (!c.reg) h += '<p class="hint">' + esc(b.name) + " isn't set as GST registered, so no GST is added.</p>";
  else if (c.mode === "ex") h += '<p class="hint">Prices are before GST; GST is added on top for ticked items.</p>';
  const short = b.products.filter(p => p.track && d.lines.some(l => l.pid === p.id) && stockAfterDraft(p) < 0);
  if (short.length) h += '<p class="hint" style="color:var(--bad)">Not enough stock: ' + esc(short.map(p => p.name + " (" + stockAfterDraft(p) + ")").join(", ")) + ". You can still save.</p>";
  el.innerHTML = h + "</div>";
  if (b.products.some(p => p.track)) renderPicks();
}
/* Apply stock changes for an invoice: give back what it used before, take what it uses now. */
function applyStock(inv, newLines, why) {
  const b = bizOf(inv), old = inv.stockUsed || {}, now = {};
  (newLines || []).forEach(l => { const p = b.products.find(x => x.id === l.pid); if (p && p.track) now[p.id] = r2((now[p.id] || 0) + (Number(l.qty) || 0)); });
  const ids = new Set([...Object.keys(old), ...Object.keys(now)]);
  ids.forEach(id => {
    const p = b.products.find(x => x.id === id); if (!p) return;
    const delta = r2((Number(old[id]) || 0) - (now[id] || 0));
    if (!delta) return;
    p.stock = r2((Number(p.stock) || 0) + delta);
    S.data.stockLog.unshift({ at: new Date().toISOString(), bizId: b.id, pid: id, name: p.name, change: delta, stock: p.stock, why: why + " " + (inv.number || "") });
  });
  if (S.data.stockLog.length > 500) S.data.stockLog.length = 500;
  return now;
}
/* leaving a new invoice half-finished keeps it as a draft, shown on top in red */
function autoSaveDraft(d) {
  const b = bizById(d.bizId), lines = d.lines.filter(l => (l.name || "").trim() && Number(l.qty)).map(l => ({ pid: l.pid || undefined, name: l.name.trim(), qty: Number(l.qty), price: r2(l.price), gst: !!l.gst }));
  if (!lines.length) return false;
  const c = D().customers.find(x => x.id === d.customerId), tot = calc(lines, b), now = new Date().toISOString();
  const snap = c ? { name: c.name, phone: c.phone || "", email: c.email || "", address: c.address || "" } : { name: (d.customerId === "__new" && d.newCust.name.trim()) || "", phone: "", email: "", address: "" };
  const taxSnap = { total: tot.total, gst: tot.gst, subtotal: tot.subtotal, gstFree: tot.gstFree, taxReg: tot.reg, gstMode: tot.mode, gstRate: tot.rate };
  const specials = d.showSpecials ? b.specials.filter(x => x.active && x.title).map(x => ({ title: x.title, detail: x.detail })) : [];
  let inv; const old = d.id && D().invoices.find(x => x.id === d.id);
  if (old) { if (!old.autoDraft) return false; inv = { ...old, customerId: c ? c.id : "", customer: snap, date: d.date, due: d.due, lines, note: d.note, specials, ...taxSnap }; inv.stockUsed = applyStock(old, lines, "Invoice edited"); }
  else { const no = Math.max(1, parseInt(b.nextNo) || 1); inv = { id: uid(), bizId: b.id, number: (b.prefix || "") + pad(no), customerId: c ? c.id : "", customer: snap, date: d.date, due: d.due, lines, note: d.note, specials, ...taxSnap, status: "draft", autoDraft: true, createdAt: now, history: [{ at: now, what: "Saved as a draft (left unfinished)" }] }; b.nextNo = no + 1; inv.stockUsed = applyStock(inv, lines, "Sold on"); }
  saveDoc("invoices", inv); return true;
}
/* a clear in-app question instead of the browser's pop-up */
function askConfirm(o, yes) {
  const el = document.createElement("div"); el.className = "adlg"; el.setAttribute("role", "alertdialog"); el.setAttribute("aria-modal", "true");
  el.innerHTML = '<div class="adbox"><div class="adi" aria-hidden="true">' + (o.icon || "⚠️") + '</div><h3>' + esc(o.title) + '</h3><p>' + o.body + '</p><div class="adbtns"><button class="btn" type="button" data-adno>' + esc(o.keep || "Cancel") + '</button><button class="btn danger" type="button" data-adyes>' + esc(o.ok || "Yes") + "</button></div></div>";
  const close = () => el.remove();
  el.addEventListener("click", e => { if (e.target.closest("[data-adyes]")) { close(); yes(); } else if (e.target.closest("[data-adno]") || e.target === el) close(); });
  document.body.appendChild(el); const k = el.querySelector("[data-adno]"); if (k) k.focus();
}
function discardDraft(id) {
  const inv = D().invoices.find(x => x.id === id); if (!inv) return;
  try { binAdd({ cust: [], inv: [inv], rem: [] }); } catch (e) { }
  if (inv.stockUsed) applyStock(inv, [], "Draft discarded");
  const b = bizById(inv.bizId); if (b && inv.number === (b.prefix || "") + pad(Math.max(1, parseInt(b.nextNo) || 1) - 1)) { b.nextNo = Math.max(1, (parseInt(b.nextNo) || 1) - 1); persist(); }
  S.data.reminders = S.data.reminders.filter(r => r.invoiceId !== id); delDoc("invoices", id);
}
function unfinished() { return D().invoices.filter(i => i.autoDraft && i.status === "draft" && inView(i)); }
function draftBanner() {
  const u = unfinished(); if (!u.length) return "";
  return u.map(i => '<div class="dbanner"><button class="dres" type="button" data-resume="' + esc(i.id) + '"><span class="di" aria-hidden="true">✏️</span><span class="dm"><b>Unfinished invoice</b><span>' + esc(custOf(i).name || "No customer yet") + " · " + money(i.total) + " · " + esc(i.number) + '</span></span><span class="dgo">Continue ›</span></button><button class="ddis" type="button" data-discard="' + esc(i.id) + '" aria-label="Delete this unfinished invoice">✕</button></div>').join("");
}
document.addEventListener("click", e => { const x = e.target.closest("[data-discard]"); if (!x) return; const inv = D().invoices.find(i => i.id === x.dataset.discard); if (!inv) return;
  askConfirm({ icon: "🗑️", title: "Delete this unfinished invoice?", body: "<b>" + esc(custOf(inv).name || "No customer yet") + "</b> · " + money(inv.total) + " · " + esc(inv.number) + "<br>Nothing has been sent to the customer. You can bring it back for 30 days from More → Recently deleted.", ok: "Yes, delete it", keep: "Keep it" }, () => { discardDraft(inv.id); toast("Unfinished invoice deleted"); }); });
document.addEventListener("click", e => { const b = e.target.closest("[data-resume]"); if (!b) return; const inv = D().invoices.find(x => x.id === b.dataset.resume); if (!inv) return; closeSheet(); openInvoiceEditor({ ...newInvoiceDraft(), ...clone(inv), customerId: inv.customerId || newInvoiceDraft().customerId, newCust: { name: "", phone: "", email: "" }, custEdit: null, showSpecials: !!(inv.specials && inv.specials.length) }); });
{ const _cs = closeSheet; closeSheet = function () { const d = S.draft; if (S.sheet && S.sheet.kind === "invEdit" && d && !d._done) { d._done = true; try { if (autoSaveDraft(d)) setTimeout(() => toast("Saved as a draft. It's at the top of Invoices and Home"), 50); } catch (e) { } } return _cs.apply(this, arguments); }; }
function saveInvoice(andSend) {
  const d = S.draft, b = bizById(d.bizId);
  if (d.customerId === "__new" && !d.newCust.name.trim()) return toast("Add the customer's name.", true);
  const lines = d.lines.filter(l => (l.name || "").trim() && Number(l.qty)).map(l => ({ pid: l.pid || undefined, name: l.name.trim(), qty: Number(l.qty), price: r2(l.price), gst: !!l.gst }));
  if (!lines.length) return toast("Add at least one item.", true);
  let customerId = d.customerId;
  if (customerId === "__new") { customerId = uid(); saveDoc("customers", { id: customerId, bizId: d.bizId || curBiz().id, name: d.newCust.name.trim(), phone: d.newCust.phone.trim(), email: d.newCust.email.trim(), address: "", note: "", createdAt: new Date().toISOString() }); }
  else if (d.custEdit && d.custEdit.id === customerId) {
    const c0 = D().customers.find(x => x.id === customerId);
    if (c0 && (c0.phone || "") !== d.custEdit.phone.trim() || c0 && (c0.email || "") !== d.custEdit.email.trim()) saveDoc("customers", { ...c0, phone: d.custEdit.phone.trim(), email: d.custEdit.email.trim() });
  }
  const c = D().customers.find(x => x.id === customerId);
  const tot = calc(lines, b), now = new Date().toISOString();
  const specials = d.showSpecials ? b.specials.filter(x => x.active && x.title).map(x => ({ title: x.title, detail: x.detail })) : [];
  const custSnap = { name: c.name, phone: c.phone || "", email: c.email || "", address: c.address || "" };
  const taxSnap = { total: tot.total, gst: tot.gst, subtotal: tot.subtotal, gstFree: tot.gstFree, taxReg: tot.reg, gstMode: tot.mode, gstRate: tot.rate };
  let inv, dueChanged = false;
  if (d.id) {
    const old = D().invoices.find(x => x.id === d.id) || {};
    dueChanged = old.due !== d.due;
    inv = { ...old, customerId, customer: custSnap, date: d.date, due: d.due, lines, note: d.note, specials, ...taxSnap, history: [...(old.history || []), { at: now, what: "Edited" }] };
    delete inv.sample;
    inv.stockUsed = applyStock(old, lines, "Invoice edited");
  } else {
    const no = Math.max(1, parseInt(b.nextNo) || 1);
    inv = { id: uid(), bizId: b.id, number: (b.prefix || "") + pad(no), customerId, customer: custSnap, date: d.date, due: d.due, lines, note: d.note, specials, ...taxSnap, status: "draft", createdAt: now, history: [{ at: now, what: "Created" }] };
    b.nextNo = no + 1;
    inv.stockUsed = applyStock(inv, lines, "Sold on");
  }
  const remChanged = Array.isArray(d.remDays) && JSON.stringify(d.remDays) !== JSON.stringify(inv.remDays);
  if (Array.isArray(d.remDays)) inv.remDays = d.remDays.slice();
  inv.autoDraft = false; d._done = true;
  saveDoc("invoices", inv);
  closeSheet();
  if ((dueChanged || remChanged) && inv.status === "sent") rescheduleAuto(inv, remChanged ? "Reminders changed" : "");
  if (andSend) sendInvoice(inv, false);
  else openInvoice(inv.id);
}

/* ---- invoice detail ---- */
const ic = p => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + "</svg>";
const I = { send: ic('<path d="M3 11 21 3l-8 18-2-8z"/>'), share: ic('<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>'), bell: ic('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>'), ok: ic('<path d="m5 12 4 4 10-10"/>'), edit: ic('<path d="M4 20h4L19 9l-4-4L4 16z"/>'), bin: ic('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>') };
function openInvoice(id) {
  const inv = D().invoices.find(x => x.id === id); if (!inv) return;
  S.draft = null;
  const st = statusOf(inv), c = custOf(inv), overdue = st.k === "over", rems = D().reminders.filter(r => r.invoiceId === inv.id && r.status !== "cancelled");
  const bits = [inv.number || "–", niceDate(inv.date), (inv.status === "paid" ? "Paid " + (inv.paidAt ? niceDate(String(inv.paidAt).slice(0, 10)) : "") : "Due " + niceDate(inv.due)).trim(), (inv.lines || []).length + " item" + ((inv.lines || []).length === 1 ? "" : "s")].concat(multiBiz() ? [bizOf(inv).name] : []);
  const body =
    '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><div><div class="lbl">' + esc(c.name || "No customer") + '</div><div style="font-size:24px;line-height:1.1;font-weight:800" class="num">' + money(inv.total) + '</div></div><span class="pill ' + st.cls + '">' + esc(st.label) + "</span></div>" +
    '<div class="sub" style="margin-top:-8px;white-space:normal">' + esc(bits.join(" · ")) + "</div>" +
    (inv.sample ? '<p class="hint"><span class="pill p-sample">Sample</span> An example so you can see how invoices look. Delete it whenever you like.</p>' : "") +
    paperHTML(inv) +
    (rems.length ? '<div class="card stack"><div class="lbl">Reminders</div>' + rems.map(r => '<button class="row" style="box-shadow:none;padding:6px 0" type="button" data-open-rem="' + esc(r.id) + '"><div class="main"><div class="t">' + esc(niceDT(r.when)) + '</div><div class="sub">' + esc(remState(r)) + '</div></div><div class="amt">' + remPill(r) + "</div></button>").join("") + "</div>" : "") +
    (() => { const H = (inv.history || []).slice().reverse(), one = h => "<span>" + esc(niceDT(h.at)) + " · " + esc(h.what) + "</span>"; return '<div class="card"><div class="lbl" style="margin-bottom:6px">History</div><div class="hist">' + (H[0] ? one(H[0]) : "<span>No history yet</span>") + "</div>" + (H.length > 1 ? '<details class="histmore"><summary>Show all ' + H.length + '</summary><div class="hist">' + H.slice(1).map(one).join("") + "</div></details>" : "") + "</div>"; })() +
    '<div class="actions">' +
    (overdue && inv.status !== "paid" ? '<button class="btn pri wide" type="button" data-act="remindNow">' + I.bell + "Send payment reminder now</button>" : "") +
    (inv.status !== "paid" ? '<button class="btn pri wide" type="button" data-act="togglePaid">' + I.ok + "Mark paid</button>" : "") +
    '<button class="btn ' + (inv.status === "draft" && !overdue ? "pri" : "") + ' wide" type="button" data-act="quickSend">' + I.send + '<span>' + (inv.status === "draft" ? "Send invoice" : "Send again") + '<span class="sub2">' + esc(sendTargets(inv)) + "</span></span></button>" +
    '</div><div class="kmenu actions" id="invMenu" hidden>' +
    '<button class="btn" type="button" data-act="sharePdf">' + I.share + 'Share PDF</button><button class="btn" type="button" data-act="editInvoice">' + I.edit + "Edit invoice</button>" +
    '<button class="btn" type="button" data-act="openSchedule">' + I.bell + 'Schedule reminder</button><button class="btn" type="button" data-act="openSend">' + I.send + "Edit reminder message</button>" +
    (inv.status === "paid" ? '<button class="btn" type="button" data-act="togglePaid">' + I.ok + "Mark unpaid</button>" : "") +
    '<button class="btn danger" type="button" data-act="delInvoice">' + I.bin + "Delete invoice</button></div>";
  openSheet("inv", inv.number || "Invoice", body);
  $("#sheet .sheet-h").insertAdjacentHTML("beforeend", '<button class="kebab" type="button" data-kebab="invMenu" aria-label="More options" aria-expanded="false">' + icon("dots") + "</button>");
  S.sheet.invId = inv.id;
}
function paperHTML(inv) {
  const b = bizOf(inv), k = b.bank, c = custOf(inv), cc = invCalc(inv), bg = b.color || "#E3A21A", ink = inkOn(bg);
  const LG = invLogo(b), logoTag = invOn("logo") ? logoTagFor(b, LG, 44, 72) : "";
  const taxable = cc.reg && inv.lines.some(l => l.gst) && inv.lines.some(l => !l.gst);
  return '<div class="paper" aria-label="Invoice preview"><div class="ph" style="background:' + esc(bg) + ';color:' + ink + ';border-bottom-color:rgba(0,0,0,.18)"><div style="display:flex;gap:10px;align-items:center;min-width:0">' + (LG.pos === "left" ? logoTag : "") + '<div><b>' + esc(b.name || "Your business") + '</b><div style="font-size:11px">' + esc(b.tagline) + '</div></div></div><div style="text-align:right;display:flex;gap:10px;align-items:center;justify-content:flex-end">' + (LG.pos === "right" ? logoTag : "") + '<div><b style="font-size:14px">' + (cc.reg ? "TAX INVOICE" : "INVOICE") + '</b><div class="num">' + esc(inv.number) + "</div></div></div>" + (LG.pos === "center" ? '<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none">' + logoTag + "</div>" : "") + "</div>" +
    '<div class="pb"><div class="grid2"><div><div class="muted" style="font-size:10.5px;text-transform:uppercase;letter-spacing:.05em">Bill to</div><b>' + esc(c.name) + "</b>" + (invOn("custContact") ? "<div>" + esc(c.address || "") + "</div><div>" + esc(c.phone || "") + "</div><div>" + esc(c.email || "") + "</div>" : "") + '</div><div style="text-align:right"><div>Date <b>' + esc(niceDate(inv.date)) + "</b></div>" + (invOn("due") ? "<div>Due <b>" + esc(niceDate(inv.due)) + "</b></div>" : "") + (b.abn && invOn("abn") ? "<div>ABN " + esc(b.abn) + "</div>" : "") + "</div></div>" +
    '<table><thead><tr><th>Item</th><th class="r">Qty</th><th class="r">Price</th><th class="r">Amount</th></tr></thead><tbody>' + inv.lines.map(l => "<tr><td>" + esc(l.name) + (taxable && l.gst ? " *" : "") + '</td><td class="r num">' + esc(l.qty) + '</td><td class="r num">' + money(l.price) + '</td><td class="r num">' + money(l.qty * l.price) + "</td></tr>").join("") + "</tbody></table>" +
    '<div style="text-align:right">' + totalsRows(inv).map(r => r[2] ? '<b style="font-size:16px;display:block">' + esc(r[0]) + " " + r[1] + "</b>" : '<div class="muted">' + esc(r[0]) + " " + r[1] + "</div>").join("") + (taxable ? '<div class="muted" style="font-size:11px">* GST applies to these items</div>' : "") + "</div>" +
    (() => { const pl = payLinkOf(bizOf(inv)), h = (invOn("bank") ? "<div>" + esc(k.accountName || "Add bank details to this business in My shop") + (k.bankName ? " · " + esc(k.bankName) : "") + "</div>" + (k.bsb || k.accountNumber ? '<div class="num">BSB ' + esc(k.bsb || "—") + " · Acc " + esc(k.accountNumber || "—") + "</div>" : "") : "") + (invOn("payId") && k.payId ? "<div><b>PayID " + esc(k.payId) + "</b></div>" : "") + (invOn("ref") ? "<div>Reference: " + esc(inv.number) + "</div>" : "") + (invOn("payLink") && pl ? '<div><a href="' + esc(pl) + '" target="_blank" rel="noopener">Pay online</a></div>' : ""); return h ? '<div class="box"><b>How to pay</b>' + h + "</div>" : ""; })() +
    (invOn("specials") && inv.specials && inv.specials.length ? '<div class="spec"><b>Specials</b>' + inv.specials.map(x => "<div><b>" + esc(x.title) + "</b>" + (x.detail ? " — " + esc(x.detail) : "") + "</div>").join("") + "</div>" : "") +
    (invOn("note") && inv.note ? '<div' + (/changed|new account|updated|please note/i.test(inv.note) ? ' class="pnotice"' : "") + ">" + esc(inv.note).replace(/\n/g, "<br>") + "</div>" : "") +
    (invOn("footer") ? '<div class="muted" style="font-size:11px">' + esc([b.phone, b.email, b.address].filter(Boolean).join(" · ")) + "</div>" : "") + "</div></div>";
}
function logInv(inv, what, extra) {
  const cur = D().invoices.find(x => x.id === inv.id) || inv;
  const next = { ...cur, ...(extra || {}), history: [...(cur.history || []), { at: new Date().toISOString(), what }] };
  saveDoc("invoices", next);
  return next;
}

/* ---- send now ---- */
function sendTargets(inv) {
  const c = custOf(inv), t = [];
  if (c.phone) t.push("Text " + c.phone);
  if (c.email) t.push(hasLink() ? "Email " + c.email : "Email needs Google link");
  return t.length ? t.join(" · ") : "Add the customer's mobile or email";
}
function openSend(inv, reminder) {
  const c = custOf(inv), s = settings(), m = s.msg;
  const linkOk = hasLink();
  const body =
    '<div class="card stack"><label class="chk"><input type="checkbox" id="m_email"' + (c.email && linkOk ? " checked" : "") + (linkOk ? "" : " disabled") + "> Email with PDF</label>" +
    (linkOk ? "" : '<p class="hint">Set up the Google link in My shop to send emails.</p>') +
    '<div class="field"><label for="m_to">Email</label><input id="m_to" type="email" value="' + esc(c.email || "") + '" placeholder="customer@email.com"></div>' +
    '<div class="field"><label for="m_sub">Subject</label><input id="m_sub" value="' + esc(fill(reminder ? m.remindSubject : m.sendSubject, inv)) + '"></div>' +
    '<div class="field"><label for="m_body">Email message</label><textarea id="m_body" style="min-height:170px">' + esc(fill(reminder ? m.remindBody : m.sendBody, inv)) + "</textarea></div></div>" +
    '<div class="card stack"><label class="chk"><input type="checkbox" id="m_sms"' + (c.phone ? " checked" : "") + "> Text message</label>" +
    '<div class="field"><label for="m_phone">Mobile</label><input id="m_phone" type="tel" value="' + esc(c.phone || "") + '" placeholder="04xx xxx xxx"></div>' +
    '<div class="field"><label for="m_text">Text</label><textarea id="m_text" style="min-height:130px">' + esc(fill(reminder ? m.remindText : m.sendText, inv, linkOk && s.smsLink)) + "</textarea></div>" +
    (linkOk && s.smsLink ? '<p class="hint"><code>{link}</code> becomes a link to the PDF in your Google Drive.</p>' : "") + "</div>" +
    '<p class="hint">Texts go from this phone\'s SIM. Emails go from your Gmail, and a copy of the PDF is saved to Google Drive. A new mobile or email typed here is saved to the customer.</p><div id="sendRes"></div>';
  openSheet("send", reminder ? "Payment reminder" : "Send " + inv.number, body, (reminder ? '<button class="btn" type="button" data-act="back">Back</button>' : '<button class="btn" type="button" data-act="saveNoSend">💾 Save, send later</button>') + '<button class="btn pri" type="button" data-act="doSend">Send now</button>');
  S.sheet.invId = inv.id; S.sheet.reminder = !!reminder; S.sheet.backTo = inv.id;
}
/* One tap: send straight to the customer's saved mobile and email using the standard wording. */
function sendInvoice(inv, reminder) {
  const c = custOf(inv), s = settings(), m = s.msg, linkOk = hasLink();
  if (!s.quickSend) return openSend(inv, reminder);
  const email = c.email && linkOk ? { to: c.email, subject: fill(reminder ? m.remindSubject : m.sendSubject, inv), body: fill(reminder ? m.remindBody : m.sendBody, inv) } : null;
  const sms = c.phone ? { phone: c.phone, text: fill(reminder ? m.remindText : m.sendText, inv, linkOk && s.smsLink) } : null;
  if (!email && !sms) { toast(c.email && !linkOk ? "Emails need the Google link (My shop). Add a mobile to text instead." : "Add the customer's mobile or email first.", true); return openSend(inv, reminder); }
  openSheet("send", (reminder ? "Reminder · " : "Sending ") + inv.number, '<div class="card stack"><div class="kv"><span>To</span><b>' + esc(c.name || "") + "</b></div>" + (sms ? '<div class="kv"><span>Text</span><span>' + esc(sms.phone) + "</span></div>" : "") + (email ? '<div class="kv"><span>Email</span><span>' + esc(email.to) + "</span></div>" : "") + (c.email && !linkOk ? '<p class="hint">Email skipped: set up the Google link in My shop.</p>' : "") + '</div><div id="sendRes"><div class="card res"><div><span>Sending…</span></div></div></div>', '<button class="btn" type="button" data-act="back">Done</button>');
  S.sheet.invId = inv.id; S.sheet.reminder = !!reminder; S.sheet.backTo = inv.id;
  deliver(inv, reminder, email, sms);
}
async function doSend() {
  const inv = D().invoices.find(x => x.id === S.sheet.invId); if (!inv) return;
  const reminder = S.sheet.reminder;
  const wantEmail = $("#m_email").checked, wantSms = $("#m_sms").checked;
  const to = $("#m_to").value.trim(), phone = $("#m_phone").value.trim();
  if (!wantEmail && !wantSms) return toast("Tick email, text or both.", true);
  if (wantEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return toast("Enter a valid email address.", true);
  if (wantSms && phone.replace(/[^\d]/g, "").length < 8) return toast("Enter a mobile number.", true);
  const btn = $('[data-act="doSend"]'); btn.disabled = true; btn.textContent = "Sending…";
  await deliver(inv, reminder, wantEmail ? { to, subject: $("#m_sub").value, body: $("#m_body").value } : null, wantSms ? { phone, text: $("#m_text").value } : null);
  if (btn.isConnected) { btn.disabled = false; btn.textContent = "Send now"; }
}
async function deliver(inv, reminder, email, sms) {
  const res = await nat("send", { link: link(), pdf: pdfModel(inv), filename: pdfName(inv), ...sendExtras(inv), smsLink: settings().smsLink, email, sms });
  const lines = [];
  if (email) lines.push(res.email && res.email.ok ? '<div><span class="ok">✓</span><span>Emailed to ' + esc(email.to) + "</span></div>" : '<div><span class="no">✕</span><span>Email not sent: ' + esc((res.email && res.email.error) || res.error || "") + "</span></div>");
  if (sms) lines.push(res.sms && res.sms.ok ? '<div><span class="ok">✓</span><span>Text ready in Messages for ' + esc(sms.phone) + " - tap Send there</span></div>" : '<div><span class="no">✕</span><span>Text not sent: ' + esc((res.sms && res.sms.error) || res.error || "") + "</span></div>");
  if (res.drive && res.drive.ok) lines.push('<div><span class="ok">✓</span><span>PDF saved to Google Drive</span></div>');
  const box = $("#sendRes"); if (box) box.innerHTML = '<div class="card res">' + lines.join("") + "</div>";
  const emailOk = !!(email && res.email && res.email.ok), smsOk = !!(sms && res.sms && res.sms.ok);
  if (!emailOk && !smsOk) return;
  // Remember new contact details typed when sending
  const c = D().customers.find(x => x.id === inv.customerId);
  if (c && ((emailOk && email.to !== c.email) || (smsOk && sms.phone !== c.phone))) saveDoc("customers", { ...c, email: emailOk ? email.to : c.email, phone: smsOk ? sms.phone : c.phone });
  const how = [emailOk ? "email" : "", smsOk ? "text" : ""].filter(Boolean).join(" + ");
  const extra = {};
  if (res.fileUrl) extra.fileUrl = res.fileUrl;
  if (!reminder && inv.status !== "paid") { extra.status = "sent"; extra.sentAt = new Date().toISOString(); }
  const updated = logInv(inv, (reminder ? "Payment reminder sent by " : "Sent by ") + how, extra);
  toast(reminder ? "Reminder sent" : "Invoice sent");
  if (!reminder) await autoReminder(updated);
  setTimeout(() => { if (S.sheet && S.sheet.kind === "send" && S.sheet.invId === inv.id) openInvoice(inv.id); }, 1800);
}

/* ---- reminders ---- */
const ruleKey = r => (r.dir === "before" ? -1 : 1) * (Number(r.n) || 0);
async function autoReminder(inv, quiet) {
  const a = settings().auto, own = Array.isArray(inv.remDays);
  if ((!own && !a.on) || inv.status === "paid" || !inv.due) return 0;
  const mine = D().reminders.filter(r => r.invoiceId === inv.id && r.status !== "cancelled");
  if (mine.some(r => r.status === "scheduled" && r.rule == null)) return 0; // already has a reminder you set yourself
  const c = custOf(inv);
  const viaText = (own || a.text) && !!c.phone, viaEmail = (own ? true : a.email) && !!c.email && hasLink();
  if (!viaText && !viaEmail) { if (!quiet) toast("No reminder set: " + (c.name || "the customer") + " has no mobile" + (hasLink() ? " or email" : "") + ".", true); return 0; }
  const m = settings().msg;
  let n = 0, first = null;
  const keys = [...new Set(own ? inv.remDays.map(Number) : (a.rules || []).map(ruleKey))].sort((x, y) => x - y);
  for (const k of keys) {
    if (mine.some(r => r.rule === k)) continue;
    const when = new Date(addDays(inv.due, k) + "T" + (a.time || "09:00") + ":00");
    if (when.getTime() < Date.now() + 60000) continue;
    const before = k < 0;
    const r = await scheduleReminder(inv, { when, viaText, viaEmail, phone: c.phone, to: c.email, rule: k,
      text: before ? fill(m.remindText, inv).replace(/was due on/g, "is due on") : fill(m.remindText, inv),
      subject: fill(m.remindSubject, inv),
      body: before ? fill(m.remindBody, inv).replace(/was due on/g, "is due on") : fill(m.remindBody, inv) }, true);
    if (r) { n++; if (!first) first = r; }
  }
  if (n && !quiet) toast(n === 1 ? "Reminder set for " + niceDT(first.when) : n + " reminders set, first " + niceDT(first.when));
  return n;
}
/* Due date changed: move the automatic reminders. */
async function rescheduleAuto(inv, why) {
  const ids = pendingRems(inv.id).filter(r => r.rule != null).map(r => r.id);
  if (!ids.length && !why) return;
  await cancelReminders(ids);
  S.data.reminders = S.data.reminders.filter(r => !ids.includes(r.id));
  persist();
  const n = await autoReminder(D().invoices.find(i => i.id === inv.id), true);
  toast((why || "Due date changed") + " · " + n + " reminder" + (n === 1 ? "" : "s") + " set");
}
async function scheduleReminder(inv, o, quiet) {
  const id = "r" + uid();
  const res = await nat("schedule", {
    id, when: o.when.getTime(), label: (custOf(inv).name || "") + " · " + inv.number,
    link: link(), pdf: pdfModel(inv), filename: pdfName(inv), ...sendExtras(inv),
    sms: o.viaText ? { phone: o.phone, text: o.text } : null,
    email: o.viaEmail ? { to: o.to, subject: o.subject, body: o.body } : null
  });
  const textOk = o.viaText ? !!(res.sms && res.sms.ok) : false, emailOk = o.viaEmail ? !!(res.email && res.email.ok) : false;
  const errs = [];
  if (o.viaText && !textOk) errs.push("Text: " + ((res.sms && res.sms.error) || res.error || "not set"));
  if (o.viaEmail && !emailOk) errs.push("Email: " + ((res.email && res.email.error) || res.error || "not set"));
  if (!textOk && !emailOk) { toast(errs.join(" · ") || "Reminder not set", true); return null; }
  if (errs.length) toast(errs.join(" · "), true);
  if (o.viaText && res.sms && res.sms.exact === false) toast("Allow “Alarms & reminders” in My shop so texts are ready exactly on time.", true);
  const rem = { id, invoiceId: inv.id, rule: o.rule != null ? o.rule : null, when: o.when.toISOString(), viaText: textOk, viaEmail: emailOk, phone: o.phone || "", to: o.to || "", text: o.text, subject: o.subject, body: o.body, status: "scheduled", textStatus: textOk ? "scheduled" : null, emailStatus: emailOk ? "scheduled" : null, createdAt: new Date().toISOString() };
  saveDoc("reminders", rem);
  logInv(inv, (o.rule != null ? "Automatic reminder" : "Reminder") + " scheduled for " + niceDT(rem.when) + " by " + [textOk ? "text" : "", emailOk ? "email" : ""].filter(Boolean).join(" + "));
  return rem;
}
function openSchedule(inv) {
  const c = custOf(inv), m = settings().msg, a = settings().auto;
  const firstAfter = (a.rules || []).map(ruleKey).filter(k => k >= 0).sort((x, y) => x - y)[0] || 0;
  let when = new Date(addDays(inv.due || todayStr(), firstAfter) + "T" + (a.time || "09:00") + ":00");
  if (when.getTime() < Date.now() + 15 * 60000) { when = new Date(Date.now() + 3600e3); when.setMinutes(0, 0, 0); }
  const linkOk = hasLink();
  const at = (dayStr, time) => localInput(new Date(dayStr + "T" + (time || a.time || "09:00") + ":00"));
  const presets = [["Tomorrow", at(addDays(todayStr(), 1))], ["In 3 days", at(addDays(todayStr(), 3))], ["In a week", at(addDays(todayStr(), 7))]];
  if (inv.due && inv.due > todayStr()) presets.push(["On due date", at(inv.due)]);
  if (inv.due) presets.push(["1 week after due", at(addDays(inv.due, 7))]);
  const body =
    '<div class="card stack"><div class="lbl">' + esc(c.name || "") + " · " + esc(inv.number) + " · " + money(inv.total) + '</div><div class="field"><label for="s_when">Send at</label><input id="s_when" type="datetime-local" value="' + esc(localInput(when)) + '"></div><div class="chips">' + presets.filter(p => new Date(p[1]).getTime() > Date.now() + 60000).map(p => '<button class="chip" type="button" data-when="' + esc(p[1]) + '">' + esc(p[0]) + "</button>").join("") + "</div></div>" +
    '<div class="card stack"><label class="chk"><input type="checkbox" id="s_sms"' + (c.phone ? " checked" : "") + "> Text message</label>" +
    '<div class="field"><label for="s_phone">Mobile</label><input id="s_phone" type="tel" value="' + esc(c.phone || "") + '"></div>' +
    '<div class="field"><label for="s_text">Text</label><textarea id="s_text" style="min-height:120px">' + esc(fill(m.remindText, inv)) + "</textarea></div></div>" +
    '<div class="card stack"><label class="chk"><input type="checkbox" id="s_email"' + (c.email && linkOk ? " checked" : "") + (linkOk ? "" : " disabled") + "> Email with PDF</label>" +
    (linkOk ? "" : '<p class="hint">Set up the Google link in My shop to schedule emails.</p>') +
    '<div class="field"><label for="s_to">Email</label><input id="s_to" type="email" value="' + esc(c.email || "") + '"></div>' +
    '<div class="field"><label for="s_sub">Subject</label><input id="s_sub" value="' + esc(fill(m.remindSubject, inv)) + '"></div>' +
    '<div class="field"><label for="s_body">Email message</label><textarea id="s_body" style="min-height:160px">' + esc(fill(m.remindBody, inv)) + "</textarea></div></div>" +
    '<p class="hint">The text goes from this phone at that time (the phone needs to be on). The email goes from your Gmail through Google, even if your phone is off. Both are cancelled if you mark the invoice paid.</p>';
  openSheet("sched", "Schedule reminder", body, '<button class="btn" type="button" data-act="back">Back</button><button class="btn pri" type="button" data-act="doSchedule">Schedule</button>');
  S.sheet.invId = inv.id; S.sheet.backTo = inv.id;
}
async function doSchedule() {
  const inv = D().invoices.find(x => x.id === S.sheet.invId); if (!inv) return;
  const w = $("#s_when").value; if (!w) return toast("Pick a date and time.", true);
  const when = new Date(w); if (when.getTime() < Date.now() + 60000) return toast("Pick a time in the future.", true);
  const viaText = $("#s_sms").checked, viaEmail = $("#s_email").checked;
  if (!viaText && !viaEmail) return toast("Tick text, email or both.", true);
  const phone = $("#s_phone").value.trim(), to = $("#s_to").value.trim();
  if (viaText && phone.replace(/[^\d]/g, "").length < 8) return toast("Enter a mobile number.", true);
  if (viaEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return toast("Enter a valid email address.", true);
  const btn = $('[data-act="doSchedule"]'); btn.disabled = true; btn.textContent = "Scheduling…";
  const r = await scheduleReminder(inv, { when, viaText, viaEmail, phone, to, text: $("#s_text").value, subject: $("#s_sub").value, body: $("#s_body").value });
  btn.disabled = false; btn.textContent = "Schedule";
  if (r) { toast("Reminder set for " + niceDT(r.when)); openInvoice(inv.id); }
}
function openReminder(r) {
  const inv = D().invoices.find(i => i.id === r.invoiceId) || {}, c = custOf(inv);
  const body = '<div class="card stack"><div class="kv"><span>Customer</span><b>' + esc(c.name || "") + "</b></div>" + '<div class="kv"><span>Invoice</span><span>' + esc(inv.number || "") + " · " + money(inv.total) + "</span></div>" +
    '<div class="kv"><span>When</span><span>' + esc(niceDT(r.when)) + "</span></div>" + '<div class="kv"><span>Status</span><span>' + esc(remState(r)) + "</span></div>" + (r.error ? '<p class="hint">' + esc(r.error) + "</p>" : "") + "</div>" +
    (r.viaText ? '<div class="card stack"><div class="lbl">Text to ' + esc(r.phone) + '</div><div class="msgbox" style="white-space:pre-wrap">' + esc(r.text) + "</div></div>" : "") +
    (r.viaEmail ? '<div class="card stack"><div class="lbl">Email to ' + esc(r.to) + "</div><b>" + esc(r.subject) + '</b><div style="white-space:pre-wrap;font-size:14px">' + esc(r.body) + "</div></div>" : "");
  const foot = (r.status === "scheduled" ? '<button class="btn danger" type="button" data-act="cancelRem">Cancel reminder</button>' : '<button class="btn danger" type="button" data-act="delRem">Remove</button>') + (inv.id ? '<button class="btn" type="button" data-act="remInvoice">Open invoice</button>' : "");
  openSheet("rem", "Reminder", body, foot);
  S.sheet.remId = r.id;
}
async function cancelReminders(ids) {
  if (!ids.length) return;
  await nat("cancel", { ids, link: link() });
  ids.forEach(id => { const r = D().reminders.find(x => x.id === id); if (r) saveDoc("reminders", { ...r, status: "cancelled" }); });
}
/* group text: each customer's message opens in Messages with one tap */
function bcSendList(rec) {
  const L = (rec.recipients || []).filter(x => x.phone && x.text);
  const row = x => '<div class="row" style="align-items:center;gap:10px"><div style="flex:1;min-width:0"><b>' + esc(x.name || x.phone) + '</b><div class="hint">' + esc(x.phone) + "</div></div>" + '<button class="btn sm' + (x.status === "sent" ? "" : " pri") + '" type="button" data-bcsend="' + esc(x.id) + '">' + (x.status === "sent" ? "✓ Opened" : "Text") + "</button></div>";
  openSheet("bcSend", "Send the group text", '<p class="hint">Tap Text for each customer: Messages opens with their message ready, tap Send there, then come back for the next one.</p><div class="card stack" id="bcList">' + L.map(row).join("") + "</div>", '<button class="btn pri" type="button" data-act="close">Done</button>');
  const box = $("#bcList"); if (!box) return;
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-bcsend]"); if (!b) return; const x = L.find(y => y.id === b.dataset.bcsend); if (!x) return;
    try { window.GPNative.openSms(x.phone, x.text); } catch (er) { location.href = "sms:" + x.phone + "?body=" + encodeURIComponent(x.text); }
    x.status = "sent"; x.sentAt = new Date().toISOString(); persist(); b.textContent = "✓ Opened"; b.classList.remove("pri");
  });
}
async function syncBroadcasts() {
  const waiting = [];
  D().broadcasts.forEach(b => (b.recipients || []).forEach(x => { if (x.status === "scheduled") waiting.push(x); }));
  if (!waiting.length) return;
  const res = await nat("status", { ids: waiting.map(x => x.id) });
  if (!res || !res.ok || !res.sms) return;
  let changed = false;
  waiting.forEach(x => { const s = res.sms[x.id]; if (s && s.status && s.status !== "scheduled") { x.status = s.status; if (s.error) x.error = s.error; changed = true; } });
  D().broadcasts.forEach(b => { if (b.status === "scheduled" && !(b.recipients || []).some(x => x.status === "scheduled")) { b.status = "done"; changed = true; } });
  if (changed) { persist(); renderMain(); }
}
async function syncStatuses() {
  if (!NATIVE) return;
  syncBroadcasts();
  const pend = D().reminders.filter(r => r.status === "scheduled");
  if (!pend.length) return;
  const res = await nat("status", { ids: pend.filter(r => r.viaText).map(r => r.id), emailIds: hasLink() ? pend.filter(r => r.viaEmail).map(r => r.id) : [], link: link() });
  if (!res || !res.ok) return;
  let changed = false;
  for (const r of pend) {
    const n = { ...r };
    const sm = res.sms && res.sms[r.id], em = res.email && res.email[r.id];
    if (r.viaText && sm && sm.status && sm.status !== n.textStatus) { n.textStatus = sm.status; if (sm.error) n.error = sm.error; }
    if (r.viaEmail && em && em.status && em.status !== n.emailStatus) { n.emailStatus = em.status; if (em.error) n.error = em.error; }
    const parts = [r.viaText ? n.textStatus : null, r.viaEmail ? n.emailStatus : null].filter(Boolean);
    if (parts.length && parts.every(x => x !== "scheduled")) n.status = parts.some(x => x === "failed") ? "failed" : "sent";
    if (JSON.stringify(n) !== JSON.stringify(r)) {
      Object.assign(r, n); changed = true;
      if (n.status === "sent") { const inv = D().invoices.find(i => i.id === r.invoiceId); if (inv) logInv(inv, n.textStatus === "ready" ? "Reminder text ready (tap the notification to send it)" : "Reminder sent to customer"); }
    }
  }
  if (changed) { persist(); renderMain(); }
}

/* ---- Google Drive backup ---- */
async function driveBackup(quiet) {
  if (!hasLink()) { if (!quiet) toast("Add your Google link first.", true); return; }
  const res = await nat("backup", { link: link(), data: JSON.stringify({ app: "gp-invoices", version: 2, savedAt: new Date().toISOString(), data: S.data }) });
  if (res.ok) { S.data.lastBackup = new Date().toISOString(); persist(); if (!quiet) toast("Backed up to Google Drive"); }
  else if (!quiet) toast("Backup failed: " + (res.error || ""), true);
}

/* ---- group messages ---- */
function promoFill(tpl, c) {
  const biz = bizById(S.bc && S.bc.bizId), sp = biz.specials.filter(x => x.active && x.title).map(x => x.title + (x.detail ? " – " + x.detail : ""));
  return String(tpl || "")
    .replace(/\{name\}/g, c ? firstName(c.name) : "there").replace(/\{fullname\}/g, c ? (c.name || "") : "")
    .replace(/\{business\}/g, biz.name || "").replace(/\{phone\}/g, biz.phone || "")
    .replace(/\{specials\}/g, sp.length ? "This week's specials: " + sp.join("; ") + "." : "")
    .split("\n").filter(l => !/:\s*$/.test(l.trim())).join("\n")
    .replace(/\n{3,}/g, "\n\n").trim();
}
function bcRecipients() {
  const b = S.bc, cs = bizCusts(S.bc.bizId).filter(c => !c.sample);
  let list = b.mode === "group" ? cs.filter(c => (c.groups || []).includes(b.group)) : b.mode === "pick" ? cs.filter(c => b.picked.includes(c.id)) : cs;
  const optedOut = b.promo ? list.filter(c => c.optOut) : [];
  if (b.promo) list = list.filter(c => !c.optOut);
  return { list, optedOut, texts: list.filter(c => c.phone), emails: list.filter(c => c.email) };
}
function openBroadcast(group) {
  const groups = allGroups(), m = settings().msg;
  S.bc = { mode: group ? "group" : "all", group: group || groups[0] || "", picked: [], viaText: true, viaEmail: false, promo: true, later: false, bizId: curBiz().id };
  const cs = bizCusts(curBiz().id).filter(c => !c.sample);
  const nextHour = new Date(Date.now() + 3600e3); nextHour.setMinutes(0, 0, 0);
  let body =
    (multiBiz() ? '<div class="card stack"><div class="field"><label for="bc_biz">From business</label><select id="bc_biz" data-bc="bizId">' + bizList().map(b => '<option value="' + esc(b.id) + '"' + (b.id === S.bc.bizId ? " selected" : "") + ">" + esc(b.name) + "</option>").join("") + "</select></div></div>" : "") +
    '<div class="stp"><span>1</span>Who gets it</div><div class="card stack">' +
    '<label class="toggle"><input type="radio" name="bcm" data-bc="mode" value="all"' + (S.bc.mode === "all" ? " checked" : "") + "> All customers</label>" +
    (groups.length ? '<label class="toggle"><input type="radio" name="bcm" data-bc="mode" value="group"' + (S.bc.mode === "group" ? " checked" : "") + '> A group</label><div class="field"><select id="bc_group" data-bc="group">' + groups.map(g => '<option value="' + esc(g) + '"' + (g === S.bc.group ? " selected" : "") + ">" + esc(g) + "</option>").join("") + "</select></div>" : '<p class="hint">Tip: give customers a group (like “Cafés”) on their page to message just that group.</p>') +
    '<label class="toggle"><input type="radio" name="bcm" data-bc="mode" value="pick"> Customers I tick</label><div id="bcPick" hidden><div class="stack">' + cs.map(c => '<label class="toggle"><input type="checkbox" data-bcpick="' + esc(c.id) + '"> ' + esc(c.name) + (c.optOut ? ' <span class="pill p-draft">Opted out</span>' : "") + "</label>").join("") + "</div></div>" +
    '<div id="bcCount" class="hint"></div></div>' +
    '<div class="stp"><span>2</span>What it says</div><div class="card stack"><label class="chk"><input type="checkbox" data-bc="viaText" checked> Text message</label>' +
    '<div class="field"><label for="bc_text">Text</label><textarea id="bc_text" style="min-height:120px">' + esc(m.promoText) + "</textarea></div>" +
    '<p class="tokens"><code>{name}</code> becomes each customer\'s first name. <code>{specials}</code> lists your active specials.</p><div id="bcPreview" class="msgbox" style="white-space:pre-wrap;min-height:0"></div></div>' +
    '<div class="card stack"><label class="chk"><input type="checkbox" data-bc="viaEmail"> Email as well</label>' +
    '<div class="field"><label for="bc_sub">Subject</label><input id="bc_sub" value="' + esc(m.promoSubject) + '"></div>' +
    '<div class="field"><label for="bc_body">Email</label><textarea id="bc_body" style="min-height:130px">' + esc(m.promoBody) + "</textarea></div>" +
    '<p class="hint">The email opens in your Gmail app with everyone in BCC (they can\'t see each other). Tap Send there.</p></div>' +
    '<div class="stp"><span>3</span>Options and timing</div><div class="card stack"><label class="toggle"><input type="checkbox" data-bc="promo" checked> This is a promotion: add the opt-out line and skip customers who opted out</label>' +
    '<label class="toggle"><input type="radio" name="bcw" data-bc="later" value="0" checked> Send now</label>' +
    '<label class="toggle"><input type="radio" name="bcw" data-bc="later" value="1"> Send later (texts only)</label>' +
    '<div class="field" id="bcWhenBox" hidden><label for="bc_when">At</label><input id="bc_when" type="datetime-local" value="' + esc(localInput(nextHour)) + '"></div></div>';
  body = '<div class="bcx">' + body + "</div>";
  openSheet("bc", "Message customers", body, '<button class="btn" type="button" data-act="close">Cancel</button><button class="btn pri" type="button" data-act="doBroadcast">Send</button>');
  bcRefresh();
}
function bcRefresh() {
  const b = S.bc; if (!b) return;
  const r = bcRecipients();
  const pick = $("#bcPick"); if (pick) pick.hidden = b.mode !== "pick";
  const wb = $("#bcWhenBox"); if (wb) wb.hidden = !b.later;
  const parts = [];
  if (b.viaText) parts.push(r.texts.length + " by text" + (r.list.length - r.texts.length ? " (" + (r.list.length - r.texts.length) + " have no mobile)" : ""));
  if (b.viaEmail && !b.later) parts.push(r.emails.length + " by email");
  if (r.optedOut.length) parts.push(r.optedOut.length + " opted out, skipped");
  const cnt = $("#bcCount"); if (cnt) cnt.textContent = r.list.length + " customer" + (r.list.length === 1 ? "" : "s") + (parts.length ? ": " + parts.join(" · ") : "");
  const sample = r.list[0] || { name: "Sam" };
  const pv = $("#bcPreview"), ta = $("#bc_text");
  if (pv && ta) pv.textContent = "Preview: " + promoFill(ta.value, sample) + (b.promo ? "\n" + settings().optOutText : "");
  const btn = $('[data-act="doBroadcast"]');
  if (btn) { const n = (b.viaText ? r.texts.length : 0) + (b.viaEmail && !b.later ? r.emails.length : 0); btn.disabled = !n; btn.textContent = b.later ? "Schedule" : "Send"; }
}
async function doBroadcast() {
  const b = S.bc, r = bcRecipients(), s = settings();
  const tpl = $("#bc_text").value, sub = $("#bc_sub").value, ebody = $("#bc_body").value;
  if (b.viaText && !tpl.trim()) return toast("Write the text first.", true);
  let when = null;
  if (b.later) { when = new Date($("#bc_when").value); if (!(when.getTime() > Date.now() + 60000)) return toast("Pick a time in the future.", true); }
  const bid = "b" + uid();
  const textFor = c => promoFill(tpl, c) + (b.promo ? "\n" + s.optOutText : "");
  const recipients = (b.viaText ? r.texts : []).map(c => ({ id: bid + "_" + c.id, custId: c.id, name: c.name, phone: c.phone, status: "pending" }));
  const btn = $('[data-act="doBroadcast"]'); btn.disabled = true;
  const rec = { id: bid, createdAt: new Date().toISOString(), when: when ? when.toISOString() : null, viaText: b.viaText, viaEmail: b.viaEmail && !b.later, text: tpl, recipients, emailCount: b.viaEmail && !b.later ? r.emails.length : 0, status: "sending" };
  if (b.viaText && recipients.length) {
    if (b.later) {
      const res = await nat("scheduleMany", { items: recipients.map((x, i) => ({ id: x.id, when: when.getTime() + i * 3000, phone: x.phone, text: textFor(D().customers.find(c => c.id === x.custId) || x), label: "Group message · " + x.name })) });
      if (!res.ok) { btn.disabled = false; return toast(res.error || "Couldn't schedule the texts", true); }
      recipients.forEach(x => x.status = "scheduled");
      rec.status = "scheduled";
      if (res.exact === false) toast("Allow “Alarms & reminders” in My shop so texts are ready exactly on time.", true);
    } else {
      // texts go through your Messages app: one tap per customer opens it filled in, then tap Send there
      recipients.forEach(x => { x.text = textFor(D().customers.find(c => c.id === x.custId) || x); x.status = "ready"; });
      setTimeout(() => bcSendList(rec), 0);
      rec.status = "done";
    }
  }
  if (rec.viaEmail && r.emails.length) {
    try { window.GPNative.emailGroup(JSON.stringify({ bcc: r.emails.map(c => c.email), subject: promoFill(sub, null), body: promoFill(ebody, null) + (b.promo ? "\n\n" + s.optOutEmail : "") })); } catch (e) { toast("Couldn't open your email app", true); }
    if (!recipients.length) rec.status = "done";
  }
  S.data.broadcasts.push(rec);
  Object.assign(S.data.settings.msg, { promoText: tpl, promoSubject: sub, promoBody: ebody });
  persist();
  const sent = recipients.filter(x => x.status === "sent").length, failed = recipients.filter(x => x.status === "failed").length;
  toast(b.later ? "Scheduled for " + niceDT(rec.when) : recipients.length ? "Tap each customer to send their text" : "Email ready in your mail app", failed > 0);
  closeSheet(); S.bc = null; renderMain();
}
function openBcDetail(b) {
  const s = bcSummary(b);
  const body = '<div class="card stack"><div class="kv"><span>' + (b.when ? "Scheduled for" : "Sent") + "</span><span>" + esc(niceDT(b.when || b.createdAt)) + '</span></div><div class="kv"><span>Texts</span><span>' + s.sent + " sent" + (s.failed ? " · " + s.failed + " failed" : "") + (s.waiting ? " · " + s.waiting + " waiting" : "") + "</span></div>" + (b.emailCount ? '<div class="kv"><span>Email</span><span>' + b.emailCount + " in BCC</span></div>" : "") + "</div>" +
    '<div class="card stack"><div class="lbl">Message</div><div style="white-space:pre-wrap;font-size:14px">' + esc(b.text) + "</div></div>" +
    ((b.recipients || []).length ? '<div class="card stack"><div class="lbl">Customers</div>' + b.recipients.map(x => '<div class="kv"><span>' + esc(x.name) + " · " + esc(x.phone) + "</span><span>" + (x.status === "sent" ? '<span class="pill p-paid">Sent</span>' : x.status === "failed" ? '<span class="pill p-over">Failed</span>' : x.status === "cancelled" ? '<span class="pill p-draft">Cancelled</span>' : '<span class="pill p-due">Waiting</span>') + "</span></div>" + (x.error ? '<p class="hint">' + esc(x.error) + "</p>" : "")).join("") + "</div>" : "");
  const foot = s.waiting && b.status !== "cancelled" ? '<button class="btn danger" type="button" data-act="cancelBc">Cancel waiting texts</button>' : '<button class="btn danger" type="button" data-act="delBc">Remove from list</button>';
  openSheet("bcd", "Group message", body, foot);
  S.sheet.bcId = b.id;
}

/* ---- businesses ---- */
const SWATCHES = ["#E3A21A", "#E9782B", "#C2412F", "#B83280", "#6B46C1", "#2F6FB3", "#0E7C86", "#2E9B6B", "#4A5568", "#1B2230"];
function openBizPicker() {
  const rows = bizList().map(b => '<button class="row" type="button" data-setbiz="' + esc(b.id) + '">' + (b.logo ? '<img class="logo-sm" src="' + esc(b.logo) + '" alt="">' : '<span class="logo-sm" style="background:' + esc(b.color || "#E3A21A") + '"></span>') + '<div class="main"><div class="t">' + esc(b.name || "Unnamed business") + '</div><div class="sub">' + D().invoices.filter(i => i.bizId === b.id && !i.sample).length + " invoices</div></div>" + (S.data.activeBiz === b.id ? '<span class="pill p-paid">Showing</span>' : "") + "</button>").join("");
  const all = multiBiz() ? '<button class="row" type="button" data-setbiz="all"><img class="logo-sm" src="icon.png" alt=""><div class="main"><div class="t">All businesses</div><div class="sub">See everything together</div></div>' + (S.data.activeBiz === "all" ? '<span class="pill p-paid">Showing</span>' : "") + "</button>" : "";
  openSheet("bizpick", "Businesses", '<div class="list">' + rows + all + '</div><button class="btn" type="button" data-act="addBiz">＋ Add a business</button><p class="hint">New invoices are made under the business you pick here. Edit names, logos and bank details in My shop.</p>');
}
function openBizEditor(id) {
  const b = id ? bizById(id) : null;
  S.bd = b ? clone(b) : { ...clone(BIZDEF), id: null, name: "", color: SWATCHES[(bizList().length * 3) % SWATCHES.length] };
  S.bdDirty = false;
  renderBizSheet();
}
function renderBizSheet() {
  const keep = $(".sheet-b") ? $(".sheet-b").scrollTop : 0;
  const d = S.bd, k = d.bank, isNew = !d.id;
  const f = (path, label, val, type, ph, im) => '<div class="field"><label for="b_' + path + '">' + label + '</label><input id="b_' + path + '" data-bd="' + path + '" type="' + (type || "text") + '"' + (im ? ' inputmode="' + im + '"' : "") + ' value="' + esc(val) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : "") + "></div>";
  let h = (typeof featsEditHtml === "function" ? featsEditHtml(d, "bfeat", "bkind") : "") + '<div class="card stack"><h3>Business details</h3>' + f("name", "Business name", d.name, "text", "e.g. Sunny Side Café") + f("tagline", "Tagline (under the name)", d.tagline) + '<div class="grid2">' + f("abn", "ABN", d.abn, "text", "", "numeric") + f("phone", "Phone", d.phone, "tel") + "</div>" + f("email", "Email (customers reply here)", d.email, "email") + f("address", "Address", d.address) + "</div>";
  h += '<div class="card stack"><h3>Cover photo</h3>' + (d.banner ? '<div class="bannerwrap" id="bpPrev" style="margin:0;width:100%"><img class="bphoto" src="' + esc(d.banner) + '" alt="Cover photo" style="' + bannerStyle(d) + '"></div>' +
    '<div class="bp-row"><span aria-hidden="true">↔</span><input type="range" data-bp="x" min="0" max="100" value="' + ((d.bannerPos || {}).x ?? 50) + '" aria-label="Left or right"></div>' +
    '<div class="bp-row"><span aria-hidden="true">↕</span><input type="range" data-bp="y" min="0" max="100" value="' + ((d.bannerPos || {}).y ?? 50) + '" aria-label="Up or down"></div>' +
    '<div class="bp-row"><span aria-hidden="true">🔍</span><input type="range" data-bp="z" min="100" max="300" value="' + Math.round(((d.bannerPos || {}).z || 1) * 100) + '" aria-label="Zoom"></div>' : '<div class="logo-box"><div style="width:120px;height:72px;border-radius:14px;border:1px dashed var(--line);display:grid;place-items:center;color:var(--muted);font-size:12px">No photo</div></div>') +
    '<div class="stack"><button class="btn" type="button" data-act="pickBannerEd">' + (d.banner ? "Change photo" : "Choose photo") + "</button>" + (d.banner ? '<button class="btn sm danger" type="button" data-act="clearBanner">Remove photo</button>' : "") + '</div><input type="file" id="bannerEdFile" accept="image/*" hidden></div>';
  h += '<div class="card stack"><h3>Logo &amp; colour</h3><div class="logo-box">' + (d.logo ? '<img src="' + esc(d.logo) + '" alt="Logo">' : '<div style="width:72px;height:72px;border-radius:14px;border:1px dashed var(--line);display:grid;place-items:center;color:var(--muted);font-size:12px">No logo</div>') + '<div class="stack" style="flex:1"><button class="btn" type="button" data-act="pickLogo">' + (d.logo ? "Change logo" : "Choose logo") + "</button>" + (d.logo ? '<button class="btn sm danger" type="button" data-act="clearLogo">Remove logo</button>' : "") + '</div></div><input type="file" id="logoFile" accept="image/*" hidden>' +
    '<div class="lbl">Invoice colour</div><div class="swatches">' + SWATCHES.map(c => '<button type="button" data-color="' + c + '" style="background:' + c + '" aria-label="Colour ' + c + '" aria-pressed="' + (String(d.color).toLowerCase() === c.toLowerCase()) + '"></button>').join("") + '<input type="color" data-bd="color" value="' + esc(d.color || "#E3A21A") + '" aria-label="Pick any colour"></div>' +
    (d.logo ? '<div class="lbl">Logo in the round frame (top left of Home)</div><div class="rl-row"><span class="biz-logo rl-prev" id="rlPrev"><img src="' + esc(d.logo) + '" alt="" style="' + roundLogoStyle(d) + '"></span><div class="stack" style="flex:1;gap:6px">' +
      '<label class="ced-r"><span>🔍 Zoom</span><input type="range" data-bdround="z" min="50" max="400" value="' + roundLogo(d).z + '"></label><label class="ced-r"><span>↔ Move</span><input type="range" data-bdround="x" min="-60" max="60" value="' + roundLogo(d).x + '"></label><label class="ced-r"><span>↕ Move</span><input type="range" data-bdround="y" min="-60" max="60" value="' + roundLogo(d).y + '"></label><button class="btn sm" type="button" data-bdroundreset>Reset</button></div></div>' +
      '<div class="lbl">Logo size and position on invoices</div>' + logoAdjControls(() => S.bd, "bdlogo") : "") + '<div class="paper" id="blPrev">' + blPrevHtml(d) + "</div></div>";
  h += '<div class="card stack"><h3>Bank details</h3><p class="hint">Printed on this business\'s invoices and in its messages.</p>' + f("bank.accountName", "Account name", k.accountName) + f("bank.bankName", "Bank", k.bankName) + '<div class="grid2">' + f("bank.bsb", "BSB", k.bsb, "text", "000-000", "numeric") + f("bank.accountNumber", "Account number", k.accountNumber, "text", "", "numeric") + "</div>" + f("bank.payId", "PayID (phone, email or ABN)", k.payId) + (bizFeatOn(d, "payments") ? '<div class="sub-card stack"><b>Online payments</b><p class="hint" style="margin:0">You set this up yourself with your own payment provider (for example Stripe, Square or PayPal): make a payment link in their app or website and paste it here. It goes on every invoice and message, and the money goes straight to your account. ShopMate never handles the money.</p>' + f("bank.payLink", "Payment link", k.payLink, "url", "https://…") + "</div>" : '<p class="hint" style="margin:0">Customers pay from their own bank with the PayID or BSB and the invoice number as reference. To take card payments online too, tick <b>Online payments</b> under Type of business &amp; features at the top.</p>') +
    '<details' + (d.aba && d.aba.apca ? " open" : "") + '><summary class="hint" style="cursor:pointer">Paying wages with a bank file (ABA)</summary><div class="stack" style="margin-top:8px"><p class="hint">To pay all workers at once, the app makes a bank file you upload to CommBiz (or NAB Connect, ANZ Transactive, Westpac Live…). Your bank gives you a <b>Direct Entry User ID</b> when you turn on bulk/batch payments.</p><div class="grid2">' + f("aba.apca", "Direct Entry User ID", (d.aba || {}).apca, "text", "6 digits", "numeric") + f("aba.abbr", "Bank code", (d.aba || {}).abbr || "CBA", "text", "CBA") + "</div>" + f("aba.user", "Name on the bank file", (d.aba || {}).user, "text", "Your account name") + "</div></details></div>";
  h += '<div class="card stack"><h3>Invoice numbers &amp; terms</h3><div class="grid2">' + f("prefix", "Number prefix", d.prefix) + f("nextNo", "Next number", d.nextNo, "number", "", "numeric") + "</div>" + f("terms", "Payment due after (days)", d.terms, "number", "", "numeric") + '<div class="field"><label for="b_note">Standard note on every invoice</label><textarea id="b_note" data-bd="defaultNote" style="min-height:70px">' + esc(d.defaultNote) + "</textarea></div></div>";
  h += '<div class="card stack"><h3>GST &amp; tax</h3><label class="toggle"><input type="checkbox" data-bd="gstRegistered"' + (d.gstRegistered ? " checked" : "") + "> Registered for GST (prints “Tax invoice”)</label>" +
    (d.gstRegistered ? '<div class="field"><label for="b_gm">My product prices…</label><select id="b_gm" data-bd="gstMode"><option value="inc"' + (d.gstMode !== "ex" ? " selected" : "") + '>include GST (GST is worked out from the price)</option><option value="ex"' + (d.gstMode === "ex" ? " selected" : "") + ">are before GST (GST is added on top)</option></select></div>" + f("gstRate", "GST rate %", d.gstRate, "number", "10", "decimal") : '<p class="hint">Not registered: invoices show no GST.</p>') +
    f("taxRate", "Put aside for income tax (% of sales excl. GST)", d.taxRate || "", "number", "e.g. 20", "decimal") + '<p class="hint">Used in Reports to estimate how much to keep aside. It\'s only a guide; check the right rate with your accountant.</p></div>';
  h += '<div class="card stack"><h3>Products, prices &amp; stock</h3><p class="hint">Prices ' + (d.gstRegistered && d.gstMode === "ex" ? "are before GST" : "include GST") + '. Tick GST for items that attract it. Tick Stock to count stock: it goes down when you invoice that product.</p>' +
    (d.products.length ? d.products.map((p, i) => '<div class="sub-card"><div class="prod" style="grid-template-columns:1fr 92px auto"><input type="text" aria-label="Product name" data-bprod="' + i + '" data-f="name" value="' + esc(p.name) + '" placeholder="Product"><input type="number" inputmode="decimal" step="0.01" aria-label="Price" data-bprod="' + i + '" data-f="price" value="' + esc(p.price || "") + '" placeholder="$ price"><button class="iconbtn" type="button" aria-label="Remove ' + esc(p.name) + '" data-delbprod="' + i + '">✕</button></div><div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center"><label class="toggle" style="min-height:0"><input type="checkbox" data-bprod="' + i + '" data-f="gst"' + (p.gst ? " checked" : "") + '> GST</label><label class="toggle" style="min-height:0"><input type="checkbox" data-bprod="' + i + '" data-f="track"' + (p.track ? " checked" : "") + "> Stock</label>" +
      (p.track ? '<div class="field" style="width:90px"><label>In stock</label><input type="number" inputmode="decimal" data-bprod="' + i + '" data-f="stock" value="' + esc(p.stock) + '"></div><div class="field" style="width:90px"><label>Warn at</label><input type="number" inputmode="decimal" data-bprod="' + i + '" data-f="low" value="' + esc(p.low) + '"></div>' : "") + "</div>" +
      '<div class="prep"><div class="field"><label for="pp_n' + i + '">Time to make</label><div class="pairin"><input id="pp_n' + i + '" type="number" inputmode="decimal" data-bprod="' + i + '" data-f="prepN" value="' + esc(p.prepN || "") + '" placeholder="0"><select aria-label="Hours or days" data-bprod="' + i + '" data-f="prepU"><option value="hours"' + (p.prepU === "hours" ? " selected" : "") + '>hours</option><option value="days"' + (p.prepU !== "hours" ? " selected" : "") + '>days</option></select></div></div><div class="field"><label for="pp_w' + i + '">Shop sells a week</label><input id="pp_w' + i + '" type="number" inputmode="decimal" data-bprod="' + i + '" data-f="shopWeek" value="' + esc(p.shopWeek || "") + '" placeholder="walk-in, optional"></div></div>' + "</div>").join("") : '<p class="hint">No products yet.</p>') +
    '<button class="btn sm" type="button" data-act="addBProd">＋ Add product</button>' + (isNew && bizList().some(b => b.products.length) ? '<div class="chips">' + bizList().filter(b => b.products.length).map(b => '<button class="chip" type="button" data-copyprods="' + esc(b.id) + '">Copy products from ' + esc(b.name) + "</button>").join("") + "</div>" : "") + "</div>";
  h += '<div class="card stack"><h3>Specials</h3><p class="hint">Active specials print on this business\'s invoices and go into messages through <code>{specials}</code>.</p>' +
    (d.specials.length ? d.specials.map((p, i) => '<div class="spec-ed"><div class="hd"><input aria-label="Special" data-bspec="' + i + '" data-f="title" value="' + esc(p.title) + '" placeholder="e.g. ' + esc(specialExample()) + '"><button class="iconbtn" type="button" aria-label="Remove special" data-delbspec="' + i + '">✕</button></div><input aria-label="Special details" data-bspec="' + i + '" data-f="detail" value="' + esc(p.detail) + '" placeholder="Details, e.g. this week only"><div class="grid2"><select aria-label="Product on special" data-bspec="' + i + '" data-f="pid"><option value="">Product (for the price check)…</option>' + d.products.map(pr => '<option value="' + esc(pr.id) + '"' + (pr.id === p.pid ? " selected" : "") + ">" + esc(pr.name || "Product") + "</option>").join("") + '</select><input type="number" inputmode="decimal" step="0.01" aria-label="Special price" data-bspec="' + i + '" data-f="price" value="' + esc(p.price == null ? "" : p.price) + '" placeholder="Special price $"></div><div class="hint" id="spchk' + i + '">' + spCheckHtml(d, p) + '</div><label class="toggle"><input type="checkbox" data-bspec="' + i + '" data-f="active"' + (p.active ? " checked" : "") + "> Show on invoices</label></div>").join("") : '<p class="hint">No specials yet.</p>') +
    '<button class="btn sm" type="button" data-act="addBSpec">＋ Add special</button></div>';
  if (!isNew) h += '<div class="card stack"><h3>Delete this business</h3><p class="hint" style="margin:0">Removes the business and everything recorded under it. You\'ll see exactly what goes before anything is deleted.</p><button class="btn danger" type="button" data-act="delBiz">Delete ' + esc(d.name || "this business") + "…</button></div>";
  const foot = '<button class="btn" type="button" data-act="close">Cancel</button><button class="btn pri" type="button" data-act="saveBiz">Save</button>';
  openSheet("biz", isNew ? "New business" : (d.name || "Business"), h, foot);
  const sb = $(".sheet-b"); if (sb) sb.scrollTop = keep;
}
function spCheckHtml(d, p) { const w = specialCheck(d, p); return w ? '<span style="color:' + (w.level === "bad" ? "var(--bad)" : w.level === "warn" ? "var(--warn)" : w.level === "ok" ? "var(--ok)" : "var(--muted)") + ';font-weight:700">' + esc(w.text) + "</span>" : ""; }
function blPrevHtml(d) {
  const LG = invLogo(d), tag = logoTagFor(d, LG, 40, 64);
  return '<div class="ph" style="background:' + esc(d.color) + ";color:" + inkOn(d.color) + '"><div style="display:flex;gap:10px;align-items:center;min-width:0">' + (LG.pos === "left" ? tag : "") + "<div><b>" + esc(d.name || "Your business") + '</b><div style="font-size:11px">' + esc(d.tagline) + '</div></div></div><div style="display:flex;gap:10px;align-items:center">' + (LG.pos === "right" ? tag : "") + '<b style="font-size:13px">' + (d.gstRegistered ? "TAX INVOICE" : "INVOICE") + "</b></div>" + (LG.pos === "center" ? '<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none">' + tag + "</div>" : "") + "</div>";
}
document.addEventListener("input", e => { const t = e.target; if (!t || !t.dataset || !t.dataset.bdlogo || !S.bd) return; (S.bd.logoAdj = S.bd.logoAdj || {})[t.dataset.bdlogo] = Number(t.value); S.bdDirty = true; if (t.dataset.bdlogo === "size") { const v = t.parentNode.querySelector("[data-lgv]"); if (v) v.textContent = t.value + "%"; } const p = $("#blPrev"); if (p) p.innerHTML = blPrevHtml(S.bd); });
document.addEventListener("click", e => {
  const b = e.target.closest("[data-bdlogopos]"), r = e.target.closest("[data-bdlogoreset]"); if ((!b && !r) || !S.bd) return;
  if (b) (S.bd.logoAdj = S.bd.logoAdj || {}).pos = b.dataset.bdlogopos; else delete S.bd.logoAdj;
  S.bdDirty = true; const p = $("#blPrev"); if (p) p.innerHTML = blPrevHtml(S.bd);
  document.querySelectorAll("[data-bdlogopos]").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.bdlogopos === invLogo(S.bd).pos)));
  if (r) document.querySelectorAll("[data-bdlogo]").forEach(x => { const L = invLogo(S.bd); x.value = L[x.dataset.bdlogo]; const v = x.parentNode.querySelector("[data-lgv]"); if (v) v.textContent = L.size + "%"; });
});
document.addEventListener("input", e => { const t = e.target; if (!t || !t.dataset || !t.dataset.bdround || !S.bd) return; (S.bd.logoRound = S.bd.logoRound || {})[t.dataset.bdround] = Number(t.value); S.bdDirty = true; const im = document.querySelector("#rlPrev img"); if (im) im.setAttribute("style", roundLogoStyle(S.bd)); });
document.addEventListener("click", e => { const r = e.target.closest("[data-bdroundreset]"); if (!r || !S.bd) return; delete S.bd.logoRound; S.bdDirty = true; const im = document.querySelector("#rlPrev img"); if (im) im.setAttribute("style", roundLogoStyle(S.bd)); document.querySelectorAll("[data-bdround]").forEach(x => { x.value = roundLogo(S.bd)[x.dataset.bdround]; }); });
function saveBiz() {
  const d = clone(S.bd);
  if (!(d.name || "").trim()) return toast("Add the business name.", true);
  d.name = d.name.trim();
  d.nextNo = Math.max(1, parseInt(d.nextNo) || 1); d.terms = Math.max(0, parseInt(d.terms) || 0);
  d.gstRate = d.gstRate === "" || isNaN(Number(d.gstRate)) ? 10 : Math.max(0, Number(d.gstRate));
  d.taxRate = Math.max(0, Math.min(100, Number(d.taxRate) || 0));
  if (!/^#[0-9a-f]{6}$/i.test(d.color || "")) d.color = "#E3A21A";
  d.products = d.products.filter(p => (p.name || "").trim()).map(p => ({ ...p, name: p.name.trim(), price: r2(p.price), stock: r2(p.stock), low: Number(p.low) || 0, track: !!p.track, gst: !!p.gst }));
  d.specials = d.specials.filter(p => (p.title || "").trim());
  d.updatedAt = new Date().toISOString();
  const list = settings().businesses;
  if (!d.id) { d.id = "b" + uid(); list.push(d); S.data.activeBiz = d.id; toast(d.name + " added"); }
  else {
    const i = list.findIndex(b => b.id === d.id), old = list[i];
    d.products.forEach(p => { const o = old.products.find(x => x.id === p.id); if (p.track && (!o || !o.track || Number(o.stock) !== Number(p.stock))) S.data.stockLog.unshift({ at: new Date().toISOString(), bizId: d.id, pid: p.id, name: p.name, change: r2(p.stock - (o && o.track ? Number(o.stock) || 0 : 0)), stock: p.stock, why: "Set in business settings" }); });
    list[i] = d; toast("Saved");
  }
  S.bd = null; persist(); closeSheet(); renderMain();
  const bad = d.specials.filter(sp => sp.active).map(sp => specialCheck(d, sp)).filter(w => w && (w.level === "bad" || w.level === "warn"));
  if (bad.length) setTimeout(() => toast(bad[0].text, true), 900);
}
document.addEventListener("click", e => {
  const btn = e.target.closest && e.target.closest("[data-bizdrop]"), box = document.querySelector(".bizdrop");
  if (!box) return;
  if (btn) { e.stopPropagation(); const open = box.hidden; if (open) { const r = btn.getBoundingClientRect(); box.style.top = r.bottom + 6 + "px"; box.style.left = Math.max(14, r.left) + "px"; } box.hidden = !open; btn.setAttribute("aria-expanded", String(open)); return; }
  if (!e.target.closest(".bizdrop")) box.hidden = true;
}, true);
document.addEventListener("input", e => {
  const t = e.target; if (!t || !t.dataset || t.dataset.decorop == null) return;
  prefs().decorFade = Number(t.value); persist();
  document.querySelectorAll(".home-art").forEach(h => h.style.setProperty("--decor-op", decorOp()));
});
document.addEventListener("input", e => {
  const t = e.target; if (!t || !t.dataset || !t.dataset.bp || !S.bd) return;
  const q = S.bd.bannerPos || (S.bd.bannerPos = { x: 50, y: 50, z: 1 });
  q[t.dataset.bp] = t.dataset.bp === "z" ? Number(t.value) / 100 : Number(t.value);
  S.bdDirty = true;
  const im = document.querySelector("#bpPrev img"); if (im) im.setAttribute("style", bannerStyle(S.bd));
});
function pickBannerEd() {
  if (NATIVE) { nat("pickImage", {}).then(r => { if (r.ok && r.dataUrl) { S.bd.banner = r.dataUrl; S.bd.bannerPos = { x: 50, y: 50, z: 1 }; S.bdDirty = true; renderBizSheet(); } else if (r.error && r.error !== "Cancelled") toast(r.error, true); }); return; }
  const inp = $("#bannerEdFile"); if (!inp) return;
  inp.onchange = () => { const file = inp.files[0]; if (!file) return; const img = new Image(); img.onload = () => { const max = 900, sc = Math.min(1, max / Math.max(img.width, img.height)); const cv = document.createElement("canvas"); cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc); cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); S.bd.banner = cv.toDataURL("image/jpeg", 0.85); S.bd.bannerPos = { x: 50, y: 50, z: 1 }; S.bdDirty = true; URL.revokeObjectURL(img.src); renderBizSheet(); }; img.src = URL.createObjectURL(file); };
  inp.click();
}
function pickLogo() {
  if (NATIVE) { nat("pickImage", {}).then(r => { if (r.ok && r.dataUrl) { S.bd.logo = r.dataUrl; renderBizSheet(); } else if (r.error && r.error !== "Cancelled") toast(r.error, true); }); return; }
  const inp = $("#logoFile"); if (!inp) return;
  inp.onchange = () => { const file = inp.files[0]; if (!file) return; const img = new Image(); img.onload = () => { const max = 360, sc = Math.min(1, max / Math.max(img.width, img.height)); const cv = document.createElement("canvas"); cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc); cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); S.bd.logo = cv.toDataURL("image/png"); URL.revokeObjectURL(img.src); renderBizSheet(); }; img.src = URL.createObjectURL(file); };
  inp.click();
}
function openNewReminder() {
  const open = D().invoices.filter(i => !i.sample && i.status !== "paid" && inView(i));
  const body = open.length ? '<p class="hint">Pick the invoice to remind the customer about.</p><div class="list">' + open.map(i => { const c = custOf(i), st = statusOf(i); return '<button class="row" type="button" data-schedinv="' + esc(i.id) + '"><div class="main"><div class="t">' + esc(c.name || "No customer") + '</div><div class="sub">' + esc(i.number) + " · due " + esc(niceDate(i.due)) + (pendingRems(i.id).length ? " · 🔔 " + pendingRems(i.id).length : "") + '</div></div><div class="amt"><b class="num">' + money(i.total) + '</b><span class="pill ' + st.cls + '">' + esc(st.label) + "</span></div></button>"; }).join("") + "</div>" : '<div class="empty"><h3>Nothing to remind about</h3>All invoices are paid.</div>';
  openSheet("newrem", "New reminder", body);
}

/* ---- reports ---- */
function monthStart(d) { return todayStr(new Date(d.getFullYear(), d.getMonth(), 1)); }
function monthEnd(d) { return todayStr(new Date(d.getFullYear(), d.getMonth() + 1, 0)); }
function periodRange(p) {
  const n = new Date(), y = n.getFullYear(), m = n.getMonth();
  const q = Math.floor(m / 3) * 3, fy = m >= 6 ? y : y - 1;
  switch (p) {
    case "thisMonth": return [monthStart(n), monthEnd(n), "This month"];
    case "lastMonth": { const d = new Date(y, m - 1, 1); return [monthStart(d), monthEnd(d), "Last month"]; }
    case "thisQ": return [todayStr(new Date(y, q, 1)), todayStr(new Date(y, q + 3, 0)), "This quarter"];
    case "lastQ": return [todayStr(new Date(y, q - 3, 1)), todayStr(new Date(y, q, 0)), "Last quarter"];
    case "thisFY": return [fy + "-07-01", (fy + 1) + "-06-30", "FY " + fy + "–" + String(fy + 1).slice(2)];
    case "lastFY": return [(fy - 1) + "-07-01", fy + "-06-30", "FY " + (fy - 1) + "–" + String(fy).slice(2)];
    case "all": return ["0000-01-01", "9999-12-31", "All time"];
    default: return [S.rep.from || monthStart(n), S.rep.to || todayStr(), "Custom"];
  }
}
function repInvoices() {
  const [from, to] = periodRange(S.rep.period);
  return D().invoices.filter(i => !i.sample && i.status !== "draft" && inView(i)).filter(i => {
    const d = S.rep.basis === "paid" ? (i.status === "paid" ? (i.paidAt || "").slice(0, 10) : "") : i.date;
    return d && d >= from && d <= to;
  });
}
function repStats(list) {
  const o = { total: 0, gst: 0, ex: 0, free: 0, tax: 0, paid: 0, owing: 0, n: list.length, cust: {}, prod: {} };
  list.forEach(i => {
    const c = invCalc(i), b = bizOf(i);
    o.total += c.total; o.gst += c.gst; o.ex += c.subtotal; o.free += c.gstFree;
    o.tax += c.subtotal * (Number(b.taxRate) || 0) / 100;
    if (i.status === "paid") o.paid += c.total; else o.owing += c.total;
    const cn = custOf(i).name || "No customer"; o.cust[cn] = (o.cust[cn] || 0) + c.total;
    i.lines.forEach(l => { const k = l.name; if (!o.prod[k]) o.prod[k] = { qty: 0, amt: 0 }; o.prod[k].qty += Number(l.qty) || 0; o.prod[k].amt += (Number(l.qty) || 0) * (Number(l.price) || 0); });
  });
  ["total", "gst", "ex", "free", "tax", "paid", "owing"].forEach(k => o[k] = r2(o[k]));
  return o;
}
const REP_ALLOW = { sales: "invoices", takings: "takings", profit: "money", gp: "money", expenses: "money", orders: "stock", stock: "stock", bank: "money" };
/* one rounded box of square buttons, two to a row: replaces every sideways-scrolling button row */
function subHead(t) { return '<div class="pghd srhd"><button class="bareicon" type="button" data-act="goBack" aria-label="Back">‹</button><h2>' + esc(t) + "</h2></div>"; }
/* sort choices for the Invoices and Customers lists (remembered on this device) */
const newest = (a, b) => String(b.createdAt || b.date || "").localeCompare(String(a.createdAt || a.date || "")) || String(b.number || "").localeCompare(String(a.number || ""), undefined, { numeric: true });
const byName = (a, b) => (a || "").localeCompare(b || "", undefined, { sensitivity: "base" });
const INV_SORTS = {
  new: ["Newest first", newest],
  old: ["Oldest first", (a, b) => newest(b, a)],
  name: ["Customer name A–Z", (a, b) => byName(custOf(a).name, custOf(b).name) || newest(a, b)],
  amt: ["Amount, biggest first", (a, b) => (Number(b.total) || 0) - (Number(a.total) || 0) || newest(a, b)],
  due: ["Due date, soonest first", (a, b) => String(a.due || "9999").localeCompare(String(b.due || "9999")) || newest(a, b)]
};
const CUST_SORTS = {
  name: ["Name A–Z", (a, b) => byName(a.c.name, b.c.name)],
  zname: ["Name Z–A", (a, b) => byName(b.c.name, a.c.name)],
  owe: ["Owing, most first", (a, b) => (b.owed - a.owed) || byName(a.c.name, b.c.name)],
  new: ["Newest added", (a, b) => addedAt(b.c).localeCompare(addedAt(a.c)) || byName(a.c.name, b.c.name)],
  last: ["Last invoice, most recent", (a, b) => String(b.last || "").localeCompare(String(a.last || "")) || byName(a.c.name, b.c.name)]
};
// when a customer was added: saved date, else read from its id (ids start with the time they were made), else its first invoice
function addedAt(c) {
  if (c.createdAt) return String(c.createdAt);
  const t = parseInt(String(c.id || "").slice(0, -6), 36); if (t > 1.5e12 && t < 2.2e12) return new Date(t).toISOString();
  const d = D().invoices.filter(i => i.customerId === c.id).map(i => String(i.date || "")).sort()[0]; return d || "";
}
function sortDD(k, S0, by) { return '<label class="sortdd"><span>Sort</span><select data-sortby="' + k + '" aria-label="Sort">' + Object.entries(S0).map(([v, x]) => '<option value="' + v + '"' + (v === by ? " selected" : "") + ">" + esc(x[0]) + "</option>").join("") + "</select></label>"; }
document.addEventListener("change", e => { const el = e.target; if (!el.dataset || !el.dataset.sortby) return; prefs()[el.dataset.sortby === "inv" ? "invSort" : "custSort"] = el.value; persist(); renderMain(); });
document.addEventListener("focusin", e => { const el = e.target; if (el && el.tagName === "INPUT" && (el.type === "number" || el.inputMode === "decimal" || el.inputMode === "numeric")) setTimeout(() => { try { el.select(); } catch (x) { } }, 0); });
function boxBtns(items, label) {
  return '<div class="boxbtns" role="group"' + (label ? ' aria-label="' + esc(label) + '"' : "") + ">" + items.map(([attr, l, on]) => '<button type="button" ' + attr + ' aria-pressed="' + !!on + '">' + esc(l) + "</button>").join("") + "</div>";
}
function viewReports() {
  const T = [["sales", "Sales & GST"], ["takings", "Daily takings"], ["profit", "Profit & costs"], ["gp", "GP report"], ["expenses", "Expenses"], ["orders", "Orders"], ["stock", "Stock"], ["bank", "Bank match"]];
  const inMore = ["orders", "stock"].includes(S.rep.tab);
  let h = inMore ? subHead(S.rep.tab === "stock" ? "Stock" : "Supplier orders")
    : '<div class="pghd"><h2>Reports</h2></div>' + boxBtns(T.filter(([k]) => !["orders", "stock"].includes(k)).map(([k, l]) => ['data-reptab="' + k + '" data-repallow="' + REP_ALLOW[k] + '"', l, S.rep.tab === k]), "Report");
  if (["sales", "takings", "profit", "expenses", "gp"].includes(S.rep.tab)) h += '<div class="ddrow">' + periodDD() + "</div>";
  if (multiBiz()) h += '<p class="hint" style="margin:-4px 2px 10px">Showing <b>' + esc(activeBiz() ? activeBiz().name : "all businesses") + '</b> · <button class="btn sm" type="button" data-act="pickBiz" style="min-height:0;padding:2px 8px">change</button></p>';
  const V = { takings: viewTakings, stock: viewStock, bank: viewBank, profit: viewProfit, gp: viewGP, expenses: viewExpenses, orders: viewOrders }[S.rep.tab] || viewSales;
  const body = V();
  return h + body + (body.includes("data-export") ? "" : exportBtn(V === viewSales ? "sales" : S.rep.tab));
}
function viewSales() {
  const [from, to, label] = periodRange(S.rep.period);
  let h = periodChips();
  h += '<div class="seg" role="group" aria-label="Count sales by"><button type="button" data-basis="invoice" aria-pressed="' + (S.rep.basis !== "paid") + '">By invoice date</button><button type="button" data-basis="paid" aria-pressed="' + (S.rep.basis === "paid") + '">By date paid</button></div>';
  const list = repInvoices(), st = repStats(list), tk = takingsIn(from, to);
  if (tk.n) { st.total = r2(st.total + tk.total); st.gst = r2(st.gst + tk.gst); st.ex = r2(st.ex + tk.ex); st.free = r2(st.free + tk.free); st.paid = r2(st.paid + tk.total); st.cust["Shop takings (walk-in)"] = tk.total;
    st.tax = r2(st.tax + tk.list.reduce((n, t) => { const c = takCalc(t); return n + (c.total - c.gst) * (Number(bizById(t.bizId).taxRate) || 0) / 100; }, 0)); }
  const rangeTxt = S.rep.period === "all" ? "All time" : niceDate(from) + " – " + niceDate(to);
  if (!list.length && !tk.n) return h + '<div class="empty"><h3>No sales in ' + esc(label.toLowerCase()) + '</h3>' + esc(rangeTxt) + ". Sent and paid invoices count; invoices not sent yet don't.</div>";
  h += '<div class="sec" style="margin-top:4px"><h2>' + esc(label) + '</h2><small>' + esc(rangeTxt) + "</small></div>";
  h += '<div class="kpis">' + stat("Total sales", money(st.total), st.n + " invoice" + (st.n === 1 ? "" : "s") + (tk.n ? " + " + tk.n + " days takings" : " · incl. GST")) + stat("GST collected", money(st.gst), "to pay the ATO") + stat("Sales excl. GST", money(st.ex), st.n ? "avg " + money(r2(st.total - (tk.n ? tk.total : 0)) / st.n) + " per invoice" : "from shop takings") + (S.rep.basis === "paid" ? stat("Received", money(st.paid), "paid in this period") : stat("Still owing", money(st.owing), "of these sales", st.owing ? "bad" : "")) + "</div>";
  // chart
  const days = Math.round((new Date(to) - new Date(from)) / 864e5) + 1, byMonth = S.rep.period === "all" || days > 62;
  const buckets = {};
  list.forEach(i => { const d = S.rep.basis === "paid" ? (i.paidAt || "").slice(0, 10) : i.date; const k = byMonth ? d.slice(0, 7) : d; buckets[k] = (buckets[k] || 0) + (Number(i.total) || 0); });
  tk.list.forEach(t => { const k = byMonth ? t.date.slice(0, 7) : t.date; buckets[k] = (buckets[k] || 0) + takCalc(t).total; });
  let keys = [];
  if (byMonth) { const all = Object.keys(buckets).sort(); let a = S.rep.period === "all" ? all[0] : from.slice(0, 7), z = S.rep.period === "all" ? all[all.length - 1] : to.slice(0, 7); let [yy, mm] = a.split("-").map(Number); while (keys.length < 60) { const k = yy + "-" + p2(mm); keys.push(k); if (k >= z) break; mm++; if (mm > 12) { mm = 1; yy++; } } }
  else { let d = from; while (d <= to && keys.length < 70) { keys.push(d); d = addDays(d, 1); } }
  const max = Math.max(1, ...keys.map(k => buckets[k] || 0));
  const lab = k => byMonth ? new Date(k + "-01T00:00:00").toLocaleDateString("en-AU", { month: "short", year: "2-digit" }) : niceDate(k).replace(/ \d{4}$/, "");
  h += '<div class="card stack" style="margin-top:8px"><div class="lbl">Sales by ' + (byMonth ? "month" : "day") + '</div><div class="bars" role="img" aria-label="Sales chart">' + keys.map(k => { const v = buckets[k] || 0; return '<div class="' + (v ? "" : "zero") + '" style="height:' + (v ? Math.max(3, v / max * 100) : 0) + '%" title="' + esc(lab(k) + ": " + money(v)) + '"></div>'; }).join("") + '</div><div class="barlbl"><span>' + esc(lab(keys[0])) + "</span><span>Top " + money(max) + "</span><span>" + esc(lab(keys[keys.length - 1])) + "</span></div></div>";
  // GST / BAS
  const anyReg = list.some(i => invCalc(i).reg) || tk.list.some(t => bizById(t.bizId).gstRegistered);
  h += '<div class="card stack" style="margin-top:8px"><h3>GST summary (for your BAS)</h3>' +
    '<div class="kv"><span>G1 Total sales (incl. GST)</span><b class="num">' + money(st.total) + "</b></div>" +
    '<div class="kv"><span>G3 GST-free sales</span><span class="num">' + money(st.free) + "</span></div>" +
    '<div class="kv"><span>Sales that include GST</span><span class="num">' + money(r2(st.total - st.free)) + "</span></div>" +
    '<div class="kv"><span>1A GST on sales</span><b class="num">' + money(st.gst) + "</b></div>" +
    (() => { const gin = r2(expInView(from, to).reduce((n, e) => n + (Number(e.gst) || 0), 0)); return '<div class="kv"><span>1B GST on purchases (from Expenses)</span><span class="num">' + money(gin) + '</span></div><div class="kv"><span><b>' + (st.gst - gin >= 0 ? "GST to pay" : "GST refund") + "</b></span><b class=\"num\">" + money(Math.abs(r2(st.gst - gin))) + "</b></div>"; })() +
    '<p class="hint">' + (anyReg ? "" : "None of these invoices were made while registered for GST, so there's no GST. ") + "Covers invoices made in this app" + (tk.n ? " and the daily takings you entered" : "") + " (" + (S.rep.basis === "paid" ? "cash basis: by date paid" : "accrual basis: by invoice date") + "). 1B only counts expenses you've entered in the app. Check with your accountant or BAS agent before lodging.</p></div>";
  // income tax set-aside
  const rates = [...new Set(list.map(i => Number(bizOf(i).taxRate) || 0))];
  h += '<div class="card stack" style="margin-top:8px"><h3>Income tax</h3>' + (st.tax ? '<div class="kv"><span>Put aside (estimate)</span><b class="num">' + money(st.tax) + "</b></div>" + '<div class="kv"><span>Rate used</span><span>' + esc(rates.map(r => r + "%").join(", ")) + " of sales excl. GST</span></div>" + '<p class="hint">A simple guide from your sales only: it doesn\'t take off costs, wages or deductions, so your real tax is usually lower. Your accountant works out the actual amount.</p>' : '<p class="hint">Set a “put aside for income tax” % on each business (My shop → your business → GST &amp; tax) to see how much to keep aside from these sales.</p>') + "</div>";
  // top customers / products
  const topC = Object.entries(st.cust).sort((a, b) => b[1] - a[1]).slice(0, 6), mc = topC.length ? topC[0][1] : 1;
  h += '<div class="card stack" style="margin-top:8px"><h3>Top customers</h3><div class="rank">' + topC.map(([n, v]) => '<div class="r"><span>' + esc(n) + '</span><b class="num">' + money(v) + '</b><div class="meter"><i style="width:' + (v / mc * 100) + '%"></i></div></div>').join("") + "</div></div>";
  const topP = Object.entries(st.prod).sort((a, b) => b[1].amt - a[1].amt).slice(0, 8), mp = topP.length ? topP[0][1].amt : 1;
  h += '<div class="card stack" style="margin-top:8px"><h3>Best-selling products</h3><div class="rank">' + topP.map(([n, v]) => '<div class="r"><span>' + esc(n) + ' <span class="hint">× ' + r2(v.qty) + '</span></span><b class="num">' + money(v.amt) + '</b><div class="meter"><i style="width:' + (mp ? v.amt / mp * 100 : 0) + '%"></i></div></div>').join("") + "</div></div>";
  h += exportBtn("sales");
  return h;
}
function csvCell(v) { const s = String(v == null ? "" : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
function reportCsv() {
  const list = repInvoices().slice().sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  const rows = [["Invoice date", "Invoice", "Business", "Customer", "Status", "Date paid", "Sales excl. GST", "GST", "GST-free sales", "Total incl. GST"]];
  list.forEach(i => { const c = invCalc(i); rows.push([i.date, i.number, bizOf(i).name, custOf(i).name || "", i.status === "paid" ? "Paid" : "Unpaid", (i.paidAt || "").slice(0, 10), c.subtotal.toFixed(2), c.gst.toFixed(2), c.gstFree.toFixed(2), c.total.toFixed(2)]); });
  const st = repStats(list), [tf, tt] = periodRange(S.rep.period), tk = takingsIn(tf, tt);
  tk.list.forEach(t => { const c = takCalc(t); rows.push([t.date, "Takings", bizById(t.bizId).name, "Shop (cash " + (Number(t.cash) || 0).toFixed(2) + ", card " + ((Number(t.card) || 0) + (Number(t.other) || 0)).toFixed(2) + ")", "Paid", t.date, (c.total - c.gst).toFixed(2), c.gst.toFixed(2), c.free.toFixed(2), c.total.toFixed(2)]); });
  rows.push([]); rows.push(["", "", "", "", "", "Totals", (st.ex + tk.ex).toFixed(2), (st.gst + tk.gst).toFixed(2), (st.free + tk.free).toFixed(2), (st.total + tk.total).toFixed(2)]);
  return rows.map(r => r.map(csvCell).join(",")).join("\r\n");
}
async function shareCsv() {
  const [, , label] = periodRange(S.rep.period);
  const name = ((activeBiz() ? activeBiz().name : "All businesses") + " sales " + label).replace(/[^\w\- ]+/g, "").trim() + ".csv";
  const content = reportCsv();
  if (NATIVE) { const r = await nat("shareFile", { filename: name, content, mime: "text/csv", subject: name.replace(/\.csv$/, "") }); if (!r.ok) toast(r.error || "Couldn't share", true); return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([content], { type: "text/csv" })); a.download = name; a.click();
}

/* ---- stock ---- */
function viewStock() {
  const bs = bizList().filter(b => S.data.activeBiz === "all" || b.id === S.data.activeBiz);
  let h = '<p class="hint" style="margin:0 2px 10px">Stock goes down when you save an invoice with that product and comes back if you remove it. Use <b>Received</b> when a delivery or batch comes in, and <b>Count</b> after a stock-take.</p>';
  bs.forEach(b => {
    const tr = b.products.filter(p => p.track), un = b.products.filter(p => !p.track);
    h += '<div class="card stack" style="margin-bottom:10px">' + (bs.length > 1 ? "<h3>" + esc(b.name) + "</h3>" : "");
    if (!tr.length) h += '<p class="hint">No products are being counted yet.</p>';
    tr.forEach(p => { const i = b.products.indexOf(p), low = Number(p.stock) <= Number(p.low || 0); h += '<div class="stockrow"><div><b>' + esc(p.name) + '</b><div class="hint">' + (low ? '<span class="pill p-over">Low</span> ' : "") + "warn at " + esc(p.low) + '</div></div><div class="q num' + (low ? " low" : "") + '">' + esc(r2(p.stock)) + '</div><div class="acts"><button class="btn sm" type="button" data-stock="' + esc(b.id) + '" data-pi="' + i + '" data-mode="in">＋ Received</button><button class="btn sm" type="button" data-stock="' + esc(b.id) + '" data-pi="' + i + '" data-mode="out">− Used / wasted</button><button class="btn sm" type="button" data-stock="' + esc(b.id) + '" data-pi="' + i + '" data-mode="count">Count</button>' + (low ? '<button class="btn sm pri" type="button" data-order-low="' + esc(b.id + "|" + i) + '">Order more</button>' : "") + "</div></div>"; });
    if (un.length) h += '<div class="lbl" style="margin-top:6px">Not counted</div><div class="chips" style="flex-wrap:wrap">' + un.map(p => '<button class="chip" type="button" data-track="' + esc(b.id) + '" data-pi="' + b.products.indexOf(p) + '">＋ Count ' + esc(p.name) + "</button>").join("") + "</div>";
    if (!b.products.length) h += '<p class="hint">Add products to ' + esc(b.name) + ' in My shop first.</p>';
    h += "</div>";
  });
  const log = D().stockLog.filter(x => bs.some(b => b.id === x.bizId)).slice(0, 30);
  if (log.length) h += '<div class="sec"><h2>Recent stock changes</h2></div><div class="card">' + log.map(x => '<div class="kv"><span>' + esc(niceDT(x.at)) + " · " + esc(x.name) + '<br><span class="hint">' + esc(x.why) + '</span></span><span class="num" style="text-align:right"><b style="color:' + (x.change < 0 ? "var(--bad)" : "var(--ok)") + '">' + (x.change > 0 ? "+" : "") + esc(x.change) + "</b><br>" + esc(x.stock) + " left</span></div>").join("") + "</div>";
  return h;
}
function openStockAdjust(bizId, pi, mode) {
  const b = bizById(bizId), p = b.products[pi]; if (!p) return;
  const T = { in: ["Stock received", "How many came in?"], out: ["Used or wasted", "How many to take off?"], count: ["Stock count", "How many are there now?"] }[mode];
  openSheet("stockadj", T[0] + " · " + p.name, '<div class="card stack"><div class="kv"><span>In stock now</span><b class="num">' + esc(r2(p.stock)) + '</b></div><div class="field"><label for="st_q">' + T[1] + '</label><input id="st_q" type="number" inputmode="decimal" autofocus></div><div class="field"><label for="st_why">Note (optional)</label><input id="st_why" placeholder="' + (mode === "in" ? "e.g. Batch made Tuesday" : mode === "out" ? "e.g. Expired, broken" : "e.g. Monthly stock-take") + '"></div></div>', '<button class="btn" type="button" data-act="close">Cancel</button><button class="btn pri" type="button" data-act="doStock">Save</button>');
  S.sheet.stock = { bizId, pi, mode };
  setTimeout(() => { const q = $("#st_q"); if (q) q.focus(); }, 250);
}
function doStock() {
  const o = S.sheet.stock, b = bizById(o.bizId), p = b.products[o.pi], q = Number($("#st_q").value);
  if ($("#st_q").value === "" || isNaN(q) || (o.mode !== "count" && q <= 0)) return toast("Enter a number.", true);
  const before = Number(p.stock) || 0, after = r2(o.mode === "in" ? before + q : o.mode === "out" ? before - q : q);
  p.stock = after;
  const note = $("#st_why").value.trim();
  S.data.stockLog.unshift({ at: new Date().toISOString(), bizId: b.id, pid: p.id, name: p.name, change: r2(after - before), stock: after, why: ({ in: "Received", out: "Used / wasted", count: "Stock count" })[o.mode] + (note ? ": " + note : "") });
  persist(); closeSheet(); renderMain(); toast(p.name + ": " + after + " in stock");
}

/* ---- bank statement matching ---- */
function viewBank() {
  let h = '<div class="card stack"><h3>Match payments from your bank</h3><p class="hint">Download a statement from your internet banking as a <b>CSV</b> file (CommBank, NAB, ANZ, Westpac, Bendigo and most others offer it under “Export” or “Download transactions”). The app finds payments that match your unpaid invoices by reference number, amount and customer name, and marks them paid.</p>' +
    '<button class="btn pri" type="button" data-act="bankPick">Choose bank statement (CSV)</button><input type="file" id="bankFile" accept=".csv,text/csv,text/plain" hidden>' +
    '<details><summary class="hint" style="cursor:pointer">Or paste the transactions</summary><div class="field" style="margin-top:8px"><textarea id="bankPaste" style="min-height:120px" placeholder="Date, Amount, Description…"></textarea></div><button class="btn sm" type="button" data-act="bankPasteGo">Match pasted text</button></details></div>';
  const B = S.bank;
  if (!B) return h + '<p class="hint" style="margin:10px 2px">Tip: ask customers to put the invoice number (e.g. ' + esc((curBiz().prefix || "") + pad(Math.max(1, (curBiz().nextNo || 2) - 1))) + ") as the payment reference. That gives the surest match.</p>";
  h += '<div class="sec"><h2>Matches</h2><small>' + B.credits + " payments in · " + B.skipped + " seen before</small></div>";
  if (!B.matches.length) return h + '<div class="empty"><h3>No matches</h3>None of the payments in that statement match an unpaid invoice' + (S.data.activeBiz !== "all" ? " for " + esc(activeBiz().name) : "") + ".</div>";
  h += '<div class="card">' + B.matches.map((m, i) => { const inv = D().invoices.find(x => x.id === m.invId) || {}; return '<label class="match"><input type="checkbox" data-bankpick="' + i + '"' + (m.on ? " checked" : "") + '><div><div><b>' + esc(inv.number) + "</b> · " + esc(custOf(inv).name || "") + " · " + money(inv.total) + ' <span class="pill ' + (m.level === "high" ? "p-paid" : m.level === "mid" ? "p-due" : "p-draft") + '">' + esc(m.why) + '</span></div><div class="tx">' + esc(niceDate(m.tx.date)) + " · received " + money(m.tx.amount) + " · " + esc(m.tx.desc.slice(0, 90)) + "</div></div></label>"; }).join("") + "</div>";
  const n = B.matches.filter(m => m.on).length;
  h += '<button class="btn pri" type="button" data-act="bankApply" style="width:100%;margin-top:10px"' + (n ? "" : " disabled") + ">Mark " + n + " invoice" + (n === 1 ? "" : "s") + " paid</button><p class=\"hint\" style=\"margin-top:6px\">Green = reference and amount match. Amber = amount and name match. Grey = worth checking yourself before ticking.</p>";
  return h;
}
function parseCSV(text) {
  const rows = []; let row = [], cur = "", q = false;
  text = String(text || "").replace(/^﻿/, "");
  const delim = (text.split("\n")[0].match(/\t/g) || []).length > (text.split("\n")[0].match(/,/g) || []).length ? "\t" : ",";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === delim) { row.push(cur); cur = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cur); cur = ""; if (row.some(c => c.trim())) rows.push(row); row = []; }
    else cur += ch;
  }
  row.push(cur); if (row.some(c => c.trim())) rows.push(row);
  return rows.map(r => r.map(c => c.trim()));
}
const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
function parseDate(s) {
  s = String(s || "").trim(); let m;
  const mk = (y, mo, d) => { y = Number(y); if (y < 100) y += 2000; mo = Number(mo); d = Number(d); if (!(mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && y > 1990 && y < 2100)) return null; return y + "-" + p2(mo) + "-" + p2(d); };
  if ((m = /^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/.exec(s))) return mk(m[1], m[2], m[3]);
  if ((m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})(\s|$)/.exec(s))) return mk(m[3], m[2], m[1]);
  if ((m = /^(\d{1,2})[ \-]([A-Za-z]{3})[A-Za-z]*[ \-,]+(\d{2,4})/.exec(s)) && MON[m[2].toLowerCase()]) return mk(m[3], MON[m[2].toLowerCase()], m[1]);
  if ((m = /^(\d{4})(\d{2})(\d{2})$/.exec(s))) return mk(m[1], m[2], m[3]);
  return null;
}
function parseAmt(s) {
  s = String(s || "").trim(); if (!s || !/\d/.test(s)) return null;
  const letters = s.replace(/\b(CR|DR|AUD)\b/gi, "").replace(/[^A-Za-z]/g, "");
  if (letters) return null;
  const v = s.replace(/[^0-9.]/g, ""); if (!/^\d+(\.\d+)?$/.test(v)) return null;
  let neg = /^\(.*\)$/.test(s) || /^-|-$|^\$?-|\bDR\b/i.test(s);
  if (/\bCR\b/i.test(s)) neg = false;
  const n = parseFloat(v); return neg ? -n : n;
}
function bankTransactions(text) {
  const rows = parseCSV(text); if (!rows.length) return [];
  let head = null, start = 0;
  if (!rows[0].some(c => parseDate(c)) && rows[0].some(c => /[a-z]/i.test(c))) { head = rows[0].map(c => c.toLowerCase()); start = 1; }
  const col = re => head ? head.findIndex(h => re.test(h)) : -1;
  const iDate = col(/date/), iCredit = col(/credit|deposit|money in|paid in/), iDebit = col(/debit|withdraw|money out|paid out/), iAmt = col(/amount|value/);
  const descCols = head ? head.map((h, i) => /desc|narrat|detail|particular|reference|memo|payee|merchant|transaction|name/.test(h) && !/date|amount|balance|type|serial|categor|account/.test(h) ? i : -1).filter(i => i >= 0) : [];
  const out = [];
  for (let r = start; r < rows.length; r++) {
    const row = rows[r];
    let di = iDate >= 0 ? iDate : row.findIndex(c => parseDate(c)); const date = di >= 0 ? parseDate(row[di]) : null; if (!date) continue;
    let amt = null, ai = -1;
    if (iCredit >= 0) { const c = parseAmt(row[iCredit]); if (c) { amt = Math.abs(c); ai = iCredit; } else continue; }
    else if (iAmt >= 0) { amt = parseAmt(row[iAmt]); ai = iAmt; }
    else { ai = row.findIndex((c, i) => i !== di && parseAmt(c) != null); amt = ai >= 0 ? parseAmt(row[ai]) : null; }
    if (!(amt > 0)) continue;
    const desc = (descCols.length ? descCols.map(i => row[i]) : row.filter((c, i) => i !== di && i !== ai && i !== iDebit && parseAmt(c) == null && !parseDate(c))).filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
    out.push({ date, amount: r2(amt), desc, key: date + "|" + r2(amt).toFixed(2) + "|" + desc.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 60) });
  }
  return out;
}
function matchBank(text) {
  const txs = bankTransactions(text);
  if (!txs.length) { toast("Couldn't find any payments in that file. Is it a CSV from your bank?", true); return; }
  const seen = new Set(D().bankSeen.map(x => x.key));
  const fresh = txs.filter(t => !seen.has(t.key));
  const open = D().invoices.filter(i => !i.sample && i.status !== "paid" && inView(i));
  const canon = s => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/([A-Z])0+(\d)/g, "$1$2");
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const cands = [];
  fresh.forEach((tx, ti) => {
    const dn = canon(tx.desc);
    open.forEach(inv => {
      const num = canon(inv.number), amtEq = Math.abs(tx.amount - Number(inv.total)) < 0.005;
      const refHit = num.length >= 2 && new RegExp(reEsc(num) + "(?!\\d)").test(dn) && (/[A-Z]/.test(num) || num.length >= 4);
      const words = (custOf(inv).name || "").toUpperCase().split(/[^A-Z0-9]+/).filter(w => w.length >= 4 && !/^(CAFE|SHOP|STORE|THE|AND|PTY|LTD)$/.test(w));
      const nameHit = words.some(w => dn.includes(w));
      let score = 0, why = "", level = "";
      if (refHit && amtEq) { score = 100; why = "Reference + amount"; level = "high"; }
      else if (amtEq && nameHit) { score = 80; why = "Amount + name"; level = "mid"; }
      else if (refHit) { score = 50; why = "Reference, amount differs"; level = "low"; }
      else if (amtEq) { score = 30; why = "Amount only"; level = "low"; }
      if (score && tx.date >= addDays(inv.date || "0000-01-01", -3)) cands.push({ ti, invId: inv.id, score, why, level, tx });
    });
  });
  // Amount-only is only useful when exactly one invoice has that amount
  const amtOnlyCount = {}; cands.filter(c => c.score === 30).forEach(c => amtOnlyCount[c.ti] = (amtOnlyCount[c.ti] || 0) + 1);
  const pool = cands.filter(c => c.score !== 30 || amtOnlyCount[c.ti] === 1).sort((a, b) => b.score - a.score || a.tx.date.localeCompare(b.tx.date));
  const usedTx = new Set(), usedInv = new Set(), matches = [];
  pool.forEach(c => { if (usedTx.has(c.ti) || usedInv.has(c.invId)) return; usedTx.add(c.ti); usedInv.add(c.invId); matches.push({ ...c, on: c.score >= 80 }); });
  S.bank = { matches, credits: txs.length, skipped: txs.length - fresh.length };
  renderMain();
  toast(matches.length ? matches.length + " possible match" + (matches.length === 1 ? "" : "es") + " found" : "No matching payments found");
}
async function bankApply() {
  const B = S.bank; if (!B) return;
  const chosen = B.matches.filter(m => m.on);
  for (const m of chosen) {
    const inv = D().invoices.find(x => x.id === m.invId); if (!inv || inv.status === "paid") continue;
    logInv(inv, "Marked paid from bank statement: " + money(m.tx.amount) + " on " + niceDate(m.tx.date), { status: "paid", paidAt: m.tx.date + "T12:00:00" });
    const ids = pendingRems(inv.id).map(r => r.id); if (ids.length) await cancelReminders(ids);
    S.data.bankSeen.unshift({ key: m.tx.key, invId: inv.id, at: new Date().toISOString() });
  }
  if (S.data.bankSeen.length > 3000) S.data.bankSeen.length = 3000;
  persist(); S.bank = null; renderMain();
  toast(chosen.length + " invoice" + (chosen.length === 1 ? "" : "s") + " marked paid");
}
function bankPick() {
  if (NATIVE) { nat("pickText", {}).then(r => { if (r.ok && r.text != null) matchBank(r.text); else if (r.error && r.error !== "Cancelled") toast(r.error, true); }); return; }
  const inp = $("#bankFile"); if (!inp) return;
  inp.onchange = () => { const f = inp.files[0]; if (!f) return; f.text().then(matchBank); };
  inp.click();
}

/* ---- customers ---- */
/* ---- customer page: read-only summary with tabs; details change only via Edit ---- */
function custInvs(c) { return D().invoices.filter(i => i.customerId === c.id).sort((a, b) => (b.date || "").localeCompare(a.date || "") || String(b.number).localeCompare(String(a.number))); }
function custToInvoice(c) { return QS().filter(q => q.status === "accepted" && !q.invoiced && (q.customerId === c.id || (!q.customerId && q.customer && q.customer.name === c.name))); }
function custInvRow(i) {
  const st = statusOf(i), rem = pendingRems(i.id).length;
  return '<button class="row" type="button" data-open-inv="' + esc(i.id) + '"><div class="main"><div class="t num">Invoice ' + esc(i.number) + '</div><div class="sub">' + esc(niceDate(i.date)) + (i.due && i.status !== "paid" && i.status !== "draft" ? " · due " + esc(niceDate(i.due)) : "") + (rem ? " · 🔔" : "") + '</div></div><div class="amt"><b class="num">' + money(i.total) + '</b>' + partNote(i) + '<span class="pill ' + st.cls + '">' + esc(st.label) + "</span></div></button>";
}
function custPaneHtml(c) {
  const ct = S.ct, invs = custInvs(c);
  if (ct.tab === "buys") return custPatternHtml(c) || '<div class="card"><p class="hint" style="margin:0">Nothing yet. Their usual order shows here after a few invoices.</p></div>';
  if (ct.tab === "act") {
    const ev = [];
    invs.forEach(i => { ev.push({ at: (i.createdAt || i.date || "").slice(0, 19), t: "🧾 Invoice " + esc(i.number) + " created · " + money(i.total) }); (i.history || []).forEach(h => ev.push({ at: h.at || "", t: "Invoice " + esc(i.number) + " · " + esc(h.what || "") })); });
    ev.sort((a, b) => (b.at || "").localeCompare(a.at || ""));
    return ev.length ? '<div class="card stack">' + ev.slice(0, 40).map(e => '<div class="sub"><small>' + esc(e.at ? niceDate(e.at.slice(0, 10)) : "") + "</small> " + e.t + "</div>").join("") + "</div>" : '<div class="card"><p class="hint" style="margin:0">No activity yet.</p></div>';
  }
  const tq = custToInvoice(c), unpaid = invs.filter(i => i.status !== "paid" && i.status !== "draft"), drafts = invs.filter(i => i.status === "draft"), paid = invs.filter(i => i.status === "paid");
  const f = ct.f, chips = [["all", "All invoices", invs.length], ["unpaid", "Unpaid", unpaid.length], ["draft", "Drafts", drafts.length], ["toinv", "To invoice", tq.length], ["paid", "Paid", paid.length]];
  const list = f === "unpaid" ? unpaid : f === "draft" ? drafts : f === "paid" ? paid : invs;
  const qrow = q => '<button class="row" type="button" data-quote="' + esc(q.id) + '"><span style="font-size:22px">📝</span><div class="main"><div class="t">' + esc(q.title || "Quote") + '</div><div class="sub">' + esc([q.number, q.date ? niceDate(q.date) : ""].filter(Boolean).join(" · ")) + '</div></div></button>';
  const rows = f === "toinv" ? tq.map(qrow).join("") : list.map(custInvRow).join("");
  return '<div class="ddrow"><label class="dd"><span>Show</span><select data-cshow="1" aria-label="Which invoices">' + chips.map(x => '<option value="' + x[0] + '"' + (f === x[0] ? " selected" : "") + ">" + x[1] + " (" + x[2] + ")</option>").join("") + "</select></label></div>" +
    (rows ? '<div class="list">' + rows + "</div>" : '<div class="card"><p class="hint" style="margin:0">Nothing here.</p></div>');
}
function custRefresh() { const c = D().customers.find(x => x.id === S.ct.id), el = $("#custPane"); if (!c || !el) return; el.innerHTML = custPaneHtml(c); document.querySelectorAll("#custTabs [data-ctab]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.ctab === S.ct.tab))); }
function custInfoOpen() {
  const c = D().customers.find(x => x.id === (S.draft && S.draft.id)); if (!c) return;
  const ln = (ic, l, v) => v ? '<div style="margin:0 0 10px"><small class="lbl">' + l + '</small><div>' + ic + " " + esc(v) + "</div></div>" : "";
  const o = document.createElement("div"); o.id = "cinfoOv";
  o.style.cssText = "position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;padding:20px";
  o.setAttribute("onclick", "if(event.target===this)this.remove()");
  o.innerHTML = '<div class="card" role="dialog" aria-label="Customer details" style="width:100%;max-width:420px;max-height:80vh;overflow:auto"><h3 style="margin:0 0 12px">' + esc(c.name) + "</h3>" +
    (ln("📞", "Mobile", c.phone) + ln("✉️", "Email", c.email) + ln("📍", "Address", c.address) + ln("📝", "Private note", c.note) || '<p class="hint">No details saved.</p>') +
    '<div class="grid2" style="margin-top:6px"><button class="btn" type="button" data-cinfo="close">Close</button><button class="btn pri" type="button" data-cinfo="edit">✏️ Edit details</button></div></div>';
  document.body.appendChild(o);
}
function openCustomerView(c) {
  const invs = custInvs(c), open = invs.filter(i => i.status !== "paid" && i.status !== "draft"), owe = sumOwing(open), late = open.filter(i => i.due && i.due < todayStr()).length;
  if (!S.ct || S.ct.id !== c.id) S.ct = { id: c.id, tab: "inv", f: "all" }; S.ct.f0 = S.ct.f;
  S.draft = clone(c);
  const bits = [open.length ? open.length + " unpaid" : "", late ? late + " overdue" : "", invs.length + " invoice" + (invs.length === 1 ? "" : "s"), money(invs.reduce((n, i) => n + (Number(i.total) || 0), 0)) + " billed", invs.length ? "last " + niceDate(invs[0].date) : ""].filter(Boolean);
  const body = '<div class="cv-sum"><div class="cv-top"><div><small class="lbl">Owing</small><div class="cv-amt" style="color:' + (owe > 0.004 ? "var(--bad)" : "var(--ink)") + '">' + (owe > 0.004 ? money(owe) : "All paid ✓") + '</div></div><button class="cv-det" type="button" data-cinfo="open">Details ›</button></div><div class="cv-bits">' + esc(bits.join(" · ")) + "</div></div>" +
    ((c.phone || c.email) ? '<div class="cv-acts">' + (c.phone ? '<a class="btn sm" href="tel:' + esc(c.phone) + '">📞 Call</a><a class="btn sm" href="sms:' + esc(c.phone) + '">💬 Text</a>' : "") + (c.email ? '<a class="btn sm" href="mailto:' + esc(c.email) + '">✉️ Email</a>' : "") + "</div>" : "") +
    '<div class="cv-acts"><button class="btn sm" type="button" data-stmt="1">📄 Statement</button><button class="btn sm" type="button" data-recpay="' + esc(c.id) + '">💵 Record payment</button></div>' +
    '<div class="utabs" id="custTabs" role="group" aria-label="Customer sections">' + [["inv", "Invoices"], ["buys", "Usually buys"], ["act", "Activity"]].map(x => '<button type="button" data-ctab="' + x[0] + '" aria-pressed="' + (S.ct.tab === x[0]) + '">' + x[1] + "</button>").join("") + "</div>" +
    '<div id="custBanners"></div>' +
    '<div id="custPane" class="stack">' + custPaneHtml(c) + "</div>";
  openSheet("cust", c.name, body, '<button class="btn" type="button" data-act="editCust">✏️ Edit details</button><button class="btn pri" type="button" data-act="invForCust">＋ New invoice</button>');
}
function openCustomer(c, edit) {
  if (c && !edit) return openCustomerView(c);
  const d = c ? clone(c) : { id: null, name: "", phone: "", email: "", address: "", note: "" };
  d.groupsText = (d.groups || []).join(", ");
  S.draft = d;
  const f = (k, l, t, ph) => '<div class="field"><label for="c_' + k + '">' + l + '</label><input id="c_' + k + '" data-c="' + k + '" type="' + (t || "text") + '" value="' + esc(d[k]) + '"' + (ph ? ' placeholder="' + ph + '"' : "") + "></div>";
  const known = allGroups();
  const body = '<div class="card stack">' + f("name", "Name", "text", "Business or person") + '<div class="grid2">' + f("phone", "Mobile phone", "tel", "04xx xxx xxx") + f("email", "Email", "email") + "</div>" + '<p class="hint">Invoices and reminders are sent to this mobile (text) and email automatically.</p>' + f("address", "Address") + '<div class="field"><label for="c_note">Private note (not on invoices)</label><textarea id="c_note" data-c="note" placeholder="Delivery days, usual order…">' + esc(d.note) + "</textarea></div></div>" +
    '<div class="card stack">' + f("groupsText", "Groups (for group messages)", "text", "e.g. Cafés, Weekly orders") +
    (known.length ? '<div class="chips">' + known.map(g => '<button class="chip" type="button" data-addgroup="' + esc(g) + '">＋ ' + esc(g) + "</button>").join("") + "</div>" : '<p class="hint">Separate groups with commas.</p>') +
    '<label class="toggle"><input type="checkbox" data-c="optOut"' + (d.optOut ? " checked" : "") + "> Opted out of specials and group messages</label></div>";
  openSheet("cust", c ? c.name : "New customer", body, (c ? '<button class="btn danger" type="button" data-act="delCustomer">Delete</button>' : '<button class="btn" type="button" data-act="close">Cancel</button>') + '<button class="btn pri" type="button" data-act="saveCustomer">Save</button>');
}

/* ================= toast / confirm ================= */
let toastT;
function toast(t, err) { const el = $("#toast"); el.textContent = t; el.className = "toast" + (err ? " err" : ""); el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, err ? 6500 : 3000); }
function armed(btn, label) { if (btn.classList.contains("armed")) return true; const old = btn.innerHTML; btn.classList.add("armed"); btn.textContent = label || "Tap again to delete"; setTimeout(() => { if (btn.isConnected) { btn.classList.remove("armed"); btn.innerHTML = old; } }, 3500); return false; }

/* ================= events ================= */
function rerenderShop() { const keep = S.sd; S.sdDirty = false; $("#main").innerHTML = viewShop(); S.sd = keep; S.sdDirty = true; enableSave(); }
function enableSave() { const b = $('[data-act="saveShop"]'); if (b) b.disabled = false; }
function goTab(t, viaMore) { S.view = t; S.viaMore = !!viaMore; S.setSec = null; S.sd = null; S.sdDirty = false; renderMain(); window.scrollTo(0, 0); }
function goHomeList() { S.invOnly = true; S.filter = "all"; goTab("invoices"); }
document.querySelectorAll(".tab[data-tab]").forEach(b => b.addEventListener("click", () => goTab(b.dataset.tab)));
paintIcons();
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.act === "openMore") { openMore(); return; }
  if (t.dataset.morego === "share") { closeSheet(); openSettings("share"); return; }
  if (t.dataset.morego === "ordermsg") { closeSheet(); openOrderFromMessage("", ""); S.sheetFromMore = "orderMsg"; return; }
  if (t.dataset.morego === "labels") { closeSheet(); location.href = "labels.html"; return; }
  if (t.dataset.morego === "painting") { closeSheet(); location.href = "painting/index.html"; return; }
  if (t.dataset.morego === "tiling") { closeSheet(); location.href = "tiling/index.html"; return; }
  if (t.dataset.morego === "electrical") { closeSheet(); location.href = "electrical/index.html"; return; }
  if (t.dataset.morego === "civil") { closeSheet(); location.href = "civil/index.html"; return; }
  if (t.dataset.morego === "jobs") { closeSheet(); openJobs(); S.sheetFromMore = "jobs"; return; }
  if (t.dataset.morego === "quotes") { closeSheet(); openQuotes(); S.sheetFromMore = "quotes"; return; }
  if (t.dataset.morego === "importold") { closeSheet(); openImportOld(); S.sheetFromMore = "importOld"; return; }
  if (t.dataset.morego) { const v = t.dataset.morego; closeSheet(); if (v === "orders" || v === "stock") { S.rep.tab = v; goTab("reports", true); } else goTab(v, true); }
});
document.addEventListener("click", async e => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.goto) { if (t.dataset.goto === "shop") openSettings(t.dataset.sec || null); else goTab(t.dataset.goto); return; }
  if (t.dataset.filter) { S.view = "invoices"; S.filter = t.dataset.filter; renderMain(); return; }
  if (t.dataset.openInv) { openInvoice(t.dataset.openInv); return; }
  if (t.dataset.cinfo) { const k = t.dataset.cinfo, o = $("#cinfoOv"); if (o) o.remove(); if (k === "open") custInfoOpen(); else if (k === "edit") { const cc = D().customers.find(x => x.id === (S.draft && S.draft.id)); if (cc) openCustomer(cc, true); } return; }
  if (t.dataset.ctab) { S.ct.tab = t.dataset.ctab; custRefresh(); return; }
  if (t.dataset.openCust) { openCustomer(D().customers.find(c => c.id === t.dataset.openCust)); return; }
  if (t.dataset.openRem) { const r = D().reminders.find(x => x.id === t.dataset.openRem); if (r) openReminder(r); return; }
  if (t.dataset.bcgroup) { openBroadcast(t.dataset.bcgroup); return; }
  if (t.dataset.openBc) { const b = D().broadcasts.find(x => x.id === t.dataset.openBc); if (b) openBcDetail(b); return; }
  if (t.dataset.addgroup) { const inp = $("#c_groupsText"); if (inp) { const cur = inp.value.split(",").map(x => x.trim()).filter(Boolean); if (!cur.includes(t.dataset.addgroup)) cur.push(t.dataset.addgroup); inp.value = cur.join(", "); S.draft.groupsText = inp.value; } return; }
  if (t.dataset.qty) { const l = S.draft.lines[+t.dataset.qty]; l.qty = Math.max(0, (Number(l.qty) || 0) + Number(t.dataset.dir)); renderLines(); return; }
  if (t.dataset.delline) { S.draft.lines.splice(+t.dataset.delline, 1); renderLines(); return; }
  if (t.dataset.delbprod) { S.bd.products.splice(+t.dataset.delbprod, 1); renderBizSheet(); return; }
  if (t.dataset.delbspec) { S.bd.specials.splice(+t.dataset.delbspec, 1); renderBizSheet(); return; }
  if (t.dataset.color) { S.bd.color = t.dataset.color; renderBizSheet(); return; }
  if (t.dataset.copyprods) { const src = bizById(t.dataset.copyprods); S.bd.products = S.bd.products.concat(src.products.map(p => ({ ...clone(p), id: uid(), stock: 0 }))); renderBizSheet(); toast("Products copied (stock starts at 0)"); return; }
  if (t.dataset.editBiz) { openBizEditor(t.dataset.editBiz); return; }
  if (t.dataset.setbiz) { S.data.activeBiz = t.dataset.setbiz; persist(); S.bank = null; closeSheet(); renderMain(); return; }
  if (t.dataset.delrule) { S.sd.auto.rules.splice(+t.dataset.delrule, 1); rerenderShop(); return; }
  if (t.dataset.schedinv) { const inv = D().invoices.find(x => x.id === t.dataset.schedinv); closeSheet(); if (inv) openSchedule(inv); return; }
  if (t.dataset.when) { const w = $("#s_when"); if (w) w.value = t.dataset.when; return; }
  if (t.dataset.reptab) { S.rep.tab = t.dataset.reptab; renderMain(); return; }
  if (t.dataset.period) { S.rep.period = t.dataset.period; renderMain(); return; }
  if (t.dataset.basis) { S.rep.basis = t.dataset.basis; renderMain(); return; }
  if (t.dataset.stock) { openStockAdjust(t.dataset.stock, +t.dataset.pi, t.dataset.mode); return; }
  if (t.dataset.track) { const p = bizById(t.dataset.track).products[+t.dataset.pi]; if (p) { p.track = true; p.stock = 0; p.low = p.low != null ? p.low : 5; persist(); openStockAdjust(t.dataset.track, +t.dataset.pi, "count"); } return; }
  const act = t.dataset.act; if (!act) return;
  const inv = S.sheet && S.sheet.invId ? D().invoices.find(x => x.id === S.sheet.invId) : null;
  switch (act) {
    case "close": if (sheetUp()) break; closeSheet(); break;
    case "cancelInv": { const d = S.draft; if (d) { d._done = true; const old = d.id && D().invoices.find(x => x.id === d.id); if (old && old.autoDraft) discardDraft(old.id); } closeSheet(); toast("Cancelled"); break; }
    case "saveNoSend": { const id = S.sheet && S.sheet.backTo; closeSheet(); toast("Saved as not sent. Send it any time from the invoice."); if (id) openInvoice(id); break; }
    case "back": { const b = S.sheet && S.sheet.backTo; closeSheet(); if (b) openInvoice(b); break; }
    case "newInvoice": openInvoiceEditor(newInvoiceDraft()); break;
    case "newCustomer": openCustomer(null); break;
    case "openBroadcast": openBroadcast(null); break;
    case "doBroadcast": doBroadcast(); break;
    case "cancelBc": {
      const b = D().broadcasts.find(x => x.id === S.sheet.bcId); if (!b) break;
      const ids = b.recipients.filter(x => x.status === "scheduled").map(x => x.id);
      t.disabled = true; await nat("cancel", { ids });
      b.recipients.forEach(x => { if (x.status === "scheduled") x.status = "cancelled"; }); b.status = "cancelled"; persist(); closeSheet(); renderMain(); toast("Waiting texts cancelled"); break;
    }
    case "delBc": if (!armed(t, "Tap again to remove")) break; S.data.broadcasts = S.data.broadcasts.filter(x => x.id !== S.sheet.bcId); persist(); closeSheet(); renderMain(); break;
    case "addLine": { S.draft.lines.push({ name: "", qty: 1, price: 0, gst: false }); renderLines(); const ins = document.querySelectorAll(".line .nm"); if (ins.length) ins[ins.length - 1].focus(); break; }
    case "saveInvoice": saveInvoice(); break;
    case "openSend": openSend(inv, false); break;
    case "quickSend": sendInvoice(inv, false); break;
    case "remindNow": sendInvoice(inv, true); break;
    case "saveSend": saveInvoice(true); break;
    case "pickBiz": openBizPicker(); break;
    case "openFab": { const k = fabHere(); if (k) fakeClick({ "data-fabgo": k }); else openFabMenu(); break; }
    case "addBiz": closeSheet(); openBizEditor(null); break;
    case "saveBiz": saveBiz(); break;
    case "delBiz": openDelBiz(S.bd.id); break;
    case "pickLogo": pickLogo(); break;
    case "pickBannerEd": pickBannerEd(); break;
    case "clearBanner": S.bd.banner = ""; delete S.bd.bannerPos; S.bdDirty = true; renderBizSheet(); break;
    case "clearLogo": S.bd.logo = ""; renderBizSheet(); break;
    case "pickDecor": pickDecorImg(); break;
    case "clearDecor": clearDecorImg(); break;
    case "avatarMenu": avatarMenu(); break;
    case "pickAvatar": pickAvatar(); break;
    case "clearAvatar": profile().photo = ""; persist(); paintAvatar(); closeSheet(); break;
    case "addBProd": S.bd.products.push({ id: uid(), name: "", price: 0, gst: !!S.bd.gstRegistered, track: false, stock: 0, low: 5 }); renderBizSheet(); setTimeout(() => { const ins = document.querySelectorAll('[data-bprod][data-f="name"]'); if (ins.length) ins[ins.length - 1].focus(); }, 50); break;
    case "addBSpec": S.bd.specials.push({ id: uid(), title: "", detail: "", active: true }); renderBizSheet(); break;
    case "addRule": S.sd.auto.rules.push({ n: 7, dir: "after" }); rerenderShop(); break;
    case "newReminder": openNewReminder(); break;
    case "autoAll": { t.disabled = true; let n = 0; for (const i of openWithoutReminder()) n += await autoReminder(i, true); toast(n ? n + " reminder" + (n === 1 ? "" : "s") + " set" : "Nothing set: those customers need a mobile or email, or the times have passed", !n); renderMain(); break; }
    case "goStock": S.rep.tab = "stock"; goTab("reports", true); break;
    case "goHomeList": goHomeList(); break;
    case "goCustomers": goTab("customers"); break;
    case "goTasksHome": goTab("reminders"); break;
    case "goReportsHome": goTab("reports"); break;
    case "doStock": doStock(); break;
    case "shareCsv": shareCsv(); break;
    case "bankPick": bankPick(); break;
    case "bankPasteGo": { const v = ($("#bankPaste") || {}).value || ""; if (!v.trim()) { toast("Paste the transactions first.", true); break; } matchBank(v); break; }
    case "bankApply": bankApply(); break;
    case "doSend": doSend(); break;
    case "openSchedule": openSchedule(inv); break;
    case "doSchedule": doSchedule(); break;
    case "sharePdf": { const r = await nat("share", { pdf: pdfModel(inv), filename: pdfName(inv), subject: fill(settings().msg.sendSubject, inv), text: fill(settings().msg.sendText, inv) }); if (!r.ok) toast(r.error || "Couldn't share", true); break; }
    case "togglePaid": {
      const paid = inv.status !== "paid";
      logInv(inv, paid ? "Marked paid" : "Marked unpaid", paid ? { status: "paid", paidAt: new Date().toISOString() } : { status: inv.sentAt ? "sent" : "draft", paidAt: null, paidAmt: 0, pays: [] });
      if (!paid) unapplyInvoicePayments(inv.id);
      if (paid) { const ids = pendingRems(inv.id).map(r => r.id); if (ids.length) { await cancelReminders(ids); toast("Marked paid · reminders cancelled"); } else toast("Marked paid"); }
      else toast("Marked unpaid");
      openInvoice(inv.id); break;
    }
    case "editInvoice": { const d = { ...newInvoiceDraft(), ...clone(inv), newCust: { name: "", phone: "", email: "" }, custEdit: null, showSpecials: !!(inv.specials && inv.specials.length) }; closeSheet(); openInvoiceEditor(d); break; }
    case "delInvoice": { if (!armed(t)) break; if (inv.stockUsed) applyStock(inv, [], "Invoice deleted"); const ids = pendingRems(inv.id).map(r => r.id); binAdd({ cust: [], inv: [inv], rem: S.data.reminders.filter(r => r.invoiceId === inv.id) }); await cancelReminders(ids); S.data.reminders = S.data.reminders.filter(r => r.invoiceId !== inv.id); delDoc("invoices", inv.id); closeSheet(); toast("Invoice deleted. Restore it from More → Recently deleted"); break; }
    case "editCust": { const cc = D().customers.find(x => x.id === S.draft.id); if (cc) openCustomer(cc, true); break; }
    case "invForCust": { const id = S.draft.id; closeSheet(); openInvoiceEditor(newInvoiceDraft(id)); break; }
    case "saveCustomer": { const d = S.draft; if (!d.name.trim()) return toast("Add a name.", true); const c = { ...d, id: d.id || uid(), name: d.name.trim(), createdAt: d.createdAt || new Date().toISOString() }; if (!c.bizId) c.bizId = curBiz().id; c.groups = [...new Set(String(d.groupsText || "").split(",").map(x => x.trim()).filter(Boolean))]; c.optOut = !!d.optOut; delete c.groupsText; delete c.sample; saveDoc("customers", c); toast("Customer saved"); if (d.id) openCustomer(D().customers.find(x => x.id === c.id) || c); else closeSheet(); break; }
    case "delCustomer": if (!armed(t)) break; binAdd({ cust: S.data.customers.filter(c => c.id === S.draft.id), inv: [], rem: [] }); delDoc("customers", S.draft.id); closeSheet(); toast("Customer deleted. Restore it from More → Recently deleted"); break;
    case "cancelRem": { const id = S.sheet.remId; t.disabled = true; await cancelReminders([id]); toast("Reminder cancelled"); closeSheet(); break; }
    case "delRem": { if (!armed(t, "Tap again to remove")) break; delDoc("reminders", S.sheet.remId); closeSheet(); break; }
    case "remInvoice": { const r = D().reminders.find(x => x.id === S.sheet.remId); closeSheet(); if (r) openInvoice(r.invoiceId); break; }
    case "resetMsgs": S.sd.msg = clone(DEF.msg); rerenderShop(); toast("Standard wording restored. Tap Save to keep it."); break;
    case "saveShop": { const o = clone(S.sd); o.businesses = settings().businesses; o.auto.rules = o.auto.rules.map(r => ({ n: Math.max(0, parseInt(r.n) || 0), dir: r.dir === "before" ? "before" : "after" })); o.link.url = (o.link.url || "").trim(); S.sdDirty = false; S.sd = null; saveSettings(o); toast("Saved"); break; }
    case "testLink": {
      const url = ((S.sd && S.sd.link.url) || "").trim();
      if (!/^https:\/\/script\.google\.com\//.test(url)) { toast("Paste the Web app link from Google Apps Script first.", true); break; }
      $("#linkRes").innerHTML = '<p class="hint">Checking…</p>';
      const r = await nat("ping", { link: { url, key: APP_KEY } });
      $("#linkRes").innerHTML = r.ok ? '<div class="res"><div><span class="ok">✓</span><span>Connected to ' + esc(r.email || "your Google account") + ". Tap Save to keep it.</span></div></div>" : '<div class="res"><div><span class="no">✕</span><span>' + esc(r.error || "Not connected") + "</span></div></div>";
      if (r.ok) enableSave();
      break;
    }
    case "driveBackup": driveBackup(false); break;
    case "driveRestore": {
      if (!hasLink()) { toast("Save your Google link first.", true); break; }
      if (!armed(t, "Tap again: replace this phone's data")) break;
      const r = await nat("restore", { link: link() });
      if (!r.ok) { toast(r.error || "Restore failed", true); break; }
      try { const j = JSON.parse(r.data); if (!j || j.app !== "gp-invoices" || !j.data) throw 0; try { localStorage.removeItem("gp-sync-base"); } catch (e2) { } S.data = normalise(j.data); sortAll(); persist(); S.sd = null; S.sdDirty = false; renderMain(); toast("Restored from Google Drive"); }
      catch (er) { toast("The backup in Drive couldn't be read.", true); }
      break;
    }
    case "alarmPerm": try { window.GPNative.openAlarmSettings(); } catch (er) { } break;
  }
});
function setPath(o, path, v) { const p = path.split("."); let x = o; for (let i = 0; i < p.length - 1; i++) x = x[p[i]]; x[p[p.length - 1]] = v; }
function onField(e) {
  const el = e.target, v = el.type === "checkbox" ? el.checked : el.value;
  if (el.dataset.bc && S.bc) { const k = el.dataset.bc; if (el.type === "radio" && !el.checked) return; S.bc[k] = k === "later" ? v === "1" : v; bcRefresh(); return; }
  if (el.dataset.bcpick && S.bc) { const id = el.dataset.bcpick; S.bc.picked = S.bc.picked.filter(x => x !== id); if (el.checked) S.bc.picked.push(id); bcRefresh(); return; }
  if (el.id === "bc_text") { bcRefresh(); return; }
  if (el.dataset.sd) { setPath(S.sd, el.dataset.sd, v); S.sdDirty = true; enableSave(); return; }
  if (el.dataset.rule) { S.sd.auto.rules[+el.dataset.rule][el.dataset.f] = v; S.sdDirty = true; enableSave(); return; }
  if (el.dataset.bd && S.bd) { setPath(S.bd, el.dataset.bd, v); if (e.type === "change" && (el.type === "checkbox" || el.tagName === "SELECT" || el.type === "color")) renderBizSheet(); return; }
  if (el.dataset.bprod && S.bd) { const f = el.dataset.f, pr = S.bd.products[+el.dataset.bprod]; pr[f] = (f === "name" || f === "prepU") ? v : (f === "gst" || f === "track") ? !!v : (v === "" ? 0 : Number(v)); if (f === "track" && e.type === "change") renderBizSheet(); return; }
  if (el.dataset.bspec && S.bd) { const sp = S.bd.specials[+el.dataset.bspec]; sp[el.dataset.f] = el.dataset.f === "price" ? (v === "" ? "" : Number(v)) : v; const c = $("#spchk" + el.dataset.bspec); if (c) c.innerHTML = spCheckHtml(S.bd, sp); return; }
  if (el.dataset.repsel) { if (e.type !== "change") return; S.rep[el.dataset.repsel] = v; renderMain(); return; }
  if (el.dataset.rep) { if (e.type !== "change") return; S.rep[el.dataset.rep] = v; renderMain(); return; }
  if (el.dataset.bankpick && S.bank) { S.bank.matches[+el.dataset.bankpick].on = el.checked; const n = S.bank.matches.filter(m => m.on).length, b = $('[data-act="bankApply"]'); if (b) { b.disabled = !n; b.textContent = "Mark " + n + " invoice" + (n === 1 ? "" : "s") + " paid"; } return; }
  if (!S.draft) return;
  if (el.dataset.d) {
    S.draft[el.dataset.d] = v;
    if (el.dataset.d === "customerId") renderNewCust();
    if (el.dataset.d === "bizId" && e.type === "change") { const b = bizById(v); S.draft.lines.forEach(l => { if (l.pid && !b.products.some(p => p.id === l.pid)) delete l.pid; }); if (!S.draft.note || bizList().some(x => x.defaultNote === S.draft.note)) { S.draft.note = b.defaultNote || ""; const n = $("#e_note"); if (n) n.value = S.draft.note; } S.draft.due = addDays(S.draft.date, b.terms || 7); const due = $("#e_due"); if (due) due.value = S.draft.due; renderPicks(); renderSpecBox(); renderTotals(); }
    if (el.dataset.d === "date" && e.type === "change") { S.draft.due = addDays(v, bizById(S.draft.bizId).terms || 7); const due = $("#e_due"); if (due) due.value = S.draft.due; }
    return;
  }
  if (el.dataset.nc) { S.draft.newCust[el.dataset.nc] = v; return; }
  if (el.dataset.ce && S.draft.custEdit) { S.draft.custEdit[el.dataset.ce] = v; return; }
  if (el.dataset.c) { S.draft[el.dataset.c] = v; return; }
  if (el.dataset.line) { const l = S.draft.lines[+el.dataset.line], f = el.dataset.f; l[f] = f === "name" ? v : f === "gst" ? !!v : (v === "" ? "" : Number(v)); renderTotals(); }
}
document.addEventListener("input", onField);
document.addEventListener("change", onField);

/* ================= staff, shifts & pay ================= */
const WCOL = ["#E3A21A", "#2F6FB3", "#2E9B6B", "#B83280", "#6B46C1", "#E9782B", "#0E7C86", "#C2412F"];
const DAYN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function mondayOf(ds) { const d = new Date(ds + "T00:00:00"); return addDays(ds, -((d.getDay() + 6) % 7)); }
function toMin(t) { const m = /^(\d{1,2}):(\d{2})/.exec(t || ""); return m ? Number(m[1]) * 60 + Number(m[2]) : null; }
function niceTime(t) { const m = toMin(t); if (m == null) return ""; let h = Math.floor(m / 60) % 24; const mm = m % 60, ap = h >= 12 ? "pm" : "am"; h = h % 12 || 12; return h + (mm ? ":" + p2(mm) : "") + ap; }
function dayLabel(ds) { return new Date(ds + "T00:00:00").toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" }); }
const staffOf = id => D().staff.find(w => w.id === id);
const staffInView = () => D().staff.filter(w => S.data.activeBiz === "all" || w.bizId === S.data.activeBiz);
function shiftHours(sh) { const a = toMin(sh.start), b = toMin(sh.end); if (a == null || b == null) return 0; let m = b - a; if (m <= 0) m += 1440; m -= Number(sh.breakMin) || 0; return Math.max(0, r2(m / 60)); }
function shiftRate(sh, w) { w = w || staffOf(sh.staffId) || {}; const base = Number(w.rate) || 0; if (sh.ph) return Number(w.phRate) || base; const d = new Date(sh.date + "T00:00:00").getDay(); if (d === 6) return Number(w.satRate) || base; if (d === 0) return Number(w.sunRate) || base; return base; }
function shiftPay(sh) { return r2(shiftHours(sh) * shiftRate(sh)); }
function weekShifts(weekStart, staffId) { const end = addDays(weekStart, 6); return D().shifts.filter(x => x.date >= weekStart && x.date <= end && (!staffId || x.staffId === staffId)).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start)); }
function weekPay(staffId, weekStart) {
  const w = staffOf(staffId) || {}, list = weekShifts(weekStart, staffId);
  const hours = r2(list.reduce((n, x) => n + shiftHours(x), 0)), gross = r2(list.reduce((n, x) => n + shiftPay(x), 0));
  const tax = r2(gross * (Number(w.taxPct) || 0) / 100), sup = r2(gross * (w.type === "contractor" ? 0 : (w.superPct === "" || w.superPct == null ? 12 : Number(w.superPct))) / 100);
  return { hours, gross, tax, net: r2(gross - tax), super: sup, shifts: list };
}
const paidRec = (staffId, wk) => D().wagePaid.find(p => p.staffId === staffId && p.week === wk);
/* Every worker-week that has shifts: what's owed and whether it's paid. */
function payLines() {
  const keys = new Map();
  D().shifts.forEach(x => { const w = staffOf(x.staffId); if (!w || (S.data.activeBiz !== "all" && w.bizId !== S.data.activeBiz)) return; keys.set(x.staffId + "|" + mondayOf(x.date), 1); });
  return [...keys.keys()].map(k => { const [staffId, week] = k.split("|"); const wp = weekPay(staffId, week), pr = paidRec(staffId, week); return { staffId, week, ...wp, paid: pr || null, diff: pr ? r2(wp.gross - pr.gross) : 0 }; }).sort((a, b) => b.week.localeCompare(a.week) || (staffOf(a.staffId).name || "").localeCompare(staffOf(b.staffId).name || ""));
}
function staffFill(tpl, w, wk, wp) {
  const b = bizById(w.bizId);
  return String(tpl || "").replace(/\{name\}/g, firstName(w.name)).replace(/\{business\}/g, b.name || "").replace(/\{week\}/g, niceDate(wk))
    .replace(/\{shifts\}/g, wp.shifts.map(x => dayLabel(x.date) + " " + niceTime(x.start) + "–" + niceTime(x.end) + (x.note ? " (" + x.note + ")" : "")).join("\n"))
    .replace(/\{hours\}/g, String(wp.hours)).replace(/\{gross\}/g, money(wp.gross)).replace(/\{net\}/g, money(wp.net)).trim();
}

function viewStaff() {
  if (!S.week) S.week = mondayOf(todayStr());
  const T = [["roster", "Roster"], ["workers", "Workers"], ["pay", "Wages"]];
  let h = '<div class="seg" role="group" aria-label="Staff">' + T.map(([k, l]) => '<button type="button" data-stafftab="' + k + '" aria-pressed="' + (S.staffTab === k) + '">' + l + "</button>").join("") + "</div>";
  if (S.staffTab === "workers") return h + viewWorkers() + exportBtn("staff");
  if (S.staffTab === "pay") return h + viewPay() + exportBtn("staff");
  return h + viewRoster() + calendarCard() + exportBtn("staff");
}
function viewWorkers() {
  const ws = staffInView();
  const fromCt = canSec("staff", true) && !memberNow() ? '<button class="btn" type="button" data-act="ctWorkers" style="width:100%;margin-bottom:10px">📇 Add workers from your contacts</button>' : "";
  if (!ws.length) return fromCt + '<div class="empty"><h3>No workers yet</h3>Tap the <b>＋</b> button to add your staff with their pay rate, mobile and email, or pick them from your contacts.</div>';
  return fromCt + '<div class="list">' + ws.map(w => { const wp = weekPay(w.id, mondayOf(todayStr())); return '<button class="row" type="button" data-open-worker="' + esc(w.id) + '"><span class="dot2" style="background:' + esc(w.color || WCOL[0]) + '"></span><div class="main"><div class="t">' + esc(w.name) + (w.active === false ? ' <span class="pill p-draft">Not working</span>' : "") + '</div><div class="sub">' + esc([money(w.rate) + "/hr", w.type === "contractor" ? "Contractor" : "Employee", w.phone, multiBiz() ? bizById(w.bizId).name : ""].filter(Boolean).join(" · ")) + '</div></div><div class="amt"><b class="num">' + wp.hours + ' h</b><span class="hint">this week</span></div></button>'; }).join("") + "</div>";
}
function viewRoster() {
  const wk = S.week, ws = staffInView(), ids = new Set(ws.map(w => w.id));
  let h = '<div class="week"><button class="btn sm" type="button" data-weekmove="-7" aria-label="Previous week">‹</button><b>' + esc(niceDate(wk).replace(/ \d{4}$/, "")) + " – " + esc(niceDate(addDays(wk, 6))) + '</b><button class="btn sm" type="button" data-weekmove="7" aria-label="Next week">›</button></div>';
  if (wk !== mondayOf(todayStr())) h += '<button class="btn sm" type="button" data-weekmove="0" style="width:100%;margin-bottom:8px">Back to this week</button>';
  if (!ws.length) return h + '<div class="empty"><h3>Add your workers first</h3>Go to <b>Workers</b> and add who works for you, then set their shifts here.</div>';
  const all = weekShifts(wk).filter(x => ids.has(x.staffId));
  for (let i = 0; i < 7; i++) {
    const ds = addDays(wk, i), day = all.filter(x => x.date === ds);
    h += '<div class="day"><div class="dh"><span>' + esc(dayLabel(ds)) + (ds === todayStr() ? ' <span class="pill p-due">Today</span>' : "") + '</span><button class="btn sm" type="button" data-addshift="' + ds + '">＋ Shift</button></div>' +
      (day.length ? '<div class="list">' + day.map(x => { const w = staffOf(x.staffId); return '<button class="row" type="button" data-open-shift="' + esc(x.id) + '"><span class="dot2" style="background:' + esc(w.color) + '"></span><div class="main"><div class="t">' + esc(w.name) + '</div><div class="sub">' + esc(niceTime(x.start) + " – " + niceTime(x.end) + (Number(x.breakMin) ? " · " + x.breakMin + " min break" : "") + (x.ph ? " · public holiday" : "") + (x.note ? " · " + x.note : "")) + '</div></div><div class="amt"><b class="num">' + shiftHours(x) + ' h</b><span class="hint num">' + money(shiftPay(x)) + "</span></div></button>"; }).join("") + "</div>" : '<p class="hint" style="margin:0 2px">No shifts</p>') + "</div>";
  }
  const per = ws.map(w => ({ w, ...weekPay(w.id, wk) })).filter(x => x.hours);
  const th = r2(per.reduce((n, x) => n + x.hours, 0)), tg = r2(per.reduce((n, x) => n + x.gross, 0)), ts = r2(per.reduce((n, x) => n + x.super, 0));
  h += '<div class="sec"><h2>Week total</h2><small>' + th + " hours</small></div>";
  h += '<div class="card">' + (per.length ? per.map(x => '<div class="kv"><span><span class="dot2" style="background:' + esc(x.w.color) + '"></span>' + esc(x.w.name) + " · " + x.hours + ' h</span><b class="num">' + money(x.gross) + "</b></div>").join("") + '<div class="kv"><span>Super on top</span><span class="num">' + money(ts) + '</span></div><div class="kv"><span><b>Wages this week</b></span><b class="num">' + money(tg) + "</b></div>" : '<p class="hint">No shifts this week.</p>') + "</div>";
  h += '<div class="grid2" style="margin-top:10px"><button class="btn" type="button" data-act="copyWeek">Copy last week</button><button class="btn pri" type="button" data-act="sendRoster"' + (per.length ? "" : " disabled") + ">Send roster</button></div>";
  return h;
}
function viewPay() {
  const lines = payLines(), unpaid = lines.filter(l => !l.paid && l.week <= mondayOf(todayStr()) && l.gross), changed = lines.filter(l => l.paid && Math.abs(l.diff) >= 0.01);
  const owe = r2(unpaid.reduce((n, l) => n + l.net, 0)), pr = settings().payroll;
  let h = '<section class="summary" style="grid-template-columns:1fr 1fr">' + stat("Wages owing", money(owe), unpaid.length + " unpaid", owe ? "bad" : "") + stat("Paid · 4 weeks", money(lines.filter(l => l.paid && l.week >= addDays(mondayOf(todayStr()), -28)).reduce((n, l) => n + l.paid.net, 0)), "net to workers") + "</section>";
  h += '<div class="card stack"><h3>Pay schedule</h3><div class="grid2"><div class="field"><label for="pd_day">Pay day</label><select id="pd_day" data-pay="payDay">' + DAYN.map((d, i) => '<option value="' + i + '"' + (Number(pr.payDay) === i ? " selected" : "") + ">Every " + ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][i] + "</option>").join("") + '</select></div><div class="field"><label for="pd_time">Remind me at</label><input id="pd_time" type="time" data-pay="time" value="' + esc(pr.time) + '"></div></div><label class="toggle"><input type="checkbox" data-pay="remind"' + (pr.remind ? " checked" : "") + '> Remind me on pay day with what\'s owing</label><p class="hint">Pays the week before (Monday to Sunday).</p></div>';
  if (changed.length) h += '<div class="banner"><span><b>' + changed.length + "</b> paid week" + (changed.length > 1 ? "s were" : " was") + " changed after paying. Open to see the difference.</span></div>";
  if (!lines.length) return h + '<div class="empty"><h3>No wages yet</h3>Wages appear here from the shifts on the roster.</div>';
  const weeks = [...new Set(lines.map(l => l.week))];
  weeks.forEach(wk => {
    const L = lines.filter(l => l.week === wk), un = L.filter(l => !l.paid);
    h += '<div class="sec"><h2>Week of ' + esc(niceDate(wk).replace(/ \d{4}$/, "")) + "</h2><small>" + (un.length ? money(un.reduce((n, l) => n + l.net, 0)) + " to pay" : "All paid") + '</small></div><div class="list">' +
      L.map(l => { const w = staffOf(l.staffId); return '<button class="row" type="button" data-open-pay="' + esc(l.staffId + "|" + l.week) + '"><span class="dot2" style="background:' + esc(w.color) + '"></span><div class="main"><div class="t">' + esc(w.name) + '</div><div class="sub">' + l.hours + " h · gross " + money(l.gross) + (l.tax ? " · tax " + money(l.tax) : "") + '</div></div><div class="amt"><b class="num">' + money(l.net) + "</b>" + (l.paid ? (Math.abs(l.diff) >= 0.01 ? '<span class="pill p-over">Changed</span>' : '<span class="pill p-paid">Paid</span>') : wk > mondayOf(todayStr()) ? '<span class="pill p-draft">Upcoming</span>' : '<span class="pill p-due">Unpaid</span>') + "</div></button>"; }).join("") + "</div>";
    if (un.length && wk <= mondayOf(todayStr())) h += '<div class="grid2" style="margin-top:8px"><button class="btn sm" type="button" data-abaweek="' + wk + '">Bank payment file (ABA)</button><button class="btn sm" type="button" data-payall="' + wk + '">Mark all paid</button></div>';
  });
  return h;
}
function openWorker(w) {
  const d = w ? clone(w) : { id: null, bizId: curBiz().id, name: "", phone: "", email: "", role: "", type: "employee", rate: "", satRate: "", sunRate: "", phRate: "", superPct: 12, taxPct: "", bsb: "", acc: "", accName: "", active: true, color: WCOL[D().staff.length % WCOL.length] };
  S.wd = d;
  const f = (k, l, t, ph, im) => '<div class="field"><label for="w_' + k + '">' + l + '</label><input id="w_' + k + '" data-w="' + k + '" type="' + (t || "text") + '"' + (im ? ' inputmode="' + im + '"' : "") + ' value="' + esc(d[k]) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : "") + "></div>";
  const body = '<div class="card stack">' + f("name", "Name", "text", "Full name") + '<div class="grid2">' + f("phone", "Mobile", "tel", "04xx xxx xxx") + f("email", "Email", "email") + "</div>" + f("role", "Role (optional)", "text", "e.g. Shop, Production, Delivery") +
    (multiBiz() ? '<div class="field"><label for="w_biz">Works for</label><select id="w_biz" data-w="bizId">' + bizList().map(b => '<option value="' + esc(b.id) + '"' + (b.id === d.bizId ? " selected" : "") + ">" + esc(b.name) + "</option>").join("") + "</select></div>" : "") +
    '<div class="field"><label for="w_type">Type</label><select id="w_type" data-w="type"><option value="employee"' + (d.type !== "contractor" ? " selected" : "") + '>Employee (super applies)</option><option value="contractor"' + (d.type === "contractor" ? " selected" : "") + ">Contractor (invoices me, no super)</option></select></div>" +
    '<label class="toggle"><input type="checkbox" data-w="active"' + (d.active !== false ? " checked" : "") + "> Currently working</label></div>" +
    '<div class="card stack"><h3>Pay rate</h3><div class="grid2">' + f("rate", "Per hour", "number", "$", "decimal") + f("phRate", "Public holiday /hr", "number", "same", "decimal") + f("satRate", "Saturday /hr", "number", "same", "decimal") + f("sunRate", "Sunday /hr", "number", "same", "decimal") + "</div>" +
    '<div class="grid2">' + f("superPct", "Super %", "number", "12", "decimal") + f("taxPct", "Tax withheld %", "number", "0", "decimal") + '</div><p class="hint">Check award rates on the Fair Work website, and the right tax to withhold with the ATO\'s tax withheld calculator. Leave weekend rates blank to use the normal rate.</p></div>' +
    '<div class="card stack"><h3>Bank account (for paying wages)</h3><div class="grid2">' + f("bsb", "BSB", "text", "000-000", "numeric") + f("acc", "Account number", "text", "", "numeric") + "</div>" + f("accName", "Account name", "text", "As on the bank account") + "</div>" +
    '<div class="card stack"><div class="lbl">Colour on the roster</div><div class="swatches">' + WCOL.map(c => '<button type="button" data-wcolor="' + c + '" style="background:' + c + '" aria-label="Colour" aria-pressed="' + (d.color === c) + '"></button>').join("") + "</div></div>";
  openSheet("worker", w ? w.name : "New worker", body, (w ? '<button class="btn danger" type="button" data-act="delWorker">Delete</button>' : '<button class="btn" type="button" data-act="close">Cancel</button>') + '<button class="btn pri" type="button" data-act="saveWorker">Save</button>');
}
function saveWorker() {
  const d = clone(S.wd); if (!(d.name || "").trim()) return toast("Add the worker's name.", true);
  if (!(Number(d.rate) > 0)) return toast("Add their pay per hour.", true);
  ["rate", "satRate", "sunRate", "phRate", "taxPct"].forEach(k => d[k] = d[k] === "" ? "" : r2(d[k]));
  d.superPct = d.superPct === "" ? 12 : Number(d.superPct);
  d.name = d.name.trim(); d.active = d.active !== false;
  if (d.bsb && String(d.bsb).replace(/\D/g, "").length !== 6) return toast("BSB should be 6 digits.", true);
  if (d.acc && !/^\d{4,9}$/.test(String(d.acc).replace(/[\s-]/g, ""))) return toast("Account number should be 4 to 9 digits.", true);
  if (!d.id) { d.id = "w" + uid(); D().staff.push(d); } else { const i = D().staff.findIndex(x => x.id === d.id); D().staff[i] = d; }
  D().staff.sort((a, b) => a.name.localeCompare(b.name));
  persist(); closeSheet(); renderMain(); toast("Saved");
}
function openShift(sh, ds) {
  const ws = staffInView().filter(w => w.active !== false || (sh && w.id === sh.staffId));
  if (!ws.length) { toast("Add a worker first.", true); return; }
  const last = sh ? null : D().shifts[D().shifts.length - 1];
  const d = sh ? clone(sh) : { id: null, staffId: (last && ws.some(w => w.id === last.staffId) ? last.staffId : ws[0].id), date: ds || todayStr(), start: last ? last.start : "08:00", end: last ? last.end : "16:00", breakMin: last ? last.breakMin : 30, ph: false, note: "" };
  S.shd = d;
  const body = '<div class="card stack"><div class="field"><label for="sh_w">Worker</label><select id="sh_w" data-sh="staffId">' + ws.map(w => '<option value="' + esc(w.id) + '"' + (w.id === d.staffId ? " selected" : "") + ">" + esc(w.name) + "</option>").join("") + '</select></div><div class="field"><label for="sh_d">Date</label><input id="sh_d" type="date" data-sh="date" value="' + esc(d.date) + '"></div>' +
    '<div class="grid2"><div class="field"><label for="sh_s">Start</label><input id="sh_s" type="time" data-sh="start" value="' + esc(d.start) + '"></div><div class="field"><label for="sh_e">Finish</label><input id="sh_e" type="time" data-sh="end" value="' + esc(d.end) + '"></div></div>' +
    '<div class="field"><label for="sh_b">Unpaid break (minutes)</label><input id="sh_b" type="number" inputmode="numeric" data-sh="breakMin" value="' + esc(d.breakMin) + '"></div>' +
    '<label class="toggle"><input type="checkbox" data-sh="ph"' + (d.ph ? " checked" : "") + '> Public holiday</label><div class="field"><label for="sh_n">Note (optional)</label><input id="sh_n" data-sh="note" value="' + esc(d.note) + '" placeholder="e.g. Delivery run, Production"></div>' +
    '<div id="shTot" class="totals"></div></div>' + (sh ? "" : '<label class="toggle"><input type="checkbox" id="sh_rep"> Same shift every day until Friday</label>');
  openSheet("shift", sh ? "Edit shift" : "New shift", body, (sh ? '<button class="btn danger" type="button" data-act="delShift">Delete</button>' : '<button class="btn" type="button" data-act="close">Cancel</button>') + '<button class="btn pri" type="button" data-act="saveShift">Save</button>');
  shiftTotals();
}
function shiftTotals() { const el = $("#shTot"); if (!el || !S.shd) return; const w = staffOf(S.shd.staffId) || {}; const hrs = shiftHours(S.shd), rate = shiftRate(S.shd, w); el.innerHTML = '<div><span>Hours</span><span class="num">' + hrs + '</span></div><div><span>Rate</span><span class="num">' + money(rate) + '/hr</span></div><div class="big"><span>Pay</span><span class="num">' + money(hrs * rate) + "</span></div>"; }
function saveShift() {
  const d = clone(S.shd);
  if (!d.date || toMin(d.start) == null || toMin(d.end) == null) return toast("Set the date, start and finish.", true);
  if (!shiftHours(d)) return toast("The shift has no paid hours.", true);
  d.breakMin = Math.max(0, parseInt(d.breakMin) || 0);
  const pr = paidRec(d.staffId, mondayOf(d.date));
  const rep = !d.id && $("#sh_rep") && $("#sh_rep").checked;
  if (!d.id) { d.id = "s" + uid(); D().shifts.push(d); if (rep) { let ds = addDays(d.date, 1); while (new Date(ds + "T00:00:00").getDay() !== 6 && new Date(ds + "T00:00:00").getDay() !== 0 && mondayOf(ds) === mondayOf(d.date)) { D().shifts.push({ ...d, id: "s" + uid(), date: ds }); ds = addDays(ds, 1); } } }
  else { const i = D().shifts.findIndex(x => x.id === d.id); D().shifts[i] = d; }
  persist(); closeSheet(); S.week = mondayOf(d.date); renderMain(); toast(pr ? "Saved · that week was already paid, check Wages" : "Shift saved", !!pr);
}
function copyLastWeek() {
  const wk = S.week, prev = addDays(wk, -7), ids = new Set(staffInView().map(w => w.id));
  const src = weekShifts(prev).filter(x => ids.has(x.staffId)), have = weekShifts(wk).filter(x => ids.has(x.staffId));
  if (!src.length) return toast("Last week has no shifts to copy.", true);
  let n = 0;
  src.forEach(x => { const ds = addDays(x.date, 7); if (have.some(h => h.staffId === x.staffId && h.date === ds && h.start === x.start)) return; const w = staffOf(x.staffId); if (w && w.active === false) return; D().shifts.push({ ...clone(x), id: "s" + uid(), date: ds, ph: false, remId: null }); n++; });
  persist(); renderMain(); toast(n ? n + " shift" + (n === 1 ? "" : "s") + " copied" : "Those shifts are already here");
}
function openSendRoster() {
  const wk = S.week, ids = new Set(staffInView().map(w => w.id));
  const people = staffInView().map(w => ({ w, wp: weekPay(w.id, wk) })).filter(x => x.wp.shifts.length);
  const body = '<div class="card stack"><div class="lbl">Week of ' + esc(niceDate(wk)) + '</div>' + people.map(x => '<label class="toggle"><input type="checkbox" data-rosterpick="' + esc(x.w.id) + '" checked> ' + esc(x.w.name) + ' <span class="hint">' + x.wp.shifts.length + " shift" + (x.wp.shifts.length > 1 ? "s" : "") + " · " + esc([x.w.phone ? "text" : "", x.w.email && hasLink() ? "email" : ""].filter(Boolean).join(" + ") || "no mobile or email") + "</span></label>").join("") + "</div>" +
    '<div class="card stack"><div class="field"><label for="ro_text">Text</label><textarea id="ro_text" style="min-height:120px">' + esc(settings().rosterText) + '</textarea></div><p class="tokens"><code>{name}</code> <code>{shifts}</code> <code>{hours}</code> <code>{week}</code> <code>{business}</code></p>' +
    '<label class="toggle"><input type="checkbox" id="ro_rem" checked> Also text each worker a reminder at 6pm the day before each shift</label><p class="hint">Emails include the roster as a PDF (needs the Google link).</p></div><div id="roRes"></div>';
  openSheet("roster", "Send roster", body, '<button class="btn" type="button" data-act="close">Cancel</button><button class="btn pri" type="button" data-act="doSendRoster">Send</button>');
}
function rosterPdf(w, wk, wp) {
  const b = bizById(w.bizId);
  return { title: "ROSTER", number: "Week of " + niceDate(wk), accent: b.color || "", logo: b.logo || "", toLabel: "WORKER", dateLabel: "Week", dateText: niceDate(wk) + " – " + niceDate(addDays(wk, 6)), dueText: "",
    business: { name: b.name, tagline: b.tagline, abn: "", phone: b.phone, email: b.email, address: b.address }, customer: { name: w.name, phone: w.phone || "", email: w.email || "", address: "" },
    cols: ["SHIFT", "HOURS", "RATE", "PAY"], lines: wp.shifts.map(x => ({ name: dayLabel(x.date) + "  " + niceTime(x.start) + " – " + niceTime(x.end) + (Number(x.breakMin) ? "  (" + x.breakMin + " min break)" : "") + (x.note ? "  " + x.note : ""), qty: String(shiftHours(x)), price: money(shiftRate(x, w)), amount: money(shiftPay(x)) })),
    totals: [["Total hours", String(wp.hours), false], ["Estimated pay (before tax)", money(wp.gross), true]], gstText: "", bank: [], specials: [], note: "", footer: [b.name, b.phone].filter(Boolean).join("   |   ") };
}
function payslipPdf(w, wk, wp) {
  const b = bizById(w.bizId), pr = paidRec(w.id, wk), acc = String(w.acc || "").replace(/\D/g, "");
  return { title: "PAYSLIP", number: "Week of " + niceDate(wk), accent: b.color || "", logo: b.logo || "", toLabel: "EMPLOYEE", dateLabel: "Pay period", dateText: niceDate(wk) + " – " + niceDate(addDays(wk, 6)), dueLabel: pr ? "Paid" : "Pay date", dueText: pr ? niceDate(pr.paidAt.slice(0, 10)) : niceDate(nextPayDate(wk)),
    business: { name: b.name, tagline: "", abn: b.abn, phone: b.phone, email: b.email, address: b.address }, customer: { name: w.name, phone: w.phone || "", email: w.email || "", address: w.role || "" },
    cols: ["SHIFT", "HOURS", "RATE", "PAY"], lines: wp.shifts.map(x => ({ name: dayLabel(x.date) + "  " + niceTime(x.start) + " – " + niceTime(x.end) + (x.ph ? "  public holiday" : ""), qty: String(shiftHours(x)), price: money(shiftRate(x, w)), amount: money(shiftPay(x)) })),
    totals: [["Hours", String(wp.hours), false], ["Gross pay", money(wp.gross), false], ["Tax withheld", "−" + money(wp.tax), false], ["Net pay", money(wp.net), true]],
    gstText: w.type === "contractor" ? "" : "Super " + (w.superPct === "" || w.superPct == null ? 12 : w.superPct) + "%: " + money(wp.super) + " paid to your super fund",
    bankTitle: "Paid to", bank: acc ? [(w.accName || w.name), "BSB " + (w.bsb || "") + "   Account ending " + acc.slice(-3)] : [], specials: [], note: "", footer: [b.name, b.abn ? "ABN " + b.abn : "", b.phone].filter(Boolean).join("   |   ") };
}
function nextPayDate(wk) { let d = addDays(wk, 7); const pd = Number(settings().payroll.payDay); while (new Date(d + "T00:00:00").getDay() !== pd) d = addDays(d, 1); return d; }
async function sendToWorker(w, pdf, filename, text, subject, body) {
  const linkOk = hasLink();
  const email = w.email && linkOk ? { to: w.email, subject, body } : null, sms = w.phone ? { phone: w.phone, text } : null;
  if (!email && !sms) return { ok: false, error: "No mobile or email" };
  const res = await nat("send", { link: link(), pdf, filename, fromName: bizById(w.bizId).name, replyTo: bizById(w.bizId).email, folder: (bizById(w.bizId).name || "Business") + " staff", smsLink: false, email, sms });
  const ok = (email && res.email && res.email.ok) || (sms && res.sms && res.sms.ok);
  return { ok: !!ok, error: ok ? "" : ((res.sms && res.sms.error) || (res.email && res.email.error) || res.error || "Not sent"), how: [sms && res.sms && res.sms.ok ? "text" : "", email && res.email && res.email.ok ? "email" : ""].filter(Boolean).join(" + ") };
}
async function doSendRoster() {
  const wk = S.week, tpl = $("#ro_text").value, rem = $("#ro_rem").checked;
  const picked = [...document.querySelectorAll("[data-rosterpick]")].filter(x => x.checked).map(x => x.dataset.rosterpick);
  if (!picked.length) return toast("Tick at least one worker.", true);
  const btn = $('[data-act="doSendRoster"]'); btn.disabled = true; btn.textContent = "Sending…";
  settings().rosterText = tpl; persist();
  const out = [];
  for (const id of picked) {
    const w = staffOf(id), wp = weekPay(id, wk);
    const text = staffFill(tpl, w, wk, wp);
    const r = await sendToWorker(w, rosterPdf(w, wk, wp), (w.name + " roster " + wk).replace(/[^\w\- ]+/g, "") + ".pdf", text, "Your shifts for the week of " + niceDate(wk), text + "\n\nYour roster is attached.\n\n" + bizById(w.bizId).name);
    out.push('<div><span class="' + (r.ok ? "ok" : "no") + '">' + (r.ok ? "✓" : "✕") + "</span><span>" + esc(w.name) + ": " + esc(r.ok ? "sent by " + r.how : r.error) + "</span></div>");
    if (rem && w.phone) {
      const items = wp.shifts.map(x => ({ x, when: new Date(addDays(x.date, -1) + "T18:00:00").getTime() })).filter(o => o.when > Date.now() + 60000);
      if (items.length) {
        const res = await nat("scheduleMany", { items: items.map(o => ({ id: "sr_" + o.x.id, when: o.when, phone: w.phone, text: "Hi " + firstName(w.name) + ", reminder: you're working tomorrow " + dayLabel(o.x.date) + " " + niceTime(o.x.start) + "–" + niceTime(o.x.end) + ". " + bizById(w.bizId).name, label: "Shift reminder · " + w.name })) });
        if (res.ok) items.forEach(o => { o.x.remId = "sr_" + o.x.id; });
      }
    }
  }
  persist();
  const el = $("#roRes"); if (el) el.innerHTML = '<div class="card res">' + out.join("") + "</div>";
  btn.disabled = false; btn.textContent = "Send again";
}
function openPay(staffId, wk) {
  const w = staffOf(staffId), wp = weekPay(staffId, wk), pr = paidRec(staffId, wk);
  const body = '<div style="display:flex;justify-content:space-between;align-items:center"><div><div class="lbl">' + esc(w.name) + " · week of " + esc(niceDate(wk)) + '</div><div style="font-family:var(--f-display);font-size:28px;font-weight:800" class="num">' + money(wp.net) + '</div><div class="hint">net pay</div></div>' + (pr ? '<span class="pill p-paid">Paid ' + esc(niceDate(pr.paidAt.slice(0, 10))) + "</span>" : '<span class="pill p-due">Unpaid</span>') + "</div>" +
    (pr && Math.abs(wp.gross - pr.gross) >= 0.01 ? '<div class="banner bad"><span>Shifts changed after paying. Paid ' + money(pr.net) + " net, now works out to " + money(wp.net) + ": <b>" + money(r2(wp.net - pr.net)) + "</b> difference.</span></div>" : "") +
    '<div class="card">' + wp.shifts.map(x => '<div class="kv"><span>' + esc(dayLabel(x.date) + " " + niceTime(x.start) + "–" + niceTime(x.end)) + "<br><span class=\"hint\">" + shiftHours(x) + " h × " + money(shiftRate(x, w)) + '</span></span><span class="num">' + money(shiftPay(x)) + "</span></div>").join("") + "</div>" +
    '<div class="card"><div class="kv"><span>Hours</span><span>' + wp.hours + '</span></div><div class="kv"><span>Gross pay</span><span class="num">' + money(wp.gross) + '</span></div><div class="kv"><span>Tax withheld</span><span class="num">' + money(wp.tax) + '</span></div><div class="kv"><span><b>Net pay</b></span><b class="num">' + money(wp.net) + "</b></div>" + (w.type === "contractor" ? "" : '<div class="kv"><span>Super (paid to their fund)</span><span class="num">' + money(wp.super) + "</span></div>") + "</div>" +
    (pr ? "" : '<div class="card stack"><div class="grid2"><div class="field"><label for="py_date">Paid on</label><input id="py_date" type="date" value="' + todayStr() + '"></div><div class="field"><label for="py_how">How</label><select id="py_how"><option>Bank transfer</option><option>Cash</option><option>Bank file (ABA)</option></select></div></div></div>') +
    '<div class="actions">' + '<button class="btn wide" type="button" data-act="sendPayslip">' + I.send + "Send payslip" + '<span class="sub2">' + esc([w.phone ? "Text " + w.phone : "", w.email ? "Email " + w.email : ""].filter(Boolean).join(" · ") || "Add their mobile or email") + "</span></button>" +
    (pr ? '<button class="btn wide danger" type="button" data-act="unpay">Mark as not paid</button>' : '<button class="btn pri wide" type="button" data-act="markPaid">' + I.ok + "Mark paid</button>") + "</div><div id=\"psRes\"></div>";
  openSheet("pay", "Wages", body);
  S.sheet.pay = { staffId, wk };
}
function markWagePaid(staffId, wk, date, how) {
  const wp = weekPay(staffId, wk);
  D().wagePaid = D().wagePaid.filter(p => !(p.staffId === staffId && p.week === wk));
  D().wagePaid.push({ id: "p" + uid(), staffId, week: wk, hours: wp.hours, gross: wp.gross, tax: wp.tax, net: wp.net, super: wp.super, paidAt: (date || todayStr()) + "T12:00:00", how: how || "" });
}
/* ABA (Cemtex) direct entry file: upload to CommBiz or other business banking to pay everyone at once. */
function abaFile(biz, items, ds) {
  const clean = s => String(s || "").toUpperCase().replace(/[^A-Z0-9 &.\-\/'+]/g, " ");
  const L = (s, n) => clean(s).slice(0, n).padEnd(n, " "), R = (s, n, c) => String(s).slice(-n).padStart(n, c || " ");
  const bsb = s => { const d = String(s || "").replace(/\D/g, ""); return d.slice(0, 3) + "-" + d.slice(3, 6); };
  const acc = s => R(String(s || "").replace(/\D/g, ""), 9);
  const [y, m, d] = ds.split("-"), date = d + m + y.slice(2);
  const user = biz.aba.user || biz.bank.accountName || biz.name;
  const lines = ["0" + " ".repeat(17) + "01" + L(biz.aba.abbr || "CBA", 3) + " ".repeat(7) + L(user, 26) + R(String(biz.aba.apca || "").replace(/\D/g, ""), 6, "0") + L("WAGES", 12) + date + " ".repeat(40)];
  let total = 0;
  items.forEach(it => { total += it.cents; lines.push("1" + bsb(it.bsb) + acc(it.acc) + " " + "53" + R(it.cents, 10, "0") + L(it.name, 32) + L(it.ref, 18) + bsb(biz.bank.bsb) + acc(biz.bank.accountNumber) + L(user, 16) + "00000000"); });
  lines.push("7" + "999-999" + " ".repeat(12) + R(total, 10, "0") + R(total, 10, "0") + R(0, 10, "0") + " ".repeat(24) + R(items.length, 6, "0") + " ".repeat(40));
  if (lines.some(l => l.length !== 120)) throw new Error("ABA line length");
  return lines.join("\r\n") + "\r\n";
}
async function abaForWeek(wk) {
  const lines = payLines().filter(l => l.week === wk && !l.paid && l.net > 0);
  const byBiz = {};
  const skipped = [];
  lines.forEach(l => { const w = staffOf(l.staffId); if (!/^\d{6}$/.test(String(w.bsb || "").replace(/\D/g, "")) || !/^\d{4,9}$/.test(String(w.acc || "").replace(/\D/g, ""))) { skipped.push(w.name); return; } (byBiz[w.bizId] = byBiz[w.bizId] || []).push({ l, w }); });
  const bizIds = Object.keys(byBiz);
  if (!bizIds.length) return toast("Add bank details (BSB and account) to your workers first." + (skipped.length ? " Missing: " + skipped.join(", ") : ""), true);
  for (const id of bizIds) {
    const b = bizById(id);
    if (!/^\d{6}$/.test(String(b.bank.bsb || "").replace(/\D/g, "")) || !String(b.bank.accountNumber || "").replace(/\D/g, "")) { toast(b.name + ": add your BSB and account number in My shop → " + b.name + ".", true); continue; }
    if (!/^\d{1,6}$/.test(String(b.aba.apca || "").replace(/\D/g, ""))) { toast(b.name + ": add your bank's Direct Entry User ID in My shop → " + b.name + " → Bank details. CommBank gives this when you set up bulk payments in CommBiz.", true); continue; }
    const ref = (b.prefix || "").replace(/[^A-Z0-9]/gi, "").slice(0, 4) + " WAGES " + wk.slice(8, 10) + wk.slice(5, 7);
    const content = abaFile(b, byBiz[id].map(({ l, w }) => ({ bsb: w.bsb, acc: w.acc, name: w.accName || w.name, cents: Math.round(l.net * 100), ref })), todayStr());
    const name = (b.name + " wages " + wk).replace(/[^\w\- ]+/g, "") + ".aba";
    if (NATIVE) { const r = await nat("shareFile", { filename: name, content, mime: "text/plain", subject: name }); if (!r.ok) toast(r.error || "Couldn't share", true); }
    else { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([content], { type: "text/plain" })); a.download = name; a.click(); }
    S.lastAba = { wk, staff: byBiz[id].map(x => x.l.staffId) };
  }
  if (skipped.length) toast("Not in the file (no bank details): " + skipped.join(", "), true);
  else toast("Upload the file in CommBiz → Payments → Import file, check it and approve. Then tap Mark all paid.");
}

/* ---- pay day reminders (on this phone) ---- */
async function schedulePaydays(force) {
  const pr = settings().payroll; if (!NATIVE) return;
  const old = D().paydayIds || [];
  if (!pr.remind || !D().staff.length) { if (old.length) { await nat("cancel", { ids: old }); D().paydayIds = []; persist(); } return; }
  if (!force && pr.until && pr.until >= addDays(todayStr(), 14)) return;
  if (old.length) await nat("cancel", { ids: old });
  const items = [];
  let d = todayStr();
  for (let i = 0; i < 42 && items.length < 5; i++, d = addDays(d, 1)) {
    if (new Date(d + "T00:00:00").getDay() !== Number(pr.payDay)) continue;
    const when = new Date(d + "T" + (pr.time || "09:00") + ":00").getTime(); if (when < Date.now() + 60000) continue;
    items.push({ id: "payday-" + d, when, title: "Pay day", text: "Wages for the week of " + niceDate(addDays(mondayOf(d), -7)) + " are due today. Open ShopMate AI → Staff → Wages." });
  }
  const r = await nat("notifyAt", { items });
  if (r.ok) { D().paydayIds = items.map(x => x.id); pr.until = items.length ? items[items.length - 1].id.slice(7) : ""; persist(); }
}

/* ================= expenses ================= */
const EXCATS = [["ingredients", "Ingredients & raw materials", "cogs"], ["packaging", "Packaging", "cogs"], ["rent", "Rent", "ovh"], ["power", "Electricity & gas", "ovh"], ["water", "Water", "ovh"], ["insurance", "Insurance", "ovh"], ["repairs", "Repairs & maintenance", "ovh"], ["pest", "Pest control", "ovh"], ["cleaning", "Cleaning", "ovh"], ["equipment", "Equipment", "ovh"], ["fuel", "Fuel & delivery", "ovh"], ["marketing", "Marketing", "ovh"], ["phone", "Phone & internet", "ovh"], ["fees", "Bank fees & subscriptions", "ovh"], ["accounting", "Accounting & legal", "ovh"], ["contract", "Contractors", "ovh"], ["other", "Other", "ovh"]];
const catName = k => (EXCATS.find(c => c[0] === k) || EXCATS[EXCATS.length - 1])[1];
const catKind = k => (EXCATS.find(c => c[0] === k) || EXCATS[EXCATS.length - 1])[2];
const REPEATS = [["", "Doesn't repeat"], ["week", "Every week"], ["fortnight", "Every fortnight"], ["month", "Every month"], ["quarter", "Every 3 months"], ["year", "Every year"]];
function addPeriod(ds, every, n) { n = n || 1; if (every === "week") return addDays(ds, 7 * n); if (every === "fortnight") return addDays(ds, 14 * n); if (every === "day") return addDays(ds, n); const d = new Date(ds + "T00:00:00"), day = d.getDate(); const months = every === "quarter" ? 3 * n : every === "year" ? 12 * n : n; const t = new Date(d.getFullYear(), d.getMonth() + months, 1); const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate(); t.setDate(Math.min(day, last)); return todayStr(t); }
const exEx = e => r2((Number(e.amount) || 0) - (Number(e.gst) || 0));
/* Repeating bills (rent, insurance...): add each one when its date comes. */
function runRepeats() {
  const t = todayStr(); let n = 0;
  D().expenses.filter(e => e.repeat && e.repeat.every && e.repeat.next).forEach(e => {
    let guard = 0;
    while (e.repeat.next <= t && guard++ < 60) { D().expenses.push({ ...clone(e), id: "e" + uid(), date: e.repeat.next, repeat: null, fromId: e.id, createdAt: new Date().toISOString() }); e.repeat.next = addPeriod(e.repeat.next, e.repeat.every); n++; }
  });
  if (n) persist();
  return n;
}
function expInView(from, to) { return D().expenses.filter(e => (S.data.activeBiz === "all" || e.bizId === S.data.activeBiz) && e.date >= from && e.date <= to); }
function periodDD() {
  const P = [["thisMonth", "This month"], ["lastMonth", "Last month"], ["thisQ", "This quarter"], ["lastQ", "Last quarter"], ["thisFY", "This financial year"], ["lastFY", "Last financial year"], ["all", "All time"], ["custom", "Pick dates…"]];
  return '<label class="dd"><span>Period</span><select data-repsel="period" aria-label="Period">' + P.map(([k, l]) => '<option value="' + k + '"' + (S.rep.period === k ? " selected" : "") + ">" + l + "</option>").join("") + "</select></label>";
}
function periodChips() {
  const [from, to] = periodRange(S.rep.period);
  return S.rep.period === "custom" ? '<div class="grid2" style="margin-bottom:10px"><div class="field"><label for="r_from">From</label><input id="r_from" type="date" data-rep="from" value="' + esc(from) + '"></div><div class="field"><label for="r_to">To</label><input id="r_to" type="date" data-rep="to" value="' + esc(to) + '"></div></div>' : "";
}
function periodChipsOld() {
  const P = [["thisMonth", "This month"], ["lastMonth", "Last month"], ["thisQ", "This quarter"], ["lastQ", "Last quarter"], ["thisFY", "This FY"], ["lastFY", "Last FY"], ["all", "All time"], ["custom", "Custom"]];
  const [from, to] = periodRange(S.rep.period);
  let h = '<div class="chips" role="group" aria-label="Period">' + P.map(([k, l]) => '<button class="chip" type="button" data-period="' + k + '" aria-pressed="' + (S.rep.period === k) + '">' + l + "</button>").join("") + "</div>";
  if (S.rep.period === "custom") h += '<div class="grid2" style="margin-bottom:10px"><div class="field"><label for="r_from">From</label><input id="r_from" type="date" data-rep="from" value="' + esc(from) + '"></div><div class="field"><label for="r_to">To</label><input id="r_to" type="date" data-rep="to" value="' + esc(to) + '"></div></div>';
  return h;
}
function viewExpenses() { return priceWatchHtml(S.data.activeBiz === "all" ? null : S.data.activeBiz) + viewExpensesBase(); }
function viewExpensesBase() {
  const [from, to, label] = periodRange(S.rep.period), list = expInView(from, to).sort((a, b) => b.date.localeCompare(a.date));
  let h = '<button class="btn pri" type="button" data-act="scanInv" style="width:100%;margin-bottom:10px">📷 Read a supplier invoice or receipt</button>' + periodChips();
  const tot = r2(list.reduce((n, e) => n + (Number(e.amount) || 0), 0)), gst = r2(list.reduce((n, e) => n + (Number(e.gst) || 0), 0));
  const reps = D().expenses.filter(e => e.repeat && e.repeat.every && (S.data.activeBiz === "all" || e.bizId === S.data.activeBiz));
  h += '<section class="summary" style="grid-template-columns:1fr 1fr">' + stat("Spent · " + label, money(tot), list.length + " expense" + (list.length === 1 ? "" : "s")) + stat("GST you can claim", money(gst), "on these purchases") + "</section>";
  if (reps.length) h += '<div class="card stack" style="margin-bottom:10px"><div class="lbl">Repeating</div>' + reps.map(e => '<button class="row" style="box-shadow:none;padding:6px 0" type="button" data-open-exp="' + esc(e.id) + '"><div class="main"><div class="t">' + esc(e.supplier || catName(e.cat)) + '</div><div class="sub">' + esc((REPEATS.find(r => r[0] === e.repeat.every) || ["", ""])[1] + " · next " + niceDate(e.repeat.next)) + '</div></div><div class="amt"><b class="num">' + money(e.amount) + "</b></div></button>").join("") + "</div>";
  if (!list.length) return h + '<div class="empty"><h3>No expenses ' + esc(label.toLowerCase()) + '</h3>Tap the <b>＋</b> button to add rent, ingredients, power bills, repairs and other costs. They\'re used for your profit and cost per product.</div>';
  const byCat = {}; list.forEach(e => byCat[e.cat] = (byCat[e.cat] || 0) + (Number(e.amount) || 0));
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]), mx = cats[0][1] || 1;
  h += '<div class="card stack"><h3>By category</h3><div class="rank">' + cats.map(([k, v]) => '<div class="r"><span>' + esc(catName(k)) + '</span><b class="num">' + money(v) + '</b><div class="meter"><i style="width:' + (v / mx * 100) + '%"></i></div></div>').join("") + "</div></div>";
  h += '<div class="sec"><h2>Expenses</h2><small>' + esc(niceDate(from === "0000-01-01" ? (list[list.length - 1] || {}).date : from)) + " – " + esc(niceDate(to > todayStr() ? todayStr() : to)) + '</small></div><div class="list">' + list.map(e => '<button class="row" type="button" data-open-exp="' + esc(e.id) + '"><div class="main"><div class="t">' + esc(e.supplier || catName(e.cat)) + (e.fromId ? " 🔁" : "") + '</div><div class="sub">' + esc([niceDate(e.date), catName(e.cat), e.desc, multiBiz() && S.data.activeBiz === "all" ? bizById(e.bizId).name : ""].filter(Boolean).join(" · ")) + '</div></div><div class="amt"><b class="num">' + money(e.amount) + "</b>" + (Number(e.gst) ? '<span class="hint">GST ' + money(e.gst) + "</span>" : "") + "</div></button>").join("") + "</div>";
  h += exportBtn("expenses");
  return h;
}
function openExpense(e, preset) {
  const d = e ? clone(e) : { id: null, bizId: curBiz().id, date: todayStr(), supplier: "", cat: "ingredients", desc: "", amount: "", hasGst: true, gst: "", method: "Card", repeat: null, ...(preset || {}) };
  if (d.hasGst == null) d.hasGst = Number(d.gst) > 0;
  d.every = d.repeat && d.repeat.every || "";
  S.ed = d;
  const body = '<div class="card stack"><div class="grid2"><div class="field"><label for="x_date">Date</label><input id="x_date" type="date" data-x="date" value="' + esc(d.date) + '"></div><div class="field"><label for="x_amt">Amount paid (incl. GST)</label><input id="x_amt" type="number" inputmode="decimal" step="0.01" data-x="amount" value="' + esc(d.amount) + '" placeholder="$"></div></div>' +
    '<div class="field"><label for="x_sup">Supplier / paid to</label><input id="x_sup" data-x="supplier" value="' + esc(d.supplier) + '" placeholder="e.g. Coles, AGL, landlord" list="supList"><datalist id="supList">' + [...new Set(D().expenses.map(x => x.supplier).filter(Boolean))].slice(0, 40).map(x => '<option value="' + esc(x) + '">').join("") + "</datalist></div>" +
    '<div class="field"><label for="x_cat">Category</label><select id="x_cat" data-x="cat">' + EXCATS.map(c => '<option value="' + c[0] + '"' + (c[0] === d.cat ? " selected" : "") + ">" + esc(c[1]) + "</option>").join("") + "</select></div>" +
    '<div class="field"><label for="x_desc">What was it? (items)</label><textarea id="x_desc" data-x="desc" style="min-height:70px" placeholder="e.g. 40 L milk, 5 kg sugar, saffron 10 g">' + esc(d.desc) + "</textarea></div>" +
    '<label class="toggle"><input type="checkbox" data-x="hasGst"' + (d.hasGst ? " checked" : "") + '> Includes GST (check the receipt)</label><div class="field" id="x_gstbox"' + (d.hasGst ? "" : " hidden") + '><label for="x_gst">GST amount</label><input id="x_gst" type="number" inputmode="decimal" step="0.01" data-x="gst" value="' + esc(d.gst) + '" placeholder="worked out as 1/11"></div>' +
    '<div class="grid2"><div class="field"><label for="x_m">Paid with</label><select id="x_m" data-x="method">' + ["Card", "Cash", "Bank transfer", "Direct debit"].map(m => "<option" + (m === d.method ? " selected" : "") + ">" + m + "</option>").join("") + '</select></div><div class="field"><label for="x_rep">Repeats</label><select id="x_rep" data-x="every"' + (d.fromId ? " disabled" : "") + ">" + REPEATS.map(r => '<option value="' + r[0] + '"' + (r[0] === d.every ? " selected" : "") + ">" + r[1] + "</option>").join("") + "</select></div></div>" +
    (multiBiz() ? '<div class="field"><label for="x_biz">Business</label><select id="x_biz" data-x="bizId">' + bizList().map(b => '<option value="' + esc(b.id) + '"' + (b.id === d.bizId ? " selected" : "") + ">" + esc(b.name) + "</option>").join("") + "</select></div>" : "") +
    '<p class="hint">' + (catKind(d.cat) === "cogs" ? "Ingredients and packaging count as cost of goods: they come straight off your sales for gross profit." : "This counts as an overhead: it's shared across your products in the cost per product.") + "</p></div>";
  openSheet("exp", e ? "Expense" : "New expense", (e || preset ? "" : '<button class="btn" type="button" data-act="scanInv">📷 Fill in from a photo or PDF of the invoice</button>') + body, (e ? '<button class="btn danger" type="button" data-act="delExp">Delete</button>' : '<button class="btn" type="button" data-act="close">Cancel</button>') + '<button class="btn pri" type="button" data-act="saveExp">Save</button>');
}
function saveExpense() {
  const d = clone(S.ed), amt = r2(d.amount);
  if (!(amt > 0)) return toast("Enter the amount.", true);
  d.amount = amt;
  d.gst = d.hasGst ? (d.gst === "" || d.gst == null ? r2(amt / 11) : r2(d.gst)) : 0;
  if (d.gst > amt / 10.5) return toast("GST looks too high for that amount.", true);
  if (d.every && !d.fromId) d.repeat = { every: d.every, next: (d.repeat && d.repeat.every === d.every && d.repeat.next) || addPeriod(d.date, d.every) }; else if (!d.fromId) d.repeat = null;
  delete d.every; delete d.hasGst;
  d.supplier = (d.supplier || "").trim();
  if (!d.id) { d.id = "e" + uid(); d.createdAt = new Date().toISOString(); D().expenses.push(d); } else { const i = D().expenses.findIndex(x => x.id === d.id); D().expenses[i] = d; }
  runRepeats(); persist(); closeSheet(); renderMain();
  const ch = priceChanges(d.bizId, 3650).filter(c => c.last.expId === d.id);
  toast(ch.length ? "Saved. " + ch[0].name + " " + (ch[0].pct > 0 ? "up " : "down ") + Math.abs(ch[0].pct) + "% since last time: see Expenses" : "Expense saved", ch.length && ch[0].pct > 0);
}
function expCsv() {
  const [from, to] = periodRange(S.rep.period), list = expInView(from, to).sort((a, b) => a.date.localeCompare(b.date));
  const rows = [["Date", "Business", "Supplier", "Category", "Items", "Paid with", "Amount excl. GST", "GST", "Total"]];
  list.forEach(e => rows.push([e.date, bizById(e.bizId).name, e.supplier, catName(e.cat), e.desc, e.method, exEx(e).toFixed(2), (Number(e.gst) || 0).toFixed(2), Number(e.amount).toFixed(2)]));
  return rows.map(r => r.map(csvCell).join(",")).join("\r\n");
}

/* ================= profit & cost per product ================= */
function wagesIn(from, to, bizId) {
  let gross = 0, sup = 0;
  D().shifts.forEach(x => { if (x.date < from || x.date > to) return; const w = staffOf(x.staffId); if (!w) return; if (bizId ? w.bizId !== bizId : (S.data.activeBiz !== "all" && w.bizId !== S.data.activeBiz)) return; const g = shiftPay(x); gross += g; if (w.type !== "contractor") sup += g * (w.superPct === "" || w.superPct == null ? 12 : Number(w.superPct)) / 100; });
  return { gross: r2(gross), super: r2(sup) };
}
function profitFor(from, to, bizId) {
  const inB = x => bizId ? x.bizId === bizId : (S.data.activeBiz === "all" || x.bizId === S.data.activeBiz);
  const inv = D().invoices.filter(i => !i.sample && i.status !== "draft" && inB(i) && i.date >= from && i.date <= to);
  const tk = takingsIn(from, to, bizId), sales = r2(inv.reduce((n, i) => n + invCalc(i).subtotal, 0) + tk.ex);
  const ex = D().expenses.filter(e => inB(e) && e.date >= from && e.date <= to);
  const cogs = r2(ex.filter(e => catKind(e.cat) === "cogs").reduce((n, e) => n + exEx(e), 0)), ovh = r2(ex.filter(e => catKind(e.cat) !== "cogs").reduce((n, e) => n + exEx(e), 0));
  const wg = wagesIn(from, to, bizId);
  const gross = r2(sales - cogs), net = r2(gross - ovh - wg.gross - wg.super);
  return { sales, cogs, gross, ovh, wages: wg.gross, super: wg.super, net, gstIn: r2(ex.reduce((n, e) => n + (Number(e.gst) || 0), 0)), n: inv.length };
}
/* Overhead rate = what it costs to run the business for every $1 of sales (last 3 months, or your own monthly figures). */
function overheadRate(b) {
  const c = b.cost || {};
  if (Number(c.ovh) > 0 && Number(c.sales) > 0) { const o = Number(c.ovh) + (Number(c.ownerWeekly) || 0) * 4.33; return { rate: o / Number(c.sales), ovhM: r2(o), salesM: Number(c.sales), manual: true }; }
  const to = todayStr(), from = addDays(to, -90), p = profitFor(from, to, b.id);
  const ovh = p.ovh + p.wages + p.super + (Number(c.ownerWeekly) || 0) * 13;
  if (!(p.sales > 0)) return { rate: null, ovhM: r2(ovh / 3), salesM: 0, manual: false };
  return { rate: ovh / p.sales, ovhM: r2(ovh / 3), salesM: r2(p.sales / 3), manual: false };
}
function priceEx(p, b) { const reg = b.gstRegistered && p.gst, rate = (Number(b.gstRate) || 10) / 100; return r2(b.gstMode === "ex" || !reg ? Number(p.price) || 0 : (Number(p.price) || 0) / (1 + rate)); }
function materialsPerUnit(p) { const tot = (p.recipe || []).reduce((n, l) => n + (Number(l.size) > 0 ? (Number(l.price) || 0) / Number(l.size) * (Number(l.use) || 0) : 0), 0); return r2(tot / (Number(p.batch) || 1)); }
function productCost(p, b, ov) {
  const px = priceEx(p, b), mat = materialsPerUnit(p), oh = ov.rate == null ? null : r2(px * ov.rate);
  const cost = oh == null ? null : r2(mat + oh), profit = cost == null ? null : r2(px - cost), margin = px && profit != null ? Math.round(profit / px * 1000) / 10 : null;
  const target = (Number((b.cost || {}).target) || 30) / 100, den = 1 - (ov.rate || 0) - target;
  const suggest = ov.rate != null && den > 0 && mat > 0 ? r2(mat / den) : null;
  return { px, mat, oh, cost, profit, margin, suggest };
}
function viewProfit() {
  const [from, to, label] = periodRange(S.rep.period);
  let h = periodChips();
  const p = profitFor(from, to);
  h += '<div class="card stack pl"><h3>Profit &amp; loss · ' + esc(label) + "</h3>" +
    '<div class="kv"><span>Sales (excl. GST)</span><b class="num">' + money(p.sales) + "</b></div>" +
    '<div class="kv"><span>− Ingredients &amp; packaging</span><span class="num">' + money(p.cogs) + "</span></div>" +
    '<div class="kv"><span><b>Gross profit</b></span><b class="num">' + money(p.gross) + "</b></div>" +
    '<div class="kv"><span>− Overheads (rent, power, repairs…)</span><span class="num">' + money(p.ovh) + "</span></div>" +
    '<div class="kv"><span>− Wages</span><span class="num">' + money(p.wages) + "</span></div>" +
    '<div class="kv"><span>− Super</span><span class="num">' + money(p.super) + "</span></div>" +
    '<div class="kv tot"><span><b>Net profit</b></span><b class="num" style="color:' + (p.net < 0 ? "var(--bad)" : "var(--ok)") + '">' + money(p.net) + "</b></div>" +
    (() => { const ow = bizList().filter(b => S.data.activeBiz === "all" || b.id === S.data.activeBiz).reduce((n, b) => n + (Number((b.cost || {}).ownerWeekly) || 0), 0); if (!ow) return ""; const days = Math.max(1, Math.round((new Date(to > todayStr() ? todayStr() : to) - new Date(from === "0000-01-01" ? addDays(todayStr(), -365) : from)) / 864e5) + 1), own = r2(ow * days / 7); return '<div class="kv"><span>− Your own pay (' + money(ow) + '/week)</span><span class="num">' + money(own) + '</span></div><div class="kv"><span><b>Profit after paying yourself</b></span><b class="num" style="color:' + (p.net - own < 0 ? "var(--bad)" : "var(--ok)") + '">' + money(r2(p.net - own)) + "</b></div>"; })() +
    (p.sales ? '<p class="hint">Net margin ' + Math.round(p.net / p.sales * 1000) / 10 + "% · every $100 of sales leaves you " + money(p.net / p.sales * 100) + ".</p>" : "") +
    '<p class="hint">From invoices sent, expenses entered and shifts on the roster. Before income tax. Shop sales over the counter are counted from Daily takings (Reports → Daily takings).</p></div>';
  const bs = bizList().filter(b => S.data.activeBiz === "all" || b.id === S.data.activeBiz);
  bs.forEach(b => {
    const ov = overheadRate(b);
    h += '<div class="card stack" style="margin-top:10px"><h3>Cost per product' + (bs.length > 1 ? " · " + esc(b.name) : "") + "</h3>" +
      '<div class="formula"><b>How it\'s worked out</b><br>Cost per unit = <b>ingredients &amp; packaging</b> per unit + <b>overhead share</b><br>Overhead share = price (excl. GST) × overhead rate<br>Overhead rate = monthly overheads ÷ monthly sales<br>' +
      (ov.rate != null ? "= " + money(ov.ovhM) + " ÷ " + money(ov.salesM) + " = <b>" + Math.round(ov.rate * 1000) / 10 + "%</b> of every sale goes on running costs" + (ov.manual ? " (your figures)" : " (last 3 months: overhead expenses + wages + super)") : '<span style="color:var(--bad)">Not enough data yet: needs sales and expenses from the last 3 months, or enter your own monthly figures below.</span>') + "</div>" +
      '<div class="grid2"><div class="field"><label for="co_o_' + b.id + '">Monthly overheads (optional)</label><input id="co_o_' + b.id + '" type="number" inputmode="decimal" data-cost="' + esc(b.id) + '" data-f="ovh" value="' + esc((b.cost || {}).ovh) + '" placeholder="' + esc(ov.ovhM ? Math.round(ov.ovhM) : "e.g. 6000") + '"></div><div class="field"><label for="co_s_' + b.id + '">Monthly sales (optional)</label><input id="co_s_' + b.id + '" type="number" inputmode="decimal" data-cost="' + esc(b.id) + '" data-f="sales" value="' + esc((b.cost || {}).sales) + '" placeholder="' + esc(ov.salesM ? Math.round(ov.salesM) : "e.g. 20000") + '"></div></div>' +
      '<div class="grid2"><div class="field"><label for="co_t_' + b.id + '">Profit I want per item %</label><input id="co_t_' + b.id + '" type="number" inputmode="decimal" data-cost="' + esc(b.id) + '" data-f="target" value="' + esc((b.cost || {}).target || 30) + '"></div><div class="field"><label for="co_w_' + b.id + '">Pay myself per week $</label><input id="co_w_' + b.id + '" type="number" inputmode="decimal" data-cost="' + esc(b.id) + '" data-f="ownerWeekly" value="' + esc((b.cost || {}).ownerWeekly || "") + '" placeholder="e.g. 1000"></div></div><p class="hint">Your own time is a real cost. Put what you\'d pay someone to do your job; it\'s added to overheads so prices cover it.</p>';
    if (!b.products.length) { h += '<p class="hint">Add products to ' + esc(b.name) + " in My shop first.</p></div>"; return; }
    const ideas = saleIdeas(b), chk = overheadChecklist(b), spw = specialWarnings(b.id);
    if (spw.length) h += spw.map(x => '<div class="banner bad"><span><b>' + esc(x.sp.title) + "</b>: " + esc(x.w.text) + '</span><button class="btn sm" type="button" data-edit-biz="' + esc(b.id) + '">Fix</button></div>').join("");
    h += '<table class="ctable"><thead><tr><th>Product</th><th>Sell</th><th>Cost</th><th>Profit</th></tr></thead><tbody>' + b.products.map((pr, i) => { const c = productCost(pr, b, ov); return '<tr data-recipe="' + esc(b.id) + '" data-pi="' + i + '"><td><b>' + esc(pr.name) + '</b><br><span class="hint">' + (c.mat ? "ingredients " + money(c.mat) + (c.oh != null ? " + overhead " + money(c.oh) : "") : '<span style="color:var(--gold-ink)">Tap to add recipe</span>') + (c.suggest ? "<br>for " + esc((b.cost || {}).target || 30) + "% profit sell at " + money(c.suggest) + (b.gstRegistered && pr.gst ? " + GST" : "") : "") + '</span></td><td class="num">' + money(c.px) + '</td><td class="num">' + (c.mat ? (c.cost != null ? money(c.cost) : money(c.mat) + "+") : "–") + '</td><td class="num">' + (c.mat && c.profit != null ? '<b style="color:' + (c.profit < 0 ? "var(--bad)" : "var(--ok)") + '">' + money(c.profit) + "</b><br>" + c.margin + "%" : "–") + "</td></tr>"; }).join("") + "</tbody></table><p class=\"hint\">Prices shown excl. GST. Tap a product to enter what goes into it.</p></div>";
    h += '<div class="card stack" style="margin-top:10px"><h3>What to put on sale' + (bs.length > 1 ? " · " + esc(b.name) : "") + "</h3>" + (ideas.length ? '<p class="hint">Products with too much stock or slow sales. Each price still covers all costs and keeps a profit.</p>' + ideas.map(x => '<div class="kv"><span><b>' + esc(x.p.name) + '</b><br><span class="hint">' + esc(x.why) + " · " + x.pct + "% off → " + money(x.price) + " · still " + money(x.profit) + " profit each" + '</span></span><button class="btn sm" type="button" data-sale="' + esc(b.id + "|" + b.products.indexOf(x.p)) + '">Make special</button></div>').join("") : '<p class="hint">Nothing needs a sale right now. Ideas show up when a product has too much stock or sells slowly, and once its recipe is entered.</p>') + "</div>";
    h += '<div class="card stack" style="margin-top:10px"><h3>Overhead check' + (bs.length > 1 ? " · " + esc(b.name) : "") + '</h3><p class="hint">Costs businesses like yours usually have. Anything not counted makes your products look more profitable than they are.</p>' + chk.map(x => '<div class="kv"><span>' + (x.have ? "✅ " : "⚠️ ") + esc(x.name) + "</span>" + (x.have ? '<span class="hint">counted</span>' : x.name.startsWith("Your own") ? '<span class="hint">set above</span>' : '<button class="btn sm" type="button" data-ovhadd="' + esc(x.name.replace(/ \(.*\)$/, "")) + '" data-ovhcat="' + esc(x.cat) + '">Add</button>') + "</div>").join("") + '<button class="btn sm" type="button" data-aiq-open="What costs am I missing in my overheads?" data-act="openAiQ">✨ Talk it through with the AI</button></div>';
  });
  return h;
}
function openRecipe(bizId, pi) {
  const b = bizById(bizId), p = b.products[pi];
  S.rd = { bizId, pi, batch: p.batch || 1, recipe: clone(p.recipe || []) };
  if (!S.rd.recipe.length) S.rd.recipe.push({ name: "", price: "", size: "", unit: "", use: "" });
  renderRecipe();
}
function renderRecipe() {
  const d = S.rd, b = bizById(d.bizId), p = b.products[d.pi], keep = $(".sheet-b") ? $(".sheet-b").scrollTop : 0;
  const body = '<div class="card stack"><p class="hint">List what goes into one batch: what you pay for each ingredient or packaging item, the size you buy it in, and how much the batch uses. Example: milk $3.10 for 2 L, batch uses 10 L.</p><div class="field" style="max-width:200px"><label for="rc_b">This batch makes (units)</label><input id="rc_b" type="number" inputmode="decimal" data-rc="batch" value="' + esc(d.batch) + '"></div></div>' +
    d.recipe.map((l, i) => '<div class="rline"><div class="full"><input aria-label="Ingredient" data-rl="' + i + '" data-f="name" value="' + esc(l.name) + '" placeholder="Ingredient or packaging" style="flex:1;min-height:42px;border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--surface)"><button class="iconbtn" type="button" aria-label="Remove" data-delrl="' + i + '">✕</button></div>' +
      '<div class="field"><label>I pay $</label><input type="number" inputmode="decimal" step="0.01" data-rl="' + i + '" data-f="price" value="' + esc(l.price) + '"></div><div class="field"><label>For (size)</label><div style="display:flex;gap:4px"><input type="number" inputmode="decimal" data-rl="' + i + '" data-f="size" value="' + esc(l.size) + '" placeholder="2"><input data-rl="' + i + '" data-f="unit" value="' + esc(l.unit) + '" placeholder="L" style="width:56px"></div></div>' +
      '<div class="field"><label>Batch uses</label><input type="number" inputmode="decimal" data-rl="' + i + '" data-f="use" value="' + esc(l.use) + '" placeholder="10"></div><div class="field"><label>Cost</label><div class="num" style="padding:10px 0;font-weight:700" id="rlc' + i + '"></div></div></div>').join("") +
    '<button class="btn sm" type="button" data-act="addRl">＋ Add ingredient or packaging</button><div class="card" id="rcTot"></div>';
  openSheet("recipe", p.name, body, '<button class="btn" type="button" data-act="close">Cancel</button><button class="btn pri" type="button" data-act="saveRecipe">Save</button>');
  const sb = $(".sheet-b"); if (sb) sb.scrollTop = keep;
  recipeTotals();
}
function recipeTotals() {
  const d = S.rd; if (!d) return; const b = bizById(d.bizId), p = b.products[d.pi];
  let tot = 0;
  d.recipe.forEach((l, i) => { const c = Number(l.size) > 0 ? (Number(l.price) || 0) / Number(l.size) * (Number(l.use) || 0) : 0; tot += c; const el = $("#rlc" + i); if (el) el.textContent = money(c); });
  const fake = { ...p, recipe: d.recipe, batch: d.batch }, c = productCost(fake, b, overheadRate(b));
  const el = $("#rcTot"); if (el) el.innerHTML = '<div class="kv"><span>Batch costs</span><b class="num">' + money(tot) + '</b></div><div class="kv"><span>Ingredients &amp; packaging per unit</span><b class="num">' + money(c.mat) + "</b></div>" + (c.oh != null ? '<div class="kv"><span>+ Overhead share</span><span class="num">' + money(c.oh) + '</span></div><div class="kv"><span><b>Total cost per unit</b></span><b class="num">' + money(c.cost) + '</b></div><div class="kv"><span>Sell price (excl. GST)</span><span class="num">' + money(c.px) + '</span></div><div class="kv"><span><b>Profit per unit</b></span><b class="num" style="color:' + (c.profit < 0 ? "var(--bad)" : "var(--ok)") + '">' + money(c.profit) + " (" + c.margin + "%)</b></div>" + (c.suggest ? '<p class="hint">To make ' + esc((b.cost || {}).target || 30) + "% profit, sell at " + money(c.suggest) + " excl. GST.</p>" : "") : '<p class="hint">Add expenses and sales (or monthly figures in Reports → Profit) to include the overhead share.</p>');
}

/* ================= maintenance ================= */
const MCATS = [["pest", "Pest control"], ["repairs", "Repairs & maintenance"], ["cleaning", "Cleaning"], ["other", "Other"]];
const MUNITS = [["day", "days"], ["week", "weeks"], ["month", "months"], ["year", "years"]];
function nextAfter(ds, n, unit) { if (unit === "day") return addDays(ds, n); if (unit === "week") return addDays(ds, 7 * n); if (unit === "year") return addPeriod(ds, "month", 12 * n); return addPeriod(ds, "month", n); }
const maintInView = () => D().maint.filter(m => S.data.activeBiz === "all" || m.bizId === S.data.activeBiz).sort((a, b) => (a.next || "9").localeCompare(b.next || "9"));
function maintState(m) { const t = todayStr(); if (!m.next) return { cls: "p-draft", label: "Done" }; if (m.next < t) return { cls: "p-over", label: "Overdue" }; if (m.next <= addDays(t, Number(m.remindDays) || 0)) return { cls: "p-due", label: "Due " + niceDate(m.next).replace(/ \d{4}$/, "") }; return { cls: "p-paid", label: niceDate(m.next).replace(/ \d{4}$/, "") }; }
function viewMaint() {
  const L = maintInView();
  let h = '<p class="hint" style="margin:0 2px 10px">Pest control, fridge and machine servicing, fire extinguisher checks, deep cleans… Set how often, and your phone reminds you before each one is due.</p>';
  if (!L.length) return h + '<div class="empty"><h3>No jobs yet</h3>Tap the <b>＋</b> button. Tip: pest control for food businesses is usually every 1 to 3 months — check with your council.</div>';
  return h + '<div class="list">' + L.map(m => { const st = maintState(m); return '<button class="row" type="button" data-open-maint="' + esc(m.id) + '"><div class="main"><div class="t">' + esc(m.name) + '</div><div class="sub">' + esc([m.every ? "Every " + m.every + " " + (MUNITS.find(u => u[0] === m.unit) || MUNITS[2])[1] : "Once", m.contractor, (m.history || []).length ? "last done " + niceDate(m.history[0].date) : ""].filter(Boolean).join(" · ")) + '</div></div><div class="amt"><span class="pill ' + st.cls + '">' + esc(st.label) + "</span></div></button>"; }).join("") + "</div>";
}
function openMaint(m) {
  const d = m ? clone(m) : { id: null, bizId: curBiz().id, name: "Pest control", cat: "pest", every: 3, unit: "month", next: addDays(todayStr(), 7), remindDays: 3, time: "09:00", contractor: "", phone: "", cost: "", notes: "", history: [] };
  S.md = d;
  const f = (k, l, t, ph, im) => '<div class="field"><label for="m_' + k + '">' + l + '</label><input id="m_' + k + '" data-m="' + k + '" type="' + (t || "text") + '"' + (im ? ' inputmode="' + im + '"' : "") + ' value="' + esc(d[k]) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : "") + "></div>";
  const body = '<div class="card stack">' + f("name", "Job", "text", "e.g. Pest control, Fridge service") + '<div class="field"><label for="m_cat">Type</label><select id="m_cat" data-m="cat">' + MCATS.map(c => '<option value="' + c[0] + '"' + (c[0] === d.cat ? " selected" : "") + ">" + c[1] + "</option>").join("") + "</select></div>" +
    '<div class="grid2" style="grid-template-columns:90px 1fr">' + f("every", "Every", "number", "0 = once", "numeric") + '<div class="field"><label for="m_unit">&nbsp;</label><select id="m_unit" data-m="unit">' + MUNITS.map(u => '<option value="' + u[0] + '"' + (u[0] === d.unit ? " selected" : "") + ">" + u[1] + "</option>").join("") + "</select></div></div>" +
    f("next", "Next due", "date") + '<div class="grid2">' + f("remindDays", "Remind me (days before)", "number", "3", "numeric") + f("time", "At", "time") + "</div>" +
    (multiBiz() ? '<div class="field"><label for="m_biz">Business</label><select id="m_biz" data-m="bizId">' + bizList().map(b => '<option value="' + esc(b.id) + '"' + (b.id === d.bizId ? " selected" : "") + ">" + esc(b.name) + "</option>").join("") + "</select></div>" : "") + "</div>" +
    '<div class="card stack"><h3>Who does it</h3><div class="grid2">' + f("contractor", "Company / person", "text") + f("phone", "Phone", "tel") + "</div>" + f("cost", "Usual cost $ (incl. GST)", "number", "", "decimal") + '<div class="field"><label for="m_notes">Notes</label><textarea id="m_notes" data-m="notes" style="min-height:60px" placeholder="Areas to treat, certificate needed for council…">' + esc(d.notes) + "</textarea></div></div>" +
    (m ? '<div class="actions"><button class="btn pri wide" type="button" data-act="maintDone">' + I.ok + "Mark done</button>" + (d.phone ? '<button class="btn wide" type="button" data-act="maintCall">Call ' + esc(d.contractor || d.phone) + "</button>" : "") + "</div>" : "") +
    ((d.history || []).length ? '<div class="card"><div class="lbl" style="margin-bottom:6px">Done</div>' + d.history.map(x => '<div class="kv"><span>' + esc(niceDate(x.date)) + (x.note ? " · " + esc(x.note) : "") + '</span><span class="num">' + (x.cost ? money(x.cost) : "") + "</span></div>").join("") + "</div>" : "");
  openSheet("maint", m ? m.name : "New job", body, (m ? '<button class="btn danger" type="button" data-act="delMaint">Delete</button>' : '<button class="btn" type="button" data-act="close">Cancel</button>') + '<button class="btn pri" type="button" data-act="saveMaint">Save</button>');
}
async function armMaint(m) {
  if (!NATIVE) return;
  await nat("cancel", { ids: ["mt_" + m.id] });
  if (!m.next) return;
  let when = new Date(addDays(m.next, -(Number(m.remindDays) || 0)) + "T" + (m.time || "09:00") + ":00").getTime();
  if (when < Date.now() + 60000) when = new Date(m.next + "T" + (m.time || "09:00") + ":00").getTime();
  if (when < Date.now() + 60000) return;
  await nat("notifyAt", { items: [{ id: "mt_" + m.id, when, title: m.name + " due " + niceDate(m.next).replace(/ \d{4}$/, ""), text: [m.contractor, m.phone].filter(Boolean).join(" · ") || "Open ShopMate AI → Reminders → Maintenance" }] });
}
async function saveMaint() {
  const d = clone(S.md); if (!(d.name || "").trim()) return toast("Name the job.", true);
  d.every = Math.max(0, parseInt(d.every) || 0); d.remindDays = Math.max(0, parseInt(d.remindDays) || 0); d.cost = d.cost === "" ? "" : r2(d.cost);
  if (!d.id) { d.id = "m" + uid(); D().maint.push(d); } else { const i = D().maint.findIndex(x => x.id === d.id); D().maint[i] = d; }
  persist(); closeSheet(); renderMain(); await armMaint(d); toast(d.next ? "Saved · reminder set" : "Saved");
}
function openMaintDone() {
  const m = D().maint.find(x => x.id === S.md.id);
  const body = '<div class="card stack"><div class="field"><label for="md_date">Done on</label><input id="md_date" type="date" value="' + todayStr() + '"></div><div class="field"><label for="md_cost">Cost $ (incl. GST)</label><input id="md_cost" type="number" inputmode="decimal" value="' + esc(m.cost) + '"></div><div class="field"><label for="md_note">Note</label><input id="md_note" placeholder="e.g. Certificate received"></div><label class="toggle"><input type="checkbox" id="md_exp" checked> Add the cost to expenses</label>' +
    (m.every ? '<p class="hint">Next one will be due ' + esc((MUNITS.find(u => u[0] === m.unit) || MUNITS[2])[1]) + " later: " + esc(niceDate(nextAfter(todayStr(), m.every, m.unit))) + ".</p>" : "") + "</div>";
  openSheet("maintdone", "Mark done · " + m.name, body, '<button class="btn" type="button" data-act="close">Cancel</button><button class="btn pri" type="button" data-act="doMaintDone">Save</button>');
  S.sheet.maintId = m.id;
}
async function doMaintDone() {
  const m = D().maint.find(x => x.id === S.sheet.maintId), date = $("#md_date").value || todayStr(), cost = r2($("#md_cost").value), note = $("#md_note").value.trim();
  m.history = [{ date, cost, note }, ...(m.history || [])].slice(0, 50);
  m.next = m.every ? nextAfter(date, m.every, m.unit) : "";
  if ($("#md_exp").checked && cost > 0) D().expenses.push({ id: "e" + uid(), bizId: m.bizId, date, supplier: m.contractor || m.name, cat: m.cat === "pest" ? "pest" : m.cat === "cleaning" ? "cleaning" : "repairs", desc: m.name + (note ? " – " + note : ""), amount: cost, gst: r2(cost / 11), method: "Bank transfer", repeat: null, createdAt: new Date().toISOString() });
  persist(); closeSheet(); renderMain(); await armMaint(m);
  toast(m.next ? "Done · next due " + niceDate(m.next) : "Done");
}
function maintDueSoon() { const t = todayStr(); return D().maint.filter(m => m.next && (S.data.activeBiz === "all" || m.bizId === S.data.activeBiz) && m.next <= addDays(t, Math.max(3, Number(m.remindDays) || 0))); }

/* ================= events for the parts above ================= */
document.addEventListener("click", async e => {
  const t = e.target.closest("button,tr[data-recipe]"); if (!t) return;
  const ds = t.dataset;
  if (ds.stafftab) { S.staffTab = ds.stafftab; renderMain(); return; }
  if (ds.remtab) { S.remTab = ds.remtab; renderMain(); return; }
  if (ds.weekmove != null) { S.week = ds.weekmove === "0" ? mondayOf(todayStr()) : addDays(S.week || mondayOf(todayStr()), Number(ds.weekmove)); renderMain(); return; }
  if (ds.addshift) { openShift(null, ds.addshift); return; }
  if (ds.openShift) { const x = D().shifts.find(s => s.id === ds.openShift); if (x) openShift(x); return; }
  if (ds.openWorker) { openWorker(staffOf(ds.openWorker)); return; }
  if (ds.wcolor) { S.wd.color = ds.wcolor; document.querySelectorAll("[data-wcolor]").forEach(b => b.setAttribute("aria-pressed", b.dataset.wcolor === ds.wcolor)); return; }
  if (ds.openPay) { const [a, b] = ds.openPay.split("|"); openPay(a, b); return; }
  if (ds.abaweek) { abaForWeek(ds.abaweek); return; }
  if (ds.payall) { if (!armed(t, "Tap again: mark all paid")) return; payLines().filter(l => l.week === ds.payall && !l.paid).forEach(l => markWagePaid(l.staffId, l.week, todayStr(), S.lastAba && S.lastAba.wk === l.week ? "Bank file (ABA)" : "")); persist(); renderMain(); toast("Marked paid"); return; }
  if (ds.openExp) { const x = D().expenses.find(y => y.id === ds.openExp); if (x) openExpense(x); return; }
  if (ds.recipe) { openRecipe(ds.recipe, +ds.pi); return; }
  if (ds.delrl) { S.rd.recipe.splice(+ds.delrl, 1); renderRecipe(); return; }
  if (ds.openMaint) { const m = D().maint.find(x => x.id === ds.openMaint); if (m) openMaint(m); return; }
  switch (ds.act) {
    case "newWorker": openWorker(null); break;
    case "saveWorker": saveWorker(); break;
    case "delWorker": { const id = S.wd.id; if (D().shifts.some(x => x.staffId === id)) { toast("They have shifts on the roster. Untick “Currently working” instead, so their pay history stays.", true); break; } if (!armed(t)) break; D().staff = D().staff.filter(w => w.id !== id); persist(); closeSheet(); renderMain(); break; }
    case "addShift": openShift(null, S.week && S.week !== mondayOf(todayStr()) ? S.week : todayStr()); break;
    case "saveShift": saveShift(); break;
    case "delShift": { if (!armed(t)) break; const x = D().shifts.find(s => s.id === S.shd.id); if (x && x.remId) nat("cancel", { ids: [x.remId] }); D().shifts = D().shifts.filter(s => s.id !== S.shd.id); persist(); closeSheet(); renderMain(); break; }
    case "copyWeek": copyLastWeek(); break;
    case "sendRoster": openSendRoster(); break;
    case "doSendRoster": doSendRoster(); break;
    case "markPaid": { const p = S.sheet.pay; markWagePaid(p.staffId, p.wk, $("#py_date").value, $("#py_how").value); persist(); openPay(p.staffId, p.wk); renderMain(); toast("Marked paid"); break; }
    case "unpay": { const p = S.sheet.pay; D().wagePaid = D().wagePaid.filter(x => !(x.staffId === p.staffId && x.week === p.wk)); persist(); openPay(p.staffId, p.wk); renderMain(); break; }
    case "sendPayslip": { const p = S.sheet.pay, w = staffOf(p.staffId), wp = weekPay(p.staffId, p.wk); t.disabled = true; const text = staffFill(settings().payslipText, w, p.wk, wp); const r = await sendToWorker(w, payslipPdf(w, p.wk, wp), (w.name + " payslip " + p.wk).replace(/[^\w\- ]+/g, "") + ".pdf", text, "Payslip: week of " + niceDate(p.wk), "Hi " + firstName(w.name) + ",\n\nYour payslip for the week of " + niceDate(p.wk) + " is attached.\n\nHours: " + wp.hours + "\nGross: " + money(wp.gross) + "\nTax withheld: " + money(wp.tax) + "\nNet pay: " + money(wp.net) + "\n\n" + bizById(w.bizId).name); t.disabled = false; const el = $("#psRes"); if (el) el.innerHTML = '<div class="card res"><div><span class="' + (r.ok ? "ok" : "no") + '">' + (r.ok ? "✓" : "✕") + "</span><span>" + esc(r.ok ? "Payslip sent by " + r.how : r.error) + "</span></div></div>"; break; }
    case "newExpense": openExpense(null); break;
    case "saveExp": saveExpense(); break;
    case "delExp": { if (!armed(t)) break; D().expenses = D().expenses.filter(x => x.id !== S.ed.id); persist(); closeSheet(); renderMain(); break; }
    case "shareExpCsv": { const content = expCsv(), name = "Expenses " + periodRange(S.rep.period)[2] + ".csv"; if (NATIVE) { const r = await nat("shareFile", { filename: name, content, mime: "text/csv", subject: name }); if (!r.ok) toast(r.error || "Couldn't share", true); } else { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([content], { type: "text/csv" })); a.download = name; a.click(); } break; }
    case "addRl": S.rd.recipe.push({ name: "", price: "", size: "", unit: "", use: "" }); renderRecipe(); break;
    case "saveRecipe": { const d = S.rd, p = bizById(d.bizId).products[d.pi]; p.recipe = d.recipe.filter(l => (l.name || "").trim() || Number(l.price)).map(l => ({ name: (l.name || "").trim(), price: r2(l.price), size: Number(l.size) || 0, unit: (l.unit || "").trim(), use: Number(l.use) || 0 })); p.batch = Number(d.batch) > 0 ? Number(d.batch) : 1; S.rd = null; persist(); closeSheet(); renderMain(); toast("Recipe saved"); break; }
    case "newMaint": openMaint(null); break;
    case "saveMaint": saveMaint(); break;
    case "delMaint": { if (!armed(t)) break; const id = S.md.id; nat("cancel", { ids: ["mt_" + id] }); D().maint = D().maint.filter(x => x.id !== id); persist(); closeSheet(); renderMain(); break; }
    case "maintDone": openMaintDone(); break;
    case "doMaintDone": doMaintDone(); break;
    case "maintCall": try { window.GPNative.openUrl("tel:" + String(S.md.phone).replace(/[^\d+]/g, "")); } catch (er) { location.href = "tel:" + S.md.phone; } break;
    case "goMaint": S.view = "reminders"; S.remTab = "maint"; renderMain(); window.scrollTo(0, 0); break;
    case "goWages": S.view = "staff"; S.staffTab = "pay"; renderMain(); window.scrollTo(0, 0); break;
  }
});
function onOpsField(e) {
  const el = e.target, v = el.type === "checkbox" ? el.checked : el.value, ds = el.dataset;
  if (ds.w && S.wd) { S.wd[ds.w] = v; return; }
  if (ds.sh && S.shd) { S.shd[ds.sh] = v; shiftTotals(); return; }
  if (ds.pay) { if (e.type !== "change") return; const pr = settings().payroll; pr[ds.pay] = ds.pay === "payDay" ? Number(v) : v; persist(); schedulePaydays(true); toast("Pay schedule saved"); return; }
  if (ds.x && S.ed) { S.ed[ds.x] = v; if (ds.x === "hasGst") { const b = $("#x_gstbox"); if (b) b.hidden = !v; } if (ds.x === "amount" && S.ed.hasGst) { const g = $("#x_gst"); if (g) g.placeholder = v ? "$" + (Number(v) / 11).toFixed(2) + " (1/11)" : "worked out as 1/11"; } return; }
  if (ds.rc && S.rd) { S.rd[ds.rc] = v; recipeTotals(); return; }
  if (ds.rl && S.rd) { S.rd.recipe[+ds.rl][ds.f] = v; recipeTotals(); return; }
  if (ds.m && S.md) { S.md[ds.m] = v; if (ds.m === "cat" && e.type === "change") { const n = $("#m_name"); const nm = (MCATS.find(c => c[0] === v) || [])[1]; if (n && (!n.value || MCATS.some(c => c[1] === n.value))) { n.value = nm; S.md.name = nm; } } return; }
  if (ds.cost) { if (e.type !== "change") return; const b = bizById(ds.cost); b.cost = b.cost || {}; b.cost[ds.f] = v === "" ? "" : Number(v); persist(); renderMain(); return; }
}
document.addEventListener("input", onOpsField);
document.addEventListener("change", onOpsField);

/* ================= food safety records (Eat Safe Brisbane templates) ================= */
/* Column labels and order follow the council's printed templates so printed pages match the book.
   t: date | time | text | temp | act | sign | jobs | long | cat   ·   w: print width in %   ·   dated: kept by month */
const TARGETS = "Perishable items: at or below 5°C · Frozen items: between −15°C and −12°C · Hot items: at or above 60°C";
const FLOG = {
  temp: { title: "Product temperature record", short: "Fridge & food temps", ref: "B4", dated: true, rows: 20, targets: TARGETS,
    cols: [{ k: "date", l: "Date", t: "date", w: 10 }, { k: "time", l: "Time", t: "time", w: 8 }, { k: "item", l: "Item recorded", t: "text", w: 30, ph: "e.g. Fridge 1, Freezer, Doogh batch" }, { k: "cat", l: "Type", t: "cat", w: 0 }, { k: "temp", l: "Temperature", t: "temp", w: 11 }, { k: "action", l: "Action", t: "act", w: 24 }, { k: "sign", l: "Signature", t: "sign", w: 17 }] },
  receipt: { title: "Product receipt", short: "Goods received", ref: "B6", dated: true, rows: 20, targets: TARGETS,
    cols: [{ k: "date", l: "Date", t: "date", w: 9 }, { k: "time", l: "Time", t: "time", w: 7 }, { k: "supplier", l: "Supplier", t: "text", w: 16, list: "supplier" }, { k: "product", l: "Product", t: "text", w: 18 }, { k: "packaging", l: "Packaging", t: "text", w: 12, ph: "e.g. Sealed, Shrink wrap, Damaged" }, { k: "cat", l: "Type", t: "cat", w: 0 }, { k: "temp", l: "Temperature", t: "temp", w: 9 }, { k: "action", l: "Action", t: "act", w: 15, opts: ["Accepted", "Rejected"] }, { k: "sign", l: "Signature", t: "sign", w: 14 }] },
  hot: { title: "Hot holding temperature record", short: "Hot holding", ref: "B4", dated: true, rows: 20, targets: "Hot items: at or above 60°C", fixedCat: "hot",
    cols: [{ k: "date", l: "Date", t: "date", w: 9 }, { k: "product", l: "Product", t: "text", w: 17 }, { k: "time1", l: "Time of set-up", t: "time", w: 9 }, { k: "temp", l: "Temperature", t: "temp", w: 9 }, { k: "action", l: "Action", t: "act", w: 11 }, { k: "time2", l: "Time", t: "time", w: 8 }, { k: "temp2", l: "Temperature", t: "temp", w: 9 }, { k: "action2", l: "Action", t: "act", w: 11 }, { k: "sign", l: "Signature", t: "sign", w: 17 }] },
  transport: { title: "Transportation temperature record", short: "Transport temps", ref: "B5", dated: true, rows: 20, targets: TARGETS,
    cols: [{ k: "date", l: "Date", t: "date", w: 9 }, { k: "item", l: "Item", t: "text", w: 16 }, { k: "cat", l: "Type", t: "cat", w: 0 }, { k: "time1", l: "Leaving time", t: "time", w: 9 }, { k: "temp", l: "Temperature", t: "temp", w: 9 }, { k: "action", l: "Action", t: "act", w: 11 }, { k: "time2", l: "Arrival time", t: "time", w: 9 }, { k: "temp2", l: "Temperature", t: "temp", w: 9 }, { k: "action2", l: "Action", t: "act", w: 11 }, { k: "sign", l: "Signature", t: "sign", w: 17 }] },
  cleanSched: { title: "Cleaning schedule", short: "Cleaning done", ref: "B3", dated: true, rows: 20,
    cols: [{ k: "date", l: "Date", t: "date", w: 12 }, { k: "jobs", l: "Job number", t: "jobs", w: 70 }, { k: "sign", l: "Signature", t: "sign", w: 18 }] },
  cleanProg: { title: "Cleaning program", short: "Cleaning program", ref: "B3", rows: 14,
    cols: [{ k: "no", l: "Job number", t: "text", w: 8, ph: "1" }, { k: "equip", l: "Fittings/equipment", t: "text", w: 20, ph: "e.g. Kitchen floors" }, { k: "tools", l: "Cleaning tools and products", t: "long", w: 24, ph: "e.g. Mop, bucket, hot water, floor detergent" }, { k: "proc", l: "Cleaning procedures", t: "long", w: 34 }, { k: "often", l: "How often", t: "text", w: 14, ph: "e.g. Daily" }] },
  training: { title: "Training records", short: "Staff training", ref: "B8", rows: 16,
    cols: [{ k: "name", l: "Name", t: "text", w: 20, list: "staff" }, { k: "date", l: "Date of training", t: "date", w: 14 }, { k: "type", l: "Type of training", t: "text", w: 26, ph: "e.g. Food handler, Food Safety Supervisor" }, { k: "length", l: "Length of training", t: "text", w: 14 }, { k: "result", l: "Qualification/result achieved", t: "text", w: 26 }] },
  waste: { title: "Waste collection details", short: "Waste collection", ref: "B11", rows: 10,
    cols: [{ k: "company", l: "Name of collection company", t: "text", w: 32 }, { k: "phone", l: "Phone number", t: "text", w: 20 }, { k: "type", l: "Type of waste", t: "text", w: 26 }, { k: "day", l: "Collection day", t: "text", w: 22 }] },
  wasteClean: { title: "Waste cleaning", short: "Waste bin cleaning", ref: "B11", rows: 10,
    cols: [{ k: "job", l: "Job description", t: "text", w: 24, ph: "e.g. Kitchen bins" }, { k: "tools", l: "Cleaning tools and products", t: "long", w: 26 }, { k: "proc", l: "Cleaning procedures", t: "long", w: 34 }, { k: "often", l: "How often", t: "text", w: 16 }] },
  pest: { title: "Pest control details", short: "Pest control details", ref: "B10", form: true, note: "Please attach receipts to this form. Talk to your pest control operator to help you develop a pest control program suitable for your premises.",
    cols: [{ k: "company", l: "Name of company", t: "text" }, { k: "contact", l: "Contact details", t: "text" }, { k: "what", l: "What is being treated?", t: "long" }, { k: "often", l: "How often is treatment needed?", t: "text" }, { k: "last", l: "Last treatment date", t: "date" }, { k: "chem", l: "What chemicals are being used?", t: "long" }, { k: "baits", l: "What is the location of baits if used?", t: "long" }, { k: "prec", l: "Are there any precautions that need to be carried out before or after treatment?", t: "long" }] }
};
const FCATS = [["cold", "Chilled (5°C or below)"], ["frozen", "Frozen"], ["hot", "Hot (60°C or above)"], ["dry", "Dry / room temp"]];
function tempCheck(cat, v) {
  if (v === "" || v == null || isNaN(Number(v))) return null;
  const n = Number(v);
  if (cat === "cold") return n <= 5 ? "ok" : "bad";
  if (cat === "frozen") return n <= -15 ? "ok" : n <= -12 ? "warn" : "bad";
  if (cat === "hot") return n >= 60 ? "ok" : "bad";
  return "ok";
}
const foodSet = () => settings().food;
const flogIn = (type, ym) => D().foodLog.filter(e => e.type === type && (S.data.activeBiz === "all" || e.bizId === S.data.activeBiz) && (!ym || (e.v.date || "").slice(0, 7) === ym)).sort((a, b) => ((a.v.date || "") + (a.v.time || a.v.time1 || "") + (a.v.no || "")).localeCompare((b.v.date || "") + (b.v.time || b.v.time1 || "") + (b.v.no || ""), undefined, { numeric: true }));
function nowHM() { const d = new Date(); return p2(d.getHours()) + ":" + p2(d.getMinutes()); }
function viewFood() {
  seedCleaning();
  const t = todayStr(), fs = foodSet();
  const todayTemps = D().foodLog.filter(e => e.type === "temp" && e.v.date === t);
  const bad = D().foodLog.filter(e => (e.v.date || "") >= addDays(t, -7) && ["temp", "receipt", "hot", "transport"].includes(e.type) && (tempCheck(e.v.cat || FLOG[e.type].fixedCat, e.v.temp) === "bad" || tempCheck(e.v.cat || FLOG[e.type].fixedCat, e.v.temp2) === "bad"));
  let h = '<p class="hint" style="margin:0 2px 10px">Your food safety records, laid out like the Eat Safe Brisbane record templates. Fill them in here and print any month. Keeping them up to date helps your Eat Safe star rating at inspection.</p>';
  const done = sess => D().foodLog.some(e => e.type === "temp" && e.v.date === t && e.v.sess === sess);
  h += '<div class="grid2"><button class="btn ' + (done("start") ? "" : "pri") + '" type="button" data-daycheck="start" style="min-height:70px;flex-direction:column">☀️ Start of day<span class="sub2">' + (done("start") ? "✓ Done today" : "Temps + cleaning") + '</span></button><button class="btn ' + (done("end") || !done("start") ? "" : "pri") + '" type="button" data-daycheck="end" style="min-height:70px;flex-direction:column">🌙 End of day<span class="sub2">' + (done("end") ? "✓ Done today" : "Temps + cleaning") + '</span></button></div><button class="btn" type="button" data-flognew="receipt" style="width:100%;margin-top:8px">📦 Goods received · ' + flogIn("receipt").filter(e => e.v.date === t).length + " today</button>";
  if (bad.length) h += '<div class="banner bad" style="margin-top:10px"><span><b>' + bad.length + " temperature" + (bad.length > 1 ? "s" : "") + " out of range</b> in the last week. Check the action written for each.</span></div>";
  h += '<div class="list" style="margin-top:12px">' + Object.entries(FLOG).map(([k, f]) => { const n = f.dated ? flogIn(k, t.slice(0, 7)).length : flogIn(k).length; return '<button class="row" type="button" data-flog="' + k + '"><div class="main"><div class="t">' + esc(f.short) + '</div><div class="sub">' + esc(f.title) + " · checklist " + f.ref + '</div></div><div class="amt"><b class="num">' + (f.form ? (n ? "✓" : "–") : n) + '</b><span class="hint">' + (f.form ? "" : f.dated ? "this month" : "entries") + "</span></div></button>"; }).join("") + "</div>";
  h += '<div class="card stack" style="margin-top:12px"><h3>Fridges &amp; freezers</h3><p class="hint">Listed in the fridge check, with what each should be.</p>' + fs.units.map((u, i) => '<div class="prod" style="grid-template-columns:1fr 104px 66px auto"><input type="text" aria-label="Name" data-funit="' + i + '" data-f="name" value="' + esc(u.name) + '"><select aria-label="Type" data-funit="' + i + '" data-f="cat">' + FCATS.slice(0, 3).map(c => '<option value="' + c[0] + '"' + (u.cat === c[0] ? " selected" : "") + ">" + c[1].split(" (")[0] + "</option>").join("") + '</select><input type="text" inputmode="decimal" aria-label="Usual temperature °C" title="Usual temperature °C" placeholder="°C" data-funit="' + i + '" data-f="usual" value="' + esc(usualTemp(u)) + '"><button class="iconbtn" type="button" aria-label="Remove" data-delfunit="' + i + '">✕</button></div>').join("") + '<p class="hint" style="margin:0">Name · type · usual temperature (°C)</p>' +
    '<button class="btn sm" type="button" data-act="addFunit">＋ Add fridge or freezer</button>' +
    '<label class="toggle"><input type="checkbox" data-fset="remind"' + (fs.remind ? " checked" : "") + "> Remind me at the start and end of each day</label>" +
    (fs.remind ? '<div class="grid2"><div class="field"><label for="fs_t1">Start of day</label><input id="fs_t1" type="time" data-fset="t1" value="' + esc(fs.t1) + '"></div><div class="field"><label for="fs_t2">End of day</label><input id="fs_t2" type="time" data-fset="t2" value="' + esc(fs.t2) + '"></div></div>' : "") + "</div>";
  return h;
}
function viewFlogList(type) {
  const f = FLOG[type];
  if (!S.flogMonth) S.flogMonth = todayStr().slice(0, 7);
  const ym = S.flogMonth, list = f.dated ? flogIn(type, ym) : flogIn(type);
  let h = "";
  if (f.dated) { const lbl = new Date(ym + "-01T00:00:00").toLocaleDateString("en-AU", { month: "long", year: "numeric" }); h += '<div class="week"><button class="btn sm" type="button" data-fmonth="-1" aria-label="Previous month">‹</button><b>' + esc(lbl) + '</b><button class="btn sm" type="button" data-fmonth="1" aria-label="Next month">›</button></div>'; }
  if (f.form) {
    const e = list[list.length - 1];
    return h + '<div class="card stack">' + f.cols.map(c => '<div class="kv" style="align-items:flex-start"><span>' + esc(c.l) + '</span><span style="text-align:right;max-width:55%">' + esc(e ? (c.t === "date" ? niceDate(e.v[c.k]) : e.v[c.k]) || "—" : "—") + "</span></div>").join("") + '</div><p class="hint">' + esc(f.note) + "</p>";
  }
  if (!list.length) return h + '<div class="empty"><h3>Nothing recorded' + (f.dated ? " this month" : " yet") + "</h3>Tap <b>Add entry</b>.</div>";
  return h + '<div class="list">' + list.slice().reverse().map(e => { const st = ["temp", "temp2"].map(k => tempCheck(e.v.cat || f.fixedCat, e.v[k])).filter(Boolean); const worst = st.includes("bad") ? "bad" : st.includes("warn") ? "warn" : st.length ? "ok" : ""; const main = f.cols.filter(c => c.t === "text").slice(0, 2).map(c => e.v[c.k]).filter(Boolean).join(" · ") || (type === "cleanSched" ? "Jobs " + (e.v.jobs || []).join(", ") : ""); return '<button class="row" type="button" data-fopen="' + esc(e.id) + '"><div class="main"><div class="t">' + esc(main || f.title) + '</div><div class="sub">' + esc([e.v.date ? niceDate(e.v.date) : "", e.v.time || e.v.time1 ? niceTime(e.v.time || e.v.time1) : "", e.v.action, e.v.sign].filter(Boolean).join(" · ")) + '</div></div><div class="amt">' + (e.v.temp !== undefined && e.v.temp !== "" ? '<b class="num" style="color:' + (worst === "bad" ? "var(--bad)" : worst === "warn" ? "var(--warn)" : "inherit") + '">' + esc(e.v.temp) + "°C</b>" : "") + (e.auto ? '<span class="pill p-draft">Auto</span>' : worst ? '<span class="pill ' + (worst === "bad" ? "p-over" : worst === "warn" ? "p-due" : "p-paid") + '">' + (worst === "bad" ? "Out of range" : worst === "warn" ? "Check" : "OK") + "</span>" : "") + "</div></button>"; }).join("") + "</div>";
}
function openFlogType(type) {
  S.flogType = type;
  const f = FLOG[type];
  openSheet("flog", f.short, '<div id="flogBody"></div>', '<button class="btn" type="button" data-act="flogPrint">Print' + (f.dated ? " month" : "") + '</button><button class="btn pri" type="button" data-flognew="' + type + '">' + (f.form ? "Edit" : "＋ Add entry") + "</button>");
  S.sheet.flogType = type;
  $("#flogBody").innerHTML = viewFlogList(type);
}
function signers() { return [...new Set([foodSet().signer, ...D().staff.filter(w => w.active !== false).map(w => w.name)].filter(Boolean))]; }
function openFlogEntry(type, e, preset) {
  const f = FLOG[type];
  if (f.form && !e) e = flogIn(type).slice(-1)[0];
  const v = e ? clone(e.v) : { date: todayStr(), time: nowHM(), time1: nowHM(), sign: foodSet().signer || "", cat: f.fixedCat || "cold", jobs: [], ...(preset || {}) };
  if (type === "pest" && !e) { const m = D().maint.find(x => x.cat === "pest"); if (m) Object.assign(v, { company: m.contractor, contact: m.phone, often: m.every ? "Every " + m.every + " " + (MUNITS.find(u => u[0] === m.unit) || MUNITS[2])[1] : "", last: (m.history || [])[0] ? m.history[0].date : "" }); }
  S.fe = { type, id: e ? e.id : null, v };
  const jobsList = flogIn("cleanProg");
  const fld = c => {
    const id = "fe_" + c.k, val = v[c.k] == null ? "" : v[c.k];
    if (c.t === "cat") return f.fixedCat ? "" : '<div class="field"><label for="' + id + '">Type of food</label><select id="' + id + '" data-fe="cat">' + FCATS.map(x => '<option value="' + x[0] + '"' + (v.cat === x[0] ? " selected" : "") + ">" + x[1] + "</option>").join("") + "</select></div>";
    if (c.t === "date") return '<div class="field"><label for="' + id + '">' + esc(c.l) + '</label><input id="' + id + '" type="date" data-fe="' + c.k + '" value="' + esc(val) + '"></div>';
    if (c.t === "time") return '<div class="field"><label for="' + id + '">' + esc(c.l) + '</label><input id="' + id + '" type="time" data-fe="' + c.k + '" value="' + esc(val) + '"></div>';
    if (c.t === "temp") return '<div class="field"><label for="' + id + '">' + esc(c.l) + ' °C</label><input id="' + id + '" type="number" inputmode="decimal" step="0.1" data-fe="' + c.k + '" value="' + esc(val) + '"><div class="hint" id="' + id + '_chk"></div></div>';
    if (c.t === "jobs") return '<div class="field"><label>' + esc(c.l) + " (tick the jobs done)</label>" + (jobsList.length ? '<div class="stack">' + jobsList.map(j => '<label class="toggle"><input type="checkbox" data-fejob="' + esc(j.v.no) + '"' + ((v.jobs || []).map(String).includes(String(j.v.no)) ? " checked" : "") + "> " + esc(j.v.no + ". " + (j.v.equip || "") + (j.v.often ? " (" + j.v.often + ")" : "")) + "</label>").join("") + "</div>" : '<p class="hint">Add your jobs to the <b>Cleaning program</b> first, then tick them here.</p>' + Array.from({ length: 14 }, (_, i) => '<label class="toggle" style="display:inline-flex;margin-right:10px"><input type="checkbox" data-fejob="' + (i + 1) + '"' + ((v.jobs || []).map(String).includes(String(i + 1)) ? " checked" : "") + "> " + (i + 1) + "</label>").join("")) + "</div>";
    if (c.t === "long") return '<div class="field"><label for="' + id + '">' + esc(c.l) + '</label><textarea id="' + id + '" data-fe="' + c.k + '" style="min-height:70px"' + (c.ph ? ' placeholder="' + esc(c.ph) + '"' : "") + ">" + esc(val) + "</textarea></div>";
    const listId = c.t === "sign" ? "dl_sign" : c.list ? "dl_" + c.list : "";
    const opts = c.t === "sign" ? signers() : c.list === "supplier" ? [...new Set([...D().expenses.map(x => x.supplier), ...flogIn("receipt").map(x => x.v.supplier)].filter(Boolean))] : c.list === "staff" ? D().staff.map(w => w.name) : c.t === "act" ? (c.opts || ["OK", "Discarded", "Moved to another fridge", "Thermostat adjusted", "Reheated", "Rejected"]) : [];
    const dl = opts.length ? '<datalist id="' + (listId || "dl_" + c.k) + '">' + opts.slice(0, 40).map(o => '<option value="' + esc(o) + '">').join("") + "</datalist>" : "";
    return '<div class="field"><label for="' + id + '">' + esc(c.l) + '</label><input id="' + id + '" data-fe="' + c.k + '" value="' + esc(val) + '"' + (dl ? ' list="' + (listId || "dl_" + c.k) + '"' : "") + (c.ph ? ' placeholder="' + esc(c.ph) + '"' : c.t === "sign" ? ' placeholder="Name or initials"' : "") + ">" + dl + "</div>";
  };
  openSheet("fentry", f.title, '<div class="card stack">' + f.cols.map(fld).join("") + "</div>" + (f.targets ? '<p class="hint">' + esc(f.targets) + "</p>" : "") + (f.note ? '<p class="hint">' + esc(f.note) + "</p>" : ""), (e && !f.form ? '<button class="btn danger" type="button" data-act="fDel">Delete</button>' : '<button class="btn" type="button" data-act="fBack">Back</button>') + '<button class="btn pri" type="button" data-act="fSave">Save</button>');
  feCheck();
}
function feCheck() {
  const fe = S.fe; if (!fe) return; const f = FLOG[fe.type];
  ["temp", "temp2"].forEach(k => {
    const el = $("#fe_" + k + "_chk"); if (!el) return;
    const st = tempCheck(fe.v.cat || f.fixedCat, fe.v[k]);
    el.innerHTML = st === "bad" ? '<span style="color:var(--bad);font-weight:700">Out of range — write what you did in Action (e.g. rejected, discarded, moved).</span>' : st === "warn" ? '<span style="color:var(--warn);font-weight:700">Borderline — check the freezer.</span>' : st === "ok" ? '<span style="color:var(--ok);font-weight:700">OK</span>' : "";
    const ak = k === "temp" ? "action" : "action2", ai = $("#fe_" + ak);
    if (ai && st === "ok" && !fe.v[ak]) { ai.placeholder = "OK"; }
  });
}
function saveFlog() {
  const fe = S.fe, f = FLOG[fe.type], v = fe.v;
  if (f.cols.some(c => c.t === "temp")) {
    for (const k of ["temp", "temp2"]) { if (!f.cols.some(c => c.k === k)) continue; const st = tempCheck(v.cat || f.fixedCat, v[k]); const ak = k === "temp" ? "action" : "action2"; if (st === "ok" && !v[ak]) v[ak] = "OK"; if (st === "bad" && (!v[ak] || v[ak] === "OK")) return toast("That temperature is out of range. Write what you did in Action.", true); }
    if (v.temp === "" || v.temp == null) { if (!f.form) return toast("Enter the temperature.", true); }
  }
  if (f.dated && !v.date) return toast("Enter the date.", true);
  if (fe.type === "cleanProg" && !v.no) v.no = String(flogIn("cleanProg").length + 1);
  if (v.sign) { foodSet().signer = v.sign; }
  delete v.__auto;
  const rec = { id: fe.id || "f" + uid(), type: fe.type, bizId: curBiz().id, v, at: new Date().toISOString() };
  if (fe.id) { const i = D().foodLog.findIndex(x => x.id === fe.id); rec.bizId = D().foodLog[i].bizId; D().foodLog[i] = rec; } else D().foodLog.push(rec);
  if (D().foodLog.length > 20000) D().foodLog.splice(0, D().foodLog.length - 20000);
  persist(); S.flogMonth = (v.date || todayStr()).slice(0, 7);
  openFlogType(fe.type); renderMain(); toast("Saved");
}
/* Standard cleaning list (Eat Safe Brisbane cleaning program layout), added the first time. Edit it in Cleaning program. */
const CLEAN_DEFAULT = [
  ["General cleaning (all areas)", "Cloths, detergent, sanitiser", "Remove food scraps, wash with detergent, rinse, sanitise, air dry", "Daily"],
  ["Benches & food prep surfaces", "Cloth, detergent, food-safe sanitiser", "Clear, wash, rinse, apply sanitiser for the contact time, air dry", "Daily and after use"],
  ["Floors (sweep & mop)", "Broom, mop, bucket, hot water, floor detergent", "Sweep, mop with hot soapy water, leave to dry", "Daily"],
  ["Rubbish bins (empty & clean)", "Bin liners, brush, detergent, sanitiser", "Empty, wash inside and lid, sanitise, new liner", "Daily"],
  ["Sinks & hand wash basin", "Brush, detergent, sanitiser", "Scrub, rinse, sanitise; refill soap and paper towel", "Daily"],
  ["Fridges & freezers (outside, handles, seals)", "Cloth, detergent, sanitiser", "Wipe handles and seals, check for spills, sanitise", "Daily"],
  ["Equipment & utensils", "Dishwasher or sink, detergent, sanitiser", "Wash, rinse, sanitise, air dry, store clean", "After use"],
  ["Milk & ice cream machines", "As per manufacturer", "Dismantle, wash, sanitise as per manufacturer's instructions", "Daily"],
  ["Toilets & staff area", "Toilet cleaner, brush, disinfectant", "Clean toilet, basin and floor; restock soap and towels", "Daily"],
  ["Door handles, switches & dispensers", "Cloth, sanitiser", "Wipe and sanitise touch points", "Daily"],
  ["Cloths, mops & tea towels", "Washing machine, hot water", "Wash hot and dry, or replace", "Daily"],
  ["Shelves & dry storage", "Cloth, detergent", "Empty, wipe, check for pests and out-of-date stock", "Weekly"],
  ["Walls, splashbacks & windows", "Cloth, detergent", "Wash and wipe dry", "Weekly"],
  ["Drains & grease trap", "Brush, drain cleaner / contractor", "Clear and clean drains; grease trap service", "Monthly"]
];
function seedCleaning() {
  const fs = foodSet(); if (fs.seeded) return;
  if (!flogIn("cleanProg").length) CLEAN_DEFAULT.forEach((c, i) => D().foodLog.push({ id: "f" + uid(), type: "cleanProg", bizId: curBiz().id, v: { no: String(i + 1), equip: c[0], tools: c[1], proc: c[2], often: c[3] }, at: new Date().toISOString() }));
  fs.seeded = true; persist();
}
function lastTemp(unitName, sess) {
  const L = D().foodLog.filter(e => e.type === "temp" && e.v.item === unitName).sort((a, b) => (a.v.date + a.v.time).localeCompare(b.v.date + b.v.time));
  return L.filter(e => e.v.sess === sess).pop() || L.pop() || null;
}
function lastJobs(sess) {
  const L = D().foodLog.filter(e => e.type === "cleanSched").sort((a, b) => (a.v.date + (a.v.time || "")).localeCompare(b.v.date + (b.v.time || "")));
  const x = L.filter(e => e.v.sess === sess).pop();
  if (x) return (x.v.jobs || []).map(String);
  return flogIn("cleanProg").filter(j => /daily|after use/i.test(j.v.often || "")).map(j => String(j.v.no));
}
function openDayCheck(sess) {
  seedCleaning();
  const units = foodSet().units, t = todayStr();
  const already = D().foodLog.some(e => e.type === "temp" && e.v.date === t && e.v.sess === sess);
  const jobs = flogIn("cleanProg"), ticked = new Set(lastJobs(sess));
  S.dc = { sess };
  const body = (already ? '<div class="banner"><span>The ' + (sess === "start" ? "start" : "end") + " of day check is already done today. Saving again adds another entry.</span></div>" : "") +
    '<p class="hint">Filled in from last time. Check each fridge and change anything that\'s different, then save.</p>' +
    '<div class="card stack"><div class="grid2"><div class="field"><label for="fc_d">Date</label><input id="fc_d" type="date" value="' + t + '"></div><div class="field"><label for="fc_t">Time</label><input id="fc_t" type="time" value="' + nowHM() + '"></div></div></div>' +
    '<div class="sec" style="margin:4px 2px 0"><h2>Temperatures</h2></div>' +
    units.map((u, i) => { const l = lastTemp(u.name, sess), tv = l ? l.v.temp : "", st = tempCheck(u.cat, tv); return '<div class="card stack"><div style="display:flex;justify-content:space-between;align-items:center"><b>' + esc(u.name) + '</b><span class="hint">' + esc((FCATS.find(c => c[0] === u.cat) || FCATS[0])[1]) + '</span></div><div class="grid2"><div class="field"><label for="fc_v' + i + '">Temperature °C</label><input id="fc_v' + i + '" type="number" inputmode="decimal" step="0.1" data-fc="' + i + '" value="' + esc(tv) + '"></div><div class="field"><label for="fc_a' + i + '">Action</label><input id="fc_a' + i + '" list="dl_fact" value="' + esc(l && st === "ok" ? "OK" : "") + '" placeholder="OK"></div></div><div class="hint" id="fc_s' + i + '">' + (st === "ok" ? '<span style="color:var(--ok);font-weight:700">OK</span>' : "") + "</div></div>"; }).join("") +
    '<datalist id="dl_fact"><option value="OK"><option value="Moved food to another fridge"><option value="Thermostat adjusted"><option value="Discarded food"><option value="Called technician"></datalist>' +
    '<div class="sec" style="margin:4px 2px 0"><h2>Cleaning done</h2><small><button class="btn sm" type="button" data-act="dcAll" style="min-height:0;padding:2px 8px">Tick all</button></small></div>' +
    '<div class="card stack">' + (jobs.length ? jobs.map(j => '<label class="toggle"><input type="checkbox" data-dcjob="' + esc(j.v.no) + '"' + (ticked.has(String(j.v.no)) ? " checked" : "") + "> " + esc(j.v.no + ". " + j.v.equip) + ' <span class="hint">' + esc(j.v.often || "") + "</span></label>").join("") : '<p class="hint">No cleaning jobs yet.</p>') + '<button class="btn sm" type="button" data-flog="cleanProg">Edit the cleaning list</button></div>' +
    '<div class="card"><div class="field"><label for="fc_sign">Signature</label><input id="fc_sign" list="dl_fsign" value="' + esc(foodSet().signer || "") + '" placeholder="Name or initials"><datalist id="dl_fsign">' + signers().map(x => '<option value="' + esc(x) + '">').join("") + "</datalist></div></div>";
  openSheet("daycheck", sess === "start" ? "Start of day check" : "End of day check", body, '<button class="btn" type="button" data-act="close">Cancel</button><button class="btn pri" type="button" data-act="saveDayCheck">Save</button>');
}
function saveDayCheck() {
  const sess = S.dc.sess, units = foodSet().units, date = $("#fc_d").value, time = $("#fc_t").value, sign = $("#fc_sign").value.trim();
  if (!sign) return toast("Add your name or initials.", true);
  const rows = [];
  for (let i = 0; i < units.length; i++) {
    const v = $("#fc_v" + i).value; if (v === "") continue;
    let a = $("#fc_a" + i).value.trim(); const st = tempCheck(units[i].cat, v);
    if (st === "bad" && (!a || a === "OK")) return toast(units[i].name + " is out of range. Write what you did in Action.", true);
    if (!a) a = st === "warn" ? "Checked" : "OK";
    rows.push({ id: "f" + uid(), type: "temp", bizId: curBiz().id, v: { date, time, sess, item: units[i].name, cat: units[i].cat, temp: v, action: a, sign }, at: new Date().toISOString() });
  }
  const jobs = [...document.querySelectorAll("[data-dcjob]")].filter(x => x.checked).map(x => x.dataset.dcjob);
  if (!rows.length && !jobs.length) return toast("Enter the temperatures or tick the cleaning done.", true);
  if (units.length && rows.length < units.length) { const miss = units.filter((u, i) => $("#fc_v" + i).value === "").map(u => u.name); if (!S.dc.warned) { S.dc.warned = true; return toast("No temperature for " + miss.join(", ") + ". Tap Save again to save without it.", true); } }
  D().foodLog.push(...rows);
  if (jobs.length) D().foodLog.push({ id: "f" + uid(), type: "cleanSched", bizId: curBiz().id, v: { date, time, sess, jobs, sign }, at: new Date().toISOString() });
  foodSet().signer = sign; persist(); closeSheet(); renderMain();
  toast((sess === "start" ? "Start" : "End") + " of day saved: " + rows.length + " temps" + (jobs.length ? ", " + jobs.length + " cleaning jobs" : ""));
}
/* Print pages laid out like the record book: title, business, month, ruled table with blank lines to fill. */
function flogPrintHtml(type, ym) {
  const f = FLOG[type], b = curBiz();
  const list = f.dated ? flogIn(type, ym) : flogIn(type);
  const monthTxt = ym ? new Date(ym + "-01T00:00:00").toLocaleDateString("en-AU", { month: "long", year: "numeric" }) : "";
  const css = '@page{size:A4 ' + (f.form ? "portrait" : "landscape") + ';margin:12mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#000;margin:0;font-size:10.5pt}.pg{page-break-after:always}.pg:last-child{page-break-after:auto}h1{font-size:16pt;margin:0 0 2mm;text-transform:uppercase;letter-spacing:.02em}.hd{display:flex;justify-content:space-between;border-bottom:1.5pt solid #000;padding-bottom:2mm;margin-bottom:3mm;font-size:10pt}table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{border:0.8pt solid #000;padding:1.6mm 1.4mm;text-align:left;vertical-align:top;word-wrap:break-word}th{background:#e9e9e9;font-size:9pt}td{height:8mm;font-size:9.5pt}.bad{font-weight:bold;text-decoration:underline}.ft{margin-top:3mm;font-size:8.5pt;display:flex;justify-content:space-between;gap:6mm}.tg{border:0.8pt solid #000;padding:2mm;margin-top:3mm;font-size:9pt}.form td{height:auto;padding:3mm}.form th{width:38%;background:#f2f2f2;font-size:10pt}.ck{display:inline-block;width:5.2mm;height:5.2mm;border:0.8pt solid #000;margin-right:1.2mm;text-align:center;line-height:5mm;font-size:8pt}';
  const head = '<h1>' + esc(f.title) + '</h1><div class="hd"><span><b>Business:</b> ' + esc(b.name) + (b.address ? " · " + esc(b.address) : "") + "</span><span>" + (monthTxt ? "<b>Month:</b> " + esc(monthTxt) : "") + "</span></div>";
  const foot = (pg, n) => '<div class="ft"><span>Eat Safe Brisbane food safety industry checklist, section ' + f.ref + "</span><span>Page " + pg + " of " + n + "</span></div>";
  if (f.form) {
    const e = list[list.length - 1] || { v: {} };
    return "<!doctype html><html><head><meta charset=utf-8><style>" + css + "</style></head><body><div class=pg>" + head + '<table class="form">' + f.cols.map(c => "<tr><th>" + esc(c.l) + "</th><td>" + esc(c.t === "date" ? (e.v[c.k] ? niceDate(e.v[c.k]) : "") : e.v[c.k] || "").replace(/\n/g, "<br>") + "</td></tr>").join("") + '</table><div class="tg">' + esc(f.note) + "</div>" + foot(1, 1) + "</div></body></html>";
  }
  const cols = f.cols.filter(c => c.w > 0);
  const jobNos = type === "cleanSched" ? (flogIn("cleanProg").map(j => j.v.no).filter(Boolean).length ? flogIn("cleanProg").map(j => String(j.v.no)) : Array.from({ length: 14 }, (_, i) => String(i + 1))) : [];
  const cell = (e, c) => {
    if (!e) return c.t === "jobs" ? jobNos.map(n => '<span class="ck">' + esc(n) + "</span>").join("") : "";
    const v = e.v[c.k];
    if (c.t === "date") return esc(v ? v.split("-").reverse().join("/") : "");
    if (c.t === "time") return esc(v ? niceTime(v) : "");
    if (c.t === "temp") { const st = tempCheck(e.v.cat || f.fixedCat, v); return v === "" || v == null ? "" : '<span class="' + (st === "bad" ? "bad" : "") + '">' + esc(v) + "°C</span>"; }
    if (c.t === "jobs") return jobNos.map(n => '<span class="ck">' + ((v || []).map(String).includes(n) ? "✓" : esc(n)) + "</span>").join("");
    return esc(v || "").replace(/\n/g, "<br>");
  };
  const per = f.rows || 20, pages = Math.max(1, Math.ceil(list.length / per));
  let html = "<!doctype html><html><head><meta charset=utf-8><style>" + css + "</style></head><body>";
  for (let p = 0; p < pages; p++) {
    const chunk = list.slice(p * per, p * per + per);
    html += '<div class="pg">' + head + "<table><colgroup>" + cols.map(c => '<col style="width:' + c.w + '%">').join("") + "</colgroup><thead><tr>" + cols.map(c => "<th>" + esc(c.l) + "</th>").join("") + "</tr></thead><tbody>";
    for (let r = 0; r < per; r++) html += "<tr>" + cols.map(c => "<td>" + cell(chunk[r], c) + "</td>").join("") + "</tr>";
    html += "</tbody></table>" + (f.targets ? '<div class="tg"><b>Target temperatures:</b> ' + esc(f.targets) + "</div>" : "") + (chunk.some(e => e && e.auto) ? '<div class="tg"><b>Note:</b> rows signed &ldquo;Auto-filled&rdquo; were filled in by the app from usual values, not recorded at a check. The signed paper logbook is the official record.</div>' : "") + foot(p + 1, pages) + "</div>";
  }
  return html + "</body></html>";
}
async function printFlog(type) {
  const f = FLOG[type], html = flogPrintHtml(type, f.dated ? S.flogMonth || todayStr().slice(0, 7) : "").replace("size:A4", prefs().paper === "letter" ? "size:letter" : "size:A4");
  const name = f.title + (f.dated ? " " + (S.flogMonth || todayStr().slice(0, 7)) : "");
  if (NATIVE) { const r = await nat("print", { html, name, landscape: !f.form, paper: prefs().paper || "a4" }); if (!r.ok) toast(r.error || "Couldn't print", true); return; }
  const w = window.open("", "_blank"); if (!w) { toast("Allow pop-ups to print", true); return; } w.document.write(html); w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
}
async function scheduleFoodReminders(force) {
  if (!NATIVE) return;
  const fs = foodSet(), old = D().foodRemIds || [];
  if (!fs.remind) { if (old.length) { await nat("cancel", { ids: old }); D().foodRemIds = []; fs.until = ""; persist(); } return; }
  if (!force && fs.until && fs.until >= addDays(todayStr(), 5)) return;
  if (old.length) await nat("cancel", { ids: old });
  const items = [];
  for (let i = 0; i < 14; i++) { const d = addDays(todayStr(), i); [fs.t1, fs.t2].filter(Boolean).forEach(t => { const when = new Date(d + "T" + t + ":00").getTime(); if (when > Date.now() + 60000) items.push({ id: "fs-" + d + "-" + t.replace(":", ""), when, title: t === fs.t1 ? "Start of day check" : "End of day check", text: "Record fridge and freezer temperatures and tick the cleaning done." }); }); }
  const r = await nat("notifyAt", { items });
  if (r.ok) { D().foodRemIds = items.map(x => x.id); fs.until = addDays(todayStr(), 13); persist(); }
}
document.addEventListener("click", async e => {
  const t = e.target.closest("button"); if (!t) return;
  const ds = t.dataset;
  if (ds.daycheck) { openDayCheck(ds.daycheck); return; }
  if (ds.flog) { S.flogMonth = todayStr().slice(0, 7); openFlogType(ds.flog); return; }
  if (ds.flognew) { openFlogEntry(ds.flognew, null); return; }
  if (ds.fopen) { const x = D().foodLog.find(y => y.id === ds.fopen); if (x) openFlogEntry(x.type, x); return; }
  if (ds.fmonth) { const [y, m] = S.flogMonth.split("-").map(Number); const d = new Date(y, m - 1 + Number(ds.fmonth), 1); S.flogMonth = d.getFullYear() + "-" + p2(d.getMonth() + 1); const fb = $("#flogBody"); if (fb) fb.innerHTML = viewFlogList(S.flogType); return; }
  if (ds.delfunit) { foodSet().units.splice(+ds.delfunit, 1); persist(); renderMain(); return; }
  switch (ds.act) {
    case "saveDayCheck": saveDayCheck(); break;
    case "dcAll": document.querySelectorAll("[data-dcjob]").forEach(x => x.checked = true); break;
    case "fSave": saveFlog(); break;
    case "fBack": openFlogType(S.fe.type); break;
    case "fDel": { if (!armed(t)) break; const ty = S.fe.type; D().foodLog = D().foodLog.filter(x => x.id !== S.fe.id); persist(); openFlogType(ty); renderMain(); break; }
    case "flogPrint": openExport("flog"); break;
    case "addFunit": foodSet().units.push({ name: "Fridge " + (foodSet().units.length + 1), cat: "cold" }); persist(); renderMain(); break;
  }
});
function onFoodField(e) {
  const el = e.target, v = el.type === "checkbox" ? el.checked : el.value, ds = el.dataset;
  if (ds.fe && S.fe) { S.fe.v[ds.fe] = v; if (ds.fe === "cat" || ds.fe.startsWith("temp")) feCheck(); return; }
  if (ds.fejob && S.fe) { const j = new Set((S.fe.v.jobs || []).map(String)); if (el.checked) j.add(ds.fejob); else j.delete(ds.fejob); S.fe.v.jobs = [...j].sort((a, b) => a - b); return; }
  if (ds.fc != null) { const u = foodSet().units[+ds.fc], st = tempCheck(u.cat, v), s = $("#fc_s" + ds.fc); if (s) s.innerHTML = st === "bad" ? '<span style="color:var(--bad);font-weight:700">Out of range — write the action.</span>' : st === "warn" ? '<span style="color:var(--warn);font-weight:700">Borderline</span>' : st === "ok" ? '<span style="color:var(--ok);font-weight:700">OK</span>' : ""; return; }
  if (ds.funit != null) { if (e.type !== "change") return; foodSet().units[+ds.funit][ds.f] = v; persist(); return; }
  if (ds.fset) { if (e.type !== "change") return; foodSet()[ds.fset] = v; persist(); scheduleFoodReminders(true); renderMain(); return; }
}
document.addEventListener("input", onFoodField);
document.addEventListener("change", onFoodField);

/* ================= the app's own AI (runs on this phone) ================= */
/* Exact numbers always come from the app's maths below; the AI only explains and talks them through. */
function unitsSold(b, pid, name, days) {
  const from = addDays(todayStr(), -days);
  let n = 0;
  D().invoices.forEach(i => { if (i.sample || i.status === "draft" || i.bizId !== b.id || i.date < from) return; i.lines.forEach(l => { if ((pid && l.pid === pid) || (!l.pid && l.name === name)) n += Number(l.qty) || 0; }); });
  return r2(n);
}
/* ---- specials: price check ---- */
function specialCheck(b, sp) {
  if (!sp || !sp.pid || sp.price === "" || sp.price == null) return null;
  const p = b.products.find(x => x.id === sp.pid); if (!p) return null;
  const ov = overheadRate(b), sale = { ...p, price: Number(sp.price) }, c = productCost(sale, b, ov), target = Number((b.cost || {}).target) || 30;
  if (!c.mat) return { level: "info", text: "Add the recipe for " + p.name + " (Reports → Profit & costs) so the app can check this special." };
  if (c.cost != null && c.profit < 0) return { level: "bad", text: "⚠️ Below cost: " + money(sp.price) + " loses " + money(-c.profit) + " on every " + p.name + " (cost " + money(c.cost) + " excl. GST)." };
  if (c.px < c.mat) return { level: "bad", text: "⚠️ Below ingredient cost: you lose money on every " + p.name + "." };
  if (c.margin != null && c.margin < target) return { level: "warn", text: "⚠️ Only " + c.margin + "% profit at " + money(sp.price) + " (you want " + target + "%). Profit per item " + money(c.profit) + "." };
  return { level: "ok", text: "✓ " + money(sp.price) + " still makes " + (c.margin != null ? c.margin + "% (" + money(c.profit) + " per item)" : "a profit over ingredients") + "." };
}
function specialWarnings(bizId) {
  const out = [];
  bizList().forEach(b => { if (bizId && b.id !== bizId) return; b.specials.forEach(sp => { if (!sp.active) return; const w = specialCheck(b, sp); if (w && (w.level === "bad" || w.level === "warn")) out.push({ b, sp, w }); }); });
  return out;
}
/* ---- sale ideas: which products to discount and by how much ---- */
function saleIdeas(b) {
  const ov = overheadRate(b), target = (Number((b.cost || {}).target) || 30) / 100, out = [];
  const sold = b.products.map(p => ({ p, n30: unitsSold(b, p.id, p.name, 30) }));
  const avg = sold.length ? sold.reduce((n, x) => n + x.n30, 0) / sold.length : 0;
  sold.forEach(({ p, n30 }) => {
    const c = productCost(p, b, ov); if (!c.mat || !c.px) return;
    const weekly = n30 / 4.3, overstock = p.track && Number(p.stock) > Math.max(10, weekly * 3), slow = avg > 0 && n30 < avg * 0.6;
    if (!overstock && !slow) return;
    // Lowest sale price that still covers full cost plus a small profit (5%), and one that keeps half the target profit.
    const den = r => 1 - (ov.rate || 0) - r;
    const floor = den(0.05) > 0 ? c.mat / den(0.05) : c.mat * 1.25, keep = den(target / 2) > 0 ? c.mat / den(target / 2) : floor;
    let salePx = Math.max(floor, Math.min(c.px * 0.85, keep));
    salePx = Math.floor(salePx * 10) / 10;
    if (salePx >= c.px - 0.05) return;
    const pct = Math.round((1 - salePx / c.px) * 100), sc = productCost({ ...p, price: b.gstRegistered && p.gst && b.gstMode !== "ex" ? salePx * (1 + (Number(b.gstRate) || 10) / 100) : salePx }, b, ov);
    const shelf = b.gstRegistered && p.gst && b.gstMode !== "ex" ? r2(salePx * (1 + (Number(b.gstRate) || 10) / 100)) : salePx;
    out.push({ p, why: overstock ? p.stock + " in stock (about " + Math.round(Number(p.stock) / Math.max(weekly, 0.5)) + " weeks' worth)" : "selling slowly (" + n30 + " in 30 days)", price: shelf, pct, profit: sc.profit, margin: sc.margin });
  });
  return out.sort((a, b) => b.pct - a.pct).slice(0, 6);
}
/* ---- overheads people often forget ---- */
const OVH_CHECK = [
  ["Rent & outgoings", ["rent"], /rent|lease|outgoing/i],
  ["Electricity & gas", ["power"], /agl|origin|energy|electric|gas/i],
  ["Water", ["water"], /water|urban utilities/i],
  ["Insurance (public liability, product, contents)", ["insurance"], /insur/i],
  ["Workers compensation (WorkCover Queensland)", [], /workcover|workers comp/i],
  ["Council food licence & permits", [], /licen|permit|council/i],
  ["Card / EFTPOS fees", ["fees"], /eftpos|square|tyro|zeller|merchant|stripe|card fee/i],
  ["Bank fees & accounting software", ["fees", "accounting"], /bank fee|xero|myob|quickbooks|account/i],
  ["Accountant / BAS agent", ["accounting"], /accountant|bas agent|tax agent/i],
  ["Phone & internet", ["phone"], /telstra|optus|vodafone|tpg|aussie broadband|internet/i],
  ["Repairs & equipment servicing", ["repairs", "equipment"], /repair|service|maint/i],
  ["Pest control", ["pest"], /pest/i],
  ["Cleaning products", ["cleaning"], /clean|chemical|sanitis/i],
  ["Waste removal", [], /waste|bin|rubbish|cleanaway|veolia/i],
  ["Packaging", ["packaging"], /bottle|cup|lid|label|bag|packag|container/i],
  ["Delivery, fuel & vehicle (rego, insurance, servicing)", ["fuel"], /fuel|bp|shell|ampol|caltex|rego|vehicle|car/i],
  ["Marketing & advertising", ["marketing"], /facebook|meta|google|ads|flyer|print|marketing/i],
  ["Staff training & uniforms", [], /training|uniform|ppe|course/i],
  ["Wastage & expired stock", [], /waste|expired|discard|spoil/i],
  ["Your own time (pay yourself)", [], null],
  ["Equipment wear (saving to replace fridges, machines)", ["equipment"], /equipment|fridge|freezer|machine/i]
];
function overheadChecklist(b) {
  const from = addDays(todayStr(), -365), ex = D().expenses.filter(e => e.bizId === b.id && e.date >= from);
  return OVH_CHECK.map(([name, cats, re]) => {
    let have = ex.some(e => cats.includes(e.cat) || (re && re.test((e.supplier || "") + " " + (e.desc || ""))));
    if (name.startsWith("Your own time")) have = Number((b.cost || {}).ownerWeekly) > 0;
    if (name.startsWith("Wastage")) have = have || D().stockLog.some(x => /used|wasted/i.test(x.why || ""));
    return { name, have, cat: cats[0] || "other" };
  });
}
/* ---- what the AI is told: a compact, exact summary of the business ---- */
function businessBrief(b) {
  const t = todayStr(), from90 = addDays(t, -90), ov = overheadRate(b), p90 = profitFor(from90, t, b.id), p30 = profitFor(addDays(t, -30), t, b.id);
  const L = [];
  L.push("BUSINESS: " + b.name + (b.tagline ? " — " + b.tagline : "") + ". " + (b.kind ? "Type of business: " + b.kind + ". " : "") + "Location: " + (b.address || "Australia") + ". Currency AUD. Today " + niceDate(t) + ".");
  L.push("GST registered: " + (b.gstRegistered ? "yes, prices " + (b.gstMode === "ex" ? "exclude" : "include") + " GST" : "no") + ". Payment terms " + b.terms + " days. Target profit per item " + ((b.cost || {}).target || 30) + "%.");
  L.push("PRODUCTS (price excl. GST | ingredients+packaging per unit | overhead share | total cost | profit per unit | margin | sold last 30 days | stock):");
  b.products.forEach(p => { const c = productCost(p, b, ov); L.push("- " + p.name + ": " + money(c.px) + " | " + (c.mat ? money(c.mat) : "recipe not entered") + " | " + (c.oh != null ? money(c.oh) : "?") + " | " + (c.cost != null && c.mat ? money(c.cost) : "?") + " | " + (c.profit != null && c.mat ? money(c.profit) : "?") + " | " + (c.margin != null && c.mat ? c.margin + "%" : "?") + " | " + unitsSold(b, p.id, p.name, 30) + " | " + (p.track ? p.stock : "not counted")); });
  L.push("OVERHEAD RATE: " + (ov.rate != null ? Math.round(ov.rate * 1000) / 10 + "% of sales (overheads " + money(ov.ovhM) + "/month ÷ sales " + money(ov.salesM) + "/month" + (ov.manual ? ", owner's own figures" : ", last 3 months") + ")" : "unknown: not enough sales/expense data"));
  L.push("LAST 30 DAYS: sales excl GST " + money(p30.sales) + ", ingredients/packaging " + money(p30.cogs) + ", overheads " + money(p30.ovh) + ", wages " + money(p30.wages) + ", super " + money(p30.super) + ", NET PROFIT " + money(p30.net) + ".");
  L.push("LAST 90 DAYS: sales " + money(p90.sales) + ", net profit " + money(p90.net) + ", " + p90.n + " invoices.");
  const cats = {}; D().expenses.filter(e => e.bizId === b.id && e.date >= from90).forEach(e => cats[catName(e.cat)] = (cats[catName(e.cat)] || 0) + exEx(e));
  L.push("EXPENSES LAST 90 DAYS (excl GST): " + (Object.keys(cats).length ? Object.entries(cats).sort((a, c) => c[1] - a[1]).map(([k, v]) => k + " " + money(v)).join(", ") : "none entered") + ".");
  const missing = overheadChecklist(b).filter(x => !x.have).map(x => x.name);
  if (missing.length) L.push("COSTS NOT YET COUNTED IN THE APP: " + missing.join("; ") + ".");
  const unpaid = D().invoices.filter(i => i.bizId === b.id && !i.sample && i.status === "sent"), over = unpaid.filter(i => i.due < t);
  L.push("CUSTOMERS: " + D().customers.filter(c => !c.sample).length + " customers. Unpaid invoices " + unpaid.length + " (" + money(unpaid.reduce((n, i) => n + Number(i.total || 0), 0)) + "), overdue " + over.length + " (" + money(over.reduce((n, i) => n + Number(i.total || 0), 0)) + ").");
  const top = {}; D().invoices.filter(i => i.bizId === b.id && !i.sample && i.status !== "draft" && i.date >= from90).forEach(i => { const n = custOf(i).name || "?"; top[n] = (top[n] || 0) + Number(i.total || 0); });
  const topL = Object.entries(top).sort((a, c) => c[1] - a[1]).slice(0, 5);
  if (topL.length) L.push("TOP CUSTOMERS 90 DAYS: " + topL.map(([n, v]) => n + " " + money(v)).join(", ") + ".");
  const staff = D().staff.filter(w => w.bizId === b.id && w.active !== false);
  L.push("STAFF: " + staff.length + (staff.length ? " (" + staff.map(w => w.name.split(" ")[0] + " " + money(w.rate) + "/hr").join(", ") + ")" : "") + ". Wages owing now " + money(payLines().filter(l => !l.paid && l.week < mondayOf(t) && staffOf(l.staffId) && staffOf(l.staffId).bizId === b.id).reduce((n, l) => n + l.net, 0)) + ".");
  const sp = b.specials.filter(x => x.active);
  if (sp.length) L.push("ACTIVE SPECIALS: " + sp.map(x => x.title + (x.detail ? " (" + x.detail + ")" : "") + (specialCheck(b, x) ? " → " + specialCheck(b, x).text : "")).join("; ") + ".");
  const ideas = saleIdeas(b);
  if (ideas.length) L.push("SALE IDEAS (worked out by the app): " + ideas.map(x => x.p.name + " " + x.pct + "% off → " + money(x.price) + " (" + x.why + "; still " + money(x.profit) + " profit each)").join("; ") + ".");
  const fdays = new Set(D().foodLog.filter(e => e.type === "temp" && e.v.date >= addDays(t, -6)).map(e => e.v.date)).size;
  L.push("FOOD SAFETY: temperature checks recorded on " + fdays + " of the last 7 days. Maintenance due soon: " + (maintDueSoon().map(m => m.name + " " + niceDate(m.next)).join(", ") || "none") + ".");
  L.push(patternBrief(b));
  const pcs = priceChanges(b.id, 120); if (pcs.length) L.push("SUPPLIER PRICE CHANGES (from scanned invoices): " + pcs.map(c => c.name + " at " + (c.supplier || "?") + " " + money(c.prev.unit) + " → " + money(c.last.unit) + " (" + (c.pct > 0 ? "+" : "") + c.pct + "%, " + c.last.date + ")" + (c.affected.length ? ", used in " + c.affected.map(a => a.p.name).join(", ") : "")).join("; ") + ".");
  return L.join("\n");
}
function aiSystem(b) {
  return "You are the business assistant inside the ShopMate AI app, talking to the owner of a small business in Australia. " +
    "Use ONLY the facts and numbers in the BUSINESS DATA below. The app has already done the maths: never recalculate or invent prices, costs or totals; quote them as given. " +
    "If something isn't in the data, say you don't have it and say where in the app to enter it. Keep answers short and practical: a few sentences or a short list. " +
    "You can use **bold** and short lists. " +
    "Use plain Australian English, dollars as $0.00. For tax, legal or employment rules, give general guidance and suggest checking with an accountant, the ATO, Fair Work or their local council.\n\n" + appGuide() + "\n\nBUSINESS DATA\n" + businessBrief(b);
}
/* ---- assistant screen ---- */
let aiCb = 0;
const aiPending = {};
window.onAiChunk = (id, text, done) => { const f = aiPending[id]; if (!f) return; if (text) f.chunk(text); if (done) { delete aiPending[id]; f.done(); } };
function aiCloud() { return (settings().ai || {}).provider !== "device"; }
function aiAskRaw(system, history, text, onChunk, temperature, opts) {
  return new Promise(res => {
    if (!NATIVE) { res({ ok: false, error: "The AI works in the ShopMate AI app on your phone." }); return; }
    const id = "ai" + (++aiCb); let full = "", err = "";
    aiPending[id] = { chunk: t => { if (t.startsWith("[[ERR]]")) err = t.slice(7); else { full += t; onChunk && onChunk(full); } }, done: () => res(err ? { ok: false, error: err, text: full } : { ok: true, text: full }) };
    const payload = JSON.stringify({ system, history, text, temperature: temperature == null ? 0.4 : temperature, attachDoc: !!(opts && opts.attachDoc), json: !!(opts && opts.json) });
    try { if (aiCloud()) window.GPNative.aiAskCloud(id, payload); else window.GPNative.aiAsk(id, payload); } catch (e) { delete aiPending[id]; res({ ok: false, error: String(e) }); }
  });
}
function aiStatus() {
  try {
    if (!NATIVE) return { state: "preview" };
    if (aiCloud()) { const c = JSON.parse(window.GPNative.aiCloudInfo()); return { state: c.hasKey ? "ready" : "nokey", cloud: true, model: c.model, loaded: true }; }
    return JSON.parse(window.GPNative.aiStatus());
  } catch (e) { return { state: "none" }; }
}
const AI_Q_GO = "How is the business going this month?", AI_Q_COSTS = "What costs am I missing in my overheads?", AI_Q_PROFIT = "How can I make more net profit?";
const AI_QUICK_BY = {
  maker: [AI_Q_GO, "What do I need to make next week?", "What should I put on sale, and how much?", AI_Q_PROFIT],
  cafe: [AI_Q_GO, "Which menu items make me the most profit?", "What should I put on special this week?", AI_Q_COSTS],
  grocery: [AI_Q_GO, "What stock should I reorder?", "What should I put on sale, and how much?", AI_Q_PROFIT],
  retail: [AI_Q_GO, "What stock should I reorder?", "What should I put on sale, and how much?", AI_Q_PROFIT],
  trade: [AI_Q_GO, "Which customers still owe me money?", "Are my quote prices right?", AI_Q_COSTS],
  salon: [AI_Q_GO, "Which services make me the most profit?", "How can I get more repeat clients?", AI_Q_COSTS],
  all: [AI_Q_GO, "Which customers still owe me money?", AI_Q_COSTS, AI_Q_PROFIT]
};
function aiQuick(b) { return AI_QUICK_BY[KIND_SET[b && b.kind] || "all"] || AI_QUICK_BY.all; }
function openAssistant(prefill) {
  if (!S.ai) S.ai = { msgs: [], busy: false };
  openSheet("ai", "✨ Business assistant", '<div id="aiBody"></div>', '<div style="display:flex;gap:8px;width:100%"><input id="aiIn" placeholder="Ask about your business…" style="flex:1;min-height:44px;border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--surface);font-size:16px" value="' + esc(prefill || "") + '"><button class="btn pri" type="button" data-act="aiSend" style="flex:none">Ask</button></div>');
  renderAi();
  clearInterval(S.aiPoll); S.aiPoll = setInterval(() => { if (!S.sheet || S.sheet.kind !== "ai") { clearInterval(S.aiPoll); return; } const st = aiStatus(); if (st.state !== (S.ai.lastState || "") || st.state === "downloading") renderAi(); }, 2000);
}
function renderAi() {
  const el = $("#aiBody"); if (!el) return;
  const st = aiStatus(); S.ai.lastState = st.state;
  const b = curBiz();
  let h = "";
  if (st.state === "nokey") {
    h += '<div class="card stack"><h3>Turn on the free Google AI</h3><p class="hint">The assistant uses Google\'s Gemini AI over the internet: nothing big to download, and quick, clever answers. It\'s free with a daily limit; you just need a free key from Google (2 minutes):</p>' +
      '<ol class="step-list"><li>Tap <b>Get my free key</b> and sign in with your Google account.</li><li>Tap <b>Create API key</b>, then copy it.</li><li>Paste it below and tap <b>Save</b>.</li></ol>' +
      '<button class="btn" type="button" data-act="aiGetKey">Get my free key</button><div class="field"><label for="ai_key">Your Google AI key</label><input id="ai_key" type="password" autocomplete="off" placeholder="Paste the key here"></div><button class="btn pri" type="button" data-act="aiSaveKey">Save</button><div id="aiKeyRes"></div>' +
      '<p class="hint">On the free plan, Google may use what you ask to improve its products, so the app sends a summary of the numbers rather than customer contact details. The key is kept only on this phone, never in backups.</p></div>' +
      '<p class="hint">Prefer it fully private and offline? <button class="btn sm" type="button" data-act="aiUseDevice" style="min-height:0;padding:2px 8px">Use the phone AI instead (1.6 GB download)</button></p>';
  }
  if (!st.cloud && st.state !== "ready" && st.state !== "preview") {
    const pct = st.total > 0 ? Math.floor(st.done / st.total * 100) : 0;
    h += '<div class="card stack"><h3>Your own AI, on this phone</h3><p class="hint">The assistant runs inside the app with no outside AI service. Your business data never leaves the phone. It needs a one-time download of about 1.6 GB (' + esc(st.model || "AI model") + '). After that it works offline.</p>' +
      (st.state === "downloading" || st.state === "paused" ? '<div class="meter" style="height:10px;border-radius:5px;background:var(--sunk);overflow:hidden"><i style="display:block;height:100%;width:' + pct + '%;background:var(--gold)"></i></div><p class="hint">' + (st.state === "paused" ? esc(st.error || "Paused") : "Downloading… " + pct + "% (" + (st.done / 1e9).toFixed(2) + " of " + ((st.total || 0) / 1e9).toFixed(2) + " GB)") + '. You can keep using the app.</p><button class="btn sm danger" type="button" data-act="aiDel">Cancel download</button>'
        : (st.state === "failed" ? '<p class="hint" style="color:var(--bad)">' + esc(st.error || "Download failed") + "</p>" : "") + '<button class="btn pri" type="button" data-act="aiDl" data-wifi="1">Download over Wi-Fi</button><button class="btn sm" type="button" data-act="aiDl" data-wifi="0">Download now (mobile data OK)</button>') +
      '</div><p class="hint">While it downloads, everything else works: cost per product, special warnings, sale ideas and reading invoices are done by the app itself.</p>';
  }
  h += S.ai.msgs.map(aiMsgHtml).join("");
    if (!S.ai.busy && (st.state === "ready" || st.state === "preview")) h += '<div class="featgrid" style="margin-top:18px">' + aiQuick(b).map((q, i) => '<button class="feat" type="button" data-aiq="' + esc(q) + '"><span class="feat-dot" style="background:' + MORE_COLOR_FALLBACK[i % MORE_COLOR_FALLBACK.length] + '"></span><span class="ft">' + esc(q) + '</span><span class="chev" aria-hidden="true">›</span></button>').join("") + "</div>";
  if (S.ai.busy) h += '<button class="btn sm" type="button" data-act="aiStop">Stop</button>';
  else if (S.ai.msgs.length) h += '<button class="btn sm" type="button" data-act="aiClear">New conversation</button>';
  if (st.state === "ready" && st.cloud) h += '<p class="hint" style="text-align:center">Google Gemini (free) · answers can be wrong; the app\'s own figures are exact. <button class="btn sm" type="button" data-act="aiChangeKey" style="min-height:0;padding:2px 8px">Change key</button></p>';
  else if (st.state === "ready") h += '<p class="hint" style="text-align:center">Phone AI (offline) · answers can be wrong; the app\'s own figures are exact. <button class="btn sm" type="button" data-act="aiDel" style="min-height:0;padding:2px 8px">Remove (free 1.6 GB)</button> <button class="btn sm" type="button" data-act="aiUseCloud" style="min-height:0;padding:2px 8px">Use Google AI</button></p>';
  if (!st.cloud && st.state !== "ready" && st.state !== "preview") h += '<p class="hint"><button class="btn sm" type="button" data-act="aiUseCloud" style="min-height:0;padding:2px 8px">Use the free Google AI instead (no download)</button></p>';
  el.innerHTML = h;
  const sb = $(".sheet-b"); if (sb) sb.scrollTop = sb.scrollHeight;
}
async function aiSend(q) {
  const inp = $("#aiIn"), text = (q || (inp ? inp.value : "")).trim(); if (!text || S.ai.busy) return;
  const st = aiStatus(); if (st.state !== "ready") { toast(st.cloud ? "Add your free Google AI key first (top of this screen)." : "Download the AI first (top of this screen).", true); return; }
  if (inp) inp.value = "";
  const hist = []; S.ai.msgs.filter(m => !m.err && m.text).slice(st.cloud ? -12 : -4).forEach(m => hist.push(m.text.slice(0, st.cloud ? 4000 : 700)));
  while (hist.length % 2) hist.shift();
  S.ai.msgs.push({ role: "user", text }); const ans = { role: "model", text: "" }; S.ai.msgs.push(ans); S.ai.busy = true; renderAi();
  if (!st.cloud && !st.loaded) { ans.text = "Starting the AI (a few seconds the first time)…"; renderAi(); ans.text = ""; }
  let last = 0;
  const r = await aiAskRaw(aiSystem(curBiz()), hist, text, full => { ans.text = full; if (Date.now() - last > 120) { last = Date.now(); renderAi(); } });
  S.ai.busy = false; if (!r.ok) ans.err = r.error; ans.text = (r.text || ans.text || "").trim(); renderAi();
}

/* ---- supplier invoices: read a photo or PDF and fill in the expense ---- */
const CAT_GUESS = [["ingredients", /milk|cream|sugar|saffron|flour|yoghurt|yogurt|mint|salt|fruit|nuts?|butter|egg|spice|cocoa|vanilla|honey|syrup|ingredient|produce/i], ["packaging", /bottle|cup|lid|label|bag|packag|container|tub|straw|carton|box/i], ["power", /agl|origin|energy|electric|gas/i], ["water", /water|urban utilities/i], ["rent", /rent|lease/i], ["insurance", /insur/i], ["phone", /telstra|optus|vodafone|tpg|internet|mobile plan/i], ["pest", /pest/i], ["cleaning", /clean|chemical|sanitis|detergent/i], ["fuel", /fuel|unleaded|diesel|bp |shell|ampol|caltex/i], ["marketing", /facebook|meta|google ads|advert|flyer|marketing/i], ["repairs", /repair|service call|maintenance|technician/i], ["equipment", /fridge|freezer|machine|equipment|blender/i], ["accounting", /account|xero|myob|bookkeep/i], ["fees", /fee|subscription|merchant/i]];
function moneyIn(s) { const m = String(s).match(/-?\$?\s?\d{1,3}(?:,\d{3})*(?:\.\d{2})|-?\$\s?\d+(?:\.\d{1,2})?/g); return m ? m.map(x => Number(x.replace(/[$,\s]/g, ""))).filter(n => !isNaN(n)) : []; }
function parseSupplierInvoice(text) {
  const lines = String(text || "").split(/\n/).map(l => l.trim()).filter(Boolean);
  const o = { supplier: "", date: "", total: 0, gst: null, items: [], abn: "", invNo: "" };
  const abn = text.match(/A\.?B\.?N\.?[:\s#]*((?:\d\s?){11})/i); if (abn) o.abn = abn[1].replace(/\s/g, "");
  const invM = String(text).match(/\b(?:invoice|inv)\.?\s*(?:no\.?|number|num|#)\s*[:#]?\s*([A-Z0-9][A-Z0-9\/-]*\d[A-Z0-9\/-]*)/i) || String(text).match(/\binvoice\s*[:#]\s*([A-Z0-9-]*\d[A-Z0-9-]*)/i);
  if (invM) o.invNo = invM[1];
  const skip = /^(tax\s*invoice|invoice|receipt|bill to|ship to|page|abn|phone|ph|tel|email|www|date|to:|from:)/i;
  o.supplier = (lines.find(l => !skip.test(l) && /[a-z]{3}/i.test(l) && !/^\d/.test(l) && l.length <= 50 && !moneyIn(l).length) || "").replace(/\s{2,}.*/, "");
  for (const l of lines) { const parts = l.split(/\s{2,}|\s(?=\d)/); for (const p of [l, ...parts]) { const d = parseDate(p.replace(/^(date|invoice date|issued)[:\s]*/i, "")); if (d) { o.date = d; break; } } if (o.date) break; const m = l.match(/(\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4}|\d{1,2}\s+[A-Za-z]{3,9}\s+\d{4}|\d{4}-\d{2}-\d{2})/); if (m) { const d = parseDate(m[1]); if (d) { o.date = d; break; } } }
  const totLines = lines.filter(l => /(total|amount due|balance due|amount payable|grand total|to pay)/i.test(l) && !/sub\s*-?total|total gst|gst total/i.test(l));
  const totVals = totLines.map(l => moneyIn(l)).flat().filter(n => n > 0);
  const allVals = lines.map(l => moneyIn(l)).flat().filter(n => n > 0 && n < 100000);
  o.total = totVals.length ? Math.max(...totVals) : allVals.length ? Math.max(...allVals) : 0;
  const gstLine = lines.find(l => /\bgst\b|\btax\b/i.test(l) && !/incl|inc\.|includes/i.test(l.replace(/total.*$/i, "")) && moneyIn(l).length) || lines.find(l => /\bgst\b/i.test(l) && moneyIn(l).length);
  if (gstLine) { const all = moneyIn(gstLine), v = all.filter(n => n > 0 && n <= o.total / 10.4 + 0.05); if (v.length) o.gst = Math.max(...v); else if (all.some(n => n === 0)) o.gst = 0; }
  if (o.gst == null && /includes?\s*gst|inc\.?\s*gst|gst\s*incl/i.test(text) && o.total) o.gst = r2(o.total / 11);
  lines.forEach(l => {
    if (/(total|gst|tax|subtotal|balance|amount due|change|cash|eftpos|card|visa|mastercard|rounding|abn|phone|date|invoice)/i.test(l)) return;
    const vals = moneyIn(l); if (!vals.length) return;
    const name = l.replace(/-?\$\s?\d[\d,]*(\.\d{1,2})?|-?\b\d[\d,]*\.\d{2}\b/g, " ").replace(/(?:^|\s)(?:x|×|qty:?)\s*\d+(?=\s|$)/gi, " ").replace(/\s\d{1,4}(?=\s*$)/, " ").replace(/\b(ea|each)\b/gi, "").replace(/\s{2,}/g, " ").trim();
    if (!/[a-z]{2}/i.test(name) || name.length > 60) return;
    const q = l.match(/(?:^|\s)(?:x|×)\s*(\d{1,4})(?=\s|$)/i) || l.match(/(?:^|\s)(\d{1,4})\s*(?:x|×|@|ea\b)/i) || l.match(/\bqty[:\s]*(\d{1,4})/i);
    o.items.push({ name, qty: q ? Number(q[1]) : null, amount: vals[vals.length - 1] });
  });
  o.items = o.items.slice(0, 20);
  const blob = o.supplier + " " + o.items.map(i => i.name).join(" ");
  o.cat = (CAT_GUESS.find(([, re]) => re.test(blob)) || ["ingredients"])[0];
  return o;
}
async function scanSupplierInvoice() {
  if (!NATIVE) { toast("Reading invoices works in the app on your phone.", true); return; }
  toast("Choose or take a photo of the invoice…");
  const r = await nat("scanDoc", {});
  if (!r.ok) { if (r.error !== "Cancelled") toast(r.error || "Couldn't read it", true); return; }
  const cloudReady = aiCloud() && aiStatus().state === "ready";
  if (!(r.text || "").trim() && !cloudReady) { toast(DESKTOP || WEB ? "On this device, invoices are read by the free Google AI. Tap ✨ Ask AI to add your key." : "No text found. Try a clearer, flat photo in good light.", true); return; }
  const o = parseSupplierInvoice(r.text);
  const desc = o.items.length ? o.items.map(i => i.name + (i.qty ? " ×" + i.qty : "") + " " + money(i.amount)).join("; ") : "";
  const dup = D().expenses.find(e => Math.abs(Number(e.amount) - o.total) < 0.01 && e.date === o.date && (e.supplier || "").toLowerCase() === o.supplier.toLowerCase());
  openExpense(null, { supplier: o.supplier, date: o.date || todayStr(), amount: o.total || "", hasGst: o.gst != null && o.gst > 0, gst: o.gst != null ? o.gst : "", cat: o.cat, desc: (o.invNo ? "Invoice " + o.invNo + (desc ? ": " : "") : "") + desc, method: "Bank transfer" });
  S.scan = { text: r.text, parsed: o }; if (S.ed && o.items && o.items.length) S.ed.items = o.items.map(i => ({ name: i.name, qty: i.qty || 1, amount: i.amount }));
  const box = document.createElement("div");
  box.innerHTML = '<div class="banner' + (dup ? " bad" : "") + '"><span>' + (dup ? "⚠️ This looks like an invoice you've already added (" + esc(niceDate(dup.date)) + ", " + money(dup.amount) + ")." : "Filled in from the invoice. <b>Check the amount, GST and date</b> before saving.") + '</span></div><div class="grid2"><button class="btn sm" type="button" data-act="scanAi">✨ Check with AI</button><button class="btn sm" type="button" data-act="scanText">Show what was read</button></div><div id="scanRaw"></div>';
  const first = $(".sheet-b .in"); if (first) first.prepend(box);
  if (cloudReady) scanWithAi();
}
async function scanWithAi() {
  const st = aiStatus();
  if (st.state !== "ready") { toast(st.cloud ? "Add your free Google AI key first: tap ✨ Ask AI." : "Download the AI first: tap ✨ Ask AI.", true); return; }
  const btn = $('[data-act="scanAi"]'); if (btn) { btn.disabled = true; btn.textContent = st.cloud ? "AI is reading the invoice…" : "Reading… (up to a minute)"; }
  const sys = "You read supplier invoices and receipts for a small Australian food business. Reply with ONLY one JSON object, no other text: {\"supplier\":string,\"date\":\"YYYY-MM-DD\",\"total\":number,\"gst\":number,\"items\":[{\"name\":string,\"qty\":number,\"amount\":number}],\"category\":one of [" + EXCATS.map(c => '"' + c[0] + '"').join(",") + "]}. total is the final amount paid including GST. Use 0 for gst if none is shown. Dates are Australian (day/month/year).";
  const r = st.cloud ? await aiAskRaw(sys, [], "Read the attached supplier invoice or receipt." + (S.scan.text ? "\nText read by the phone (may have mistakes):\n" + S.scan.text.slice(0, 6000) : ""), null, 0.1, { attachDoc: true, json: true })
    : await aiAskRaw(sys, [], "INVOICE TEXT:\n" + S.scan.text.slice(0, 5000), null, 0.1);
  if (btn) { btn.disabled = false; btn.textContent = "✨ Check with AI"; }
  if (!r.ok) { toast(r.error || "The AI couldn't read it", true); return; }
  let j; try { j = JSON.parse((r.text.match(/\{[\s\S]*\}/) || [""])[0]); } catch (e) { toast("The AI's answer couldn't be used. The app's own reading is still filled in.", true); return; }
  const set = (id, k, v) => { const el = $(id); if (el && v != null && v !== "") { el.value = v; S.ed[k] = v; } };
  if (j.supplier) set("#x_sup", "supplier", String(j.supplier).slice(0, 60));
  if (j.date && parseDate(j.date)) set("#x_date", "date", parseDate(j.date));
  if (Number(j.total) > 0) set("#x_amt", "amount", r2(j.total));
  if (Array.isArray(j.items) && j.items.length && S.ed) S.ed.items = j.items.map(i => ({ name: String(i.name || ""), qty: Number(i.qty) || 1, amount: Number(i.amount) || 0 })).filter(i => i.name && i.amount > 0);
  if (j.gst != null && !isNaN(Number(j.gst))) { set("#x_gst", "gst", r2(j.gst)); const cb = document.querySelector("[data-x=hasGst]"); if (cb) { cb.checked = Number(j.gst) > 0; S.ed.hasGst = cb.checked; const gb = $("#x_gstbox"); if (gb) gb.hidden = !cb.checked; } }
  if (EXCATS.some(c => c[0] === j.category)) set("#x_cat", "cat", j.category);
  if (Array.isArray(j.items) && j.items.length) set("#x_desc", "desc", j.items.slice(0, 20).map(i => (i.name || "") + (i.qty ? " ×" + i.qty : "") + (i.amount ? " " + money(i.amount) : "")).join("; "));
  if (st.cloud) { const bb = document.querySelector(".sheet-b .banner span"); if (bb && !/already/.test(bb.textContent)) bb.innerHTML = "✨ Read by AI from the invoice. <b>Check the amount, GST and date</b> before saving."; }
  if (Number(j.total) > 0 && S.scan.parsed.total && Math.abs(Number(j.total) - S.scan.parsed.total) > 0.01) toast("The AI read the total as " + money(j.total) + " and the app read " + money(S.scan.parsed.total) + ". Check the invoice.", true);
  else toast("Checked with AI. Review and save.");
}

/* ================= supplier orders ================= */
const supInView = () => D().suppliers.filter(x => S.data.activeBiz === "all" || x.bizId === S.data.activeBiz).sort((a, b) => a.name.localeCompare(b.name));
const ordInView = () => D().orders.filter(x => S.data.activeBiz === "all" || x.bizId === S.data.activeBiz).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
const ordTotal = o => r2((o.items || []).reduce((n, i) => n + (Number(i.qty) || 0) * (Number(i.price) || 0), 0));
function viewOrders() {
  const sups = supInView(), ords = ordInView();
  let h = '<div class="grid2" style="margin-bottom:10px"><button class="btn pri" type="button" data-act="newOrder"' + (sups.length ? "" : " disabled") + '>＋ New order</button><button class="btn" type="button" data-act="newSupplier">＋ Supplier</button></div>';
  if (!sups.length) h += '<div class="empty"><h3>Add your suppliers</h3>Add who you buy from, with their email or mobile and the items you usually order. Then send orders in a couple of taps.</div>';
  else h += '<div class="sec"><h2>Suppliers</h2></div><div class="list">' + sups.map(s => '<button class="row" type="button" data-open-sup="' + esc(s.id) + '"><div class="main"><div class="t">' + esc(s.name) + '</div><div class="sub">' + esc([s.phone, s.email, (s.items || []).length + " items"].filter(Boolean).join(" · ")) + '</div></div><span class="hint">Edit</span></button>').join("") + "</div>";
  if (ords.length) h += '<div class="sec"><h2>Orders</h2></div><div class="list">' + ords.slice(0, 40).map(o => { const s = D().suppliers.find(x => x.id === o.supId) || {}; return '<button class="row" type="button" data-open-ord="' + esc(o.id) + '"><div class="main"><div class="t">' + esc(s.name || "Supplier") + " · " + esc(o.number) + '</div><div class="sub">' + esc(niceDate(o.date) + (o.wanted ? " · wanted " + niceDate(o.wanted) : "") + " · " + (o.items || []).length + " items") + '</div></div><div class="amt">' + (ordTotal(o) ? '<b class="num">' + money(ordTotal(o)) + "</b>" : "") + '<span class="pill ' + (o.status === "received" ? "p-paid" : o.status === "sent" ? "p-due" : "p-draft") + '">' + (o.status === "received" ? "Received" : o.status === "sent" ? "Sent" : "Not sent") + "</span></div></button>"; }).join("") + "</div>";
  return h;
}
function openSupplier(sp) {
  const d = sp ? clone(sp) : { id: null, bizId: curBiz().id, name: "", contact: "", phone: "", email: "", notes: "", items: [] };
  if (!d.items.length) d.items.push({ name: "", unit: "", price: "" });
  S.sud = d; renderSupplier();
}
function renderSupplier() {
  const d = S.sud, keep = $(".sheet-b") ? $(".sheet-b").scrollTop : 0;
  const f = (k, l, t, ph) => '<div class="field"><label for="su_' + k + '">' + l + '</label><input id="su_' + k + '" data-su="' + k + '" type="' + (t || "text") + '" value="' + esc(d[k]) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : "") + "></div>";
  const body = '<div class="card stack">' + f("name", "Supplier", "text", "e.g. Brisbane Dairy Supplies") + f("contact", "Contact person") + '<div class="grid2">' + f("phone", "Mobile (for text orders)", "tel") + f("email", "Email (for emailed orders)", "email") + "</div>" + '<div class="field"><label for="su_notes">Notes (delivery days, account no.)</label><textarea id="su_notes" data-su="notes" style="min-height:60px">' + esc(d.notes) + "</textarea></div>" +
    (multiBiz() ? '<div class="field"><label for="su_biz">Business</label><select id="su_biz" data-su="bizId">' + bizList().map(b => '<option value="' + esc(b.id) + '"' + (b.id === d.bizId ? " selected" : "") + ">" + esc(b.name) + "</option>").join("") + "</select></div>" : "") + "</div>" +
    '<div class="card stack"><h3>Items I order from them</h3>' + d.items.map((it, i) => '<div class="prod" style="grid-template-columns:1fr 70px 80px auto"><input type="text" aria-label="Item" data-sui="' + i + '" data-f="name" value="' + esc(it.name) + '" placeholder="e.g. Full cream milk 2 L"><input type="text" aria-label="Unit" data-sui="' + i + '" data-f="unit" value="' + esc(it.unit) + '" placeholder="each"><input type="number" inputmode="decimal" step="0.01" aria-label="Price" data-sui="' + i + '" data-f="price" value="' + esc(it.price) + '" placeholder="$"><button class="iconbtn" type="button" aria-label="Remove" data-delsui="' + i + '">✕</button></div>').join("") + '<button class="btn sm" type="button" data-act="addSui">＋ Add item</button><p class="hint">Price is optional; it gives an estimated order total.</p></div>';
  openSheet("supplier", d.id ? d.name : "New supplier", body, (d.id ? '<button class="btn danger" type="button" data-act="delSupplier">Delete</button>' : '<button class="btn" type="button" data-act="close">Cancel</button>') + '<button class="btn pri" type="button" data-act="saveSupplier">Save</button>');
  const sb = $(".sheet-b"); if (sb) sb.scrollTop = keep;
}
function saveSupplier() {
  const d = clone(S.sud); if (!(d.name || "").trim()) return toast("Add the supplier's name.", true);
  d.name = d.name.trim(); d.items = d.items.filter(i => (i.name || "").trim()).map(i => ({ name: i.name.trim(), unit: (i.unit || "").trim(), price: i.price === "" ? "" : r2(i.price) }));
  if (!d.id) { d.id = "su" + uid(); D().suppliers.push(d); } else { const i = D().suppliers.findIndex(x => x.id === d.id); D().suppliers[i] = d; }
  persist(); closeSheet(); renderMain(); toast("Supplier saved");
}
function openOrder(o, preset) {
  const sups = supInView(); if (!sups.length) return toast("Add a supplier first.", true);
  const d = o ? clone(o) : { id: null, supId: (preset && preset.supId) || sups[0].id, bizId: curBiz().id, date: todayStr(), wanted: addDays(todayStr(), 1), note: "", items: [], status: "draft" };
  if (!o && preset && preset.items) d.items = preset.items;
  S.od = d; renderOrder();
}
function renderOrder() {
  const d = S.od, sup = D().suppliers.find(x => x.id === d.supId) || { items: [] }, keep = $(".sheet-b") ? $(".sheet-b").scrollTop : 0;
  const qtyOf = name => { const it = d.items.find(i => i.name === name); return it ? it.qty : ""; };
  const extra = d.items.filter(i => !(sup.items || []).some(s => s.name === i.name));
  const body = '<div class="card stack"><div class="field"><label for="or_sup">Supplier</label><select id="or_sup" data-or="supId"' + (d.status !== "draft" ? " disabled" : "") + ">" + supInView().map(s => '<option value="' + esc(s.id) + '"' + (s.id === d.supId ? " selected" : "") + ">" + esc(s.name) + "</option>").join("") + '</select></div><div class="grid2"><div class="field"><label for="or_date">Order date</label><input id="or_date" type="date" data-or="date" value="' + esc(d.date) + '"></div><div class="field"><label for="or_w">Deliver by</label><input id="or_w" type="date" data-or="wanted" value="' + esc(d.wanted) + '"></div></div></div>' +
    '<div class="card stack"><h3>What to order</h3>' + ((sup.items || []).length ? (sup.items || []).map((it, i) => '<div class="stockrow" style="grid-template-columns:1fr auto;padding:6px 0"><div><b>' + esc(it.name) + '</b><div class="hint">' + esc([it.unit, it.price !== "" && it.price != null ? money(it.price) : ""].filter(Boolean).join(" · ")) + '</div></div><div class="step"><button type="button" data-oq="' + i + '" data-dir="-1" aria-label="Less">−</button><input type="number" inputmode="decimal" aria-label="Quantity" data-oqty="' + i + '" value="' + esc(qtyOf(it.name)) + '" placeholder="0"><button type="button" data-oq="' + i + '" data-dir="1" aria-label="More">+</button></div></div>').join("") : '<p class="hint">This supplier has no saved items yet. Add them on the supplier, or type below.</p>') +
    extra.map((it, i) => '<div class="prod" style="grid-template-columns:1fr 70px auto"><input type="text" aria-label="Item" data-oex="' + d.items.indexOf(it) + '" data-f="name" value="' + esc(it.name) + '" placeholder="Other item"><input type="number" inputmode="decimal" aria-label="Qty" data-oex="' + d.items.indexOf(it) + '" data-f="qty" value="' + esc(it.qty) + '" placeholder="Qty"><button class="iconbtn" type="button" aria-label="Remove" data-deloex="' + d.items.indexOf(it) + '">✕</button></div>').join("") +
    '<button class="btn sm" type="button" data-act="addOex">＋ Other item</button><div class="totals" id="orTot"></div></div>' +
    '<div class="card stack"><div class="field"><label for="or_note">Note to supplier</label><textarea id="or_note" data-or="note" style="min-height:60px" placeholder="e.g. Please deliver before 8am, back door">' + esc(d.note) + "</textarea></div></div><div id=\"orRes\"></div>";
  const foot = d.status === "draft" ? (d.id ? '<button class="btn danger" type="button" data-act="delOrder">Delete</button>' : '<button class="btn" type="button" data-act="close">Cancel</button>') + '<button class="btn pri" type="button" data-act="sendOrder">Send order</button>'
    : '<button class="btn" type="button" data-act="orderAgain">Order again</button>' + (d.status === "received" ? "" : '<button class="btn pri" type="button" data-act="orderReceived">Received</button>');
  openSheet("order", d.number ? "Order " + d.number : "New order", body, foot);
  const sb = $(".sheet-b"); if (sb) sb.scrollTop = keep;
  orderTotal();
}
function orderTotal() {
  const d = S.od, el = $("#orTot"); if (!el || !d) return;
  const sup = D().suppliers.find(x => x.id === d.supId) || { items: [] };
  d.items.forEach(i => { const s = (sup.items || []).find(x => x.name === i.name); if (s && i.price == null) i.price = s.price; });
  const n = d.items.filter(i => Number(i.qty) > 0).length, t = ordTotal(d);
  el.innerHTML = '<div class="big"><span>' + n + " item" + (n === 1 ? "" : "s") + "</span><span class=\"num\">" + (t ? "about " + money(t) : "") + "</span></div>";
}
function orderPdf(o) {
  const b = bizById(o.bizId), s = D().suppliers.find(x => x.id === o.supId) || {};
  const priced = o.items.some(i => Number(i.price) > 0);
  return { title: "PURCHASE ORDER", number: o.number, accent: b.color || "", logo: b.logo || "", toLabel: "SUPPLIER", dateLabel: "Order date", dateText: niceDate(o.date), dueLabel: "Deliver by", dueText: o.wanted ? niceDate(o.wanted) : "",
    business: { name: b.name, tagline: b.tagline, abn: b.abn, phone: b.phone, email: b.email, address: b.address }, customer: { name: s.name || "", phone: s.phone || "", email: s.email || "", address: s.contact ? "Attn: " + s.contact : "" },
    cols: ["ITEM", "QTY", "UNIT", priced ? "EST." : ""], lines: o.items.filter(i => Number(i.qty) > 0).map(i => ({ name: i.name, qty: String(i.qty), price: i.unit || ((s.items || []).find(x => x.name === i.name) || {}).unit || "", amount: priced && Number(i.price) > 0 ? money(i.qty * i.price) : "" })),
    totals: priced ? [["Estimated total", money(ordTotal(o)), true]] : [], gstText: "", bankTitle: "Deliver to", bank: [b.name, b.address, b.phone].filter(Boolean), specials: [], note: o.note || "", footer: [b.name, b.phone, b.email].filter(Boolean).join("   |   ") };
}
async function sendOrder() {
  const d = S.od; d.items = d.items.filter(i => (i.name || "").trim() && Number(i.qty) > 0);
  if (!d.items.length) return toast("Add at least one item with a quantity.", true);
  const s = D().suppliers.find(x => x.id === d.supId), b = bizById(d.bizId);
  if (!s.phone && !(s.email && hasLink())) return toast("Add the supplier's mobile, or their email (needs the Google link).", true);
  if (!d.id) { d.id = "o" + uid(); d.createdAt = new Date().toISOString(); D().orders.push(d); }
  if (!d.number) { D().settings.orderNo = (Number(D().settings.orderNo) || 0) + 1; d.number = "PO-" + pad(D().settings.orderNo); }
  const lines = d.items.map(i => "- " + i.name + " × " + i.qty + (i.unit ? " " + i.unit : "")).join("\n");
  const text = "Hi " + firstName(s.contact || s.name) + ", order " + d.number + " from " + b.name + ":\n" + lines + (d.wanted ? "\nPlease deliver by " + niceDate(d.wanted) + "." : "") + (d.note ? "\n" + d.note : "") + "\nThanks, " + b.name + (b.phone ? " " + b.phone : "");
  const btn = $('[data-act="sendOrder"]'); if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }
  const res = await nat("send", { link: link(), pdf: orderPdf(d), filename: (b.name + " order " + d.number).replace(/[^\w\- ]+/g, "") + ".pdf", fromName: b.name, replyTo: b.email, folder: (b.name || "Business") + " orders", smsLink: false,
    email: s.email && hasLink() ? { to: s.email, subject: "Order " + d.number + " from " + b.name, body: text + "\n\nThe order is attached as a PDF." } : null, sms: s.phone ? { phone: s.phone, text } : null });
  const ok = (res.sms && res.sms.ok) || (res.email && res.email.ok);
  if (btn) { btn.disabled = false; btn.textContent = "Send order"; }
  const el = $("#orRes"); if (el) el.innerHTML = '<div class="card res">' + (s.phone ? '<div><span class="' + (res.sms && res.sms.ok ? "ok" : "no") + '">' + (res.sms && res.sms.ok ? "✓" : "✕") + "</span><span>Text " + esc(res.sms && res.sms.ok ? "sent to " + s.phone : (res.sms && res.sms.error) || res.error || "not sent") + "</span></div>" : "") + (s.email && hasLink() ? '<div><span class="' + (res.email && res.email.ok ? "ok" : "no") + '">' + (res.email && res.email.ok ? "✓" : "✕") + "</span><span>Email " + esc(res.email && res.email.ok ? "sent to " + s.email : (res.email && res.email.error) || res.error || "not sent") + "</span></div>" : "") + "</div>";
  if (!ok) { persist(); return; }
  d.status = "sent"; d.sentAt = new Date().toISOString(); persist(); renderMain(); toast("Order " + d.number + " sent");
  setTimeout(() => { if (S.sheet && S.sheet.kind === "order") renderOrder(); }, 1500);
}
function orderReceived() {
  const d = S.od, s = D().suppliers.find(x => x.id === d.supId) || {};
  d.status = "received"; d.receivedAt = new Date().toISOString();
  const i = D().orders.findIndex(x => x.id === d.id); if (i >= 0) D().orders[i] = clone(d);
  persist(); closeSheet(); renderMain();
  openExpense(null, { supplier: s.name, date: todayStr(), cat: "ingredients", amount: ordTotal(d) || "", hasGst: true, desc: "Order " + d.number + ": " + d.items.map(x => x.name + " ×" + x.qty).join("; "), method: "Bank transfer", bizId: d.bizId });
  const box = document.createElement("div"); box.innerHTML = '<div class="banner"><span>Order received. Add it as an expense now, or tap <b>📷</b> to read the supplier\'s invoice instead.</span><button class="btn sm" type="button" data-act="scanInv">📷</button></div>';
  const first = $(".sheet-b .in"); if (first) first.prepend(box);
}
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  const ds = t.dataset;
  if (ds.openSup) { openSupplier(D().suppliers.find(x => x.id === ds.openSup)); return; }
  if (ds.openOrd) { openOrder(D().orders.find(x => x.id === ds.openOrd)); return; }
  if (ds.delsui) { S.sud.items.splice(+ds.delsui, 1); renderSupplier(); return; }
  if (ds.deloex) { S.od.items.splice(+ds.deloex, 1); renderOrder(); return; }
  if (ds.oq) { const sup = D().suppliers.find(x => x.id === S.od.supId), it = sup.items[+ds.oq]; let o = S.od.items.find(i => i.name === it.name); if (!o) { o = { name: it.name, unit: it.unit, price: it.price, qty: 0 }; S.od.items.push(o); } o.qty = Math.max(0, (Number(o.qty) || 0) + Number(ds.dir)); const inp = document.querySelector('[data-oqty="' + ds.oq + '"]'); if (inp) inp.value = o.qty || ""; orderTotal(); return; }
  if (ds.orderLow) { const [bid, pi] = ds.orderLow.split("|"), p = bizById(bid).products[+pi]; const sup = D().suppliers.find(s => (s.items || []).some(i => i.name.toLowerCase().includes(p.name.toLowerCase().split(" ")[0]))) || supInView()[0]; if (!sup) { toast("Add a supplier first (Reports → Orders).", true); return; } openOrder(null, { supId: sup.id, items: [{ name: p.name, qty: Math.max(1, Math.round((Number(p.low) || 5) * 2 - Number(p.stock || 0))) }] }); return; }
  switch (ds.act) {
    case "newSupplier": openSupplier(null); break;
    case "saveSupplier": saveSupplier(); break;
    case "delSupplier": { if (D().orders.some(o => o.supId === S.sud.id)) { toast("This supplier has orders, so it stays for your records.", true); break; } if (!armed(t)) break; D().suppliers = D().suppliers.filter(x => x.id !== S.sud.id); persist(); closeSheet(); renderMain(); break; }
    case "addSui": S.sud.items.push({ name: "", unit: "", price: "" }); renderSupplier(); break;
    case "newOrder": openOrder(null); break;
    case "addOex": S.od.items.push({ name: "", qty: 1 }); renderOrder(); break;
    case "sendOrder": sendOrder(); break;
    case "delOrder": { if (!armed(t)) break; D().orders = D().orders.filter(x => x.id !== S.od.id); persist(); closeSheet(); renderMain(); break; }
    case "orderAgain": { const o = S.od; openOrder(null, { supId: o.supId, items: clone(o.items) }); break; }
    case "orderReceived": orderReceived(); break;
  }
});
function onOrderField(e) {
  const el = e.target, v = el.value, ds = el.dataset;
  if (ds.su && S.sud) { S.sud[ds.su] = v; return; }
  if (ds.sui && S.sud) { S.sud.items[+ds.sui][ds.f] = v; return; }
  if (ds.or && S.od) { S.od[ds.or] = v; if (ds.or === "supId" && e.type === "change") { S.od.items = []; renderOrder(); } return; }
  if (ds.oqty != null && S.od) { const sup = D().suppliers.find(x => x.id === S.od.supId), it = sup.items[+ds.oqty]; let o = S.od.items.find(i => i.name === it.name); if (!o) { o = { name: it.name, unit: it.unit, price: it.price, qty: 0 }; S.od.items.push(o); } o.qty = v === "" ? 0 : Number(v); orderTotal(); return; }
  if (ds.oex && S.od) { S.od.items[+ds.oex][ds.f] = ds.f === "qty" ? Number(v) : v; orderTotal(); return; }
}
document.addEventListener("input", onOrderField);
document.addEventListener("change", onOrderField);

/* ================= marketing: ads, Facebook Page, sharing ================= */
const AD_TEMPLATES = [["burst", "Sale burst"], ["bold", "Bold special"], ["neon", "Neon"], ["split", "Split"], ["poster", "Poster"], ["photo", "Full photo"], ["clean", "Clean & simple"]];
/* Backgrounds: [key, name, colour A, colour B, text colour, accent] */
const AD_BGS = [["brand", "Your colour", "", "", "", ""], ["hot", "Hot", "#FF2E2E", "#FF8A00", "#FFFFFF", "#FFE14D"], ["sunset", "Sunset", "#FF5F6D", "#FFC371", "#FFFFFF", "#2B1440"], ["berry", "Berry", "#B0005E", "#FF4F8B", "#FFFFFF", "#FFD23F"], ["ocean", "Ocean", "#0047FF", "#00C2FF", "#FFFFFF", "#FFE14D"], ["mint", "Fresh mint", "#00A37F", "#3EE0B5", "#FFFFFF", "#FFF15C"], ["midnight", "Midnight", "#0F1226", "#3A2370", "#FFFFFF", "#F6C24A"], ["blackgold", "Black & gold", "#0B0B0B", "#2A2318", "#F6C24A", "#F6C24A"], ["cream", "Cream", "#FFF6E6", "#FCE1B4", "#1C2230", "#E9A21C"]];
function adPal(d, b) {
  const x = AD_BGS.find(z => z[0] === (d.bg || "brand")) || AD_BGS[0];
  if (x[0] === "brand") { const c = b.color || "#E3A21A", ink = inkOn(c); return { a: shade(c, .25), b: shade(c, -.28), ink, accent: ink === "#FFFFFF" ? "#FFE14D" : "#1C2230", base: c }; }
  return { a: x[2], b: x[3], ink: x[4], accent: x[5], base: x[2] };
}
const AD_FORMATS = [["square", "Square post (Facebook, Instagram)", 1080, 1080], ["story", "Story (tall)", 1080, 1920]];
function fbInfo() { try { return NATIVE ? JSON.parse(window.GPNative.fbInfo()) : { connected: false }; } catch (e) { return { connected: false }; } }
function viewMarketing() {
  const fb = fbInfo(), ads = D().ads.filter(a => S.data.activeBiz === "all" || a.bizId === S.data.activeBiz).slice().reverse();
  let h = '<div class="moregrid" style="margin-bottom:14px"><button class="tile" type="button" data-act="newAd">' + icon("megaphone") + "<b>Create an ad</b><span>Picture + caption for Facebook, Instagram, WhatsApp</span></button>" +
    '<button class="tile" type="button" data-act="openBroadcast">' + icon("people") + "<b>Text your customers</b><span>Specials to everyone or a group</span></button></div>";
  h += '<div class="sec"><h2>Your ads</h2><small>' + ads.length + " saved</small></div>" + (ads.length ? '<div class="adgrid" style="margin-bottom:14px">' + ads.slice(0, 40).map(a => '<button class="adcard" type="button" data-view-ad="' + esc(a.id) + '">' + (a.thumb ? '<img src="' + esc(a.thumb) + '" alt="">' : "") + "<b>" + esc(a.headline || "Ad") + "</b><span>" + esc((a.posted || []).length ? "Sent: " + [...new Set(a.posted.map(p => p.where.replace(/:.*/, "")))].join(", ") : "Not sent yet") + "</span></button>").join("") + "</div>" : '<div class="empty" style="margin-bottom:14px">Ads you make are kept here, so you can post them again or save them to your phone.</div>');
  h += '<div class="card stack"><h3>Facebook &amp; Instagram</h3>' + (fb.connected ? '<p class="hint">Facebook Page: <b>' + esc(fb.pageName) + "</b> ✓<br>Instagram: " + (fb.igUser ? "<b>@" + esc(fb.igUser) + "</b> ✓" : "not linked yet: in the Instagram app switch to a Business or Creator account and connect it to this Facebook Page, then disconnect and connect again here.") + '</p><button class="btn sm danger" type="button" data-act="fbForget">Disconnect</button>'
    : '<p class="hint">Without setup: make an ad and tap <b>Facebook</b> or <b>Instagram</b> to share it through the app. In the Facebook app choose to post as your Page. The caption is copied, so just paste it.</p><details><summary class="hint" style="cursor:pointer">Post straight to the Page from this app (advanced, one-time setup)</summary><div class="stack" style="margin-top:8px"><ol class="step-list"><li>Open <b>Graph API Explorer</b> (button below) and log in with the Facebook account that manages your Page.</li><li>Create or pick an app, then under <b>Permissions</b> add <code>pages_manage_posts</code>, <code>pages_read_engagement</code>, <code>pages_show_list</code>, <code>business_management</code>, and for Instagram <code>instagram_basic</code> and <code>instagram_content_publish</code>. Tap <b>Generate Access Token</b>.</li><li>In <b>User or Page</b>, choose your Page. Copy the <b>Page access token</b>.</li><li>Find your <b>Page ID</b>: on Facebook, your Page → About → Page transparency.</li><li>Paste both below and tap Connect.</li></ol><button class="btn sm" type="button" data-act="fbExplorer">Open Graph API Explorer</button><div class="field"><label for="fb_page">Page ID</label><input id="fb_page" inputmode="numeric"></div><div class="field"><label for="fb_tok">Page access token</label><input id="fb_tok" type="password" autocomplete="off"></div><button class="btn pri" type="button" data-act="fbConnect">Connect</button><p class="hint">Tokens made this way can expire. If posting stops working, connect again. The token stays only on this phone.</p></div></details>') + "</div>";
  const wg = D().waGroups;
  h += '<div class="card stack" style="margin-top:10px"><h3>WhatsApp groups</h3><p class="hint">Save the groups you post to. When you send an ad, pick the group here and WhatsApp opens with the picture and caption ready: tap the group (it\'s at the top of your chats) and Send. WhatsApp doesn\'t let any app post to a group by itself.</p>' +
    (wg.length ? wg.map((g, i) => '<div class="kv"><span><b>' + esc(g.name) + '</b><br><span class="hint">' + esc(g.last ? "Last sent " + niceDT(g.last) + (g.lastWhat ? ": " + g.lastWhat : "") : "Nothing sent yet") + '</span></span><button class="iconbtn" type="button" aria-label="Remove ' + esc(g.name) + '" data-delwa="' + i + '">✕</button></div>').join("") : "") +
    '<div style="display:flex;gap:8px"><input id="wa_new" placeholder="Group name, e.g. Logan cafés" style="flex:1;min-height:44px;border:1px solid var(--line);border-radius:12px;padding:8px 12px;background:var(--surface);font-size:16px"><button class="btn" type="button" data-act="waAdd">Add</button></div>' +
    '<label class="toggle"><input type="checkbox" data-wabiz="1"' + (settings().waPkg === "com.whatsapp.w4b" ? " checked" : "") + "> I use WhatsApp Business</label></div>";
  return h;
}
/* ---- ad editor ---- */
function newAdDraft(from) {
  const b = curBiz(), sp = b.specials.find(x => x.active && x.title) || null;
  return { id: null, bizId: b.id, template: "burst", bg: "hot", format: "square", photo: "", headline: sp ? sp.title : "", sub: sp ? sp.detail : "", price: sp && sp.price ? String(sp.price) : "", was: "", cta: b.phone ? "Order now · " + b.phone : "Order now", caption: "", ...(from || {}) };
}
function openAdEditor(d) {
  S.ad = d;
  const b = bizById(d.bizId), sel = (k, opts, v) => '<select data-ad="' + k + '">' + opts.map(o => '<option value="' + esc(o[0]) + '"' + (o[0] === v ? " selected" : "") + ">" + esc(o[1]) + "</option>").join("") + "</select>";
  const starts = [["", "Start from…"]].concat(b.specials.filter(x => x.title).map((x, i) => ["sp" + i, "Special: " + x.title]), b.products.map((p, i) => ["pr" + i, "Product: " + p.name]));
  const body = '<canvas id="adCanvas" style="width:100%;max-width:420px;align-self:center;border-radius:16px;box-shadow:var(--shadow);background:var(--sunk)"></canvas>' +
    '<div class="ddrow"><label class="dd"><span>Style</span>' + sel("template", AD_TEMPLATES, d.template) + '</label><label class="dd"><span>Size</span>' + sel("format", AD_FORMATS.map(f => [f[0], f[0] === "square" ? "Square post" : "Story (tall)"]), d.format) + "</label></div>" +
    '<div class="card stack"><div class="lbl">Background</div><div class="swatches">' + AD_BGS.map(x => { const pl = adPal({ bg: x[0] }, b); return '<button type="button" data-adbg="' + x[0] + '" title="' + esc(x[1]) + '" aria-label="' + esc(x[1]) + '" aria-pressed="' + ((d.bg || "brand") === x[0]) + '" style="background:linear-gradient(135deg,' + pl.a + "," + pl.b + ')"></button>'; }).join("") + "</div></div>" +
    '<div class="card stack"><label class="dd" style="flex:none"><span>Fill in from</span>' + sel("from", starts, "") + "</label>" +
    '<div class="field"><label for="ad_h">Headline</label><input id="ad_h" data-ad="headline" value="' + esc(d.headline) + '" placeholder="e.g. ' + esc(exProducts()[0] ? exProducts()[0].name : "Your best seller") + '"></div>' +
    '<div class="field"><label for="ad_s">Small text</label><input id="ad_s" data-ad="sub" value="' + esc(d.sub) + '" placeholder="e.g. This week only · made fresh daily"></div>' +
    '<div class="grid2"><div class="field"><label for="ad_p">Price (optional)</label><input id="ad_p" type="number" inputmode="decimal" step="0.01" data-ad="price" value="' + esc(d.price) + '"></div><div class="field"><label for="ad_w">Was (optional)</label><input id="ad_w" type="number" inputmode="decimal" step="0.01" data-ad="was" value="' + esc(d.was) + '"></div></div>' +
    '<div class="field"><label for="ad_c">Bottom line</label><input id="ad_c" data-ad="cta" value="' + esc(d.cta) + '"></div>' +
    '<div class="grid2"><button class="btn" type="button" data-act="adPhoto">' + (d.photo ? "Change photo" : "📷 Add a photo") + "</button>" + (d.photo ? '<button class="btn danger" type="button" data-act="adNoPhoto">Remove photo</button>' : '<span class="hint" style="align-self:center">Without a photo, your logo and colours are used.</span>') + "</div>" +
    (d.price && (() => { const hl = (d.headline || "").toLowerCase(); const p = b.products.find(x => x.id === d.pid) || b.products.find(x => x.name && hl.includes(x.name.toLowerCase())); const w = p ? specialCheck(b, { pid: p.id, price: Number(d.price) }) : null; return w && w.level !== "ok" ? '<p class="hint" style="color:var(--bad);font-weight:700">' + esc(w.text) + "</p>" : ""; })() || "") + "</div>" +
    '<div class="card stack"><div class="field"><label for="ad_cap">Caption (the words that go with the picture)</label><textarea id="ad_cap" data-ad="caption" style="min-height:130px" placeholder="Tap ✨ Write it for me">' + esc(d.caption) + '</textarea></div><button class="btn" type="button" data-act="adCaption">✨ Write it for me</button></div>' +
    '<div class="card stack"><h3>Post it</h3>' + (fbInfo().connected && fbInfo().igUser ? '<button class="btn pri" type="button" data-act="adBothPost">Post to Facebook + Instagram</button><button class="btn" type="button" data-act="adIgPost">Post to Instagram @' + esc(fbInfo().igUser) + "</button>" : "") + (fbInfo().connected ? '<button class="btn' + (fbInfo().igUser ? "" : " pri") + '" type="button" data-act="adFbPost">Post to ' + esc(fbInfo().pageName) + '</button><div class="grid2"><div class="field"><label for="ad_when">Or schedule for</label><input id="ad_when" type="datetime-local"></div><button class="btn" type="button" data-act="adFbSchedule" style="align-self:end">Schedule</button></div>' : "") +
    '<div class="grid2"><button class="btn' + (fbInfo().connected ? "" : " pri") + '" type="button" data-act="adShare" data-pkg="com.facebook.katana">Facebook</button><button class="btn" type="button" data-act="adShare" data-pkg="com.instagram.android">Instagram</button><button class="btn" type="button" data-act="adWa">WhatsApp</button><button class="btn" type="button" data-act="adShare" data-pkg="">Other apps…</button></div><p class="hint">The caption is copied when you share: paste it into the post. In the Facebook app, switch to your Page before posting.</p><div id="adRes"></div></div>';
  openSheet("ad", d.id ? "Edit ad" : "Create an ad", body, '<button class="btn" type="button" data-act="close">Close</button><button class="btn pri" type="button" data-act="adSave">Save ad</button>');
  drawAd();
}
function openWaPicker(d, img) {
  const wg = D().waGroups;
  openSheet("wapick", "Send to WhatsApp", '<p class="hint">Pick where it\'s going. WhatsApp opens with your ad and caption ready; tap that group and Send.</p><div class="list">' + wg.map((g, i) => '<button class="row" type="button" data-wasend="' + i + '"><div class="main"><div class="t">' + esc(g.name) + '</div><div class="sub">' + esc(g.last ? "Last sent " + niceDT(g.last) : "Group") + "</div></div></button>").join("") + '<button class="row" type="button" data-wasend="-1"><div class="main"><div class="t">Another chat or group…</div></div></button></div><div style="display:flex;gap:8px;margin-top:10px"><input id="wa_new2" placeholder="Save a new group name" style="flex:1;min-height:44px;border:1px solid var(--line);border-radius:12px;padding:8px 12px;background:var(--surface);font-size:16px"><button class="btn" type="button" data-act="waAdd2">Save</button></div>', '<button class="btn" type="button" data-act="waBack">Back</button>');
  S.sheet.adDraft = d; S.sheet.adImg = img;
}
async function adFull(id) { if (NATIVE) { const r = await nat("adFile", { op: "load", name: id }); return r.ok ? r.dataUrl : ""; } return (S.adFull || {})[id] || ""; }
async function openAdView(id) {
  const a = D().ads.find(x => x.id === id); if (!a) return;
  openSheet("adview", a.headline || "Ad", '<div id="adViewBody"><p class="hint">Loading…</p></div>', '<button class="btn danger" type="button" data-act="adDel">Delete</button><button class="btn" type="button" data-act="adEdit">Edit</button>');
  S.sheet.adId = id;
  const img = await adFull(id) || a.thumb, fb = fbInfo();
  S.sheet.adImg = img;
  const el = $("#adViewBody"); if (!el) return;
  el.innerHTML = '<img src="' + esc(img) + '" alt="Your ad" style="width:100%;border-radius:16px;box-shadow:var(--shadow)">' +
    '<div class="card stack" style="margin-top:12px"><div class="lbl">Caption</div><div style="white-space:pre-wrap;font-size:14.5px">' + esc(a.caption || "No caption yet: tap Edit to write one.") + "</div>" + (a.caption ? '<button class="btn sm" type="button" data-act="adCopyCap">Copy caption</button>' : "") + "</div>" +
    '<div class="card stack" style="margin-top:12px"><h3>Send it again</h3>' +
    (fb.connected ? '<div class="grid2">' + (fb.igUser ? '<button class="btn pri" type="button" data-vpost="both">Facebook + Instagram</button>' : "") + '<button class="btn' + (fb.igUser ? "" : " pri") + '" type="button" data-vpost="fb">Post to Facebook Page</button>' + (fb.igUser ? '<button class="btn" type="button" data-vpost="ig">Post to Instagram</button>' : "") + "</div>" : "") +
    '<div class="grid2"><button class="btn" type="button" data-vshare="com.facebook.katana">Facebook app</button><button class="btn" type="button" data-vshare="com.instagram.android">Instagram app</button><button class="btn" type="button" data-vshare="wa">WhatsApp</button><button class="btn" type="button" data-vshare="">Other apps…</button></div>' +
    '<button class="btn" type="button" data-act="adGallery">⬇ Save to phone gallery</button><div id="adRes"></div></div>' +
    ((a.posted || []).length ? '<div class="card" style="margin-top:12px"><div class="lbl" style="margin-bottom:6px">Sent</div>' + a.posted.slice().reverse().map(p => '<div class="kv"><span>' + esc(p.where) + "</span><span>" + esc(niceDT(p.at)) + "</span></div>").join("") + "</div>" : "");
}
async function shareAdImage(img, caption, pkg, adRec) {
  if (!NATIVE) { const l = document.createElement("a"); l.href = img; l.download = "ad.jpg"; l.click(); return true; }
  const r = await nat("shareImage", { dataUrl: img, text: caption || "", filename: ((bizById(adRec.bizId).name || "ad") + " ad.jpg").replace(/[^\w\- .]+/g, ""), package: pkg || "" });
  if (!r.ok) { toast(r.error || "Couldn't share", true); return false; }
  if (caption) toast("Caption copied: paste it into your post");
  return true;
}
function markSent(adId, where) { const a = D().ads.find(x => x.id === adId); if (!a) return; a.posted = a.posted || []; a.posted.push({ where, at: new Date().toISOString() }); persist(); }
function keepUnits(t) { return String(t || "").replace(/(\d)\s+(L|ml|mL|kg|g|pk|pack|for|x)\b/g, "$1\u00A0$2"); }
function wrapLines(ctx, text, maxW) { const words = keepUnits(text).split(/[ \t\n]+/).filter(Boolean), lines = []; let line = ""; words.forEach(w => { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }); if (line) lines.push(line); return lines; }
function fitText(ctx, text, maxW, maxLines, start, min, weight) { let size = start; for (; size >= min; size -= 4) { ctx.font = weight + " " + size + "px Bricolage, sans-serif"; const l = wrapLines(ctx, text, maxW); if (l.length <= maxLines) return { size, lines: l }; } ctx.font = weight + " " + min + "px Bricolage, sans-serif"; return { size: min, lines: wrapLines(ctx, text, maxW).slice(0, maxLines) }; }
const imgCache = {};
function loadImg(src) { return new Promise(res => { if (!src) return res(null); if (imgCache[src]) return res(imgCache[src]); const i = new Image(); i.onload = () => { imgCache[src] = i; res(i); }; i.onerror = () => res(null); i.src = src; }); }
function coverDraw(ctx, img, x, y, w, h, r) { ctx.save(); if (r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.clip(); } const s = Math.max(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s; ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); ctx.restore(); }
function shade(hex, f) { const n = parseInt(String(hex || "#E3A21A").slice(1), 16); let r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255; r = Math.round(f < 0 ? r * (1 + f) : r + (255 - r) * f); g = Math.round(f < 0 ? g * (1 + f) : g + (255 - g) * f); b = Math.round(f < 0 ? b * (1 + f) : b + (255 - b) * f); return "rgb(" + r + "," + g + "," + b + ")"; }
async function renderAdTo(cv, d) {
  const fmt = AD_FORMATS.find(f => f[0] === d.format) || AD_FORMATS[0], W = fmt[2], H = fmt[3];
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d"), b = bizById(d.bizId), pal = adPal(d, b), col = pal.base, ink = pal.ink;
  try { await document.fonts.load("800 60px Bricolage"); } catch (e) { }
  const photo = await loadImg(d.photo), logo = await loadImg(b.logo);
  const P = 72, tall = H > W;
  const priceBadge = (cx, cy, r) => {
    if (!d.price) return;
    ctx.save(); ctx.fillStyle = "#FFFFFF"; ctx.shadowColor = "rgba(0,0,0,.25)"; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.fillStyle = "#1C2230"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const pr = money(d.price).replace(".00", "");
    ctx.font = "800 " + Math.round(r * (pr.length > 5 ? .5 : .62)) + "px Bricolage, sans-serif"; ctx.fillText(pr, cx, cy + (d.was ? r * .12 : 0));
    if (d.was) { ctx.font = "600 " + Math.round(r * .26) + "px Bricolage, sans-serif"; ctx.fillStyle = "#8A8F9C"; const wt = "was " + money(d.was).replace(".00", ""); ctx.fillText(wt, cx, cy - r * .42); const ww = ctx.measureText(wt).width; ctx.strokeStyle = "#C2412F"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - ww / 2, cy - r * .42); ctx.lineTo(cx + ww / 2, cy - r * .42); ctx.stroke(); }
  };
  const pct = d.was && d.price && Number(d.was) > Number(d.price) ? Math.round((1 - Number(d.price) / Number(d.was)) * 100) : 0;
  const grad = () => { const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, pal.a); g.addColorStop(1, pal.b); return g; };
  const footer = (y, color) => { ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = color; ctx.font = "800 44px Bricolage, sans-serif"; let x = P; if (logo) { ctx.save(); ctx.beginPath(); ctx.roundRect(P, y - 56, 72, 72, 16); ctx.clip(); ctx.fillStyle = "#fff"; ctx.fillRect(P, y - 56, 72, 72); ctx.drawImage(logo, P + 4, y - 52, 64, 64); ctx.restore(); x += 92; } ctx.fillText(b.name || "", x, y); ctx.font = "600 34px Bricolage, sans-serif"; ctx.globalAlpha = .85; ctx.fillText(d.cta || "", x, y + 48); ctx.globalAlpha = 1; };
  if (d.template === "photo" && photo) {
    coverDraw(ctx, photo, 0, 0, W, H);
    const g = ctx.createLinearGradient(0, H * .35, 0, H); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(10,12,20,.88)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const t = fitText(ctx, d.headline, W - P * 2, 3, tall ? 132 : 112, 60, "800");
    let y = H - P - 150 - (t.lines.length - 1) * t.size * 1.05 - (d.sub ? 60 : 0);
    ctx.fillStyle = "#FFFFFF"; ctx.textAlign = "left"; t.lines.forEach((l, i) => ctx.fillText(l, P, y + i * t.size * 1.05));
    if (d.sub) { ctx.font = "600 40px Bricolage, sans-serif"; ctx.globalAlpha = .9; ctx.fillText(d.sub, P, y + t.lines.length * t.size * 1.05); ctx.globalAlpha = 1; }
    priceBadge(W - P - 120, P + 120, 120);
    footer(H - P - 40, "#FFFFFF");
    return;
  }
  if (d.template === "clean") {
    ctx.fillStyle = "#FBF7EE"; ctx.fillRect(0, 0, W, H);
    const t = fitText(ctx, d.headline || "Your headline", W - P * 2, 2, tall ? 120 : 92, 52, "800");
    ctx.font = "600 40px Bricolage, sans-serif"; const subL = d.sub ? wrapLines(ctx, d.sub, W - P * 2).slice(0, 2) : [];
    const textH = t.lines.length * t.size * 1.05 + subL.length * 50, footH = 150;
    const ph = Math.max(H * .3, H - P * 2 - textH - footH - 70);
    if (photo) coverDraw(ctx, photo, P, P, W - P * 2, ph, 36);
    else { const gg = ctx.createLinearGradient(P, P, W - P, P + ph); gg.addColorStop(0, pal.a); gg.addColorStop(1, pal.b); ctx.fillStyle = gg; ctx.beginPath(); ctx.roundRect(P, P, W - P * 2, ph, 36); ctx.fill();
      if (logo) { const sz = Math.min(ph * .55, 360); ctx.drawImage(logo, W / 2 - sz / 2, P + ph / 2 - sz / 2, sz, sz); }
      else if (d.price) { ctx.fillStyle = ink; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "800 " + Math.round(ph * .42) + "px Bricolage, sans-serif"; ctx.fillText(money(d.price).replace(".00", ""), W / 2, P + ph / 2); } }
    if (photo || logo) priceBadge(W - P - 40, P + ph - 30, 110);
    let y = P + ph + 50 + t.size * .85;
    ctx.fillStyle = "#1C2230"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.font = "800 " + t.size + "px Bricolage, sans-serif"; t.lines.forEach((l, i) => ctx.fillText(l, P, y + i * t.size * 1.05));
    y += (t.lines.length - 1) * t.size * 1.05 + 58;
    ctx.font = "600 40px Bricolage, sans-serif"; ctx.fillStyle = "#5E5A50"; subL.forEach((l, i) => ctx.fillText(l, P, y + i * 50));
    ctx.fillStyle = col; ctx.fillRect(P, H - P - footH + 10, 90, 8);
    footer(H - P - 30, "#1C2230");
    return;
  }
  if (d.template === "burst") {
    // diagonal stripes in the two background colours
    ctx.fillStyle = pal.a; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-Math.PI / 7); ctx.fillStyle = pal.b;
    for (let x = -H * 1.5; x < H * 1.5; x += 140) ctx.fillRect(x, -H * 1.5, 70, H * 3);
    ctx.restore();
    ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(0, 0, W, H);
    // headline on a tilted band
    const t = fitText(ctx, (d.headline || "Big sale").toUpperCase(), W - P * 2 - 40, 3, tall ? 128 : 104, 56, "800");
    const bandH = t.lines.length * t.size * 1.08 + 60, by = tall ? H * .1 : P + 24;
    ctx.save(); ctx.translate(W / 2, by + bandH / 2); ctx.rotate(-0.04); ctx.fillStyle = "#FFFFFF"; ctx.shadowColor = "rgba(0,0,0,.3)"; ctx.shadowBlur = 30; ctx.fillRect(-W / 2 - 40, -bandH / 2, W + 80, bandH); ctx.restore();
    ctx.save(); ctx.translate(W / 2, by + bandH / 2); ctx.rotate(-0.04); ctx.fillStyle = "#14151C"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "800 " + t.size + "px Bricolage, sans-serif";
    t.lines.forEach((l, i) => ctx.fillText(l, 0, (i - (t.lines.length - 1) / 2) * t.size * 1.06)); ctx.restore();
    let y = by + bandH + 60;
    if (d.sub) { ctx.font = "700 44px Bricolage, sans-serif"; const sl = wrapLines(ctx, d.sub, W - P * 2 - 60).slice(0, 2), sw = Math.max(...sl.map(l => ctx.measureText(l).width)) + 64, sh = sl.length * 54 + 30;
      ctx.fillStyle = "rgba(10,12,20,.72)"; ctx.beginPath(); ctx.roundRect(W / 2 - sw / 2, y - 6, sw, sh, sh / 2 > 40 ? 30 : sh / 2); ctx.fill();
      ctx.fillStyle = "#FFFFFF"; ctx.textAlign = "center"; ctx.textBaseline = "top"; sl.forEach((l, i) => ctx.fillText(l, W / 2, y + 12 + i * 54)); y += sh + 10; }
    // starburst with price / % off
    const cx = W / 2, area = H - P - 190 - y, R = Math.max(150, Math.min(area / 2 + 10, tall ? 340 : 270)), cy = y + area / 2 + 10;
    if (photo) { ctx.save(); ctx.beginPath(); ctx.arc(cx - R * .55, cy, R * .9, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 40; ctx.fill(); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.arc(cx - R * .55, cy, R * .9 - 10, 0, Math.PI * 2); ctx.clip(); coverDraw(ctx, photo, cx - R * 1.45, cy - R * .9, R * 1.8, R * 1.8); ctx.restore(); }
    const bx = photo ? cx + R * .6 : cx, br = photo ? R * .75 : R;
    ctx.save(); ctx.translate(bx, cy); ctx.rotate(0.12); ctx.beginPath();
    for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16, rr = i % 2 ? br * .82 : br; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fillStyle = pal.accent; ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 30; ctx.fill(); ctx.restore();
    ctx.fillStyle = inkOn(pal.accent); ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (pct) { ctx.font = "800 " + Math.round(br * .5) + "px Bricolage, sans-serif"; ctx.fillText(pct + "%", bx, cy - br * .12); ctx.font = "800 " + Math.round(br * .2) + "px Bricolage, sans-serif"; ctx.fillText("OFF", bx, cy + br * .3); }
    else if (d.price) { const pr = money(d.price).replace(".00", ""); ctx.font = "800 " + Math.round(br * (pr.length > 5 ? .38 : .5)) + "px Bricolage, sans-serif"; ctx.fillText(pr, bx, cy); }
    else { ctx.font = "800 " + Math.round(br * .34) + "px Bricolage, sans-serif"; ctx.fillText("SALE", bx, cy); }
    if (pct && d.price) { ctx.font = "800 " + Math.round(br * .16) + "px Bricolage, sans-serif"; ctx.fillText("now " + money(d.price).replace(".00", ""), bx, cy + br * .55); }
    ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(0, H - P - 150, W, 150 + P);
    footer(H - P - 40, "#FFFFFF");
    return;
  }
  if (d.template === "neon") {
    ctx.fillStyle = "#0A0B14"; ctx.fillRect(0, 0, W, H);
    const blob = (x, y, r, c) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
    ctx.globalAlpha = .85; blob(W * .15, H * .2, W * .7, pal.a); blob(W * .9, H * .75, W * .8, pal.b); ctx.globalAlpha = 1;
    if (photo) { ctx.save(); ctx.globalAlpha = .9; coverDraw(ctx, photo, P, tall ? H * .3 : H * .3, W - P * 2, tall ? H * .36 : H * .36, 40); ctx.restore(); ctx.strokeStyle = pal.accent; ctx.lineWidth = 6; ctx.shadowColor = pal.accent; ctx.shadowBlur = 30; ctx.beginPath(); ctx.roundRect(P, tall ? H * .3 : H * .3, W - P * 2, tall ? H * .36 : H * .36, 40); ctx.stroke(); ctx.shadowBlur = 0; }
    const t = fitText(ctx, d.headline || "Your headline", W - P * 2, 3, tall ? 130 : 108, 56, "800");
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = "#FFFFFF"; ctx.shadowColor = pal.accent; ctx.shadowBlur = 40;
    let y = P + t.size * .9; t.lines.forEach((l, i) => ctx.fillText(l, P, y + i * t.size * 1.04)); ctx.shadowBlur = 0;
    y += t.lines.length * t.size * 1.04;
    if (d.sub) { ctx.font = "600 42px Bricolage, sans-serif"; ctx.fillStyle = "rgba(255,255,255,.85)"; wrapLines(ctx, d.sub, W - P * 2).slice(0, 2).forEach((l, i) => ctx.fillText(l, P, y + i * 52)); }
    if (!photo && (d.price || pct)) {
      const top = y + (d.sub ? 120 : 30), bot = H - P - 170, cy = (top + bot) / 2, pr = d.price ? money(d.price).replace(".00", "") : "";
      if (pct) { ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "800 " + (tall ? 64 : 52) + "px Bricolage, sans-serif"; ctx.fillStyle = pal.accent; ctx.shadowColor = pal.accent; ctx.shadowBlur = 24; ctx.fillText(pct + "% OFF" + (d.was ? "  ·  was " + money(d.was).replace(".00", "") : ""), W / 2, cy - (tall ? 190 : 150)); ctx.shadowBlur = 0; }
      if (pr) { let fs = Math.min(tall ? 300 : 230, (bot - top) * .55); ctx.font = "800 " + fs + "px Bricolage, sans-serif"; const w = Math.min(W - P * 2, ctx.measureText(pr).width + 140), h = fs * 1.25;
        ctx.strokeStyle = pal.accent; ctx.lineWidth = 10; ctx.shadowColor = pal.accent; ctx.shadowBlur = 50; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, cy - h / 2 + (pct ? 30 : 0), w, h, h / 2); ctx.stroke(); ctx.stroke();
        ctx.fillStyle = "#FFFFFF"; ctx.shadowColor = pal.accent; ctx.shadowBlur = 30; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(pr, W / 2, cy + fs * .04 + (pct ? 30 : 0)); ctx.shadowBlur = 0; }
      footer(H - P - 30, "#FFFFFF"); return;
    }
    if (d.price) { const pr = money(d.price).replace(".00", ""), py = H - P - 260; ctx.font = "800 " + (tall ? 150 : 120) + "px Bricolage, sans-serif"; const w = ctx.measureText(pr).width + 90; ctx.strokeStyle = pal.accent; ctx.lineWidth = 8; ctx.shadowColor = pal.accent; ctx.shadowBlur = 36; ctx.beginPath(); ctx.roundRect(W - P - w, py - (tall ? 120 : 100), w, tall ? 180 : 150, 90); ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = "#FFFFFF"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(pr, W - P - w / 2, py - (tall ? 30 : 25));
      if (d.was) { ctx.font = "600 40px Bricolage, sans-serif"; ctx.fillStyle = "rgba(255,255,255,.7)"; const wt = "was " + money(d.was).replace(".00", ""); ctx.textAlign = "right"; ctx.fillText(wt, W - P - w - 24, py - 25); } }
    footer(H - P - 30, "#FFFFFF");
    return;
  }
  if (d.template === "split") {
    const horiz = !tall, cut = horiz ? W * .5 : H * .48;
    ctx.fillStyle = grad(); ctx.fillRect(0, 0, W, H);
    if (photo) { ctx.save(); ctx.beginPath(); if (horiz) { ctx.moveTo(0, 0); ctx.lineTo(cut + 80, 0); ctx.lineTo(cut - 40, H); ctx.lineTo(0, H); } else { ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, cut - 60); ctx.lineTo(0, cut + 60); } ctx.closePath(); ctx.clip(); coverDraw(ctx, photo, 0, 0, horiz ? cut + 80 : W, horiz ? H : cut + 60); ctx.restore(); }
    else {
      ctx.save(); ctx.beginPath(); if (horiz) { ctx.moveTo(0, 0); ctx.lineTo(cut + 80, 0); ctx.lineTo(cut - 40, H); ctx.lineTo(0, H); } else { ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, cut - 60); ctx.lineTo(0, cut + 60); } ctx.closePath();
      ctx.fillStyle = "#14151C"; ctx.fill(); ctx.clip();
      ctx.strokeStyle = pal.accent; ctx.globalAlpha = .18; ctx.lineWidth = 26; for (let i = -6; i < 14; i++) { ctx.beginPath(); ctx.moveTo(i * 110, 0); ctx.lineTo(i * 110 - 400, H); ctx.stroke(); } ctx.globalAlpha = 1;
      const cx = horiz ? cut * .48 : W / 2, cy = horiz ? H * .42 : cut * .48, mw = horiz ? cut - 70 : W - P * 2;
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = pal.accent;
      const big = (txt, max, yy) => { let fs = max; ctx.font = "800 " + fs + "px Bricolage, sans-serif"; while (ctx.measureText(txt).width > mw && fs > 40) { fs -= 6; ctx.font = "800 " + fs + "px Bricolage, sans-serif"; } ctx.fillText(txt, cx, yy); return fs; };
      if (pct) { const fs = big(pct + "%", horiz ? 230 : 260, cy - 30); ctx.fillStyle = "#FFFFFF"; big("OFF", fs * .42, cy - 30 + fs * .72); }
      else if (logo) { const sz = Math.min(mw, horiz ? cut * .6 : cut * .6); ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, sz / 2, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill(); ctx.clip(); ctx.drawImage(logo, cx - sz * .35, cy - sz * .35, sz * .7, sz * .7); ctx.restore(); }
      else big(d.price ? "SALE" : "NEW", horiz ? 190 : 230, cy);
      ctx.restore();
    }
    const tx = horiz ? cut + 90 : P, tw = horiz ? W - cut - 90 - P + 20 : W - P * 2, ty = horiz ? P + 40 : cut + 110;
    const t = fitText(ctx, d.headline || "Your headline", tw, 4, horiz ? 84 : 120, 46, "800");
    ctx.fillStyle = ink; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.font = "800 " + t.size + "px Bricolage, sans-serif";
    let y = ty + t.size * .8; t.lines.forEach((l, i) => ctx.fillText(l, tx, y + i * t.size * 1.05)); y += t.lines.length * t.size * 1.05 + 10;
    if (d.sub) { ctx.font = "600 " + (horiz ? 34 : 42) + "px Bricolage, sans-serif"; ctx.globalAlpha = .9; wrapLines(ctx, d.sub, tw).slice(0, 3).forEach((l, i) => ctx.fillText(l, tx, y + i * (horiz ? 44 : 52))); ctx.globalAlpha = 1; y += 3 * (horiz ? 44 : 52); }
    if (d.price) { const pr = money(d.price).replace(".00", ""); ctx.font = "800 " + (horiz ? 110 : 150) + "px Bricolage, sans-serif"; ctx.fillStyle = pal.accent; ctx.fillText(pr, tx, Math.min(y + (horiz ? 110 : 150), H - P - 190)); }
    ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fillRect(horiz ? cut - 40 : 0, H - P - 150, horiz ? W - cut + 40 : W, 150 + P);
    const fx = P; ctx.save(); if (horiz) ctx.translate(cut - 30 - P, 0); footer(H - P - 40, ink); ctx.restore();
    return;
  }
  if (d.template === "poster") {
    ctx.fillStyle = grad(); ctx.fillRect(0, 0, W, H);
    if (photo) { ctx.save(); ctx.globalAlpha = .28; coverDraw(ctx, photo, 0, 0, W, H); ctx.restore(); }
    const words = keepUnits((d.headline || "Your headline").toUpperCase()).split(/[ \t\n]+/).filter(Boolean);
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = ink;
    const maxW = W - P * 2, subH = d.sub ? 120 : 0, avail = H - P * 2 - 300 - subH - (pct ? 60 : 0);
    const sizeFor = l => { let sz = 340; ctx.font = "800 " + sz + "px Bricolage, sans-serif"; while (ctx.measureText(l).width > maxW && sz > 50) { sz -= 6; ctx.font = "800 " + sz + "px Bricolage, sans-serif"; } return sz; };
    let best = null;
    for (let n = 1; n <= Math.min(words.length, 5); n++) {
      const target = words.join(" ").length / n, ls = []; let cur = "";
      words.forEach(w => { const tt = cur ? cur + " " + w : w; if (cur && tt.length > target * 1.15 && ls.length < n - 1) { ls.push(cur); cur = w; } else cur = tt; }); if (cur) ls.push(cur);
      let sizes = ls.map(sizeFor); const tot = sizes.reduce((a, x) => a + x * .9, 0); const k = Math.min(1, avail / tot); sizes = sizes.map(x => x * k);
      const score = sizes.reduce((a, x) => a + x, 0) - (Math.max(...sizes) - Math.min(...sizes)) * .5;
      if (!best || score > best.score) best = { ls, sizes, score };
    }
    let y = P - 10; best.ls.forEach((l, i) => { const sz = best.sizes[i]; ctx.font = "800 " + sz + "px Bricolage, sans-serif"; y += sz * .9; ctx.fillText(l, P - 4, y); });
    y += 70;
    if (d.sub) { ctx.font = "600 42px Bricolage, sans-serif"; ctx.globalAlpha = .9; wrapLines(ctx, d.sub, maxW).slice(0, 2).forEach((l, i) => ctx.fillText(l, P, y + i * 52)); ctx.globalAlpha = 1; }
    if (d.price) { const pr = money(d.price).replace(".00", ""); ctx.font = "800 " + (tall ? 170 : 130) + "px Bricolage, sans-serif"; ctx.textAlign = "right"; ctx.fillStyle = pal.accent; ctx.fillText(pr, W - P, H - P - 150); if (d.was) { ctx.font = "600 44px Bricolage, sans-serif"; ctx.fillStyle = ink; ctx.globalAlpha = .75; const wt = "was " + money(d.was).replace(".00", ""); ctx.fillText(wt, W - P, H - P - 150 - (tall ? 170 : 130) * .85); ctx.globalAlpha = 1; } }
    if (pct) { const tg = "-" + pct + "%", ty = H - P - 150 - (tall ? 170 : 130) * .35; ctx.font = "800 " + (tall ? 84 : 70) + "px Bricolage, sans-serif"; const tw = ctx.measureText(tg).width + 60; ctx.save(); ctx.translate(P + tw / 2, ty); ctx.rotate(-0.08); ctx.fillStyle = "#14151C"; ctx.beginPath(); ctx.roundRect(-tw / 2, -(tall ? 60 : 50), tw, tall ? 120 : 100, 20); ctx.fill(); ctx.fillStyle = pal.accent; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(tg, 0, 4); ctx.restore(); }
    ctx.fillStyle = ink; ctx.fillRect(P, H - P - 110, W - P * 2, 4);
    footer(H - P - 20, ink);
    return;
  }
  // bold (default)
  ctx.fillStyle = grad(); ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.beginPath(); ctx.arc(W * .85, H * .1, W * .4, 0, Math.PI * 2); ctx.fill();
  const t = fitText(ctx, d.headline || "Your headline", W - P * 2, 3, tall ? 140 : 118, 60, "800");
  ctx.fillStyle = ink; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  let y = P + t.size * .9; t.lines.forEach((l, i) => ctx.fillText(l, P, y + i * t.size * 1.04));
  y += t.lines.length * t.size * 1.04;
  if (d.sub) { ctx.font = "600 44px Bricolage, sans-serif"; ctx.globalAlpha = .9; wrapLines(ctx, d.sub, W - P * 2).slice(0, 2).forEach((l, i) => ctx.fillText(l, P, y + i * 54)); ctx.globalAlpha = 1; y += 120; }
  const area = H - y - P - 170, r = Math.min(area / 2, (W - P * 2) / 2.6), cy = y + area / 2 + 20;
  if (photo) { ctx.save(); ctx.shadowColor = "rgba(0,0,0,.3)"; ctx.shadowBlur = 40; ctx.beginPath(); ctx.arc(W / 2 - 40, cy, r, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill(); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.arc(W / 2 - 40, cy, r - 10, 0, Math.PI * 2); ctx.clip(); coverDraw(ctx, photo, W / 2 - 40 - r, cy - r, r * 2, r * 2); ctx.restore(); }
  else if (logo) { ctx.save(); ctx.beginPath(); ctx.arc(W / 2 - 40, cy, r, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.fill(); ctx.clip(); ctx.drawImage(logo, W / 2 - 40 - r * .65, cy - r * .65, r * 1.3, r * 1.3); ctx.restore(); }
  if (photo || logo) priceBadge(W / 2 - 40 + r * .9, cy - r * .55, Math.max(100, r * .42));
  else if (d.price) { const rr = Math.min(r * 1.05, tall ? 300 : 230, H - P - 175 - y > 0 ? (H - P - 175 - y) / 2 : 120); priceBadge(W / 2, y + (H - P - 175 - y) / 2 + 10, rr); }
  ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(0, H - P - 150, W, 150 + P);
  footer(H - P - 40, ink);
}
async function drawAd() { const cv = $("#adCanvas"); if (!cv || !S.ad) return; await renderAdTo(cv, S.ad); }
function adImage(quality) { const cv = $("#adCanvas"); return cv ? cv.toDataURL("image/jpeg", quality || 0.92) : ""; }
async function adCaption() {
  const st = aiStatus(); if (st.state !== "ready") { toast("Turn on the AI first: tap ✨ Ask AI.", true); return; }
  const d = S.ad, b = bizById(d.bizId), btn = $('[data-act="adCaption"]'); if (btn) { btn.disabled = true; btn.textContent = "Writing…"; }
  const sys = "You write short, warm social media captions for a small business in Australia. Australian English. 2 to 4 short lines, one or two fitting emojis, then a call to action, then 3 to 6 relevant hashtags (include #Brisbane). Never invent claims, prices or dates that aren't given. Reply with the caption only.";
  const brief = "Business: " + b.name + (b.tagline ? " (" + b.tagline + ")" : "") + "\nHeadline: " + (d.headline || "") + "\nDetails: " + (d.sub || "") + (d.price ? "\nPrice: " + money(d.price) : "") + (d.was ? " (was " + money(d.was) + ")" : "") + "\nHow to order: " + (d.cta || b.phone || "") + (b.address ? "\nAddress: " + b.address : "");
  const cap = $("#ad_cap"); let last = 0;
  const r = await aiAskRaw(sys, [], brief, full => { if (cap && Date.now() - last > 80) { last = Date.now(); cap.value = full; } }, 0.8);
  if (btn) { btn.disabled = false; btn.textContent = "✨ Write another"; }
  if (!r.ok) { toast(r.error || "Couldn't write it", true); return; }
  d.caption = r.text.trim(); if (cap) cap.value = d.caption;
}
async function saveAd(posted) {
  const d = S.ad; if (!d.headline && !d.photo) { toast("Add a headline or photo first.", true); return null; }
  const thumbCv = document.createElement("canvas"); thumbCv.width = 160; thumbCv.height = 160; const full = $("#adCanvas"); if (full) { const tc = thumbCv.getContext("2d"); const s = Math.max(160 / full.width, 160 / full.height); tc.drawImage(full, (160 - full.width * s) / 2, (160 - full.height * s) / 2, full.width * s, full.height * s); }
  const rec = { ...clone({ ...d, photo: "" }), id: d.id || "ad" + uid(), thumb: thumbCv.toDataURL("image/jpeg", .7), createdAt: d.createdAt || new Date().toISOString(), posted: d.posted || [] };
  if (posted) rec.posted.push({ where: posted, at: new Date().toISOString() });
  const i = D().ads.findIndex(a => a.id === rec.id); if (i >= 0) D().ads[i] = rec; else D().ads.push(rec);
  if (D().ads.length > 60) D().ads.splice(0, D().ads.length - 60);
  d.id = rec.id; d.posted = rec.posted; d.createdAt = rec.createdAt; persist();
  if (NATIVE && full) { await nat("adFile", { op: "save", name: rec.id, dataUrl: full.toDataURL("image/jpeg", .92) }); await nat("adFile", { op: "save", name: rec.id + "_photo", dataUrl: d.photo || "" }); }
  else if (full) { S.adFull = S.adFull || {}; S.adFull[rec.id] = full.toDataURL("image/jpeg", .92); }
  return rec;
}
document.addEventListener("click", async e => {
  const t = e.target.closest("button"); if (!t) return;
  const ds = t.dataset;
  if (ds.adbg && S.ad) { S.ad.bg = ds.adbg; document.querySelectorAll("[data-adbg]").forEach(x => x.setAttribute("aria-pressed", x.dataset.adbg === ds.adbg)); drawAd(); return; }
  if (ds.viewAd) { openAdView(ds.viewAd); return; }
  if (ds.vshare != null && S.sheet && S.sheet.adId) {
    const a = D().ads.find(x => x.id === S.sheet.adId);
    if (ds.vshare === "wa") { S.sheet.fromView = true; openWaPicker({ ...clone(a), photo: "" }, S.sheet.adImg); S.sheet.viewId = a.id; return; }
    if (await shareAdImage(S.sheet.adImg, a.caption, ds.vshare, a)) { markSent(a.id, ds.vshare === "com.facebook.katana" ? "Facebook" : ds.vshare === "com.instagram.android" ? "Instagram" : "Shared"); }
    return;
  }
  if (ds.vpost && S.sheet && S.sheet.adId) {
    const a = D().ads.find(x => x.id === S.sheet.adId), img = S.sheet.adImg, out = [];
    t.disabled = true; const old = t.textContent; t.textContent = "Posting…";
    if (ds.vpost === "fb" || ds.vpost === "both") out.push(["Facebook Page", await nat("fbPost", { dataUrl: img, caption: a.caption || "", at: 0 })]);
    if (ds.vpost === "ig" || ds.vpost === "both") out.push(["Instagram", await nat("igPost", { dataUrl: img, caption: a.caption || "" })]);
    t.disabled = false; t.textContent = old;
    out.forEach(([w, r]) => { if (r.ok) markSent(a.id, w); });
    const el = $("#adRes"); if (el) el.innerHTML = '<div class="card res">' + out.map(([w, r]) => '<div><span class="' + (r.ok ? "ok" : "no") + '">' + (r.ok ? "✓" : "✕") + "</span><span>" + esc(w + ": " + (r.ok ? "posted" : r.error)) + "</span></div>").join("") + "</div>";
    return;
  }
  if (ds.delwa) { D().waGroups.splice(+ds.delwa, 1); persist(); renderMain(); return; }
  if (ds.wasend != null) {
    const i = +ds.wasend, g = D().waGroups[i], img = S.sheet.adImg, d = S.sheet.adDraft; S.ad = d;
    const r = await nat("shareImage", { dataUrl: img, text: d.caption || "", filename: ((bizById(d.bizId).name || "ad") + " ad.jpg").replace(/[^\w\- .]+/g, ""), package: settings().waPkg || "com.whatsapp" });
    if (!r.ok) { toast(r.error || "Couldn't open WhatsApp", true); return; }
    if (g) { g.last = new Date().toISOString(); g.lastWhat = d.headline || "Ad"; }
    const fromView = S.sheet.fromView, viewId = S.sheet.viewId;
    if (fromView) markSent(viewId, g ? "WhatsApp: " + g.name : "WhatsApp"); else await saveAd(g ? "WhatsApp: " + g.name : "WhatsApp");
    persist();
    toast(g ? "In WhatsApp, tap “" + g.name + "” and Send" : "Pick the chat in WhatsApp and Send");
    if (fromView) openAdView(viewId); else openAdEditor(d); return;
  }
  if (ds.openAd) { openAdView(ds.openAd); return; }
  switch (ds.act) {
    case "newAd": openAdEditor(newAdDraft()); break;
    case "adPhoto": { if (!NATIVE) { const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.onchange = () => { const f = inp.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { S.ad.photo = rd.result; openAdEditor(S.ad); }; rd.readAsDataURL(f); }; inp.click(); break; } const r = await nat("pickPhoto", {}); if (r.ok && r.dataUrl) { S.ad.photo = r.dataUrl; openAdEditor(S.ad); } else if (r.error && r.error !== "Cancelled") toast(r.error, true); break; }
    case "adNoPhoto": S.ad.photo = ""; openAdEditor(S.ad); break;
    case "adCaption": adCaption(); break;
    case "adSave": { const rec = await saveAd(); if (rec) { toast("Saved in Marketing → Your ads"); openAdView(rec.id); renderMain(); } break; }
    case "adCopyCap": { const a = D().ads.find(x => x.id === S.sheet.adId); try { window.GPNative.copyText(a.caption || ""); } catch (er) { } toast("Caption copied"); break; }
    case "adGallery": { const a = D().ads.find(x => x.id === S.sheet.adId); if (!NATIVE) { const l = document.createElement("a"); l.href = S.sheet.adImg; l.download = "ad.jpg"; l.click(); break; } const r = await nat("adFile", { op: "gallery", dataUrl: S.sheet.adImg, title: a.headline || "ShopMate ad" }); toast(r.ok ? "Saved to your gallery (Pictures › ShopMate AI)" : (r.error || "Couldn't save"), !r.ok); break; }
    case "adEdit": { const a = D().ads.find(x => x.id === S.sheet.adId); let photo = ""; if (NATIVE) { const r = await nat("adFile", { op: "load", name: a.id + "_photo" }); photo = r.ok ? r.dataUrl : ""; } openAdEditor({ ...clone(a), photo }); break; }
    case "adDel": { if (!armed(t, "Tap again to delete this ad")) break; const id = S.sheet.adId; D().ads = D().ads.filter(x => x.id !== id); persist(); if (NATIVE) nat("adFile", { op: "delete", name: id }); closeSheet(); renderMain(); toast("Ad deleted"); break; }
    case "adShare": {
      const img = adImage(); if (!img) break;
      const cap = S.ad.caption || "";
      if (!NATIVE) { const a = document.createElement("a"); a.href = img; a.download = "ad.jpg"; a.click(); break; }
      const r = await nat("shareImage", { dataUrl: img, text: cap, filename: ((bizById(S.ad.bizId).name || "ad") + " ad.jpg").replace(/[^\w\- .]+/g, ""), package: ds.pkg || "" });
      if (!r.ok) { toast(r.error || "Couldn't share", true); break; }
      await saveAd(ds.pkg === "com.facebook.katana" ? "Facebook" : ds.pkg === "com.instagram.android" ? "Instagram" : ds.pkg === "com.whatsapp" ? "WhatsApp" : "Shared");
      if (cap) toast("Caption copied: paste it into your post"); break;
    }
    case "adFbPost": case "adFbSchedule": {
      let at = 0;
      if (ds.act === "adFbSchedule") { const v = ($("#ad_when") || {}).value; if (!v) { toast("Pick the date and time.", true); break; } at = Math.floor(new Date(v).getTime() / 1000); const now = Date.now() / 1000; if (at < now + 600 || at > now + 29 * 86400) { toast("Facebook allows scheduling from 10 minutes to 29 days ahead.", true); break; } }
      if (!S.ad.caption && !armed(t, "No caption: tap again to post")) break;
      t.disabled = true; const old = t.textContent; t.textContent = "Posting…";
      const r = await nat("fbPost", { dataUrl: adImage(0.92), caption: S.ad.caption || "", at });
      t.disabled = false; t.textContent = old;
      const el = $("#adRes"); if (el) el.innerHTML = '<div class="card res"><div><span class="' + (r.ok ? "ok" : "no") + '">' + (r.ok ? "✓" : "✕") + "</span><span>" + esc(r.ok ? (at ? "Scheduled on your Page for " + niceDT(new Date(at * 1000).toISOString()) : "Posted to your Page") : r.error) + "</span></div></div>";
      if (r.ok) { await saveAd(at ? "Facebook Page (scheduled)" : "Facebook Page"); toast(at ? "Scheduled" : "Posted to Facebook"); }
      break;
    }
    case "adIgPost": case "adBothPost": {
      if (!S.ad.caption && !armed(t, "No caption: tap again to post")) break;
      t.disabled = true; const old = t.textContent; t.textContent = "Posting…";
      const img = adImage(0.92), out = [];
      if (ds.act === "adBothPost") { const r1 = await nat("fbPost", { dataUrl: img, caption: S.ad.caption || "", at: 0 }); out.push(["Facebook Page", r1]); }
      const r2 = await nat("igPost", { dataUrl: img, caption: S.ad.caption || "" }); out.push(["Instagram", r2]);
      t.disabled = false; t.textContent = old;
      const el = $("#adRes"); if (el) el.innerHTML = '<div class="card res">' + out.map(([w, r]) => '<div><span class="' + (r.ok ? "ok" : "no") + '">' + (r.ok ? "✓" : "✕") + "</span><span>" + esc(w + ": " + (r.ok ? "posted" : r.error)) + "</span></div>").join("") + "</div>";
      for (const [w, r] of out) if (r.ok) await saveAd(w);
      if (out.every(x => x[1].ok)) toast("Posted"); break;
    }
    case "adWa": openWaPicker(S.ad, adImage()); break;
    case "waBack": { if (S.sheet.fromView) { openAdView(S.sheet.viewId); break; } const d = S.sheet.adDraft; openAdEditor(d); break; }
    case "waAdd": case "waAdd2": { const inp = $(ds.act === "waAdd" ? "#wa_new" : "#wa_new2"); const n = (inp && inp.value || "").trim(); if (!n) { toast("Type the group name.", true); break; } if (!D().waGroups.some(g => g.name.toLowerCase() === n.toLowerCase())) D().waGroups.push({ id: uid(), name: n, last: "" }); persist(); toast("Group saved"); if (ds.act === "waAdd") renderMain(); else { const fv = S.sheet.fromView, vid = S.sheet.viewId; openWaPicker(S.sheet.adDraft, S.sheet.adImg); S.sheet.fromView = fv; S.sheet.viewId = vid; } break; }
    case "fbExplorer": try { window.GPNative.openUrl("https://developers.facebook.com/tools/explorer/"); } catch (er) { window.open("https://developers.facebook.com/tools/explorer/"); } break;
    case "fbConnect": { const page = ($("#fb_page") || {}).value || "", tok = ($("#fb_tok") || {}).value || ""; if (!page.trim() || tok.trim().length < 20) { toast("Paste the Page ID and the Page access token.", true); break; } t.disabled = true; const r = await nat("fbConnect", { pageId: page, token: tok }); t.disabled = false; if (r.ok) { toast("Connected to " + r.pageName); renderMain(); } else toast(r.error || "Couldn't connect", true); break; }
    case "fbForget": { if (!armed(t, "Tap again to disconnect")) break; await nat("fbForget", {}); renderMain(); break; }
  }
});
let adTimer;
function onAdField(e) {
  const el = e.target, ds = el.dataset;
  if (ds.wabiz && e.type === "change") { settings().waPkg = el.checked ? "com.whatsapp.w4b" : "com.whatsapp"; persist(); return; }
  if (!ds.ad || !S.ad) return;
  if (ds.ad === "from") { if (e.type !== "change" || !el.value) return; const b = bizById(S.ad.bizId), k = el.value, i = +k.slice(2); if (k.startsWith("sp")) { const x = b.specials.filter(y => y.title)[i]; Object.assign(S.ad, { headline: x.title, sub: x.detail || "", price: x.price ? String(x.price) : "", pid: x.pid || "" }); } else { const p = b.products[i]; Object.assign(S.ad, { headline: p.name, sub: "", price: p.price ? String(p.price) : "", pid: p.id }); } openAdEditor(S.ad); return; }
  S.ad[ds.ad] = el.value;
  if (ds.ad === "caption") return;
  clearTimeout(adTimer); adTimer = setTimeout(drawAd, e.type === "change" ? 0 : 250);
}
document.addEventListener("input", onAdField);
document.addEventListener("change", onAdField);

/* ---- AI & business-help events ---- */
document.addEventListener("click", async e => {
  const t = e.target.closest("button"); if (!t) return;
  const ds = t.dataset;
  if (ds.aiq) { aiSend(ds.aiq); return; }
  if (ds.sale) { const [bid, pi] = ds.sale.split("|"); const b = bizById(bid), x = saleIdeas(b).find(y => y.p.id === b.products[+pi].id); if (!x) return; b.specials.push({ id: uid(), title: x.p.name + " now " + money(x.price), detail: x.pct + "% off this week", active: true, pid: x.p.id, price: x.price }); persist(); renderMain(); toast("Added to " + b.name + "'s specials"); return; }
  if (ds.ovhadd) { openExpense(null, { cat: ds.ovhcat || "other", supplier: ds.ovhadd, hasGst: true }); return; }
  switch (ds.act) {
    case "openAi": openAssistant(); break;
    case "openAiQ": { openAssistant(); const q = ds.aiqOpen; if (aiStatus().state === "ready") aiSend(q); else { const i = $("#aiIn"); if (i) i.value = q; } break; }
    case "aiSend": aiSend(); break;
    case "aiStop": try { window.GPNative.aiStop(); } catch (er) { } break;
    case "aiClear": S.ai.msgs = []; renderAi(); break;
    case "aiDl": { const r = await nat("aiDownload", { wifiOnly: ds.wifi === "1" }); if (!r.ok) toast(r.error || "Couldn't start the download", true); renderAi(); break; }
    case "aiGetKey": try { window.GPNative.openUrl("https://aistudio.google.com/apikey"); } catch (er) { window.open("https://aistudio.google.com/apikey"); } break;
    case "aiSaveKey": { const k = ($("#ai_key") || {}).value || ""; if (k.trim().length < 20) { toast("Paste the whole key.", true); break; } t.disabled = true; await nat("aiSetKey", { key: k.trim() }); const el = $("#aiKeyRes"); if (el) el.innerHTML = '<p class="hint">Checking the key…</p>'; const r = await aiAskRaw("Reply with just: OK", [], "Test", null, 0); t.disabled = false; if (r.ok) { toast("Google AI is on"); renderAi(); } else { await nat("aiSetKey", { key: "" }); if (el) el.innerHTML = '<p class="hint" style="color:var(--bad)">' + esc(r.error) + "</p>"; } break; }
    case "aiChangeKey": { if (!armed(t, "Tap again to remove the key")) break; await nat("aiSetKey", { key: "" }); renderAi(); break; }
    case "aiUseDevice": settings().ai = { provider: "device" }; persist(); renderAi(); break;
    case "aiUseCloud": settings().ai = { provider: "cloud" }; persist(); renderAi(); break;
    case "aiDel": { if (!armed(t, "Tap again to remove")) break; await nat("aiDelete", {}); renderAi(); toast("AI removed from this phone"); break; }
    case "scanInv": scanSupplierInvoice(); break;
    case "scanAi": scanWithAi(); break;
    case "scanText": { const el = $("#scanRaw"); if (el && S.scan) el.innerHTML = el.innerHTML ? "" : '<div class="card"><div style="white-space:pre-wrap;font-family:ui-monospace,monospace;font-size:11.5px">' + esc(S.scan.text) + "</div></div>"; break; }
  }
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target && e.target.id === "aiIn") { e.preventDefault(); aiSend(); } });

/* ================= picker (replaces the Android pop-up list for every dropdown) ================= */
function selectLabel(sel) {
  const dd = sel.closest(".dd"); if (dd && dd.querySelector("span")) return dd.querySelector("span").textContent;
  const f = sel.closest(".field"); if (f && f.querySelector("label")) return f.querySelector("label").textContent;
  return sel.getAttribute("aria-label") || "Choose";
}
function openPicker(sel) {
  const opts = [...sel.options], groups = [];
  let placeholder = "";
  opts.forEach((o, i) => {
    if (o.value === "" && i === 0 && /…$|\.\.\.$/.test(o.text)) { placeholder = o.text; return; }
    const m = /^([^:]{2,24}):\s(.+)$/.exec(o.text), g = m ? m[1] : "", label = m ? m[2] : o.text;
    let grp = groups.find(x => x.g === g); if (!grp) { grp = { g, items: [] }; groups.push(grp); }
    grp.items.push({ i, label, sel: o.selected && !(o.value === "" && placeholder), dis: o.disabled });
  });
  const many = opts.length > 10, tick = '<svg class="tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  const back = document.createElement("div"); back.className = "pk-back";
  back.innerHTML = '<div class="pk" role="dialog" aria-modal="true" aria-label="' + esc(selectLabel(sel)) + '"><div class="grab"></div><h3>' + esc(placeholder ? placeholder.replace(/…$/, "") : selectLabel(sel)) + "</h3>" + (many ? '<input class="srch" type="search" placeholder="Search" aria-label="Search">' : "") + '<div class="opts" role="listbox">' +
    groups.map(gr => (gr.g ? '<div class="grp">' + esc(gr.g) + (gr.g.endsWith("s") ? "" : "s") + "</div>" : "") + gr.items.map(it => '<button class="opt" type="button" role="option" data-pi="' + it.i + '" aria-selected="' + it.sel + '"' + (it.dis ? " disabled" : "") + "><span>" + esc(it.label) + "</span>" + (it.sel ? tick : "") + "</button>").join("")).join("") + "</div></div>";
  document.body.appendChild(back);
  const close = () => { back.remove(); document.removeEventListener("keydown", onKey); sel.focus({ preventScroll: true }); };
  const onKey = e => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", onKey);
  back.addEventListener("click", e => {
    if (e.target === back) { close(); return; }
    const b = e.target.closest(".opt"); if (!b || b.disabled) return;
    const i = +b.dataset.pi; close();
    if (sel.selectedIndex !== i) { sel.selectedIndex = i; sel.dispatchEvent(new Event("input", { bubbles: true })); sel.dispatchEvent(new Event("change", { bubbles: true })); }
  });
  const srch = back.querySelector(".srch");
  if (srch) srch.addEventListener("input", () => { const q = srch.value.toLowerCase(); back.querySelectorAll(".opt").forEach(b => b.hidden = q && !b.textContent.toLowerCase().includes(q)); back.querySelectorAll(".grp").forEach(g => { let n = g.nextElementSibling, any = false; while (n && n.classList.contains("opt")) { if (!n.hidden) any = true; n = n.nextElementSibling; } g.hidden = !any; }); });
  const cur = back.querySelector('.opt[aria-selected="true"]'); if (cur) cur.scrollIntoView({ block: "center" });
  window.pickerOpen = close;
}
/* Taps land on the box around a select (selects ignore taps), so find the select under the finger. */
document.addEventListener("click", e => {
  if (e.target.closest(".pk-back")) return;
  const x = e.clientX, y = e.clientY;
  if (e.target.closest("button,a,input,textarea")) return;
  const top = document.elementFromPoint(x, y); if (!top) return;
  const hit = [...document.querySelectorAll("select")].find(s => {
    if (s.disabled || s.multiple || !s.offsetParent) return false;
    const holder = s.closest(".dd") || s.parentElement;
    if (!holder || !holder.contains(top)) return false;            // only the box actually under the finger
    if (S.sheet && !s.closest(".sheet") ) return false;              // a page behind an open screen can't be tapped
    const box = (s.closest(".dd") || s).getBoundingClientRect();
    return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
  });
  if (hit) { e.preventDefault(); e.stopPropagation(); openPicker(hit); }
}, true);
document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.tagName === "SELECT") { e.preventDefault(); openPicker(e.target); } });

Object.assign(ICO, {
  user: '<circle class="f" cx="12" cy="8.3" r="3.8"/><circle cx="12" cy="8.3" r="3.8"/><path d="M4.2 20c1-4.3 3.9-6.6 7.8-6.6s6.8 2.3 7.8 6.6"/>',
  camera: '<path class="f" d="M4 8.5h3.2l1.3-2h7l1.3 2H20v11H4z"/><path d="M4 8.5h3.2l1.3-2h7l1.3 2H20v11H4zM12 18.2a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/>',
  finger: '<path d="M7.5 5.5A7 7 0 0 1 19 11v2M5 9a7 7 0 0 0-.5 2.6V14M8 20c.8-1.5 1.2-3.3 1.2-5.2V11a2.8 2.8 0 0 1 5.6 0v2.4M12 11v3.5c0 2.5-.8 4.8-2.1 6.5M15.6 16.5c-.3 1.6-.8 3-1.6 4.2M18.8 15.5c-.1 1-.3 2-.6 2.9"/>',
  scan: '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M4 12h16"/>',
  print: '<path class="f" d="M4 9h16v8H4z"/><path d="M7 9V4h10v5M4 9h16v8h-3M7 17H4V9M7 14h10v6H7z"/>',
  table: '<rect class="f" x="3.5" y="4.5" width="17" height="15" rx="2"/><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 9.5v10"/>',
  lock: '<rect class="f" x="5" y="10.5" width="14" height="10" rx="2"/><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2.5"/>'
});
/* ================= look: light / dark and app colour ================= */
const ACCENTS = [
  ["blue", "Blue", { gold: "#1A73E8", g2: "#4C8DF0", cow: "#185ABC", soft: "#E8F0FE", ink: "#174EA6", hi: "#D2E3FC", bar: "#1B2230", on: "#FFFFFF" }, { gold: "#8AB4F8", g2: "#AECBFA", cow: "#669DF6", soft: "#1E2A3D", ink: "#D2E3FC", hi: "#D2E3FC", bar: "#13151F", barMuted: "#9AA0A6", on: "#0B1A33" }],
  ["saffron", "Sunrise", { gold: "#FF6F61", g2: "#FFC857", cow: "#D6409F", soft: "#FDE7E6", ink: "#7A2340", hi: "#FFD9D0", bar: "#241320", on: "#2A1020" }, { gold: "#FF8F7A", g2: "#FFD27A", cow: "#E573B9", soft: "#3A1E2A", ink: "#F6CBDD", hi: "#FFD9D0", bar: "#1E1420", barMuted: "#B89AA8", on: "#2A1020" }],
  ["rose", "Flamingo", { gold: "#E8529A", g2: "#FF8FC0", cow: "#7C4FE0", soft: "#FBE4F1", ink: "#5B1E63", hi: "#FFD3EC", bar: "#201A30", on: "#200A2A" }, { gold: "#F27AB3", g2: "#FFADD1", cow: "#9E78EE", soft: "#2E1C34", ink: "#F2C9E4", hi: "#FFD3EC", bar: "#1A1526", barMuted: "#B9A0C4", on: "#200A2A" }],
  ["ocean", "Lagoon", { gold: "#2BA7D1", g2: "#5FE0D0", cow: "#4B5FE0", soft: "#DDF5F3", ink: "#114A5E", hi: "#C6F3EA", bar: "#122233", on: "#06212A" }, { gold: "#54C2E8", g2: "#79EFDB", cow: "#7C8CF2", soft: "#12302E", ink: "#B6EDE3", hi: "#C6F3EA", bar: "#101C28", barMuted: "#8FAEBB", on: "#06212A" }],
  ["mint", "Citrus", { gold: "#2FBF84", g2: "#B7E04A", cow: "#17A9B5", soft: "#E4F7E0", ink: "#15603E", hi: "#D4F7B0", bar: "#132A1F", on: "#06220F" }, { gold: "#52D99E", g2: "#CDEF78", cow: "#3FC7D1", soft: "#15312A", ink: "#C7EFBE", hi: "#D4F7B0", bar: "#101D16", barMuted: "#8FBBA0", on: "#06220F" }],
  ["berry", "Grape", { gold: "#9B4FE0", g2: "#E07AE0", cow: "#4F3FCB", soft: "#F0E4FB", ink: "#44206E", hi: "#E8D2FF", bar: "#1E1630", on: "#140A2A" }, { gold: "#B47AEE", g2: "#EBA3EE", cow: "#7E72E6", soft: "#2A2040", ink: "#DCC6F7", hi: "#E8D2FF", bar: "#171324", barMuted: "#AC9BC0", on: "#140A2A" }],
  ["chilli", "Ember", { gold: "#E8742E", g2: "#F7C34B", cow: "#D1352B", soft: "#FCEBD6", ink: "#7A2A10", hi: "#FFD9A0", bar: "#2A1A14", on: "#2A0E02" }, { gold: "#F2953F", g2: "#F7D479", cow: "#E3584B", soft: "#3A2314", ink: "#F7D4AE", hi: "#FFD9A0", bar: "#20150F", barMuted: "#C2A391", on: "#2A0E02" }],
  ["graphite", "Nebula", { gold: "#5A5FD6", g2: "#8E93E8", cow: "#39408F", soft: "#E7E8F6", ink: "#272C5C", hi: "#D4D6F2", bar: "#181A28", on: "#FFFFFF" }, { gold: "#9398EE", g2: "#B7BAF3", cow: "#5E63C0", soft: "#262A42", ink: "#CBCEF2", hi: "#D4D6F2", bar: "#13141C", barMuted: "#9DA0BE", on: "#12131C" }]
];
const THEMES = [["auto", "Match phone"], ["light", "Light"], ["dark", "Dark"], ["night", "Night (warm, dim)"]];
function prefs() { const d = D(); if (!d.prefs) d.prefs = { theme: "auto", accent: "blue", ux2: 1 }; const p = d.prefs; if (!p.ux2) { p.ux2 = 1; if (!p.accent || p.accent === "saffron") p.accent = "blue"; if (p.colors) ["bg", "surface", "sunk"].forEach(k => delete p.colors[k]); } return p; }
function profile() { const d = D(); if (!d.profile) d.profile = { photo: "", name: "" }; return d.profile; }
function paintAvatar() {
  const p = profile(), el = $("#avImg"), ic = $("#avIco"), btn = $("#avatarBtn");
  if (!el) return;
  if (p.photo) { el.src = p.photo; el.hidden = false; if (ic) ic.hidden = true; if (btn) btn.classList.add("has"); }
  else { el.hidden = true; if (ic) ic.hidden = false; if (btn) btn.classList.remove("has"); }
}
function pickAvatar() {
  if (NATIVE) { nat("pickImage", {}).then(r => { if (r.ok && r.dataUrl) { profile().photo = r.dataUrl; persist(); paintAvatar(); toast("Profile photo updated"); } else if (r.error && r.error !== "Cancelled") toast(r.error, true); }); return; }
  const inp = $("#avatarFile"); if (!inp) return;
  inp.onchange = () => {
    const file = inp.files[0]; if (!file) return;
    const img = new Image();
    img.onload = () => { const max = 320, sc = Math.min(1, max / Math.max(img.width, img.height)); const cv = document.createElement("canvas"); cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc); cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); profile().photo = cv.toDataURL("image/jpeg", 0.9); URL.revokeObjectURL(img.src); persist(); paintAvatar(); toast("Profile photo updated"); };
    img.src = URL.createObjectURL(file); inp.value = "";
  };
  inp.click();
}
function avatarMenu() {
  const p = profile();
  openSheet("avatar", "Profile photo", '<div class="stack" style="align-items:center;text-align:center">' +
    (p.photo ? '<img src="' + esc(p.photo) + '" alt="" style="width:96px;height:96px;border-radius:50%;object-fit:cover;box-shadow:var(--shadow)">' : '<div style="width:96px;height:96px;border-radius:50%;background:linear-gradient(135deg,var(--gold-2),var(--gold) 55%,var(--cow));display:grid;place-items:center;color:var(--on-gold)">' + icon("user", "ic-lg") + "</div>") +
    '<button class="btn pri" type="button" data-act="pickAvatar">' + (p.photo ? "Change photo" : "Choose photo") + "</button>" +
    (p.photo ? '<button class="btn sm danger" type="button" data-act="clearAvatar">Remove photo</button>' : "") +
    '<p class="hint">Shown at the top of the app. Just for you — it never appears on invoices or ads.</p></div>');
}
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rgbHex(r) { return "#" + r.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join(""); }
function mixHex(a, b, t) { const x = hexRgb(a), y = hexRgb(b); return rgbHex(x.map((v, i) => v + (y[i] - v) * t)); }
function hslHex(h, sat, l) { sat /= 100; l /= 100; const k = n => (n + h / 30) % 12, f = n => l - sat * Math.min(l, 1 - l) * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return rgbHex([f(0) * 255, f(8) * 255, f(4) * 255]); }
function customAccent(hex) {
  const lum = (r => (0.299 * r[0] + 0.587 * r[1] + 0.114 * r[2]))(hexRgb(hex));
  const on = lum > 150 ? "#1A1A1A" : "#FFFFFF", cow = mixHex(hex, "#7C4FE0", 0.5);
  const L = { gold: hex, g2: mixHex(hex, "#FFFFFF", 0.35), cow, soft: mixHex(hex, "#FFFFFF", 0.88), ink: mixHex(hex, "#000000", 0.55), hi: mixHex(hex, "#FFFFFF", 0.75), bar: mixHex(hex, "#000000", 0.82), on };
  const D = { gold: mixHex(hex, "#FFFFFF", 0.2), g2: mixHex(hex, "#FFFFFF", 0.45), cow: mixHex(cow, "#FFFFFF", 0.2), soft: mixHex(hex, "#13151F", 0.82), ink: mixHex(hex, "#FFFFFF", 0.75), hi: mixHex(hex, "#FFFFFF", 0.75), bar: mixHex(hex, "#000000", 0.85), barMuted: mixHex(hex, "#FFFFFF", 0.5), on };
  return [hex, "Custom", L, D];
}
function accentOf(k) { if (/^#[0-9a-f]{6}$/i.test(k || "")) return customAccent(k); return ACCENTS.find(a => a[0] === k) || ACCENTS[0]; }
const COLOR_KEYS = [["bg", "Page background"], ["surface", "Boxes and cards"], ["sunk", "Tab and filter tray"], ["ink", "Main text"], ["muted", "Small grey text"], ["line", "Divider lines"], ["gold", "Buttons and accent"], ["bad", "Owing / overdue red"], ["ok", "Paid green"]];
function colorCss(p) {
  const c = p.colors || {}, v = [], ok = k => /^#[0-9a-f]{6}$/i.test(c[k] || "");
  COLOR_KEYS.forEach(([k]) => { if (ok(k)) v.push("--" + k + ":" + c[k]); });
  if (ok("gold")) v.push("--gold-2:" + mixHex(c.gold, "#FFFFFF", .3), "--gold-soft:" + mixHex(c.gold, "#FFFFFF", .86), "--gold-ink:" + mixHex(c.gold, "#000000", .45), "--on-gold:" + inkOn(c.gold));
  if (ok("bad")) v.push("--bad-soft:" + mixHex(c.bad, "#FFFFFF", .85));
  if (ok("ok")) v.push("--ok-soft:" + mixHex(c.ok, "#FFFFFF", .85));
  return v.length ? ":root{" + v.join(";") + "}" : "";
}
function themeCss(p) {
  const A = accentOf(p.accent);
  const acc = (c, dark) => "--gold:" + c.gold + ";--gold-2:" + c.g2 + ";--cow:" + c.cow + ";--gold-soft:" + c.soft + ";--gold-ink:" + c.ink + ";--gold-hi:" + c.hi + ";--appbar:" + c.bar + ";--on-gold:" + c.on + ";" + (dark ? "--appbar-muted:" + c.barMuted + ";" : "");
  // one cool, soft-shadow base for every accent colour — the accent only drives gold/gold-2/cow/appbar above
  const L = "--bg:#F8F9FA;--surface:#FFFFFF;--sunk:#F1F3F4;--ink:#202124;--muted:#5F6368;--line:#DADCE0;" +
    "--ok:#1F9D6E;--ok-soft:#DEF5EA;--warn:#C9870C;--warn-soft:#FDEFD2;--bad:#E04F45;--bad-soft:#FCE2DF;--plain:#3E6FD1;--mint:#1F9D6E;--shadow:0 1px 2px rgba(23,26,43,.07);--shadow-lg:0 16px 32px -12px rgba(23,26,43,.22),0 32px 64px -28px rgba(23,26,43,.26);--appbar-ink:#FFFFFF;--appbar-muted:#A9B0C0;color-scheme:light;" + acc(A[2], false);
  const Dk = "--bg:#13151F;--surface:#1C1F2E;--sunk:#242837;--ink:#F3F4FA;--muted:#B7BBCF;--line:#2E3242;" +
    "--ok:#4FD69C;--ok-soft:#153327;--warn:#F2BE5D;--warn-soft:#382B10;--bad:#F38A80;--bad-soft:#3A1E1B;--plain:#7FA6F0;--mint:#4FD69C;--shadow:0 2px 6px -2px rgba(0,0,0,.35),0 20px 44px -20px rgba(0,0,0,.55);--shadow-lg:0 20px 40px -16px rgba(0,0,0,.6),0 36px 72px -24px rgba(0,0,0,.65);--appbar-ink:#FFFFFF;color-scheme:dark;" + acc(A[3], true);
  const X = colorCss(p);
  if (p.theme === "light") return ":root{" + L + "}" + X;
  if (p.theme === "dark") return ":root{" + Dk + "}" + X;
  if (p.theme === "night") return ":root{" + Dk + "--bg:#17120F;--surface:#221B16;--sunk:#2C231C;--ink:#E9DCCB;--muted:#B9A892;--line:#3A2E24;--ok-soft:#1A2A1F;--warn-soft:#33260F;--bad-soft:#35201B;}" + X;
  return ":root{" + L + "}@media (prefers-color-scheme: dark){:root{" + Dk + "}}" + X;
}
function isDark() { const p = prefs(); return p.theme === "dark" || p.theme === "night" || (p.theme !== "light" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches); }
function applyTheme() {
  const p = prefs(); let el = document.getElementById("themeCss");
  if (!el) { el = document.createElement("style"); el.id = "themeCss"; document.head.appendChild(el); }
  el.textContent = themeCss(p);
  const dk = isDark();
  document.documentElement.classList.toggle("dk", dk);
  document.documentElement.classList.toggle("flat", !!p.flat);
  document.documentElement.style.zoom = String((p.textSize || 100) / 100);
  if (NATIVE) nat("setBars", { status: p.theme === "night" ? "#17120F" : dk ? "#13151F" : "#F8F9FA", nav: p.theme === "night" ? "#221B16" : dk ? "#1C1F2E" : "#FFFFFF", lightNav: !dk, lightStatus: !dk });
}
function pbHue(c) { if (!/^#[0-9a-f]{6}$/i.test(c || "")) return 270; const [r, g, bl] = hexRgb(c).map(v => v / 255), mx = Math.max(r, g, bl), mn = Math.min(r, g, bl), d = mx - mn; if (!d) return 0; let h = mx === r ? ((g - bl) / d) % 6 : mx === g ? (bl - r) / d + 2 : (r - g) / d + 4; return Math.round((h * 60 + 360) % 360); }
function pbLight(c) { if (!/^#[0-9a-f]{6}$/i.test(c || "")) return 55; const [r, g, bl] = hexRgb(c).map(v => v / 255); return Math.max(25, Math.min(75, Math.round((Math.max(r, g, bl) + Math.min(r, g, bl)) * 50))); }
document.addEventListener("input", e => {
  const t = e.target; if (!t || (t.id !== "pbHue" && t.id !== "pbLight")) return;
  const hex = hslHex(Number($("#pbHue").value), 78, Number($("#pbLight").value));
  prefs().accent = hex; applyTheme(); const d = $("#pbDot"); if (d) d.style.background = hex;
  document.querySelectorAll("[data-accent]").forEach(b => b.setAttribute("aria-pressed", "false"));
  clearTimeout(S.pbT); S.pbT = setTimeout(persist, 400);
});
function lookPreview() {
  return '<div class="pvwrap" aria-label="Live preview"><div class="pv"><div class="pv-h">× &nbsp;AFG Restaurant</div><div class="pv-b">' +
    '<small class="lbl">Owing</small><div class="cv-amt" style="color:var(--bad)">$550.00</div><div class="cv-bits">1 unpaid · 1 overdue · last 15 May 2026</div>' +
    '<div class="utabs" style="margin-top:8px"><button type="button" aria-pressed="true">Invoices</button><button type="button">Usually buys</button><button type="button">Activity</button></div>' +
    '<div class="fseg" style="margin:10px 0"><button type="button" aria-pressed="true">Unpaid <i>1</i></button><button type="button">Paid <i>3</i></button><button type="button">All <i>4</i></button></div>' +
    '<div class="list"><div class="row"><div class="main"><div class="t">Invoice 015</div><div class="sub">15 May 2026 · due 20 May</div></div><div class="amt"><b class="num">$550.00</b><span class="pill p-over">Overdue</span></div></div>' +
    '<div class="row"><div class="main"><div class="t">Invoice 013</div><div class="sub">5 Mar 2026</div></div><div class="amt"><b class="num">$412.50</b><span class="pill p-paid">Paid</span></div></div></div>' +
    '<div style="display:flex;gap:8px;margin-top:10px"><span class="btn" style="flex:1">Edit details</span><span class="btn pri" style="flex:1">+ New invoice</span></div></div></div>' +
    '<div id="colEd" hidden><div class="ced-h"><b id="colEdName"></b><span id="colEdHex"></span><button class="btn sm" type="button" data-coldone>Done</button></div>' +
    '<label class="ced-r"><span>Colour</span><input type="range" data-hsl="h" min="0" max="359"></label><label class="ced-r"><span>Strength</span><input type="range" data-hsl="s" min="0" max="100"></label><label class="ced-r"><span>Light / dark</span><input type="range" data-hsl="l" min="3" max="97"></label></div></div>';
}
function lookExtra(p) {
  const cs = getComputedStyle(document.documentElement), c = p.colors || {};
  const cur = k => c[k] || ((x) => /^#[0-9a-f]{6}$/i.test(x) ? x : "#888888")(cs.getPropertyValue("--" + k).trim());
  return '<label class="toggle"><input type="checkbox" data-decoroff' + (p.decorOff ? " checked" : "") + '> Hide the background art</label>' +
    '<div class="lbl" style="margin-top:12px">Text size</div><div class="seg" role="group" aria-label="Text size">' + [[100, "Normal"], [112, "Large"], [125, "Extra large"]].map(([v, l]) => '<button type="button" data-textsize="' + v + '" aria-pressed="' + ((p.textSize || 100) === v) + '">' + l + "</button>").join("") + "</div>" +
    '<div class="lbl" style="margin-top:12px">Layout</div><label class="toggle"><input type="checkbox" data-flat' + (p.flat ? " checked" : "") + '> Flat pages: no boxes, just lines</label>' +
    '<div class="lbl" style="margin-top:12px">Colours: tap a box to change it</div>' + lookPreview() + '<div class="colgrid">' + COLOR_KEYS.map(([k, l]) => '<button class="colrow" type="button" data-colpick="' + k + '" data-collabel="' + l + '"><span>' + l + '</span><i class="colsw" style="background:' + cur(k) + '"></i></button>').join("") + '</div>' +
    '<button class="btn sm" type="button" data-colreset>Reset colours</button>';
}
function hexHsl(hex) { const [r, g, b] = hexRgb(hex).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; let h = 0, sat = 0; if (d) { sat = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = Math.round((h * 60 + 360) % 360); } return [h, Math.round(sat * 100), Math.round(l * 100)]; }
document.addEventListener("click", e => {
  const ts = e.target.closest("[data-textsize]"); if (ts) { prefs().textSize = Number(ts.dataset.textsize); persist(); applyTheme(); document.querySelectorAll("[data-textsize]").forEach(x => x.setAttribute("aria-pressed", String(x === ts))); return; }
  const b = e.target.closest("[data-colpick]"); if (!b) { if (e.target.closest("[data-coldone]")) { const ed = $("#colEd"); if (ed) ed.hidden = true; document.querySelectorAll(".colrow.on").forEach(x => x.classList.remove("on")); } return; }
  const ed = $("#colEd"); if (!ed) return; S.colKey = b.dataset.colpick;
  const hex = rgbHex(getComputedStyle(b.querySelector(".colsw")).backgroundColor.match(/\d+/g).slice(0, 3).map(Number)), [h, sat, l] = hexHsl(hex);
  document.querySelectorAll(".colrow.on").forEach(x => x.classList.remove("on")); b.classList.add("on");
  ed.hidden = false; $("#colEdName").textContent = b.dataset.collabel; ed.querySelector("[data-hsl=h]").value = h; ed.querySelector("[data-hsl=s]").value = sat; ed.querySelector("[data-hsl=l]").value = l; $("#colEdHex").textContent = hex;
});
document.addEventListener("input", e => {
  const t = e.target; if (!t || !t.dataset || !t.dataset.hsl || !S.colKey) return;
  const ed = $("#colEd"), hex = hslHex(Number(ed.querySelector("[data-hsl=h]").value), Number(ed.querySelector("[data-hsl=s]").value), Number(ed.querySelector("[data-hsl=l]").value));
  const p = prefs(); (p.colors = p.colors || {})[S.colKey] = hex; applyTheme(); $("#colEdHex").textContent = hex;
  const sw = document.querySelector('[data-colpick="' + S.colKey + '"] .colsw'); if (sw) sw.style.background = hex;
  clearTimeout(S.colT); S.colT = setTimeout(persist, 400);
});
document.addEventListener("change", e => {
  const t = e.target; if (!t || !t.dataset) return;
  if ("flat" in t.dataset) { prefs().flat = t.checked; applyTheme(); persist(); }
  else if ("decoroff" in t.dataset) { prefs().decorOff = t.checked; persist(); renderMain(); }
});
document.addEventListener("click", e => { const b = e.target.closest("[data-colreset]"); if (!b) return; delete prefs().colors; applyTheme(); persist(); const el = $("#lookCard"); if (el) el.outerHTML = lookCard(); toast("Colours reset"); });
function lookCard() {
  const p = prefs();
  return '<div class="card stack" id="lookCard"><h3>Look</h3><div class="seg" role="group" aria-label="Theme">' + THEMES.map(([k, l]) => '<button type="button" data-theme="' + k + '" aria-pressed="' + (p.theme === k) + '">' + l + "</button>").join("") + "</div>" +
    '<div class="accents">' + ACCENTS.map(a => '<button type="button" class="acc" data-accent="' + a[0] + '" aria-pressed="' + (p.accent === a[0]) + '" aria-label="' + a[1] + '"><span style="background:linear-gradient(135deg,' + a[2].g2 + "," + a[2].gold + " 60%," + a[2].cow + ')"></span></button>').join("") + "</div>" +
    '<div class="paintbox"><span class="pb-dot" id="pbDot" style="background:' + (/^#/.test(p.accent || "") ? p.accent : "var(--gold)") + '"></span><div class="pb-sliders"><input type="range" id="pbHue" min="0" max="359" value="' + pbHue(p.accent) + '" aria-label="Colour"><input type="range" id="pbLight" min="25" max="75" value="' + pbLight(p.accent) + '" aria-label="Light or dark"></div></div>' +
    '<div class="lbl">Background art</div><div class="logo-box"><img src="' + esc(decorImgSrc()) + '" alt="" style="width:72px;height:72px;object-fit:cover;border-radius:14px;background:var(--sunk)"><div class="stack" style="flex:1"><button class="btn" type="button" data-act="pickDecor">Change image</button>' + (p.decorImg ? '<button class="btn sm danger" type="button" data-act="clearDecor">Use default</button>' : "") + '</div></div><div class="field" style="margin-top:10px"><label>Strength</label><input type="range" data-decorop min="0" max="60" value="' + Math.round(decorOp() * 100) + '" aria-label="Background art strength"></div><input type="file" id="decorFile" accept="image/*" hidden><p class="hint">The faint decorative picture behind the Home list.</p>' + lookExtra(p) + '</div>';
}

/* ================= app lock & staff mode ================= */
function lockSet() { const d = D(); if (!d.lock) d.lock = { on: false, pin: "", bio: true, staff: "", after: 1 }; return d.lock; }
async function pinHash(p) {
  const txt = "shopmate:" + p;
  try { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
  catch (e) { let h = 5381; for (const c of txt) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return "x" + h.toString(16); }
}
const LEAVE = new Set(["shareApp", "pickImage", "pickPhoto", "pickText", "scanDoc", "share", "shareFile", "shareImage", "send", "print", "unlock", "fbConnect"]);
{ const _nat = nat; nat = (m, p) => { if (LEAVE.has(m)) S.leftAt = Date.now(); return _nat(m, p); }; }
/* the maker's signature: ShopMate AI is crafted by TradeAi */
const TAI_SIG = cls => '<div class="tai-sig ' + (cls || "") + '"><i></i><small>Crafted by</small><b>TradeAi</b><i></i></div>';
let lockBuf = "";
function showLock(msg) {
  const L = lockSet(); if (!L.on || !L.pin) return;
  S.locked = true; lockBuf = ""; closeSheet(); if (window.pickerOpen) try { window.pickerOpen(); } catch (e) { }
  let el = document.getElementById("lock");
  if (!el) { el = document.createElement("div"); el.id = "lock"; el.className = "lock"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "App locked"); document.body.appendChild(el); }
  const bio = L.bio && NATIVE && nativeInfo().bio;
  el.innerHTML = '<div class="lk-in"><img src="icon.png" alt="" class="lk-logo"><h2 class="bw">ShopMate <span class="goldtx">AI</span></h2><p class="lk-sub">' + esc(curBiz().name ? "Welcome back, " + curBiz().name : "Welcome back") + '</p><p id="lkMsg">' + esc(msg || "Enter your PIN") + '</p><div class="lk-dots" aria-hidden="true">' + "<i></i>".repeat(4) + '</div><div class="lk-pad">' +
    [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => '<button type="button" data-lk="' + n + '">' + n + "</button>").join("") +
    (bio ? '<button type="button" data-lk="bio" aria-label="Use fingerprint">' + icon("finger") + "</button>" : "<span></span>") + '<button type="button" data-lk="0">0</button><button type="button" data-lk="del" aria-label="Delete">⌫</button></div>' +
    (NATIVE ? '<button type="button" class="lk-forgot" data-lk="device">' + (DESKTOP || WEB ? "Forgot PIN?" : "Forgot PIN? Use your phone\'s screen lock") + "</button>" : "") + "</div>" + TAI_SIG("tai-lock");
  el.hidden = false; document.body.classList.add("locked");
  try { const cb = curBiz() || {}; [cb.banner, cb.logo, decorImgSrc()].filter(Boolean).forEach(u => { const im = new Image(); im.src = u; if (im.decode) im.decode().catch(() => { }); }); } catch (e) { }
  setTimeout(() => { try { if (S.locked) renderMain(); } catch (e) { } }, 30);
  if (bio) setTimeout(() => lockBio(false), 350);
}
function lockDots() { document.querySelectorAll(".lk-dots i").forEach((d, i) => d.classList.toggle("on", i < lockBuf.length)); }
async function lockBio(device) {
  const r = await nat("unlock", { device }); S.leftAt = 0;
  if (r.ok) unlockAs(false);
  else if (device && r.error && r.error !== "cancelled") { const m = $("#lkMsg"); if (m) m.textContent = r.error; }
}
function unlockAs(staff) {
  S.locked = false; S.staffMode = !!staff; lockBuf = "";
  const el = document.getElementById("lock"); if (el) el.hidden = true;
  document.body.classList.remove("locked"); document.body.classList.toggle("staff", S.staffMode);
  if (S.staffMode) { S.remTab = "food"; goTab("reminders"); } else { renderMain(); if (S.pendingJoin) { const v = S.pendingJoin; S.pendingJoin = null; setTimeout(() => confirmJoin(v), 300); } if (S.pendingShare) { const j = S.pendingShare; S.pendingShare = null; openOrderFromMessage(j.text || "", j.image || ""); } }
}
async function lockKey(k) {
  if (k === "bio") return lockBio(false);
  if (k === "device") return lockBio(true);
  if (k === "del") { lockBuf = lockBuf.slice(0, -1); lockDots(); return; }
  if (lockBuf.length >= 4) return;
  lockBuf += k; lockDots();
  if (lockBuf.length < 4) return;
  const L = lockSet(), h = await pinHash(lockBuf);
  if (h === L.pin) return unlockAs(false);
  if (L.staff && h === L.staff) return unlockAs(true);
  const m = $("#lkMsg"); if (m) m.textContent = "Wrong PIN. Try again.";
  const pad = document.querySelector(".lk-in"); if (pad) { pad.classList.remove("shake"); void pad.offsetWidth; pad.classList.add("shake"); }
  setTimeout(() => { lockBuf = ""; lockDots(); }, 250);
}
function lockCard() {
  const L = lockSet(), bio = NATIVE ? nativeInfo().bio : true;
  if (!L.on) return '<div class="card stack" id="lockCard"><h3>App lock</h3><p class="hint">Ask for a 4-digit PIN' + (bio ? " or your fingerprint" : "") + ' when the app opens, so nobody else can see your money, wages and bank details.</p><div class="grid2"><div class="field"><label for="lk_p1">New PIN</label><input id="lk_p1" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="4 digits"></div><div class="field"><label for="lk_p2">Same PIN again</label><input id="lk_p2" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></div></div><button class="btn pri" type="button" data-act="lockOn">Turn on app lock</button></div>';
  return '<div class="card stack" id="lockCard"><h3>App lock <span class="pill p-paid">On</span></h3>' +
    (bio ? '<label class="toggle"><input type="checkbox" data-lockset="bio"' + (L.bio ? " checked" : "") + "> Unlock with fingerprint too</label>" : "") +
    '<div class="field"><label for="lk_after">Lock again when I leave the app for</label><select id="lk_after" data-lockset="after">' + [[0, "any time (straight away)"], [1, "1 minute"], [5, "5 minutes"], [15, "15 minutes"], [60, "1 hour"]].map(([v, l]) => '<option value="' + v + '"' + (Number(L.after) === v ? " selected" : "") + ">" + l + "</option>").join("") + "</select></div>" +
    '<div class="sub-card stack"><b>Staff mode</b><p class="hint">Give staff their own PIN. It opens only the food safety logbook and maintenance jobs: no money, wages, customers or AI.' + (bio ? " Fingerprints saved on this phone always open the full app." : "") + "</p>" +
    (L.staff ? '<div class="grid2"><button class="btn sm" type="button" data-act="staffPinOff">Remove staff PIN</button><button class="btn sm" type="button" data-act="lockNow">Lock now</button></div>' : '<div class="grid2" style="align-items:end"><div class="field"><label for="lk_s">Staff PIN</label><input id="lk_s" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="4 digits"></div><button class="btn" type="button" data-act="staffPinSet">Set staff PIN</button></div>') + "</div>" +
    '<div class="grid2"><div class="field"><label for="lk_c1">Change PIN</label><input id="lk_c1" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="new 4 digits"></div><button class="btn" type="button" data-act="lockChange" style="align-self:end">Change</button></div>' +
    '<button class="btn danger" type="button" data-act="lockOff">Turn off app lock</button>' +
    '<p class="hint">Forgot your PIN? The lock screen lets you in with your phone\'s own screen lock.</p></div>';
}
function rerenderCard(id, html) { const el = document.getElementById(id); if (el) el.outerHTML = html; }

/* ================= backup ================= */
function backupAge() { const lb = D().lastBackup; return lb ? (Date.now() - new Date(lb).getTime()) / 864e5 : null; }
function hasRealData() { return D().invoices.some(i => !i.sample) || D().expenses.length || (D().takings || []).length || D().foodLog.length; }
function autoBackup() { if (hasLink() && (backupAge() == null || backupAge() > 1)) driveBackup(true); }
function backupJson() { return JSON.stringify({ app: "gp-invoices", version: 2, savedAt: new Date().toISOString(), data: S.data }); }
async function backupFile() {
  const name = "ShopMate AI backup " + todayStr() + ".json", content = backupJson();
  if (NATIVE) { const r = await nat("shareFile", { filename: name, content, mime: "application/json", subject: name.replace(/\.json$/, "") }); if (!r.ok) { toast(r.error || "Couldn't save", true); return; } }
  else { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([content], { type: "application/json" })); a.download = name; a.click(); }
  D().lastFileBackup = new Date().toISOString(); persist();
}
function restoreFrom(text) {
  try { const j = JSON.parse(text); if (!j || j.app !== "gp-invoices" || !j.data) throw 0; try { localStorage.removeItem("gp-sync-base"); } catch (e2) { } S.data = normalise(j.data); sortAll(); persist(); S.sd = null; S.sdDirty = false; applyTheme(); renderMain(); toast("Restored from the backup file"); }
  catch (e) { toast("That file isn't a ShopMate AI backup.", true); }
}
function backupCard() {
  const age = backupAge(), lf = D().lastFileBackup;
  return '<div class="card stack" id="backupCard"><h3>Backup</h3><p class="hint">' + (hasLink() ? "Backs up to your Google Drive by itself once a day when you open the app. " : "Connect the Google link above and the app backs up to your Drive by itself once a day. ") +
    "Last Drive backup: <b>" + (age == null ? "never" : age < 1 ? "today" : Math.floor(age) + " day" + (Math.floor(age) === 1 ? "" : "s") + " ago") + "</b>" + (lf ? " · last backup file: " + esc(niceDate(lf.slice(0, 10))) : "") + ".</p>" +
    '<div class="grid2"><button class="btn" type="button" data-act="backupFile">Save a backup file</button><button class="btn" type="button" data-act="restoreFile">Restore from a file</button></div><p class="hint">A backup file can be saved to Drive, email or a USB stick and opened on a new phone or computer. To move your data between your phone and the Windows app: save a backup file on one, restore it on the other.</p></div>';
}

/* ================= daily takings (till / EFTPOS sales) ================= */
function takList() { const d = D(); if (!Array.isArray(d.takings)) d.takings = []; return d.takings; }
function takCalc(t) {
  const b = bizById(t.bizId), total = r2((Number(t.cash) || 0) + (Number(t.card) || 0) + (Number(t.other) || 0));
  if (!b.gstRegistered) return { total, gst: 0, free: total };
  const rate = (Number(b.gstRate) >= 0 && b.gstRate !== "" ? Number(b.gstRate) : 10) / 100;
  let gst;
  if (t.gst !== "" && t.gst != null) gst = Number(t.gst) || 0;
  else { const pct = b.takeGstPct === "" || b.takeGstPct == null ? 100 : Number(b.takeGstPct); gst = total * pct / 100 * rate / (1 + rate); }
  gst = r2(gst); const taxable = rate ? r2(gst * (1 + rate) / rate) : 0;
  return { total, gst, free: r2(Math.max(0, total - taxable)) };
}
function takingsIn(from, to, bizId) {
  const inB = x => bizId ? x.bizId === bizId : (S.data.activeBiz === "all" || x.bizId === S.data.activeBiz);
  const list = takList().filter(t => inB(t) && t.date >= from && t.date <= to).sort((a, b) => a.date.localeCompare(b.date));
  let total = 0, gst = 0, free = 0, cash = 0, card = 0;
  list.forEach(t => { const c = takCalc(t); total += c.total; gst += c.gst; free += c.free; cash += Number(t.cash) || 0; card += (Number(t.card) || 0) + (Number(t.other) || 0); });
  return { list, total: r2(total), gst: r2(gst), free: r2(free), ex: r2(total - gst), cash: r2(cash), card: r2(card), n: list.length };
}
function viewTakings() {
  const [from, to, label] = periodRange(S.rep.period), tk = takingsIn(from, to);
  let h = periodChips();
  h += '<div class="grid2" style="margin-bottom:10px"><button class="btn pri" type="button" data-act="newTakings">＋ Today\'s takings</button><button class="btn" type="button" data-act="scanTakings">' + icon("scan") + " Scan till / EFTPOS slip</button></div>";
  if (!tk.n) return h + '<div class="empty"><h3>No takings entered for ' + esc(label.toLowerCase()) + "</h3>At closing, enter the day's cash and card totals (from the till or EFTPOS end-of-day report). They're added to your sales, GST and profit, so the numbers show the whole shop, not just invoices.</div>" + exportBtn("takings");
  const days = tk.n;
  h += '<div class="kpis">' + stat("Takings", money(tk.total), days + " day" + (days === 1 ? "" : "s") + " entered") + stat("Average day", money(tk.total / days), esc(label)) + stat("Cash", money(tk.cash), "counted in the till") + stat("Card", money(tk.card), "EFTPOS and other") + "</div>";
  const max = Math.max(1, ...tk.list.map(t => takCalc(t).total));
  h += '<div class="card stack" style="margin-top:8px"><div class="lbl">Takings by day</div><div class="bars" role="img" aria-label="Takings chart">' + tk.list.map(t => { const v = takCalc(t).total; return '<div style="height:' + Math.max(3, v / max * 100) + '%" title="' + esc(niceDate(t.date) + ": " + money(v)) + '"></div>'; }).join("") + "</div></div>";
  h += '<div class="list" style="margin-top:10px">' + tk.list.slice().reverse().map(t => { const c = takCalc(t); return '<button class="row" type="button" data-tak="' + esc(t.id) + '"><div class="main"><div class="t">' + esc(new Date(t.date + "T00:00:00").toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" })) + (multiBiz() && S.data.activeBiz === "all" ? " · " + esc(bizById(t.bizId).name) : "") + '</div><div class="sub">Cash ' + money(t.cash) + " · card " + money((Number(t.card) || 0) + (Number(t.other) || 0)) + (c.gst ? " · GST " + money(c.gst) : "") + (t.note ? " · " + esc(t.note) : "") + '</div></div><div class="amt"><b class="num">' + money(c.total) + "</b></div></button>"; }).join("") + "</div>";
  const regs = bizList().filter(b => b.gstRegistered && (S.data.activeBiz === "all" || b.id === S.data.activeBiz));
  if (regs.length) h += '<div class="card stack" style="margin-top:10px"><h3>GST in takings</h3><p class="hint">If you type the GST from your till report it\'s used as is. If you leave it empty, the app works it out from the share of your shop sales that has GST (for example ice cream has GST; plain milk and yoghurt don\'t).</p>' + regs.map(b => '<div class="field"><label for="tg_' + b.id + '">' + (regs.length > 1 ? esc(b.name) + ": " : "") + "Share of takings that has GST %</label><input id=\"tg_" + b.id + '" type="number" inputmode="decimal" data-takepct="' + esc(b.id) + '" value="' + esc(b.takeGstPct === "" || b.takeGstPct == null ? 100 : b.takeGstPct) + '"></div>').join("") + "</div>";
  return h + exportBtn("takings");
}
function openTakings(t, prefill) {
  const ex = t ? clone(t) : null;
  const biz = activeBiz() || bizList()[0];
  S.tk = ex || { id: null, bizId: biz.id, date: todayStr(), cash: "", card: "", other: "", gst: "", note: "" };
  if (prefill) Object.assign(S.tk, prefill);
  if (!ex) { const same = takList().find(x => x.bizId === S.tk.bizId && x.date === S.tk.date); if (same) { S.tk = Object.assign(clone(same), prefill || {}); } }
  renderTakSheet();
}
function renderTakSheet(note) {
  const t = S.tk, b = bizById(t.bizId), c = takCalc(t);
  const f = (k, l, ph, type) => '<div class="field"><label for="tk_' + k + '">' + l + '</label><input id="tk_' + k + '" data-tk="' + k + '" type="' + (type || "number") + '"' + (type ? "" : ' inputmode="decimal" step="0.01"') + ' value="' + esc(t[k]) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : "") + "></div>";
  const body = (note ? '<div class="banner"><span>' + note + "</span></div>" : "") + '<div class="card stack">' +
    (multiBiz() ? '<div class="field"><label for="tk_biz">Business</label><select id="tk_biz" data-tk="bizId">' + bizList().map(x => '<option value="' + esc(x.id) + '"' + (x.id === t.bizId ? " selected" : "") + ">" + esc(x.name) + "</option>").join("") + "</select></div>" : "") +
    f("date", "Day", "", "date") + '<div class="grid2">' + f("cash", "Cash", "0.00") + f("card", "Card / EFTPOS", "0.00") + "</div>" + f("other", "Other (online orders, vouchers…)", "0.00") +
    (b.gstRegistered ? f("gst", "GST (from your till report)", "leave empty to work it out") : "") +
    f("note", "Note", "e.g. market day, rain", "text") +
    '<div class="kv tot"><span><b>Total for the day</b></span><b class="num" id="tkTotal">' + money(c.total) + "</b></div></div>";
  openSheet("takings", t.id ? "Edit takings" : "Daily takings", body, (t.id ? '<button class="btn danger" type="button" data-act="delTakings">Delete</button>' : '<button class="btn" type="button" data-act="close">Cancel</button>') + '<button class="btn pri" type="button" data-act="saveTakings">Save</button>');
}
function saveTakings() {
  const t = S.tk; if (!t.date) { toast("Pick the day.", true); return; }
  const c = takCalc(t); if (!(c.total > 0)) { toast("Enter the cash or card amount.", true); return; }
  ["cash", "card", "other"].forEach(k => t[k] = t[k] === "" ? 0 : r2(t[k]));
  if (t.gst !== "") t.gst = r2(t.gst);
  const arr = takList();
  if (!t.id) { const dup = arr.find(x => x.bizId === t.bizId && x.date === t.date); if (dup) t.id = dup.id; }
  if (t.id) { const i = arr.findIndex(x => x.id === t.id); if (i >= 0) arr[i] = t; else arr.push(t); }
  else { t.id = "t" + uid(); t.createdAt = new Date().toISOString(); arr.push(t); }
  persist(); closeSheet(); renderMain(); toast("Takings saved: " + money(c.total));
}
function parseTakingsText(text) {
  const lines = String(text || "").split(/\n/), out = {};
  const amt = s => { const m = s.match(/-?\$?\s?(\d{1,3}(?:,\d{3})*(?:\.\d{2}))\s*$/); return m ? Number(m[1].replace(/,/g, "")) : null; };
  let best = 0;
  lines.forEach(l => {
    const a = amt(l); if (a == null) return;
    if (/cash/i.test(l) && !/cash\s*out/i.test(l)) out.cash = a;
    if (/gst/i.test(l)) out.gst = a;
    if (/(settle|net total|grand total|total sales|purchases|total)/i.test(l) && !/gst|count|refund/i.test(l) && a > best) best = a;
  });
  if (best) out.card = out.cash ? r2(Math.max(0, best - out.cash)) : best;
  for (const l of lines) { const d = parseDate((l.match(/\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}|\d{4}-\d{2}-\d{2}/) || [""])[0]); if (d) { out.date = d; break; } }
  return out;
}
async function scanTakings() {
  const r = await nat("scanDoc", {}); S.leftAt = 0;
  if (!r.ok) { if (r.error && r.error !== "Cancelled") toast(r.error, true); return; }
  let got = parseTakingsText(r.text), by = "the phone";
  const st = aiStatus();
  if (st.state === "ready" && st.cloud) {
    toast("AI is reading the slip…");
    const sys = 'You read till Z-reports and EFTPOS end-of-day settlement slips for a small Australian shop. Reply with ONLY one JSON object: {"date":"YYYY-MM-DD","cash":number,"card":number,"gst":number|null}. card = card/EFTPOS sales for the day (purchases minus refunds, excluding cash-out). cash = cash sales if shown, else 0. gst = GST total if printed, else null.';
    const a = await aiAskRaw(sys, [], "Read the attached report." + (r.text ? "\nText read by the phone:\n" + String(r.text).slice(0, 4000) : ""), null, 0.1, { attachDoc: true, json: true });
    try { const j = JSON.parse((a.text.match(/\{[\s\S]*\}/) || [""])[0]); const g = {}; if (j.date && parseDate(j.date)) g.date = parseDate(j.date); if (Number(j.card) >= 0) g.card = r2(j.card); if (Number(j.cash) > 0) g.cash = r2(j.cash); if (j.gst != null && !isNaN(Number(j.gst))) g.gst = r2(j.gst); if (g.card != null || g.cash != null) { got = g; by = "AI"; } } catch (e) { }
  }
  if (got.card == null && got.cash == null) { openTakings(null); toast("Couldn't find the totals on that slip. Type them in.", true); return; }
  openTakings(null, got);
  renderTakSheet("✨ Read by " + by + " from your slip. <b>Check the amounts</b> before saving.");
}
function takCsv() {
  const [from, to] = periodRange(S.rep.period), tk = takingsIn(from, to);
  const rows = [["Date", "Business", "Cash", "Card / EFTPOS", "Other", "GST", "GST-free part", "Total", "Note"]];
  tk.list.forEach(t => { const c = takCalc(t); rows.push([t.date, bizById(t.bizId).name, (Number(t.cash) || 0).toFixed(2), (Number(t.card) || 0).toFixed(2), (Number(t.other) || 0).toFixed(2), c.gst.toFixed(2), c.free.toFixed(2), c.total.toFixed(2), t.note || ""]); });
  rows.push([]); rows.push(["Totals", "", tk.cash.toFixed(2), "", "", tk.gst.toFixed(2), tk.free.toFixed(2), tk.total.toFixed(2), ""]);
  return rows.map(r => r.map(csvCell).join(",")).join("\r\n");
}

/* ================= customer buying patterns & weekly prep plan ================= */
function prepSet() { const d = D(); if (!d.prep) d.prep = { remind: true, day: 0, time: "17:00", morning: "07:00", ids: [] }; return d.prep; }
function buyPatterns(bizId) {
  const t = todayStr(), from = addDays(t, -180);
  const inv = D().invoices.filter(i => !i.sample && i.status !== "draft" && i.date >= from && i.date <= t && (bizId ? i.bizId === bizId : (S.data.activeBiz === "all" || i.bizId === S.data.activeBiz)));
  const g = {};
  inv.forEach(i => {
    const c = custOf(i), ck = i.customerId || "n:" + (c.name || "").toLowerCase();
    (i.lines || []).forEach(l => {
      const q = Number(l.qty) || 0, nm = String(l.name || "").trim(); if (!(q > 0) || !nm) return;
      const k = ck + "|" + i.bizId + "|" + nm.toLowerCase();
      const o = g[k] || (g[k] = { cust: c.name || "Customer", custId: i.customerId || null, bizId: i.bizId, name: nm, pid: l.pid || null, days: {} });
      o.days[i.date] = (o.days[i.date] || 0) + q;
    });
  });
  const out = [];
  Object.values(g).forEach(o => {
    const dates = Object.keys(o.days).sort(); if (dates.length < 2) return;
    const gaps = []; for (let k = 1; k < dates.length; k++) gaps.push(Math.round((new Date(dates[k]) - new Date(dates[k - 1])) / 864e5));
    const rec = gaps.slice(-6).sort((a, b) => a - b), every = Math.max(1, rec[Math.floor(rec.length / 2)]);
    const qs = dates.slice(-4).map(d => o.days[d]), uk = (o.custId || "n:" + String(o.cust).toLowerCase()) + "|" + o.bizId + "|" + o.name.toLowerCase(), ov = (D().usual || {})[uk];
    const qty = ov ? Number(ov.qty) : Math.round(qs.reduce((a, b) => a + b, 0) / qs.length * 10) / 10;
    const cnt = {}; dates.forEach(d => { const w = new Date(d + "T00:00:00").getDay(); cnt[w] = (cnt[w] || 0) + 1; });
    const [topW, topN] = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
    const weekday = topN / dates.length >= 0.6 && every % 7 === 0 ? Number(topW) : null;
    const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length, sd = Math.sqrt(gaps.reduce((a, b) => a + (b - mean) ** 2, 0) / gaps.length);
    const last = dates[dates.length - 1], since = Math.round((new Date(t) - new Date(last)) / 864e5);
    const stopped = since > Math.max(every * 2.5, every + 14);
    const sure = dates.length >= 4 && sd / mean < 0.35 ? "high" : dates.length >= 3 ? "medium" : "low";
    out.push({ ...o, n: dates.length, every, qty, set: !!ov, weekday, last, since, stopped, sure });
  });
  return out.sort((a, b) => a.cust.localeCompare(b.cust) || a.name.localeCompare(b.name));
}
function snapDay(p, d) { if (p.weekday == null) return d; const w = new Date(d + "T00:00:00").getDay(); let diff = (p.weekday - w + 7) % 7; if (diff > 3) diff -= 7; return addDays(d, diff); }
function expectedDates(p, from, to) {
  if (p.stopped) return [];
  const t = todayStr(); let d = snapDay(p, addDays(p.last, p.every)), guard = 0, late = false;
  while (d < t && guard++ < 400) { if (addDays(d, Math.ceil(p.every / 2)) >= t) { late = true; break; } d = snapDay(p, addDays(d, p.every)); }
  const out = []; guard = 0;
  // a recent order that hasn't come yet is expected today, and the usual schedule carries on after it
  if (late) { if (t >= from && t <= to) out.push(t); d = snapDay(p, addDays(d, p.every)); while (d <= t && guard++ < 400) d = snapDay(p, addDays(d, p.every)); }
  while (d <= to && guard++ < 400) { if (d >= from) out.push(d); d = snapDay(p, addDays(d, p.every)); }
  return out;
}
function nextExpected(p) { const r = expectedDates(p, todayStr(), addDays(todayStr(), Math.max(60, p.every * 2))); return r[0] || null; }
function prodFor(bizId, name, pid) { const b = bizById(bizId), n = String(name).trim().toLowerCase(); return b.products.find(p => pid && p.id === pid) || b.products.find(p => p.name.trim().toLowerCase() === n) || null; }
function prepHours(p) { if (!p || !(Number(p.prepN) > 0)) return 0; return p.prepU === "hours" ? Number(p.prepN) : Number(p.prepN) * 24; }
function prepText(p) { const n = Number(p.prepN) || 0; return n ? n + " " + (p.prepU === "hours" ? (n === 1 ? "hour" : "hours") : (n === 1 ? "day" : "days")) : ""; }
function startDay(need, hrs) { return hrs > 6 ? addDays(need, -Math.ceil(hrs / 24)) : need; }
function dayName(d) { return new Date(d + "T00:00:00").toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" }); }
function prepRange(which) { const t = todayStr(), mon = mondayOf(t); return which === "this" ? [t, addDays(mon, 6)] : [addDays(mon, 7), addDays(mon, 13)]; }
function weekPlan(which, from, to) {
  if (!from) [from, to] = prepRange(which);
  const prods = {};
  const add = (bizId, name, pid, date, qty, who, sure, running) => {
    const pr = prodFor(bizId, name, pid), k = bizId + "|" + (pr ? pr.id : String(name).toLowerCase());
    const o = prods[k] || (prods[k] = { bizId, name: pr ? pr.name : name, p: pr, needs: [], total: 0 });
    o.needs.push({ date, qty, who, sure, running: !!running }); o.total += qty;
  };
  const pats = buyPatterns();
  pats.forEach(p => expectedDates(p, from, to).forEach(d => add(p.bizId, p.name, p.pid, d, p.qty, p.cust, p.sure)));
  const span = Math.round((new Date(to) - new Date(from)) / 864e5) + 1;
  bizList().filter(b => S.data.activeBiz === "all" || b.id === S.data.activeBiz).forEach(b => b.products.forEach(p => {
    if (!(Number(p.shopWeek) > 0)) return;
    let d = from;
    while (d <= to) { const wkEnd = addDays(mondayOf(d), 6), end = wkEnd < to ? wkEnd : to, days = Math.round((new Date(end) - new Date(d)) / 864e5) + 1, q = Math.round(Number(p.shopWeek) * days / 7);
      if (q > 0) add(b.id, p.name, p.id, d, q, "Shop (walk-in)", "usual", d !== mondayOf(d) && d <= todayStr()); d = addDays(end, 1); }
  }));
  const list = Object.values(prods).map(o => {
    o.total = r2(o.total); o.hrs = prepHours(o.p); o.needs.sort((a, b) => a.date.localeCompare(b.date));
    const fut = o.needs.filter(n => !n.running); o.first = (fut[0] || o.needs[0]).date; o.start = fut.length ? startDay(o.first, o.hrs) : todayStr();
    o.stock = o.p && o.p.track ? Number(o.p.stock) || 0 : null;
    o.make = o.stock == null ? o.total : Math.max(0, r2(o.total - o.stock));
    o.batches = o.p && Number(o.p.batch) > 1 && o.make > 0 ? Math.ceil(o.make / Number(o.p.batch)) : null;
    return o;
  }).sort((a, b) => a.start.localeCompare(b.start) || a.name.localeCompare(b.name));
  const days = {};
  list.forEach(o => { const by = {}; o.needs.filter(n => !n.running).forEach(n => by[n.date] = (by[n.date] || 0) + n.qty); Object.entries(by).forEach(([d, q]) => { const s = startDay(d, o.hrs); (days[s] = days[s] || []).push({ o, for: d, qty: r2(q) }); }); });
  return { from, to, list, days, pats };
}
function planLine(o) { return o.name + " " + (o.stock != null && o.stock > 0 ? o.make + " (need " + o.total + ", have " + o.stock + ")" : o.total); }
function prepSettingsCard(inPlan) {
  const ps = prepSet();
  return '<div class="card stack" style="margin-top:10px" data-noprint><h3>' + (inPlan ? "Reminders" : "Prep plan reminders") + '</h3><label class="toggle"><input type="checkbox" data-prepset="remind"' + (ps.remind ? " checked" : "") + "> Remind me what to make</label>" +
    '<div class="grid2"><div class="field"><label for="pr_day">Weekly plan on</label><select id="pr_day" data-prepset="day">' + DAYN.map((n, i) => '<option value="' + i + '"' + (Number(ps.day) === i ? " selected" : "") + ">" + n + "</option>").join("") + '</select></div><div class="field"><label for="pr_t">at</label><input id="pr_t" type="time" data-prepset="time" value="' + esc(ps.time) + '"></div></div>' +
    '<div class="field"><label for="pr_m">“Start making today” reminder at</label><input id="pr_m" type="time" data-prepset="morning" value="' + esc(ps.morning) + '"></div>' +
    (inPlan ? '<button class="btn" type="button" data-act="openAi">✨ Ask AI about next week</button>' : '<p class="hint">The plan itself is in More → Tasks → Prep. Set “Time to make” on products under Businesses.</p>') + "</div>";
}
function viewPrep() {
  const which = S.prepWhich || "next", P = weekPlan(which), ps = prepSet();
  let h = '<div class="seg" role="group" aria-label="Which week"><button type="button" data-prepw="this" aria-pressed="' + (which === "this") + '">Rest of this week</button><button type="button" data-prepw="next" aria-pressed="' + (which === "next") + '">Next week</button></div>';
  h += dueOrdersHtml(dueOrders(2));
  h += '<div class="sec" style="margin-top:4px"><h2>Get ready for ' + esc(dayName(P.from)) + " – " + esc(dayName(P.to)) + "</h2></div>";
  if (!P.list.length) {
    h += '<div class="empty"><h3>Nothing predicted yet</h3>The app learns from your invoices. Once a customer has bought the same product twice, it works out how often they order and how many, and plans what you need to have ready. You can also set “Shop sells a week” for walk-in sales and “Time to make” on each product in My shop.</div>';
  } else {
    h += '<div class="card stack"><h3>What to have ready</h3>' + P.list.map(o => {
      const by = {}; o.needs.forEach(n => { const k = n.date; (by[k] = by[k] || []).push(n); });
      return '<div class="pp"><div class="pp-h"><b>' + esc(o.name) + '</b><b class="num">' + esc(String(o.make)) + "</b></div>" +
        '<div class="hint">' + (o.stock != null ? "Need " + o.total + ", you have " + o.stock + " in stock · " : "") + (o.batches ? o.batches + " batch" + (o.batches > 1 ? "es" : "") + " · " : "") +
        (o.hrs ? "takes " + esc(prepText(o.p)) + " → <b>start " + esc(o.start === todayStr() ? "today" : dayName(o.start)) + "</b>" : (o.p ? '<span style="color:var(--gold-ink)">add “Time to make” in My shop</span>' : "not in your product list")) + "</div>" +
        '<div class="pp-who">' + Object.entries(by).map(([d, ns]) => "<span><b>" + esc(ns.every(n => n.who.startsWith("Shop")) ? (ns[0].running ? "Rest of week" : "Week from " + dayName(d).split(" ")[0]) : dayName(d).split(" ")[0] + " " + dayName(d).split(" ")[1]) + "</b> " + ns.map(n => esc(n.who) + " " + n.qty + (n.sure === "low" ? "?" : "")).join(", ") + "</span>").join("") + "</div></div>";
    }).join("") + '<p class="hint">? = only ordered twice so far, so less certain. Numbers are the customer\'s usual amount from their last few orders.</p></div>';
    const dk = Object.keys(P.days).sort();
    h += '<div class="card stack" style="margin-top:10px"><h3>Day by day</h3>' + dk.map(d => '<div class="kv"><span><b>' + esc(d < todayStr() ? "Late: should have started " + dayName(d) : d === todayStr() ? "Today" : dayName(d)) + "</b><br>" + P.days[d].map(x => "Start " + esc(String(x.qty)) + " × " + esc(x.o.name) + ' <span class="hint">for ' + esc(dayName(x.for)) + "</span>").join("<br>") + "</span></div>").join("") + "</div>";
    const noTime = P.list.filter(o => o.p && !o.hrs);
    if (noTime.length) h += '<div class="banner"><span>Add “Time to make” for <b>' + esc(noTime.map(o => o.name).join(", ")) + "</b> so the plan says when to start.</span><button class=\"btn sm\" type=\"button\" data-edit-biz=\"" + esc(noTime[0].bizId) + '">Add</button></div>';
  }
  const pats = P.pats, active = pats.filter(p => !p.stopped), gone = pats.filter(p => p.stopped);
  if (pats.length) {
    h += '<div class="card stack" style="margin-top:10px"><h3>Customer buying patterns</h3>' + active.map(p => { const nx = nextExpected(p); return '<div class="kv"><span><b>' + esc(p.cust) + "</b> · " + esc(p.name) + '<br><span class="hint">about ' + p.qty + " every " + (p.every % 7 === 0 ? (p.every === 7 ? "week" : p.every / 7 + " weeks") : p.every + " days") + (p.weekday != null ? ", usually " + DAYN[p.weekday] : "") + " · " + p.n + " orders · last " + esc(dayName(p.last)) + "</span></span>" + '<span class="hint" style="text-align:right">next<br><b>' + esc(nx ? (nx === todayStr() ? "due now" : dayName(nx)) : "?") + "</b></span></div>"; }).join("") + "</div>";
    if (gone.length) h += '<div class="card stack" style="margin-top:10px"><h3>Haven\'t ordered in a while</h3><p class="hint">These customers used to order regularly. Worth a call or a special offer.</p>' + gone.map(p => '<div class="kv"><span><b>' + esc(p.cust) + "</b> · " + esc(p.name) + '</span><span class="hint">' + p.since + " days ago</span></div>").join("") + "</div>";
  }
  h += prepSettingsCard(true);

  return h + exportBtn("prep");
}
async function schedulePrep() {
  if (!NATIVE) return;
  const ps = prepSet(), old = ps.ids || [];
  if (old.length) await nat("cancel", { ids: old });
  ps.ids = []; persist();
  if (!ps.remind) return;
  const items = [], now = Date.now(), t = todayStr();
  let d = t; for (let i = 0; i < 8; i++) { if (new Date(d + "T00:00:00").getDay() === Number(ps.day)) break; d = addDays(d, 1); }
  const sumWeek = mon => { const P = weekPlan(null, mon, addDays(mon, 6)); return P.list.length ? P.list.slice(0, 6).map(planLine).join(", ") + (P.list.length > 6 ? " +" + (P.list.length - 6) + " more" : "") : ""; };
  [d, addDays(d, 7)].forEach(day => { const when = new Date(day + "T" + (ps.time || "17:00") + ":00").getTime(); if (when <= now + 60000) return; const mon = addDays(mondayOf(day), 7), txt = sumWeek(mon); if (txt) items.push({ id: "prep-w-" + day, when, title: "Next week: what to have ready", text: txt }); });
  const P = weekPlan(null, t, addDays(t, 13));
  Object.keys(P.days).filter(x => x >= t).slice(0, 14).forEach(day => { const when = new Date(day + "T" + (ps.morning || "07:00") + ":00").getTime(); if (when <= now + 60000) return; items.push({ id: "prep-d-" + day, when, title: "Start making today", text: P.days[day].map(x => x.qty + " × " + x.o.name + " (for " + dayName(x.for) + ")").join(", ") }); });
  if (!items.length) return;
  const r = await nat("notifyAt", { items });
  if (r.ok) { ps.ids = items.map(x => x.id); persist(); }
}
function prepToday() {
  const t = todayStr(), P = weekPlan(null, t, addDays(t, 13)), out = [];
  const late = Object.keys(P.days).filter(d => d < t), today = P.days[t] || [];
  late.forEach(d => P.days[d].forEach(x => out.push(x)));
  today.forEach(x => out.push(x));
  return out;
}
function custPatternHtml(c) {
  if (!c) return "";
  const ps = buyPatterns().filter(p => p.custId === c.id || (!p.custId && p.cust === c.name));
  if (!ps.length) return "";
  const live = ps.filter(p => !p.stopped), ck = live.length ? custBizKey(live[0]) : null;
  return '<div class="card stack"><h3>Usually buys</h3>' + (ck ? '<button class="btn" type="button" data-repeat="' + esc(ck) + '">Make their usual order</button>' : "") + ps.map(p => { const nx = nextExpected(p); return '<div class="kv"><span><b>' + esc(p.name) + '</b><br><span class="hint">about ' + p.qty + " every " + (p.every === 7 ? "week" : p.every % 7 === 0 ? p.every / 7 + " weeks" : p.every + " days") + (p.weekday != null ? " (" + DAYN[p.weekday] + ")" : "") + " · " + p.n + " orders" + (p.set ? " · usual set by you" : "") + "</span></span><span class=\"hint\" style=\"text-align:right\">" + (p.stopped ? "stopped?<br><b>" + p.since + " days ago</b>" : "next<br><b>" + esc(nx ? (nx === todayStr() ? "due now" : dayName(nx)) : "?") + "</b>") + "</span></div>"; }).join("") + "</div>";
}
function patternBrief(b) {
  const L = [], pats = buyPatterns(b.id);
  if (pats.length) L.push("CUSTOMER BUYING PATTERNS (from invoices, last 6 months): " + pats.slice(0, 25).map(p => p.cust + " buys " + p.name + " ~" + p.qty + " every " + p.every + " days" + (p.weekday != null ? " on " + DAYN[p.weekday] : "") + ", last " + p.last + (p.stopped ? " (STOPPED ordering, " + p.since + " days ago)" : ", next expected " + (nextExpected(p) || "?"))).join("; ") + ".");
  const [f, t] = prepRange("next"), P = weekPlan(null, f, t), mine = P.list.filter(o => o.bizId === b.id);
  L.push("PREP PLAN NEXT WEEK (" + f + " to " + t + "): " + (mine.length ? mine.map(o => planLine(o) + (o.hrs ? ", takes " + prepText(o.p) + ", start " + o.start : ", time to make not set") + " [" + o.needs.map(n => n.date + " " + n.who + " " + n.qty).join("; ") + "]").join(" | ") : "nothing predicted") + ".");
  const tk = takingsIn(addDays(todayStr(), -30), todayStr(), b.id);
  L.push("SHOP TAKINGS (till/EFTPOS) LAST 30 DAYS: " + (tk.n ? money(tk.total) + " over " + tk.n + " days (cash " + money(tk.cash) + ", card " + money(tk.card) + ") — already included in the sales and profit figures above" : "none entered") + ".");
  return L.join("\n");
}

/* ================= export: PDF (print / save as PDF) or spreadsheet ================= */
function exportBtn(kind) { return '<button class="btn" type="button" data-export="' + kind + '" style="width:100%;margin-top:12px">' + icon("share") + " Export: PDF or spreadsheet</button>"; }
const PRINT_CSS = "@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#1E2433;margin:0;font-size:10.5pt;line-height:1.4}" +
  ".ph{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2pt solid #1E2433;padding-bottom:3mm;margin-bottom:4mm}.ph h1{font-size:17pt;margin:0}.ph .s{color:#555;font-size:9.5pt;text-align:right}" +
  "h2{font-size:13pt;margin:4mm 0 2mm}h3{font-size:11.5pt;margin:0 0 2mm}.card,.pp,.sub-card{border:0.8pt solid #ccc;border-radius:2mm;padding:3mm;margin:0 0 3mm;page-break-inside:avoid}" +
  ".kv{display:flex;justify-content:space-between;gap:4mm;padding:1.2mm 0;border-bottom:0.5pt solid #eee}.kv.tot{border-top:1pt solid #1E2433;font-weight:bold}.hint{color:#666;font-size:9pt}" +
  ".kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:2mm;margin-bottom:3mm}.stat{border:0.8pt solid #ccc;border-radius:2mm;padding:2mm}.stat .k{font-size:8.5pt;color:#666}.stat .v{font-size:13pt;font-weight:bold}.stat .s{font-size:8pt;color:#666}" +
  ".bars{display:flex;align-items:flex-end;gap:1px;height:30mm;border-bottom:0.8pt solid #999}.bars>div{flex:1;background:#E9A21C;min-width:1px}.barlbl{display:flex;justify-content:space-between;font-size:8pt;color:#666}" +
  ".rank .r{display:grid;grid-template-columns:1fr auto;gap:1mm 4mm;padding:1mm 0}.meter{grid-column:1/-1;height:1.6mm;background:#eee}.meter i{display:block;height:100%;background:#E9A21C}" +
  "table{width:100%;border-collapse:collapse}th,td{border-bottom:0.5pt solid #ddd;padding:1.4mm;text-align:left;vertical-align:top;font-size:9.5pt}th{background:#f2f2f2}" +
  ".row{display:flex;justify-content:space-between;gap:4mm;padding:1.6mm 0;border-bottom:0.5pt solid #eee}.row .sub{color:#666;font-size:9pt}.row .t{font-weight:bold}.list{margin-bottom:3mm}" +
  ".pill{font-size:8pt;border:0.5pt solid #999;border-radius:2mm;padding:0 1.5mm}.formula{background:#f7f7f7;padding:2mm;border-radius:2mm;font-size:9pt}.banner{border:0.8pt solid #E9A21C;padding:2mm;border-radius:2mm;margin-bottom:3mm}" +
  ".ph{gap:4mm}.ph img.plogo{display:block;width:16mm;height:16mm;object-fit:contain;border-radius:2mm}.stockrow{display:flex;justify-content:space-between;gap:4mm;padding:1.6mm 0;border-bottom:0.5pt solid #eee}.stockrow .q{font-weight:bold;font-size:12pt}.pp-h{display:flex;justify-content:space-between}.pp-who span{display:block;font-size:9pt}.empty{color:#666;padding:4mm 0}svg,img.logo-sm{display:none}.ft{margin-top:6mm;font-size:8pt;color:#888;text-align:center}";
function cleanForPrint(src) {
  const el = src.cloneNode(true);
  el.querySelectorAll("button.row,button.item").forEach(b => { const d = document.createElement("div"); d.className = b.className; d.innerHTML = b.innerHTML; b.replaceWith(d); });
  el.querySelectorAll("tr[data-recipe]").forEach(tr => tr.removeAttribute("data-recipe"));
  el.querySelectorAll("input,textarea").forEach(i => { if (i.type === "checkbox") { const lab = i.closest("label"); if (lab) lab.remove(); else i.remove(); return; } const fl = i.closest(".field"), lab = fl && fl.querySelector("label"); if (fl && lab && !fl.querySelector("select")) { const p = document.createElement("div"); p.className = "kv"; p.innerHTML = "<span>" + esc(lab.textContent) + "</span><b>" + esc(i.value || "–") + "</b>"; fl.replaceWith(p); return; } const s = document.createElement("b"); s.textContent = i.value || "–"; i.replaceWith(s); });
  el.querySelectorAll("select").forEach(s => { const f = s.closest(".field") || s.closest(".dd"); const lab = f && f.querySelector("label,span"); if (lab && f) { const p = document.createElement("div"); p.className = "kv"; p.innerHTML = "<span>" + esc(lab.textContent) + "</span><b>" + esc(s.options[s.selectedIndex] ? s.options[s.selectedIndex].text : "") + "</b>"; f.replaceWith(p); } else s.remove(); });
  el.querySelectorAll("button,.seg,.ddrow,.chips,.fab,[data-noprint],.grid2:empty").forEach(x => x.remove());
  return el.innerHTML;
}
function exportMeta(kind) {
  const ab = activeBiz(), bn = ab ? ab.name : (multiBiz() ? "All businesses" : bizList()[0].name);
  const T = { sales: "Sales & GST", takings: "Daily takings", profit: "Profit & costs", gp: "GP report", expenses: "Expenses", orders: "Supplier orders", stock: "Stock", bank: "Bank match", staff: { roster: "Staff roster", workers: "Workers", pay: "Wages" }[S.staffTab] || "Staff", prep: "Prep plan" };
  const title = T[kind] || "Report";
  let sub = "";
  if (["sales", "takings", "profit", "expenses", "gp"].includes(kind)) { const [f, t, l] = periodRange(S.rep.period); sub = l + (S.rep.period === "all" ? "" : " · " + niceDate(f) + " – " + niceDate(t)); }
  if (kind === "staff" && S.staffTab !== "workers") sub = "Week of " + niceDate(S.week || mondayOf(todayStr()));
  if (kind === "prep") { const [f, t] = prepRange(S.prepWhich || "next"); sub = niceDate(f) + " – " + niceDate(t); }
  return { bn, title, sub };
}
function reportPrintHtml(kind) {
  const m = exportMeta(kind), body = cleanForPrint($("#main")), lb = activeBiz() || (multiBiz() ? null : bizList()[0]), logo = prefs().pdfLogo !== false && lb && lb.logo ? '<img class="plogo" src="' + esc(lb.logo) + '" alt="">' : "";
  return "<!doctype html><html><head><meta charset=utf-8><title>" + esc(m.title) + "</title><style>" + PRINT_CSS.replace("size:A4", prefs().paper === "letter" ? "size:letter" : "size:A4") + "</style></head><body><div class=\"ph\">" + logo + "<div style=\"flex:1\"><h1>" + esc(m.title) + "</h1><div>" + esc(m.bn) + "</div></div><div class=\"s\">" + esc(m.sub) + "<br>Printed " + esc(niceDate(todayStr())) + "</div></div>" + body + '<div class="ft">Made with ShopMate AI</div></body></html>';
}
function domCsv(root) {
  if (root && root.querySelector && root.querySelector("[data-full]")) { root = root.cloneNode(true); root.querySelectorAll("[data-full]").forEach(p => { p.innerHTML = p.dataset.full; p.removeAttribute("data-full"); }); }
  const rows = [], seen = new Set();
  root.querySelectorAll("h2,h3,.stat,.kv,tr,.rank .r,.row,.pp").forEach(n => {
    if ([...seen].some(s => s.contains(n))) return;
    const txt = x => (x ? x.innerText || x.textContent || "" : "").replace(/\s+/g, " ").trim();
    if (/^H[23]$/.test(n.tagName)) { rows.push([]); rows.push([txt(n)]); return; }
    seen.add(n);
    if (n.classList.contains("stat")) rows.push([txt(n.querySelector(".k")), txt(n.querySelector(".v")), txt(n.querySelector(".s"))]);
    else if (n.tagName === "TR") rows.push([...n.children].map(txt));
    else if (n.classList.contains("pp")) rows.push([txt(n.querySelector(".pp-h b")), txt(n.querySelector(".pp-h .num")), txt(n.querySelector(".hint")), txt(n.querySelector(".pp-who"))]);
    else if (n.classList.contains("row")) rows.push([txt(n.querySelector(".t")), txt(n.querySelector(".sub")), txt(n.querySelector(".amt"))]);
    else rows.push([...n.children].map(txt));
  });
  return rows.map(r => r.map(csvCell).join(",")).join("\r\n");
}
function stockCsv() {
  const rows = [["Business", "Product", "Counted", "In stock", "Warn at", "Low?", "Price"]];
  bizList().filter(b => S.data.activeBiz === "all" || b.id === S.data.activeBiz).forEach(b => b.products.forEach(p => rows.push([b.name, p.name, p.track ? "Yes" : "No", p.track ? r2(p.stock) : "", p.track ? p.low : "", p.track && Number(p.stock) <= Number(p.low || 0) ? "LOW" : "", (Number(p.price) || 0).toFixed(2)])));
  const log = D().stockLog.filter(x => S.data.activeBiz === "all" || x.bizId === S.data.activeBiz).slice(0, 200);
  if (log.length) { rows.push([]); rows.push(["Stock changes"]); rows.push(["When", "Product", "Change", "Left", "Why"]); log.forEach(x => rows.push([x.at.slice(0, 16).replace("T", " "), x.name, x.change, x.stock, x.why])); }
  return rows.map(r => r.map(csvCell).join(",")).join("\r\n");
}
function flogCsv(type) {
  const f = FLOG[type], list = f.dated ? flogIn(type, S.flogMonth || todayStr().slice(0, 7)) : flogIn(type);
  const cols = f.cols.filter(c => c.k);
  const rows = [cols.map(c => c.l)];
  list.forEach(e => rows.push(cols.map(c => { const v = e.v[c.k]; return Array.isArray(v) ? v.join(" ") : c.t === "temp" && v !== "" && v != null ? v + "°C" : v == null ? "" : v; })));
  return rows.map(r => r.map(csvCell).join(",")).join("\r\n");
}
function openExport(kind) {
  S.exportKind = kind;
  const pref = prefs().exportAs; if (pref === "pdf" || pref === "csv") { doExport(pref); return; }
  const isLog = kind === "flog";
  openSheet("export", "Export", '<div class="stack"><button class="exp-opt" type="button" data-exp="pdf">' + icon("print") + "<span><b>PDF</b><br>" + (isLog ? "Pages laid out like your logbook." : "Looks like this screen.") + " On the print screen choose <b>Save as PDF</b>, or pick a printer.</span></button>" +
    '<button class="exp-opt" type="button" data-exp="csv">' + icon("table") + "<span><b>Spreadsheet (CSV)</b><br>Opens in Excel or Google Sheets. Good for your accountant.</span></button></div>", '<button class="btn" type="button" data-act="close">Cancel</button>');
}
async function doExport(how) {
  const kind = S.exportKind; closeSheet();
  const m = kind === "flog" ? { bn: curBiz().name, title: FLOG[S.flogType].title, sub: FLOG[S.flogType].dated ? (S.flogMonth || todayStr().slice(0, 7)) : "" } : exportMeta(kind);
  const base = (m.bn + " " + m.title + (m.sub ? " " + m.sub.split(" · ")[0] : "")).replace(/[^\w\- ]+/g, "").replace(/\s+/g, " ").trim();
  if (how === "pdf") {
    if (kind === "flog") { await printFlog(S.flogType); return; }
    const html = reportPrintHtml(kind);
    if (NATIVE) { const r = await nat("print", { html, name: base, landscape: false, paper: prefs().paper || "a4" }); if (!r.ok) toast(r.error || "Couldn't print", true); return; }
    const w = window.open("", "_blank"); if (!w) { toast("Allow pop-ups to print", true); return; } w.document.write(html); w.document.close(); setTimeout(() => w.print(), 300); return;
  }
  const content = kind === "stock" ? stockCsv() : kind === "sales" ? reportCsv() : kind === "expenses" ? expCsv() : kind === "takings" ? takCsv() : kind === "flog" ? flogCsv(S.flogType) : domCsv($("#main"));
  const name = base + ".csv";
  if (NATIVE) { const r = await nat("shareFile", { filename: name, content, mime: "text/csv", subject: base }); if (!r.ok) toast(r.error || "Couldn't share", true); return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([content], { type: "text/csv" })); a.download = name; a.click(); window.__lastExport = { name, content };
}

/* ================= wiring ================= */
document.addEventListener("click", e => {
  if (!S.staffMode || S.locked) return;
  const t = e.target.closest('[data-act="openAi"],[data-act="openMore"],[data-act="openSettings"],[data-act="pickBiz"],.bizbtn,[data-goto],.tab[data-tab],[data-remtab="customers"],[data-remtab="prep"],[data-edit-biz]');
  if (!t) return;
  e.preventDefault(); e.stopImmediatePropagation(); toast("Staff mode: the owner can unlock the full app.");
}, true);
document.addEventListener("click", async e => {
  const t = e.target.closest("button"); if (!t) return;
  const ds = t.dataset;
  if (ds.lk) { lockKey(ds.lk); return; }
  if (ds.theme) { prefs().theme = ds.theme; persist(); applyTheme(); document.querySelectorAll("[data-theme]").forEach(b => b.setAttribute("aria-pressed", b.dataset.theme === ds.theme)); return; }
  if (ds.accent) { prefs().accent = ds.accent; persist(); applyTheme(); document.querySelectorAll("[data-accent]").forEach(b => b.setAttribute("aria-pressed", b.dataset.accent === ds.accent)); return; }
  if (ds.export) { openExport(ds.export); return; }
  if (ds.exp) { doExport(ds.exp); return; }
  if (ds.tak) { const x = takList().find(y => y.id === ds.tak); if (x) openTakings(x); return; }
  if (ds.prepw) { S.prepWhich = ds.prepw; renderMain(); return; }
  switch (ds.act) {
    case "newTakings": openTakings(null); break;
    case "scanTakings": scanTakings(); break;
    case "saveTakings": saveTakings(); break;
    case "delTakings": { if (!armed(t)) break; D().takings = takList().filter(x => x.id !== S.tk.id); persist(); closeSheet(); renderMain(); toast("Deleted"); break; }
    case "goTakings": S.rep.tab = "takings"; S.rep.period = "thisMonth"; goTab("reports"); openTakings(null); break;
    case "goPrep": S.remTab = "prep"; S.prepWhich = ds.w || "this"; goTab("reminders"); break;
    case "backupFile": backupFile(); break;
    case "backupNow": if (hasLink()) { await driveBackup(false); renderMain(); } else backupFile(); break;
    case "restoreFile": {
      if (!armed(t, "Tap again: replace this phone's data")) break;
      if (NATIVE) { const r = await nat("pickText", {}); S.leftAt = 0; if (r.ok && r.text != null) restoreFrom(r.text); else if (r.error && r.error !== "Cancelled") toast(r.error, true); }
      else { const i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json"; i.onchange = () => { const f = i.files[0]; if (f) f.text().then(restoreFrom); }; i.click(); }
      break;
    }
    case "lockOn": {
      const a = ($("#lk_p1") || {}).value || "", b = ($("#lk_p2") || {}).value || "";
      if (!/^\d{4}$/.test(a)) { toast("The PIN needs 4 numbers.", true); break; }
      if (a !== b) { toast("The two PINs don't match.", true); break; }
      const L = lockSet(); L.pin = await pinHash(a); L.on = true; persist(); rerenderCard("lockCard", lockCard()); toast("App lock is on"); break;
    }
    case "lockOff": { if (!armed(t, "Tap again to turn the lock off")) break; const L = lockSet(); L.on = false; L.pin = ""; L.staff = ""; persist(); rerenderCard("lockCard", lockCard()); toast("App lock is off"); break; }
    case "lockChange": { const a = ($("#lk_c1") || {}).value || ""; if (!/^\d{4}$/.test(a)) { toast("The PIN needs 4 numbers.", true); break; } const h = await pinHash(a); if (h === lockSet().staff) { toast("That's the staff PIN. Pick a different one.", true); break; } lockSet().pin = h; persist(); rerenderCard("lockCard", lockCard()); toast("PIN changed"); break; }
    case "staffPinSet": { const a = ($("#lk_s") || {}).value || ""; if (!/^\d{4}$/.test(a)) { toast("The staff PIN needs 4 numbers.", true); break; } const h = await pinHash(a); if (h === lockSet().pin) { toast("Pick a different PIN to yours.", true); break; } lockSet().staff = h; persist(); rerenderCard("lockCard", lockCard()); toast("Staff PIN set"); break; }
    case "staffPinOff": lockSet().staff = ""; persist(); rerenderCard("lockCard", lockCard()); break;
    case "lockNow": showLock(); break;
  }
});
document.addEventListener("input", e => {
  const el = e.target, ds = el.dataset;
  if (ds.tk && S.tk) { S.tk[ds.tk] = el.value; const tt = $("#tkTotal"); if (tt) tt.textContent = money(takCalc(S.tk).total); if (ds.tk === "bizId" || ds.tk === "date") { const same = takList().find(x => x.bizId === S.tk.bizId && x.date === S.tk.date && x.id !== S.tk.id); if (same && !S.tk.id) { S.tk = clone(same); renderTakSheet("You already entered this day. Showing what you saved."); } } return; }
  if (ds.takepct) { const b = bizById(ds.takepct); b.takeGstPct = el.value === "" ? "" : Number(el.value); persist(); return; }
  if (ds.lockset) { const L = lockSet(); L[ds.lockset] = el.type === "checkbox" ? el.checked : Number(el.value); persist(); return; }
  if (ds.prepset) { const ps = prepSet(); ps[ds.prepset] = el.type === "checkbox" ? el.checked : ds.prepset === "day" ? Number(el.value) : el.value; persist(); clearTimeout(S.prepT); S.prepT = setTimeout(schedulePrep, 800); return; }
});
window.onAppPause = () => { S.pausedAt = Date.now(); };

/* ================= Settings screen ================= */
Object.assign(ICO, {
  palette: '<path class="f" d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.9-.9 1.6-1.9-.4-1.2.4-2.3 1.7-2.3h1.8a3.4 3.4 0 0 0 3.4-3.4C20.5 7.6 16.7 3.5 12 3.5z"/><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.9-.9 1.6-1.9-.4-1.2.4-2.3 1.7-2.3h1.8a3.4 3.4 0 0 0 3.4-3.4C20.5 7.6 16.7 3.5 12 3.5z"/><circle cx="7.8" cy="11.5" r="1.1"/><circle cx="10.5" cy="7.6" r="1.1"/><circle cx="15" cy="8" r="1.1"/>',
  cloud: '<path class="f" d="M7 18.5h10a4 4 0 0 0 .6-8 5.5 5.5 0 0 0-10.6-.9A4.5 4.5 0 0 0 7 18.5z"/><path d="M7 18.5h10a4 4 0 0 0 .6-8 5.5 5.5 0 0 0-10.6-.9A4.5 4.5 0 0 0 7 18.5zM12 16v-5M9.8 13.2 12 11l2.2 2.2"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
  send: '<path class="f" d="M3.5 11.5 20.5 4l-7 16.5-2.4-6.6z"/><path d="M3.5 11.5 20.5 4l-7 16.5-2.4-6.6zM11.1 13.9 20.5 4"/>',
  info: '<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.2"/>',
  import: '<path class="f" d="M4.5 14h15v5.5h-15z"/><path d="M4.5 14v5.5h15V14M12 3.5v10M8 9.8l4 4 4-4"/>'
});
const SET_SECS = [
  ["look", "palette", "Look", "Theme, app colour, background art and the + button", ["look", "fab"]],
  ["lock", "finger", "PIN & fingerprint", "App lock and staff mode", ["lock"]],
  ["features", "tasks", "Business type & features", "Tick what this app shows: invoices, roster, food safety, payments…", ["features"]],
  ["biz", "shop", "Businesses & products", "Name, logo, bank, GST, products, time to make", ["biz"]],
  ["invoice", "invoice", "Invoice", "Choose what shows on your invoices: bank account, ABN, logo…", ["invoice"]],
  ["print", "print", "Printing & export", "PDF or spreadsheet, paper size, logo", ["print"]],
  ["import", "import", "Import", "Old invoices, customers and products", ["import"]],
  ["backup", "cloud", "Backup, restore & sync", "Sync phone and computer, Drive backup, backup file", ["sync", "backup"]],
  ["google", "link", "Google link", "Gmail, Drive and email reminders", ["google"]],
  ["storage", "cloud", "Invoice storage", "Every invoice saved to your Drive folder, phone or OneDrive", ["storage"]],
  ["sending", "send", "Sending & messages", "How invoices and texts go out", ["sending", "msgs"]],
  ["auto", "bell", "Payment reminders", "Automatic reminders for unpaid invoices", ["auto"]],
  ["prep", "tasks", "Prep plan reminders", "Weekly plan and “start making” alerts", ["prep"]],
  ["food", "snow", "Food safety", "Fridges, check times and reminders", null],
  ["ai", "spark", "AI assistant", "Free Google AI key or phone AI", null],
  ["share", "share", "Share this app", "One link for Android, iPhone and Windows, or send the app file", ["share"]],
  ["about", "info", "About", "Version and permissions", ["about"]]
];
const SAVE_SECS = ["google", "storage", "sending", "auto"];
/* the Settings menu: a few headed groups; a row with more than one part opens its own short list */
const SET_GROUPS = [
  ["This app", [["lookSec", "palette", "Look and security", "Theme, colour, PIN, fingerprint, who sees what", ["look", "lock", "people"]], ["aboutSec", "info", "Licence, sharing and about", "Licence, share this app, version, reset", ["licence", "share", "about", "reset"]]]],
  ["Your business", [["featSec", "tasks", "Business type and features", "What the app shows", ["features"]], ["bizSec", "shop", "Businesses and products", "Name, logo, bank, GST, products", ["biz"]], ["invSec", "invoice", "Invoices and printing", "Layout, PDF, spreadsheet, paper size", ["invoice", "print"]], ["impSec", "import", "Import", "Old invoices, customers, products", ["import"]]]],
  ["Connections and backup", [["googleSec", "link", "Google and sending", "Gmail, Drive, how invoices and texts go out", ["google", "sending"]], ["backupSec", "cloud", "Backup and sync", "Phone and computer, Drive, invoice storage", ["backup", "storage"]]]],
  ["Reminders and AI", [["remSec", "bell", "Reminders", "Payments, prep plan, food safety", ["auto", "prep", "food"]], ["aiSec", "spark", "AI assistant", "Free Google AI key or phone AI", ["ai"]]]]
];
function settingsMenu() {
  const have = Object.fromEntries(SET_SECS.map(x => [x[0], x])), used = new Set();
  const setRow = (attr, ic, t, sub) => '<button class="setrow" type="button" ' + attr + '><span class="si">' + icon(ic) + '</span><span class="st"><b>' + esc(t) + "</b><span>" + esc(sub) + '</span></span><span class="sc" aria-hidden="true">›</span></button>';
  const grp = S.setGrp && SET_GROUPS.flatMap(g => g[1]).find(r => r[0] === S.setGrp);
  if (grp) { const parts = grp[4].filter(k => have[k]); return '<div class="sethead"><button class="btn sm" type="button" data-setgrp="" aria-label="Back to settings">‹ Settings</button><h2>' + esc(grp[2]) + '</h2></div><div class="setlist">' + parts.map(k => setRow('data-setsec="' + k + '"', have[k][1], have[k][2], have[k][3])).join("") + "</div>"; }
  let h = '<div class="pghd"><h2>Settings</h2></div>';
  SET_GROUPS.forEach(([g, rows]) => {
    const r = rows.map(([id, ic, t, sub, keys]) => { const parts = keys.filter(k => have[k]); parts.forEach(k => used.add(k)); if (!parts.length) return ""; return parts.length === 1 ? setRow('data-setsec="' + parts[0] + '"', ic, t, sub) : setRow('data-setgrp="' + id + '"', ic, t, sub); }).join("");
    if (r) h += '<div class="mgrp-h">' + esc(g) + '</div><div class="setlist">' + r + "</div>";
  });
  const rest = SET_SECS.filter(x => !used.has(x[0]));
  if (rest.length) h += '<div class="mgrp-h">Other</div><div class="setlist">' + rest.map(([k, ic, t, sub]) => setRow('data-setsec="' + k + '"', ic, t, sub)).join("") + "</div>";
  return h;
}
function settingsPage(P, save) {
  const sec = SET_SECS.find(x => x[0] === S.setSec);
  if (!sec || !sec[4]) return settingsMenu();
  return '<div class="sethead"><button class="btn sm" type="button" data-setsec="" aria-label="Back to settings">‹ Settings</button><h2>' + esc(sec[2]) + '</h2></div><div class="stack">' + sec[4].map(k => P[k] || "").join("") + (SAVE_SECS.includes(sec[0]) ? save : "") + "</div>";
}
function openSettings(sec) { goTab("shop", true); if (sec && S.nav) navPush(); S.setSec = sec || null; S.setGrp = null; renderSettings(); }
function renderSettings() { const m = $("#main"); if (S.view !== "shop" || !m) return; m.innerHTML = viewShop(); paintIcons(m); const y = !S.setSec && S.backY ? S.backY : 0; S.backY = 0; window.scrollTo(0, y); requestAnimationFrame(() => window.scrollTo(0, y)); }

/* printing & export preferences */
function shareAppCard() {
  const linkPart = '<div class="sub-card stack"><b>Send the download link</b><p class="hint">One link for everyone: it opens the right version on an <b>Android phone</b>, an <b>iPhone</b> or a <b>Windows computer</b>, with simple install steps.</p>' +
    '<p class="hint" style="margin:0;word-break:break-all"><b>' + esc(APP_SITE) + '</b></p>' +
    (WEB ? '<button class="btn pri" type="button" data-act="shareApp">' + icon("share") + ' Share the link</button>' : '') +
    '<button class="btn" type="button" data-act="appQr">Show QR code to scan</button>' +
    '<button class="btn" type="button" data-act="appLinkWa">Send by WhatsApp</button>' +
    (DESKTOP ? '' : '<button class="btn" type="button" data-act="appLinkSms">Send by text message</button>') +
    '<button class="btn sm" type="button" data-act="appLinkCopy">Copy the link</button></div>';
  const note = '<p class="hint">Each new install starts empty. To share your records with a partner or staff, use <b>People &amp; access</b> in Settings.</p>';
  if (DESKTOP) return '<div class="card stack"><h3>Share ShopMate AI</h3>' + linkPart + '<p class="hint">You can also give someone the <b>ShopMate-AI-Setup.exe</b> file (USB stick, email or Google Drive).</p>' + note + '</div>';
  if (WEB) return '<div class="card stack"><h3>Share ShopMate AI</h3>' + linkPart + note + '</div>';
  return '<div class="card stack"><h3>Share ShopMate AI</h3>' + linkPart +
    '<div class="sub-card stack"><b>Or send the app file (Android, no internet needed)</b><p class="hint"><b>Quick Share</b> (Samsung, fastest) · <b>Bluetooth</b> · <b>WhatsApp</b> (as a document) · <b>Google Drive</b>. Gmail doesn\'t allow app files.</p>' +
    '<button class="btn" type="button" data-act="shareApp">' + icon("share") + ' Share the app file</button>' +
    '<p class="hint">On their phone: open the file, allow “Install unknown apps” if asked, then tap <b>Install</b>.</p></div>' + note + '</div>';
}
function appLinkText() { return "Here's ShopMate AI for your phone or computer. Open this link on it and it shows the right version (Android, iPhone or Windows):\n" + APP_SITE; }
async function openAppQr() {
  openSheet("appQr", "Scan to get ShopMate", '<div class="card stack" style="align-items:center;text-align:center"><p class="hint" style="margin:0">On the other phone, open the <b>camera</b> and point it at this code, then tap the link that pops up.</p><div id="appQrBox" style="background:#fff;padding:14px;border-radius:14px;line-height:0">Making the code…</div><p class="hint" style="margin:0;word-break:break-all">' + esc(APP_SITE) + '</p></div>', '<button class="btn" type="button" data-act="close">Done</button>');
  try {
    await loadScriptOnce("qrcode.js");
    const q = qrcode(0, "M"); q.addData(APP_SITE); q.make();
    const box = $("#appQrBox"); if (box) box.innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }).replace("<svg ", '<svg style="width:min(260px,70vw);height:auto" ');
  } catch (e) { const box = $("#appQrBox"); if (box) box.textContent = "Couldn't make the code. Send the link instead."; }
}
document.addEventListener("click", async e => {
  const t = e.target.closest("button"); if (!t) return;
  switch (t.dataset.act) {
    case "appQr": openAppQr(); break;
    case "appLinkWa": { const u = "https://wa.me/?text=" + encodeURIComponent(appLinkText()); try { window.GPNative.openUrl(u); } catch (er) { window.open(u); } break; }
    case "appLinkSms": { try { window.GPNative.openSms("", appLinkText()); } catch (er) { toast("Couldn't open messages. Use Copy the link.", true); } break; }
    case "appLinkCopy": { try { if (window.GPNative && window.GPNative.copyText) window.GPNative.copyText(appLinkText()); else await navigator.clipboard.writeText(appLinkText()); toast("Link copied"); } catch (er) { toast("Couldn't copy", true); } break; }
  }
});
function invoiceCard() {
  const b = curBiz(), k = b.bank || {}, have = k.accountName || k.bsb || k.accountNumber || k.payId, o = prefs().inv || {};
  const inv = D().invoices.find(i => !i.sample && i.lines) || D().invoices.find(i => i.lines);
  return '<div class="card stack" id="invCard"><h3>What shows on my invoices</h3><p class="hint">Tick what you want printed on every invoice (screen, PDF and messages).</p>' +
    INV_OPTS.map(([k2, l]) => '<label class="toggle"><input type="checkbox" data-invopt="' + k2 + '"' + (o[k2] === false ? "" : " checked") + "> " + l + "</label>").join("") +
    '<div class="lbl" style="margin-top:10px">Logo size and position for ' + esc(b.name || "this business") + '</div>' + (b.logo ? "" : '<p class="hint">No logo uploaded yet: add it in More → Businesses, then adjust it here.</p>') + logoAdjControls(() => curBiz(), "invlogo") +
    '<div class="lbl" style="margin-top:8px">Bank details for ' + esc(b.name || "this business") + "</div>" +
    (have ? '<div class="sub" style="white-space:normal">' + esc([k.accountName, k.bankName, (k.bsb || k.accountNumber) ? "BSB " + (k.bsb || "—") + " Acc " + (k.accountNumber || "—") : "", k.payId ? "PayID " + k.payId : ""].filter(Boolean).join(" · ")) + "</div>" : '<p class="hint" style="color:var(--bad)">No bank details saved yet, so there is nothing to print.</p>') +
    '<button class="btn" type="button" data-edit-biz="' + esc(b.id) + '">✏️ ' + (have ? "Edit" : "Add") + " bank details</button>" +
    (inv ? '<div class="lbl" style="margin-top:8px">Preview</div><div id="invPrev" class="invprev">' + paperHTML(inv) + "</div>" : "") + "</div>";
}
function invPrevRefresh() { const pv = $("#invPrev"), inv = D().invoices.find(i => !i.sample && i.lines) || D().invoices.find(i => i.lines); if (pv && inv) pv.innerHTML = paperHTML(inv); }
document.addEventListener("input", e => { const t = e.target; if (!t || !t.dataset || !t.dataset.invlogo) return; const bz = curBiz(); (bz.logoAdj = bz.logoAdj || {})[t.dataset.invlogo] = Number(t.value); if (t.dataset.invlogo === "size") { const v = t.parentNode.querySelector("[data-lgv]"); if (v) v.textContent = t.value + "%"; } invPrevRefresh(); clearTimeout(S.lgT); S.lgT = setTimeout(persist, 400); });
document.addEventListener("click", e => {
  const b = e.target.closest("[data-invlogopos]"), r = e.target.closest("[data-invlogoreset]"); if (!b && !r) return;
  const bz = curBiz(); if (b) (bz.logoAdj = bz.logoAdj || {}).pos = b.dataset.invlogopos; else delete bz.logoAdj;
  persist(); const el = $("#invCard"); if (el) el.outerHTML = invoiceCard();
});
document.addEventListener("change", e => { const t = e.target; if (!t || !t.dataset || !t.dataset.invopt) return; const p = prefs(); (p.inv = p.inv || {})[t.dataset.invopt] = t.checked; persist(); const pv = $("#invPrev"), inv = D().invoices.find(i => !i.sample && i.lines) || D().invoices.find(i => i.lines); if (pv && inv) pv.innerHTML = paperHTML(inv); });
function printCard() {
  const p = prefs();
  const opt = (k, v, l) => '<option value="' + v + '"' + ((p[k] || "") === v ? " selected" : "") + ">" + l + "</option>";
  return '<div class="card stack" id="printCard"><h3>Printing &amp; export</h3>' +
    '<div class="field"><label for="pf_as">When I tap Export</label><select id="pf_as" data-pref="exportAs">' + opt("exportAs", "", "Ask me each time") + opt("exportAs", "pdf", "Always PDF (print or save as PDF)") + opt("exportAs", "csv", "Always spreadsheet (CSV)") + "</select></div>" +
    '<div class="field"><label for="pf_paper">Paper size for reports and the logbook</label><select id="pf_paper" data-pref="paper">' + opt("paper", "", "A4 (Australia)") + opt("paper", "letter", "US Letter") + "</select></div>" +
    '<label class="toggle"><input type="checkbox" data-pref="pdfLogo"' + (p.pdfLogo === false ? "" : " checked") + "> Put my business logo on report PDFs</label>" +
    '<p class="hint">To save a PDF: tap Export → PDF, then on the print screen tap the printer name at the top and choose <b>Save as PDF</b>. Pick a printer there to print. Invoices have their own Share PDF button.</p></div>';
}

/* import customers / products from a spreadsheet */
function importCard() {
  const b = curBiz();
  return '<div class="card stack" id="importCard"><h3>Import</h3><p class="hint">Bring in a list from Excel or Google Sheets: save it as <b>CSV</b>, then pick the file. The first row should be the column names.</p>' +
    '<button class="btn pri" type="button" data-act="importOld">' + icon("import") + " Import old invoices (PDFs or photos)</button><p class=\"hint\">The AI reads each invoice and adds the customer, items, prices and totals. You check the list before anything is saved.</p>" +
    '<button class="btn" type="button" data-act="impCust">' + icon("people") + " Import customers</button><p class=\"hint\">Columns it understands: name, mobile/phone, email, address, note, group. Customers already in the app (same name or mobile) are skipped.</p>" +
    '<button class="btn" type="button" data-act="impProd">' + icon("shop") + " Import products into " + esc(b.name) + '</button><p class="hint">Columns: name, price, GST (yes/no), stock. Products with the same name get their price updated.</p>' +
    '<div class="sub-card stack"><b>Other ways in</b><p class="hint">Bank statement (CSV): Reports → Bank match. Supplier invoices and receipts: Reports → Expenses → Scan. A full backup: Backup &amp; restore.</p></div><div id="impRes"></div></div>';
}
function csvTable(text) {
  const rows = parseCSV(text).filter(r => r.some(c => String(c).trim()));
  if (rows.length < 2) return null;
  const head = rows[0].map(h => String(h).toLowerCase().trim());
  const col = (...names) => head.findIndex(h => names.some(n => h === n || h.includes(n)));
  return { rows: rows.slice(1), col };
}
function importCustomers(text) {
  const t = csvTable(text); if (!t) return { ok: false, error: "The file has no rows under the column names." };
  const ci = { name: t.col("name", "customer", "business"), phone: t.col("mobile", "phone", "cell"), email: t.col("email", "e-mail"), address: t.col("address"), note: t.col("note", "comment"), group: t.col("group", "tag") };
  if (ci.name < 0) return { ok: false, error: "Couldn't find a “name” column." };
  const digits = v => String(v || "").replace(/\D/g, "");
  let added = 0, skipped = 0;
  t.rows.forEach(r => {
    const g = k => ci[k] >= 0 ? String(r[ci[k]] || "").trim() : "";
    const name = g("name"); if (!name) { skipped++; return; }
    const ph = digits(g("phone"));
    if (bizCusts().some(c => c.name.toLowerCase() === name.toLowerCase() || (ph && digits(c.phone) === ph))) { skipped++; return; }
    D().customers.push({ id: "c" + uid(), bizId: curBiz().id, name, phone: g("phone"), email: g("email"), address: g("address"), note: g("note"), groups: g("group") ? g("group").split(/[;,]/).map(x => x.trim()).filter(Boolean) : [], createdAt: new Date().toISOString() });
    added++;
  });
  sortAll(); persist();
  return { ok: true, added, skipped };
}
function importProducts(text, b) {
  const t = csvTable(text); if (!t) return { ok: false, error: "The file has no rows under the column names." };
  const ci = { name: t.col("name", "product", "item"), price: t.col("price", "sell", "rrp"), gst: t.col("gst", "tax"), stock: t.col("stock", "qty", "quantity") };
  if (ci.name < 0) return { ok: false, error: "Couldn't find a “name” column." };
  let added = 0, updated = 0;
  t.rows.forEach(r => {
    const g = k => ci[k] >= 0 ? String(r[ci[k]] || "").trim() : "";
    const name = g("name"); if (!name) return;
    const price = parseAmt(g("price")), gst = /^(y|yes|true|1|gst|10)/i.test(g("gst")), stock = g("stock") === "" ? null : Number(g("stock").replace(/[^\d.-]/g, ""));
    const ex = b.products.find(p => p.name.toLowerCase() === name.toLowerCase());
    if (ex) { if (price != null && !isNaN(price)) ex.price = price; if (ci.gst >= 0) ex.gst = gst; if (stock != null && !isNaN(stock)) { ex.stock = stock; ex.track = true; } updated++; }
    else { b.products.push({ id: uid(), name, price: price != null && !isNaN(price) ? price : 0, gst: ci.gst >= 0 ? gst : !!b.gstRegistered, track: stock != null && !isNaN(stock), stock: stock != null && !isNaN(stock) ? stock : 0, low: 5, recipe: [], batch: 1, prepN: 0, prepU: "days", shopWeek: 0 }); added++; }
  });
  persist();
  return { ok: true, added, updated };
}
async function pickCsvText() {
  if (NATIVE) { const r = await nat("pickText", {}); S.leftAt = 0; if (r.ok && r.text != null) return r.text; if (r.error && r.error !== "Cancelled") toast(r.error, true); return null; }
  return new Promise(res => { const i = document.createElement("input"); i.type = "file"; i.accept = ".csv,text/csv,text/plain"; i.onchange = () => { const f = i.files[0]; if (f) f.text().then(res); else res(null); }; i.click(); });
}

document.addEventListener("click", async e => {
  const t = e.target.closest("button"); if (!t) return;
  const ds = t.dataset;
  if (ds.setsec != null && S.view === "shop") {
    const k = ds.setsec;
    if (k === "food") { S.remTab = "food"; goTab("reminders", true); return; }
    if (k === "ai") { openAssistant(); return; }
    S.setSec = k || null; renderSettings(); return;
  }
  switch (ds.act) {
    case "openSettings": openSettings(); break;
    case "todayAll": S.todayAll = !S.todayAll; renderMain(); break;
    case "goPrices": S.rep.tab = "expenses"; S.rep.period = "thisMonth"; goTab("reports"); break;
    case "shareApp": { if (!NATIVE) { toast("Sharing works in the app on your phone.", true); break; } t.disabled = true; const r = await nat("shareApp", { text: "Here's the ShopMate AI app. Open the file and tap Install (allow “Install unknown apps” if your phone asks)." }); t.disabled = false; if (!r.ok) toast(r.error || "Couldn't share the app", true); break; }
    case "impCust": { const txt = await pickCsvText(); if (txt == null) break; const r = importCustomers(txt); const box = $("#impRes"); const msg = r.ok ? "Added " + r.added + " customer" + (r.added === 1 ? "" : "s") + (r.skipped ? ", skipped " + r.skipped + " already in the app or without a name" : "") + "." : r.error; if (box) box.innerHTML = '<div class="banner' + (r.ok ? "" : " bad") + '"><span>' + esc(msg) + "</span></div>"; toast(msg, !r.ok); break; }
    case "impProd": { const txt = await pickCsvText(); if (txt == null) break; const r = importProducts(txt, curBiz()); const msg = r.ok ? "Added " + r.added + " product" + (r.added === 1 ? "" : "s") + (r.updated ? ", updated " + r.updated : "") + " in " + curBiz().name + "." : r.error; const box = $("#impRes"); if (box) box.innerHTML = '<div class="banner' + (r.ok ? "" : " bad") + '"><span>' + esc(msg) + "</span></div>"; toast(msg, !r.ok); break; }
  }
});
document.addEventListener("input", e => {
  const el = e.target, k = el.dataset.pref; if (!k) return;
  prefs()[k] = el.type === "checkbox" ? el.checked : el.value; persist();
});

/* ================= back button: one step at a time ================= */
S.nav = [];
function navSnap() { return { view: S.view, invOnly: !!S.invOnly, setSec: S.setSec || null, setGrp: S.setGrp || null, remTab: S.remTab, staffTab: S.staffTab, repTab: S.rep.tab, viaMore: !!S.viaMore, prepWhich: S.prepWhich, y: window.scrollY || 0 }; }
function navPush(more) { const st = navSnap(); st.more = !!more; const last = S.nav[S.nav.length - 1]; if (last && JSON.stringify({ ...last, more: 0, y: 0 }) === JSON.stringify({ ...st, more: 0, y: 0 }) && !more) { last.y = st.y; return; } S.nav.push(st); if (S.nav.length > 40) S.nav.shift(); }
function navRestore(st) {
  S.view = st.view; S.invOnly = !!st.invOnly; S.setSec = st.setSec; S.setGrp = st.setGrp || null; S.remTab = st.remTab; S.staffTab = st.staffTab; S.rep.tab = st.repTab; S.viaMore = st.viaMore; S.prepWhich = st.prepWhich;
  S.sd = null; S.sdDirty = false; renderMain(); if (S.view === "shop") paintIcons($("#main"));
  const y = st.y || 0; window.scrollTo(0, y); requestAnimationFrame(() => window.scrollTo(0, y));
  if (st.more) openMore();
}
document.addEventListener("click", e => {
  if (S.locked) return;
  const t = e.target.closest("button"); if (!t) return;
  const ds = t.dataset;
  if (ds.morego) { if (ds.morego === "ordermsg" || ds.morego === "importold" || ds.morego === "labels" || ds.morego === "jobs" || ds.morego === "quotes") return; navPush(true); S.navSkip = true; return; }
  if (ds.tab) { S.nav = []; S.navSkip = true; return; } // bottom tabs: no back history; back from a tab goes Home
  if (ds.remtab && ds.remtab !== S.remTab) { navPush(); return; }
  if (ds.stafftab && ds.stafftab !== S.staffTab) { navPush(); return; }
  if (ds.prepw && ds.prepw !== (S.prepWhich || "next")) { navPush(); return; }
  if (ds.setsec != null && S.view === "shop" && (ds.setsec || null) !== (S.setSec || null)) { if (ds.setsec === "ai") return; if (ds.setsec) navPush(); else { const st = S.nav.pop(); S.backY = st && st.view === "shop" ? st.y || 0 : 0; } return; }
}, true);
document.addEventListener("click", e => { const b = e.target.closest("[data-reptab]"); if (b && b.dataset.reptab !== S.rep.tab) navPush(); }, true);
{ const _goTab = goTab; goTab = (t, viaMore) => { if (!S.navSkip && (t !== S.view || S.setSec)) navPush(); S.navSkip = false; _goTab(t, viaMore); }; }
window.onBack = () => {
  const dd = document.querySelector(".bizdrop:not([hidden])"); if (dd) { dd.hidden = true; return true; }
  if (document.querySelector(".pk-back")) { window.pickerOpen && window.pickerOpen(); return true; }
  if (S.locked) return false;
  { const ci = document.querySelector("#cinfoOv"); if (ci) { ci.remove(); return true; } }
  if (S.sheet && S.sheet.kind === "cust") {
    if (document.querySelector("#custPane")) { if (S.ct && (S.ct.tab !== "inv" || S.ct.f !== S.ct.f0)) { S.ct.tab = "inv"; S.ct.f = S.ct.f0; custRefresh(); return true; } }
    else if (S.draft && S.draft.id) { const cc = D().customers.find(x => x.id === S.draft.id); if (cc) { openCustomer(cc); return true; } }
  }
  if (sheetUp()) return true;
  if (S.sheet) { const back = S.sheet.backTo, fm = S.sheetFromMore && S.sheetFromMore === S.sheet.kind; S.sheetFromMore = null; closeSheet(); if (back) openInvoice(back); else if (fm) openMore(); return true; }
  const st = S.nav.pop(); if (st) { navRestore(st); return true; }
  if (S.view !== "invoices" || S.invOnly) { S.view = "invoices"; S.invOnly = false; S.viaMore = false; S.setSec = null; S.sd = null; S.sdDirty = false; renderMain(); return true; }
  return false;
};

/* ================= welcome: set up a fresh install ================= */
const BIZ_KINDS = ["Café", "Dairy / milk bar", "Bakery", "Restaurant / takeaway", "Food truck", "Grocery / deli", "Butcher", "Market stall", "Other shop", "Services / trades", "Other"];
function viewWelcome() {
  const w = S.wz || (S.wz = { name: "", kind: "", phone: "", email: "", abn: "", address: "", gst: false, logo: "" });
  const f = (k, l, ph, type, im) => '<div class="field"><label for="wz_' + k + '">' + l + '</label><input id="wz_' + k + '" data-wz="' + k + '" type="' + (type || "text") + '"' + (im ? ' inputmode="' + im + '"' : "") + ' value="' + esc(w[k]) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : "") + "></div>";
  return '<div class="wz"><img src="icon.png" alt="" class="wz-logo"><h1 class="bw">ShopMate <span class="goldtx">AI</span></h1><p class="hint">Invoices, sales, stock, staff, food safety and an AI helper for your business. Set up the basics: you can change everything later in Settings.</p>' +
    '<div class="card stack">' + f("name", "Business name", "e.g. Sunny Side Café") +
    '<div class="field"><label for="wz_kind">Type of business</label><select id="wz_kind" data-wz="kind"><option value="">Choose…</option>' + BIZ_KINDS.map(k => '<option' + (w.kind === k ? " selected" : "") + ">" + esc(k) + "</option>").join("") + "</select></div>" + (typeof wzFeatsHtml === "function" ? '<div id="wzFeats">' + wzFeatsHtml() + "</div>" : "") +
    '<div class="grid2">' + f("phone", "Mobile", "04xx xxx xxx", "tel") + f("email", "Email", "", "email") + "</div>" +
    f("address", "Address or suburb", "e.g. Logan Central QLD") + f("abn", "ABN (optional)", "", "text", "numeric") +
    '<label class="toggle"><input type="checkbox" data-wz="gst"' + (w.gst ? " checked" : "") + "> Registered for GST</label>" +
    '<div class="wz-logorow">' + (w.logo ? '<img src="' + esc(w.logo) + '" alt="" class="logo-sm">' : "") + '<button class="btn" type="button" data-act="wzLogo">' + (w.logo ? "Change logo" : "Add your logo (optional)") + "</button></div></div>" +
    '<button class="btn pri" type="button" data-act="wzStart" style="width:100%;margin-top:12px">Start</button>' +
    '<div class="wz-alt"><button class="btn pri" type="button" data-act="wzJoin">🔗 Join my partner\'s business (scan their code)</button><button class="btn" type="button" data-act="wzRestore">Already using it on another phone or computer? Restore a backup file</button><button class="btn" type="button" data-act="wzDemo">Just looking? Try it with example data</button></div>' + TAI_SIG("tai-wz") + "</div>";
}
function bizInitials(n) { const w = String(n).replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean); const i = (w.length > 1 ? w.slice(0, 3).map(x => x[0]) : [String(w[0] || "INV").slice(0, 3)]).join("").toUpperCase(); return (i || "INV") + "-"; }
document.addEventListener("input", e => { const el = e.target; if (el.dataset && el.dataset.wz && S.wz) S.wz[el.dataset.wz] = el.type === "checkbox" ? el.checked : el.value; });
document.addEventListener("click", async e => {
  const t = e.target.closest("button"); if (!t || !D().setupNeeded) return;
  switch (t.dataset.act) {
    case "wzLogo": { const r = await nat("pickImage", {}); S.leftAt = 0; if (r.ok && r.dataUrl) { S.wz.logo = r.dataUrl; renderMain(); } else if (r.error && r.error !== "Cancelled") toast(r.error, true); break; }
    case "wzStart": {
      const w = S.wz || {}; if (!String(w.name || "").trim()) { toast("Type your business name first.", true); const i = $("#wz_name"); if (i) i.focus(); break; }
      const b = bizList()[0];
      if (typeof wzFeatsSave === "function") wzFeatsSave(b, w);
      Object.assign(b, { name: w.name.trim(), kind: w.kind || "", phone: (w.phone || "").trim(), email: (w.email || "").trim(), address: (w.address || "").trim(), abn: (w.abn || "").trim(), gstRegistered: !!w.gst, logo: w.logo || "", prefix: bizInitials(w.name.trim()) });
      delete D().setupNeeded; S.wz = null; persist(); S.view = "invoices"; renderMain(); toast("All set. Next: add your products and prices.");
      break;
    }
    case "wzDemo": S.data = demoRun(); Object.assign(bizList()[0], { name: "Example Shop", tagline: "Example business: delete it any time", prefix: "EX-" }); sortAll(); persist(); S.wz = null; renderMain(); toast("Example data loaded. Delete it any time, or reinstall to start fresh."); break;
    case "wzRestore": { const txt = await pickCsvText(); if (txt != null) restoreFrom(txt); break; }
  }
});

/* ================= one-tap repeat orders (from buying patterns) ================= */
function usualKey(p) { return (p.custId || "n:" + String(p.cust).toLowerCase()) + "|" + p.bizId + "|" + String(p.name).toLowerCase(); }
function custBizKey(p) { return (p.custId || "n:" + String(p.cust).toLowerCase()) + "|" + p.bizId; }
function dueOrders(days) {
  const t = todayStr(), until = addDays(t, days == null ? 1 : days), by = {}, skips = D().repeatSkip || {};
  buyPatterns().forEach(p => {
    if (p.stopped) return;
    const nx = nextExpected(p); if (!nx || nx > until) return;
    const ck = custBizKey(p);
    if (skips[ck] && skips[ck] >= t) return;
    const from = addDays(nx, -Math.max(1, Math.ceil(p.every / 2)));
    if (D().invoices.some(i => !i.sample && i.bizId === p.bizId && (p.custId ? i.customerId === p.custId : custOf(i).name === p.cust) && i.date > p.last && i.date >= from)) return;
    const o = by[ck] || (by[ck] = { ck, custId: p.custId, cust: p.cust, bizId: p.bizId, date: nx, every: p.every, weekday: p.weekday, items: [] });
    if (nx < o.date) o.date = nx;
    o.items.push(p);
  });
  return Object.values(by).sort((a, b) => a.date.localeCompare(b.date) || a.cust.localeCompare(b.cust));
}
function dueWhen(d) { const t = todayStr(); return d <= t ? "today" : d === addDays(t, 1) ? "tomorrow" : dayName(d); }
function lastPrice(o, name) {
  const n = String(name).toLowerCase();
  const inv = D().invoices.filter(i => !i.sample && i.bizId === o.bizId && (o.custId ? i.customerId === o.custId : custOf(i).name === o.cust)).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  for (const i of inv) { const l = (i.lines || []).find(x => String(x.name).toLowerCase() === n); if (l) return { price: Number(l.price) || 0, gst: !!l.gst, pid: l.pid || null }; }
  const p = prodFor(o.bizId, name, null); return { price: p ? Number(p.price) || 0 : 0, gst: p ? !!p.gst : false, pid: p ? p.id : null };
}
function findDue(ck) {
  const d = dueOrders(60).find(x => x.ck === ck); if (d) return d;
  const ps = buyPatterns().filter(p => custBizKey(p) === ck && !p.stopped); if (!ps.length) return null;
  return { ck, custId: ps[0].custId, cust: ps[0].cust, bizId: ps[0].bizId, date: todayStr(), every: ps[0].every, weekday: ps[0].weekday, items: ps };
}
function openRepeat(ck) {
  const o = findDue(ck); if (!o) { toast("No usual order found for this customer yet.", true); return; }
  S.rp = { ...o, lines: o.items.map(p => { const lp = lastPrice(o, p.name); return { name: p.name, pid: lp.pid || p.pid, qty: p.qty, usual: p.qty, price: lp.price, gst: lp.gst, remember: false, key: usualKey(p) }; }) };
  renderRepeat();
}
function renderRepeat() {
  const r = S.rp, b = bizById(r.bizId);
  const tot = r2(r.lines.reduce((n, l) => n + (Number(l.qty) || 0) * (Number(l.price) || 0), 0));
  const have = new Set(r.lines.map(l => l.name.toLowerCase()));
  const body = '<div class="card stack"><div class="hint">' + esc(r.cust) + " usually orders " + (r.every === 7 ? "every week" : r.every % 7 === 0 ? "every " + r.every / 7 + " weeks" : "every " + r.every + " days") + (r.weekday != null ? " on " + DAYN[r.weekday] : "") + ". Change any amount for this order.</div>" +
    r.lines.map((l, i) => '<div class="rp-line"><div class="rp-top"><div class="rp-name"><b>' + esc(l.name) + '</b><span class="hint">' + money(l.price) + " each" + (l.usual ? " · usual " + l.usual : " · extra this time") + '</span></div><button class="iconbtn" type="button" data-rpdel="' + i + '" aria-label="Remove ' + esc(l.name) + '">✕</button></div>' +
      '<div class="rp-qty"><button class="btn sm" type="button" data-rpq="' + i + '" data-dir="-1" aria-label="Less">−</button><input type="number" inputmode="decimal" data-rpqty="' + i + '" value="' + esc(l.qty) + '" aria-label="Quantity of ' + esc(l.name) + '"><button class="btn sm" type="button" data-rpq="' + i + '" data-dir="1" aria-label="More">＋</button><b class="num rp-sum">' + money((Number(l.qty) || 0) * l.price) + "</b></div>" +
      (l.usual && Number(l.qty) !== Number(l.usual) && Number(l.qty) > 0 ? '<label class="toggle rp-rem"><input type="checkbox" data-rprem="' + i + '"' + (l.remember ? " checked" : "") + "> Make " + esc(String(l.qty)) + " their usual from now on</label>" : "") + "</div>").join("") +
    (b.products.some(p => !have.has(p.name.toLowerCase())) ? '<div class="field"><label for="rp_add">Add something else</label><select id="rp_add" data-rpsel="1"><option value="">Choose an item…</option>' + b.products.filter(p => !have.has(p.name.toLowerCase())).map(p => '<option value="' + esc(p.id) + '">' + esc(p.name) + " · " + (Number(p.price) ? money(p.price) : "no price") + "</option>").join("") + "</select></div>" : "") +
    '<div class="kv tot"><span><b>Total</b></span><b class="num">' + money(tot) + "</b></div></div>";
  openSheet("repeat", "Usual order · " + r.cust, body, '<button class="btn" type="button" data-act="rpSkip">Skip this time</button><button class="btn pri" type="button" data-act="rpMake">Make invoice</button>');
}
function rpMake() {
  const r = S.rp, lines = r.lines.filter(l => Number(l.qty) > 0);
  if (!lines.length) { toast("Add at least one item, or tap Skip this time.", true); return; }
  const u = D().usual || (D().usual = {});
  r.lines.forEach(l => { if (l.remember && l.key) u[l.key] = { qty: Number(l.qty), at: todayStr() }; });
  persist();
  let cid = r.custId; if (!cid) { const c = D().customers.find(x => x.name === r.cust); if (c) cid = c.id; }
  const d = newInvoiceDraft(cid || "__new"); d.bizId = r.bizId; const b = bizById(r.bizId); d.due = addDays(d.date, b.terms || 7); d.note = b.defaultNote || d.note;
  if (!cid) d.newCust.name = r.cust;
  d.lines = lines.map(l => ({ pid: l.pid || undefined, name: l.name, qty: Number(l.qty), price: Number(l.price) || 0, gst: !!l.gst }));
  d.fromRepeat = true;
  closeSheet(); openInvoiceEditor(d);
  toast("Check it, then Save & send.");
}
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  const ds = t.dataset;
  if (ds.repeat) { openRepeat(ds.repeat); return; }
  if (!S.rp || !S.sheet || S.sheet.kind !== "repeat") return;
  if (ds.rpq != null) { const l = S.rp.lines[+ds.rpq]; l.qty = Math.max(0, r2((Number(l.qty) || 0) + Number(ds.dir))); renderRepeat(); return; }
  if (ds.rpdel != null) { S.rp.lines.splice(+ds.rpdel, 1); renderRepeat(); return; }
  if (ds.act === "rpMake") { rpMake(); return; }
  if (ds.act === "rpSkip") { if (!armed(t, "Tap again to skip this order")) return; const sk = D().repeatSkip || (D().repeatSkip = {}); sk[S.rp.ck] = addDays(todayStr(), Math.max(1, Math.ceil(S.rp.every / 2))); persist(); closeSheet(); renderMain(); toast("Skipped. It'll come up again next time they usually order."); return; }
});
document.addEventListener("input", e => {
  const el = e.target; if (!S.rp) return;
  if (el.dataset.rpsel) { if (!el.value || !S.rp) return; const p = bizById(S.rp.bizId).products.find(x => x.id === el.value); if (p) { const lp = lastPrice(S.rp, p.name); S.rp.lines.push({ name: p.name, pid: p.id, qty: 1, usual: 0, price: lp.price || Number(p.price) || 0, gst: !!p.gst, remember: false, key: null }); renderRepeat(); } return; }
  if (el.dataset.rpqty != null) { const l = S.rp.lines[+el.dataset.rpqty]; l.qty = el.value === "" ? 0 : Number(el.value); clearTimeout(S.rpT); S.rpT = setTimeout(() => { const pos = el.selectionStart; renderRepeat(); const n = document.querySelector('[data-rpqty="' + el.dataset.rpqty + '"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (er) { } } }, 700); return; }
  if (el.dataset.rprem != null) { S.rp.lines[+el.dataset.rprem].remember = el.checked; return; }
});
function dueOrdersHtml(list) {
  if (!list.length) return "";
  return '<div class="card stack"><h3>Usual orders coming up</h3>' + list.map(o => '<div class="kv"><span><b>' + esc(o.cust) + "</b> · " + esc(dueWhen(o.date)) + '<br><span class="hint">' + esc(o.items.map(p => p.qty + " × " + p.name).join(", ")) + '</span></span><button class="btn sm" type="button" data-repeat="' + esc(o.ck) + '">Make</button></div>').join("") + "</div>";
}

/* ================= orders from WhatsApp / text messages ================= */
const NUMW = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, dozen: 12, a: 1, an: 1 };
function normTxt(s) {
  return String(s || "").toLowerCase()
    .replace(/(\d)\s*(litres?|liters?|ltrs?|lt|l)\b/g, "$1l").replace(/(\d)\s*(millilitres?|ml)\b/g, "$1ml")
    .replace(/(\d)\s*(kilograms?|kilos?|kgs?)\b/g, "$1kg").replace(/(\d)\s*(grams?|gr|g)\b/g, "$1g")
    .replace(/[^\p{L}\p{N} .]+/gu, " ").replace(/(\D)\.|\.(\D)/g, "$1 $2").replace(/\s+/g, " ").trim();
}
function lev1(a, b) { if (a === b) return true; if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, e = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } } return e + (a.length - i) + (b.length - j) <= 1; }
const isSize = t => /^\d+(\.\d+)?(l|ml|g|kg)$/.test(t);
function tokMatch(t, w) { return t === w || (t.length >= 4 && w.length >= 4 && (lev1(t, w) || t.startsWith(w) || w.startsWith(t))); }
function parseWhen(low) {
  const t = todayStr();
  if (/\b(today|tonight|asap)\b/.test(low)) return t;
  if (/\b(tomorrow|tmrw|tmr)\b/.test(low)) return addDays(t, 1);
  const days = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const m = low.match(/\b(sun|mon|tue|tues|wed|thu|thur|thurs|fri|sat)(day|sday|nesday|rsday|urday)?\b/);
  if (m) { const want = days.indexOf(m[1].slice(0, 3)), now = new Date(t + "T00:00:00").getDay(); let diff = (want - now + 7) % 7; if (/next\s+(sun|mon|tue|wed|thu|fri|sat)/.test(low) && diff < 7) diff = diff || 7; return addDays(t, diff); }
  const dm = low.match(/\b(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?\b/);
  if (dm) { const y = dm[3] ? (dm[3].length === 2 ? "20" + dm[3] : dm[3]) : t.slice(0, 4); const d = y + "-" + p2(+dm[2]) + "-" + p2(+dm[1]); if (!isNaN(new Date(d + "T00:00:00"))) return d; }
  return "";
}
function parseOrderText(text, b) {
  const out = { lines: [], unmatched: [], custId: "", custName: "", date: "" };
  const raw = String(text || ""), low = raw.toLowerCase();
  const snd = raw.match(/^\s*\[[^\]]*\]\s*([^:\n]{2,40}):/m) || raw.match(/^\s*([A-Za-z][^:\n]{1,30}):\s/m);
  if (snd) out.custName = snd[1].trim();
  const digits = raw.replace(/\D/g, "");
  const cs = bizCusts().filter(c => !c.sample);
  const c = cs.find(c => out.custName && c.name.toLowerCase() === out.custName.toLowerCase()) || cs.find(c => c.name && c.name.length > 2 && low.includes(c.name.toLowerCase())) || cs.find(c => { const p = String(c.phone || "").replace(/\D/g, "").slice(-9); return p.length >= 8 && digits.includes(p); });
  if (c) { out.custId = c.id; out.custName = c.name; }
  out.date = parseWhen(low);
  const prods = b.products.map(p => { const toks = normTxt(p.name).split(" ").filter(Boolean); return { p, words: toks.filter(t => !isSize(t) && !/^\d+$/.test(t) && t.length > 1), sizes: toks.filter(isSize) }; });
  const usual = c ? buyPatterns(b.id).filter(x => x.custId === c.id).map(x => x.name.toLowerCase()) : [];
  const body = snd ? raw.slice(raw.indexOf(snd[0]) + snd[0].length) : raw;
  const segs = body.split(/\n|,|;|\band\b|&|\+|\bplus\b/i).map(normTxt).filter(Boolean);
  segs.forEach(sg => {
    const toks = sg.split(" ");
    let qty = null;
    for (const tk of toks) { if (/^x?\d+(\.\d+)?x?$/.test(tk) && !isSize(tk)) { qty = Number(tk.replace(/x/g, "")); break; } if (NUMW[tk] != null && tk.length > 1) { qty = NUMW[tk]; break; } }
    const words = toks.filter(t => !isSize(t) && !/^x?\d+(\.\d+)?x?$/.test(t)), sizes = toks.filter(isSize);
    let best = null;
    prods.forEach(pr => {
      const hit = pr.words.filter(w => words.some(t => tokMatch(t, w))).length; if (!hit) return;
      let score = hit * 10 - (pr.words.length - hit) * 2;
      if (sizes.length) { if (pr.sizes.some(s => sizes.includes(s))) score += 15; else if (pr.sizes.length) score -= 20; }
      if (usual.includes(pr.p.name.toLowerCase())) score += 3;
      if (!best || score > best.score) best = { pr, score };
    });
    if (best && best.score > 0) {
      const q = qty == null ? 1 : qty, ex = out.lines.find(l => l.pid === best.pr.p.id);
      if (ex) ex.qty = r2(ex.qty + q); else out.lines.push({ pid: best.pr.p.id, name: best.pr.p.name, qty: q, price: Number(best.pr.p.price) || 0, gst: !!best.pr.p.gst });
    } else if (qty != null && words.some(w => w.length > 2 && !["for", "the", "please", "pls", "thanks", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "tomorrow", "today"].includes(w))) out.unmatched.push(sg);
  });
  return out;
}
function openOrderFromMessage(text, image) {
  const b = activeBiz() || bizList()[0];
  S.om = { text: text || "", image: image || "", bizId: b.id, custId: "", custName: "", date: todayStr(), lines: [], unmatched: [], by: "" };
  if (text) { const o = parseOrderText(text, b); Object.assign(S.om, { custId: o.custId, custName: o.custName, date: o.date || todayStr(), lines: o.lines, unmatched: o.unmatched, by: o.lines.length ? "phone" : "" }); }
  renderOrderMsg();
  const st = aiStatus();
  if (st.state === "ready" && st.cloud && (image || (text && (S.om.unmatched.length || !S.om.lines.length || !S.om.custId)))) orderWithAi();
}
function renderOrderMsg(note) {
  const o = S.om, b = bizById(o.bizId), have = new Set(o.lines.map(l => l.pid || l.name));
  const tot = r2(o.lines.reduce((n, l) => n + (Number(l.qty) || 0) * (Number(l.price) || 0), 0));
  const known = bizCusts().filter(c => !c.sample);
  const body = (note ? '<div class="banner"><span>' + note + "</span></div>" : "") +
    '<div class="card stack"><div class="lbl">The message</div>' + (o.image ? '<img src="' + esc(o.image) + '" alt="Order photo" class="om-img">' : "") +
    (o.text || !o.image ? '<textarea id="om_text" data-om="text" placeholder="Paste the customer\'s message here, e.g. ' + esc(orderMsgExample()) + '" style="min-height:90px">' + esc(o.text) + "</textarea>" : "") +
    '<div class="grid2"><button class="btn sm" type="button" data-act="omRead">Read it again</button>' + (aiStatus().cloud ? '<button class="btn sm" type="button" data-act="omAi">✨ Read with AI</button>' : "<span></span>") + "</div></div>" +
    '<div class="card stack">' + (multiBiz() ? '<div class="field"><label for="om_biz">Business</label><select id="om_biz" data-om="bizId">' + bizList().map(x => '<option value="' + esc(x.id) + '"' + (x.id === o.bizId ? " selected" : "") + ">" + esc(x.name) + "</option>").join("") + "</select></div>" : "") +
    '<div class="field"><label for="om_cust">Customer</label><select id="om_cust" data-om="custId"><option value="">' + (o.custName && !o.custId ? "New customer: " + esc(o.custName) : "Choose the customer…") + "</option>" + known.map(c => '<option value="' + esc(c.id) + '"' + (c.id === o.custId ? " selected" : "") + ">" + esc(c.name) + "</option>").join("") + "</select></div>" +
    '<div class="field"><label for="om_date">For (delivery day)</label><input id="om_date" type="date" data-om="date" value="' + esc(o.date) + '"></div></div>' +
    '<div class="card stack"><h3>Items' + (o.by ? ' <span class="hint">read by ' + esc(o.by) + "</span>" : "") + "</h3>" +
    (o.lines.length ? o.lines.map((l, i) => '<div class="rp-line"><div class="rp-top"><div class="rp-name"><b>' + esc(l.name) + '</b><span class="hint">' + money(l.price) + ' each</span></div><button class="iconbtn" type="button" data-omdel="' + i + '" aria-label="Remove">✕</button></div><div class="rp-qty"><button class="btn sm" type="button" data-omq="' + i + '" data-dir="-1" aria-label="Less">−</button><input type="number" inputmode="decimal" data-omqty="' + i + '" value="' + esc(l.qty) + '" aria-label="Quantity"><button class="btn sm" type="button" data-omq="' + i + '" data-dir="1" aria-label="More">＋</button><b class="num rp-sum">' + money((Number(l.qty) || 0) * l.price) + "</b></div></div>").join("") : '<p class="hint">No products found yet. Tap the products below, or read it with AI.</p>') +
    (o.unmatched.length ? '<div class="banner bad"><span>Couldn\'t match: <b>' + esc(o.unmatched.join(" · ")) + "</b>. Tap the right product below.</span></div>" : "") +
    (b.products.some(p => !have.has(p.id)) ? '<div class="lbl">Add</div><div class="chips" style="flex-wrap:wrap">' + b.products.filter(p => !have.has(p.id)).map(p => '<button class="chip" type="button" data-omadd="' + esc(p.id) + '">＋ ' + esc(p.name) + "</button>").join("") + "</div>" : "") +
    '<div class="kv tot"><span><b>Total</b></span><b class="num">' + money(tot) + "</b></div></div>";
  openSheet("orderMsg", "Order from a message", body, '<button class="btn" type="button" data-act="close">Cancel</button><button class="btn pri" type="button" data-act="omMake">Make invoice</button>');
}
async function orderWithAi() {
  const o = S.om, b = bizById(o.bizId), st = aiStatus();
  if (st.state !== "ready") { toast(st.cloud ? "Add your free Google AI key first: tap ✨ Ask AI." : "Turn on the AI first: tap ✨ Ask AI.", true); return; }
  if (o.image) { const u = await nat("useDoc", { dataUrl: o.image }); if (!u.ok) { toast(u.error || "Couldn't use the photo", true); return; } }
  toast("AI is reading the order…");
  const sys = 'You turn customer order messages for a small Australian shop into JSON. Today is ' + todayStr() + ' (' + DAYN[new Date().getDay()] + '). PRODUCTS: ' + JSON.stringify(b.products.map(p => p.name)) + '. CUSTOMERS: ' + JSON.stringify(D().customers.filter(c => !c.sample).map(c => c.name)) + '. Reply with ONLY: {"customer":string|null,"date":"YYYY-MM-DD"|null,"items":[{"product":string,"qty":number}],"unmatched":[string]}. "product" must be copied exactly from PRODUCTS; anything you can\'t match goes in "unmatched". "customer" must be copied exactly from CUSTOMERS if it is one of them, else the name in the message, else null. "date" is the day they want it, if said.';
  const r = await aiAskRaw(sys, [], o.image ? "Read the attached order." + (o.text ? "\nMessage text: " + o.text : "") : "MESSAGE:\n" + o.text, null, 0.1, { attachDoc: !!o.image, json: true });
  if (!r.ok) { toast(r.error || "The AI couldn't read it", true); return; }
  let j; try { j = JSON.parse((r.text.match(/\{[\s\S]*\}/) || [""])[0]); } catch (e) { toast("The AI's answer couldn't be used.", true); return; }
  if (!S.om || S.om !== o) return;
  const lines = [];
  (j.items || []).forEach(it => { const p = b.products.find(x => x.name.toLowerCase() === String(it.product || "").toLowerCase()); const q = Number(it.qty) > 0 ? Number(it.qty) : 1; if (p) { const ex = lines.find(l => l.pid === p.id); if (ex) ex.qty += q; else lines.push({ pid: p.id, name: p.name, qty: q, price: Number(p.price) || 0, gst: !!p.gst }); } else if (it.product) (j.unmatched = j.unmatched || []).push(q + " " + it.product); });
  if (lines.length) { o.lines = lines; o.by = "AI"; }
  o.unmatched = (j.unmatched || []).map(String).slice(0, 8);
  if (j.customer) { const c = D().customers.find(x => !x.sample && x.name.toLowerCase() === String(j.customer).toLowerCase()); if (c) { o.custId = c.id; o.custName = c.name; } else if (!o.custId) o.custName = String(j.customer).slice(0, 60); }
  if (j.date && parseDate(j.date)) o.date = parseDate(j.date);
  if (S.sheet && S.sheet.kind === "orderMsg") renderOrderMsg("✨ Read by AI. <b>Check the items and amounts</b>, then make the invoice.");
}
function omMake() {
  const o = S.om, lines = o.lines.filter(l => Number(l.qty) > 0);
  if (!lines.length) { toast("Add at least one item.", true); return; }
  if (!o.custId && !o.custName) { toast("Choose the customer.", true); return; }
  const b = bizById(o.bizId), d = newInvoiceDraft(o.custId || "__new");
  d.bizId = b.id; d.date = o.date || todayStr(); d.due = addDays(d.date, b.terms || 7); d.note = b.defaultNote || d.note;
  if (!o.custId) d.newCust.name = o.custName;
  d.lines = lines.map(l => ({ pid: l.pid, name: l.name, qty: Number(l.qty), price: Number(l.price) || 0, gst: !!l.gst }));
  S.om = null; closeSheet(); openInvoiceEditor(d); toast("Check it, then Save & send.");
}
function handleShared() {
  if (!NATIVE) return;
  let raw = ""; try { raw = window.GPNative.takeShared ? window.GPNative.takeShared() : ""; } catch (e) { }
  if (!raw) return;
  let j; try { j = JSON.parse(raw); } catch (e) { return; }
  if (D().setupNeeded || S.locked || S.staffMode) { S.pendingShare = j; return; }
  openOrderFromMessage(j.text || "", j.image || "");
}
window.onShared = handleShared;
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  const ds = t.dataset;
  if (ds.act === "orderMsg") { closeSheet(); openOrderFromMessage("", ""); return; }
  if (!S.om || !S.sheet || S.sheet.kind !== "orderMsg") return;
  if (ds.omq != null) { const l = S.om.lines[+ds.omq]; l.qty = Math.max(0, r2((Number(l.qty) || 0) + Number(ds.dir))); renderOrderMsg(); return; }
  if (ds.omdel != null) { S.om.lines.splice(+ds.omdel, 1); renderOrderMsg(); return; }
  if (ds.omadd) { const p = bizById(S.om.bizId).products.find(x => x.id === ds.omadd); if (p) { S.om.lines.push({ pid: p.id, name: p.name, qty: 1, price: Number(p.price) || 0, gst: !!p.gst }); renderOrderMsg(); } return; }
  if (ds.act === "omRead") { const o = parseOrderText(S.om.text, bizById(S.om.bizId)); Object.assign(S.om, { lines: o.lines, unmatched: o.unmatched, by: "phone" }); if (o.custId) { S.om.custId = o.custId; S.om.custName = o.custName; } else if (o.custName && !S.om.custId) S.om.custName = o.custName; if (o.date) S.om.date = o.date; renderOrderMsg(); return; }
  if (ds.act === "omAi") { orderWithAi(); return; }
  if (ds.act === "omMake") { omMake(); return; }
});
document.addEventListener("input", e => {
  const el = e.target; if (!S.om) return;
  if (el.dataset.om) { S.om[el.dataset.om] = el.value; if (el.dataset.om === "custId" && el.value) S.om.custName = (D().customers.find(c => c.id === el.value) || {}).name || ""; if (el.dataset.om === "bizId") { S.om.lines = []; renderOrderMsg(); } return; }
  if (el.dataset.omqty != null) { S.om.lines[+el.dataset.omqty].qty = el.value === "" ? 0 : Number(el.value); return; }
});

/* ================= supplier price watch ================= */
function expItems(e) {
  if (Array.isArray(e.items) && e.items.length) return e.items.map(i => ({ name: String(i.name || "").trim(), qty: Number(i.qty) || 1, amount: Number(i.amount) || 0 })).filter(i => i.name && i.amount > 0);
  const out = [];
  String(e.desc || "").replace(/^Invoice [^:]*:\s*/, "").split(";").forEach(part => { const m = part.trim().match(/^(.+?)(?:\s+×\s?(\d+(?:\.\d+)?))?\s+\$?([\d,]+\.\d{2})$/); if (m) out.push({ name: m[1].trim(), qty: Number(m[2]) || 1, amount: Number(m[3].replace(/,/g, "")) }); });
  return out;
}
function itemKey(n) { return normTxt(n).split(" ").filter(t => t.length > 1 && !/^\d+$/.test(t)).join(" "); }
function priceHistory(bizId) {
  const H = {};
  D().expenses.filter(e => !bizId || e.bizId === bizId).slice().sort((a, b) => (a.date || "").localeCompare(b.date || "")).forEach(e => {
    expItems(e).forEach(i => { const k = (e.supplier || "").toLowerCase().trim() + "|" + itemKey(i.name); if (!itemKey(i.name)) return; (H[k] = H[k] || { supplier: e.supplier || "", name: i.name, bizId: e.bizId, pts: [] }).pts.push({ date: e.date, unit: r2(i.amount / (i.qty || 1)), qty: i.qty, expId: e.id }); });
  });
  return Object.values(H);
}
function recipeMatches(itemName, b) {
  const it = itemKey(itemName).split(" ").filter(w => w.length > 2);
  const out = [];
  b.products.forEach((p, pi) => (p.recipe || []).forEach((l, li) => { const rw = itemKey(l.name).split(" ").filter(w => w.length > 2); if (rw.length && rw.every(w => it.some(t => tokMatch(t, w)))) out.push({ p, pi, l, li }); }));
  return out;
}
function priceChanges(bizId, days) {
  const since = addDays(todayStr(), -(days || 60)), out = [], seen = D().priceSeen || {};
  priceHistory(bizId).forEach(h => {
    if (h.pts.length < 2) return;
    const last = h.pts[h.pts.length - 1], prev = h.pts.slice(0, -1).reverse().find(x => x.date < last.date || x.expId !== last.expId); if (!prev || !(prev.unit > 0)) return;
    const pct = Math.round((last.unit - prev.unit) / prev.unit * 1000) / 10;
    if (Math.abs(pct) < 5 || last.date < since) return;
    const b = bizById(h.bizId), affected = recipeMatches(h.name, b);
    out.push({ key: h.supplier.toLowerCase() + "|" + itemKey(h.name), supplier: h.supplier, name: h.name, bizId: h.bizId, prev, last, pct, affected, seen: seen[h.supplier.toLowerCase() + "|" + itemKey(h.name)] === last.expId });
  });
  return out.sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct));
}
function priceWatchHtml(bizId) {
  const ch = priceChanges(bizId); if (!ch.length) return "";
  return '<div class="card stack pw"><h3>Supplier price changes</h3>' + ch.map(c => {
    const b = bizById(c.bizId), ov = overheadRate(b);
    const aff = c.affected.map(a => { const cur = productCost(a.p, b, ov); const sim = clone(a.p); sim.recipe[a.li].price = r2((Number(a.l.price) || 0) * c.last.unit / c.prev.unit); const nw = productCost(sim, b, ov); return { a, cur, nw }; });
    return '<div class="pw-i"><div class="pp-h"><b>' + esc(c.name) + '</b><b class="num" style="color:' + (c.pct > 0 ? "var(--bad)" : "var(--ok)") + '">' + (c.pct > 0 ? "▲ +" : "▼ ") + c.pct + "%</b></div>" +
      '<div class="hint">' + esc(c.supplier || "Supplier") + ": " + money(c.prev.unit) + " (" + esc(niceDate(c.prev.date).replace(/ \d{4}$/, "")) + ") → <b>" + money(c.last.unit) + "</b> (" + esc(niceDate(c.last.date).replace(/ \d{4}$/, "")) + ") each</div>" +
      (aff.length ? '<div class="pw-aff">' + aff.map(x => "<span><b>" + esc(x.a.p.name) + "</b>: cost " + (x.cur.cost != null ? money(x.cur.cost) + " → " + money(x.nw.cost) : money(x.cur.mat) + " → " + money(x.nw.mat) + " ingredients") + (x.nw.profit != null ? ", profit " + money(x.nw.profit) + " each" : "") + (x.nw.suggest ? " · suggested price " + money(b.gstRegistered && x.a.p.gst && b.gstMode !== "ex" ? x.nw.suggest * (1 + (Number(b.gstRate) || 10) / 100) : x.nw.suggest) : "") + "</span>").join("") + '</div><button class="btn sm" type="button" data-pwupd="' + esc(c.key) + '">Update my recipe costs</button>' : '<p class="hint">Not in any product recipe yet. Add it to a recipe in Profit &amp; costs to see the effect on your prices.</p>') + "</div>";
  }).join("") + "</div>";
}
function applyPriceChange(key) {
  const c = priceChanges(null, 400).find(x => x.key === key); if (!c) return 0;
  const b = bizById(c.bizId); let n = 0;
  c.affected.forEach(a => { const l = b.products[a.pi].recipe[a.li]; l.price = r2((Number(l.price) || 0) * c.last.unit / c.prev.unit); n++; });
  (D().priceSeen || (D().priceSeen = {}))[key] = c.last.expId; persist(); return n;
}
document.addEventListener("click", e => { const t = e.target.closest("[data-pwupd]"); if (!t) return; const n = applyPriceChange(t.dataset.pwupd); toast(n ? "Updated " + n + " recipe line" + (n === 1 ? "" : "s") + ". Product costs now use the new price." : "Nothing to update"); renderMain(); });

/* ================= roster into calendars (.ics) ================= */
function icsDate(dateStr, hm) { const d = new Date(dateStr + "T" + (hm || "00:00") + ":00"); return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }
function icsEsc(s) { return String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); }
function shiftEvents(w, list, title) {
  const b = bizById(w.bizId), stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""), L = [];
  list.forEach(sh => {
    const endDate = toMin(sh.end) <= toMin(sh.start) ? addDays(sh.date, 1) : sh.date;
    L.push("BEGIN:VEVENT", "UID:shift-" + sh.id + "@shopmate-ai", "DTSTAMP:" + stamp, "DTSTART:" + icsDate(sh.date, sh.start), "DTEND:" + icsDate(endDate, sh.end),
      "SUMMARY:" + icsEsc(title || "Shift at " + (b.name || "work")), "DESCRIPTION:" + icsEsc(w.name + ", " + niceTime(sh.start) + "–" + niceTime(sh.end) + (Number(sh.breakMin) ? ", " + sh.breakMin + " min break" : "") + " (" + shiftHours(sh) + " h)" + (sh.note ? "\n" + sh.note : "")));
    if (b.address) L.push("LOCATION:" + icsEsc(b.address));
    L.push("BEGIN:VALARM", "TRIGGER:-PT1H", "ACTION:DISPLAY", "DESCRIPTION:" + icsEsc((title || "Shift at " + (b.name || "work")) + " in 1 hour"), "END:VALARM", "END:VEVENT");
  });
  return L;
}
function icsWrap(name, events) { return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ShopMate AI//Roster//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:" + icsEsc(name)].concat(events, ["END:VCALENDAR"]).join("\r\n"); }
function shiftsIcs(w, list) { return icsWrap((bizById(w.bizId).name || "Work") + " shifts", shiftEvents(w, list)); }
async function sendCalendar(staffId, mine) {
  const wk = S.week || mondayOf(todayStr()), ws = staffId ? [staffOf(staffId)] : staffInView();
  const files = ws.filter(Boolean).map(w => ({ w, list: weekShifts(wk, w.id) })).filter(x => x.list.length);
  if (!files.length) { toast("No shifts on the roster this week.", true); return; }
  if (mine) {
    const ics = icsWrap("Staff roster", files.flatMap(x => shiftEvents(x.w, x.list, x.w.name.split(" ")[0] + " on shift")));
    const r = await nat("openFile", { filename: "Roster " + wk + ".ics", content: ics, mime: "text/calendar" }); if (!r.ok) toast(r.error || "Couldn't open your calendar", true); return;
  }
  for (const x of files) {
    const r = await nat("shareFile", { filename: x.w.name.split(" ")[0] + " shifts " + wk + ".ics", content: shiftsIcs(x.w, x.list), mime: "text/calendar", subject: "Your shifts for the week of " + niceDate(wk) });
    if (!r.ok) { toast(r.error || "Couldn't share", true); return; }
  }
}
function calendarCard() {
  const wk = S.week || mondayOf(todayStr()), people = staffInView().map(w => ({ w, n: weekShifts(wk, w.id).length })).filter(x => x.n);
  if (!people.length) return "";
  return '<div class="card stack"><h3>Put shifts in calendars</h3><p class="hint">Sends a calendar file: when they open it, the shifts go into their Google or Samsung calendar with a reminder 1 hour before each one.</p>' +
    people.map(x => '<div class="kv"><span><b>' + esc(x.w.name) + '</b> <span class="hint">' + x.n + " shift" + (x.n === 1 ? "" : "s") + '</span></span><button class="btn sm" type="button" data-calsend="' + esc(x.w.id) + '">Send to calendar</button></div>').join("") +
    '<button class="btn" type="button" data-act="calMine">Add everyone\'s shifts to my calendar</button></div>';
}
document.addEventListener("click", e => { const t = e.target.closest("button"); if (!t) return; if (t.dataset.calsend) { sendCalendar(t.dataset.calsend, false); return; } if (t.dataset.act === "calMine") sendCalendar(null, true); });

/* ================= import old invoices (photos / PDFs read by AI) ================= */
const IMP_GAP = 4200; // the free Google AI allows about 15 reads a minute
function openImportOld() {
  const st = aiStatus(), b = activeBiz() || bizList()[0];
  S.imp = S.imp && S.imp.running ? S.imp : { bizId: b.id, paidMode: "read" };
  const ready = st.state === "ready" && st.cloud;
  const body = '<div class="card stack"><p>Pick the invoices you sent before (PDFs or photos, as many as you like). The AI reads each one: the customer and their phone, email and address, the invoice number, date, items, prices, GST and total.</p><p class="hint">Nothing is saved until you check the list and tap Import. New customers are added for you, and existing ones are matched by name, mobile or email.</p></div>' +
    (ready ? "" : '<div class="banner bad"><span>This needs the free Google AI. Connect it first (takes 2 minutes).</span><button class="btn sm" type="button" data-act="openAi">Connect AI</button></div>') +
    '<div class="card stack">' + (multiBiz() ? '<div class="field"><label for="im_biz">These invoices are from</label><select id="im_biz" data-imp="bizId">' + bizList().map(x => '<option value="' + esc(x.id) + '"' + (x.id === S.imp.bizId ? " selected" : "") + ">" + esc(x.name) + "</option>").join("") + "</select></div>" : "") +
    '<div class="field"><label for="im_paid">Were they paid?</label><select id="im_paid" data-imp="paidMode"><option value="read"' + (S.imp.paidMode === "read" ? " selected" : "") + '>Check each invoice (paid unless it shows money owing)</option><option value="paid"' + (S.imp.paidMode === "paid" ? " selected" : "") + '>All of them were paid</option><option value="unpaid"' + (S.imp.paidMode === "unpaid" ? " selected" : "") + ">None were paid yet</option></select></div>" +
    '<p class="hint">You can still change paid / unpaid for each invoice before importing.</p></div>' +
    '<div class="card stack"><p class="hint" style="margin:0">Or drop files into this business\'s <b>To read</b> folder (' + esc(inboxWhere(bizById(S.imp.bizId))) + '). The app reads them when you open the business, then moves them to <b>Read</b>.</p><button class="btn" type="button" data-act="inboxNow"' + (ready ? "" : " disabled") + '>Read the To read folder now</button></div>';
  openSheet("importOld", "Import old invoices", body, '<button class="btn" type="button" data-act="close">Cancel</button><button class="btn pri" type="button" data-act="impPick"' + (ready ? "" : " disabled") + ">Choose invoices</button>");
}
function impSysAny(b) {
  const cats = EXCATS.map(c => c[0]).join("|");
  return "You read one business document for \"" + b.name + "\"" + (b.abn ? " (ABN " + b.abn + ")" : "") + " in Australia. Reply with ONLY one JSON object: " +
    '{"docType":"invoice"|"quote"|"expense"|"other","number":string|null,"date":"YYYY-MM-DD"|null,"due":"YYYY-MM-DD"|null,"title":string|null,"customer":{"name":string|null,"phone":string|null,"email":string|null,"address":string|null},"supplier":string|null,"category":"' + cats + '"|null,"items":[{"name":string,"qty":number,"price":number,"gst":boolean}],"gst":number|null,"total":number|null,"paid":boolean|null,"note":string|null}. ' +
    "docType: invoice = a SALES invoice this business sent to a customer; quote = a quote/estimate this business gave a customer; expense = a receipt or bill this business PAID to a supplier; other = anything else. " +
    "For invoice and quote the customer is who was billed, never \"" + b.name + "\" itself, and price is the unit price as printed. For expense put who was paid in supplier, the amount paid including GST in total, the GST in gst, and pick the closest category; items can be empty. gst is true for items marked as having GST. paid is true if it shows PAID or a receipt, false if money is still owing, null if unsure. Dates are Australian (day/month/year).";
}
function impSys(b) {
  return "You read SALES invoices that the business \"" + b.name + "\"" + (b.abn ? " (ABN " + b.abn + ")" : "") + " sent to its customers in Australia. Reply with ONLY one JSON object: " +
    '{"isInvoice":boolean,"number":string|null,"date":"YYYY-MM-DD"|null,"due":"YYYY-MM-DD"|null,"customer":{"name":string|null,"phone":string|null,"email":string|null,"address":string|null},"items":[{"name":string,"qty":number,"price":number,"gst":boolean}],"gst":number|null,"total":number|null,"paid":boolean|null,"note":string|null}. ' +
    "The customer is who was billed (Bill to / To / Customer / Sold to), never \"" + b.name + "\" itself. price is the unit price as printed on the invoice. gst is true for items marked as having GST. paid is true if it shows PAID, a receipt or payment received, false if it shows an amount still owing or overdue, null if you can't tell. Dates on the page are Australian (day/month/year). " +
    (b.products.length ? "When an item clearly is one of these products, use the exact product name: " + JSON.stringify(b.products.map(p => p.name)) + ". " : "") +
    "If the file is not a sales invoice from this business, set isInvoice to false.";
}
async function impPick() {
  const r = await nat("pickDocs", {}); S.leftAt = 0;
  if (!r.ok) { if (r.error && r.error !== "Cancelled") toast(r.error, true); return; }
  const files = r.files || []; if (!files.length) return;
  Object.assign(S.imp, { files, rows: [], i: 0, running: true, stop: false });
  await impRun(files.map((f, i) => i));
}
const IMP_BUSY = /busy|high demand|overloaded|unavailable|\b50[0234]\b|try again later/i;
async function impReadOne(i, b, sys) {
  let row = { i, file: S.imp.files[i].name, include: true, warn: [] };
  const u = await nat("useImport", { i });
  if (!u.ok) { row.error = u.error || "Couldn't open the file"; row.retry = true; }
  else {
    let a, tries = 0;
    for (;;) {
      a = await aiAskRaw(sys, [], "Read the attached invoice.", null, 0.1, { attachDoc: true, json: true });
      const limit = /limit/i.test(a.error || ""), busy = IMP_BUSY.test(a.error || "");
      if (a.ok || !(limit || busy) || tries++ >= 3 || S.imp.stop) break;
      // Google's free AI: wait for the limit to reset, or for a busy spell to pass, then read the same file again
      const secs = limit ? 30 : 10 * tries; S.imp.waitWhy = limit ? "limit" : "busy";
      for (let s = secs; s > 0 && !S.imp.stop; s--) { S.imp.wait = s; renderImpProgress(); await new Promise(z => setTimeout(z, window.__impTick || 1000)); }
      S.imp.wait = 0; renderImpProgress();
    }
    if (!a.ok) { row.error = IMP_BUSY.test(a.error || "") ? "Google's AI was too busy to read this one. Tap Try again in a minute." : a.error || "The AI couldn't read it"; row.retry = true; }
    else { try { row = impAny(row, JSON.parse((a.text.match(/\{[\s\S]*\}/) || [""])[0]), b); } catch (e) { row.error = "The AI's answer couldn't be used"; row.retry = true; } }
  }
  if (row.error) { row.include = false; row.warn.push(row.error); }
  return row;
}
async function impRun(list) {
  const m = S.imp; Object.assign(m, { list, pos: 0, running: true, stop: false, wait: 0 });
  renderImpProgress();
  const b = bizById(m.bizId), sys = m.inbox ? impSysAny(b) : impSys(b);
  for (let k = 0; k < list.length; k++) {
    if (m.stop) break;
    m.pos = k; renderImpProgress();
    const t0 = Date.now(), i = list[k];
    const row = await impReadOne(i, b, sys);
    const at = m.rows.findIndex(r => r.i === i);
    if (at >= 0) m.rows[at] = row; else m.rows.push(row);
    m.pos = k + 1;
    const wait = (window.__impGap != null ? window.__impGap : IMP_GAP) - (Date.now() - t0); if (k < list.length - 1 && wait > 0 && !m.stop) await new Promise(z => setTimeout(z, wait));
  }
  m.running = false;
  renderImpReview();
}
function impRetry(i) {
  const m = S.imp; if (!m || m.running) return;
  const list = i != null ? [i] : (m.rows || []).filter(r => r.error && r.retry).map(r => r.i);
  if (list.length) impRun(list);
}
function impRow(row, j, b) {
  const num = v => { const n = Number(String(v == null ? "" : v).replace(/[^\d.-]/g, "")); return isFinite(n) ? n : 0; };
  const cust = j.customer || {};
  const lines = (j.items || []).map(it => { const nm = String(it.name || "").trim(); const p = nm ? prodFor(b.id, nm, null) : null; return { name: p ? p.name : nm, pid: p ? p.id : null, qty: num(it.qty) || 1, price: r2(num(it.price)), gst: !!it.gst }; }).filter(l => l.name);
  const gst = j.gst == null ? null : r2(num(j.gst)), total = j.total == null ? null : r2(num(j.total));
  if (gst > 0 && !lines.some(l => l.gst)) lines.forEach(l => l.gst = true);
  Object.assign(row, { isInvoice: j.isInvoice !== false, number: j.number ? String(j.number).trim() : "", date: parseDate(j.date || "") || "", due: parseDate(j.due || "") || "", cust: { name: String(cust.name || "").trim(), phone: String(cust.phone || "").trim(), email: String(cust.email || "").trim(), address: String(cust.address || "").trim() }, lines, gst, total, note: j.note ? String(j.note) : "", aiPaid: j.paid });
  row.paid = S.imp.paidMode === "paid" ? true : S.imp.paidMode === "unpaid" ? false : j.paid !== false;
  // tax: GST on the invoice → registered; were prices before or including GST?
  const sumLines = r2(lines.reduce((n, l) => n + l.qty * l.price, 0)), reg = gst > 0;
  row.tax = { gstRegistered: reg, gstMode: reg && total != null && Math.abs(sumLines - (total - gst)) < Math.abs(sumLines - total) ? "ex" : "inc", gstRate: 10 };
  row.calc = calc(lines, row.tax);
  const m = impMatchCust(row.cust); row.custId = m ? m.id : null;
  if (!row.isInvoice) { row.include = false; row.warn.push("Doesn't look like one of your sales invoices"); }
  if (!lines.length) { row.include = false; row.warn.push("No items found"); }
  if (!row.cust.name) { row.include = false; row.warn.push("No customer name found"); }
  if (!row.date) row.warn.push("No date found: today's date will be used");
  if (total != null && Math.abs(row.calc.total - total) > 0.05) row.warn.push("Items add up to " + money(row.calc.total) + " but the invoice says " + money(total) + ". Check it after importing.");
  if (row.number && D().invoices.some(i => i.bizId === b.id && !i.sample && String(i.number).toLowerCase() === row.number.toLowerCase())) { row.include = false; row.dup = true; row.warn.push("Invoice " + row.number + " is already in the app"); }
  return row;
}
const normName = v => String(v || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
function sameCust(a, b) {
  const dg = v => String(v || "").replace(/\D/g, "").slice(-9), ph = dg(a.phone), em = String(a.email || "").toLowerCase().trim();
  return (normName(a.name) && normName(a.name) === normName(b.name)) || (ph.length >= 8 && dg(b.phone) === ph) || (!!em && String(b.email || "").toLowerCase().trim() === em);
}
function impMatchCust(c) { return c ? bizCusts(S.imp ? S.imp.bizId : null).filter(x => !x.sample).find(x => sameCust(c, x)) || null : null; }
function impBatchTwin(rows, k) { const r = rows[k]; if (r.custId || r.error) return null; for (let j = 0; j < k; j++) { const o = rows[j]; if (!o.error && !o.custId && o.include && sameCust(r.cust, o.cust)) return o; } return null; }
/* ---- each business's "To read" folder (phone folder and/or Drive, wherever invoices are kept) ---- */
function inboxFolder(b) { return String((b && b.name) || "").replace(/[\\/:*?"<>|#%&{}!'@`=+]+/g, "").replace(/\s+/g, " ").trim() || "My business"; }
function inboxWhere(b) {
  const k = keepTargets(), n = inboxFolder(b), w = [];
  if (k.phone) w.push((phoneFolder().name || "ShopMate") + "/" + n + "/To read on this phone");
  if (k.drive) w.push("ShopMate/" + n + "/To read in Google Drive");
  return w.join(" or ") || "choose where files are kept in Settings → Invoice storage";
}
async function inboxRead(b, manual) {
  if (!b || S.inboxBusy || (S.imp && S.imp.running) || !isBoss()) return;
  const st = aiStatus(), k = keepTargets();
  if (!(st.state === "ready" && st.cloud)) { if (manual) toast("Connect the free Google AI first.", true); return; }
  if (!k.drive && !k.phone) { if (manual) toast("Choose where files are kept first: Settings → Invoice storage.", true); return; }
  const p = prefs(), skipAll = p.inboxSkip || (p.inboxSkip = {}), skip = skipAll[b.id] || (skipAll[b.id] = {});
  S.inboxBusy = true; if (manual) toast("Looking in " + inboxFolder(b) + "/To read…");
  let r;
  try { r = await nat("inboxScan", { link: link(), drive: k.drive, phone: k.phone, folder: inboxFolder(b), folderId: driveFolderId(storeCfg().folderUrl), skip: manual ? [] : Object.keys(skip) }); }
  finally { S.inboxBusy = false; }
  if (!r || !r.ok) { if (manual) toast((r && r.error) || "Couldn't read the folder", true); return; }
  if (manual && (r.phoneErr || r.driveErr)) toast(r.phoneErr || r.driveErr, true);
  const files = r.files || [];
  if (!files.length) { if (manual) toast("Nothing new in " + inboxFolder(b) + "/To read"); return; }
  files.forEach(f => { skip[f.src + ":" + f.ref] = 1; }); persist(); // the automatic check offers each file once; "Read now" offers them all again
  if (S.sheet && S.sheet !== "importOld") return;
  openImportOld();
  Object.assign(S.imp, { bizId: b.id, files, rows: [], i: 0, running: true, stop: false, inbox: { folder: inboxFolder(b), files } });
  await impRun(files.map(f => f.i));
}
function inboxAuto() {
  const b = activeBiz(); if (!b || S.sheet || S.view !== "invoices") return;
  const p = prefs(), at = p.inboxAt || (p.inboxAt = {});
  if (Date.now() - (at[b.id] || 0) < 30 * 60e3) return;
  at[b.id] = Date.now(); persist();
  setTimeout(() => inboxRead(b, false), 1500);
}
document.addEventListener("click", e => { if (e.target.closest && e.target.closest('[data-act="inboxNow"]')) { e.stopPropagation(); inboxRead(bizById(S.imp && S.imp.bizId) || activeBiz(), true); } }, true);
{ const _rm = renderMain; renderMain = function () { const r = _rm.apply(this, arguments); try { if (window.GPNative) inboxAuto(); } catch (e) { } return r; }; }
// receipts become expenses and quotes become draft quotes; invoices go the normal way
{ const _inner = impDo; impDo = function () {
  const m = S.imp; if (!m) return;
  const extra = (m.rows || []).filter(r => r.include && !r.error && (r.docType === "expense" || r.docType === "quote"));
  if (!extra.length) return _inner.apply(this, arguments);
  const b = bizById(m.bizId), now = new Date().toISOString(); let ne = 0, nq = 0;
  extra.forEach(r => {
    if (r.docType === "expense") { D().expenses.push(r.exp); ne++; return; }
    let c = r.custId ? D().customers.find(x => x.id === r.custId) : impMatchCust(r.cust);
    if (!c) { c = { id: uid(), name: r.cust.name, phone: r.cust.phone, email: r.cust.email, address: r.cust.address, note: "Added from a quote", createdAt: now, bizId: b.id }; D().customers.unshift(c); }
    const no = Math.max(1, parseInt(b.nextQuote) || 1); b.nextQuote = no + 1;
    const date = r.date || todayStr();
    qSave({ id: "q" + uid(), number: "Q-" + pad(no), bizId: b.id, customerId: c.id, customer: { name: c.name || "", phone: c.phone || "", email: c.email || "", address: c.address || "" }, title: "", address: r.cust.address || "", date, valid: addDays(date, 30), lines: r.lines.map(l => ({ pid: l.pid || undefined, name: l.name, qty: l.qty, price: l.price, gst: !!l.gst })), note: b.quoteNote || "", src: "folder", status: "draft", vars: [], createdAt: now });
    nq++;
  });
  persist();
  extra.forEach(r => { r.done = true; });
  toast("Added " + [ne ? ne + " expense" + (ne === 1 ? "" : "s") : "", nq ? nq + " quote" + (nq === 1 ? "" : "s") : ""].filter(Boolean).join(" and "));
  extra.forEach(r => { r.include = false; });
  if (!(m.rows || []).some(r => r.include && !r.error)) { S.imp = null; closeSheet(); renderMain(); return; }
  return _inner.apply(this, arguments);
}; }
// imported files move to the business's "Read" folder so they aren't read again
{ const _id = impDo; impDo = function () {
  const m = S.imp, inbox = m && m.inbox, rows = (m && m.rows) || [];
  const r = _id.apply(this, arguments);
  if (inbox && !S.imp) {
    const used = new Set(rows.filter(x => (x.include || x.done) && !x.error).map(x => x.i));
    const items = inbox.files.filter(f => used.has(f.i)).map(f => ({ src: f.src, ref: f.ref }));
    if (items.length) nat("inboxDone", { link: link(), folder: inbox.folder, folderId: driveFolderId(storeCfg().folderUrl), items }).then(x => { if (x && x.ok && x.moved) toast(x.moved + " file" + (x.moved === 1 ? "" : "s") + " moved to " + inbox.folder + "/Read"); });
  }
  return r;
}; }
function renderImpProgress() {
  const m = S.imp, n = (m.list || m.files || []).length, i = Math.min((m.pos || 0) + 1, n);
  const body = '<div class="card stack imp-prog"><div class="imp-big">' + (m.wait ? "Waiting " + m.wait + "s" : "Reading " + i + " of " + n) + '</div><div class="meter"><i style="width:' + Math.round((m.pos || 0) / Math.max(1, n) * 100) + '%"></i></div><p class="hint">' + (m.wait ? (m.waitWhy === "busy" ? "Google's AI is busy right now. It tries this file again by itself." : "The free Google AI limit was reached for this minute. It carries on by itself.") : esc((m.files[(m.list || [])[m.pos || 0]] || {}).name || "")) + '</p><p class="hint">About ' + Math.max(1, Math.ceil((n - (m.pos || 0)) * IMP_GAP / 60000)) + " min left. Keep the app open.</p></div>" +
    (m.rows && m.rows.length ? '<div class="card stack">' + m.rows.slice(-4).reverse().map(r => '<div class="kv"><span>' + (r.error ? "⚠️ " + esc(r.file) : "<b>" + esc(r.cust.name || "?") + "</b> · " + esc(r.number || "") + " · " + esc(r.date ? niceDate(r.date) : "")) + '</span><span class="num">' + (r.error ? "" : money(r.calc.total)) + "</span></div>").join("") + "</div>" : "");
  openSheet("importOld", "Importing old invoices", body, '<button class="btn" type="button" data-act="impStop">Stop and review what\'s read</button>');
}
function impNewProducts() {
  const b = bizById(S.imp.bizId), seen = new Set(), out = [];
  (S.imp.rows || []).filter(r => r.include && !r.error).forEach(r => r.lines.forEach(l => { const k = l.name.toLowerCase(); if (!l.pid && !seen.has(k) && !b.products.some(p => p.name.toLowerCase() === k)) { seen.add(k); out.push(l); } }));
  return out;
}
function impAny(row, j, b) {
  const t = S.imp.inbox ? String(j.docType || "invoice").toLowerCase() : "invoice";
  if (t === "other") { row.error = "Not an invoice, quote or receipt, so it stays in To read"; return row; }
  if (t === "expense") {
    const num = v => { const n = Number(String(v == null ? "" : v).replace(/[^\d.-]/g, "")); return isFinite(n) ? n : 0; };
    const amt = r2(num(j.total)), gst = Math.max(0, r2(num(j.gst))), cat = EXCATS.some(c => c[0] === j.category) ? j.category : "other";
    const sup = String(j.supplier || (j.customer && j.customer.name) || "").trim(), date = parseDate(j.date || "") || todayStr();
    const desc = (j.items || []).map(i => String(i.name || "").trim()).filter(Boolean).join(", ") || String(j.note || "").trim();
    Object.assign(row, { docType: "expense", include: true, paid: true, lines: [], cust: { name: sup }, custId: "x", date, calc: { total: amt, gst }, exp: { id: "e" + uid(), bizId: b.id, date, supplier: sup, cat, desc, amount: amt, gst: gst > amt / 10.5 ? 0 : gst, method: "Card", repeat: null, createdAt: new Date().toISOString(), imported: true } });
    if (!(amt > 0)) { row.include = false; row.warn.push("No amount found"); }
    else if (D().expenses.some(e => e.bizId === b.id && Math.abs(Number(e.amount) - amt) < 0.01 && e.date === date && String(e.supplier || "").toLowerCase() === sup.toLowerCase())) { row.include = false; row.warn.push("Already in your expenses"); }
    return row;
  }
  if (t === "quote") { j.isInvoice = true; j.number = null; row = impRow(row, j, b); row.docType = "quote"; row.paid = true; return row; }
  return impRow(row, j, b);
}
function impOtherCard(r, k) {
  const q = r.docType === "quote";
  return '<div class="card imp-row' + (r.include ? "" : " off") + '"><label class="toggle imp-inc"><input type="checkbox" data-impinc="' + k + '"' + (r.include ? " checked" : "") + "><span>" + (q ? "📝 " : "🧾 ") + "<b>" + esc(r.cust.name || (q ? "Quote" : "Receipt")) + '</b> <span class="pill p-sample">' + (q ? "quote" : "expense") + '</span><br><span class="hint">' + esc(niceDate(r.date || todayStr())) + " · " + money(r.calc.total) + "</span></span></label>" +
    (r.warn.length ? '<div class="imp-warn">' + r.warn.map(w => "⚠️ " + esc(w)).join("<br>") + "</div>" : "") + "</div>";
}
function renderImpReview() {
  const m = S.imp, rows = m.rows || [], inc = rows.filter(r => r.include && !r.error);
  const newCust = rows.filter((r, k) => r.include && !r.error && !r.custId && !impBatchTwin(rows, k)).length, np = impNewProducts();
  const tot = r2(inc.reduce((n, r) => n + r.calc.total, 0));
  if (m.addProds == null) m.addProds = true;
  const body = '<div class="card stack"><div class="kpis">' + stat("Read", String(rows.length), rows.filter(r => r.error).length ? rows.filter(r => r.error).length + " couldn't be read" : "all read") + stat("To import", String(inc.length), money(tot)) + stat("New customers", String(newCust), "added for you") + stat("Unpaid", String(inc.filter(r => !r.paid).length), money(inc.filter(r => !r.paid).reduce((n, r) => n + r.calc.total, 0))) + "</div></div>" +
    (rows.filter(r => r.error && r.retry).length > 1 ? '<button class="btn" type="button" data-act="impRetryAll">↻ Try the ' + rows.filter(r => r.error && r.retry).length + ' unread files again</button>' : "") +
    rows.map((r, k) => r.docType === "expense" ? impOtherCard(r, k) : r.error ? '<div class="card imp-row bad"><b>' + esc(r.file) + '</b><div class="hint">⚠️ ' + esc(r.error) + "</div>" + (r.retry ? '<button class="btn sm" type="button" data-act="impRetry" data-i="' + r.i + '" style="margin-top:8px">↻ Try again</button>' : "") + "</div>" :
      '<div class="card imp-row' + (r.include ? "" : " off") + '"><label class="toggle imp-inc"><input type="checkbox" data-impinc="' + k + '"' + (r.include ? " checked" : "") + "><span><b>" + esc(r.cust.name || "No customer") + "</b>" + (r.custId ? "" : impBatchTwin(rows, k) ? ' <span class="hint">same as ' + esc(impBatchTwin(rows, k).cust.name) + "</span>" : ' <span class="pill p-sample">new</span>') + '<br><span class="hint">' + esc([r.number ? "#" + r.number : "", r.date ? niceDate(r.date) : "no date", r.lines.length + " item" + (r.lines.length === 1 ? "" : "s")].filter(Boolean).join(" · ")) + '</span></span><b class="num">' + money(r.calc.total) + "</b></label>" +
      '<div class="imp-det hint">' + esc(r.lines.slice(0, 4).map(l => l.qty + " × " + l.name + " @ " + money(l.price)).join(" · ")) + (r.lines.length > 4 ? " …" : "") + (r.cust.phone || r.cust.email ? "<br>" + esc([r.cust.phone, r.cust.email, r.cust.address].filter(Boolean).join(" · ")) : "") + "</div>" +
      '<label class="toggle"><input type="checkbox" data-imppaid="' + k + '"' + (r.paid ? " checked" : "") + "> Paid</label>" +
      (r.warn.length ? '<div class="imp-warn">' + r.warn.map(w => "⚠️ " + esc(w)).join("<br>") + "</div>" : "") + "</div>").join("") +
    (np.length ? '<div class="card stack"><label class="toggle"><input type="checkbox" data-impprods' + (m.addProds ? " checked" : "") + "> Also add " + np.length + " new product" + (np.length === 1 ? "" : "s") + " to my price list</label><p class=\"hint\">" + esc(np.slice(0, 12).map(l => l.name + " " + money(l.price)).join(" · ")) + (np.length > 12 ? " …" : "") + "</p></div>" : "");
  openSheet("importOld", "Check before importing", body, '<button class="btn" type="button" data-act="impCancel">Cancel</button><button class="btn pri" type="button" data-act="impDo"' + (inc.length ? "" : " disabled") + ">Import " + inc.length + (inc.every(r => !r.docType || r.docType === "invoice") ? " invoice" : " file") + (inc.length === 1 ? "" : "s") + "</button>");
}
function impDo() {
  const m = S.imp, b = bizById(m.bizId), rows = (m.rows || []).filter(r => r.include && !r.error);
  if (!rows.length) return;
  const now = new Date().toISOString(), made = {};
  let nc = 0, ni = 0, np = 0;
  if (m.addProds) impNewProducts().forEach(l => { b.products.push({ id: uid(), name: l.name, price: l.price, gst: !!l.gst, track: false, stock: 0, low: 5, recipe: [], batch: 1, prepN: 0, prepU: "days", shopWeek: 0 }); np++; });
  rows.sort((a, c) => (a.date || "").localeCompare(c.date || "")).forEach(r => {
    let c = r.custId ? D().customers.find(x => x.id === r.custId) : null;
    const key = normName(r.cust.name);
    if (!c) c = Object.values(made).find(x => sameCust(r.cust, x)) || null;
    if (!c) { const m2 = impMatchCust(r.cust); if (m2) c = m2; }
    if (!c) { c = { id: uid(), name: r.cust.name, phone: r.cust.phone, email: r.cust.email, address: r.cust.address, note: "Added from an old invoice", createdAt: now, bizId: b.id }; D().customers.push(c); made[key] = c; nc++; }
    else { ["phone", "email", "address"].forEach(k => { if (!c[k] && r.cust[k]) c[k] = r.cust[k]; }); }
    const lines = r.lines.map(l => { const p = l.pid ? b.products.find(x => x.id === l.pid) : b.products.find(x => x.name.toLowerCase() === l.name.toLowerCase()); return { pid: p ? p.id : undefined, name: l.name, qty: l.qty, price: l.price, gst: l.gst }; });
    const t = calc(lines, r.tax), date = r.date || todayStr();
    let number = r.number;
    const mm = number && b.prefix && number.toUpperCase().startsWith(b.prefix.toUpperCase()) ? number.slice(b.prefix.length).match(/^0*(\d+)$/) : null;
    if (mm) b.nextNo = Math.max(parseInt(b.nextNo) || 1, Number(mm[1]) + 1);
    if (!number) { const no = Math.max(1, parseInt(b.nextNo) || 1); number = (b.prefix || "") + pad(no); b.nextNo = no + 1; }
    D().invoices.push({ id: uid(), bizId: b.id, number, customerId: c.id, customer: { name: c.name, phone: c.phone || "", email: c.email || "", address: c.address || "" }, date, due: r.due || addDays(date, b.terms || 7), lines, note: r.note || "", specials: [],
      total: t.total, gst: t.gst, subtotal: t.subtotal, gstFree: t.gstFree, taxReg: t.reg, gstMode: t.mode, gstRate: t.rate,
      status: r.paid ? "paid" : "sent", paidAt: r.paid ? (r.due && r.due < todayStr() ? r.due : date) + "T12:00:00.000Z" : undefined, imported: true,
      createdAt: date + "T09:00:00.000Z", history: [{ at: now, what: "Imported from an old invoice (" + r.file + ")" }] });
    ni++;
  });
  sortAll(); persist(); S.imp = null; closeSheet(); goTab("invoices");
  toast("Imported " + ni + " invoice" + (ni === 1 ? "" : "s") + (nc ? ", " + nc + " new customer" + (nc === 1 ? "" : "s") : "") + (np ? ", " + np + " product" + (np === 1 ? "" : "s") : ""));
}
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  const a = t.dataset.act;
  if (a === "importOld") { closeSheet(); openImportOld(); return; }
  if (!S.imp) return;
  if (a === "impPick") { impPick(); return; }
  if (a === "impRetry") { impRetry(Number(t.dataset.i)); return; }
  if (a === "impRetryAll") { impRetry(null); return; }
  if (a === "impStop") { S.imp.stop = true; toast("Stopping after this one…"); return; }
  if (a === "impDo") { impDo(); return; }
  if (a === "impCancel") { if (!armed(t, "Tap again: nothing will be imported")) return; S.imp = null; closeSheet(); return; }
});
document.addEventListener("input", e => {
  const el = e.target; if (!S.imp) return;
  if (el.dataset.imp) { S.imp[el.dataset.imp] = el.value; return; }
  if (el.dataset.impinc != null) { S.imp.rows[+el.dataset.impinc].include = el.checked; renderImpReview(); return; }
  if (el.dataset.imppaid != null) { S.imp.rows[+el.dataset.imppaid].paid = el.checked; renderImpReview(); return; }
  if (el.dataset.impprods != null) { S.imp.addProds = el.checked; return; }
});

/* ================= sync between phone and computer (through the owner's Google Drive) ================= */
// Each device keeps a fingerprint of every record as it was at the last sync ("base"). When syncing, a record changed only
// on one side wins; changed on both sides, the newer one wins; deleted on one side and untouched on the other is deleted.
const SYNC_COLLS = ["customers", "invoices", "reminders", "broadcasts", "stockLog", "staff", "shifts", "wagePaid", "expenses", "maint", "foodLog", "suppliers", "orders", "ads", "waGroups", "takings"];
const SYNC_MAPS = ["usual", "repeatSkip", "priceSeen"];
const DEVICE_ONLY = ["prefs", "lock", "prep", "lastBackup", "lastFileBackup", "foodRemIds", "lastSync", "syncOn", "activeBiz", "setupNeeded", "member", "memberLink"];
const SYNC_BASE_KEY = "gp-sync-base";
function h32(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + s.length.toString(36); }
const recHash = x => h32(JSON.stringify(x));
function syncSettings(d) { const s = clone(d.settings || {}); (s.businesses || []).forEach(b => { delete b.nextNo; }); return s; }
function snapHashes(d) {
  const o = { c: {}, m: {}, s: recHash(syncSettings(d)) };
  SYNC_COLLS.forEach(k => { const m = {}; (d[k] || []).forEach(x => { if (x && x.id) m[x.id] = recHash(x); }); o.c[k] = m; });
  SYNC_MAPS.forEach(k => { const m = {}; Object.entries(d[k] || {}).forEach(([id, v]) => m[id] = recHash(v)); o.m[k] = m; });
  return o;
}
function syncBase() { try { return JSON.parse(localStorage.getItem(SYNC_BASE_KEY) || "null"); } catch (e) { return null; } }
function setSyncBase(d) { try { localStorage.setItem(SYNC_BASE_KEY, JSON.stringify(snapHashes(d))); } catch (e) { } }
function recTime(x) { const h = (x.history || []).map(y => y.at || "").sort().pop() || ""; return [x.updatedAt || "", x.paidAt || "", h, x.createdAt || ""].sort().pop(); }
const invTime = x => (x.history || []).map(y => y.at || "").sort().pop() || recTime(x);
function mergeById(L, R, B, tf) {
  tf = tf || recTime;
  const lm = new Map((L || []).filter(x => x && x.id).map(x => [x.id, x])), rm = new Map((R || []).filter(x => x && x.id).map(x => [x.id, x]));
  const out = [], stats = { fromRemote: 0, removed: 0, conflicts: 0 };
  new Set([...lm.keys(), ...rm.keys()]).forEach(id => {
    const l = lm.get(id), r = rm.get(id), b = B ? B[id] : undefined;
    if (l && r) {
      const lh = recHash(l), rh = recHash(r);
      if (lh === rh || rh === b) out.push(l);
      else if (lh === b) { out.push(r); stats.fromRemote++; }
      else { stats.conflicts++; const pick = tf(r) > tf(l) ? r : tf(r) < tf(l) ? l : (recTime(r) > recTime(l) ? r : l); out.push(pick); if (pick === r) stats.fromRemote++; }
    } else if (l) {
      if (b === undefined || recHash(l) !== b) out.push(l); else stats.removed++; // gone on the other device and untouched here → delete
    } else if (r) {
      if (b === undefined || recHash(r) !== b) { out.push(r); stats.fromRemote++; } else stats.removed++; // deleted here, untouched there → stay deleted
    }
  });
  return { out, stats };
}
function mergeMap(L, R, B) {
  const out = {}, keys = new Set([...Object.keys(L || {}), ...Object.keys(R || {})]);
  keys.forEach(k => { const l = (L || {})[k], r = (R || {})[k], b = B ? B[k] : undefined;
    if (l !== undefined && r !== undefined) out[k] = recHash(r) !== b && recHash(l) === b ? r : l;
    else if (l !== undefined) { if (b === undefined || recHash(l) !== b) out[k] = l; }
    else if (r !== undefined) { if (b === undefined || recHash(r) !== b) out[k] = r; } });
  return out;
}
function mergeAll(local, remote, base) {
  const m = clone(remote), total = { fromRemote: 0, removed: 0, conflicts: 0 };
  SYNC_COLLS.forEach(k => { const r = mergeById(local[k], remote[k], base && base.c[k], k === "invoices" ? invTime : undefined); m[k] = r.out; Object.keys(total).forEach(x => total[x] += r.stats[x]); });
  SYNC_MAPS.forEach(k => { m[k] = mergeMap(local[k], remote[k], base && base.m[k]); });
  // deletions are remembered, so an invoice or customer you deleted can't come back from the other device
  m.tomb = { ...(remote.tomb || {}) }; Object.entries(local.tomb || {}).forEach(([id, v]) => { if (!m.tomb[id] || (v.at || "") > (m.tomb[id].at || "")) m.tomb[id] = v; });
  ["invoices", "customers"].forEach(k => { m[k] = (m[k] || []).filter(x => !(m.tomb[x.id] && m.tomb[x.id].gone)); });
  { const live = new Set([...(m.invoices || []), ...(m.customers || [])].map(x => x.id)), bin = {};
    [...(remote.bin || []), ...(local.bin || [])].forEach(x => { if (x && x.id && !live.has(x.id) && !(m.tomb[x.id] && (m.tomb[x.id].purged || (m.tomb[x.id].gone === false && m.tomb[x.id].at > x.at))) && (!bin[x.id] || (x.at || "") > (bin[x.id].at || ""))) bin[x.id] = x; });
    m.bin = Object.values(bin).sort((a, b) => (a.at || "").localeCompare(b.at || "")); }
  // settings and businesses: whichever side changed since the last sync; if both, this device's version
  const ls = recHash(syncSettings(local)), rs = recHash(syncSettings(remote));
  const weight = d => (d.invoices || []).filter(i => !i.sample).length * 3 + (d.customers || []).filter(c => !c.sample).length + ((d.settings || {}).businesses || []).reduce((n, b) => n + (b.products || []).length + (b.logo ? 2 : 0) + (b.abn ? 1 : 0), 0);
  const useRemote = base ? (ls === base.s && rs !== base.s) : weight(remote) > weight(local); // first sync: the device with the fuller setup wins
  m.settings = clone(useRemote ? remote.settings : local.settings);
  // business type & features: the most recently changed copy wins, and a set type is never wiped by an empty one
  (m.settings.businesses || []).forEach(b => { const o = [...(local.settings.businesses || []), ...(remote.settings.businesses || [])].filter(x => x.id === b.id);
    const best = o.filter(x => x.kind).sort((x, y) => (y.updatedAt || "").localeCompare(x.updatedAt || ""))[0];
    if (best && (!b.kind || (best.updatedAt || "") > (b.updatedAt || ""))) { b.kind = best.kind; if (best.features) b.features = clone(best.features); b.updatedAt = best.updatedAt; } });
  // invoice numbers never go backwards on either device
  (m.settings.businesses || []).forEach(b => { const o = [...(local.settings.businesses || []), ...(remote.settings.businesses || [])].filter(x => x.id === b.id); b.nextNo = Math.max(1, ...o.map(x => parseInt(x.nextNo) || 1)); });
  DEVICE_ONLY.forEach(k => { if (local[k] !== undefined) m[k] = clone(local[k]); else delete m[k]; });
  if (!(m.settings.businesses || []).some(b => b.id === m.activeBiz) && m.activeBiz !== "all") m.activeBiz = (m.settings.businesses[0] || {}).id;
  return { data: m, stats: total };
}
function deviceName() { return DESKTOP ? "Windows computer" : IOS ? "iPhone" : WEB ? "device" : "phone"; }
async function syncNow(quiet) {
  if (!hasLink()) { if (!quiet) toast("Set up the Google link first (Settings → Google link).", true); return { ok: false }; }
  if (S.syncing) return { ok: false };
  S.syncing = true; S.inSync = true; updateSyncLine("Syncing…");
  try {
    const mc = D().memberLink ? memberChanges() : null;
    const r = await nat("restore", { link: link() });
    let remote = null;
    if (r.ok) { try { const j = JSON.parse(r.data); if (j && j.member && D().memberLink) D().member = j.member; if (j && j.app === "gp-invoices" && j.data) remote = normalise(j.data); } catch (e) { } }
    else if (r.removed) { S.syncing = false; S.inSync = false; if (typeof memberRemoved === "function") memberRemoved(); return { ok: false, removed: true }; }
    else if (r.relink) { S.syncing = false; S.inSync = false; updateSyncLine("This device needs linking again"); if (!quiet) toast(r.error, true); D().syncOn = false; persist(); return { ok: false, relink: true }; }
    else if (!/no backup|no records shared/i.test(r.error || "")) throw new Error(r.error || "Couldn't reach Google Drive");
    let merged = S.data, stats = { fromRemote: 0, removed: 0, conflicts: 0 };
    if (remote) { const mm = mergeAll(S.data, remote, syncBase()); merged = mm.data; stats = mm.stats; }
    const changedHere = recHash(merged) !== recHash(S.data);
    if (changedHere) {
      S.data = normalise(merged); sortAll(); persist();
      if (!S.sheet && !(S.view === "shop" && S.sdDirty)) renderMain(); else S.syncRender = true;
    }
    const up = await nat("backup", { link: link(), data: JSON.stringify(Object.assign({ app: "gp-invoices", version: 2, savedAt: new Date().toISOString(), device: deviceName(), data: S.data }, mc || {})) });
    if (!up.ok) throw new Error(up.error || "Couldn't save to Google Drive");
    setSyncBase(S.data);
    D().lastSync = D().lastBackup = new Date().toISOString(); persist();
    updateSyncLine();
    if (quiet && stats.fromRemote) toast(stats.fromRemote + " update" + (stats.fromRemote === 1 ? "" : "s") + " from your other device");
    if (!quiet) toast(stats.fromRemote || stats.removed ? "Synced: " + (stats.fromRemote ? stats.fromRemote + " change" + (stats.fromRemote === 1 ? "" : "s") + " from your other device" : "") + (stats.removed ? (stats.fromRemote ? ", " : "") + stats.removed + " removed" : "") : "Synced. Everything is up to date.");
    return { ok: true, stats };
  } catch (e) {
    updateSyncLine("Not synced: " + e.message);
    if (!quiet) toast("Sync failed: " + e.message, true);
    return { ok: false, error: e.message };
  } finally { S.syncing = false; S.inSync = false; }
}
function syncOn() { return !!(D().syncOn && hasLink()); }
function syncWhen() { const t = D().lastSync; if (!t) return "never"; const m = Math.round((Date.now() - new Date(t).getTime()) / 60000); return m < 1 ? "just now" : m < 60 ? m + " min ago" : niceDT(t); }
function updateSyncLine(msg) { const el = document.getElementById("syncLine"); if (el) el.textContent = msg || "Last synced: " + syncWhen(); }
function scheduleSync(ms) { if (!syncOn() || S.inSync) return; clearTimeout(S.syncT); S.syncT = setTimeout(() => syncNow(true), ms == null ? 5000 : ms); }
function syncCard() {
  const on = !!D().syncOn;
  return '<div class="card stack" id="syncCard"><h3>Sync phone and computer</h3><p class="hint">Keeps the phone app and the Windows app showing the same customers, invoices, takings, expenses, staff and logbook. It goes through <b>your own Google Drive</b> (the Google link), every few minutes and whenever you save something. Each device keeps its own look, PIN and reminders.</p>' +
    (hasLink() ? '<label class="toggle"><input type="checkbox" data-syncon' + (on ? " checked" : "") + "> Keep this device in sync</label>" + (on ? '<p class="hint" id="syncLine">Last synced: ' + esc(syncWhen()) + '</p><button class="btn" type="button" data-act="syncNow">Sync now</button>' : "") +
      '<p class="hint">Turn it on here <b>and</b> on your other device (same Google link). The first sync joins both devices\' records together.</p>'
      : '<div class="banner"><span>Set up the Google link first, then turn sync on.</span><button class="btn sm" type="button" data-setsec="google">Google link</button></div>') + "</div>";
}
{ const _persist = persist; persist = function () { const r = _persist.apply(this, arguments); scheduleSync(); return r; }; }
{ const _ab = autoBackup; autoBackup = function () { if (syncOn()) return syncNow(true); return _ab(); }; }
{ const _db = driveBackup; driveBackup = function (quiet) { if (syncOn()) return syncNow(quiet); return _db(quiet); }; }
setInterval(() => { if (syncOn() && document.visibilityState !== "hidden" && !S.syncing) syncNow(true); }, 60 * 1000);
setTimeout(() => { if (syncOn()) syncNow(true); }, 2500);
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.act === "syncNow") { syncNow(false); return; }
  if (t.dataset.act === "close" && S.syncRender) { S.syncRender = false; setTimeout(renderMain, 50); }
});
document.addEventListener("input", e => {
  const el = e.target; if (el.dataset.syncon == null) return;
  D().syncOn = el.checked; persist();
  rerenderCard("syncCard", syncCard());
  if (el.checked) syncNow(false);
});

/* ================= start ================= */
S.data = load(); sortAll(); runRepeats(); persist();
applyTheme();
{ const g = document.querySelector(".gearbtn"); if (g) g.innerHTML = icon("gear"); }
renderMain();
/* coming back from an estimator page reloads this page: stay unlocked unless the phone was away longer than the lock setting */
{ let ok = false; try { const t = Number(sessionStorage.getItem("smOk") || 0), aw = Number(sessionStorage.getItem("smAway") || 0); ok = t > 0 && aw < (Number(lockSet().after) || 0) * 60e3 + 1; sessionStorage.removeItem("smAway"); } catch (e) { }
  if (lockSet().on && lockSet().pin && !ok) showLock(); }
window.addEventListener("pagehide", () => { try { if (!S.locked) sessionStorage.setItem("smOk", String(Date.now())); else sessionStorage.removeItem("smOk"); } catch (e) { } });
setTimeout(() => handleShared(), 700);
window.onAppResume = () => { const L = lockSet(), away = S.pausedAt ? Date.now() - S.pausedAt : 0, left = S.leftAt && Date.now() - S.leftAt < 10 * 60e3; S.leftAt = 0; if (L.on && L.pin && !S.locked && S.pausedAt && !left && away >= (Number(L.after) || 0) * 60e3) showLock(); S.pausedAt = 0; applyTheme(); syncStatuses(); if (runRepeats()) renderMain(); autoBackup(); };
setTimeout(() => { schedulePaydays(false).then(() => scheduleFoodReminders(false)).then(() => schedulePrep()); }, 2500);
syncStatuses();
setTimeout(autoBackup, 4000);
/* ================= assistant: knows the app, links to its screens, shows formatted answers ================= */
// Each shortcut: [id, button label, what the AI is told it does, how to open it, words in a question that mean it's wanted]
const AI_ACTIONS = [
  ["importOld", "📥 Import old invoices", "More → Import old invoices: pick PDFs or photos of past invoices (many at once); the AI reads each one and adds the customers (name, phone, email, address, ABN), the invoices with their original numbers and paid/unpaid status, and any new products. You check the list before anything is saved.",
    () => { openImportOld(); return "sheet"; }, /\b(old|past|previous|earlier|existing|paper)\b.{0,25}\binvoices?\b|\bimport|\binvoices?\b.{0,40}\b(add|create|make|enter|get)\b.{0,15}\bcustomers?|\bcustomers?\b.{0,25}\bfrom\b.{0,25}\binvoices?|\bread\b.{0,25}\binvoices?|data entry/i],
  ["orderMsg", "💬 Order from a message", "More → Order from a message: paste (or share from WhatsApp / Messages / a photo) a customer's order and the app turns it into an invoice, matching the customer and products.",
    () => { openOrderFromMessage("", ""); return "sheet"; }, /whats\s?app|\btext(ed)?\b.{0,20}\border|\bsms\b|\bmessages?\b.{0,25}\border|\border\b.{0,25}\bmessages?/i],
  ["newCustomer", "👤 Add a customer", "Customers tab → New customer: add one customer by hand.",
    () => { openCustomer(null); return "sheet"; }, /\b(add|new|create)\b.{0,12}\bcustomers?\b/i],
  ["newInvoice", "🧾 New invoice", "Home → New invoice: write an invoice and send it by text, email or WhatsApp, or print it.",
    () => { openInvoiceEditor(newInvoiceDraft()); return "sheet"; }, /\b(new|make|create|write|send)\b.{0,10}\b(an? )?invoice\b/i],
  ["repeat", "🔁 Repeat orders due", "Repeat orders: the app learns each customer's usual order and when it's due; Home (Today card) and More → Tasks → Prep show orders due, and you can make the invoice in one tap, changing amounts if they want more or less.",
    () => { S.remTab = "prep"; S.prepWhich = "this"; return "view:reminders"; }, /\b(repeat|usual|regular|standing)\b.{0,10}\borders?/i],
  ["prep", "🧑‍🍳 Prep plan", "More → Tasks → Prep: what to make this week and next week, from customers' buying patterns and each product's time to make, with 'start making' reminders.",
    () => { S.remTab = "prep"; S.prepWhich = "next"; return "view:reminders"; }, /\bprep\b|\b(make|making|ready|produce|bake)\b.{0,20}\b(next|this) week|\bwhat\b.{0,15}\b(make|bake|prepare)\b/i],
  ["takings", "💵 Daily takings", "Reports → Daily takings: enter or scan the end-of-day till / EFTPOS totals (cash, card, GST).",
    () => { S.rep.tab = "takings"; S.rep.period = "thisMonth"; return "view:reports"; }, /\btakings?\b|\btill\b|cash.?up|\bz.?report|\beftpos\b/i],
  ["scanBill", "📷 Scan a supplier bill", "Reports → Expenses → Scan a supplier invoice: photo or PDF of a bill; the app fills in the expense, GST and items, and watches supplier prices.",
    () => { S.rep.tab = "expenses"; S.rep.period = "thisMonth"; return "view:reports"; }, /\bsupplier\b.{0,15}\b(invoice|bill|receipt)s?|\bscan\b.{0,15}\b(bill|receipt)|\bexpenses?\b|\bprice (rise|increase|change|went up)/i],
  ["money", "📊 Reports & export", "Money tab: sales & GST, profit & costs, expenses, stock, bank match. Every report has an Export button (PDF or spreadsheet CSV).",
    () => { S.rep.tab = "sales"; return "view:reports"; }, /\bexport|\bcsv\b|\bspreadsheet|\breports?\b|\bbas\b|\bgst\b.{0,15}\b(report|total)/i],
  ["stock", "📦 Stock", "Reports → Stock: stock counts and low-stock; More → Supplier orders to order from suppliers.",
    () => { S.rep.tab = "stock"; return "view:reports"; }, /\bstock\b|\binventory\b/i],
  ["labels", "🏷️ Label maker", "More → Label maker: design and print product labels (Doogh and Ice Cream designs) on A4 label sheets or as PNG/PDF; ✨ AI fill writes the ingredients in the right order, allergens, storage line, estimated nutrition panel, best-before date and batch code from the product's recipe.",
    () => { location.href = "labels.html"; return "done"; }, /\blabels?\b|\ballergen|\bnutrition|\bbest.?before|\buse.?by|\bbarcode/i],
  ["roster", "🗓️ Staff & roster", "More → Staff & roster: workers, shifts, wages, payslips, and sending the roster to staff calendars.",
    () => { S.staffTab = "roster"; return "view:staff"; }, /\broster|\bshifts?\b|\bwages?\b|\bpayslips?|\bstaff\b.{0,15}\b(hours|pay)/i],
  ["food", "🌡️ Food safety", "More → Tasks → Food safety: fridge/freezer temperature checks and the food safety logbook (exportable). It can also keep an auto-filled copy of the paper logbook (usual temperatures and daily cleaning, signed Auto-filled) for owners who keep the signed paper book at the shop.",
    () => { S.remTab = "food"; return "view:reminders"; }, /\bfood safety|\btemperature|\bfridges?\b|\bfreezers?\b|\blog ?book/i],
  ["marketing", "📣 Marketing", "More → Marketing: make ads, post to Facebook/Instagram, and group texts to customers.",
    () => "view:marketing", /\bfacebook|\binstagram|\bads?\b|\bmarketing|\bpromot|\bgroup text/i],
  ["sync", "🔄 Sync phone & computer", "Settings → Backup, restore & sync: keep the phone and the Windows app in sync through your own Google Drive; Drive backup and backup files. Link another phone shows a QR code so a partner or staff phone can join the same business (they scan it or paste the invite), and Join a shared business is for the other phone.",
    () => { openSettings("backup"); return "done"; }, /\bsync|\bcomputer\b|\bpc\b|\blaptop|\bwindows\b|\bback ?up|\brestore/i],
  ["lock", "🔒 PIN & fingerprint", "Settings → PIN & fingerprint: app lock with PIN or fingerprint, and staff mode (staff only see food safety and tasks).",
    () => { openSettings("lock"); return "done"; }, /\bpin\b|\bfingerprint|\block\b|\bstaff mode|\bpassword/i],
  ["look", "🎨 Theme & colour", "Settings → Look: light/dark theme and app colour.",
    () => { openSettings("look"); return "done"; }, /\btheme|\bdark mode|\bcolou?rs?\b/i],
  ["biz", "🏪 Business & products", "Settings → Businesses & products: name, logo, ABN, bank details, GST, products and prices, recipes (ingredient costs) and time to make each product.",
    () => { openSettings("biz"); return "done"; }, /\blogo\b|\babn\b|\bbank details|\bproducts?\b.{0,15}\b(add|price|edit)|\brecipe/i],
  ["share", "📲 Share the app", "Settings → Share this app: send one download link that works on Android, iPhone and Windows (shows a QR code too), or send the Android app file by Quick Share, Bluetooth, WhatsApp or Drive.",
    () => { openSettings("share"); return "done"; }, /\bshare\b.{0,15}\bapp|\binstall\b.{0,20}\b(staff|phone|friend)/i],
  ["aiKey", "✨ AI settings", "Settings → AI assistant: the free Google AI key or the offline phone AI.",
    () => { openSettings("ai"); return "done"; }, /\bapi key|\bgemini|\bai key/i]
];
const AI_ACT = Object.fromEntries(AI_ACTIONS.map(a => [a[0], a]));
function appGuide() {
  return "WHAT THIS APP CAN DO (use these when the owner asks how to do something; never tell them to do it by hand if the app has a feature for it):\n" +
    AI_ACTIONS.map(a => "- [" + a[0] + "] " + (aiCloud() ? a[2] : a[2].split(":")[0])).join("\n") +
    "\nOther: Customers tab (customer details, their usual order and buying pattern); Home (invoices, unpaid, Today card with orders due and price changes); More → Tasks → Reminders and Maintenance; Settings (gear at the top) → Printing & export, Google link, Sending & messages, Payment reminders, Prep plan reminders." +
    (DESKTOP ? "\nThis is the Windows computer version of the app." : IOS ? "\nThis is the iPhone version of the app (added to the Home Screen from Safari). Texts open in Messages to send; group texts and the offline AI are Android only." : "") +
    "\n\nLINKS: when an answer points to one of the features above, add a line [[open:ID]] with its ID (for example [[open:importOld]]). The app turns it into a button that opens that screen. Use at most 3. " +
    "In this chat you can't see files or photos and you can't change the app's data yourself: for anything like reading invoices, adding records or making invoices, explain the feature in one or two sentences and link it. Don't describe tapping through menus step by step when you've linked the screen.";
}
function aiActionsFor(question, answer) {
  const ids = [];
  const add = id => { if (AI_ACT[id] && !ids.includes(id) && ids.length < 3) ids.push(id); };
  String(answer || "").replace(/\[\[open:([a-zA-Z]+)\]\]/g, (m, id) => add(id));
  AI_ACTIONS.forEach(a => { if (a[4].test(question || "")) add(a[0]); });
  // a feature named in the answer by its screen name
  AI_ACTIONS.forEach(a => { const name = a[2].split(":")[0].split("→").pop().trim(); if (name.length > 6 && String(answer || "").toLowerCase().includes(name.toLowerCase())) add(a[0]); });
  return ids;
}
// Gemini answers in markdown: show bold, headings and lists properly instead of ** and #.
function aiMarkdown(text) {
  const inline = s => esc(s).replace(/\*\*([^*]+?)\*\*/g, "<b>$1</b>").replace(/__([^_]+?)__/g, "<b>$1</b>").replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,!?:;]|$)/g, "$1<i>$2</i>").replace(/`([^`]+)`/g, "<b>$1</b>");
  const lines = String(text || "").replace(/\[\[open:[a-zA-Z]+\]\]/g, "").replace(/\r/g, "").split("\n");
  let h = "", list = null;
  const close = () => { if (list) { h += "</" + list + ">"; list = null; } };
  // "**Title**: words" → the title in bold on its own line, the words underneath
  const item = s => { const t = s.match(/^\s*\*\*([^*]+?)\*\*\s*[:\-–—]?\s*(.*)$/); return t && t[2] ? '<li class="aiitem"><b class="ait">' + inline(t[1].replace(/:$/, "")) + '</b><span class="aid">' + inline(t[2]) + "</span></li>" : "<li>" + inline(s) + "</li>"; };
  lines.forEach(raw => {
    const l = raw.replace(/\s+$/, "");
    let m;
    if ((m = l.match(/^\s*[-*•]\s+(.*)$/))) { if (list !== "ul") { close(); h += '<ul class="aimd">'; list = "ul"; } h += item(m[1]); return; }
    if ((m = l.match(/^\s*(\d+)[.)]\s+(.*)$/))) { if (list !== "ol") { close(); h += '<ol class="aimd">'; list = "ol"; } h += item(m[2]); return; }
    close();
    if (!l.trim()) { h += '<div class="aigap"></div>'; return; }
    if ((m = l.match(/^\s*#{1,6}\s+(.*)$/))) { h += '<p class="aih">' + inline(m[1].replace(/\*\*/g, "")) + "</p>"; return; }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) return;
    if ((m = l.match(/^\s*\*\*([^*]+?)\*\*\s*[:\-–—]\s*(.+)$/))) { h += '<p class="aiblk"><b class="ait">' + inline(m[1]) + '</b><span class="aid">' + inline(m[2]) + "</span></p>"; return; }
    h += "<p>" + inline(l) + "</p>";
  });
  close();
  return h.replace(/^(<div class="aigap"><\/div>)+|(<div class="aigap"><\/div>)+$/g, "");
}
function aiMsgHtml(m, i) {
  if (m.role === "user") return '<div class="card" style="background:var(--gold-soft);margin-left:40px"><div style="white-space:pre-wrap;font-size:14.5px">' + esc(m.text) + "</div></div>";
  const q = (S.ai.msgs[i - 1] || {}).text || "";
  const acts = !S.ai.busy || i < S.ai.msgs.length - 1 ? aiActionsFor(q, m.text) : [];
  return '<div class="card aians" style="margin-right:20px"><div class="aitxt">' + (m.text ? aiMarkdown(m.text) : "…") + "</div>" +
    (acts.length ? '<div class="aiacts">' + acts.map(id => '<button class="btn sm" type="button" data-aigo="' + id + '">' + esc(AI_ACT[id][1]) + "</button>").join("") + "</div>" : "") +
    (m.err ? '<p class="hint" style="color:var(--bad)">' + esc(m.err) + "</p>" : "") + "</div>";
}
function aiGo(id) {
  const a = AI_ACT[id]; if (!a) return;
  closeSheet();
  S.aiBack = null;
  const before = S.nav.length;
  navPush();
  const base = S.nav.length;
  S.navSkip = true;
  const r = a[3]() || "";
  if (r === "sheet") { S.navSkip = false; S.sheetFromAi = S.sheet && S.sheet.kind; S.nav.length = before; return; }
  if (r.startsWith("view:")) goTab(r.slice(5), r.slice(5) !== "reports"); else S.navSkip = false;
  S.aiBack = { base, top: S.nav.length };
}
document.addEventListener("click", e => {
  const t = e.target.closest("[data-aigo]"); if (!t) return;
  e.preventDefault(); aiGo(t.dataset.aigo);
});
{
  const _back = window.onBack;
  window.onBack = () => {
    if (document.querySelector(".pk-back") || S.locked) return _back();
    if (S.sheet && S.sheetFromAi && S.sheet.kind === S.sheetFromAi) { S.sheetFromAi = null; closeSheet(); openAssistant(); return true; }
    if (S.sheet) { S.sheetFromAi = null; return _back(); }
    const ab = S.aiBack;
    if (ab && S.nav.length < ab.top) S.aiBack = null;
    else if (ab && S.nav.length === ab.top && S.nav[ab.base - 1]) { const st = S.nav[ab.base - 1]; S.nav.length = ab.base - 1; S.aiBack = null; navRestore(st); openAssistant(); return true; }
    return _back();
  };
}
/* ================= food safety: auto-filled copy of the paper logbook ================= */
// For owners who keep the signed paper logbook at the shop and want a matching copy in the app. Entries are filled in with each
// fridge's usual temperature at the start/end-of-day times, signed "Auto-filled" and marked auto, so they're never mistaken for a real check.
const AUTO_SIGN = "Auto-filled";
const USUAL_DEFAULT = { cold: "3", frozen: "-18", hot: "65", dry: "" };
const usualTemp = u => (u.usual !== undefined && u.usual !== "" ? String(u.usual) : USUAL_DEFAULT[u.cat] || "");
function autoFillFood(noRender) {
  const fs = foodSet(); if (!fs.autoFill || S.staffMode) return 0;
  const now = new Date(), t = todayStr(), from = [fs.autoFrom || t, addDays(t, -31)].sort().pop();
  const days = Array.isArray(fs.autoDays) ? fs.autoDays : [0, 1, 2, 3, 4, 5, 6];
  const biz = curBiz().id, add = [];
  const skip = new Set(fs.autoSkip || []);
  for (let d = from; d <= t; d = addDays(d, 1)) {
    fillRules(d, now, add);
    if (!days.includes(new Date(d + "T12:00:00").getDay())) continue;
    [["start", fs.t1 || "07:30"], ["end", fs.t2 || "17:00"]].forEach(([sess, time]) => {
      if (new Date(d + "T" + time + ":00") > now) return;
      const has = D().foodLog.some(e => (e.type === "temp" || e.type === "cleanSched") && e.v.date === d && e.v.sess === sess);
      if (has || [...skip].some(x => x.startsWith("fa-" + d + "-" + sess + "-"))) return;
      fs.units.forEach((u, i) => {
        const temp = usualTemp(u); if (temp === "") return;
        add.push({ id: "fa-" + d + "-" + sess + "-" + i, type: "temp", bizId: biz, auto: true, v: { date: d, time, sess, item: u.name, cat: u.cat, temp, action: "OK", sign: AUTO_SIGN }, at: now.toISOString() });
      });
      if (fs.autoClean !== false) { const jobs = lastJobs(sess); if (jobs.length) add.push({ id: "fa-" + d + "-" + sess + "-c", type: "cleanSched", bizId: biz, auto: true, v: { date: d, time, sess, jobs, sign: AUTO_SIGN }, at: now.toISOString() }); }
    });
  }
  if (!add.length) return 0;
  D().foodLog.push(...add); persist();
  if (!noRender && S.view === "reminders" && S.remTab === "food" && !S.sheet) renderMain();
  return add.length;
}
function autoFoodCard() {
  const fs = foodSet(), on = !!fs.autoFill, days = Array.isArray(fs.autoDays) ? fs.autoDays : [0, 1, 2, 3, 4, 5, 6];
  const DN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return '<div class="card stack" id="autoFoodCard" style="margin-top:12px"><h3>Fill my app copy automatically</h3><p class="hint">If you keep the signed paper logbook at the shop, the app can keep a matching copy here: at the start and end of each open day it fills in each fridge\'s usual temperature and the daily cleaning. These entries are signed <b>Auto-filled</b> and marked as such on printouts. They aren\'t a check: your paper book stays the official record.</p>' +
    '<label class="toggle"><input type="checkbox" data-afood="on"' + (on ? " checked" : "") + "> Fill in my app copy automatically</label>" +
    (on ? '<div class="grid2"><div class="field"><label for="af_t1">Start of day</label><input id="af_t1" type="time" data-fset="t1" value="' + esc(fs.t1 || "07:30") + '"></div><div class="field"><label for="af_t2">End of day</label><input id="af_t2" type="time" data-fset="t2" value="' + esc(fs.t2 || "17:00") + '"></div></div>' +
      '<div class="field"><label>Open days</label><div class="chips" style="flex-wrap:wrap">' + DN.map((n, i) => '<button class="chip" type="button" data-afday="' + i + '" aria-pressed="' + days.includes(i) + '">' + n + "</button>").join("") + "</div></div>" +
      '<label class="toggle"><input type="checkbox" data-afood="clean"' + (fs.autoClean !== false ? " checked" : "") + "> Also tick the daily cleaning jobs</label>" +
      '<p class="hint">Usual temperatures are set per fridge above. If you do a real check in the app, it replaces that session\'s auto-filled entries.</p>' + autoRulesHtml() : "") + "</div>";
}
document.addEventListener("change", e => {
  const el = e.target; if (!el.dataset || el.dataset.afood == null) return;
  const fs = foodSet();
  if (el.dataset.afood === "on") { fs.autoFill = el.checked; if (el.checked) fs.autoFrom = todayStr(); }
  if (el.dataset.afood === "clean") fs.autoClean = el.checked;
  persist(); const n = autoFillFood(); renderMain();
  if (el.dataset.afood === "on" && el.checked) toast(n ? "Turned on. Filled in today's " + (n > (fs.units.length + 1) ? "checks" : "check") + " so far." : "Turned on. It fills in at your start and end of day times.");
});
document.addEventListener("click", e => {
  const t = e.target.closest("[data-afday]"); if (!t) return;
  const fs = foodSet(), i = +t.dataset.afday, s = new Set(Array.isArray(fs.autoDays) ? fs.autoDays : [0, 1, 2, 3, 4, 5, 6]);
  if (s.has(i)) s.delete(i); else s.add(i);
  fs.autoDays = [...s].sort(); persist(); renderMain();
});
// A real check replaces that session's auto-filled entries.
{ const _sdc = saveDayCheck; saveDayCheck = function () {
  const sess = S.dc && S.dc.sess, date = $("#fc_d") && $("#fc_d").value, before = D().foodLog.length;
  const r = _sdc.apply(this, arguments);
  if (D().foodLog.length > before && sess && date) { const n = D().foodLog.length; D().foodLog = D().foodLog.filter(x => !(x.auto && x.v.date === date && x.v.sess === sess)); if (D().foodLog.length !== n) { persist(); renderMain(); } }
  return r;
}; }
{ const _vf = viewFood; viewFood = function () { autoFillFood(true); const h = _vf.apply(this, arguments); return h + autoFoodCard(); }; }
{ const _res = window.onAppResume; window.onAppResume = function () { const r = _res ? _res.apply(this, arguments) : undefined; setTimeout(autoFillFood, 500); return r; }; }
setInterval(autoFillFood, 5 * 60 * 1000);
setTimeout(autoFillFood, 1500);
/* ---- auto-fill rules for the other daily records: goods received, hot holding, transport ---- */
const AUTO_TYPES = ["receipt", "hot", "transport"];
const autoRules = () => (foodSet().autoRules || (foodSet().autoRules = []));
const ruleCols = type => FLOG[type].cols.filter(c => !["date", "sign", "act"].includes(c.t));
function ruleDefaults(type) {
  const fs = foodSet(), v = {};
  ruleCols(type).forEach(c => { v[c.k] = c.t === "cat" ? (FLOG[type].fixedCat || "cold") : c.t === "time" ? (c.k === "time2" ? fs.t2 || "17:00" : fs.t1 || "07:30") : ""; });
  if (type === "hot") { v.temp = "65"; v.temp2 = "65"; v.time1 = "10:00"; v.time2 = "14:00"; }
  if (type === "receipt") { v.temp = "3"; v.packaging = "Sealed"; v.time = "08:00"; }
  if (type === "transport") { v.temp = "3"; v.temp2 = "4"; v.time1 = "09:00"; v.time2 = "10:00"; }
  return v;
}
function fillRules(d, now, add) {
  const fs = foodSet(), skip = new Set(fs.autoSkip || []), wd = new Date(d + "T12:00:00").getDay();
  autoRules().forEach(r => {
    if (!r.on || !(r.days || []).includes(wd) || !FLOG[r.type]) return;
    const id = "fa-" + d + "-r" + r.id; if (skip.has(id) || D().foodLog.some(e => e.id === id)) return;
    const last = r.v.time2 || r.v.time || r.v.time1 || fs.t1 || "07:30"; // filled once the record's last time has passed
    if (new Date(d + "T" + last + ":00") > now) return;
    const v = { ...clone(r.v), date: d, sign: AUTO_SIGN };
    if (FLOG[r.type].cols.some(c => c.k === "action")) v.action = "OK";
    if (FLOG[r.type].cols.some(c => c.k === "action2")) v.action2 = "OK";
    add.push({ id, type: r.type, bizId: curBiz().id, auto: true, v, at: now.toISOString() });
  });
}
function autoRulesHtml() {
  const DN = ["S", "M", "T", "W", "T", "F", "S"];
  const rules = autoRules();
  const fld = (r, c) => {
    const val = r.v[c.k] == null ? "" : r.v[c.k], a = ' data-arule="' + esc(r.id) + '" data-ak="' + c.k + '"';
    if (c.t === "cat") return '<div class="field"><label>' + esc(c.l) + '</label><select' + a + ">" + FCATS.slice(0, 3).map(x => '<option value="' + x[0] + '"' + (val === x[0] ? " selected" : "") + ">" + x[1].split(" (")[0] + "</option>").join("") + "</select></div>";
    return '<div class="field"><label>' + esc(c.l) + (c.t === "temp" ? " (°C)" : "") + '</label><input' + a + ' type="' + (c.t === "time" ? "time" : "text") + '"' + (c.t === "temp" ? ' inputmode="decimal"' : "") + ' value="' + esc(val) + '"' + (c.ph ? ' placeholder="' + esc(c.ph) + '"' : "") + "></div>";
  };
  return '<div class="sec" style="margin:8px 2px 0"><h2>Other records</h2></div><p class="hint" style="margin:0">Regular deliveries, hot holding and delivery runs, filled in on the days you pick.</p>' +
    rules.map(r => '<div class="card stack" style="background:var(--sunk)"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>' + esc(FLOG[r.type].short) + '</b><span style="display:flex;gap:6px;align-items:center"><label class="toggle" style="margin:0"><input type="checkbox" data-arule="' + esc(r.id) + '" data-ak="__on"' + (r.on ? " checked" : "") + '> On</label><button class="iconbtn" type="button" aria-label="Remove" data-arule-del="' + esc(r.id) + '">✕</button></span></div>' +
      '<div class="grid2">' + ruleCols(r.type).map(c => fld(r, c)).join("") + "</div>" +
      '<div class="chips">' + DN.map((n, i) => '<button class="chip" type="button" data-arule-day="' + esc(r.id) + '" data-i="' + i + '" aria-pressed="' + (r.days || []).includes(i) + '" aria-label="' + ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][i] + '">' + n + "</button>").join("") + "</div></div>").join("") +
    '<div class="chips" style="flex-wrap:wrap">' + AUTO_TYPES.map(t => '<button class="chip" type="button" data-arule-add="' + t + '">＋ ' + esc(FLOG[t].short) + "</button>").join("") + "</div>";
}
document.addEventListener("click", e => {
  const t = e.target.closest("[data-arule-add],[data-arule-del],[data-arule-day]"); if (!t) return;
  const fs = foodSet(), rules = autoRules();
  if (t.dataset.aruleAdd) { const days = Array.isArray(fs.autoDays) ? fs.autoDays.slice() : [1, 2, 3, 4, 5]; rules.push({ id: uid(), type: t.dataset.aruleAdd, on: true, days, v: ruleDefaults(t.dataset.aruleAdd) }); }
  else if (t.dataset.aruleDel) { if (!armed(t, "Tap again to remove")) return; fs.autoRules = rules.filter(r => r.id !== t.dataset.aruleDel); }
  else { const r = rules.find(x => x.id === t.dataset.aruleDay); if (!r) return; const s = new Set(r.days || []), i = +t.dataset.i; if (s.has(i)) s.delete(i); else s.add(i); r.days = [...s].sort(); }
  persist(); rerenderCard("autoFoodCard", autoFoodCard());
});
document.addEventListener("change", e => {
  const el = e.target; if (!el.dataset || el.dataset.arule == null) return;
  const r = autoRules().find(x => x.id === el.dataset.arule); if (!r) return;
  if (el.dataset.ak === "__on") r.on = el.checked; else { r.v[el.dataset.ak] = el.value; D().foodLog.forEach(x => { if (x.auto && x.id === "fa-" + todayStr() + "-r" + r.id) x.v[el.dataset.ak] = el.value; }); }
  persist(); autoFillFood();
});
// Deleting an auto-filled entry keeps it deleted (it isn't filled in again).
document.addEventListener("click", e => {
  const t = e.target.closest('[data-act="fDel"]'); if (!t || !S.fe || !String(S.fe.id || "").startsWith("fa-") || !t.classList.contains("armed")) return;
  const fs = foodSet(); fs.autoSkip = [...(fs.autoSkip || []), S.fe.id].slice(-500);
}, true);
/* ---- tick-to-fill: one tick box fills a check or a new log entry with the usual values ---- */
function autoValues(type) {
  const fs = foodSet(), rule = autoRules().find(r => r.type === type && r.on) || autoRules().find(r => r.type === type);
  if (type === "temp") { const u = fs.units[0] || { name: "Fridge 1", cat: "cold" }; return { item: u.name, cat: u.cat, temp: usualTemp(u), action: "OK", time: nowHM() }; }
  if (type === "cleanSched") return { jobs: lastJobs(new Date().getHours() < 12 ? "start" : "end"), time: nowHM() };
  if (!AUTO_TYPES.includes(type)) return null;
  const v = clone(rule ? rule.v : ruleDefaults(type));
  if (FLOG[type].cols.some(c => c.k === "action")) v.action = "OK";
  if (FLOG[type].cols.some(c => c.k === "action2")) v.action2 = "OK";
  return v;
}
const autoTick = (attr, label) => '<label class="toggle autotick" style="background:var(--gold-soft);border-radius:12px;padding:10px 12px;margin-bottom:10px"><input type="checkbox" ' + attr + "> " + label + "</label>";
{ const _ofe = openFlogEntry; openFlogEntry = function (type, e, preset) {
  const r = _ofe.apply(this, arguments);
  if (!e && autoValues(type)) { const b = $(".sheet-b"); if (b) b.insertAdjacentHTML("afterbegin", autoTick("data-feauto" + (preset && preset.__auto ? " checked" : ""), "✨ Auto-fill with my usual values")); }
  return r;
}; }
{ const _odc = openDayCheck; openDayCheck = function (sess) {
  const r = _odc.apply(this, arguments);
  const b = $(".sheet-b"); if (b) b.insertAdjacentHTML("afterbegin", autoTick("data-dcauto", "✨ Auto-fill: usual temperatures and the daily cleaning"));
  return r;
}; }
document.addEventListener("change", e => {
  const el = e.target; if (!el.dataset) return;
  if (el.dataset.feauto != null && S.fe) {
    const type = S.fe.type;
    if (el.checked) { const v = { ...S.fe.v, ...autoValues(type), __auto: 1 }; if (!v.sign) v.sign = foodSet().signer || AUTO_SIGN; openFlogEntry(type, null, v); }
    else openFlogEntry(type, null, { date: S.fe.v.date });
    return;
  }
  if (el.dataset.dcauto != null) {
    const units = foodSet().units, sess = S.dc && S.dc.sess || "start";
    units.forEach((u, i) => { const v = $("#fc_v" + i), a = $("#fc_a" + i); if (!v) return; v.value = el.checked ? usualTemp(u) : ""; if (a) a.value = el.checked && v.value !== "" ? "OK" : ""; v.dispatchEvent(new Event("input", { bubbles: true })); });
    const jobs = new Set(lastJobs(sess));
    document.querySelectorAll("[data-dcjob]").forEach(x => x.checked = el.checked && jobs.has(String(x.dataset.dcjob)));
    const sg = $("#fc_sign"); if (sg && el.checked && !sg.value.trim()) sg.value = AUTO_SIGN;
  }
});
/* ================= assistant: chat history (kept on this device) ================= */
const AI_HIST_KEY = "gp-ai-chats";
function aiChats() { try { const L = JSON.parse(localStorage.getItem(AI_HIST_KEY) || "[]"); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
function aiPutChats(L) { for (const n of [60, 30, 10]) { try { localStorage.setItem(AI_HIST_KEY, JSON.stringify(L.slice(0, n))); return; } catch (e) { } } }
function aiSaveChat() {
  if (!S.ai) return;
  const msgs = (S.ai.msgs || []).filter(m => m.text && !m.err);
  if (!msgs.some(m => m.role === "user")) return;
  if (!S.ai.id) S.ai.id = uid();
  const L = aiChats().filter(c => c.id !== S.ai.id);
  L.unshift({ id: S.ai.id, title: msgs.find(m => m.role === "user").text.slice(0, 90), at: new Date().toISOString(), msgs: msgs.slice(-60).map(m => ({ role: m.role, text: String(m.text).slice(0, 8000) })) });
  aiPutChats(L);
}
{ const _as = aiSend; aiSend = async function () { const r = await _as.apply(this, arguments); aiSaveChat(); return r; }; }
function aiHistHtml() {
  const L = aiChats(), q = (S.ai.histQ || "").toLowerCase().trim();
  const F = q ? L.filter(c => (c.title + " " + c.msgs.map(m => m.text).join(" ")).toLowerCase().includes(q)) : L;
  return '<div class="card stack"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3 style="margin:0">🕘 Chat history</h3><button class="btn sm" type="button" data-act="aiHistClose">Back to chat</button></div>' +
    (L.length > 4 ? '<input id="aiHistQ" placeholder="Search your chats" value="' + esc(S.ai.histQ || "") + '" style="width:100%;min-height:40px;border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--surface)">' : "") +
    (F.length ? '<div class="list">' + F.map(c => '<div class="row" style="align-items:center"><button type="button" class="main" data-aichat="' + esc(c.id) + '" style="text-align:left;background:none;border:0;padding:0;flex:1;min-width:0;color:inherit"><div class="t" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(c.title) + '</div><div class="sub">' + esc(niceDT(c.at)) + " · " + c.msgs.length + " messages</div></button>" +
      '<button class="iconbtn" type="button" aria-label="Delete chat" data-aichatdel="' + esc(c.id) + '">✕</button></div>').join("") + "</div>"
      : '<p class="hint">' + (q ? "No chats match that." : "No saved chats yet. Your conversations are kept here on this device.") + "</p>") +
    (L.length ? '<p class="hint" style="margin:0">Kept on this device (last 60 chats).</p>' : "") + "</div>";
}
{ const _ra = renderAi; renderAi = function () {
  const el = $("#aiBody"); if (!el || !S.ai) return _ra.apply(this, arguments);
  if (S.ai.showHist) { el.innerHTML = aiHistHtml(); const i = $("#aiHistQ"); if (i && S.ai.histFocus) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } return; }
  _ra.apply(this, arguments);
  if (S.ai.busy) return;
  const L = aiChats();
  const bar = '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">' + (L.length ? '<button class="btn sm" type="button" data-act="aiHist">🕘 Chat history (' + L.length + ")</button>" : "") + (S.ai.msgs.length ? '<button class="btn sm" type="button" data-act="aiClear">＋ New chat</button>' : "") + "</div>";
  let recent = "";
  if (!S.ai.msgs.length && L.length) recent = '<div class="sec-eyebrow" style="margin:0 2px 8px">Recent chats</div><div class="featgrid" style="margin-bottom:14px">' + L.slice(0, 3).map((c, i) => '<button type="button" class="feat" data-aichat="' + esc(c.id) + '"><span class="feat-dot" style="background:' + MORE_COLOR_FALLBACK[i % MORE_COLOR_FALLBACK.length] + '"></span><span class="ft">' + esc(c.title) + '</span><span class="hint" style="margin:0;white-space:nowrap">' + esc(niceDT(c.at)) + "</span></button>").join("") + "</div>";
  if (bar.includes("button") || recent) el.insertAdjacentHTML("afterbegin", bar + recent);
}; }
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t || !S.ai) return;
  if (t.dataset.act === "aiClear") { aiSaveChat(); S.ai.id = null; return; }   // the normal handler then empties the chat
  if (t.dataset.act === "aiHist") { e.stopPropagation(); S.ai.showHist = true; S.ai.histQ = ""; renderAi(); return; }
  if (t.dataset.act === "aiHistClose") { e.stopPropagation(); S.ai.showHist = false; renderAi(); return; }
  if (t.dataset.aichat) { e.stopPropagation(); const c = aiChats().find(x => x.id === t.dataset.aichat); if (!c) return; if (S.ai.busy) return toast("Wait for the answer to finish first.", true);
    aiSaveChat(); S.ai.id = c.id; S.ai.msgs = c.msgs.map(m => ({ role: m.role, text: m.text })); S.ai.showHist = false; renderAi(); return; }
  if (t.dataset.aichatdel) { e.stopPropagation(); if (!armed(t, "Delete?")) return; aiPutChats(aiChats().filter(x => x.id !== t.dataset.aichatdel)); if (S.ai.id === t.dataset.aichatdel) { S.ai.id = null; } renderAi(); return; }
}, true);
document.addEventListener("input", e => { if (e.target.id === "aiHistQ" && S.ai) { S.ai.histQ = e.target.value; S.ai.histFocus = true; renderAi(); S.ai.histFocus = false; } });
{ const _b = window.onBack; window.onBack = () => { if (S.sheet && S.sheet.kind === "ai" && S.ai && S.ai.showHist && !document.querySelector(".pk-back")) { S.ai.showHist = false; renderAi(); return true; } return _b(); }; }
// opening the app (or coming back to it) picks up changes from the other devices straight away
{ const _r = window.onAppResume; window.onAppResume = function () { const r = _r ? _r.apply(this, arguments) : undefined; if (syncOn()) setTimeout(() => syncNow(true), 800); return r; }; }
/* ================= link another phone (QR code / invite message) ================= */
// The invite carries this business's Google link, so the other phone uses the same storage and syncs.
function loadScriptOnce(src) { return new Promise((res, rej) => { if (document.querySelector('script[data-src="' + src + '"]')) return res(); const s = document.createElement("script"); s.src = src; s.dataset.src = src; s.onload = res; s.onerror = () => rej(new Error("Couldn't load " + src)); document.head.appendChild(s); }); }
const b64u = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = s => decodeURIComponent(escape(atob(String(s).replace(/-/g, "+").replace(/_/g, "/") + "===".slice((String(s).length + 3) % 4))));
function inviteUrl() { const b = bizList()[0] || {}; return "shopmate://join?d=" + b64u(JSON.stringify({ v: 1, l: link().url, b: b.name || "" })); }
function inviteText() { const b = bizList()[0] || {}; return "Join " + (b.name || "our business") + " in ShopMate AI so our phones share the same customers, invoices and records.\n\nOn your phone: open ShopMate → Settings → Backup, restore & sync → Join a shared business → Paste invite, and paste this whole message.\n\n" + inviteUrl(); }
function parseInvite(text) {
  const m = String(text || "").match(/shopmate:\/\/join\?d=([A-Za-z0-9_-]+)/); if (!m) return null;
  try { const j = JSON.parse(unb64u(m[1])); return /^https:\/\/script\.google\.com\//.test(j.l || "") ? j : null; } catch (e) { return null; }
}
async function openLinkPhone() {
  if (!hasLink()) { toast("Set up the Google link first (Settings → Google link).", true); return; }
  openSheet("linkPhone", "Link another phone", '<div class="card stack" style="align-items:center;text-align:center"><p class="hint" style="margin:0">On the other phone, open the <b>camera</b> and point it at this code, then tap the ShopMate pop-up. Or open ShopMate there → Settings → Backup, restore &amp; sync → <b>Join a shared business</b> → <b>Scan code</b>.</p><div id="qrBox" style="background:#fff;padding:14px;border-radius:14px;line-height:0">Making the code…</div><p class="hint" style="margin:0">Both phones then share <b>' + esc((bizList()[0] || {}).name || "this business") + '</b>: customers, invoices, takings, stock, staff and the logbook.</p></div>' +
    '<div class="card stack"><b>Not together?</b><p class="hint" style="margin:0">Send the invite by WhatsApp or text. They open ShopMate → Join a shared business → Paste invite.</p><button class="btn" type="button" data-act="lpWa">Send by WhatsApp</button>' + (DESKTOP ? '' : '<button class="btn" type="button" data-act="lpSms">Send by text message</button>') + '<button class="btn sm" type="button" data-act="lpCopy">Copy invite</button></div>' +
    '<p class="hint">Only share this with people you trust: it gives full access to your business records.</p>', '<button class="btn" type="button" data-act="close">Done</button>');
  try {
    await loadScriptOnce("qrcode.js");
    const q = qrcode(0, "M"); q.addData(inviteUrl()); q.make();
    const box = $("#qrBox"); if (box) box.innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }).replace("<svg ", '<svg style="width:min(260px,70vw);height:auto" ');
  } catch (e) { const box = $("#qrBox"); if (box) box.textContent = "Couldn't make the code. Use Send invite instead."; }
}
function openJoin() {
  openSheet("joinBiz", "Join a shared business", '<div class="card stack"><p class="hint" style="margin:0">Use the same business records as your partner\'s phone. On their phone: Settings → Backup, restore &amp; sync → <b>Link another phone</b>.</p>' +
    '<button class="btn pri" type="button" data-act="jnScan">📷 Scan code</button><button class="btn" type="button" data-act="jnPaste">📋 Paste invite</button>' +
    '<textarea id="jnText" placeholder="…or paste the invite message here" style="min-height:90px;width:100%;border:1px solid var(--line);border-radius:12px;padding:10px;background:var(--surface)"></textarea><button class="btn" type="button" data-act="jnGo">Join</button><div id="jnMsg"></div></div>', '<button class="btn" type="button" data-act="close">Cancel</button>');
}
async function scanInviteQr() {
  const msg = t => { const el = $("#jnMsg"); if (el) el.innerHTML = t; };
  let r;
  try { r = (window.GPNative && window.GPNative.pickCam && !DESKTOP) ? await nat("pickCam", {}) : await nat("pickPhoto", {}); } catch (e) { r = { ok: false, error: String(e) }; }
  S.leftAt = 0;
  if (!r.ok || !r.dataUrl) { if (r.error && r.error !== "Cancelled") msg('<p class="hint" style="color:var(--bad)">' + esc(r.error) + "</p>"); return; }
  msg('<p class="hint">Reading the code…</p>');
  try {
    await loadScriptOnce("jsqr.js");
    const img = new Image(); await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = r.dataUrl; });
    let found = null;
    for (const max of [1400, 900, 600]) {
      const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const ctx = c.getContext("2d"); ctx.drawImage(img, 0, 0, c.width, c.height);
      const d = ctx.getImageData(0, 0, c.width, c.height), q = jsQR(d.data, c.width, c.height, { inversionAttempts: "attemptBoth" });
      if (q && q.data) { found = q.data; break; }
    }
    if (!found) return msg('<p class="hint" style="color:var(--bad)">Couldn\'t see a code in that photo. Hold the phone steady, fill the photo with the code and try again.</p>');
    const inv = parseInvite(found);
    if (!inv) return msg('<p class="hint" style="color:var(--bad)">That code isn\'t a ShopMate invite.</p>');
    confirmJoin(inv);
  } catch (e) { msg('<p class="hint" style="color:var(--bad)">' + esc(e.message || String(e)) + "</p>"); }
}
function confirmJoin(inv) {
  const same = link().url === inv.l;
  openSheet("joinOk", "Join " + (inv.b || "this business") + "?", '<div class="card stack"><p style="margin:0">This phone will share <b>' + esc(inv.b || "the business") + "</b>'s records through its owner's Google Drive.</p>" +
    '<ul class="hint" style="margin:0;padding-left:18px"><li>Customers, invoices, takings, stock, staff and the food safety logbook come across in a moment.</li><li>Anything already on this phone is combined with them.</li><li>Your look, PIN, reminders and AI chats stay just on this phone.</li></ul>' +
    (same ? '<p class="hint" style="margin:0">This phone already uses that storage; joining just turns sync on.</p>' : "") + "</div>",
    '<button class="btn" type="button" data-act="close">Cancel</button><button class="btn pri" type="button" data-act="jnConfirm">Join</button>');
  S.pendingInvite = inv;
}
async function doJoin() {
  const inv = S.pendingInvite; if (!inv) return; S.pendingInvite = null;
  settings().link.url = inv.l; D().syncOn = true;
  const fresh = !!D().setupNeeded;
  persist(); closeSheet();
  toast("Joining " + (inv.b || "the business") + "…");
  const r = await syncNow(false);
  if (r && r.ok) { if (fresh) { D().setupNeeded = false; persist(); } renderMain(); toast("Joined " + (inv.b || "the business") + ". Both phones now stay in sync."); }
  else if (fresh) renderMain();
}
// Settings card gets the two buttons
{ const _sc = syncCard; syncCard = function () {
  const h = _sc.apply(this, arguments), i = h.lastIndexOf("</div>");
  const extra = '<div class="sec" style="margin:6px 0 0"><h2 style="font-size:15px">Share with a partner or staff phone</h2></div>' +
    (hasLink() ? '<button class="btn" type="button" data-act="openLinkPhone">📱 Link another phone</button>' : "") +
    '<button class="btn" type="button" data-act="openJoin">🔗 Join a shared business</button>';
  return h.slice(0, i) + extra + h.slice(i);
}; }
document.addEventListener("click", async e => {
  const t = e.target.closest("button"); if (!t) return;
  switch (t.dataset.act) {
    case "openLinkPhone": openLinkPhone(); break;
    case "openJoin": case "wzJoin": openJoin(); break;
    case "lpWa": { const u = "https://wa.me/?text=" + encodeURIComponent(inviteText()); try { window.GPNative.openUrl(u); } catch (er) { window.open(u); } break; }
    case "lpSms": { try { window.GPNative.openSms("", inviteText()); } catch (er) { toast("Couldn't open messages. Use Copy invite.", true); } break; }
    case "lpCopy": { try { if (window.GPNative && window.GPNative.copyText) window.GPNative.copyText(inviteText()); else await navigator.clipboard.writeText(inviteText()); toast("Invite copied"); } catch (er) { toast("Couldn't copy", true); } break; }
    case "jnScan": scanInviteQr(); break;
    case "jnPaste": { try { const txt = await navigator.clipboard.readText(); const ta = $("#jnText"); if (ta) ta.value = txt; } catch (er) { toast("Long-press the box and choose Paste.", true); } break; }
    case "jnGo": { const inv = parseInvite(($("#jnText") || {}).value); if (!inv) { const el = $("#jnMsg"); if (el) el.innerHTML = '<p class="hint" style="color:var(--bad)">That isn\'t a ShopMate invite. Paste the whole message you were sent.</p>'; return; } confirmJoin(inv); break; }
    case "jnConfirm": doJoin(); break;
  }
});
// invite opened from the camera / a link
handleShared = function () {
  if (!NATIVE) return;
  let raw = ""; try { raw = window.GPNative.takeShared ? window.GPNative.takeShared() : ""; } catch (e) { }
  if (!raw) return;
  let j; try { j = JSON.parse(raw); } catch (e) { return; }
  if (j.join) { const inv = parseInvite(j.join); if (!inv) { toast("That invite link isn't complete.", true); return; } if (S.locked) { S.pendingJoin = inv; return; } confirmJoin(inv); return; }
  if (D().setupNeeded || S.locked || S.staffMode) { S.pendingShare = j; return; }
  openOrderFromMessage(j.text || "", j.image || "");
};
window.onShared = handleShared;
/* ================= reset to factory settings ================= */
SET_SECS.push(["reset", "gear", "Reset app", "Back to factory settings: erase everything on this device", ["reset"]]);
function resetCard() {
  return '<div class="card stack"><h3>Reset to factory settings</h3><p class="hint">Puts ShopMate back the way it was when first installed, on <b>this ' + (DESKTOP ? "computer" : "phone") + '</b> only. Everything here is erased:</p>' +
    '<ul class="hint" style="margin:0;padding-left:18px"><li>customers, invoices, takings, expenses, stock, staff, the food safety logbook</li><li>businesses, products, settings, PIN, look and reminders</li><li>AI key and chats, saved labels, Google link and Facebook link</li></ul>' +
    '<p class="hint" style="margin:0"><b>Not touched:</b> your Google Drive copy and any other phones or computers linked to it. You can bring everything back later with <b>Join a shared business</b> or a backup file.</p>' +
    '<button class="btn" type="button" data-act="backupFile">1. Save a backup file first (recommended)</button>' +
    '<div class="field"><label for="rstType">2. Type <b>RESET</b> to confirm</label><input id="rstType" autocomplete="off" autocapitalize="characters" placeholder="RESET"></div>' +
    '<button class="btn danger" type="button" data-act="factoryReset">3. Erase everything and start again</button></div>';
}
async function factoryReset() {
  const t = ($("#rstType") || {}).value || "";
  if (t.trim().toUpperCase() !== "RESET") { toast("Type RESET in the box to confirm.", true); const i = $("#rstType"); if (i) i.focus(); return; }
  // stop anything that would save or sync the old data again
  S.resetting = true; persist = () => { }; syncNow = async () => ({ ok: false }); autoBackup = () => { }; clearTimeout(S.syncT);
  try { localStorage.clear(); } catch (e) { }
  try { sessionStorage.clear(); } catch (e) { }
  toast("Resetting…");
  if (NATIVE) { const r = await nat("factoryReset", {}).catch(() => ({ ok: false })); if (DESKTOP || !r || !r.ok) setTimeout(() => location.reload(), 300); }
  else setTimeout(() => location.reload(), 300);
}
document.addEventListener("click", e => { const b = e.target.closest('button[data-act="factoryReset"]'); if (b) { e.stopPropagation(); factoryReset(); } }, true);
/* ================= quicker sync while people are working + pull down to refresh ================= */
S.lastPull = 0; S.busyUntil = 0;
{ const _sn = syncNow; syncNow = async function () {
  const r = await _sn.apply(this, arguments);
  if (r && r.ok) { S.lastPull = Date.now(); if (r.stats && (r.stats.fromRemote || r.stats.removed)) S.busyUntil = Date.now() + 3 * 60e3; }
  return r;
}; }
{ const _p = persist; persist = function () { if (!S.inSync) S.busyUntil = Date.now() + 3 * 60e3; return _p.apply(this, arguments); }; }
// every 15 s while someone has been working in the last 3 minutes (the 1-minute check covers quiet times)
setInterval(() => { if (!syncOn() || S.syncing || document.visibilityState === "hidden") return; if (Date.now() < S.busyUntil && Date.now() - S.lastPull > 14e3) syncNow(true); }, 5000);
// switching tabs checks for news if the last check is more than 15 s old
document.addEventListener("click", e => { const t = e.target.closest(".tab[data-tab],[data-morego],[data-remtab]"); if (t && syncOn() && !S.syncing && Date.now() - S.lastPull > 15e3) setTimeout(() => syncNow(true), 300); }, true);

(function pullToRefresh() {
  const bar = document.createElement("div"); bar.id = "ptr"; bar.innerHTML = '<span class="ptr-ic">↻</span><span class="ptr-tx">Pull to refresh</span>'; document.body.appendChild(bar);
  let y0 = null, dy = 0, armed = false, busy = false;
  const can = () => !S.sheet && !S.locked && !document.querySelector(".pk-back") && (window.scrollY || document.documentElement.scrollTop || 0) <= 0;
  const show = (d, txt) => { bar.style.transform = "translate(-50%," + Math.min(d, 90) + "px)"; bar.style.opacity = Math.min(1, d / 50); bar.querySelector(".ptr-ic").style.transform = "rotate(" + d * 3 + "deg)"; if (txt) bar.querySelector(".ptr-tx").textContent = txt; };
  const hide = () => { bar.style.transition = "transform .25s, opacity .25s"; show(0); setTimeout(() => { bar.style.transition = ""; }, 260); };
  document.addEventListener("touchstart", e => { if (busy || e.touches.length !== 1 || !can()) { y0 = null; return; } y0 = e.touches[0].clientY; dy = 0; armed = false; }, { passive: true });
  document.addEventListener("touchmove", e => {
    if (y0 == null) return; dy = (e.touches[0].clientY - y0) * 0.5;
    if (dy <= 0 || !can()) { if (dy <= 0) { show(0); } return; }
    armed = dy > 60; show(dy, armed ? "Release to refresh" : "Pull to refresh");
  }, { passive: true });
  document.addEventListener("touchend", async () => {
    if (y0 == null) return; y0 = null;
    if (!armed) { hide(); return; }
    busy = true; bar.classList.add("spin"); show(60, syncOn() ? "Syncing…" : "Refreshing…");
    let msg = "Up to date";
    try {
      if (syncOn()) { const r = await syncNow(true); msg = !r || !r.ok ? "Couldn't sync: check the internet" : r.stats && r.stats.fromRemote ? r.stats.fromRemote + " update" + (r.stats.fromRemote === 1 ? "" : "s") + " from your other device" : "Up to date"; }
      else { renderMain(); msg = "Refreshed"; }
    } catch (e) { msg = "Couldn't refresh"; }
    if (!S.sheet) renderMain();
    show(60, msg); bar.classList.remove("spin");
    setTimeout(() => { hide(); busy = false; }, 900);
  });
})();
/* ================= People & access: share a business with partners, staff and the accountant ================= */
const P_SECS = [
  ["invoices", "Invoices", "Make, send and see invoices"],
  ["customers", "Customers", "Customer details and usual orders"],
  ["takings", "Daily takings", "Till and EFTPOS totals"],
  ["money", "Expenses & profit", "Bills, expenses, profit and GST reports"],
  ["stock", "Stock & supplier orders", "Stock counts, suppliers, orders"],
  ["staff", "Staff, roster & wages", "Workers, shifts, pay"],
  ["food", "Food safety & maintenance", "Logbook, temperatures, cleaning"],
  ["marketing", "Marketing", "Ads, Facebook, group texts"],
  ["products", "Products & prices", "Price list, recipes, label maker"]
];
const P_PRESETS = {
  partner: { label: "Partner", perms: Object.fromEntries(P_SECS.map(([k]) => [k, { v: 1, e: 1 }])) },
  manager: { label: "Manager", perms: { invoices: { v: 1, e: 1 }, customers: { v: 1, e: 1 }, takings: { v: 1, e: 1 }, money: { v: 1 }, stock: { v: 1, e: 1 }, staff: { v: 1 }, food: { v: 1, e: 1 }, marketing: { v: 1, e: 1 }, products: { v: 1 } } },
  staff: { label: "Staff", perms: { food: { v: 1, e: 1 }, stock: { v: 1, e: 1 }, takings: { v: 1, e: 1 }, products: { v: 1 } } },
  accountant: { label: "Accountant", perms: { invoices: { v: 1 }, customers: { v: 1 }, takings: { v: 1 }, money: { v: 1 }, staff: { v: 1 }, stock: { v: 1 } } }
};
const P_NEEDS = { invoices: ["customers"], money: ["invoices", "takings"] };   // to see these, the app also needs those
const memberNow = () => (S.data && S.data.memberLink && S.data.member) ? S.data.member : null;
function canSec(sec, edit) { const m = memberNow(); if (!m) return true; const p = (m.perms || {})[sec] || {}; return edit ? !!p.e : !!(p.v || p.e); }
function people() { const L = settings().link; return L.people || (L.people = {}); }
function permSummary(perms) {
  const e = P_SECS.filter(([k]) => (perms[k] || {}).e).map(x => x[1]), v = P_SECS.filter(([k]) => (perms[k] || {}).v && !(perms[k] || {}).e).map(x => x[1]);
  return (e.length ? "Can change: " + e.join(", ") : "") + (e.length && v.length ? " · " : "") + (v.length ? "Can see: " + v.join(", ") : "") || "No access yet";
}
async function gcall(body) { return nat("gcall", { link: link(), body }); }
async function scriptVersion() {
  try { const r = await nat("ping", { link: link() }); S.scriptVer = r.ok ? (r.version || 1) : 0; S.scriptErr = r.ok ? "" : (r.error || ""); } catch (e) { S.scriptVer = 0; S.scriptErr = String(e); }
  return S.scriptVer;
}

/* ---------- owner: the People & access card ---------- */
function peopleCard() {
  if (memberNow()) return "";
  if (!hasLink()) return '<div class="card stack"><h3>People &amp; access</h3><p class="hint">Set up the Google link first (Settings → Google link). Your records are shared through your own Google Drive.</p><button class="btn" type="button" data-setsec="google">Google link</button></div>';
  if (S.scriptVer == null) { setTimeout(async () => { await scriptVersion(); if (S.view === "shop" && S.setSec === "people") renderSettings(); }, 50); }
  const ver = S.scriptVer;
  if (ver === undefined || ver === null) return '<div class="card"><p class="hint">Checking your Google script…</p></div>';
  if (ver < 2) return updateScriptCard();
  const jobsNote = ver < 3 && typeof featOn === "function" && featOn("jobs") ? '<div class="card stack"><h3>Update for Jobs &amp; sites</h3><p class="hint" style="margin:0">So supervisors can share jobs, defects and private notes, and photos are kept in your Google Drive, update your Google script once more (same steps as before):</p><button class="btn pri" type="button" data-act="pCopyScript">Copy the new script</button><button class="btn" type="button" data-act="pCheck">Check again</button></div>' : "";
  const bs = bizList(), P = people(), ids = Object.keys(P);
  return '<div class="card stack"><h3>People &amp; access</h3><p class="hint">Give each partner, staff member or your accountant their own code. They only receive what you tick, for the business you choose. Nothing else ever reaches their phone.</p>' +
    (ids.length ? '<div class="list">' + ids.map(t => { const p = P[t]; return '<div class="row" style="align-items:flex-start"><div class="main"><div class="t">' + esc(p.name) + (p.role ? ' <span class="pill p-due">' + esc(p.role) + "</span>" : "") + '</div><div class="sub">' + esc(bs.filter(b => (p.bizIds || []).includes(b.id)).map(b => b.name).join(", ") || "No business") + '</div><div class="sub">' + esc(permSummary(p.perms || {})) + '</div></div>' +
      '<div style="display:flex;flex-direction:column;gap:6px"><button class="btn sm" type="button" data-pcode="' + esc(t) + '">Code</button><button class="btn sm" type="button" data-pedit="' + esc(t) + '">Edit</button></div></div>'; }).join("") + "</div>" : '<p class="hint">Nobody added yet.</p>') +
    '<button class="btn pri" type="button" data-act="pAdd">＋ Add a person</button>' +
    '<p class="hint" style="margin:0">Your own computer or a co-owner who should see everything: use <b>Link another phone</b> in Backup, restore &amp; sync.</p></div>' + jobsNote;
}
function updateScriptCard() {
  return '<div class="card stack"><h3>One-time update of your Google script</h3><p class="hint">People &amp; access needs the new version of your Google script. It takes about 5 minutes on a computer, and your link stays the same.</p>' +
    '<ol class="step-list"><li>On the computer, open <b>script.google.com</b> and open your ShopMate / GP Invoices script.</li><li>In ShopMate tap <b>Copy the new script</b> below (or open this screen in the Windows app), then in the script editor select all the old code and paste the new code over it. Press <b>Save</b>.</li><li>Click <b>Deploy → Manage deployments</b>, click the ✏️ pencil, set <b>Version: New version</b>, then <b>Deploy</b>.</li><li>Come back here and tap <b>Check again</b>.</li></ol>' +
    '<button class="btn pri" type="button" data-act="pCopyScript">Copy the new script</button><button class="btn" type="button" data-act="pCheck">Check again</button>' + (S.scriptErr ? '<p class="hint" style="color:var(--bad)">' + esc(S.scriptErr) + "</p>" : "") + "</div>";
}
function openPerson(token) {
  const p = token ? clone(people()[token]) : { name: "", bizIds: [curBiz().id], perms: clone(P_PRESETS.staff.perms) };
  S.pe = { token: token || null, name: p.name, role: p.role || "", bizIds: p.bizIds || [], perms: p.perms || {} };
  renderPerson();
}
function renderPerson() {
  const e = S.pe, bs = bizList();
  const row = ([k, l, sub]) => { const v = !!((e.perms[k] || {}).v || (e.perms[k] || {}).e), ed = !!(e.perms[k] || {}).e;
    return '<div class="kv" style="align-items:center"><span><b>' + esc(l) + '</b><br><span class="hint" style="margin:0">' + esc(sub) + '</span></span><span style="display:flex;gap:14px;flex:none"><label class="toggle" style="margin:0"><input type="checkbox" data-pv="' + k + '"' + (v ? " checked" : "") + '> See</label><label class="toggle" style="margin:0"><input type="checkbox" data-pe="' + k + '"' + (ed ? " checked" : "") + "> Change</label></span></div>"; };
  openSheet("person", e.token ? "Edit " + (e.name || "person") : "Add a person",
    '<div class="card stack"><div class="field"><label for="pe_name">Name</label><input id="pe_name" value="' + esc(e.name) + '" placeholder="e.g. Sara (partner), Ali (staff), Smith & Co (accountant)"></div>' +
    '<div class="field"><label for="pe_role">Role (any name you like)</label><input id="pe_role" list="pe_roles" value="' + esc(e.role || "") + '" placeholder="e.g. Supervisor, Leading hand, Foreman, Manager"><datalist id="pe_roles">' + ["Partner", "Manager", "Supervisor", "Leading hand", "Foreman", "Staff", "Accountant"].map(x => '<option value="' + x + '">').join("") + "</datalist></div>" +
    (bs.length > 1 ? '<div class="field"><label>Business</label>' + bs.map(b => '<label class="toggle"><input type="checkbox" data-pbiz="' + esc(b.id) + '"' + (e.bizIds.includes(b.id) ? " checked" : "") + "> " + esc(b.name) + "</label>").join("") + "</div>" : "") + "</div>" +
    '<div class="card stack"><div class="lbl">Start from</div><div class="chips" style="flex-wrap:wrap">' + Object.entries(P_PRESETS).map(([k, x]) => '<button class="chip" type="button" data-ppreset="' + k + '">' + esc(x.label) + "</button>").join("") + "</div>" +
    '<div class="lbl" style="margin-top:6px">What they can see and change</div>' + P_SECS.map(row).join("") +
    '<p class="hint" style="margin:0">Seeing invoices also shows the customers on them; seeing profit also shows invoices and takings.</p></div>' +
    (e.token ? '<button class="btn danger" type="button" data-act="pRemove">Remove access</button>' : ""),
    '<button class="btn" type="button" data-act="close">Cancel</button><button class="btn pri" type="button" data-act="pSave">' + (e.token ? "Save" : "Save and show code") + "</button>");
}
function fixNeeds(perms) { Object.entries(P_NEEDS).forEach(([k, needs]) => { if ((perms[k] || {}).v || (perms[k] || {}).e) needs.forEach(n => { perms[n] = Object.assign({}, perms[n] || {}, { v: 1 }); }); }); return perms; }
async function ensureOwnerSecret() {
  if (settings().link.owner) return true;
  const r = await gcall({ action: "claim" });
  if (!r.ok || !r.secret) { toast(r.error || "Couldn't secure your Google script", true); return false; }
  settings().link.owner = r.secret; persist();
  await syncNow(true);   // your other devices pick up the new key on their next sync
  return true;
}
async function savePerson() {
  const e = S.pe; e.name = ($("#pe_name") || {}).value || e.name; e.role = String(($("#pe_role") || {}).value != null ? $("#pe_role").value : e.role || "").trim();
  if (!e.name.trim()) return toast("Add their name.", true);
  if (!e.bizIds.length) return toast("Choose the business they work in.", true);
  e.perms = fixNeeds(e.perms);
  if (!P_SECS.some(([k]) => (e.perms[k] || {}).v || (e.perms[k] || {}).e)) return toast("Tick at least one thing they can see.", true);
  toast("Saving…");
  if (!(await ensureOwnerSecret())) return;
  const token = e.token || (uid() + uid() + uid()).replace(/[^a-z0-9]/gi, "").slice(0, 28);
  const r = await gcall({ action: "members", op: "save", member: { token, name: e.name.trim(), role: e.role || "", bizIds: e.bizIds, perms: e.perms } });
  if (!r.ok) return toast(r.error || "Couldn't save", true);
  people()[token] = { name: e.name.trim(), role: e.role || "", bizIds: e.bizIds, perms: e.perms, at: new Date().toISOString() }; persist();
  const isNew = !e.token; S.pe = null;
  if (isNew) showPersonCode(token); else { closeSheet(); renderSettings(); toast("Saved. Their phone updates on its next sync."); }
}
async function removePerson(t) {
  const r = await gcall({ action: "members", op: "remove", token: t });
  if (!r.ok) return toast(r.error || "Couldn't remove", true);
  delete people()[t]; persist(); S.pe = null; closeSheet(); renderSettings(); toast("Access removed. Their phone stops getting your records.");
}
function memberInviteUrl(t) { const p = people()[t] || {}; return "shopmate://join?d=" + b64u(JSON.stringify({ v: 2, l: link().url, m: t, n: p.name || "", b: bizList().filter(b => (p.bizIds || []).includes(b.id)).map(b => b.name).join(", ") })); }
function memberInviteText(t) { const p = people()[t] || {}, b = bizList().filter(x => (p.bizIds || []).includes(x.id)).map(x => x.name).join(", "); return "Hi " + firstName(p.name) + ", here's your access to " + (b || "the business") + " in ShopMate AI.\n\nInstall ShopMate AI, then open it → Join (or Settings → Backup, restore & sync → Join a shared business) → Paste invite, and paste this whole message.\n\n" + memberInviteUrl(t); }
async function showPersonCode(t) {
  const p = people()[t] || {};
  openSheet("personCode", "Code for " + (p.name || "this person"), '<div class="card stack" style="align-items:center;text-align:center"><p class="hint" style="margin:0">On <b>' + esc(p.name || "their") + '</b>\'s phone: open ShopMate → <b>Join</b> → <b>Scan code</b> (or point the camera at it).</p><div id="qrBox2" style="background:#fff;padding:14px;border-radius:14px;line-height:0">Making the code…</div><p class="hint" style="margin:0">' + esc(permSummary(p.perms || {})) + '</p></div>' +
    '<div class="card stack"><b>Not together?</b><button class="btn" type="button" data-pwa="' + esc(t) + '">Send by WhatsApp</button>' + (DESKTOP ? "" : '<button class="btn" type="button" data-psms="' + esc(t) + '">Send by text message</button>') + '<button class="btn sm" type="button" data-pcopy="' + esc(t) + '">Copy invite</button></div><p class="hint">This code is just for ' + esc(p.name || "them") + ". To stop their access later, open them in People &amp; access → Remove access.</p>", '<button class="btn" type="button" data-act="pDone">Done</button>');
  try { await loadScriptOnce("qrcode.js"); const q = qrcode(0, "M"); q.addData(memberInviteUrl(t)); q.make(); const box = $("#qrBox2"); if (box) box.innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }).replace("<svg ", '<svg style="width:min(260px,70vw);height:auto" '); } catch (e) { const box = $("#qrBox2"); if (box) box.textContent = "Couldn't make the code. Use Send by WhatsApp instead."; }
}
SET_SECS.splice(SET_SECS.findIndex(x => x[0] === "backup") + 1, 0, ["people", "people", "People & access", "Partners, staff, accountant: who sees what", ["people"]]);
document.addEventListener("click", async e => {
  const t = e.target.closest("button"); if (!t) return;
  const ds = t.dataset;
  if (ds.ppreset && S.pe) { S.pe.perms = clone(P_PRESETS[ds.ppreset].perms); S.pe.name = ($("#pe_name") || {}).value || S.pe.name; const ro = ($("#pe_role") || {}).value; S.pe.role = ro && !Object.values(P_PRESETS).some(x => x.label === ro) ? ro : P_PRESETS[ds.ppreset].label; renderPerson(); return; }
  if (ds.pedit) { openPerson(ds.pedit); return; }
  if (ds.pcode) { showPersonCode(ds.pcode); return; }
  if (ds.pwa) { const u = "https://wa.me/?text=" + encodeURIComponent(memberInviteText(ds.pwa)); try { window.GPNative.openUrl(u); } catch (er) { window.open(u); } return; }
  if (ds.psms) { try { window.GPNative.openSms("", memberInviteText(ds.psms)); } catch (er) { toast("Use Copy invite.", true); } return; }
  if (ds.pcopy) { try { if (window.GPNative && window.GPNative.copyText) window.GPNative.copyText(memberInviteText(ds.pcopy)); else await navigator.clipboard.writeText(memberInviteText(ds.pcopy)); toast("Invite copied"); } catch (er) { toast("Couldn't copy", true); } return; }
  switch (ds.act) {
    case "pAdd": openPerson(null); break;
    case "pSave": savePerson(); break;
    case "pRemove": if (!armed(t, "Tap again to remove their access")) break; removePerson(S.pe.token); break;
    case "pDone": closeSheet(); renderSettings(); break;
    case "pCheck": S.scriptVer = null; renderSettings(); break;
    case "pCopyScript": { try { const txt = await (await fetch("google-script.txt")).text(); if (window.GPNative && window.GPNative.copyText) window.GPNative.copyText(txt); else await navigator.clipboard.writeText(txt); toast("New script copied. Paste it into the script editor."); } catch (er) { toast("Couldn't copy the script", true); } break; }
  }
});
document.addEventListener("change", e => {
  const el = e.target, ds = el.dataset; if (!S.pe) return;
  if (ds.pbiz) { const s = new Set(S.pe.bizIds); if (el.checked) s.add(ds.pbiz); else s.delete(ds.pbiz); S.pe.bizIds = [...s]; }
  if (ds.pv || ds.pe) {
    const k = ds.pv || ds.pe, p = S.pe.perms[k] = Object.assign({}, S.pe.perms[k] || {});
    if (ds.pv) { if (el.checked) p.v = 1; else { delete p.v; delete p.e; } }
    else { if (el.checked) { p.e = 1; p.v = 1; } else delete p.e; }
    S.pe.name = ($("#pe_name") || {}).value || S.pe.name; if ($("#pe_role")) S.pe.role = $("#pe_role").value;
    const y = ($(".sheet-b") || {}).scrollTop; renderPerson(); const b = $(".sheet-b"); if (b) b.scrollTop = y;
  }
});

/* ---------- joining with a person's code ---------- */
{ const _iu = inviteUrl; inviteUrl = function () { const b = bizList()[0] || {}; return "shopmate://join?d=" + b64u(JSON.stringify({ v: 1, l: link().url, b: b.name || "", o: settings().link.owner || undefined })); }; }
parseInvite = function (text) {
  const m = String(text || "").match(/shopmate:\/\/join\?d=([A-Za-z0-9_-]+)/); if (!m) return null;
  try { const j = JSON.parse(unb64u(m[1])); return /^https:\/\/script\.google\.com\//.test(j.l || "") ? j : null; } catch (e) { return null; }
};
{ const _cj = confirmJoin; confirmJoin = function (inv) {
  if (!inv.m) return _cj.apply(this, arguments);
  S.pendingInvite = inv;
  openSheet("joinOk", "Join " + (inv.b || "the business") + "?", '<div class="card stack"><p style="margin:0">Hi ' + esc(firstName(inv.n || "")) + ', this links ShopMate to <b>' + esc(inv.b || "the business") + "</b> with the access the owner chose for you.</p>" +
    '<ul class="hint" style="margin:0;padding-left:18px"><li>You\'ll only see the parts you were given.</li><li>Anything already in ShopMate on this phone is replaced by the shared records.</li><li>Your look, PIN and AI chats stay just on this phone.</li></ul></div>',
    '<button class="btn" type="button" data-act="close">Cancel</button><button class="btn pri" type="button" data-act="jnConfirm">Join</button>');
}; }
{ const _dj = doJoin; doJoin = async function () {
  const inv = S.pendingInvite; if (!inv) return;
  if (!inv.m) { if (inv.o) { settings().link.owner = inv.o; } return _dj.apply(this, arguments); }
  S.pendingInvite = null; closeSheet();
  const keep = { prefs: D().prefs, lock: D().lock };
  S.data = normalise(firstRun()); Object.assign(S.data, keep);
  D().memberLink = { url: inv.l, token: inv.m, biz: inv.b || "", name: inv.n || "" }; D().syncOn = true;
  try { localStorage.removeItem(SYNC_BASE_KEY); } catch (e) { }
  persist(); toast("Joining " + (inv.b || "the business") + "…");
  const r = await syncNow(false);
  if (r && r.ok) { D().setupNeeded = false; persist(); S.view = "invoices"; renderMain(); toast("Welcome, " + firstName(inv.n || "") + ". You're linked to " + (inv.b || "the business") + "."); }
  else if (!(r && r.removed)) { renderMain(); toast("Couldn't reach the shared records yet. Pull down to try again.", true); }
}; }
function memberRemoved() {
  D().syncOn = false; persist();
  openSheet("removed", "Access removed", '<div class="card stack"><p style="margin:0">The owner has removed your access to <b>' + esc((D().memberLink || {}).biz || "the business") + '</b>, so this phone no longer receives its records.</p><p class="hint" style="margin:0">You can erase the copy kept on this phone now.</p></div>',
    '<button class="btn" type="button" data-act="close">Not now</button><button class="btn danger" type="button" data-act="memErase">Erase from this phone</button>');
}
document.addEventListener("click", async e => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.act === "memErase" || t.dataset.act === "memLeave") {
    if (t.dataset.act === "memLeave" && !armed(t, "Tap again to leave and erase")) return;
    persist = () => { }; syncNow = async () => ({ ok: false });
    try { localStorage.clear(); } catch (er) { }
    if (NATIVE && !DESKTOP) { await nat("factoryReset", {}).catch(() => ({})); } else location.reload();
  }
});

/* ---------- on a linked person's phone: only what they were given ---------- */
const SHEET_SEC = { invEdit: "invoices", send: "invoices", pay: "invoices", inv: "invoices", repeat: "invoices", orderMsg: "invoices", rem: "invoices", newrem: "invoices", sched: "invoices",
  cust: "customers", takings: "takings", exp: "money", stockadj: "stock", supplier: "stock", order: "stock", worker: "staff", shift: "staff", roster: "staff",
  fentry: "food", daycheck: "food", flog: "food", maint: "food", maintdone: "food", ad: "marketing", adview: "marketing", bc: "marketing", bcd: "marketing", wapick: "marketing", recipe: "products", biz: "products" };
function applyMemberUi() {
  const m = memberNow(); document.body.classList.toggle("member", !!m);
  P_SECS.forEach(([k]) => { document.body.classList.toggle("no-" + k, !!m && !canSec(k)); document.body.classList.toggle("ro-" + k, !!m && canSec(k) && !canSec(k, true)); });
  if (!m && !featLimited()) return;
  if (!m && S.view === "customers" && !canSec("customers")) { S.view = "invoices"; setTimeout(renderMain, 0); }
  const money = canSec("money") || canSec("takings") || canSec("stock");
  document.querySelectorAll('.tab[data-tab="customers"]').forEach(b => b.hidden = !canSec("customers"));
  document.querySelectorAll('.tab[data-tab="reports"]').forEach(b => b.hidden = !money);
  document.querySelectorAll('[data-feat="customers"]').forEach(b => b.hidden = !canSec("customers"));
  document.querySelectorAll('[data-feat="reports"]').forEach(b => b.hidden = !money);
  const fab = $("#fab");
  if (fab && !fab.hidden) { const sec = { newInvoice: "invoices", newCustomer: "customers", newMaint: "food", newReminder: "invoices", newWorker: "staff", addShift: "staff", newExpense: "money" }[fab.dataset.act]; if (sec && !canSec(sec, true)) fab.hidden = true; }
  const rb = [...document.querySelectorAll("[data-reptab]")];
  if (rb.length) { rb.forEach(b => { if (!canSec(b.dataset.repallow)) b.remove(); });
    const left = [...document.querySelectorAll("[data-reptab]")];
    if (S.view === "reports" && !canSec(REP_ALLOW[S.rep.tab]) && left.length) { S.rep.tab = left[0].dataset.reptab; setTimeout(renderMain, 0); } }
  if (S.view === "invoices" && !canSec("invoices") && $("#main")) {
    const go = [["jobs", '<button class="btn" type="button" data-morego="jobs">🦺 Jobs &amp; sites</button>'], ["food", '<button class="btn" type="button" data-morego="reminders">🌡️ Food safety &amp; tasks</button>'], ["takings", '<button class="btn" type="button" data-act="goTakings">💵 Daily takings</button>'], ["stock", '<button class="btn" type="button" data-morego="orders">📦 Stock &amp; supplier orders</button>'],
      ["staff", '<button class="btn" type="button" data-morego="staff">🗓️ Roster &amp; staff</button>'], ["marketing", '<button class="btn" type="button" data-morego="marketing">📣 Marketing</button>'], ["products", '<button class="btn" type="button" data-morego="labels">🏷️ Label maker</button>'], ["money", '<button class="btn" type="button" data-tab="reports">📊 Reports</button>']];
    $("#main").innerHTML = '<div class="card stack"><h3>What you can do here</h3>' + go.filter(([k]) => canSec(k)).map(x => x[1]).join("") + "</div>";
  }
  if (m && !document.getElementById("memBar") && $("#main")) { const bar = document.createElement("div"); bar.id = "memBar"; bar.className = "banner"; bar.innerHTML = "<span>Linked to <b>" + esc((D().memberLink || {}).biz || "") + "</b> as " + esc(m.name || "") + (m.role ? " (" + esc(m.role) + ")" : "") + "</span>"; $("#main").prepend(bar); }
}
{ const _rm = renderMain; renderMain = function () { const r = _rm.apply(this, arguments); try { applyMemberUi(); } catch (e) { } return r; }; }
{ const _os = openSheet; openSheet = function (kind) {
  const r = _os.apply(this, arguments);
  const sec = SHEET_SEC[kind], el = $("#sheet");
  if (el) el.classList.toggle("ro", !!(memberNow() && sec && !canSec(sec, true)));
  if (el && memberNow() && sec && !canSec(sec, true)) { const b = el.querySelector(".sheet-b"); if (b && !b.querySelector(".ro-note")) b.insertAdjacentHTML("afterbegin", '<div class="banner ro-note"><span>View only: you can look but not change this.</span></div>'); }
  return r;
}; }
{ const _om = openMore; openMore = function () {
  const r = _om.apply(this, arguments); const mem = !!memberNow(); if (!mem && !featLimited()) { if (typeof featOn === "function" && !featOn("jobs")) document.querySelectorAll('[data-morego="jobs"]').forEach(b => b.remove()); return r; }
  const need = { staff: "staff", reminders: mem ? "food" : "", marketing: "marketing", orders: "stock", labels: "products", ordermsg: ["invoices", 1], importold: mem ? "" : ["invoices", 1], jobs: "jobs" };
  document.querySelectorAll("[data-morego]").forEach(b => { const v = b.dataset.morego, n = need[v];
    if (mem && (v === "share" || v === "importold")) b.remove(); else if (v === "labels" && !featOn("labels")) b.remove(); else if (Array.isArray(n) ? !canSec(n[0], true) : n && !canSec(n)) b.remove(); });
  return r;
}; }
{ const _vs = viewShop; viewShop = function () {
  if (!memberNow()) return _vs.apply(this, arguments);
  const keep = SET_SECS.slice(), ok = ["look", "lock", "print", "backup", "ai", "about", "reset"].concat(canSec("food", true) ? ["food"] : []).concat(canSec("products", true) ? ["biz"] : []);
  SET_SECS.length = 0; keep.filter(x => ok.includes(x[0])).forEach(x => SET_SECS.push(x));
  try { return _vs.apply(this, arguments); } finally { SET_SECS.length = 0; keep.forEach(x => SET_SECS.push(x)); }
}; }
{ const _sc = syncCard; syncCard = function () {
  const m = memberNow(); if (!m && !D().memberLink) return _sc.apply(this, arguments);
  const ml = D().memberLink || {};
  return '<div class="card stack" id="syncCard"><h3>Linked to ' + esc(ml.biz || "the business") + '</h3><p class="hint" style="margin:0">You\'re linked as <b>' + esc((m && m.name) || ml.name || "") + "</b>. " + esc(m ? permSummary(m.perms || {}) : "") + '</p><p class="hint" id="syncLine">Last synced: ' + esc(syncWhen()) + '</p><button class="btn" type="button" data-act="syncNow">Sync now</button><button class="btn danger" type="button" data-act="memLeave">Leave this business and erase it from this phone</button></div>';
}; }
function memberChanges() {
  const base = syncBase(), d = S.data, changed = {}, deleted = {}, maps = {};
  SYNC_COLLS.forEach(k => { const B = (base && base.c[k]) || {}, now = new Set();
    (d[k] || []).forEach(x => { if (!x || !x.id) return; now.add(x.id); if (B[x.id] !== recHash(x)) (changed[k] = changed[k] || []).push(x.id); });
    Object.keys(B).forEach(id => { if (!now.has(id)) (deleted[k] = deleted[k] || []).push(id); }); });
  SYNC_MAPS.forEach(k => { const B = (base && base.m[k]) || {}; Object.entries(d[k] || {}).forEach(([id, v]) => { if (B[id] !== recHash(v)) (maps[k] = maps[k] || {})[id] = v; }); });
  return { changed, deleted, maps };
}
setTimeout(() => { try { applyMemberUi(); } catch (e) { } }, 300);

/* ================= business type & features: each business ticks what it uses ================= */
var FEATS_READY = false; // the first screen can draw before this part has loaded
const FEATS = [
  ["invoices", "🧾", "Invoices", "Make and send invoices, payment reminders"],
  ["payments", "💳", "Online payments", "A card payment link on invoices. You set it up with your own provider"],
  ["customers", "👥", "Customers", "Customer details, usual orders, repeat orders"],
  ["takings", "💵", "Daily takings", "Till and EFTPOS totals each day"],
  ["money", "📊", "Expenses & profit", "Bills, profit, GST and tax reports"],
  ["stock", "📦", "Stock & supplier orders", "Stock counts, suppliers, ordering"],
  ["staff", "🗓️", "Staff, roster & wages", "Workers, shifts, timesheets, pay"],
  ["food", "🌡️", "Food safety logbook", "Fridge temperatures, cleaning, deliveries"],
  ["marketing", "📣", "Marketing", "Ads, Facebook and Instagram posts, group texts"],
  ["products", "🏷️", "Products, services & prices", "Price list, recipes, specials"],
  ["labels", "🖨️", "Label maker", "Product labels: ingredients, allergens, nutrition"]
];
const FEAT_KEYS = FEATS.map(f => f[0]);
// what each type of business usually needs (online payments always starts off: the owner switches it on and sets it up)
const FEAT_SETS = {
  maker: ["invoices", "customers", "takings", "money", "stock", "staff", "food", "marketing", "products", "labels"],
  cafe: ["takings", "money", "stock", "staff", "food", "marketing", "products"],
  grocery: ["takings", "money", "stock", "staff", "food", "marketing", "products", "labels"],
  retail: ["takings", "money", "stock", "staff", "marketing", "products", "labels"],
  trade: ["invoices", "customers", "money", "staff", "marketing", "products"],
  salon: ["customers", "takings", "money", "stock", "staff", "marketing", "products"],
  all: FEAT_KEYS.filter(k => k !== "payments")
};
["Painter", "Tiler", "Electrician", "Civil contractor", "Builder / renovations", "Cleaning", "Hair & beauty", "Retail shop"].forEach(k => { if (!BIZ_KINDS.includes(k)) BIZ_KINDS.splice(BIZ_KINDS.indexOf("Services / trades"), 0, k); });
const KIND_SET = { "Dairy / milk bar": "maker", "Bakery": "maker", "Butcher": "maker", "Market stall": "maker", "Café": "cafe", "Restaurant / takeaway": "cafe", "Food truck": "cafe",
  "Grocery / deli": "grocery", "Retail shop": "retail", "Other shop": "retail", "Painter": "trade", "Tiler": "trade", "Electrician": "trade", "Civil contractor": "trade", "Builder / renovations": "trade", "Cleaning": "trade", "Services / trades": "trade", "Hair & beauty": "salon" };
function featPreset(kind) { const on = FEAT_SETS[KIND_SET[kind] || "all"]; return Object.fromEntries(FEAT_KEYS.map(k => [k, on.includes(k)])); }
// businesses set up before this existed keep everything they had
function bizFeats(b) { if (!FEATS_READY) return {}; const f = b && b.features; if (!f) return Object.fromEntries(FEAT_KEYS.map(k => [k, k !== "jobs"])); return Object.fromEntries(FEAT_KEYS.map(k => [k, k === "payments" ? !!f[k] : f[k] !== false])); }
function bizFeatOn(b, k) { if (!FEATS_READY) return true; return !!bizFeats(b)[k]; }
function featScope() { const ab = activeBiz(); return ab ? [ab] : bizList(); }
function featOn(k) { if (!FEATS_READY) return true; return featScope().some(b => bizFeatOn(b, k)); }
function featLimited() { if (!FEATS_READY) return false; return FEAT_KEYS.some(k => k !== "payments" && !featOn(k)); }
// switched-off parts are closed for everyone, on top of what a linked person was given
{ const _cs = canSec; canSec = function (sec, edit) { return _cs(sec, edit) && (!FEAT_KEYS.includes(sec) || featOn(sec)); }; }

function featTicks(f, attr) {
  return '<div class="ftlist">' + FEATS.map(([k, em, t, sub]) => '<label class="ftrow"><input type="checkbox" ' + attr + '="' + k + '"' + (f[k] ? " checked" : "") + '><span class="ftem" aria-hidden="true">' + em + "</span><span><b>" + esc(t) + "</b><small>" + esc(sub) + "</small></span></label>").join("") + "</div>";
}
function kindSelect(kind, attr, id) {
  return '<div class="field"><label for="' + id + '">Type of business</label><select id="' + id + '" ' + attr + '><option value="">Choose…</option>' + BIZ_KINDS.map(k => "<option" + (kind === k ? " selected" : "") + ">" + esc(k) + "</option>").join("") + "</select></div>";
}
// business editor (new or existing business)
function featsEditHtml(d, attr, kattr) {
  if (!FEATS_READY) return "";
  if (!d.features && !d.id) d.features = featPreset(d.kind || "");
  const f = bizFeats(d), n = FEAT_KEYS.filter(k => f[k]).length;
  return '<div class="card stack"><h3>Type of business &amp; features</h3>' + kindSelect(d.kind || "", "data-" + kattr, "bk_kind") +
    '<details' + (d.id ? "" : " open") + '><summary class="hint" style="cursor:pointer">What this business uses: <b>' + n + " of " + FEATS.length + "</b> ticked. Tap to change.</summary>" +
    '<p class="hint">Unticked parts disappear from the app for this business. Tick them again any time; nothing is deleted.</p>' + featTicks(f, "data-" + attr) + "</details></div>";
}
// welcome screen
function wzFeatsHtml() {
  if (!FEATS_READY) return "";
  const w = S.wz || {}; if (!w.feats) w.feats = featPreset(w.kind || "");
  const n = FEAT_KEYS.filter(k => w.feats[k]).length;
  return '<details class="wzft"><summary class="hint" style="cursor:pointer">' + (w.kind ? "Set up for a <b>" + esc(w.kind) + "</b>: " : "") + "<b>" + n + " of " + FEATS.length + "</b> features ticked. Tap to choose.</summary>" +
    '<p class="hint">Untick anything you don\'t need. You can change this later in Settings → Business type &amp; features.</p>' + featTicks(w.feats, "data-wzft") + "</details>";
}
function wzFeatsSave(b, w) { b.features = Object.assign(featPreset(w.kind || ""), w.feats || {}); }
// Settings → Business type & features
function featsCard() {
  if (!FEATS_READY) return "";
  const list = bizList(); if (!S.ftBiz || !bizById(S.ftBiz)) S.ftBiz = (activeBiz() || list[0]).id;
  const b = bizById(S.ftBiz), f = bizFeats(b);
  const on = FEATS.filter(([k]) => f[k]), off = FEATS.filter(([k]) => !f[k]);
  return '<div class="card stack"><h3>Business type &amp; features</h3><p class="hint" style="margin:0">Choose what the app shows' + (list.length > 1 ? " for each business" : "") + '. Remove a part and it disappears from the menus; add it back from the list below any time. Nothing is deleted.</p>' +
    (list.length > 1 ? '<div class="chips">' + list.map(x => '<button class="chip" type="button" data-ftbiz="' + esc(x.id) + '" aria-pressed="' + (x.id === b.id) + '">' + esc(x.name || "Business") + "</button>").join("") + "</div>" : "") +
    kindSelect(b.kind || "", "data-ftkind", "ft_kind") +
    '<button class="btn sm" type="button" data-act="ftPreset">Tick what a ' + esc(b.kind || "business") + " usually needs</button>" +
    '<div class="ftlist">' + on.map(([k, em, t, sub]) => '<div class="ftrow" style="cursor:default"><span class="ftem" aria-hidden="true">' + em + '</span><span style="flex:1;min-width:0"><b>' + esc(t) + "</b><small>" + esc(sub) + '</small></span><button class="ftx" type="button" data-ftoff="' + k + '" aria-label="Remove ' + esc(t) + '">✕</button></div>').join("") + "</div>" +
    (off.length ? '<details class="ftadd"><summary class="btn sm" style="display:inline-flex">+ Add a feature</summary><div class="ftlist" style="margin-top:8px">' + off.map(([k, em, t, sub]) => '<button class="ftrow" type="button" data-fton="' + k + '"><span class="ftem" aria-hidden="true">' + em + "</span><span><b>" + esc(t) + "</b><small>" + esc(sub) + "</small></span></button>").join("") + "</div></details>" : "") +
    (f.payments ? '<div class="sub-card stack"><b>💳 Online payments</b><p class="hint" style="margin:0">' + (payLinkOf(b) ? "Your payment link is on every invoice and message." : "Set it up with your own provider (Stripe, Square, PayPal…): make a payment link there, then paste it in this business's bank details.") + '</p><button class="btn sm" type="button" data-edit-biz="' + esc(b.id) + '">' + (payLinkOf(b) ? "Change the payment link" : "Add your payment link") + "</button></div>" : "") +
    "</div>";
}
function setBizFeats(b, f) {
  if (!FEAT_KEYS.some(k => k !== "payments" && f[k])) { toast("Keep at least one part of the app ticked.", true); return false; }
  b.features = f; b.updatedAt = new Date().toISOString(); persist(); return true;
}
function refreshFeatsUi() { if (S.view === "shop" && S.setSec === "features") renderSettings(); try { applyMemberUi(); } catch (e) { } }
document.addEventListener("change", e => {
  const el = e.target; if (!el.dataset) return;
  if (el.dataset.ftk && S.ftBiz) { const b = bizById(S.ftBiz); const f = bizFeats(b); f[el.dataset.ftk] = el.checked; if (!setBizFeats(b, f)) el.checked = !el.checked; else { refreshFeatsUi(); if (el.dataset.ftk === "payments" && el.checked && !payLinkOf(b)) toast("Now add your payment link from your provider (Stripe, Square, PayPal…)."); } return; }
  if (el.matches("[data-ftkind]") && S.ftBiz) { const b = bizById(S.ftBiz); b.kind = el.value; b.updatedAt = new Date().toISOString(); persist(); refreshFeatsUi(); return; }
  if (el.dataset.bfeat && S.bd) { const f = bizFeats(S.bd); f[el.dataset.bfeat] = el.checked; if (!FEAT_KEYS.some(k => k !== "payments" && f[k])) { el.checked = true; return toast("Keep at least one part of the app ticked.", true); } S.bd.features = f; S.bdDirty = true; if (el.dataset.bfeat === "payments") renderBizSheet(); return; }
  if (el.matches("[data-bkind]") && S.bd) { S.bd.kind = el.value; S.bd.features = featPreset(el.value); S.bdDirty = true; renderBizSheet(); toast("Ticked what a " + (el.value || "business") + " usually needs. Change it below."); return; }
  if (el.dataset.wzft && S.wz) { S.wz.feats = S.wz.feats || featPreset(S.wz.kind || ""); S.wz.feats[el.dataset.wzft] = el.checked; const s = document.querySelector(".wzft summary"); if (s) { const keep = document.querySelector(".wzft").open; const box = $("#wzFeats"); if (box) { box.innerHTML = wzFeatsHtml(); const d2 = box.querySelector("details"); if (d2) d2.open = keep; } } return; }
  if (el.id === "wz_kind" && S.wz) { S.wz.kind = el.value; S.wz.feats = featPreset(el.value); const box = $("#wzFeats"); if (box) box.innerHTML = wzFeatsHtml(); }
});
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.ftbiz) { S.ftBiz = t.dataset.ftbiz; refreshFeatsUi(); return; }
  if (t.dataset.act === "ftPreset" && S.ftBiz) { const b = bizById(S.ftBiz); const f = featPreset(b.kind || ""); f.payments = bizFeatOn(b, "payments"); if (setBizFeats(b, f)) { refreshFeatsUi(); toast("Ticked what a " + (b.kind || "business") + " usually needs"); } }
  if (t.dataset.ftoff && S.ftBiz) { const b = bizById(S.ftBiz); const f = bizFeats(b); f[t.dataset.ftoff] = false; if (setBizFeats(b, f)) refreshFeatsUi(); return; }
  if (t.dataset.fton && S.ftBiz) { const b = bizById(S.ftBiz); const f = bizFeats(b); f[t.dataset.fton] = true; setBizFeats(b, f); refreshFeatsUi(); return; }
});
// Tasks: no Food safety tab when the logbook is switched off
{ const _vr = viewReminders; viewReminders = function () {
  if (!featOn("food") && S.remTab === "food") S.remTab = S.staffMode ? "maint" : "customers";
  let h = _vr.apply(this, arguments);
  if (!featOn("food")) h = h.replace(/<button type="button" data-remtab="food"[^>]*>Food safety<\/button>/, "");
  return h;
}; }
// Settings: hide settings for switched-off parts
{ const _vs2 = viewShop; viewShop = function () {
  if (memberNow()) return _vs2.apply(this, arguments);
  const hide = [].concat(featOn("food") ? [] : ["food"]).concat(featOn("invoices") ? [] : ["auto"]);
  if (!hide.length) return _vs2.apply(this, arguments);
  const keep = SET_SECS.slice(); for (let i = SET_SECS.length - 1; i >= 0; i--) if (hide.includes(SET_SECS[i][0])) SET_SECS.splice(i, 1);
  try { return _vs2.apply(this, arguments); } finally { SET_SECS.length = 0; keep.forEach(x => SET_SECS.push(x)); }
}; }
// the assistant only suggests what this business uses
{ const _ag = appGuide; appGuide = function () {
  const off = FEATS.filter(([k]) => !featOn(k)).map(x => x[2]);
  return _ag.apply(this, arguments) + (off.length ? "\nSWITCHED OFF in this app for this business (don't suggest these; if asked, say they can be ticked on in Settings → Business type & features): " + off.join(", ") + "." : "");
}; }
FEATS_READY = true;
if (D().setupNeeded) renderMain();
setTimeout(() => { try { applyMemberUi(); } catch (e) { } }, 350);

/* ================= Jobs & sites (trades): crew check, defects with photos, sign-off, private notes to the boss ================= */
FEATS.splice(FEATS.findIndex(f => f[0] === "staff") + 1, 0, ["jobs", "🦺", "Jobs & sites", "Crew check, defects with photos, sign-off, private notes to the boss"]);
FEAT_KEYS.splice(0, FEAT_KEYS.length, ...FEATS.map(f => f[0]));
FEAT_SETS.trade.push("jobs");
P_SECS.push(["jobs", "Jobs & sites", "Crew check, defects, sign-off, notes to the boss"]);
P_PRESETS.partner.perms.jobs = { v: 1, e: 1 };
P_PRESETS.supervisor = { label: "Supervisor", perms: { jobs: { v: 1, e: 1 }, products: { v: 1 } } };
Object.assign(SHEET_SEC, { jobs: "jobs", job: "jobs", defect: "jobs", signoff: "jobs", bnote: "jobs", bnotes: "jobs", bnoteview: "jobs" });
["jobs", "defects", "attendance", "bossNotes"].forEach(k => { if (!SYNC_COLLS.includes(k)) SYNC_COLLS.push(k); });
ICO.hat = '<path d="M3 17h18M5 17v-2a7 7 0 0 1 14 0v2M10 8.3V6h4v2.3"/>';
MORE.unshift(["jobs", "hat", "Jobs & sites", "Crew check, defects, sign-off, notes"]);
const JS = k => (S.data[k] = Array.isArray(S.data[k]) ? S.data[k] : []);
const jobById = id => JS("jobs").find(j => j.id === id);
const meName = () => (memberNow() ? memberNow().name : "Boss");
const isBoss = () => !memberNow();
const canJobs = edit => canSec("jobs", edit);
const jobsInView = () => JS("jobs").filter(j => S.data.activeBiz === "all" || j.bizId === S.data.activeBiz || (memberNow() && true));
function crewFor(bizId) {
  const src = memberNow() && !canSec("staff") ? (S.data.crew || []) : D().staff;
  return src.filter(w => w && w.bizId === bizId && w.active !== false);
}
function saveJobRec(coll, rec) {
  rec.updatedAt = new Date().toISOString();
  const arr = JS(coll), i = arr.findIndex(x => x.id === rec.id);
  if (i >= 0) arr[i] = rec; else arr.unshift(rec);
  persist(); if (syncOn()) scheduleSync(1500);
  setTimeout(uploadJobPhotos, 300);
}
function delJobRec(coll, id) { const arr = JS(coll), i = arr.findIndex(x => x.id === id); if (i >= 0) { arr.splice(i, 1); persist(); if (syncOn()) scheduleSync(1500); } }

/* ---------- photos: small preview in the records, the full photo in your Google Drive ---------- */
function phDb(op, key, val) {
  return new Promise(res => {
    let rq; try { rq = indexedDB.open("shopmate-photos", 1); } catch (e) { return res(null); }
    rq.onupgradeneeded = () => rq.result.createObjectStore("p");
    rq.onerror = () => res(null);
    rq.onsuccess = () => { const db = rq.result, tx = db.transaction("p", op === "get" ? "readonly" : "readwrite"), st = tx.objectStore("p"); const r = op === "get" ? st.get(key) : st.put(val, key); r.onsuccess = () => res(op === "get" ? r.result : true); r.onerror = () => res(null); tx.oncomplete = () => db.close(); };
  });
}
function shrinkImg(dataUrl, max, q) {
  return new Promise(res => { const im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", q)); }; im.onerror = () => res(""); im.src = dataUrl; });
}
async function addJobPhoto(cam) {
  const useCam = cam && window.GPNative && window.GPNative.pickCam && !DESKTOP;
  const r = await nat(useCam ? "pickCam" : "pickPhoto", {}); S.leftAt = 0;
  if (!r.ok || !r.dataUrl) { if (r.error && r.error !== "Cancelled") toast(r.error, true); return null; }
  const id = "ph" + uid(), full = await shrinkImg(r.dataUrl, 1400, .78), t = await shrinkImg(r.dataUrl, 220, .6);
  if (!t) { toast("That photo couldn't be opened", true); return null; }
  await phDb("put", id, full);
  return { id, t };
}
function allPhotoHolders() {
  const out = [];
  JS("defects").forEach(d => { out.push(["defects", d, d.photos]); out.push(["defects", d, d.fixPhotos]); });
  JS("bossNotes").forEach(n => out.push(["bossNotes", n, n.photos]));
  JS("jobs").forEach(j => (j.signoffs || []).forEach(s => out.push(["jobs", j, s.photos])));
  return out.filter(x => Array.isArray(x[2]) && x[2].length);
}
async function uploadJobPhotos() {
  if (S.phUp || !hasLink() || (memberNow() && !canJobs(true))) return; S.phUp = true;
  let changed = false;
  try {
    for (const [coll, rec, photos] of allPhotoHolders()) {
      for (const p of photos) {
        if (p.d) continue;
        const full = await phDb("get", p.id); if (!full) continue;
        const job = coll === "jobs" ? rec : jobById(rec.jobId) || {}, biz = bizById(rec.bizId) || curBiz();
        const r = await nat("gcall", { link: link(), body: { action: "photo", b64: full.split(",")[1], name: p.id, biz: biz.name || "Business", job: job.name || "Job" } });
        if (r.ok && r.id) { p.d = r.id; rec.updatedAt = new Date().toISOString(); changed = true; S.phOld = false; }
        else { if (/unknown action/i.test(r.error || "")) S.phOld = true; throw new Error(r.error || "upload"); }
      }
    }
  } catch (e) { } finally {
    S.phUp = false;
    if (changed) { persist(); if (syncOn()) scheduleSync(1000); }
  }
}
function photoStrip(photos, delAttr) {
  return '<div class="jphotos">' + (photos || []).map((p, i) => '<span class="jph"><img src="' + esc(p.t) + '" alt="Photo" data-jph="' + esc(p.id) + '" data-jphd="' + esc(p.d || "") + '">' + (delAttr ? '<button type="button" class="jphx" aria-label="Remove photo" ' + delAttr + '="' + i + '">✕</button>' : "") + "</span>").join("") + "</div>";
}
const photoBtns = (camAct, galAct) => '<div class="grid2"><button class="btn" type="button" data-act="' + camAct + '">📷 Take photo</button><button class="btn" type="button" data-act="' + galAct + '">🖼️ From gallery</button></div>';
async function openJobPhoto(id, d) {
  const box = document.createElement("div"); box.className = "jview"; box.innerHTML = '<div class="jview-in">Opening the photo…</div><button type="button" class="jview-x" aria-label="Close">✕</button>';
  box.onclick = e => { if (e.target === box || e.target.classList.contains("jview-x") || e.target.tagName === "IMG") box.remove(); };
  document.body.appendChild(box);
  let src = await phDb("get", id);
  if (!src && d && hasLink()) { const r = await nat("gcall", { link: link(), body: { action: "photoGet", id: d } }); if (r.ok && r.b64) { src = "data:image/jpeg;base64," + r.b64; phDb("put", id, src); } }
  const inn = box.querySelector(".jview-in"); if (!inn) return;
  if (src) inn.innerHTML = '<img src="' + src + '" alt="Photo">';
  else { const t = document.querySelector('[data-jph="' + id + '"]'); inn.innerHTML = (t ? '<img src="' + t.src + '" alt="Photo">' : "") + '<p>The full photo is in the Google Drive of the person who took it. It shows here once it has synced.</p>'; }
}

/* ---------- jobs list ---------- */
function openJobs() {
  const f = S.jbF || "active", all = jobsInView();
  const list = all.filter(j => f === "all" || (f === "done" ? j.status === "done" : j.status !== "done"));
  const openDef = id => JS("defects").filter(d => d.jobId === id && d.status !== "fixed").length;
  const notesNew = isBoss() ? JS("bossNotes").filter(n => !n.readAt).length : 0;
  const t = todayStr();
  let h = (S.phOld && isBoss() ? '<div class="banner"><span>Photos stay on this phone until you update your Google script (Settings → People &amp; access).</span></div>' : "") +
    (notesNew ? '<button class="row jnote-row" type="button" data-act="jbNotes"><span style="font-size:22px">🔒</span><div class="main"><div class="t">' + notesNew + " private note" + (notesNew === 1 ? "" : "s") + ' from your team</div><div class="sub">Only you can see these</div></div></button>' : "") +
    '<div class="chips">' + [["active", "Active"], ["done", "Finished"], ["all", "All"]].map(([k, l]) => '<button class="chip" type="button" data-jbf="' + k + '" aria-pressed="' + (f === k) + '">' + l + "</button>").join("") + "</div>";
  h += list.length ? '<div class="list">' + list.map(j => {
    const od = openDef(j.id), on = JS("attendance").filter(a => a.jobId === j.id && a.date === t && (a.status === "on" || a.status === "late")).length;
    return '<button class="row" type="button" data-job="' + esc(j.id) + '"><span style="font-size:22px">🦺</span><div class="main"><div class="t">' + esc(j.name || "Job") + '</div><div class="sub">' + esc([j.client, j.address].filter(Boolean).join(" · ") || "No address yet") + '</div><div class="sub">' +
      (j.status === "done" ? '<span class="pill p-paid">Finished</span> ' : j.status === "hold" ? '<span class="pill p-draft">On hold</span> ' : "") + (od ? '<span class="pill p-over">' + od + " open defect" + (od === 1 ? "" : "s") + "</span> " : "") + (on ? '<span class="pill p-due">' + on + " on site today</span>" : "") + "</div></div></button>";
  }).join("") + "</div>" : '<div class="card"><p class="hint" style="margin:0">' + (all.length ? "Nothing here." : canJobs(true) ? "No jobs yet. Add your first job or site: then your supervisor can check the crew, report defects with photos and sign off the work." : "No jobs shared with you yet.") + "</p></div>";
  openSheet("jobs", "Jobs & sites", h, (canJobs(true) ? '<button class="btn pri" type="button" data-act="jbNew">＋ New job</button>' : '<button class="btn" type="button" data-act="close">Close</button>'));
}

/* ---------- one job ---------- */
function openJob(id, tab) {
  if (id && !jobById(id)) return openJobs();
  S.jb = { id, tab: tab || (id ? (S.jb && S.jb.id === id ? S.jb.tab : "crew") : "info"), date: (S.jb && S.jb.date) || todayStr(), draft: id ? null : { id: null, bizId: curBiz().id, name: "", client: "", address: "", start: todayStr(), end: "", status: "active", notes: "", signoffs: [] } };
  renderJob();
}
function renderJob() {
  const keep = $(".sheet-b") ? $(".sheet-b").scrollTop : 0;
  const s = S.jb, j = s.id ? jobById(s.id) : s.draft; if (!j) return openJobs();
  const ed = canJobs(true), tab = s.id ? s.tab : "info";
  const odN = s.id ? JS("defects").filter(d => d.jobId === s.id && d.status !== "fixed").length : 0;
  const tabs = s.id ? '<div class="seg" role="group" aria-label="Job">' + [["crew", "Crew"], ["defects", "Defects" + (odN ? " · " + odN : "")], ["signoff", "Sign-off"], ["notes", "Notes"], ["info", "Details"]].map(([k, l]) => '<button type="button" data-jbtab="' + k + '" aria-pressed="' + (tab === k) + '">' + l + "</button>").join("") + "</div>" : "";
  let h = tabs, foot = '<button class="btn" type="button" data-act="jbBack">‹ Jobs</button>';
  if (tab === "info") {
    const f = (k, l, type, ph) => '<div class="field"><label for="jf_' + k + '">' + l + '</label><input id="jf_' + k + '" data-jf="' + k + '" type="' + (type || "text") + '" value="' + esc(j[k] || "") + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : "") + (ed ? "" : " readonly") + "></div>";
    h += '<div class="card stack">' + f("name", "Job or site name", "text", "e.g. 14 Smith St bathrooms") + f("client", "Client or builder", "text", "e.g. ABC Builders") + f("address", "Site address", "text", "Street, suburb") +
      '<div class="grid2">' + f("start", "Start", "date") + f("end", "Finish (planned)", "date") + "</div>" +
      '<div class="field"><label for="jf_status">Status</label><select id="jf_status" data-jf="status"' + (ed ? "" : " disabled") + ">" + [["active", "Active"], ["hold", "On hold"], ["done", "Finished"]].map(([v, l]) => '<option value="' + v + '"' + (j.status === v ? " selected" : "") + ">" + l + "</option>").join("") + "</select></div>" +
      (bizList().length > 1 && !s.id ? '<div class="field"><label for="jf_biz">Business</label><select id="jf_biz" data-jf="bizId">' + bizList().filter(b => bizFeatOn(b, "jobs")).map(b => '<option value="' + esc(b.id) + '"' + (j.bizId === b.id ? " selected" : "") + ">" + esc(b.name) + "</option>").join("") + "</select></div>" : "") +
      '<div class="field"><label for="jf_notes">Notes for the team (scope, access, parking…)</label><textarea id="jf_notes" data-jf="notes" style="min-height:80px"' + (ed ? "" : " readonly") + ">" + esc(j.notes || "") + "</textarea></div>" +
      (j.address ? '<button class="btn sm" type="button" data-act="jbMap">📍 Open the address in Maps</button>' : "") + "</div>";
    if (ed) foot += (s.id && isBoss() ? '<button class="btn danger" type="button" data-act="jbDel">Delete</button>' : "") + '<button class="btn pri" type="button" data-act="jbSave">' + (s.id ? "Save" : "Add job") + "</button>";
  } else if (tab === "crew") {
    const crew = crewFor(j.bizId), day = s.date, att = JS("attendance").filter(a => a.jobId === j.id && a.date === day);
    const st = { on: ["✅", "On site"], late: ["⏰", "Late"], left: ["🚪", "Left early"], absent: ["❌", "No show"] };
    const cnt = k => att.filter(a => a.status === k).length;
    h += '<div class="card stack"><div class="field"><label for="jb_date">Day</label><input id="jb_date" type="date" data-jbdate value="' + esc(day) + '"></div>' +
      '<p class="hint" style="margin:0">' + (att.length ? Object.entries(st).filter(([k]) => cnt(k)).map(([k, v]) => v[0] + " " + cnt(k) + " " + v[1].toLowerCase()).join(" · ") : "Tap how each person is going today.") + "</p></div>";
    h += crew.length ? '<div class="list">' + crew.map(w => {
      const a = att.find(x => x.staffId === w.id) || {};
      return '<div class="card stack jcrew"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>' + esc(w.name || "Worker") + "</b>" + (a.status ? '<span class="hint" style="margin:0">' + st[a.status][0] + " " + st[a.status][1] + (a.time ? " · " + esc(a.time) : "") + "</span>" : "") + "</div>" +
        (ed ? '<div class="jatt">' + Object.entries(st).map(([k, v]) => '<button type="button" data-att="' + k + '" data-w="' + esc(w.id) + '" aria-pressed="' + (a.status === k) + '">' + v[0] + " " + v[1] + "</button>").join("") + "</div>" +
          (a.status ? '<input data-attnote="' + esc(w.id) + '" placeholder="Note (optional), e.g. left 1:30pm, sick" value="' + esc(a.note || "") + '">' : "") : (a.note ? '<p class="hint" style="margin:0">' + esc(a.note) + "</p>" : "")) + "</div>";
    }).join("") + "</div>" : '<div class="card"><p class="hint" style="margin:0">' + (isBoss() ? "Add your workers in More → Staff &amp; roster first, then they show here." : "The boss hasn't added any workers yet.") + "</p></div>";
  } else if (tab === "defects") {
    const ds = JS("defects").filter(d => d.jobId === j.id).sort((a, b) => (a.status === "fixed") - (b.status === "fixed") || (b.at || "").localeCompare(a.at || ""));
    h += ds.length ? '<div class="list">' + ds.map(d => '<button class="row" type="button" data-defect="' + esc(d.id) + '">' + ((d.photos || [])[0] ? '<img class="jthumb" src="' + esc(d.photos[0].t) + '" alt="">' : '<span style="font-size:22px">⚠️</span>') + '<div class="main"><div class="t">' + esc(d.title || "Defect") + '</div><div class="sub">' + esc([d.area, d.by, d.at ? niceDT(d.at) : ""].filter(Boolean).join(" · ")) + '</div></div><span class="pill ' + (d.status === "fixed" ? "p-paid" : "p-over") + '">' + (d.status === "fixed" ? "Fixed" : "Open") + "</span></button>").join("") + "</div>" : '<div class="card"><p class="hint" style="margin:0">No defects reported. 👍</p></div>';
    if (ed) foot += '<button class="btn pri" type="button" data-act="jbDefect">＋ Report a defect</button>';
  } else if (tab === "signoff") {
    const so = (j.signoffs || []).slice().sort((a, b) => (b.at || "").localeCompare(a.at || ""));
    h += '<div class="card"><p style="margin:0">' + (j.status === "done" ? "✅ <b>Finished</b>" + (j.doneBy ? " · signed off by " + esc(j.doneBy) : "") : "Job in progress") + "</p></div>";
    h += so.length ? '<div class="list">' + so.map(x => '<div class="card stack"><b>' + (x.whole ? "✅ Whole job finished" : "✔️ " + esc(x.area || "Work signed off")) + '</b><span class="hint" style="margin:0">' + esc(x.by || "") + " · " + esc(niceDT(x.at)) + "</span>" + (x.note ? "<p style=\"margin:0\">" + esc(x.note) + "</p>" : "") + photoStrip(x.photos) + "</div>").join("") + "</div>" : '<div class="card"><p class="hint" style="margin:0">Nothing signed off yet. When an area or the whole job is finished, sign it off here with photos.</p></div>';
    if (ed) foot += (j.status === "done" && isBoss() ? '<button class="btn" type="button" data-act="jbReopen">Reopen</button>' : "") + '<button class="btn pri" type="button" data-act="jbSignoff">✅ Sign off work</button>';
  } else if (tab === "notes") {
    const ns = JS("bossNotes").filter(n => n.jobId === j.id).sort((a, b) => (!!a.readAt - !!b.readAt) || (b.at || "").localeCompare(a.at || ""));
    if (isBoss()) h += '<div class="card"><p class="hint" style="margin:0">🔒 Private notes your team sent you about this job. Only you can see them.</p></div>' + (ns.length ? '<div class="list">' + ns.map(noteRow).join("") + "</div>" : '<div class="card"><p class="hint" style="margin:0">No private notes.</p></div>');
    else h += '<div class="card"><p class="hint" style="margin:0">🔒 Send the boss a private note, for example about safety or someone\'s behaviour. Only the boss sees it.</p></div>' + (ns.length ? '<div class="list">' + ns.map(n => '<div class="row" style="cursor:default"><div class="main"><div class="t">' + esc(n.text || "") + '</div><div class="sub">' + esc(niceDT(n.at)) + " · " + (n.readAt ? "Read by the boss" : "Sent") + (n.vanish ? " · disappears once read" : "") + "</div></div></div>").join("") + "</div>" : "");
    if (!isBoss() && ed) foot += '<button class="btn pri" type="button" data-act="jbNote">🔒 Private note to the boss</button>';
  }
  openSheet("job", s.id ? (j.name || "Job") : "New job", h, foot);
  const sb = $(".sheet-b"); if (sb) sb.scrollTop = keep;
}
const noteRow = n => '<button class="row" type="button" data-bnote="' + esc(n.id) + '"><span style="font-size:20px">' + (n.readAt ? "📭" : "📩") + '</span><div class="main"><div class="t">' + (n.readAt ? "" : "<b>New · </b>") + esc(n.by || "Team") + '</div><div class="sub">' + esc((jobById(n.jobId) || {}).name || "") + " · " + esc(niceDT(n.at)) + "</div></div></button>";
function saveJob() {
  const s = S.jb, j = clone(s.id ? jobById(s.id) : s.draft);
  document.querySelectorAll("[data-jf]").forEach(el => { j[el.dataset.jf] = el.value; });
  j.name = String(j.name || "").trim(); if (!j.name) return toast("Give the job a name, e.g. the site address.", true);
  if (!j.id) { j.id = "job" + uid(); j.createdAt = new Date().toISOString(); j.by = meName(); }
  if (j.status === "done" && !j.doneAt) { j.doneAt = new Date().toISOString(); j.doneBy = meName(); }
  saveJobRec("jobs", j); toast(s.id ? "Saved" : "Job added");
  S.jb = { id: j.id, tab: s.id ? "info" : "crew", date: todayStr() }; renderJob();
}
function setAttendance(staffId, status) {
  const s = S.jb, j = jobById(s.id), id = "at-" + j.id + "-" + s.date + "-" + staffId;
  const old = JS("attendance").find(a => a.id === id);
  const w = crewFor(j.bizId).find(x => x.id === staffId) || {};
  if (old && old.status === status) { delJobRec("attendance", id); return renderJob(); }
  saveJobRec("attendance", Object.assign({}, old || {}, { id, bizId: j.bizId, jobId: j.id, date: s.date, staffId, name: w.name || "", status, time: s.date === todayStr() ? nowHM() : (old && old.time) || "", by: meName() }));
  renderJob();
}

/* ---------- defects ---------- */
function openDefect(id) {
  const old = id ? JS("defects").find(d => d.id === id) : null;
  S.df = old ? clone(old) : { id: null, bizId: jobById(S.jb.id).bizId, jobId: S.jb.id, title: "", area: "", note: "", photos: [], status: "open" };
  renderDefect();
}
function renderDefect() {
  const d = S.df, ed = canJobs(true), mine = isBoss() || d.by === meName() || !d.id;
  const f = (k, l, ph) => '<div class="field"><label for="df_' + k + '">' + l + '</label><input id="df_' + k + '" data-df="' + k + '" value="' + esc(d[k] || "") + '" placeholder="' + esc(ph) + '"' + (ed ? "" : " readonly") + "></div>";
  let h = '<div class="card stack">' + f("title", "What's wrong", "e.g. Cracked tile, paint run, gap in grout") + f("area", "Where", "e.g. Ensuite floor, near the door") +
    '<div class="field"><label for="df_note">Details</label><textarea id="df_note" data-df="note" style="min-height:70px"' + (ed ? "" : " readonly") + ">" + esc(d.note || "") + "</textarea></div>" +
    '<div class="lbl">Photos</div>' + photoStrip(d.photos, ed ? "data-dfdel" : "") + (ed ? photoBtns("dfCam", "dfGal") : "") + "</div>";
  if (d.id) h += '<div class="card stack"><b>' + (d.status === "fixed" ? "✅ Fixed" + (d.fixedBy ? " by " + esc(d.fixedBy) : "") + (d.fixedAt ? " · " + esc(niceDT(d.fixedAt)) : "") : "⚠️ Still open") + "</b>" +
    (d.status === "fixed" ? (d.fixNote ? "<p style=\"margin:0\">" + esc(d.fixNote) + "</p>" : "") + photoStrip(d.fixPhotos) : (ed ? '<div class="field"><label for="df_fixNote">How it was fixed (optional)</label><input id="df_fixNote" data-df="fixNote" value="' + esc(d.fixNote || "") + '"></div>' + photoStrip(d.fixPhotos, "data-dffixdel") + photoBtns("dfFixCam", "dfFixGal") + '<button class="btn" type="button" data-act="dfFixed">✅ Mark as fixed</button>' : "")) + "</div>";
  if (d.by) h += '<p class="hint">Reported by ' + esc(d.by) + (d.at ? " · " + esc(niceDT(d.at)) : "") + "</p>";
  const foot = '<button class="btn" type="button" data-act="jbBackJob">‹ Back</button>' + (d.id && ed && mine ? '<button class="btn danger" type="button" data-act="dfDel">Delete</button>' : "") + (ed ? '<button class="btn pri" type="button" data-act="dfSave">' + (d.id ? "Save" : "Report it") + "</button>" : "");
  openSheet("defect", d.id ? "Defect" : "Report a defect", h, foot);
}
function readDf() { document.querySelectorAll("[data-df]").forEach(el => { S.df[el.dataset.df] = el.value; }); }
function saveDefect(fixed) {
  readDf(); const d = clone(S.df);
  d.title = String(d.title || "").trim(); if (!d.title) return toast("Say what's wrong, e.g. cracked tile.", true);
  if (!d.id) { d.id = "df" + uid(); d.at = new Date().toISOString(); d.by = meName(); }
  if (fixed) { d.status = "fixed"; d.fixedAt = new Date().toISOString(); d.fixedBy = meName(); }
  saveJobRec("defects", d); toast(fixed ? "Marked as fixed" : "Defect saved");
  S.df = null; S.jb.tab = "defects"; renderJob();
}

/* ---------- sign-off ---------- */
function openSignoff() { S.so = { area: "", note: "", whole: false, photos: [] }; renderSignoff(); }
function renderSignoff() {
  const x = S.so;
  openSheet("signoff", "Sign off work", '<div class="card stack"><div class="field"><label for="so_area">What\'s finished</label><input id="so_area" data-so="area" value="' + esc(x.area) + '" placeholder="e.g. Level 1 bathrooms, kitchen splashback"></div>' +
    '<div class="field"><label for="so_note">Note (optional)</label><textarea id="so_note" data-so="note" style="min-height:70px">' + esc(x.note) + "</textarea></div>" +
    '<label class="toggle"><input type="checkbox" data-so="whole"' + (x.whole ? " checked" : "") + "> The whole job is finished</label>" +
    '<div class="lbl">Photos of the finished work</div>' + photoStrip(x.photos, "data-sodel") + photoBtns("soCam", "soGal") + "</div>" +
    '<p class="hint">Signed off by ' + esc(meName()) + ", today.</p>",
    '<button class="btn" type="button" data-act="jbBackJob">‹ Back</button><button class="btn pri" type="button" data-act="soSave">✅ Sign off</button>');
}
function readSo() { document.querySelectorAll("[data-so]").forEach(el => { S.so[el.dataset.so] = el.type === "checkbox" ? el.checked : el.value; }); }
function saveSignoff() {
  readSo(); const x = S.so, j = clone(jobById(S.jb.id));
  if (!x.whole && !String(x.area).trim()) return toast("Say what's finished, or tick 'The whole job is finished'.", true);
  j.signoffs = (j.signoffs || []).concat([{ id: "so" + uid(), area: String(x.area).trim(), note: x.note, whole: !!x.whole, photos: x.photos, by: meName(), at: new Date().toISOString() }]);
  if (x.whole) { j.status = "done"; j.doneAt = new Date().toISOString(); j.doneBy = meName(); }
  saveJobRec("jobs", j); toast(x.whole ? "Job signed off as finished" : "Signed off");
  S.so = null; S.jb.tab = "signoff"; renderJob();
}

/* ---------- private notes to the boss ---------- */
function openNote() { S.bn = { text: "", photos: [], vanish: true }; renderNote(); }
function renderNote() {
  const x = S.bn;
  openSheet("bnote", "Private note to the boss", '<div class="card stack"><p class="hint" style="margin:0">🔒 Only the boss sees this. The rest of the team doesn\'t.</p><div class="field"><label for="bn_text">Note</label><textarea id="bn_text" data-bn="text" style="min-height:110px" placeholder="e.g. Adam was smoking on site and not wearing his PPE.">' + esc(x.text) + "</textarea></div>" +
    '<div class="lbl">Photo (optional)</div>' + photoStrip(x.photos, "data-bndel") + photoBtns("bnCam", "bnGal") +
    '<label class="toggle"><input type="checkbox" data-bn="vanish"' + (x.vanish ? " checked" : "") + "> Delete it after the boss reads it</label></div>",
    '<button class="btn" type="button" data-act="jbBackJob">‹ Back</button><button class="btn pri" type="button" data-act="bnSend">Send privately</button>');
}
function readBn() { document.querySelectorAll("[data-bn]").forEach(el => { S.bn[el.dataset.bn] = el.type === "checkbox" ? el.checked : el.value; }); }
function sendNote() {
  readBn(); const x = S.bn; if (!String(x.text).trim()) return toast("Write the note first.", true);
  const j = jobById(S.jb.id);
  saveJobRec("bossNotes", { id: "bn" + uid(), bizId: j.bizId, jobId: j.id, text: String(x.text).trim(), photos: x.photos, vanish: !!x.vanish, by: meName(), byToken: (D().memberLink || {}).token || "", at: new Date().toISOString() });
  toast("Sent privately to the boss"); S.bn = null; S.jb.tab = "notes"; renderJob();
}
function openBossNotes() {
  const ns = JS("bossNotes").slice().sort((a, b) => (!!a.readAt - !!b.readAt) || (b.at || "").localeCompare(a.at || ""));
  S.bnBack = "jobs"; S.jb = null;
  openSheet("bnotes", "Private notes", '<div class="card"><p class="hint" style="margin:0">🔒 Notes your team sent only to you.</p></div>' + (ns.length ? '<div class="list">' + ns.map(noteRow).join("") + "</div>" : '<div class="card"><p class="hint" style="margin:0">No private notes.</p></div>'), '<button class="btn" type="button" data-act="jbBack">‹ Jobs</button>');
}
function viewBossNote(id) {
  const n = JS("bossNotes").find(x => x.id === id); if (!n) return;
  if (!n.readAt) { n.readAt = new Date().toISOString(); n.updatedAt = n.readAt; persist(); if (syncOn()) scheduleSync(1500); }
  S.vanishId = n.vanish ? n.id : null; S.noteId = n.id; if (S.sheet && S.sheet.kind === "job") S.bnBack = "job";
  openSheet("bnoteview", "Private note", '<div class="card stack"><b>From ' + esc(n.by || "the team") + '</b><span class="hint" style="margin:0">' + esc((jobById(n.jobId) || {}).name || "") + " · " + esc(niceDT(n.at)) + '</span><p style="margin:0;white-space:pre-wrap">' + esc(n.text) + "</p>" + photoStrip(n.photos) + "</div>" +
    (n.vanish ? '<p class="hint">This note disappears when you close it.</p>' : ""), '<button class="btn" type="button" data-act="bnClose">' + (n.vanish ? "Done (delete it)" : "Done") + "</button>" + (n.vanish ? "" : '<button class="btn danger" type="button" data-act="bnDel">Delete</button>'));
}
function finishVanish() { if (S.vanishId) { const id = S.vanishId; S.vanishId = null; delJobRec("bossNotes", id); } }
{ const _cs2 = closeSheet; closeSheet = function () { finishVanish(); return _cs2.apply(this, arguments); }; }
{ const _os2 = openSheet; openSheet = function (kind) { if (kind !== "bnoteview") finishVanish(); return _os2.apply(this, arguments); }; }

/* ---------- taps ---------- */
async function addPhotoTo(target, cam) {
  const p = await addJobPhoto(cam); if (!p) return;
  if (target === "df") { readDf(); S.df.photos = (S.df.photos || []).concat([p]); renderDefect(); }
  else if (target === "dffix") { readDf(); S.df.fixPhotos = (S.df.fixPhotos || []).concat([p]); renderDefect(); }
  else if (target === "so") { readSo(); S.so.photos.push(p); renderSignoff(); }
  else if (target === "bn") { readBn(); S.bn.photos.push(p); renderNote(); }
}
document.addEventListener("click", e => {
  const img = e.target.closest("[data-jph]"); if (img) { openJobPhoto(img.dataset.jph, img.dataset.jphd); return; }
  const t = e.target.closest("button"); if (!t) return; const ds = t.dataset;
  if (ds.jbf) { S.jbF = ds.jbf; openJobs(); return; }
  if (ds.job) { openJob(ds.job); return; }
  if (ds.jbtab) { S.jb.tab = ds.jbtab; renderJob(); return; }
  if (ds.att) { setAttendance(ds.w, ds.att); return; }
  if (ds.defect) { openDefect(ds.defect); return; }
  if (ds.bnote) { viewBossNote(ds.bnote); return; }
  if (ds.dfdel != null) { readDf(); S.df.photos.splice(+ds.dfdel, 1); renderDefect(); return; }
  if (ds.dffixdel != null) { readDf(); S.df.fixPhotos.splice(+ds.dffixdel, 1); renderDefect(); return; }
  if (ds.sodel != null) { readSo(); S.so.photos.splice(+ds.sodel, 1); renderSignoff(); return; }
  if (ds.bndel != null) { readBn(); S.bn.photos.splice(+ds.bndel, 1); renderNote(); return; }
  switch (ds.act) {
    case "jbNew": openJob(null); break;
    case "jbBack": S.jb = null; openJobs(); break;
    case "jbBackJob": renderJob(); break;
    case "jbSave": saveJob(); break;
    case "jbDel": if (t.dataset.sure) { const id = S.jb.id; delJobRec("jobs", id); ["defects", "attendance"].forEach(k => JS(k).filter(x => x.jobId === id).forEach(x => delJobRec(k, x.id))); S.jb = null; openJobs(); toast("Job deleted"); } else { t.dataset.sure = "1"; t.textContent = "Tap again to delete"; } break;
    case "jbMap": { const a = (jobById(S.jb.id) || {}).address; if (a) { const u = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(a); try { window.GPNative.openUrl(u); } catch (er) { window.open(u); } } break; }
    case "jbReopen": { const j = clone(jobById(S.jb.id)); j.status = "active"; delete j.doneAt; delete j.doneBy; saveJobRec("jobs", j); renderJob(); break; }
    case "jbDefect": openDefect(null); break;
    case "dfSave": saveDefect(false); break;
    case "dfFixed": saveDefect(true); break;
    case "dfDel": if (t.dataset.sure) { delJobRec("defects", S.df.id); S.df = null; S.jb.tab = "defects"; renderJob(); } else { t.dataset.sure = "1"; t.textContent = "Tap again to delete"; } break;
    case "dfCam": addPhotoTo("df", true); break; case "dfGal": addPhotoTo("df", false); break;
    case "dfFixCam": addPhotoTo("dffix", true); break; case "dfFixGal": addPhotoTo("dffix", false); break;
    case "jbSignoff": openSignoff(); break;
    case "soSave": saveSignoff(); break;
    case "soCam": addPhotoTo("so", true); break; case "soGal": addPhotoTo("so", false); break;
    case "jbNote": openNote(); break;
    case "bnSend": sendNote(); break;
    case "bnCam": addPhotoTo("bn", true); break; case "bnGal": addPhotoTo("bn", false); break;
    case "jbNotes": openBossNotes(); break;
    case "bnClose": { const back = S.bnBack; S.bnBack = null; finishVanish(); if (S.jb && S.jb.id && back !== "jobs") { S.jb.tab = "notes"; renderJob(); } else openBossNotes(); break; }
    case "bnDel": { if (S.noteId) delJobRec("bossNotes", S.noteId); S.vanishId = null; toast("Note deleted"); const back = S.bnBack; S.bnBack = null; if (S.jb && S.jb.id && back !== "jobs") { S.jb.tab = "notes"; renderJob(); } else openBossNotes(); break; }
  }
});
document.addEventListener("change", e => {
  const el = e.target;
  if (el.matches("[data-jbdate]") && S.jb) { S.jb.date = el.value || todayStr(); renderJob(); return; }
  if (el.dataset && el.dataset.attnote && S.jb) { const j = jobById(S.jb.id), id = "at-" + j.id + "-" + S.jb.date + "-" + el.dataset.attnote, a = JS("attendance").find(x => x.id === id); if (a) { const c = clone(a); c.note = el.value; saveJobRec("attendance", c); } }
});
// back: photo viewer, then the job's own screens, then the job, then the list
{ const _b = window.onBack; window.onBack = () => {
  const v = document.querySelector(".jview"); if (v) { v.remove(); return true; }
  const k = S.sheet && S.sheet.kind;
  if (k === "defect" || k === "signoff" || k === "bnote") { S.df = S.so = S.bn = null; renderJob(); return true; }
  if (k === "bnoteview") { finishVanish(); if (S.bnBack === "jobs" || !S.jb || !S.jb.id) { S.bnBack = null; openBossNotes(); } else { S.jb.tab = "notes"; renderJob(); } return true; }
  if (k === "job" || k === "bnotes") { S.jb = null; openJobs(); return true; }
  return _b();
}; }
// home: a heads-up for the boss
{ const _rm2 = renderMain; renderMain = function () {
  const r = _rm2.apply(this, arguments);
  try {
    if (isBoss() && S.view === "invoices" && !D().setupNeeded && featOn("jobs") && $("#main") && !$("#jbHome")) {
      const nn = JS("bossNotes").filter(n => !n.readAt).length, od = JS("defects").filter(d => d.status !== "fixed" && jobsInView().some(j => j.id === d.jobId && j.status !== "done")).length;
      if (nn || od) $("#main").insertAdjacentHTML("afterbegin", '<button class="row" id="jbHome" type="button" data-act="jbOpen" style="margin-bottom:12px"><span style="font-size:22px">🦺</span><div class="main"><div class="t">Jobs &amp; sites</div><div class="sub">' + [nn ? "🔒 " + nn + " private note" + (nn === 1 ? "" : "s") : "", od ? "⚠️ " + od + " open defect" + (od === 1 ? "" : "s") : ""].filter(Boolean).join(" · ") + "</div></div></button>");
    }
  } catch (e) { }
  return r;
}; }
document.addEventListener("click", e => { const t = e.target.closest('[data-act="jbOpen"]'); if (t) openJobs(); });
setTimeout(() => { try { if (!D().setupNeeded) renderMain(); uploadJobPhotos(); } catch (e) { } }, 400);

/* ================= delete a business (and everything under it), with a clear confirmation ================= */
const BIZ_COLLS = ["invoices", "staff", "expenses", "maint", "foodLog", "takings", "stockLog", "suppliers", "orders", "ads", "broadcasts", "waGroups", "jobs", "defects", "attendance", "bossNotes"];
function bizFootprint(id) {
  const d = D(), inv = new Set((d.invoices || []).filter(x => x.bizId === id).map(x => x.id)), staff = new Set((d.staff || []).filter(x => x.bizId === id).map(x => x.id));
  const otherCust = new Set((d.invoices || []).filter(x => x.bizId !== id).map(x => x.customerId));
  const cust = (d.customers || []).filter(c => c.bizId === id || (!c.bizId && !otherCust.has(c.id) && (d.invoices || []).some(x => x.customerId === c.id && inv.has(x.id))));
  const n = {}; BIZ_COLLS.forEach(k => { n[k] = (d[k] || []).filter(x => x && x.bizId === id).length; });
  n.customers = cust.length; n.reminders = (d.reminders || []).filter(r => inv.has(r.invoiceId)).length;
  n.shifts = (d.shifts || []).filter(s => staff.has(s.staffId)).length; n.wagePaid = (d.wagePaid || []).filter(s => staff.has(s.staffId)).length;
  return { n, inv, staff, cust: new Set(cust.map(c => c.id)) };
}
function openDelBiz(id) {
  const b = bizById(id); if (!b) return;
  if (bizList().length < 2) { toast("This is your only business. To start again from scratch, use Settings → Reset app.", true); return; }
  const f = bizFootprint(id), n = f.n, real = (D().invoices || []).filter(i => i.bizId === id && !i.sample).length;
  const L = [[real, "invoice"], [n.customers, "customer"], [n.staff, "worker"], [n.shifts, "shift"], [n.expenses, "expense"], [n.takings, "day of takings"], [n.foodLog, "logbook entry", "logbook entries"], [n.maint, "maintenance job"], [n.suppliers, "supplier"], [n.orders, "supplier order"], [n.ads, "ad"], [n.jobs, "job"], [n.defects, "defect"]].filter(x => x[0]);
  S.delBiz = id;
  openSheet("delBiz", "Delete " + (b.name || "business") + "?", '<div class="card stack"><p style="margin:0">This permanently deletes <b>' + esc(b.name || "this business") + "</b> from this " + deviceName() + (syncOn() ? " and from your other linked devices" : "") + ".</p>" +
    (L.length ? '<div class="lbl">Also deleted</div><ul class="hint" style="margin:0;padding-left:18px">' + L.map(([c, w, pl]) => "<li>" + c + " " + (c === 1 ? w : (pl || w + "s")) + "</li>").join("") + "</ul>" : '<p class="hint" style="margin:0">Nothing else is recorded under it.</p>') +
    '<p class="hint" style="margin:0">Its labels and products go too. Your other businesses aren\'t touched.' + (real ? " Tip: back up first (Settings → Backup, restore &amp; sync) if you might need these invoices for tax." : "") + "</p>" +
    '<div class="field"><label for="delbiz_t">Type <b>DELETE</b> to confirm</label><input id="delbiz_t" autocomplete="off" autocapitalize="characters" placeholder="DELETE"></div></div>',
    '<button class="btn" type="button" data-act="delBizBack">Cancel</button><button class="btn danger" type="button" data-act="delBizGo">Delete business</button>');
}
function doDelBiz() {
  const id = S.delBiz, b = bizById(id); if (!b) return;
  if (String(($("#delbiz_t") || {}).value || "").trim().toUpperCase() !== "DELETE") { toast("Type DELETE to confirm.", true); return; }
  const f = bizFootprint(id), d = D();
  // which label set belongs to it (Golden Product / the first business keep the original one)
  try { const list = bizList(), legacy = list.find(x => /golden\s*product/i.test(x.name || "")) || list[0]; localStorage.removeItem(legacy && legacy.id === id ? "gp-label-maker-v1" : "gp-label-maker-v1:" + id); } catch (e) { }
  BIZ_COLLS.forEach(k => { if (Array.isArray(d[k])) d[k] = d[k].filter(x => !x || x.bizId !== id); });
  d.customers = (d.customers || []).filter(c => !f.cust.has(c.id));
  const remIds = (d.reminders || []).filter(r => f.inv.has(r.invoiceId)).map(r => r.id);
  d.reminders = (d.reminders || []).filter(r => !f.inv.has(r.invoiceId));
  d.shifts = (d.shifts || []).filter(s => !f.staff.has(s.staffId)); d.wagePaid = (d.wagePaid || []).filter(s => !f.staff.has(s.staffId));
  try { if (remIds.length) nat("cancel", { ids: remIds, link: link() }); } catch (e) { }
  settings().businesses = bizList().filter(x => x.id !== id);
  try { Object.values(people() || {}).forEach(p => { if (Array.isArray(p.bizIds)) p.bizIds = p.bizIds.filter(x => x !== id); }); } catch (e) { }
  if (S.data.activeBiz === id) S.data.activeBiz = bizList()[0].id;
  S.delBiz = null; S.bd = null; persist(); if (syncOn()) scheduleSync(800);
  closeSheet(); if (S.view === "shop") renderSettings(); else renderMain();
  toast((b.name || "Business") + " deleted");
}
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.act === "delBizGo") doDelBiz();
  else if (t.dataset.act === "delBizBack") { const id = S.delBiz; S.delBiz = null; openBizEditor(id); }
});

/* ================= licence & subscription: 30-day free trial, then a licence key from the website ================= */
// The switch and the links live on the download page (licence.json), so they can change without a new version of the app.
const LIC_CFG_URL = APP_SITE + "licence.json";
const LIC_DAY = 864e5, LIC_OFFLINE_DAYS = 7;
const licLS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
function licCfg() { return licLS("sm-lic-cfg") || { enforce: false, trialDays: 30 }; }
async function licLoadCfg() {
  try { const r = await fetch(LIC_CFG_URL + "?t=" + Math.floor(Date.now() / 36e5), { cache: "no-store" }); if (r.ok) { const j = await r.json(); if (j && typeof j === "object") licLS("sm-lic-cfg", j); } } catch (e) { }
  return licCfg();
}
function licDevice() { let d = licLS("sm-device"); if (!d) { d = "d" + uid() + uid(); licLS("sm-device", d); } return d; }
function licInfo() { const L = settings().licence || (settings().licence = {}); if (!L.trialStart) { L.trialStart = todayStr(); try { localStorage.setItem(KEY, JSON.stringify(S.data)); } catch (e) { } } return L; }
function licState() {
  if (!S.data || D().setupNeeded) return { ok: true, kind: "setup" };
  if (memberNow() || D().memberLink) return { ok: true, kind: "member" };
  const cfg = licCfg(), L = licInfo(), c = licLS("sm-lic") || {};
  if (L.key && c.key === L.key && c.status === "active" && Date.now() - (c.at || 0) < LIC_OFFLINE_DAYS * LIC_DAY) return { ok: true, kind: "licensed", until: c.until, plan: c.plan, email: c.email };
  const left = Math.ceil((Number(cfg.trialDays) || 30) - (Date.now() - new Date(L.trialStart + "T00:00:00").getTime()) / LIC_DAY);
  if (!cfg.enforce) return { ok: true, kind: L.key && c.status === "active" ? "licensed" : "free", trialLeft: left, until: c.until };
  if (L.key && c.key === L.key && c.status === "active") return { ok: false, kind: "offline", msg: "Connect to the internet once so the app can check your licence." };
  if (L.key && c.key === L.key && (c.status === "lapsed" || c.status === "full" || c.status === "invalid")) return left > 0 ? { ok: true, kind: "trial", trialLeft: left, warn: c.message } : { ok: false, kind: c.status, msg: c.message };
  if (left > 0) return { ok: true, kind: "trial", trialLeft: left };
  return { ok: false, kind: "ended", msg: "Your free trial has finished." };
}
async function licCheck(force) {
  const L = licInfo(), c = licLS("sm-lic") || {}, cfg = licCfg();
  if (!L.key || !cfg.server) return licState();
  if (!force && c.key === L.key && Date.now() - (c.at || 0) < 12 * 36e5) return licState();
  let r; try { r = await nat("gcall", { link: { url: cfg.server, key: L.key }, body: { action: "check", key: L.key, device: licDevice(), app: "shopmate" } }); } catch (e) { r = { ok: false }; }
  if (r && r.ok && r.status) licLS("sm-lic", { key: L.key, status: r.status, until: r.until || "", plan: r.plan || "", email: r.email || "", message: r.message || "", biz: r.businesses != null && r.businesses !== "" ? Number(r.businesses) : null, at: Date.now() });
  else if (force) toast("Couldn't reach the licence check. Check your internet and try again.", true);
  licApply();
  return licState();
}
// view and export only: changes made while the licence has ended aren't kept
const licHash = () => { const c = Object.assign({}, S.data); DEVICE_ONLY.forEach(k => delete c[k]); return recHash(c); };
{ const _persist = persist; persist = function () {
  const st = licState();
  if (!st.ok && !S.inSync) {
    if (S.licHash && licHash() !== S.licHash) {
      try { S.data = normalise(JSON.parse(localStorage.getItem(KEY))); } catch (e) { }
      setTimeout(() => { closeSheet(); renderMain(); openLicLocked(); }, 0);
      return false;
    }
  }
  const r = _persist.apply(this, arguments);
  try { S.licHash = licHash(); } catch (e) { }
  return r;
}; }
function licApply() { try { S.licHash = licHash(); const k = JSON.stringify(licState()); if (k !== S.licShown && (S.view === "invoices" || S.view === "shop")) { S.licShown = k; renderMain(); } } catch (e) { } }
function licLine(st) {
  if (st.kind === "member") return "Covered by the business you're linked to.";
  if (st.kind === "licensed") return "✅ Licensed" + (st.plan ? " · " + st.plan : "") + (st.until ? " · renews " + niceDate(String(st.until).slice(0, 10)) : st.plan === "owner" ? " · never expires" : "");
  if (st.kind === "free") return licCfg().enforce ? "" : "Free while ShopMate is being set up for subscriptions.";
  if (st.kind === "trial") return "Free trial: " + st.trialLeft + " day" + (st.trialLeft === 1 ? "" : "s") + " left.";
  return "⛔ " + (st.msg || "Subscription needed.") + " You can still view and export your records.";
}
function buyUrl() {
  const cfg = licCfg(); if (!cfg.buy) return "";
  const b = curBiz() || {}, q = "client_reference_id=" + encodeURIComponent(licDevice()) + (b.email ? "&prefilled_email=" + encodeURIComponent(b.email) : "");
  return cfg.buy + (cfg.buy.includes("?") ? "&" : "?") + q;
}
function licenceCard() {
  if (memberNow()) return "";
  const st = licState(), L = licInfo(), cfg = licCfg();
  return '<div class="card stack" id="licCard"><h3>Licence &amp; subscription</h3><p style="margin:0">' + esc(licLine(st)) + "</p>" +
    (st.warn ? '<p class="hint" style="margin:0;color:var(--bad)">' + esc(st.warn) + "</p>" : "") +
    (cfg.price ? '<p class="hint" style="margin:0">' + esc(cfg.price) + (cfg.priceNote ? " · " + esc(cfg.priceNote) : "") + "</p>" : "") +
    (cfg.buy && st.kind !== "licensed" ? '<button class="btn pri" type="button" data-act="licBuy">Subscribe</button>' : "") +
    '<div class="field"><label for="lic_key">Licence key</label><input id="lic_key" autocapitalize="characters" autocomplete="off" placeholder="SM-XXXX-XXXX-XXXX" value="' + esc(L.key || "") + '"></div>' +
    '<div class="grid2"><button class="btn" type="button" data-act="licSave">' + (L.key ? "Check key" : "Activate") + '</button>' + (cfg.portal && L.key ? '<button class="btn" type="button" data-act="licPortal">Manage subscription</button>' : "<span></span>") + "</div>" +
    '<p class="hint" style="margin:0">After you subscribe, your key arrives by email within about 10 minutes. One key covers up to 5 of your phones and computers; staff you add in People &amp; access don\'t need one.</p></div>';
}
function openLicLocked() {
  const st = licState();
  openSheet("licLocked", "Subscription needed", '<div class="card stack"><p style="margin:0">' + esc(licLine(st)) + '</p><p class="hint" style="margin:0">Nothing has been deleted: you can look through everything and export or back it up. To add or change records again, subscribe or enter your licence key.</p>' +
    (licCfg().buy ? '<button class="btn pri" type="button" data-act="licBuy">Subscribe</button>' : "") + '<button class="btn" type="button" data-act="licGo">Enter licence key</button></div>', '<button class="btn" type="button" data-act="close">Close</button>');
}
SET_SECS.splice(0, 0, ["licence", "lock", "Licence & subscription", "Free trial, subscription and licence key", ["licence"]]);
{ const _vs3 = viewShop; viewShop = function () {
  if (memberNow()) { const keep = SET_SECS.slice(); for (let i = SET_SECS.length - 1; i >= 0; i--) if (SET_SECS[i][0] === "licence") SET_SECS.splice(i, 1); try { return _vs3.apply(this, arguments); } finally { SET_SECS.length = 0; keep.forEach(x => SET_SECS.push(x)); } }
  return _vs3.apply(this, arguments);
}; }
// home: a gentle reminder near the end of the trial, a clear one once it has ended
{ const _rm3 = renderMain; renderMain = function () {
  const r = _rm3.apply(this, arguments);
  try {
    if (S.view === "invoices" && !D().setupNeeded && $("#main") && !$("#licHome")) {
      const st = licState(), cfg = licCfg();
      if (cfg.enforce && (!st.ok || (st.kind === "trial" && st.trialLeft <= 7)))
        $("#main").insertAdjacentHTML("afterbegin", '<div class="banner' + (st.ok ? "" : " bad") + '" id="licHome"><span>' + esc(st.ok ? "Free trial: " + st.trialLeft + " day" + (st.trialLeft === 1 ? "" : "s") + " left." : "Your subscription has ended: view and export only.") + '</span><button class="btn sm" type="button" data-act="licGo">' + (st.ok ? "Subscribe" : "Renew") + "</button></div>");
    }
  } catch (e) { }
  return r;
}; }
document.addEventListener("click", async e => {
  const t = e.target.closest("button"); if (!t) return;
  switch (t.dataset.act) {
    case "licGo": closeSheet(); openSettings("licence"); break;
    case "licBuy": { const u = buyUrl(); if (!u) return toast("Subscriptions aren't open yet.", true); try { window.GPNative.openUrl(u); } catch (er) { window.open(u); } break; }
    case "licPortal": { const u = licCfg().portal; if (u) { try { window.GPNative.openUrl(u); } catch (er) { window.open(u); } } break; }
    case "licSave": {
      const k = String(($("#lic_key") || {}).value || "").trim().toUpperCase().replace(/\s+/g, "");
      if (k && !/^SM(-[A-Z0-9]{4}){3}$/.test(k)) return toast("A licence key looks like SM-XXXX-XXXX-XXXX.", true);
      const L = licInfo(); L.key = k; S.inSync = true; try { persist(); } finally { S.inSync = false; }
      if (!k) { licApply(); renderSettings(); return; }
      if (!licCfg().server) await licLoadCfg();
      if (!licCfg().server) { toast("Licence checking isn't open yet. Your key is saved.", true); renderSettings(); return; }
      t.disabled = true; t.textContent = "Checking…";
      const st = await licCheck(true); renderSettings();
      const c = licLS("sm-lic") || {};
      toast(c.status === "active" ? "Licence active. Thank you!" : (c.message || licLine(st)), c.status !== "active");
      break;
    }
  }
});
{ const _r = window.onAppResume; window.onAppResume = function () { const x = _r ? _r.apply(this, arguments) : undefined; licLoadCfg().then(() => licCheck(false)); return x; }; }
setTimeout(async () => { try { licHash(); S.licHash = licHash(); await licLoadCfg(); await licCheck(false); licApply(); } catch (e) { } }, 900);

/* ================= "Update available": the app checks the download page for a newer version ================= */
function myBuild() { const m = /(\d+)\.(\d+)\.(\d+)/.exec(String(nativeInfo().version || "")); return m ? Number(m[3]) : 0; }
async function updCheck(force) {
  if (WEB || !NATIVE) return null;
  const last = licLS("sm-upd") || {};
  if (!force && last.at && Date.now() - last.at < 6 * 36e5) return last;
  try { const r = await fetch(APP_SITE + "version.json?t=" + Date.now(), { cache: "no-store" }); if (r.ok) { const j = await r.json(); if (j && j.build) { const v = Object.assign({}, j, { at: Date.now() }); licLS("sm-upd", v); return v; } } } catch (e) { }
  return last;
}
function updAvail() { const v = licLS("sm-upd") || {}, b = myBuild(); return !WEB && NATIVE && b && Number(v.build) > b ? v : null; }
function updBanner() {
  const v = updAvail(); if (!v) return "";
  const later = licLS("sm-upd-later") || {}; if (later.build === v.build && Date.now() - later.at < 864e5) return "";
  return '<div class="banner" id="updHome"><span>🆕 <b>New version ready</b> (build ' + esc(v.build) + "). Your records stay as they are.</span>" + '<span style="display:flex;gap:6px"><button class="btn sm" type="button" data-act="updLater">Later</button><button class="btn sm pri" type="button" data-act="updGo">Update</button></span></div>';
}
async function updGo(btn) {
  const v = updAvail() || (await updCheck(true)) || {};
  if (DESKTOP) { const u = v.exe || APP_SITE; try { window.GPNative.openUrl(u); } catch (e) { window.open(u); } toast("Downloading the new version: run it when it finishes."); return; }
  // the new version downloads in your browser; open it when it finishes (your data stays)
  try { window.GPNative.openUrl(v.apk || APP_SITE); } catch (e) { window.open(v.apk || APP_SITE); }
  toast("Downloading the new version: open it when it finishes, then tap Update.");
}
{ const _rm4 = renderMain; renderMain = function () {
  const r = _rm4.apply(this, arguments);
  try { if (S.view === "invoices" && !D().setupNeeded && $("#main") && !$("#updHome")) { const h = updBanner(); if (h) $("#main").insertAdjacentHTML("afterbegin", h); } } catch (e) { }
  return r;
}; }
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.act === "updGo") updGo(t);
  else if (t.dataset.act === "updLater") { const v = updAvail(); if (v) licLS("sm-upd-later", { build: v.build, at: Date.now() }); const el = $("#updHome"); if (el) el.remove(); }
  else if (t.dataset.act === "updCheck") { t.disabled = true; updCheck(true).then(v => { t.disabled = false; const a = updAvail(); toast(a ? "Build " + a.build + " is ready: tap Update on the home screen." : "You have the newest version (build " + myBuild() + ")."); if (a) renderMain(); }); }
});
{ const _r5 = window.onAppResume; window.onAppResume = function () { const x = _r5 ? _r5.apply(this, arguments) : undefined; updCheck(false).then(() => { if (updAvail() && S.view === "invoices" && !$("#updHome")) renderMain(); }); return x; }; }
setTimeout(() => { updCheck(false).then(() => { if (updAvail() && S.view === "invoices" && !S.sheet) renderMain(); }); }, 2500);

/* ================= your own licence tools: make keys for customers, see them, switch them off ================= */
function isOwnerLic() { const c = licLS("sm-lic") || {}, L = (settings().licence || {}); return !memberNow() && L.key && c.key === L.key && c.status === "active" && c.plan === "owner"; }
function loState() { return S.lo || (S.lo = { months: "12", biz: "1", send: true, made: null, list: null }); }
function ownerToolsCard() {
  return ""; /* key making moved to the Licence Hub (owner PC); in-app maker switched off */
  if (!isOwnerLic()) return "";
  const o = loState();
  return '<div class="card stack" id="loCard"><h3>Make a licence key</h3><p class="hint" style="margin:0">For a customer who paid you another way, a friend, or a free extension. Only your owner key can do this.</p>' +
    '<div class="field"><label for="lo_email">Their email</label><input id="lo_email" type="email" placeholder="name@example.com" value="' + esc(o.email || "") + '"></div>' +
    '<div class="field"><label for="lo_months">How long</label><select id="lo_months">' + [["1", "1 month"], ["3", "3 months"], ["6", "6 months"], ["12", "12 months"], ["24", "2 years"], ["0", "Lifetime (never expires)"]].map(([v, l]) => '<option value="' + v + '"' + (o.months === v ? " selected" : "") + ">" + l + "</option>").join("") + "</select></div>" +
    '<div class="field"><label for="lo_biz">How many businesses it covers</label><select id="lo_biz">' + [["1", "1 business"], ["2", "2 businesses"], ["3", "3 businesses"], ["5", "5 businesses"], ["10", "10 businesses"], ["0", "Unlimited"]].map(([v, l]) => '<option value="' + v + '"' + (String(o.biz) === v ? " selected" : "") + ">" + l + "</option>").join("") + "</select></div>" +
    '<div class="field"><label for="lo_note">Note for yourself (optional)</label><input id="lo_note" placeholder="e.g. paid cash, Sam\'s café" value="' + esc(o.note || "") + '"></div>' +
    '<label class="toggle"><input type="checkbox" id="lo_send"' + (o.send ? " checked" : "") + "> Email the key to them (from your Gmail)</label>" +
    '<button class="btn pri" type="button" data-act="loMake">Make key</button>' +
    (o.made ? '<div class="sub-card stack"><b style="font-size:20px;letter-spacing:.04em">' + esc(o.made.key) + '</b><span class="hint" style="margin:0">' + esc((o.made.email || "No email") + " · " + (o.made.until ? "until " + niceDate(o.made.until.slice(0, 10)) : "lifetime") + " · " + (Number(o.made.businesses) ? o.made.businesses + " business" + (o.made.businesses == 1 ? "" : "es") : "unlimited businesses") + (o.made.emailed ? " · emailed" : "")) + '</span><div class="grid2"><button class="btn sm" type="button" data-act="loCopy">Copy</button><button class="btn sm" type="button" data-act="loWa">Send by WhatsApp</button></div></div>' : "") +
    "</div>" +
    '<div class="card stack"><div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">Your customers\' keys</h3><button class="btn sm" type="button" data-act="loList">' + (o.list ? "Refresh" : "Show") + "</button></div>" +
    (o.list ? (o.list.length ? '<div class="list">' + o.list.map(x => '<div class="row" style="cursor:default;align-items:flex-start"><div class="main"><div class="t" style="font-family:monospace">' + esc(x.key) + '</div><div class="sub">' + esc([x.email, x.plan, x.until ? "until " + niceDate(String(x.until).slice(0, 10)) : "", x.devices + " device" + (x.devices === 1 ? "" : "s")].filter(Boolean).join(" · ")) + "</div>" + '<label class="sub" style="display:flex;gap:6px;align-items:center">Businesses <select data-lobiz="' + esc(x.key) + '" style="min-height:0;padding:2px 6px;width:auto">' + [["1", "1 business"], ["2", "2 businesses"], ["3", "3 businesses"], ["5", "5 businesses"], ["10", "10 businesses"], ["0", "Unlimited"]].map(([v, l]) => '<option value="' + v + '"' + (String(x.businesses == null ? 1 : x.businesses) === v ? " selected" : "") + ">" + (v === "0" ? "Unlimited" : v) + "</option>").join("") + "</select></label>" + (x.note ? '<div class="sub">' + esc(x.note) + "</div>" : "") + '</div><div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end"><span class="pill ' + (x.status === "active" ? "p-paid" : "p-over") + '">' + (x.status === "active" ? "Active" : "Off") + '</span><button class="btn sm" type="button" data-lokey="' + esc(x.key) + '" data-lost="' + (x.status === "active" ? "lapsed" : "active") + '">' + (x.status === "active" ? "Switch off" : "Switch on") + "</button></div></div>").join("") + "</div>" : '<p class="hint" style="margin:0">No customer keys yet.</p>') : '<p class="hint" style="margin:0">Keys from Stripe and the ones you make appear here.</p>') + "</div>";
}
async function loCall(body) {
  const cfg = licCfg(); if (!cfg.server) await licLoadCfg();
  const r = await nat("gcall", { link: { url: licCfg().server, key: body.key || "" }, body: Object.assign({ ownerKey: (settings().licence || {}).key }, body) });
  if (r && /Unknown request/i.test(r.error || "")) return { ok: false, error: "Your licence server needs a quick update first (ask Claude to update it)." };
  return r || { ok: false, error: "No answer" };
}
{ const _lc = licenceCard; licenceCard = function () { return _lc.apply(this, arguments) + ownerToolsCard(); }; }
document.addEventListener("click", async e => {
  const t = e.target.closest("button"); if (!t || !(t.dataset.lokey || /^lo/.test(t.dataset.act || ""))) return; const o = loState();
  const read = () => { o.email = ($("#lo_email") || {}).value || ""; o.months = ($("#lo_months") || {}).value || "12"; o.note = ($("#lo_note") || {}).value || ""; o.send = !!($("#lo_send") || {}).checked; o.biz = ($("#lo_biz") || {}).value || "1"; };
  if (t.dataset.act === "loMake") {
    read(); if (o.send && !/@/.test(o.email)) return toast("Add their email, or untick 'Email the key to them'.", true);
    t.disabled = true; t.textContent = "Making…";
    const r = await loCall({ action: "issue", email: o.email.trim(), months: Number(o.months), businesses: Number(o.biz), note: o.note, sendEmail: o.send });
    t.disabled = false;
    if (!r.ok) return (renderSettings(), toast(r.error || "Couldn't make the key", true));
    o.made = { key: r.key, until: r.until, email: o.email.trim(), emailed: r.emailed, businesses: r.businesses != null ? r.businesses : Number(o.biz) }; o.email = ""; o.note = ""; o.list = null;
    renderSettings(); toast(r.emailed ? "Key made and emailed" : "Key made");
  } else if (t.dataset.act === "loList") {
    t.disabled = true; const r = await loCall({ action: "list" }); t.disabled = false;
    if (!r.ok) return toast(r.error || "Couldn't load the keys", true);
    o.list = r.items || []; renderSettings();
  } else if (t.dataset.lokey) {
    const r = await loCall({ action: "setStatus", key: t.dataset.lokey, status: t.dataset.lost });
    if (!r.ok) return toast(r.error || "Couldn't change it", true);
    const x = (o.list || []).find(y => y.key === r.key); if (x) x.status = r.status; renderSettings(); toast(r.status === "active" ? "Switched on" : "Switched off: their app becomes view-only within a day");
  } else if (t.dataset.act === "loCopy" && o.made) {
    try { window.GPNative.copyText(o.made.key); toast("Key copied"); } catch (er) { try { await navigator.clipboard.writeText(o.made.key); toast("Key copied"); } catch (er2) { } }
  } else if (t.dataset.act === "loWa" && o.made) {
    const msg = "Your ShopMate AI licence key: " + o.made.key + "\nIn the app: Settings → Licence & subscription → paste it and tap Activate.\nGet the app: " + APP_SITE;
    const u = "https://wa.me/?text=" + encodeURIComponent(msg); try { window.GPNative.openUrl(u); } catch (er) { window.open(u); }
  }
});

/* ================= Quotes → jobs → invoices, variations, job costing, GP report, accounting export ================= */
FEATS.splice(FEATS.findIndex(f => f[0] === "invoices") + 1, 0, ["quotes", "📝", "Quotes", "Quotes, variations, part payments, job costing"]);
FEAT_KEYS.splice(0, FEAT_KEYS.length, ...FEATS.map(f => f[0]));
FEAT_SETS.trade.push("quotes");
FEAT_SETS.all = FEAT_KEYS.filter(k => k !== "payments" && k !== "jobs" && k !== "quotes");
// businesses that had their features ticked before Quotes existed: trades get it, shops don't
{ const _bf = bizFeats; bizFeats = function (b) {
  const r = _bf.apply(this, arguments); if (!FEATS_READY) return r;
  const f = b && b.features;
  if (!f) r.quotes = false; else if (f.quotes === undefined) r.quotes = !!f.jobs || KIND_SET[b.kind] === "trade";
  return r;
}; }
if (!SYNC_COLLS.includes("quotes")) SYNC_COLLS.push("quotes");
if (!BIZ_COLLS.includes("quotes")) BIZ_COLLS.push("quotes");
/* ===== Payments, part-payments and statements ===== */
function invPaidAmt(i) { return i.status === "paid" ? (Number(i.total) || 0) : Math.min(Number(i.paidAmt) || 0, Number(i.total) || 0); }
function invOwing(i) { return (i.status === "paid" || i.status === "draft") ? 0 : Math.max(0, r2((Number(i.total) || 0) - (Number(i.paidAmt) || 0))); }
function sumOwing(a) { return r2(a.reduce((n, i) => n + invOwing(i), 0)); }
const PAY_HOW = ["Bank transfer", "Cash", "Card", "Cheque", "Other"];
function custOpenInvs(cid) {
  return D().invoices.filter(i => i.customerId === cid && !i.sample && i.status !== "paid" && i.status !== "draft" && invOwing(i) > 0.004)
    .sort((a, b) => (a.due || a.date || "").localeCompare(b.due || b.date || "") || (a.date || "").localeCompare(b.date || "") || String(a.number).localeCompare(String(b.number)));
}
/* Money received is ticked off the oldest unpaid invoices first (or the one you pick first); the rest carries forward as credit. */
function allocPlan(cid, amount, firstId) {
  let left = r2(amount); const open = custOpenInvs(cid), plan = [];
  if (firstId) { const k = open.findIndex(i => i.id === firstId); if (k > 0) open.unshift(open.splice(k, 1)[0]); }
  for (const inv of open) { if (left <= 0.004) break; const owe = invOwing(inv), apply = r2(Math.min(owe, left)); plan.push({ inv, apply, full: apply >= owe - 0.004, after: r2(owe - apply) }); left = r2(left - apply); }
  return { plan, credit: left > 0.004 ? left : 0 };
}
function openPaySheet(cid, firstId) {
  const c = D().customers.find(x => x.id === cid); if (!c) return;
  const open = custOpenInvs(cid), owe = sumOwing(open); S.pm = { cid };
  const body = '<div class="card stack"><div class="lbl">' + esc(c.name) + '</div><div class="cv-amt" style="color:' + (owe > 0.004 ? "var(--bad)" : "var(--ink)") + '">' + (owe > 0.004 ? money(owe) + " owing" : "Nothing owing") + "</div>" +
    '<div class="field"><label for="pm_amt">Amount received</label><input id="pm_amt" type="number" inputmode="decimal" step="0.01" min="0" placeholder="0.00"></div>' +
    (owe > 0.004 ? '<div class="chips"><button class="chip" type="button" data-pmfull="' + owe + '">Pay it all · ' + money(owe) + "</button></div>" : "") +
    '<div class="grid2"><div class="field"><label for="pm_date">Date received</label><input id="pm_date" type="date" value="' + todayStr() + '"></div><div class="field"><label for="pm_how">Paid by</label><select id="pm_how">' + PAY_HOW.map(h => "<option>" + h + "</option>").join("") + "</select></div></div>" +
    '<div class="field"><label for="pm_to">Tick off</label><select id="pm_to"><option value="">Oldest invoices first (automatic)</option>' + open.map(i => '<option value="' + esc(i.id) + '"' + (i.id === firstId ? " selected" : "") + ">" + esc(i.number) + " · " + money(invOwing(i)) + " owing</option>").join("") + "</select></div>" +
    '<div class="field"><label for="pm_note">Note (optional)</label><input id="pm_note" placeholder="e.g. Bank ref, cheque number"></div></div><div id="pmPrev"></div>';
  openSheet("pay", "Record a payment", body, '<button class="btn" type="button" data-act="close">Cancel</button><button class="btn pri" type="button" data-pmsave>Save payment</button>');
  renderPmPrev();
}
function renderPmPrev() {
  const el = $("#pmPrev"); if (!el || !S.pm) return;
  const amt = Number(($("#pm_amt") || {}).value) || 0, to = ($("#pm_to") || {}).value || "";
  if (!(amt > 0)) { el.innerHTML = '<p class="hint">Type what they paid. The app ticks off their invoices and shows what is still owing.</p>'; return; }
  const { plan, credit } = allocPlan(S.pm.cid, amt, to);
  el.innerHTML = '<div class="card stack"><div class="lbl">This payment will</div>' + plan.map(x => '<div class="kv"><span>' + esc(x.inv.number) + " " + (x.full ? "paid in full ✓" : "part paid") + '</span><b class="num">' + money(x.apply) + (x.full ? "" : ' <span class="hint">· ' + money(x.after) + " still owing</span>") + "</b></div>").join("") +
    (credit ? '<div class="kv"><span>Left over (credit on account)</span><b class="num">' + money(credit) + "</b></div>" : "") + (plan.length || credit ? "" : '<p class="hint">No unpaid invoices to tick off.</p>') + "</div>";
}
async function savePayment() {
  const cid = S.pm && S.pm.cid, c = D().customers.find(x => x.id === cid); if (!c) return;
  const amt = r2(Number($("#pm_amt").value)); if (!(amt > 0)) return toast("Type the amount received.", true);
  const date = $("#pm_date").value || todayStr(), how = $("#pm_how").value, note = $("#pm_note").value.trim(), to = $("#pm_to").value;
  const { plan, credit } = allocPlan(cid, amt, to), id = "p" + uid(); let cancelIds = [];
  plan.forEach(x => {
    const inv = D().invoices.find(i => i.id === x.inv.id), paidAmt = r2((Number(inv.paidAmt) || 0) + x.apply), pays = (inv.pays || []).concat([{ id, date, amount: x.apply, how }]);
    logInv(inv, "Payment " + money(x.apply) + " (" + how + ") on " + niceDate(date) + (x.full ? " · paid in full" : " · " + money(x.after) + " still owing"), x.full ? { paidAmt, pays, status: "paid", paidAt: date + "T12:00:00" } : { paidAmt, pays });
    if (x.full) cancelIds = cancelIds.concat(pendingRems(inv.id).map(r => r.id));
  });
  S.data.payments = S.data.payments || [];
  saveDoc("payments", { id, customerId: cid, bizId: c.bizId || curBiz().id, date, amount: amt, how, note, alloc: plan.map(x => ({ invId: x.inv.id, amt: x.apply })), credit, createdAt: new Date().toISOString() });
  if (cancelIds.length) { try { await cancelReminders(cancelIds); } catch (e) { } }
  S.pm = null; closeSheet(); toast("Payment saved · " + plan.filter(x => x.full).length + " invoice" + (plan.filter(x => x.full).length === 1 ? "" : "s") + " paid in full");
  openStatement(cid);
}
function removePayment(pid) {
  const p = (S.data.payments || []).find(x => x.id === pid); if (!p) return;
  (p.alloc || []).forEach(a => {
    const inv = D().invoices.find(i => i.id === a.invId); if (!inv) return;
    const paidAmt = Math.max(0, r2((Number(inv.paidAmt) || 0) - a.amt)), pays = (inv.pays || []).filter(x => x.id !== pid), still = r2((Number(inv.total) || 0) - paidAmt) > 0.004;
    logInv(inv, "Payment of " + money(a.amt) + " removed", inv.status === "paid" && still ? { paidAmt, pays, status: inv.sentAt ? "sent" : "draft", paidAt: null } : { paidAmt, pays });
  });
  delDoc("payments", pid); toast("Payment removed");
}
/* when an invoice is set back to unpaid, forget its part-payments so the figures stay true */
function unapplyInvoicePayments(invId) {
  (S.data.payments || []).forEach(p => { const k = (p.alloc || []).findIndex(a => a.invId === invId); if (k >= 0) { p.credit = r2((p.credit || 0) + p.alloc[k].amt); p.alloc.splice(k, 1); p.updatedAt = new Date().toISOString(); } });
}
function stmtRange(per) {
  const t = todayStr(), d = new Date(), y = d.getFullYear(), m = d.getMonth(), iso = x => todayStr(x);
  if (per === "month") return [iso(new Date(y, m, 1)), t];
  if (per === "last") return [iso(new Date(y, m - 1, 1)), iso(new Date(y, m, 0))];
  if (per === "3m") return [iso(new Date(y, m - 2, 1)), t];
  if (per === "year") return [iso(new Date(y, 0, 1)), t];
  return ["", t];
}
const STMT_PER = [["all", "All time"], ["month", "This month"], ["last", "Last month"], ["3m", "Last 3 months"], ["year", "This year"]];
function stmtData(cid, per) {
  const [from, to] = stmtRange(per), c = D().customers.find(x => x.id === cid) || {}, inR = d => (!from || d >= from) && d <= to;
  const invs = D().invoices.filter(i => i.customerId === cid && !i.sample && i.status !== "draft" && inR(i.date || "")).sort((a, b) => (a.date || "").localeCompare(b.date || "") || String(a.number).localeCompare(String(b.number)));
  const num = id => (D().invoices.find(i => i.id === id) || {}).number;
  const pays = (S.data.payments || []).filter(p => p.customerId === cid && inR(p.date)).map(p => ({ id: p.id, date: p.date, how: p.how, amount: p.amount, note: p.note, applied: (p.alloc || []).map(a => num(a.invId)).filter(Boolean).join(", "), credit: p.credit || 0 }));
  D().invoices.filter(i => i.customerId === cid && i.status === "paid" && !i.sample).forEach(i => {
    const rec = r2((Number(i.total) || 0) - (i.pays || []).reduce((n, x) => n + (Number(x.amount) || 0), 0));
    if (rec > 0.004) { const d = i.paidAt ? todayStr(new Date(i.paidAt)) : i.date; if (inR(d)) pays.push({ id: "", date: d, how: "Marked paid", amount: rec, applied: i.number, credit: 0 }); }
  });
  pays.sort((a, b) => a.date.localeCompare(b.date));
  const credit = r2((S.data.payments || []).filter(p => p.customerId === cid).reduce((n, p) => n + (p.credit || 0), 0));
  return { c, invs, pays, from, to, tot: r2(invs.reduce((n, i) => n + (Number(i.total) || 0), 0)), paid: r2(invs.reduce((n, i) => n + invPaidAmt(i), 0)), owe: sumOwing(invs), credit };
}
function stmtStatus(i) { const s = statusOf(i); return i.status === "paid" ? "Paid" : invPaidAmt(i) > 0 ? (s.k === "over" ? "Overdue, part paid" : "Part paid") : s.label; };
function stmtPaper(cid, per) {
  const D0 = stmtData(cid, per), b = bizById(D0.c.bizId) || curBiz(), bg = b.color || "#E3A21A", ink = inkOn(bg);
  const rng = D0.from ? niceDate(D0.from) + " – " + niceDate(D0.to) : "Up to " + niceDate(D0.to);
  const tiles = '<div class="sttiles"><div><small>Invoiced</small><b class="num">' + money(D0.tot) + '</b></div><div class="ok"><small>Paid</small><b class="num">' + money(D0.paid) + '</b></div><div class="' + (D0.owe > 0.004 ? "bad" : "ok") + '"><small>Owing</small><b class="num">' + money(D0.owe) + "</b></div></div>";
  return tiles + '<div class="paper"><div class="ph" style="background:' + esc(bg) + ";color:" + ink + ';border-bottom-color:rgba(0,0,0,.18)"><div><b>' + esc(b.name || "Your business") + '</b><div style="font-size:11px">' + esc(b.tagline) + '</div></div><div style="text-align:right"><b>STATEMENT</b><div style="font-size:11px">' + esc(niceDate(todayStr())) + "</div></div></div>" +
    '<div class="pb"><div class="grid2"><div><div class="muted" style="font-size:10.5px;text-transform:uppercase;letter-spacing:.05em">Statement for</div><b>' + esc(D0.c.name || "") + "</b>" + (D0.c.address ? "<div>" + esc(D0.c.address) + "</div>" : "") + '</div><div style="text-align:right"><div class="muted">' + esc(rng) + "</div>" + (b.abn ? "<div>ABN " + esc(b.abn) + "</div>" : "") + "</div></div>" +
    '<div class="muted" style="font-size:10.5px;text-transform:uppercase;letter-spacing:.05em;margin-top:10px">Invoices</div>' +
    (D0.invs.length ? '<table><thead><tr><th>Invoice</th><th class="r">Total</th><th class="r">Paid</th><th class="r">Owing</th></tr></thead><tbody>' + D0.invs.map(i => "<tr><td><b>" + esc(i.number) + '</b><div class="muted" style="font-size:11px">' + esc(niceDate(i.date)) + " · " + esc(stmtStatus(i)) + '</div></td><td class="r num">' + money(i.total) + '</td><td class="r num">' + money(invPaidAmt(i)) + '</td><td class="r num"><b>' + money(invOwing(i)) + "</b></td></tr>").join("") + "</tbody></table>" : '<p class="hint">No invoices in this period.</p>') +
    '<div class="muted" style="font-size:10.5px;text-transform:uppercase;letter-spacing:.05em;margin-top:10px">Payments received</div>' +
    (D0.pays.length ? '<table><thead><tr><th>Date · how</th><th>For</th><th class="r">Amount</th></tr></thead><tbody>' + D0.pays.map(p => "<tr><td>" + esc(niceDate(p.date)) + '<div class="muted" style="font-size:11px">' + esc(p.how || "") + (p.note ? " · " + esc(p.note) : "") + '</div></td><td class="muted">' + esc(p.applied || "Credit") + '</td><td class="r num">' + money(p.amount) + (p.id ? ' <button class="iconbtn" type="button" data-pmdel="' + esc(p.id) + '" aria-label="Remove this payment" data-noprint>✕</button>' : "") + "</td></tr>").join("") + "</tbody></table>" : '<p class="hint">No payments in this period.</p>') +
    '<div style="text-align:right;margin-top:8px"><div class="muted">Total invoiced ' + money(D0.tot) + '</div><div class="muted">Total paid ' + money(D0.paid) + "</div>" + (D0.credit ? '<div class="muted">Credit on account ' + money(D0.credit) + "</div>" : "") + '<b style="font-size:16px;display:block">Balance owing ' + money(D0.owe) + "</b></div></div></div>";
}
function stmtPdf(cid, per) {
  const D0 = stmtData(cid, per), b = bizById(D0.c.bizId) || curBiz(), k = b.bank || {};
  const bank = [k.accountName ? "Account name: " + k.accountName : "", k.bankName ? "Bank: " + k.bankName : "", k.bsb || k.accountNumber ? "BSB: " + (k.bsb || "-") + "    Account: " + (k.accountNumber || "-") : "", k.payId ? "PayID: " + k.payId : ""].filter(Boolean);
  const lines = D0.invs.map(i => ({ name: i.number + "   " + niceDate(i.date) + "   " + stmtStatus(i), qty: money(i.total), price: money(invPaidAmt(i)), amount: money(invOwing(i)) }));
  if (D0.pays.length) { lines.push({ name: "PAYMENTS RECEIVED", qty: "", price: "", amount: "" }); D0.pays.forEach(p => lines.push({ name: niceDate(p.date) + "   " + (p.how || "") + (p.applied ? "   for " + p.applied : ""), qty: "", price: money(p.amount), amount: "" })); }
  return { title: "STATEMENT", number: D0.from ? niceDate(D0.from) + " – " + niceDate(D0.to) : "Up to " + niceDate(D0.to), accent: b.color || "", logo: b.logo || "", logoSize: invLogo(b).size, logoPos: invLogo(b).pos, logoX: invLogo(b).x, logoY: invLogo(b).y, toLabel: "STATEMENT FOR", dateLabel: "Statement date", dateText: niceDate(todayStr()), dueText: "",
    business: { name: b.name, tagline: b.tagline, abn: b.abn, phone: b.phone, email: b.email, address: b.address }, customer: { name: D0.c.name || "", phone: D0.c.phone || "", email: D0.c.email || "", address: D0.c.address || "" },
    cols: ["INVOICE", "TOTAL", "PAID", "OWING"], lines, totals: [["Total invoiced", money(D0.tot), false], ["Total paid", money(D0.paid), false]].concat(D0.credit ? [["Credit on account", money(D0.credit), false]] : [], [["Balance owing", money(D0.owe), true]]),
    gstText: "", bank, specials: [], note: "", footer: [b.name, b.phone, b.email].filter(Boolean).join("   |   ") };
}
function openStatement(cid, per) {
  const c = D().customers.find(x => x.id === cid); if (!c) return;
  S.st = { cid, per: per || (S.st && S.st.cid === cid ? S.st.per : "all") };
  const body = '<div class="field"><label for="st_per">Period</label><select id="st_per">' + STMT_PER.map(([k, l]) => '<option value="' + k + '"' + (S.st.per === k ? " selected" : "") + ">" + l + "</option>").join("") + '</select></div><div id="stPaper">' + stmtPaper(cid, S.st.per) + "</div>";
  openSheet("stmt", "Statement · " + c.name, body, '<button class="btn" type="button" data-stshare>Share PDF</button><button class="btn pri" type="button" data-recpay="' + esc(cid) + '">💵 Record payment</button>');
}
/* all customers on one page: what each has been billed, has paid and still owes (for you) */
function allStmtData(bizId) {
  const rows = D().customers.filter(c => !c.sample && custInBiz(c, bizId)).map(c => ({ c, ...stmtData(c.id, "all") })).filter(r => r.invs.length || r.pays.length).sort((a, b) => (b.owe - a.owe) || (a.c.name || "").localeCompare(b.c.name || ""));
  return { rows, tot: r2(rows.reduce((n, r) => n + r.tot, 0)), paid: r2(rows.reduce((n, r) => n + r.paid, 0)), owe: r2(rows.reduce((n, r) => n + r.owe, 0)) };
}
function openStatementAll() {
  const A = allStmtData(S.data.activeBiz), b = curBiz();
  const body = '<div class="card"><div class="lbl">All customers · up to ' + esc(niceDate(todayStr())) + '</div><div class="cv-amt" style="color:var(--bad)">' + money(A.owe) + ' <span class="hint">owing</span></div><div class="hint">Invoiced ' + money(A.tot) + " · Paid " + money(A.paid) + "</div></div>" +
    (A.rows.length ? '<div class="list">' + A.rows.map(r => '<button class="row" type="button" data-stmtcust="' + esc(r.c.id) + '"><div class="main"><div class="t">' + esc(r.c.name) + '</div><div class="sub">Invoiced ' + money(r.tot) + " · Paid " + money(r.paid) + '</div></div><div class="amt"><b class="num"' + (r.owe > 0.004 ? ' style="color:var(--bad)"' : "") + ">" + money(r.owe) + '</b><span class="hint">' + (r.owe > 0.004 ? "owing" : "all paid") + "</span></div></button>").join("") + "</div>" : '<div class="empty">No invoices yet.</div>');
  openSheet("stmtAll", "Statements", body, '<button class="btn pri" type="button" data-stallshare>Share summary PDF</button>');
}
function stmtAllPdf() {
  const A = allStmtData(S.data.activeBiz), b = curBiz();
  return { title: "CUSTOMER BALANCES", number: "Up to " + niceDate(todayStr()), accent: b.color || "", logo: b.logo || "", logoSize: invLogo(b).size, logoPos: invLogo(b).pos, logoX: invLogo(b).x, logoY: invLogo(b).y, toLabel: "PREPARED FOR", dateLabel: "Date", dateText: niceDate(todayStr()), dueText: "",
    business: { name: b.name, tagline: b.tagline, abn: b.abn, phone: b.phone, email: b.email, address: b.address }, customer: { name: b.name, phone: "", email: "", address: "" },
    cols: ["CUSTOMER", "INVOICED", "PAID", "OWING"], lines: A.rows.map(r => ({ name: r.c.name || "", qty: money(r.tot), price: money(r.paid), amount: money(r.owe) })),
    totals: [["Total invoiced", money(A.tot), false], ["Total paid", money(A.paid), false], ["Total owing", money(A.owe), true]], gstText: "", bank: [], specials: [], note: "", footer: [b.name, b.phone].filter(Boolean).join("   |   ") };
}
document.addEventListener("input", e => { const t = e.target; if (t && (t.id === "pm_amt" || t.id === "pm_to")) renderPmPrev(); });
document.addEventListener("change", e => {
  const t = e.target; if (!t) return;
  if (t.id === "pm_to") renderPmPrev();
  if (t.id === "st_per" && S.st) { S.st.per = t.value; const el = $("#stPaper"); if (el) el.innerHTML = stmtPaper(S.st.cid, S.st.per); }
});
document.addEventListener("click", async e => {
  const q = s => e.target.closest(s);
  let b;
  if (b = q("[data-recpay]")) { const cid = b.dataset.recpay || (S.ct && S.ct.id); if (cid) { closeSheet(); openPaySheet(cid, b.dataset.inv || ""); } return; }
  if (b = q("[data-pmfull]")) { const a = $("#pm_amt"); if (a) { a.value = b.dataset.pmfull; renderPmPrev(); } return; }
  if (q("[data-pmsave]")) { await savePayment(); return; }
  if (b = q("[data-pmdel]")) { const pid = b.dataset.pmdel, pr = (S.data.payments || []).find(x => x.id === pid), cid = S.st && S.st.cid; if (pr) askConfirm({ icon: "💵", title: "Remove this payment?", body: "<b>" + money(pr.amount) + "</b> · " + esc(niceDate(pr.date)) + " · " + esc(pr.how || "") + "<br>The invoices it paid will go back to owing.", ok: "Yes, remove it", keep: "Keep it" }, () => { removePayment(pid); closeSheet(); if (cid) openStatement(cid); }); return; }
  if (q("[data-stmt]")) { const cid = S.ct && S.ct.id; if (cid) { closeSheet(); openStatement(cid, "all"); } return; }
  if (b = q("[data-stmtcust]")) { closeSheet(); openStatement(b.dataset.stmtcust, "all"); return; }
  if (q("[data-stmtall]")) { openStatementAll(); return; }
  if (q("[data-stshare]") && S.st) {
    const c = D().customers.find(x => x.id === S.st.cid) || {}, b0 = bizById(c.bizId) || curBiz(), d0 = stmtData(S.st.cid, S.st.per);
    const r = await nat("share", { pdf: stmtPdf(S.st.cid, S.st.per), filename: ("Statement - " + (c.name || "customer") + " - " + todayStr() + ".pdf").replace(/[\\/:*?"<>|#%&{}!'@`=+]+/g, ""), subject: "Statement from " + (b0.name || ""), text: "Hi " + firstName(c.name) + ", here is your statement from " + (b0.name || "us") + ". Balance owing: " + money(d0.owe) + ".\n" + bankText(b0) });
    if (r && !r.ok) toast(r.error || "Couldn't share", true); return;
  }
  if (q("[data-stallshare]")) { const r = await nat("share", { pdf: stmtAllPdf(), filename: "Customer balances - " + todayStr() + ".pdf", subject: "Customer balances", text: "Customer balances up to " + niceDate(todayStr()) }); if (r && !r.ok) toast(r.error || "Couldn't share", true); }
});
if (!SYNC_COLLS.includes("payments")) SYNC_COLLS.push("payments");
if (!BIZ_COLLS.includes("payments")) BIZ_COLLS.push("payments");

Object.assign(SHEET_SEC, { quotes: "quotes", quote: "quotes", quoteEdit: "quotes", qInv: "quotes", qVar: "quotes", jobCost: "jobs", jobHours: "jobs", acctExp: "money" });
ICO.quote = '<path class="f" d="M6 3h9l4 4v14H6z"/><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 11h7M9 15h7M9 19h4"/>';
MORE.unshift(["quotes", "quote", "Quotes", "Quote, win the job, invoice it"]);
{ const _om2 = openMore; openMore = function () {
  const r = _om2.apply(this, arguments);
  if (memberNow() || !featOn("quotes")) document.querySelectorAll('[data-morego="quotes"]').forEach(b => b.remove());
  return r;
}; }

const QS = () => JS("quotes");
const quoteById = id => QS().find(q => q.id === id);
const qBiz = q => bizById(q.bizId) || curBiz();
const qCalc = q => calc(q.lines, qBiz(q));
const qGross = lines => r2((lines || []).reduce((n, l) => n + (Number(l.qty) || 0) * (Number(l.price) || 0), 0));
const qVars = (q, st) => (q.vars || []).filter(v => !st || v.status === st);
const varLine = v => ({ name: "Variation: " + v.desc, qty: 1, price: r2(v.amount), gst: !!v.gst });
const qInvs = q => D().invoices.filter(i => i.quoteId === q.id && !i.sample);
const qClaimed = q => r2(qInvs(q).reduce((n, i) => n + (Number(i.claimAmt) || 0), 0));
const qCust = q => D().customers.find(c => c.id === q.customerId) || q.customer || {};
const Q_ST = { draft: ["p-draft", "Not sent"], sent: ["p-due", "Sent"], accepted: ["p-paid", "Accepted"], declined: ["p-over", "Declined"] };
function qPill(q) { const s = q.invoiced ? ["p-paid", "Invoiced"] : Q_ST[q.status] || Q_ST.draft; return '<span class="pill ' + s[0] + '">' + s[1] + "</span>"; }
function qSave(q) {
  q.updatedAt = new Date().toISOString();
  const arr = QS(), i = arr.findIndex(x => x.id === q.id);
  if (i >= 0) arr[i] = q; else arr.unshift(q);
  persist(); if (syncOn()) scheduleSync(1500);
}
function openUrlSafe(u) { try { window.GPNative.openUrl(u); } catch (e) { window.open(u); } }

/* ---------- list ---------- */
function openQuotes() {
  const f = S.qF || "open", inScope = q => S.data.activeBiz === "all" || q.bizId === S.data.activeBiz;
  const all = QS().filter(inScope);
  const list = all.filter(q => f === "all" || (f === "won" ? q.status === "accepted" : f === "open" ? (q.status === "draft" || q.status === "sent") : q.status === "declined"));
  const won = all.filter(q => q.status === "accepted"), decided = all.filter(q => q.status === "accepted" || q.status === "declined");
  let h = '<div class="chips">' + [["open", "Waiting"], ["won", "Won"], ["lost", "Declined"], ["all", "All"]].map(([k, l]) => '<button class="chip" type="button" data-qf="' + k + '" aria-pressed="' + (f === k) + '">' + l + "</button>").join("") + "</div>";
  if (decided.length >= 3) h += '<p class="hint" style="margin:0 2px 10px">You win <b>' + Math.round(won.length / decided.length * 100) + "%</b> of your quotes · won " + money(won.reduce((n, q) => n + qCalc(q).total, 0)) + "</p>";
  h += list.length ? '<div class="list">' + list.map(q => {
    const c = qCust(q), old = (q.status === "sent" || q.status === "draft") && q.valid && q.valid < todayStr();
    return '<button class="row" type="button" data-quote="' + esc(q.id) + '"><span style="font-size:22px">📝</span><div class="main"><div class="t">' + esc(q.title || c.name || "Quote") + '</div><div class="sub">' + esc([q.number, c.name, q.date ? niceDate(q.date) : ""].filter(Boolean).join(" · ")) + '</div><div class="sub">' + qPill(q) + (old ? ' <span class="pill p-over">Expired</span>' : "") + (q.src ? ' <span class="hint">from ' + esc(q.src) + "</span>" : "") + '</div></div><b class="num">' + money(qCalc(q).total) + "</b></button>";
  }).join("") + "</div>" : '<div class="card"><p class="hint" style="margin:0">' + (all.length ? "Nothing here." : "No quotes yet. Tap <b>New quote</b>, or import one from TilingAI, PaintingAI or ElectricalAI. When the customer says yes it becomes a job, then an invoice in one tap.") + "</p></div>";
  openSheet("quotes", "Quotes", h, '<button class="btn" type="button" data-act="close">Close</button><button class="btn pri" type="button" data-act="qNew">＋ New quote</button>');
}

/* ---------- editor ---------- */
function newQuoteDraft(extra) {
  const b = curBiz(), t = todayStr(), cs = bizCusts(b.id).filter(c => !c.sample);
  return Object.assign({ id: null, bizId: b.id, number: "", customerId: "__new", newCust: { name: "", phone: "", email: "" }, title: "", address: "", date: t, valid: addDays(t, 30), lines: [], note: b.quoteNote || "Price includes labour and materials as listed. Any extra work will be quoted as a variation before we do it.", status: "draft", vars: [] }, cs.length ? {} : {}, extra || {});
}
function openQuoteEditor(d) {
  S.qd = d;
  const b = bizById(d.bizId) || curBiz();
  const custOpts = bizCusts(d.bizId).filter(c => !c.sample || c.id === d.customerId).map(c => '<option value="' + esc(c.id) + '"' + (c.id === d.customerId ? " selected" : "") + ">" + esc(c.name) + "</option>").join("") + '<option value="__new"' + (d.customerId === "__new" ? " selected" : "") + ">＋ New customer…</option>";
  const f = (k, l, type, ph) => '<div class="field"><label for="qe_' + k + '">' + l + '</label><input id="qe_' + k + '" data-qe="' + k + '" type="' + (type || "text") + '" value="' + esc(d[k] || "") + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : "") + "></div>";
  const bizSel = multiBiz() && !d.id ? '<div class="field"><label for="qe_bizId">Business</label><select id="qe_bizId" data-qe="bizId">' + bizList().filter(x => bizFeatOn(x, "quotes") || x.id === d.bizId).map(x => '<option value="' + esc(x.id) + '"' + (x.id === d.bizId ? " selected" : "") + ">" + esc(x.name || "Unnamed") + "</option>").join("") + "</select></div>" : "";
  const body =
    '<div class="card stack">' + bizSel + '<div class="field"><label for="qe_cust">Customer</label><select id="qe_cust" data-qe="customerId">' + custOpts + "</select></div>" +
    (d.customerId === "__new" ? '<div class="grid2"><div class="field"><label for="qe_cn">Name</label><input id="qe_cn" data-qnc="name" value="' + esc(d.newCust.name) + '"></div><div class="field"><label for="qe_cp">Mobile</label><input id="qe_cp" data-qnc="phone" type="tel" value="' + esc(d.newCust.phone) + '"></div></div><div class="field"><label for="qe_ce">Email</label><input id="qe_ce" data-qnc="email" type="email" value="' + esc(d.newCust.email) + '"></div>' : "") +
    f("title", "What the job is", "text", "e.g. Main bathroom retile") + f("address", "Site address", "text", "Street, suburb") +
    '<div class="grid2">' + f("date", "Date", "date") + f("valid", "Valid until", "date") + "</div></div>" +
    '<div class="card stack"><h3>Items</h3><button class="btn" type="button" data-act="qImport">📥 Import from TilingAI, PaintingAI or ElectricalAI</button>' +
    (b.products.length ? '<p class="hint" style="margin:0">Tap to add from your price list:</p><div class="pick">' + b.products.map((p, i) => '<button type="button" data-qaddp="' + i + '"><b>' + esc(p.name) + "</b><span>" + money(p.price) + "</span></button>").join("") + "</div>" : "") +
    '<div id="qLines"></div><button class="btn sm" type="button" data-act="qAddLine">＋ Add an item</button><div id="qTot"></div></div>' +
    '<div class="card stack"><div class="field"><label for="qe_note">Notes and terms</label><textarea id="qe_note" data-qe="note" style="min-height:80px">' + esc(d.note || "") + "</textarea></div></div>";
  openSheet("quoteEdit", d.id ? "Edit " + (d.number || "quote") : "New quote", body, '<button class="btn" type="button" data-act="' + (d.id ? "qBackToQuote" : "close") + '">Cancel</button><button class="btn pri" type="button" data-act="qSaveQ">Save quote</button>');
  renderQLines();
}
function renderQLines() {
  const d = S.qd, el = $("#qLines"); if (!el || !d) return;
  const b = bizById(d.bizId) || curBiz(), reg = !!b.gstRegistered;
  el.innerHTML = d.lines.length ? d.lines.map((l, i) => '<div class="qline"><div class="field"><label for="ql_n' + i + '">Item ' + (i + 1) + '</label><input id="ql_n' + i + '" data-ql="' + i + '" data-f="name" value="' + esc(l.name) + '" placeholder="e.g. Supply and lay floor tiles"></div>' +
    '<div class="qlrow"><div class="field"><label for="ql_q' + i + '">Qty' + (l.unit ? " (" + esc(l.unit) + ")" : "") + '</label><input id="ql_q' + i + '" data-ql="' + i + '" data-f="qty" type="number" inputmode="decimal" value="' + esc(l.qty) + '"></div><div class="field"><label for="ql_p' + i + '">Price each $</label><input id="ql_p' + i + '" data-ql="' + i + '" data-f="price" type="number" inputmode="decimal" value="' + esc(l.price) + '"></div>' +
    (reg ? '<label class="toggle" style="align-self:end"><input type="checkbox" data-ql="' + i + '" data-f="gst"' + (l.gst ? " checked" : "") + "> GST</label>" : "") +
    '<button class="btn sm" type="button" data-qldel="' + i + '" aria-label="Remove item ' + (i + 1) + '" style="align-self:end">✕</button></div></div>').join("") : '<p class="hint" style="margin:0">No items yet.</p>';
  renderQTot();
}
function renderQTot() {
  const d = S.qd, el = $("#qTot"); if (!el || !d) return;
  const b = bizById(d.bizId) || curBiz(), c = calc(d.lines, b);
  el.innerHTML = (c.reg && c.gst ? '<div class="kv"><span>' + (c.mode === "ex" ? "Subtotal" : "Subtotal (excl. GST)") + '</span><span class="num">' + money(c.subtotal) + '</span></div><div class="kv"><span>GST</span><span class="num">' + money(c.gst) + "</span></div>" : "") +
    '<div class="kv tot"><span><b>Quote total</b></span><b class="num">' + money(c.total) + "</b></div>" + (b.gstRegistered ? '<p class="hint" style="margin:0">Prices ' + (b.gstMode === "ex" ? "exclude" : "include") + " GST, the same as your invoices.</p>" : "");
}
function saveQuoteDraft() {
  const d = S.qd, b = bizById(d.bizId) || curBiz();
  if (d.customerId === "__new" && !d.newCust.name.trim()) return toast("Add the customer's name.", true);
  const lines = d.lines.filter(l => String(l.name || "").trim() && Number(l.qty)).map(l => ({ pid: l.pid || undefined, name: String(l.name).trim(), qty: Number(l.qty), price: r2(l.price), gst: !!l.gst, unit: l.unit || undefined }));
  if (!lines.length) return toast("Add at least one item with a quantity.", true);
  let cid = d.customerId;
  if (cid === "__new") { cid = uid(); const nc = { id: cid, name: d.newCust.name.trim(), phone: d.newCust.phone.trim(), email: d.newCust.email.trim(), address: d.address || "", note: "", createdAt: new Date().toISOString() }; if (b.id) nc.bizId = b.id; S.data.customers.unshift(nc); }
  const c = D().customers.find(x => x.id === cid) || {};
  const old = d.id ? quoteById(d.id) || {} : {};
  const q = Object.assign({}, old, { bizId: d.bizId, customerId: cid, customer: { name: c.name || "", phone: c.phone || "", email: c.email || "", address: c.address || "" }, title: String(d.title || "").trim(), address: String(d.address || "").trim(), date: d.date || todayStr(), valid: d.valid || "", lines, note: d.note || "", src: d.src || old.src || undefined, jobId: d.jobId || old.jobId || undefined });
  if (!q.id) { const no = Math.max(1, parseInt(b.nextQuote) || 1); q.id = "q" + uid(); q.number = "Q-" + pad(no); b.nextQuote = no + 1; q.status = "draft"; q.vars = []; q.createdAt = new Date().toISOString(); }
  if (q.jobId) { const j = jobById(q.jobId); if (j && !j.quoteId) { j.quoteId = q.id; saveJobRec("jobs", j); } }
  qSave(q); S.qd = null; toast("Quote saved");
  openQuote(q.id);
}

/* ---------- import from the take-off apps (CSV or JSON) ---------- */
function qCsvRows(text) {
  const rows = []; let row = [], cell = "", q = false;
  const delim = (text.split(/\r?\n/)[0] || "").split("\t").length > (text.split(/\r?\n/)[0] || "").split(",").length ? "\t" : ",";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; continue; }
    if (ch === '"') q = true; else if (ch === delim) { row.push(cell); cell = ""; } else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; } else cell += ch;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(x => String(x).trim()));
}
const qNum = v => { const s = String(v == null ? "" : v).replace(/[$,\s]/g, ""); if (s === "") return null; const n = Number(s); return isNaN(n) ? null : n; };
function parseTakeoff(text, b) {
  text = String(text || "").replace(/^﻿/, "");
  const out = { lines: [], title: "", client: "", address: "", app: "" };
  const incl = b.gstRegistered && b.gstMode !== "ex", rate = (Number(b.gstRate) || 10) / 100;
  // prices from the take-off apps: the file says whether they include GST; turn them into this business's way
  const fix = (price, hasGst) => { if (!b.gstRegistered || hasGst == null) return r2(price); if (hasGst && !incl) return Math.round(price / (1 + rate) * 100) / 100; if (!hasGst && incl) return r2(price * (1 + rate)); return r2(price); };
  let j = null; try { const t = text.trim(); if (t[0] === "{" || t[0] === "[") j = JSON.parse(t); } catch (e) { j = null; }
  if (j) {
    const o = Array.isArray(j) ? { lines: j } : j;
    out.title = o.title || o.project || o.job || ""; out.client = o.client || o.customer || ""; out.address = o.address || o.site || ""; out.app = o.app || o.source || "";
    const inc = o.pricesIncludeGst != null ? !!o.pricesIncludeGst : null;
    (o.lines || o.items || []).forEach(l => {
      const name = String(l.name || l.description || l.item || "").trim(); if (!name) return;
      let qty = qNum(l.qty != null ? l.qty : l.quantity), price = qNum(l.price != null ? l.price : l.rate != null ? l.rate : l.unitPrice);
      const amt = qNum(l.amount != null ? l.amount : l.total);
      if (price == null && amt != null) { price = qty ? amt / qty : amt; if (!qty) qty = 1; }
      if (qty == null) qty = 1;
      out.lines.push({ name, qty: Math.round(qty * 1000) / 1000, unit: l.unit || "", price: fix(price || 0, inc), gst: l.gst != null ? !!l.gst : !!b.gstRegistered });
    });
    return out;
  }
  const rows = qCsvRows(text); if (!rows.length) return out;
  const H = rows[0].map(x => String(x).trim().toLowerCase());
  const col = (...names) => H.findIndex(h => names.some(n => h === n || h.startsWith(n)));
  let iN = col("description", "item", "name", "product", "service", "area", "scope"), iQ = col("qty", "quantity", "measure", "area m2", "m2", "count"), iU = col("unit", "uom"),
    iP = col("rate", "price", "unit price", "unit rate", "each", "sell"), iA = col("amount", "total", "line total", "value");
  const hasHead = iN >= 0 || iQ >= 0 || iP >= 0;
  if (!hasHead) { iN = 0; iQ = 1; iP = 2; }
  const incH = H.some(h => /inc(l|lusive)?\.? ?gst/.test(h)) ? true : H.some(h => /ex(cl|clusive)?\.? ?gst/.test(h)) ? false : null;
  rows.slice(hasHead ? 1 : 0).forEach(r => {
    const name = String(r[iN >= 0 ? iN : 0] || "").trim(); if (!name || /^(sub)?total|^gst$/i.test(name)) return;
    let qty = iQ >= 0 ? qNum(r[iQ]) : null, price = iP >= 0 ? qNum(r[iP]) : null; const amt = iA >= 0 ? qNum(r[iA]) : null;
    if (price == null && amt != null) { price = qty ? amt / qty : amt; if (!qty) qty = 1; }
    if (qty == null) qty = 1; if (price == null) return;
    out.lines.push({ name, qty: Math.round(qty * 1000) / 1000, unit: iU >= 0 ? String(r[iU] || "").trim() : "", price: fix(price, incH), gst: !!b.gstRegistered });
  });
  return out;
}
async function pickQuoteFile() {
  if (NATIVE) { const r = await nat("pickText", {}); S.leftAt = 0; if (r.ok && r.text != null) return { text: r.text, name: r.name || "" }; if (r.error && r.error !== "Cancelled") toast(r.error, true); return null; }
  return new Promise(res => { const i = document.createElement("input"); i.type = "file"; i.accept = ".csv,.json,.txt,.tsv,text/csv,application/json,text/plain"; i.onchange = () => { const f = i.files[0]; if (f) f.text().then(t => res({ text: t, name: f.name })); else res(null); }; i.click(); });
}
async function importToQuote() {
  const f = await pickQuoteFile(); if (!f || !S.qd) return;
  const d = S.qd, b = bizById(d.bizId) || curBiz(), r = parseTakeoff(f.text, b);
  if (!r.lines.length) return toast("No items found in that file. It needs a description, quantity and price for each item.", true);
  syncQForm();
  d.lines = d.lines.filter(l => String(l.name || "").trim()).concat(r.lines);
  if (!d.title && r.title) d.title = r.title;
  if (!d.address && r.address) d.address = r.address;
  if (r.client && d.customerId === "__new" && !d.newCust.name) { const m = D().customers.find(c => (c.name || "").toLowerCase() === r.client.toLowerCase()); if (m) d.customerId = m.id; else d.newCust.name = r.client; }
  d.src = r.app || (/tiling/i.test(f.name) ? "TilingAI" : /paint/i.test(f.name) ? "PaintingAI" : /electric/i.test(f.name) ? "ElectricalAI" : "") || d.src;
  openQuoteEditor(d); toast(r.lines.length + " item" + (r.lines.length === 1 ? "" : "s") + " imported. Check the prices, then save.");
}
function syncQForm() {
  const d = S.qd; if (!d) return;
  document.querySelectorAll("[data-qe]").forEach(el => { if (el.dataset.qe !== "customerId" && el.dataset.qe !== "bizId") d[el.dataset.qe] = el.value; });
  document.querySelectorAll("[data-qnc]").forEach(el => { d.newCust[el.dataset.qnc] = el.value; });
}

/* ---------- one quote ---------- */
function quotePdfModel(q) {
  const b = qBiz(q), c = qCust(q), lines = q.lines.concat(qVars(q, "approved").map(varLine)), cc = calc(lines, b);
  const fake = { lines, taxReg: cc.reg, gstMode: cc.mode, gstRate: cc.rate };
  const taxable = cc.reg && lines.some(l => l.gst) && lines.some(l => !l.gst);
  return {
    title: "QUOTE", number: q.number, accent: b.color || "", logo: b.logo || "",
    business: { name: b.name, tagline: b.tagline, abn: b.abn, phone: b.phone, email: b.email, address: b.address },
    customer: { name: c.name || "", address: q.address || c.address || "", phone: c.phone || "", email: c.email || "" },
    dateText: niceDate(q.date), dateLabel: "Date", dueText: q.valid ? niceDate(q.valid) : "", dueLabel: "Valid until",
    lines: lines.map(l => ({ name: l.name + (l.unit ? " (" + l.unit + ")" : "") + (taxable && l.gst ? " *" : ""), qty: String(l.qty), price: money(l.price), amount: money(l.qty * l.price) })),
    totals: totalsRows(fake), gstText: taxable ? "* GST applies to these items" : (cc.reg && cc.mode === "ex" ? "Prices shown exclude GST" : ""),
    totalText: money(cc.total), bankTitle: "To accept this quote", bank: ["Reply to this message" + (b.phone ? " or call " + b.phone : "") + " to say yes.", q.valid ? "This quote is valid until " + niceDate(q.valid) + "." : ""].filter(Boolean),
    specials: [], note: [q.title ? "Job: " + q.title : "", q.note || ""].filter(Boolean).join("\n\n"),
    footer: [b.name, b.phone, b.email].filter(Boolean).join("   |   ")
  };
}
const quotePdfName = q => ((qBiz(q).name || "Quote").replace(/[^\w\- ]+/g, "").trim() || "Quote") + " " + q.number + ".pdf";
function openQuote(id) {
  const q = quoteById(id); if (!q) return openQuotes();
  S.qId = id;
  const b = qBiz(q), c = qCust(q), cc = qCalc(q), invs = qInvs(q), claimed = qClaimed(q);
  const appr = qVars(q, "approved"), pend = qVars(q, "pending"), job = q.jobId ? jobById(q.jobId) : null;
  const withVars = calc(q.lines.concat(appr.map(varLine)), b).total, billed = r2(invs.reduce((n, i) => n + (Number(i.total) || 0), 0));
  let h = '<div class="card stack"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>' + esc(q.number) + "</b>" + qPill(q) + "</div>" +
    '<div class="kv"><span>Customer</span><b>' + esc(c.name || "–") + "</b></div>" + (q.title ? '<div class="kv"><span>Job</span><span>' + esc(q.title) + "</span></div>" : "") + (q.address ? '<div class="kv"><span>Site</span><span>' + esc(q.address) + "</span></div>" : "") +
    '<div class="kv"><span>Date</span><span>' + esc(niceDate(q.date)) + (q.valid ? " · valid until " + esc(niceDate(q.valid)) : "") + "</span></div>" +
    (q.acceptedAt ? '<div class="kv"><span>Accepted</span><span>' + esc(niceDT(q.acceptedAt)) + (q.acceptedBy ? " · " + esc(q.acceptedBy) : "") + "</span></div>" : "") + "</div>";
  h += '<div class="card stack"><h3>Items</h3>' + q.lines.map(l => '<div class="kv"><span>' + esc(l.name) + '<br><span class="hint">' + esc(l.qty) + (l.unit ? " " + esc(l.unit) : "") + " × " + money(l.price) + '</span></span><span class="num">' + money(l.qty * l.price) + "</span></div>").join("") +
    '<div class="kv tot"><span><b>Quote total</b></span><b class="num">' + money(cc.total) + "</b></div>" + (appr.length ? '<div class="kv"><span>With approved variations</span><b class="num">' + money(withVars) + "</b></div>" : "") + "</div>";
  // variations
  h += '<div class="card stack"><h3>Variations</h3>' + ((q.vars || []).length ? q.vars.map(v => '<div class="qvar"><div class="kv"><span><b>' + esc(v.desc) + '</b><br><span class="hint">' + esc(niceDate(String(v.at || "").slice(0, 10))) + (v.status === "approved" ? " · approved" + (v.approvedBy ? " by " + esc(v.approvedBy) : "") : v.status === "declined" ? " · declined" : " · waiting for the customer") + (v.invoiceId ? " · invoiced" : "") + '</span></span><b class="num">' + money(v.amount) + "</b></div>" +
    (v.status === "pending" ? '<div class="grid2"><button class="btn sm" type="button" data-qvsend="' + esc(v.id) + '">💬 Ask them to approve</button><button class="btn sm" type="button" data-qvok="' + esc(v.id) + '">✅ They approved</button></div><button class="btn sm" type="button" data-qvno="' + esc(v.id) + '">Declined</button>' : "") + "</div>").join("") : '<p class="hint" style="margin:0">Extra work the customer asks for once the job has started. Get their OK before you do it, so there are no arguments at invoice time.</p>') +
    '<button class="btn sm" type="button" data-act="qVarNew">＋ Add a variation</button></div>';
  // invoices so far
  if (invs.length) h += '<div class="card stack"><h3>Invoiced</h3>' + invs.map(i => '<button class="row" type="button" data-qopeninv="' + esc(i.id) + '"><div class="main"><div class="t">' + esc(i.number) + (i.claimAmt ? " · part payment" : "") + '</div><div class="sub">' + esc(niceDate(i.date)) + " · " + esc(statusOf(i).label) + '</div></div><b class="num">' + money(i.total) + "</b></button>").join("") + '<div class="kv"><span>Invoiced so far</span><b class="num">' + money(billed) + "</b></div>" + (q.invoiced ? "" : '<div class="kv"><span>Still to invoice</span><b class="num">' + money(Math.max(0, r2(withVars - billed))) + "</b></div>") + "</div>";
  if (job) h += '<button class="row" type="button" data-job="' + esc(job.id) + '"><span style="font-size:22px">🦺</span><div class="main"><div class="t">Job: ' + esc(job.name) + '</div><div class="sub">Crew, defects, costs and sign-off</div></div></button>';
  // actions
  const acts = [];
  acts.push('<button class="btn" type="button" data-act="qShare">' + I.share + "Send / share PDF</button>");
  if (q.status === "draft" || q.status === "sent") acts.push('<button class="btn pri" type="button" data-act="qAccept">✅ Customer said yes</button>', '<button class="btn" type="button" data-act="qDecline">They said no</button>');
  if (q.status === "accepted" && !job && bizFeatOn(b, "jobs")) acts.push('<button class="btn pri" type="button" data-act="qMakeJob">🦺 Make it a job</button>');
  if (q.status === "accepted" && !q.invoiced && featOn("invoices")) acts.push('<button class="btn' + (job || !bizFeatOn(b, "jobs") ? " pri" : "") + '" type="button" data-act="qInvoice">🧾 Make an invoice</button>');
  if (q.status === "declined") acts.push('<button class="btn" type="button" data-act="qReopen">Reopen</button>');
  if (pend.length) h = '<div class="banner"><span>' + pend.length + " variation" + (pend.length === 1 ? "" : "s") + " waiting for the customer's OK</span></div>" + h;
  h += '<div class="stack" style="margin-top:12px">' + acts.join("") + '<div class="grid2"><button class="btn" type="button" data-act="qEdit">' + I.edit + 'Edit</button><button class="btn" type="button" data-act="qCopy">Copy as new</button></div>' + (invs.length ? "" : '<button class="btn danger" type="button" data-act="qDel">Delete quote</button>') + "</div>";
  openSheet("quote", q.title || q.number, h, '<button class="btn" type="button" data-act="qList">‹ Quotes</button>');
}
function quoteToJob(q) {
  const c = qCust(q), j = { id: "job" + uid(), bizId: q.bizId, name: q.title || c.name || q.number, client: c.name || "", address: q.address || c.address || "", start: todayStr(), end: "", status: "active", notes: "From quote " + q.number + ":\n" + q.lines.map(l => "• " + l.name + " – " + l.qty + (l.unit ? " " + l.unit : "")).join("\n"), signoffs: [], quoteId: q.id, createdAt: new Date().toISOString(), by: meName() };
  saveJobRec("jobs", j); q.jobId = j.id; qSave(q);
  return j;
}

/* ---------- invoice from a quote: whole, part payment / deposit, balance, variations ---------- */
function openQInvoice(q) {
  const invs = qInvs(q), claimed = qClaimed(q), newVars = qVars(q, "approved").filter(v => !v.invoiceId), b = qBiz(q);
  const base = qGross(q.lines), opts = [];
  if (!invs.length) opts.push(["whole", "The whole job", "All the quote items" + (newVars.length ? " plus " + newVars.length + " approved variation" + (newVars.length === 1 ? "" : "s") : "") + "."]);
  opts.push(["part", invs.length ? "Another part payment" : "A deposit or part payment", "A percentage of the quote, e.g. a 30% deposit or a progress claim."]);
  if (invs.length && claimed > 0) opts.push(["balance", "Final invoice (the balance)", "Everything quoted" + (newVars.length ? " and the approved variations" : "") + ", less the " + money(claimed) + " already invoiced."]);
  if (newVars.length && (invs.length || claimed)) opts.push(["vars", "Just the variations", newVars.length + " approved variation" + (newVars.length === 1 ? "" : "s") + " not invoiced yet."]);
  S.qi = { kind: opts[0][0], pct: 30 };
  const body = '<div class="stack">' + opts.map(([k, t, s]) => '<label class="exp-opt qopt"><input type="radio" name="qik" value="' + k + '"' + (k === S.qi.kind ? " checked" : "") + "><span><b>" + esc(t) + "</b><br>" + esc(s) + "</span></label>").join("") +
    '<div class="field" id="qiPctBox"' + (S.qi.kind === "part" ? "" : " hidden") + '><label for="qi_pct">Percentage of the quote (' + money(base) + ")</label><input id=\"qi_pct\" type=\"number\" inputmode=\"decimal\" value=\"30\"><p class=\"hint\" id=\"qiPctAmt\">" + money(r2(base * .3)) + "</p></div>" +
    '<p class="hint">The invoice opens for you to check before you send it.</p></div>';
  openSheet("qInv", "Invoice " + q.number, body, '<button class="btn" type="button" data-act="qBackToQuote">Back</button><button class="btn pri" type="button" data-act="qInvGo">Next</button>');
}
function qInvoiceGo() {
  const q = quoteById(S.qId); if (!q) return;
  const kind = (document.querySelector('[name="qik"]:checked') || {}).value || "whole", b = qBiz(q), anyGst = q.lines.some(l => l.gst);
  const newVars = qVars(q, "approved").filter(v => !v.invoiceId), claimed = qClaimed(q), label = (q.title || "the job") + " (quote " + q.number + ")";
  let lines = [], link = { quoteId: q.id, jobId: q.jobId || undefined, varIds: [], full: false, claimAmt: 0 };
  if (kind === "whole" || kind === "balance") {
    lines = q.lines.map(l => ({ pid: l.pid, name: l.name + (l.unit ? " (" + l.unit + ")" : ""), qty: l.qty, price: l.price, gst: !!l.gst })).concat(newVars.map(varLine));
    if (kind === "balance" && claimed) lines.push({ name: "Less: already invoiced for " + label, qty: 1, price: -claimed, gst: anyGst });
    link.varIds = newVars.map(v => v.id); link.full = true;
  } else if (kind === "part") {
    const pct = Number(($("#qi_pct") || {}).value) || 0; if (!(pct > 0 && pct <= 100)) return toast("Enter a percentage between 1 and 100.", true);
    const amt = r2(qGross(q.lines) * pct / 100);
    lines = [{ name: (qInvs(q).length ? "Progress payment " : "Deposit ") + pct + "% for " + label, qty: 1, price: amt, gst: anyGst }];
    link.claimAmt = amt;
  } else { lines = newVars.map(varLine); link.varIds = newVars.map(v => v.id); }
  const d = newInvoiceDraft(q.customerId);
  d.bizId = q.bizId; d.customerId = D().customers.some(c => c.id === q.customerId) ? q.customerId : d.customerId; d.lines = lines; d.due = addDays(d.date, b.terms || 7); d.qLink = link;
  if (q.title) d.note = (d.note ? d.note + "\n\n" : "") + "Job: " + q.title + (q.address ? ", " + q.address : "");
  closeSheet(); openInvoiceEditor(d);
}
// the invoice remembers which quote / job it came from
{ const _si = saveInvoice; saveInvoice = function () {
  const d = S.draft, link = d && (d.qLink || (d.jobLink ? { jobId: d.jobLink } : null)), before = new Set(D().invoices.map(i => i.id)), editId = d && d.id;
  const r = _si.apply(this, arguments);
  if (link) {
    const inv = editId ? D().invoices.find(i => i.id === editId) : D().invoices.find(i => !before.has(i.id));
    if (inv) {
      if (link.quoteId) inv.quoteId = link.quoteId; if (link.jobId) inv.jobId = link.jobId; if (link.claimAmt) inv.claimAmt = link.claimAmt;
      const q = link.quoteId ? quoteById(link.quoteId) : null;
      if (q) { (q.vars || []).forEach(v => { if ((link.varIds || []).includes(v.id)) v.invoiceId = inv.id; }); if (link.full) q.invoiced = true; if (q.jobId && !inv.jobId) inv.jobId = q.jobId; qSave(q); }
      persist();
    }
  }
  return r;
}; }
// deleting an invoice frees what it covered
{ const _pd = persist; persist = function () {
  try {
    const ids = new Set(D().invoices.map(i => i.id));
    (S.data.quotes || []).forEach(q => { let ch = false; (q.vars || []).forEach(v => { if (v.invoiceId && !ids.has(v.invoiceId)) { delete v.invoiceId; ch = true; } }); if (q.invoiced && !D().invoices.some(i => i.quoteId === q.id && !i.claimAmt)) { q.invoiced = false; ch = true; } if (ch) q.updatedAt = new Date().toISOString(); });
  } catch (e) { }
  return _pd.apply(this, arguments);
}; }

/* ---------- variations ---------- */
function openQVar() {
  const b = qBiz(quoteById(S.qId));
  openSheet("qVar", "New variation", '<div class="card stack"><div class="field"><label for="qv_desc">What the extra work is</label><textarea id="qv_desc" style="min-height:70px" placeholder="e.g. Waterproof and tile the laundry splashback"></textarea></div><div class="field"><label for="qv_amt">Price $' + (b.gstRegistered ? (b.gstMode === "ex" ? " (excl. GST)" : " (incl. GST)") : "") + '</label><input id="qv_amt" type="number" inputmode="decimal"></div>' + (b.gstRegistered ? '<label class="toggle"><input type="checkbox" id="qv_gst" checked> GST applies</label>' : "") +
    '<p class="hint" style="margin:0">Saved as waiting for the customer. Send it to them, and tap <b>They approved</b> when they say yes.</p></div>', '<button class="btn" type="button" data-act="qBackToQuote">Cancel</button><button class="btn pri" type="button" data-act="qVarSave">Save variation</button>');
}
function qVarText(q, v) {
  const b = qBiz(q);
  return "Hi " + ((qCust(q).name || "").split(" ")[0] || "there") + ", for " + (q.title || "your job") + (q.address ? " at " + q.address : "") + " there's extra work: " + v.desc + ". Price " + money(v.amount) + (b.gstRegistered ? (b.gstMode === "ex" && v.gst ? " + GST" : v.gst ? " incl. GST" : "") : "") + ". Reply YES to approve and we'll go ahead. " + (b.name || "");
}

/* ---------- jobs: Money tab (quote, variations, costs, hours, profit) ---------- */
function jobMoney(j) {
  const b = bizById(j.bizId) || curBiz(), q = j.quoteId ? quoteById(j.quoteId) : null;
  const inv = D().invoices.filter(i => !i.sample && (i.jobId === j.id || (q && i.quoteId === q.id)));
  const ex = D().expenses.filter(e => e.jobId === j.id);
  const lab = j.labour || [];
  const quoted = q ? r2(calc(q.lines.concat(qVars(q, "approved").map(varLine)), b).subtotal) : 0;
  const invoiced = r2(inv.reduce((n, i) => n + invCalc(i).subtotal, 0));
  const mat = r2(ex.reduce((n, e) => n + exEx(e), 0)), labour = r2(lab.reduce((n, l) => n + (Number(l.hours) || 0) * (Number(l.rate) || 0), 0)), hours = lab.reduce((n, l) => n + (Number(l.hours) || 0), 0);
  const income = invoiced || quoted, costs = r2(mat + labour), gp = r2(income - costs);
  return { q, inv, ex, lab, quoted, invoiced, mat, labour, hours, income, costs, gp, margin: income ? Math.round(gp / income * 1000) / 10 : null };
}
function renderJobMoney() {
  const s = S.jb, j = jobById(s.id); if (!j) return openJobs();
  const m = jobMoney(j), q = m.q, b = bizById(j.bizId) || curBiz();
  let h = jobTabsHtml("money");
  h += '<div class="card stack"><h3>Profit on this job</h3>' +
    (m.quoted ? '<div class="kv"><span>Quoted' + (q && qVars(q, "approved").length ? " (with variations)" : "") + '</span><span class="num">' + money(m.quoted) + "</span></div>" : "") +
    '<div class="kv"><span>Invoiced</span><span class="num">' + money(m.invoiced) + "</span></div>" +
    '<div class="kv"><span>− Materials &amp; subbies</span><span class="num">' + money(m.mat) + "</span></div>" +
    '<div class="kv"><span>− Labour (' + Math.round(m.hours * 10) / 10 + " h)</span><span class=\"num\">" + money(m.labour) + "</span></div>" +
    '<div class="kv tot"><span><b>Gross profit</b></span><b class="num" style="color:' + (m.gp < 0 ? "var(--bad)" : "var(--ok)") + '">' + money(m.gp) + (m.margin != null ? " · " + m.margin + "%" : "") + "</b></div>" +
    '<p class="hint" style="margin:0">Excl. GST. ' + (m.invoiced ? "Uses what you've invoiced." : m.quoted ? "Uses the quote until you invoice." : "Add a quote or an invoice to see the profit.") + "</p></div>";
  h += q ? '<button class="row" type="button" data-quote="' + esc(q.id) + '"><span style="font-size:22px">📝</span><div class="main"><div class="t">Quote ' + esc(q.number) + " · " + money(qCalc(q).total) + '</div><div class="sub">' + qPill(q) + (qVars(q, "pending").length ? ' <span class="pill p-due">' + qVars(q, "pending").length + " variation waiting</span>" : "") + " · variations and invoices</div></div></button>"
    : (featOn("quotes") ? '<button class="btn" type="button" data-act="jbQuote">📝 Make a quote for this job</button>' : "");
  h += '<div class="card stack"><h3>Materials &amp; subbies</h3>' + (m.ex.length ? m.ex.map(e => '<div class="kv"><span>' + esc(e.desc || e.supplier || catName(e.cat)) + '<br><span class="hint">' + esc([e.supplier, niceDate(e.date)].filter(Boolean).join(" · ")) + '</span></span><span class="num" style="white-space:nowrap">' + money(e.amount) + ' <button class="btn sm" type="button" data-jcdel="' + esc(e.id) + '" aria-label="Remove">✕</button></span></div>').join("") : '<p class="hint" style="margin:0">Tiles, paint, cable, skip bins, subcontractors… They also go into your expenses.</p>') +
    '<button class="btn sm" type="button" data-act="jbCost">＋ Add a cost</button></div>';
  h += '<div class="card stack"><h3>Labour</h3>' + (m.lab.length ? m.lab.slice().sort((a, c) => (c.date || "").localeCompare(a.date || "")).map(l => '<div class="kv"><span>' + esc(l.who || "Worker") + '<br><span class="hint">' + esc(niceDate(l.date)) + " · " + esc(l.hours) + " h × " + money(l.rate) + '</span></span><span class="num" style="white-space:nowrap">' + money((Number(l.hours) || 0) * (Number(l.rate) || 0)) + ' <button class="btn sm" type="button" data-jhdel="' + esc(l.id) + '" aria-label="Remove">✕</button></span></div>').join("") : '<p class="hint" style="margin:0">Hours spent on this job, so you know what it really cost. This doesn\'t pay anyone: wages stay in Staff &amp; roster.</p>') +
    '<button class="btn sm" type="button" data-act="jbHours">＋ Add hours</button></div>';
  const foot = '<button class="btn" type="button" data-act="jbBack">‹ Jobs</button>' + (featOn("invoices") ? (q && q.status === "accepted" && !q.invoiced ? '<button class="btn pri" type="button" data-act="qInvoice">🧾 Invoice</button>' : !q ? '<button class="btn pri" type="button" data-act="jbInvoice">🧾 Invoice</button>' : "") : "");
  if (q) S.qId = q.id;
  const keep = $(".sheet-b") ? $(".sheet-b").scrollTop : 0;
  openSheet("job", j.name || "Job", h, foot);
  const sb = $(".sheet-b"); if (sb) sb.scrollTop = keep;
}
function jobTabsHtml(cur) {
  const s = S.jb, odN = JS("defects").filter(d => d.jobId === s.id && d.status !== "fixed").length;
  const T = [["crew", "Crew"], ["defects", "Defects" + (odN ? " · " + odN : "")], ["signoff", "Sign-off"], ["notes", "Notes"]].concat(isBoss() ? [["money", "Money"]] : []).concat([["info", "Details"]]);
  return '<div class="seg jseg" role="group" aria-label="Job">' + T.map(([k, l]) => '<button type="button" data-jbtab="' + k + '" aria-pressed="' + (cur === k) + '">' + l + "</button>").join("") + "</div>";
}
{ const _rj = renderJob; renderJob = function () {
  const s = S.jb;
  if (s && s.id && s.tab === "money") { if (!isBoss()) { s.tab = "crew"; } else return renderJobMoney(); }
  const r = _rj.apply(this, arguments);
  if (s && s.id && isBoss()) { const seg = document.querySelector('.sheet .seg[aria-label="Job"]'); if (seg && !seg.querySelector('[data-jbtab="money"]')) { seg.classList.add("jseg"); const info = seg.querySelector('[data-jbtab="info"]'); const bt = document.createElement("button"); bt.type = "button"; bt.dataset.jbtab = "money"; bt.setAttribute("aria-pressed", "false"); bt.textContent = "Money"; seg.insertBefore(bt, info); } }
  return r;
}; }
function openJobCost() {
  const j = jobById(S.jb.id), b = bizById(j.bizId) || curBiz();
  openSheet("jobCost", "Add a cost to " + (j.name || "the job"), '<div class="card stack"><div class="field"><label for="jc_type">What it is</label><select id="jc_type"><option value="ingredients">Materials</option><option value="contract">Subcontractor</option><option value="equipment">Equipment hire</option><option value="other">Other</option></select></div>' +
    '<div class="field"><label for="jc_desc">Description</label><input id="jc_desc" placeholder="e.g. 40 m² floor tiles, adhesive, grout"></div><div class="field"><label for="jc_sup">Supplier</label><input id="jc_sup" placeholder="e.g. Bunnings, Beaumont Tiles"></div>' +
    '<div class="grid2"><div class="field"><label for="jc_amt">Amount paid $ (incl. GST)</label><input id="jc_amt" type="number" inputmode="decimal"></div><div class="field"><label for="jc_date">Date</label><input id="jc_date" type="date" value="' + todayStr() + '"></div></div>' +
    (b.gstRegistered ? '<label class="toggle"><input type="checkbox" id="jc_gst" checked> Includes GST</label>' : "") + "</div>", '<button class="btn" type="button" data-act="jbMoneyBack">Cancel</button><button class="btn pri" type="button" data-act="jcSave">Add cost</button>');
}
function openJobHours() {
  const j = jobById(S.jb.id), crew = crewFor(j.bizId);
  openSheet("jobHours", "Hours on " + (j.name || "the job"), '<div class="card stack"><div class="field"><label for="jh_who">Who</label>' + (crew.length ? '<select id="jh_who">' + crew.map(w => '<option value="' + esc(w.id) + '" data-rate="' + esc(w.rate || "") + '">' + esc(w.name) + "</option>").join("") + '<option value="">Someone else…</option></select>' : '<input id="jh_who" placeholder="Name">') + "</div>" +
    '<div class="grid2"><div class="field"><label for="jh_date">Date</label><input id="jh_date" type="date" value="' + todayStr() + '"></div><div class="field"><label for="jh_hours">Hours</label><input id="jh_hours" type="number" inputmode="decimal" step="0.25"></div></div>' +
    '<div class="field"><label for="jh_rate">Cost per hour $</label><input id="jh_rate" type="number" inputmode="decimal" value="' + esc(crew[0] && crew[0].rate || "") + '"></div><p class="hint" style="margin:0">Include super and other on-costs in the hourly cost if you want them counted.</p></div>', '<button class="btn" type="button" data-act="jbMoneyBack">Cancel</button><button class="btn pri" type="button" data-act="jhSave">Add hours</button>');
}

/* ---------- GP report (Reports → GP report) ---------- */
function lineEx(inv, l) {
  const a = (Number(l.qty) || 0) * (Number(l.price) || 0), reg = inv.taxReg != null ? inv.taxReg : (Number(inv.gst) || 0) > 0;
  return reg && l.gst && (inv.gstMode || "inc") !== "ex" ? a / (1 + (inv.gstRate != null ? Number(inv.gstRate) : 10) / 100) : a;
}
function viewGP() {
  const [from, to, label] = periodRange(S.rep.period), by = S.rep.gpBy || "product";
  const inB = x => S.data.activeBiz === "all" || x.bizId === S.data.activeBiz;
  const invs = D().invoices.filter(i => !i.sample && i.status !== "draft" && inB(i) && i.date >= from && i.date <= to);
  const hasJobs = JS("jobs").some(inB);
  let h = periodChips() + '<div class="seg" role="group" aria-label="GP by">' + [["product", "By product"], ["customer", "By customer"]].concat(hasJobs || featOn("jobs") ? [["job", "By job"]] : []).map(([k, l]) => '<button type="button" data-gpby="' + k + '" aria-pressed="' + (by === k) + '">' + l + "</button>").join("") + "</div>";
  const pct = (gp, s) => s ? Math.round(gp / s * 1000) / 10 + "%" : "–";
  const col = v => '<b style="color:' + (v < 0 ? "var(--bad)" : "var(--ok)") + '">' + money(v) + "</b>";
  const prodCost = (inv, l) => { const b = bizById(inv.bizId); const p = b && b.products.find(x => x.id === l.pid); if (!p || !(p.recipe || []).length) return null; return materialsPerUnit(p) * (Number(l.qty) || 0); };
  const jobCostOf = id => { const j = jobById(id); return j ? jobMoney(j).costs : 0; };
  if (by === "job") {
    const jobs = JS("jobs").filter(inB).map(j => ({ j, m: jobMoney(j) })).filter(x => x.m.income || x.m.costs).sort((a, b) => b.m.gp - a.m.gp);
    if (!jobs.length) return h + '<div class="empty"><h3>No job figures yet</h3>Open a job, tap <b>Money</b>, and add its quote, costs and hours.</div>';
    const T = jobs.reduce((n, x) => ({ inc: n.inc + x.m.income, c: n.c + x.m.costs }), { inc: 0, c: 0 });
    h += '<div class="kpis">' + stat("Jobs", String(jobs.length), "with figures") + stat("Income", money(T.inc), "excl. GST") + stat("Gross profit", money(r2(T.inc - T.c)), pct(T.inc - T.c, T.inc) + " margin", T.inc - T.c < 0 ? "bad" : "") + "</div>";
    h += '<div class="card"><table class="ctable"><thead><tr><th>Job</th><th>Income</th><th>Costs</th><th>GP</th></tr></thead><tbody>' + jobs.map(({ j, m }) => '<tr data-job="' + esc(j.id) + '"><td><b>' + esc(j.name) + '</b><br><span class="hint">' + esc(j.client || "") + (m.invoiced ? "" : " · quoted") + (j.status === "done" ? " · finished" : "") + '</span></td><td class="num">' + money(m.income) + '</td><td class="num">' + money(m.costs) + '</td><td class="num">' + col(m.gp) + "<br>" + pct(m.gp, m.income) + "</td></tr>").join("") + "</tbody></table>" +
      '<p class="hint">All jobs, not just this period. Income is what you\'ve invoiced, or the quote until you invoice. Excl. GST.</p></div>';
    return h;
  }
  if (!invs.length) return h + '<div class="empty"><h3>No sales in ' + esc(label.toLowerCase()) + "</h3>Sent and paid invoices count; invoices not sent yet don't.</div>";
  const rows = {};
  if (by === "product") {
    invs.forEach(inv => inv.lines.forEach(l => {
      const k = l.pid || "n:" + String(l.name || "").toLowerCase(); const r = rows[k] = rows[k] || { name: l.name, qty: 0, sales: 0, cost: 0, known: true, pid: l.pid };
      r.qty += Number(l.qty) || 0; r.sales += lineEx(inv, l); const c = prodCost(inv, l); if (c == null) r.known = false; else r.cost += c;
    }));
  } else {
    invs.forEach(inv => {
      const c = custOf(inv), k = inv.customerId || c.name; const r = rows[k] = rows[k] || { name: c.name || "Customer", qty: 0, sales: 0, cost: 0, known: true, jobs: new Set() };
      r.qty++; inv.lines.forEach(l => { r.sales += lineEx(inv, l); const pc = prodCost(inv, l); if (pc == null) { if (!inv.jobId) r.known = false; } else r.cost += pc; });
      if (inv.jobId && !r.jobs.has(inv.jobId)) { r.jobs.add(inv.jobId); r.cost += jobCostOf(inv.jobId); }
    });
  }
  const list = Object.values(rows).map(r => Object.assign(r, { sales: r2(r.sales), cost: r2(r.cost), gp: r2(r.sales - r.cost) })).sort((a, b) => (b.known - a.known) || b.gp - a.gp || b.sales - a.sales);
  const known = list.filter(r => r.known), S1 = known.reduce((n, r) => n + r.sales, 0), C1 = known.reduce((n, r) => n + r.cost, 0), all = list.reduce((n, r) => n + r.sales, 0);
  h += '<div class="kpis">' + stat("Sales", money(all), "excl. GST, " + invs.length + " invoice" + (invs.length === 1 ? "" : "s")) + stat("Gross profit", known.length ? money(r2(S1 - C1)) : "–", known.length ? pct(S1 - C1, S1) + " on " + known.length + " of " + list.length : "add costs to see it", S1 - C1 < 0 ? "bad" : "") + "</div>";
  h += '<div class="card"><table class="ctable"><thead><tr><th>' + (by === "product" ? "Product" : "Customer") + "</th><th>Sales</th><th>Cost</th><th>GP</th></tr></thead><tbody>" + list.map(r => '<tr><td><b>' + esc(r.name) + '</b><br><span class="hint">' + (by === "product" ? Math.round(r.qty * 100) / 100 + " sold" : r.qty + " invoice" + (r.qty === 1 ? "" : "s")) + '</span></td><td class="num">' + money(r.sales) + '</td><td class="num">' + (r.known ? money(r.cost) : '<span class="hint">not known</span>') + '</td><td class="num">' + (r.known ? col(r.gp) + "<br>" + pct(r.gp, r.sales) : "–") + "</td></tr>").join("") + "</tbody></table>" +
    '<p class="hint">GP (gross profit) = sales less what went into them, excl. GST. ' + (by === "product" ? "The cost comes from each product's recipe in Profit &amp; costs." : "The cost comes from product recipes and from job costs.") + (list.some(r => !r.known) ? " <b>Not known</b>: " + (by === "product" ? "tap the product in Reports → Profit &amp; costs and add what goes into it." : "some of what they bought has no cost entered yet.") : "") + "</p></div>";
  const tk = takingsIn(from, to);
  if (tk.n) h += '<p class="hint">Over-the-counter takings (' + money(tk.ex) + " excl. GST) aren't split by product, so they're not in this report. They're in Profit &amp; costs.</p>";
  return h;
}

/* ---------- accounting export: Xero, QuickBooks, MYOB / accountant ---------- */
const acCell = v => { const s = String(v == null ? "" : v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const csvOf = rows => rows.map(r => r.map(acCell).join(",")).join("\r\n") + "\r\n";
const auDate = s => s ? s.slice(8, 10) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4) : "";
function acctInvoices() {
  const [from, to] = periodRange(S.rep.period), inB = x => S.data.activeBiz === "all" || x.bizId === S.data.activeBiz;
  return D().invoices.filter(i => !i.sample && i.status !== "draft" && inB(i) && i.date >= from && i.date <= to).sort((a, b) => a.date.localeCompare(b.date) || String(a.number).localeCompare(String(b.number)));
}
function acctCsv(kind) {
  const invs = acctInvoices(), rows = [];
  const unitEx = (inv, l) => { const q = Number(l.qty) || 0; return q ? lineEx(inv, l) / q : 0; };
  const gstOf = (inv, l) => { const reg = inv.taxReg != null ? inv.taxReg : (Number(inv.gst) || 0) > 0; return reg && l.gst ? lineEx(inv, l) * (inv.gstRate != null ? Number(inv.gstRate) : 10) / 100 : 0; };
  if (kind === "xero") {
    rows.push(["*ContactName", "EmailAddress", "POAddressLine1", "POAddressLine2", "POAddressLine3", "POAddressLine4", "POCity", "PORegion", "POPostalCode", "POCountry", "*InvoiceNumber", "Reference", "*InvoiceDate", "*DueDate", "Total", "InventoryItemCode", "*Description", "*Quantity", "*UnitAmount", "Discount", "*AccountCode", "*TaxType", "TaxAmount", "TrackingName1", "TrackingOption1", "TrackingName2", "TrackingOption2", "Currency", "BrandingTheme"]);
    invs.forEach(inv => { const c = custOf(inv), reg = inv.taxReg != null ? inv.taxReg : (Number(inv.gst) || 0) > 0; inv.lines.forEach(l => rows.push([c.name || "Customer", c.email || "", c.address || "", "", "", "", "", "", "", "", inv.number, inv.quoteId ? (quoteById(inv.quoteId) || {}).number || "" : "", auDate(inv.date), auDate(inv.due || inv.date), "", "", l.name, l.qty, (Math.round(unitEx(inv, l) * 10000) / 10000).toFixed(4), "", "200", reg ? (l.gst ? "GST on Income" : "GST Free Income") : "BAS Excluded", r2(gstOf(inv, l)).toFixed(2), "", "", "", "", "AUD", ""])); });
  } else if (kind === "qb") {
    rows.push(["InvoiceNo", "Customer", "InvoiceDate", "DueDate", "Memo", "Item(Product/Service)", "ItemDescription", "ItemQuantity", "ItemRate", "ItemAmount", "ItemTaxCode", "ItemTaxAmount"]);
    invs.forEach(inv => { const c = custOf(inv), reg = inv.taxReg != null ? inv.taxReg : (Number(inv.gst) || 0) > 0; inv.lines.forEach(l => rows.push([inv.number, c.name || "Customer", auDate(inv.date), auDate(inv.due || inv.date), inv.note || "", "Sales", l.name, l.qty, (Math.round(unitEx(inv, l) * 10000) / 10000).toFixed(4), r2(lineEx(inv, l)).toFixed(2), reg ? (l.gst ? "GST" : "GST free") : "", r2(gstOf(inv, l)).toFixed(2)])); });
  } else {
    rows.push(["Invoice number", "Date", "Due date", "Customer", "Customer email", "Description", "Quantity", "Unit price excl. GST", "Amount excl. GST", "GST", "Amount incl. GST", "Tax code", "Status", "Date paid", "Business"]);
    invs.forEach(inv => { const c = custOf(inv), reg = inv.taxReg != null ? inv.taxReg : (Number(inv.gst) || 0) > 0; inv.lines.forEach(l => { const ex = r2(lineEx(inv, l)), g = r2(gstOf(inv, l)); rows.push([inv.number, auDate(inv.date), auDate(inv.due || inv.date), c.name || "", c.email || "", l.name, l.qty, (Math.round(unitEx(inv, l) * 10000) / 10000).toFixed(4), ex.toFixed(2), g.toFixed(2), r2(ex + g).toFixed(2), reg ? (l.gst ? "GST" : "FRE") : "N-T", statusOf(inv).label, auDate(inv.paidAt ? String(inv.paidAt).slice(0, 10) : ""), (bizOf(inv) || {}).name || ""]); }); });
  }
  return { content: csvOf(rows), n: invs.length };
}
function openAcctExport() {
  const [, , label] = periodRange(S.rep.period), n = acctInvoices().length;
  const opt = (k, t, s) => '<button class="exp-opt" type="button" data-acct="' + k + '">' + icon("table") + "<span><b>" + t + "</b><br>" + s + "</span></button>";
  openSheet("acctExp", "Export for your accounts", '<p class="hint" style="margin:0 2px 10px">' + n + " invoice" + (n === 1 ? "" : "s") + " · " + esc(label) + ". Change the period on the Sales screen first if you need to.</p>" + '<div class="stack">' +
    opt("xero", "Xero", "In Xero: Business → Invoices → Import. When it asks, choose <b>Tax exclusive</b>.") +
    opt("qb", "QuickBooks", "In QuickBooks: ⚙ Settings → Import data → Invoices. Amounts are excl. GST, with the GST on each line.") +
    opt("myob", "MYOB or your accountant", "A simple spreadsheet with every invoice line, GST and paid dates. Opens in Excel or Google Sheets.") +
    '</div><p class="hint">Only invoices that have been sent are included, not drafts. Each file lists every invoice line.</p>', '<button class="btn" type="button" data-act="close">Close</button>');
}
async function doAcctExport(kind) {
  const { content, n } = acctCsv(kind); if (!n) return toast("No sent invoices in this period.", true);
  const [, , label] = periodRange(S.rep.period), bn = (activeBiz() || bizList()[0] || {}).name || "ShopMate";
  const name = (bn + " invoices " + label + " " + { xero: "Xero", qb: "QuickBooks", myob: "MYOB" }[kind]).replace(/[^\w\- ]+/g, "").replace(/\s+/g, " ").trim() + ".csv";
  closeSheet();
  if (NATIVE) { const r = await nat("shareFile", { filename: name, content, mime: "text/csv", subject: name.replace(/\.csv$/, "") }); if (!r.ok) toast(r.error || "Couldn't share", true); return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([content], { type: "text/csv" })); a.download = name; a.click(); window.__lastExport = { name, content };
}
{ const _vsl = viewSales; viewSales = function () {
  const h = _vsl.apply(this, arguments);
  if (!/class="empty"/.test(h.slice(0, 2000)) || acctInvoices().length) return h + '<button class="btn" type="button" data-act="acctExp" style="width:100%;margin-top:12px">' + icon("table") + " Export for Xero, QuickBooks or MYOB</button>";
  return h;
}; }

/* ---------- clicks ---------- */
document.addEventListener("input", e => {
  const t = e.target;
  if (t.dataset && t.dataset.ql != null && S.qd) { const l = S.qd.lines[+t.dataset.ql]; if (!l) return; const f = t.dataset.f; l[f] = f === "gst" ? t.checked : f === "name" ? t.value : t.value; renderQTot(); return; }
  if (t.dataset && t.dataset.qe != null && S.qd && t.dataset.qe !== "customerId" && t.dataset.qe !== "bizId") { S.qd[t.dataset.qe] = t.value; return; }
  if (t.dataset && t.dataset.qnc != null && S.qd) { S.qd.newCust[t.dataset.qnc] = t.value; return; }
  if (t.id === "qi_pct") { const q = quoteById(S.qId), el = $("#qiPctAmt"); if (q && el) el.textContent = money(r2(qGross(q.lines) * (Number(t.value) || 0) / 100)); }
});
document.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset && t.dataset.ql != null && S.qd && t.dataset.f === "gst") { const l = S.qd.lines[+t.dataset.ql]; if (l) { l.gst = t.checked; renderQTot(); } return; }
  if (t.dataset && (t.dataset.qe === "customerId" || t.dataset.qe === "bizId") && S.qd) { syncQForm(); S.qd[t.dataset.qe] = t.value; if (t.dataset.qe === "customerId" && t.value !== "__new") { const c = D().customers.find(x => x.id === t.value); if (c && !S.qd.address && c.address) S.qd.address = c.address; } openQuoteEditor(S.qd); return; }
  if (t.name === "qik") { const box = $("#qiPctBox"); if (box) box.hidden = t.value !== "part"; return; }
  if (t.id === "jh_who" && t.tagName === "SELECT") { const o = t.selectedOptions[0], r = $("#jh_rate"); if (o && r && o.dataset.rate) r.value = o.dataset.rate; if (!t.value) { t.outerHTML = '<input id="jh_who" placeholder="Name">'; $("#jh_who").focus(); } }
});
document.addEventListener("click", async e => {
  const t = e.target.closest("button,tr[data-job]"); if (!t) return;
  const ds = t.dataset;
  if (t.tagName === "TR") { if (ds.job && S.view === "reports") openJob(ds.job, "money"); return; }
  if (ds.qf) { S.qF = ds.qf; openQuotes(); return; }
  if (ds.quote) { openQuote(ds.quote); return; }
  if (ds.gpby) { S.rep.gpBy = ds.gpby; renderMain(); return; }
  if (ds.acct) { doAcctExport(ds.acct); return; }
  if (ds.qaddp != null && S.qd) { syncQForm(); const p = (bizById(S.qd.bizId) || curBiz()).products[+ds.qaddp]; if (p) { const ex = S.qd.lines.find(l => l.pid === p.id && Number(l.price) === Number(p.price)); if (ex) ex.qty = (Number(ex.qty) || 0) + 1; else S.qd.lines.push({ pid: p.id, name: p.name, qty: 1, price: Number(p.price) || 0, gst: !!p.gst }); renderQLines(); } return; }
  if (ds.qldel != null && S.qd) { S.qd.lines.splice(+ds.qldel, 1); renderQLines(); return; }
  if (ds.qopeninv) { closeSheet(); openInvoice(ds.qopeninv); return; }
  const q = S.qId ? quoteById(S.qId) : null;
  if (ds.qvsend && q) { const v = (q.vars || []).find(x => x.id === ds.qvsend), c = qCust(q), msg = qVarText(q, v);
    if (c.phone) openUrlSafe("sms:" + String(c.phone).replace(/[^\d+]/g, "") + "?body=" + encodeURIComponent(msg)); else openUrlSafe("https://wa.me/?text=" + encodeURIComponent(msg)); v.sentAt = new Date().toISOString(); qSave(q); return; }
  if (ds.qvok && q) { const v = (q.vars || []).find(x => x.id === ds.qvok); v.status = "approved"; v.approvedAt = new Date().toISOString(); v.approvedBy = qCust(q).name || ""; qSave(q); toast("Variation approved: " + money(v.amount) + " added to the job"); openQuote(q.id); return; }
  if (ds.qvno && q) { const v = (q.vars || []).find(x => x.id === ds.qvno); v.status = "declined"; qSave(q); openQuote(q.id); return; }
  if (ds.jcdel && S.jb) { const i = D().expenses.findIndex(x => x.id === ds.jcdel); if (i >= 0) { D().expenses.splice(i, 1); persist(); if (syncOn()) scheduleSync(1500); } renderJobMoney(); return; }
  if (ds.jhdel && S.jb) { const j = clone(jobById(S.jb.id)); j.labour = (j.labour || []).filter(l => l.id !== ds.jhdel); saveJobRec("jobs", j); renderJobMoney(); return; }
  switch (ds.act) {
    case "qList": openQuotes(); break;
    case "qNew": openQuoteEditor(newQuoteDraft()); break;
    case "qAddLine": syncQForm(); S.qd.lines.push({ name: "", qty: 1, price: "", gst: !!(bizById(S.qd.bizId) || curBiz()).gstRegistered }); renderQLines(); { const ins = document.querySelectorAll('#qLines [data-f="name"]'); if (ins.length) ins[ins.length - 1].focus(); } break;
    case "qImport": syncQForm(); importToQuote(); break;
    case "qSaveQ": syncQForm(); saveQuoteDraft(); break;
    case "qBackToQuote": if (S.qId && quoteById(S.qId)) openQuote(S.qId); else openQuotes(); break;
    case "qEdit": if (q) openQuoteEditor(Object.assign(clone(q), { newCust: { name: "", phone: "", email: "" } })); break;
    case "qCopy": if (q) openQuoteEditor(newQuoteDraft({ bizId: q.bizId, customerId: q.customerId, title: q.title, address: q.address, lines: clone(q.lines), note: q.note })); break;
    case "qShare": if (q) { const b = qBiz(q), c = qCust(q); const r = await nat("share", { pdf: quotePdfModel(q), filename: quotePdfName(q), subject: "Quote " + q.number + " from " + b.name, text: "Hi " + ((c.name || "").split(" ")[0] || "there") + ", here's our quote " + q.number + (q.title ? " for " + q.title : "") + ": " + money(qCalc(q).total) + ". Reply YES to go ahead. " + (b.name || "") }); if (!r.ok) { if (r.error && r.error !== "Cancelled") toast(r.error, true); } else if (q.status === "draft") { q.status = "sent"; q.sentAt = new Date().toISOString(); qSave(q); openQuote(q.id); } } break;
    case "qAccept": if (q) { q.status = "accepted"; q.acceptedAt = new Date().toISOString(); q.acceptedBy = qCust(q).name || ""; qSave(q); toast("Won! " + money(qCalc(q).total)); openQuote(q.id); } break;
    case "qDecline": if (q) { q.status = "declined"; q.declinedAt = new Date().toISOString(); qSave(q); openQuote(q.id); } break;
    case "qReopen": if (q) { q.status = "sent"; qSave(q); openQuote(q.id); } break;
    case "qMakeJob": if (q) { const j = quoteToJob(q); toast("Job made: " + j.name); S.jb = null; openJob(j.id, "crew"); } break;
    case "qInvoice": if (q) openQInvoice(q); break;
    case "qInvGo": qInvoiceGo(); break;
    case "qDel": if (q) { if (!confirmTwice(t)) return; const i = QS().findIndex(x => x.id === q.id); QS().splice(i, 1); persist(); if (syncOn()) scheduleSync(1500); S.qId = null; toast("Quote deleted"); openQuotes(); } break;
    case "qVarNew": openQVar(); break;
    case "qVarSave": if (q) { const desc = $("#qv_desc").value.trim(), amt = Number($("#qv_amt").value); if (!desc || !(amt > 0)) return toast("Add what the work is and its price.", true); q.vars = q.vars || []; q.vars.push({ id: "v" + uid(), desc, amount: r2(amt), gst: $("#qv_gst") ? $("#qv_gst").checked : false, status: "pending", at: new Date().toISOString() }); qSave(q); openQuote(q.id); } break;
    case "jbQuote": { const j = jobById(S.jb.id), cm = D().customers.find(c => (c.name || "").toLowerCase() === String(j.client || "").toLowerCase()); openQuoteEditor(newQuoteDraft({ bizId: j.bizId, jobId: j.id, title: j.name, address: j.address, customerId: cm ? cm.id : "__new", newCust: { name: cm ? "" : j.client || "", phone: "", email: "" } })); break; }
    case "jbInvoice": { const j = jobById(S.jb.id), cm = D().customers.find(c => (c.name || "").toLowerCase() === String(j.client || "").toLowerCase()); const d = newInvoiceDraft(cm ? cm.id : undefined); d.bizId = j.bizId; d.jobLink = j.id; d.note = (d.note ? d.note + "\n\n" : "") + "Job: " + j.name + (j.address ? ", " + j.address : ""); closeSheet(); openInvoiceEditor(d); break; }
    case "jbCost": openJobCost(); break;
    case "jbHours": openJobHours(); break;
    case "jbMoneyBack": S.jb.tab = "money"; renderJobMoney(); break;
    case "jcSave": { const j = jobById(S.jb.id), amt = Number($("#jc_amt").value); if (!(amt > 0)) return toast("Enter the amount.", true);
      const gstIn = $("#jc_gst") ? $("#jc_gst").checked : false, cat = $("#jc_type").value, desc = $("#jc_desc").value.trim();
      D().expenses.push({ id: "e" + uid(), bizId: j.bizId, jobId: j.id, date: $("#jc_date").value || todayStr(), supplier: $("#jc_sup").value.trim(), cat, desc: (desc || catName(cat)) + " – " + j.name, amount: r2(amt), gst: gstIn ? r2(amt / 11) : 0, method: "Bank transfer", repeat: null, createdAt: new Date().toISOString() });
      persist(); if (syncOn()) scheduleSync(1500); S.jb.tab = "money"; renderJobMoney(); toast("Cost added to the job and your expenses"); break; }
    case "jhSave": { const j = clone(jobById(S.jb.id)), el = $("#jh_who"), hours = Number($("#jh_hours").value), rate = Number($("#jh_rate").value) || 0;
      if (!(hours > 0)) return toast("Enter the hours.", true);
      const who = el.tagName === "SELECT" ? (el.selectedOptions[0] || {}).textContent : el.value.trim();
      j.labour = (j.labour || []).concat([{ id: "l" + uid(), date: $("#jh_date").value || todayStr(), who: who || "Worker", staffId: el.tagName === "SELECT" ? el.value : "", hours, rate: r2(rate) }]);
      saveJobRec("jobs", j); S.jb.tab = "money"; renderJobMoney(); break; }
    case "acctExp": openAcctExport(); break;
  }
});
function confirmTwice(btn) { if (btn.dataset.sure) return true; btn.dataset.sure = "1"; const o = btn.textContent; btn.textContent = "Tap again to delete"; setTimeout(() => { if (btn.isConnected) { btn.textContent = o; delete btn.dataset.sure; } }, 3000); return false; }
// back button: from a quote screen go to the list
{ const _ob = window.onBack; window.onBack = function () {
  if (S.sheet && ["quote", "qInv", "qVar"].includes(S.sheet.kind || S.sheet)) { if ((S.sheet.kind || S.sheet) === "quote") openQuotes(); else openQuote(S.qId); return true; }
  if (S.sheet && (S.sheet.kind || S.sheet) === "quoteEdit") { if (S.qd && S.qd.id) openQuote(S.qd.id); else openQuotes(); return true; }
  if (S.sheet && ["jobCost", "jobHours"].includes(S.sheet.kind || S.sheet)) { S.jb.tab = "money"; renderJobMoney(); return true; }
  return _ob ? _ob.apply(this, arguments) : false;
}; }
// the AI assistant knows about quotes
{ const _ag2 = appGuide; appGuide = function () { return _ag2.apply(this, arguments) + (featOn("quotes") ? "\nQUOTES (More → Quotes): make a quote (or import one from TilingAI, PaintingAI or ElectricalAI as CSV/JSON), send it as a PDF, tap 'Customer said yes', make it a job, then invoice the whole job, a deposit/progress %, or the balance. Variations: extra work priced on the quote, sent to the customer to approve. Each job has a Money tab with materials, subbies and hours, showing the gross profit. Reports → GP report shows gross profit by product, customer or job. Reports → Sales has 'Export for Xero, QuickBooks or MYOB'." : ""); }; }

/* ================= how many businesses a licence key covers ================= */
// 0 or nothing = no limit. The owner sets it per key; trials follow licence.json "trialBiz" (none by default).
function licBizMax() {
  if (memberNow()) return 0;
  const st = licState(), c = licLS("sm-lic") || {};
  if (st.kind === "licensed") return Number(c.biz) > 0 ? Number(c.biz) : 0;
  if (st.kind === "trial" || st.kind === "free") return Number(licCfg().trialBiz) > 0 ? Number(licCfg().trialBiz) : 0;
  return 0;
}
const licBizText = n => n + " business" + (n === 1 ? "" : "es");
function licBizBlocked() { const m = licBizMax(); return m > 0 && bizList().length >= m ? m : 0; }
function openBizLimit(m) {
  openSheet("bizLimit", "Business limit reached", '<div class="card stack"><p style="margin:0">Your licence covers <b>' + licBizText(m) + "</b>, and you have " + licBizText(bizList().length) + ".</p>" +
    '<p class="hint" style="margin:0">To add another business, ask us for a licence that covers more businesses, or put the new key in Settings → Licence &amp; subscription.</p></div>',
    '<button class="btn" type="button" data-act="close">Close</button><button class="btn pri" type="button" data-act="licGo">Licence settings</button>');
}
{ const _obe = openBizEditor; openBizEditor = function (id) { const m = !id && licBizBlocked(); if (m) return openBizLimit(m); return _obe.apply(this, arguments); }; }
{ const _sbz = saveBiz; saveBiz = function () { const m = S.bd && !S.bd.id && licBizBlocked(); if (m) { closeSheet(); return openBizLimit(m); } return _sbz.apply(this, arguments); }; }
{ const _ll = licLine; licLine = function (st) {
  const r = _ll.apply(this, arguments), m = licBizMax();
  if (st && st.kind === "licensed" && m) return r + " · covers " + licBizText(m) + (bizList().length > m ? " (you have " + bizList().length + ")" : "");
  if (st && st.kind === "licensed" && st.plan === "owner") return r + " · unlimited businesses";
  return r;
}; }
document.addEventListener("change", async e => {
  const s = e.target.closest && e.target.closest("[data-lobiz]"); if (!s) return;
  const key = s.dataset.lobiz, n = Number(s.value); s.disabled = true;
  const r = await loCall({ action: "setBiz", key, businesses: n }); s.disabled = false;
  if (!r.ok) { toast(r.error || "Couldn't change it", true); renderSettings(); return; }
  const o = loState(), x = (o.list || []).find(y => y.key === key); if (x) x.businesses = r.businesses;
  toast(key + " now covers " + (r.businesses ? licBizText(r.businesses) : "unlimited businesses"));
});

/* ================= leaving an invoice takes you back to where you were, with that invoice highlighted ================= */
{ const _oi = openInvoice; openInvoice = function (id) {
  const k = S.sheet && S.sheet.kind;
  if (!S.invFrom || !k || !["inv", "invEdit", "send", "pay", "rem", "newrem", "sched", "repeat", "deduct"].includes(k)) {
    if (k === "cust" && S.draft && S.draft.id) S.invFrom = { cust: S.draft.id, y: ($(".sheet-b") || {}).scrollTop || 0 };
    else if (!k) S.invFrom = { view: S.view, y: window.scrollY };
    else S.invFrom = null;
  }
  if (S.invFrom) S.invFrom.inv = id;
  return _oi.apply(this, arguments);
}; }
document.addEventListener("change", e => { if (e.target.dataset && e.target.dataset.cshow && S.ct) { S.ct.f = e.target.value; custRefresh(); } });
function markRow(root, id) {
  document.querySelectorAll(".row-hl").forEach(x => x.classList.remove("row-hl"));
  const row = root && root.querySelector('[data-open-inv="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]');
  if (!row) return null;
  row.classList.add("row-hl", "row-flash"); setTimeout(() => row.classList.remove("row-flash"), 1600);
  return row;
}
function backFromInvoice() {
  const f = S.invFrom; S.invFrom = null; if (!f) return;
  if (f.cust) {
    const c = D().customers.find(x => x.id === f.cust); if (!c) return;
    openCustomer(c);
    const sb = $(".sheet-b"); if (sb) sb.scrollTop = f.y || 0;
    const row = markRow($("#sheet"), f.inv);
    if (row && sb) { const r = row.getBoundingClientRect(), b = sb.getBoundingClientRect(); if (r.top < b.top || r.bottom > b.bottom) row.scrollIntoView({ block: "center" }); }
    return;
  }
  if (f.view && f.view !== S.view) return;
  window.scrollTo(0, f.y || 0);
  const row = markRow($("#main"), f.inv);
  if (row) { const r = row.getBoundingClientRect(); if (r.top < 80 || r.bottom > window.innerHeight - 140) row.scrollIntoView({ block: "center" }); }
}
{ const _cs = closeSheet; closeSheet = function () {
  const wasInv = S.sheet && ["inv", "pay", "send"].includes(S.sheet.kind) && S.invFrom, wasCust = S.sheet && S.sheet.kind === "cust" && S.ct && S.ct.id;
  const r = _cs.apply(this, arguments);
  if (wasCust) setTimeout(() => { if (S.sheet || S.view !== "customers") return; document.querySelectorAll(".row-hl").forEach(x => x.classList.remove("row-hl")); const row = document.querySelector('#main [data-open-cust="' + (window.CSS && CSS.escape ? CSS.escape(wasCust) : wasCust) + '"]'); if (!row) return; row.classList.add("row-hl", "row-flash"); setTimeout(() => row.classList.remove("row-flash"), 1600); const q = row.getBoundingClientRect(); if (q.top < 80 || q.bottom > window.innerHeight - 140) row.scrollIntoView({ block: "center" }); }, 0);
  if (wasInv) setTimeout(() => { if (!S.sheet && S.invFrom) backFromInvoice(); }, 0);
  return r;
}; }
{ const _gt = goTab; goTab = function () { S.invFrom = null; document.querySelectorAll(".row-hl").forEach(x => x.classList.remove("row-hl")); return _gt.apply(this, arguments); }; }
// keep the highlight when the list is redrawn (e.g. after marking it paid)
{ const _rm6 = renderMain; renderMain = function () { const hl = document.querySelector("#main .row-hl"), id = hl && hl.dataset.openInv, cid = hl && hl.dataset.openCust; const r = _rm6.apply(this, arguments); if (id) { const row = document.querySelector('#main [data-open-inv="' + id + '"]'); if (row) row.classList.add("row-hl"); } if (cid) { const row = document.querySelector('#main [data-open-cust="' + cid + '"]'); if (row) row.classList.add("row-hl"); } return r; }; }

/* ================= goods received from a customer: take it off what they owe ================= */
const owingInvs = custId => D().invoices.filter(i => i.customerId === custId && !i.sample && i.status !== "paid" && i.status !== "draft" && (Number(i.total) || 0) > 0);
function deductFromInvoice(inv, amt, what, date) {
  const line = { name: "Less: " + what + " (" + niceDate(date) + ")", qty: 1, price: -r2(amt), gst: false };
  const lines = (inv.lines || []).concat([line]), c = invCalc(Object.assign({}, inv, { lines }));
  const extra = { lines, total: c.total, gst: c.gst, subtotal: c.subtotal, gstFree: c.gstFree, deducted: r2((Number(inv.deducted) || 0) + amt) };
  if (c.total <= 0.004) Object.assign(extra, { status: "paid", paidAt: new Date().toISOString(), paidBy: "goods" });
  const next = logInv(inv, "Took off " + money(amt) + " for " + what + (c.total <= 0.004 ? " · now fully paid" : " · " + money(c.total) + " still owing"), extra);
  (async () => {
    const ids = pendingRems(inv.id).map(r => r.id);
    if (!ids.length) return;
    if (next.status === "paid") { await cancelReminders(ids); return; }
    const auto = pendingRems(inv.id).filter(r => r.rule != null).map(r => r.id); if (!auto.length) return;
    await cancelReminders(auto); S.data.reminders = S.data.reminders.filter(r => !auto.includes(r.id)); persist();
    try { await autoReminder(D().invoices.find(i => i.id === inv.id), true); } catch (e) { }
  })();
  return next;
}
function openDeduct(opts) {
  const c = D().customers.find(x => x.id === opts.custId) || {}, list = owingInvs(opts.custId), owe = r2(list.reduce((n, i) => n + (Number(i.total) || 0), 0));
  const inv = opts.invId ? D().invoices.find(i => i.id === opts.invId) : null;
  S.ded = { custId: opts.custId, invId: opts.invId || null, back: opts.back || null };
  const mode = (k, t, s, on) => '<label class="exp-opt qopt"><input type="radio" name="dmode" value="' + k + '"' + (on ? " checked" : "") + "><span><b>" + esc(t) + "</b><br>" + esc(s) + "</span></label>";
  const body = '<div class="card stack"><p style="margin:0"><b>' + esc(c.name || "This customer") + "</b> owes " + money(owe) + " on " + list.length + " invoice" + (list.length === 1 ? "" : "s") + ".</p>" +
    '<div class="field"><label for="dd_what">What you got from them</label><input id="dd_what" value="Goods received" placeholder="e.g. 2 boxes of cups, rice, cleaning"></div>' +
    '<div class="grid2"><div class="field"><label for="dd_amt">Value $</label><input id="dd_amt" type="number" inputmode="decimal" placeholder="e.g. 250"></div><div class="field"><label for="dd_date">Date</label><input id="dd_date" type="date" value="' + todayStr() + '"></div></div></div>' +
    '<div class="stack">' + (inv ? mode("this", "Take it off " + (inv.number || "this invoice"), money(inv.total) + " owing on it. Anything left over comes off their other invoices.", true) : "") +
    mode("oldest", "Oldest invoices first", "Clears their oldest unpaid invoices first.", !inv) +
    mode("newest", "Latest invoice first", "Takes it off their newest invoice first.", false) + "</div>" +
    '<p class="hint">Each invoice gets a "Less: …" line, so the customer sees it when you send it again. An invoice that reaches $0 is marked paid. If the value is more than they owe, the rest is kept as credit for their next invoice.</p>';
  openSheet("deduct", "Goods received from " + (c.name || "customer"), body, '<button class="btn" type="button" data-act="dedBack">Cancel</button><button class="btn pri" type="button" data-act="dedGo">Take it off</button>');
}
function doDeduct() {
  const d = S.ded, amt = r2($("#dd_amt").value), what = ($("#dd_what").value || "").trim() || "Goods received", date = $("#dd_date").value || todayStr();
  if (!(amt > 0)) return toast("Enter the value of what you got.", true);
  const mode = (document.querySelector('[name="dmode"]:checked') || {}).value || "oldest";
  let list = owingInvs(d.custId).sort((a, b) => (a.date || "").localeCompare(b.date || "") || String(a.number).localeCompare(String(b.number)));
  if (mode === "newest") list.reverse();
  if (mode === "this" && d.invId) { const me = list.find(i => i.id === d.invId) || D().invoices.find(i => i.id === d.invId); list = [me].concat(list.filter(i => i.id !== d.invId)).filter(Boolean); }
  let left = amt; const touched = [];
  for (const inv of list) { if (left <= 0.004) break; const take = r2(Math.min(left, Number(inv.total) || 0)); if (take <= 0) continue; deductFromInvoice(inv, take, what, date); touched.push((inv.number || "invoice") + " −" + money(take)); left = r2(left - take); }
  const c = D().customers.find(x => x.id === d.custId);
  if (left > 0.004 && c) saveDoc("customers", Object.assign({}, c, { credit: r2((Number(c.credit) || 0) + left), creditNote: what }));
  toast(touched.length ? touched.join(", ") + (left > 0.004 ? " · " + money(left) + " kept as credit" : "") : money(left) + " kept as credit for their next invoice");
  const back = d.back; S.ded = null; closeSheet();
  if (back && back.inv) openInvoice(back.inv); else if (back && back.cust && c) openCustomer(D().customers.find(x => x.id === c.id));
}
{ const _oi2 = openInvoice; openInvoice = function (id) {
  S.curInv = id;
  const r = _oi2.apply(this, arguments);
  const inv = D().invoices.find(x => x.id === id), acts = document.querySelector("#invMenu") || document.querySelector("#sheet .actions");
  if (inv && acts && !inv.sample && inv.status !== "paid" && (Number(inv.total) || 0) > 0 && (!memberNow() || canSec("invoices", true)))
    { const del = acts.querySelector('[data-act="delInvoice"]'), h = '<button class="btn" type="button" data-act="dedInv">➖ Take off goods you got from them</button>'; if (del) del.insertAdjacentHTML("beforebegin", h); else acts.insertAdjacentHTML("beforeend", h); }
  return r;
}; }
{ const _oc = openCustomer; openCustomer = function (c) {
  const r = _oc.apply(this, arguments);
  const sb = $("#sheet .sheet-b .in"); if (!sb) return r;
  const bn = $("#custBanners");
  if (!bn) { sb.insertAdjacentHTML("afterbegin", '<button class="btn" type="button" data-act="ctPickOne" style="width:100%;margin-bottom:10px">📇 Fill in from your phone contacts</button>'); return r; }
  if (c && c.id) {
    const owe = owingInvs(c.id).reduce((n, i) => n + (Number(i.total) || 0), 0), cr = Number(c.credit) || 0;
    let h = "";
    if (cr > 0) h += '<div class="banner"><span><b>' + money(cr) + " credit</b> from " + esc(c.creditNote || "goods received") + ". It comes off their next invoice.</span></div>";
    if (owe > 0) h += '<button class="cv-link" type="button" data-act="dedCust">➖ Goods you got from them <span>›</span></button>';
    bn.innerHTML = h;
  }
  return r;
}; }
// their credit comes off the next invoice
{ const _rnc = renderNewCust; renderNewCust = function () {
  const r = _rnc.apply(this, arguments);
  const d = S.draft, box = $("#newCustBox"); if (!d || !box) return r;
  const c = D().customers.find(x => x.id === d.customerId), cr = c ? Number(c.credit) || 0 : 0;
  if (cr > 0 && !d.creditUsed) box.insertAdjacentHTML("beforeend", '<div class="banner" style="margin-top:8px"><span>' + esc(c.name) + " has <b>" + money(cr) + " credit</b> (" + esc(c.creditNote || "goods received") + ').</span><button class="btn sm" type="button" data-act="useCredit">Use it</button></div>');
  return r;
}; }
{ const _si2 = saveInvoice; saveInvoice = function () {
  const d = S.draft, used = d && d.creditUsed, cid = d && d.customerId, before = new Set(D().invoices.map(i => i.id)), editId = d && d.id;
  const r = _si2.apply(this, arguments);
  if (used && cid) { const saved = editId ? D().invoices.find(i => i.id === editId) : D().invoices.find(i => !before.has(i.id));
    const c = D().customers.find(x => x.id === cid);
    if (saved && c && (saved.lines || []).some(l => /^Less: credit for /.test(l.name || ""))) saveDoc("customers", Object.assign({}, c, { credit: Math.max(0, r2((Number(c.credit) || 0) - used)) })); }
  return r;
}; }

/* ================= phone contacts: import customers, or fill one in ================= */
function vcfParse(text) {
  const raw = String(text || "").replace(/\r\n[ \t]/g, "").replace(/\n[ \t]/g, "").split(/\r?\n/), out = []; let cur = null;
  const val = l => l.slice(l.indexOf(":") + 1).replace(/\\,/g, ",").replace(/\;/g, ";").replace(/\\n/gi, " ").trim();
  raw.forEach(l => {
    const k = l.split(":")[0].toUpperCase();
    if (k === "BEGIN") cur = { name: "", phones: [], emails: [], address: "", company: "" };
    else if (k === "END") { if (cur && (cur.phones.length || cur.emails.length)) { if (!cur.name) cur.name = cur.company || cur.phones[0] || cur.emails[0]; out.push(cur); } cur = null; }
    else if (!cur) return;
    else if (k.startsWith("FN")) cur.name = val(l);
    else if (k.startsWith("N") && !k.startsWith("NOTE") && !k.startsWith("NICK") && !cur.name) cur.name = val(l).split(";").filter(Boolean).reverse().join(" ");
    else if (k.startsWith("TEL") || /\.TEL/.test(k)) cur.phones.push(val(l));
    else if (k.startsWith("EMAIL") || /\.EMAIL/.test(k)) cur.emails.push(val(l));
    else if ((k.startsWith("ADR") || /\.ADR/.test(k)) && !cur.address) cur.address = val(l).split(";").map(s => s.trim()).filter(Boolean).join(", ");
    else if (k.startsWith("ORG") && !cur.company) cur.company = val(l).split(";")[0];
  });
  return out;
}
const phKey = p => { let d = String(p || "").replace(/[^\d+]/g, ""); if (d.startsWith("+61")) d = "0" + d.slice(3); if (d.startsWith("61") && d.length === 11) d = "0" + d.slice(2); return d.replace(/\D/g, ""); };
const bestPhone = ps => (ps || []).find(p => /^04/.test(phKey(p))) || (ps || [])[0] || "";
function knownCustomer(ct) {
  const ph = (ct.phones || []).map(phKey).filter(Boolean), em = (ct.emails || []).map(e => e.toLowerCase());
  const list = S.ct && S.ct.as === "workers" ? D().staff : D().customers;
  return list.find(c => (c.phone && ph.includes(phKey(c.phone))) || (c.email && em.includes(String(c.email).toLowerCase())));
}
const canAddWorkers = () => featOn("staff") && canSec("staff", true) && !memberNow();
async function loadContacts() {
  if (NATIVE && !DESKTOP && window.GPNative && typeof window.GPNative.readContacts === "function") {
    const r = await nat("readContacts", {}); S.leftAt = 0;
    if (r.ok) return r.contacts || [];
    toast(r.error || "Couldn't read your contacts", true); return null;
  }
  return undefined; // no phone contacts here: offer a contacts file instead
}
async function openContacts(mode, as) {
  S.ct = { mode, as: as || "customers", list: null, q: "", sel: {} };
  openSheet("contacts", mode === "one" ? "Pick a contact" : "Add customers from contacts", '<p class="hint">Opening your contacts…</p>', '<button class="btn" type="button" data-act="ctClose">Cancel</button>');
  const list = await loadContacts();
  if (list === null) { if (S.sheet && S.sheet.kind === "contacts") ctClose(); return; }
  if (list === undefined) { renderContactsSource(); return; }
  S.ct.list = list; renderContacts();
}
function renderContactsSource() {
  const can = "contacts" in navigator && navigator.contacts && typeof navigator.contacts.select === "function";
  openSheet("contacts", "Contacts", '<div class="card stack">' + (can ? '<button class="btn pri" type="button" data-act="ctBrowser">📇 Choose from this phone\'s contacts</button>' : "") +
    '<button class="btn' + (can ? "" : " pri") + '" type="button" data-act="ctVcf">📂 Open a contacts file (.vcf)</button>' +
    '<p class="hint" style="margin:0">' + (IOS ? "On iPhone: open the Contacts app, open a contact (or a list), tap <b>Share Contact</b>, then <b>Save to Files</b>. Come back here and open that file." : "Export your contacts as a .vcf file (from Google Contacts, Outlook or your phone's Contacts app), then open it here.") + "</p></div>",
    '<button class="btn" type="button" data-act="ctClose">Cancel</button>');
}
function renderContacts() {
  const s = S.ct; if (!s || !s.list) return;
  const q = s.q.toLowerCase(), shown = s.list.filter(ct => !q || [ct.name, ct.company].concat(ct.phones, ct.emails).join(" ").toLowerCase().includes(q)).slice(0, 300);
  const n = Object.keys(s.sel).length;
  const rows = shown.map((ct, i) => { const known = knownCustomer(ct), key = ct.id || ct.name + "|" + (ct.phones[0] || ct.emails[0] || i), sel = !!s.sel[key];
    return '<label class="row ctrow" style="cursor:pointer"' + (s.mode === "one" ? ' data-ctone="' + esc(key) + '"' : "") + '>' + (s.mode === "one" ? "" : '<input type="checkbox" data-ctsel="' + esc(key) + '"' + (sel ? " checked" : "") + (known ? " disabled" : "") + ">") +
      '<div class="main"><div class="t">' + esc(ct.name || "No name") + (ct.company && ct.company !== ct.name ? ' <span class="hint">' + esc(ct.company) + "</span>" : "") + '</div><div class="sub">' + esc([bestPhone(ct.phones), ct.emails[0]].filter(Boolean).join(" · ")) + "</div></div>" + (known ? '<span class="pill p-paid">' + (s.as === "workers" ? "In team" : "Customer") + "</span>" : "") + "</label>"; }).join("");
  s.keys = {}; shown.forEach((ct, i) => { s.keys[ct.id || ct.name + "|" + (ct.phones[0] || ct.emails[0] || i)] = ct; });
  const asSeg = s.mode === "one" || !canAddWorkers() ? "" : '<div class="seg" role="group" aria-label="Add them as"><button type="button" data-ctas="customers" aria-pressed="' + (s.as !== "workers") + '">👥 Customers</button><button type="button" data-ctas="workers" aria-pressed="' + (s.as === "workers") + '">🗓️ My team</button></div>';
  const body = asSeg + '<div class="field"><label for="ct_q">Search</label><input id="ct_q" type="search" data-ctq value="' + esc(s.q) + '" placeholder="Name, number or email"></div>' +
    '<p class="hint" style="margin:4px 2px 8px">' + s.list.length + " contact" + (s.list.length === 1 ? "" : "s") + (shown.length < s.list.length ? " · showing " + shown.length : "") + ". Nothing is sent anywhere: they stay on this phone.</p><div class=\"list\">" + (rows || '<p class="hint">No contacts match.</p>') + "</div>";
  const keep = $(".sheet-b") ? $(".sheet-b").scrollTop : 0, focus = document.activeElement && document.activeElement.id === "ct_q";
  const noun = s.as === "workers" ? "worker" : "customer";
  openSheet("contacts", s.mode === "one" ? "Pick a contact" : "Add from your contacts", body, '<button class="btn" type="button" data-act="ctClose">Cancel</button>' + (s.mode === "one" ? "" : '<button class="btn pri" type="button" data-act="ctAdd"' + (n ? "" : " disabled") + ">Add " + (n || "") + " " + noun + (n === 1 ? "" : "s") + "</button>"));
  const sb = $(".sheet-b"); if (sb) sb.scrollTop = keep;
  if (focus) { const i = $("#ct_q"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
}
function ctToCustomer(ct) { return { name: (ct.name || ct.company || "").trim(), phone: bestPhone(ct.phones), email: (ct.emails || [])[0] || "", address: ct.address || "" }; }
function ctClose() {
  const s = S.ct; S.ct = null; closeSheet();
  if (s && s.mode === "one" && s.back) { openCustomer(s.back.id ? D().customers.find(x => x.id === s.back.id) || null : null, true); Object.assign(S.draft, s.back.draft || {}); refillCust(); }
}
function refillCust() { const d = S.draft; if (!d) return; ["name", "phone", "email", "address"].forEach(k => { const el = $("#c_" + k); if (el) el.value = d[k] || ""; }); }
document.addEventListener("input", e => { const t = e.target; if (t.dataset && t.dataset.ctq != null && S.ct) { S.ct.q = t.value; renderContacts(); } });
document.addEventListener("change", e => { const t = e.target; if (t.dataset && t.dataset.ctsel && S.ct) { if (t.checked) S.ct.sel[t.dataset.ctsel] = S.ct.keys[t.dataset.ctsel]; else delete S.ct.sel[t.dataset.ctsel]; const n = Object.keys(S.ct.sel).length, b = document.querySelector('[data-act="ctAdd"]'); if (b) { b.disabled = !n; b.textContent = "Add " + (n || "") + " " + (S.ct.as === "workers" ? "worker" : "customer") + (n === 1 ? "" : "s"); } } });
document.addEventListener("click", async e => {
  const one = e.target.closest("[data-ctone]");
  if (one && S.ct && S.ct.mode === "one") { e.preventDefault(); const ct = S.ct.keys[one.dataset.ctone], back = S.ct.back || {}; S.ct = null; closeSheet();
    openCustomer(back.id ? D().customers.find(x => x.id === back.id) || null : null, true); Object.assign(S.draft, back.draft || {}, ctToCustomer(ct)); refillCust(); toast("Filled in from " + (ct.name || "contacts") + ". Check it, then Save."); return; }
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.ctas && S.ct) { S.ct.as = t.dataset.ctas; S.ct.sel = {}; renderContacts(); return; }
  switch (t.dataset.act) {
    case "dedInv": { const inv = D().invoices.find(i => i.id === S.curInv); if (inv) openDeduct({ custId: inv.customerId, invId: inv.id, back: { inv: inv.id } }); break; }
    case "dedCust": { const d = S.draft; if (d && d.id) openDeduct({ custId: d.id, back: { cust: d.id } }); break; }
    case "dedBack": { const b = S.ded && S.ded.back; S.ded = null; closeSheet(); if (b && b.inv) openInvoice(b.inv); else if (b && b.cust) openCustomer(D().customers.find(x => x.id === b.cust)); break; }
    case "dedGo": doDeduct(); break;
    case "useCredit": { const d = S.draft, c = D().customers.find(x => x.id === d.customerId); if (!c) break; const gross = d.lines.reduce((n, l) => n + (Number(l.qty) || 0) * (Number(l.price) || 0), 0); if (!(gross > 0)) { toast("Add the items first, then use the credit.", true); break; } const use = r2(Math.min(Number(c.credit) || 0, gross));
      d.lines.push({ name: "Less: credit for " + (c.creditNote || "goods received"), qty: 1, price: -use, gst: false, credit: true }); d.creditUsed = use; renderLines(); renderNewCust(); toast(money(use) + " credit taken off"); break; }
    case "ctImport": openContacts("many"); break;
    case "ctPickOne": { const d = S.draft ? clone(S.draft) : {}; ["name", "phone", "email", "address", "note"].forEach(k => { const el = $("#c_" + k); if (el) d[k] = el.value; }); const back = { id: d.id || null, draft: d }; await openContacts("one"); if (S.ct) S.ct.back = back; break; }
    case "ctClose": ctClose(); break;
    case "ctBrowser": { try { const res = await navigator.contacts.select(["name", "tel", "email", "address"], { multiple: S.ct && S.ct.mode !== "one" }); S.ct.list = (res || []).map((x, i) => ({ id: "w" + i, name: (x.name || [])[0] || "", phones: x.tel || [], emails: x.email || [], address: ((x.address || [])[0] || {}).addressLine ? x.address[0].addressLine.join(", ") : "", company: "" })); if (S.ct.mode !== "one") S.ct.list.forEach(ct => { if (!knownCustomer(ct)) S.ct.sel[ct.id] = ct; }); renderContacts(); } catch (er) { toast("Couldn't open contacts", true); } break; }
    case "ctVcf": { const i = document.createElement("input"); i.type = "file"; i.accept = ".vcf,text/vcard,text/x-vcard"; i.onchange = async () => { const f = i.files[0]; if (!f) return; const list = vcfParse(await f.text()); if (!list.length) return toast("No contacts with a phone or email in that file.", true); S.ct.list = list; renderContacts(); }; i.click(); break; }
    case "ctAdd": { const s = S.ct; if (!s) break; let n = 0; const now = new Date().toISOString();
      if (s.as === "workers") {
        Object.values(s.sel).forEach(ct => { if (!ct || knownCustomer(ct)) return; const c = ctToCustomer(ct); if (!c.name) return;
          S.data.staff.push({ id: "w" + uid(), bizId: curBiz().id, name: c.name, phone: c.phone, email: c.email, role: "", type: "employee", rate: "", satRate: "", sunRate: "", phRate: "", superPct: 12, taxPct: "", bsb: "", acc: "", accName: "", active: true, color: WCOL[D().staff.length % WCOL.length], createdAt: now }); n++; });
        persist(); if (typeof syncOn === "function" && syncOn()) scheduleSync(1500); S.ct = null; closeSheet(); S.staffTab = "workers"; goTab("staff", true); toast(n + " worker" + (n === 1 ? "" : "s") + " added. Tap each one to set their pay rate."); break;
      }
      Object.values(s.sel).forEach(ct => { if (!ct || knownCustomer(ct)) return; const c = Object.assign({ id: uid(), bizId: curBiz().id, note: "", createdAt: now }, ctToCustomer(ct)); if (!c.name) return; S.data.customers.push(c); n++; });
      sortAll(); persist(); if (typeof syncOn === "function" && syncOn()) scheduleSync(1500); S.ct = null; closeSheet(); goTab("customers"); toast(n + " customer" + (n === 1 ? "" : "s") + " added"); break; }
    case "ctWorkers": openContacts("many", "workers"); break;
  }
});
{ const _vc = viewCustomers; viewCustomers = function () {
  const h = _vc.apply(this, arguments);
  const btn = '<button class="btn pri" type="button" data-act="ctImport" style="width:100%;margin-bottom:10px">📇 Add customers from your phone contacts</button>';
  return memberNow() && !canSec("customers", true) ? h : h.replace(/(<div class="sec"><h2>Customers<\/h2>)/, btn + "$1");
}; }


/* ================= invoice storage: every invoice kept as a PDF in a Drive folder and/or a folder on the phone (OneDrive too) ================= */
// PDF copies on the device: on for the computer (OneDrive), off on phones to keep phone storage low; Drive holds them
let _isDesk = null; const isDesk = () => _isDesk === null ? (_isDesk = !!nativeInfo().desktop) : _isDesk;
function storeCfg() { return Object.assign({ drive: true, folderUrl: "", phone: isDesk() }, (S.data && settings().store) || {}); }
function driveFolderId(u) { const s = String(u || ""); const m = /\/folders\/([A-Za-z0-9_-]{10,})/.exec(s) || /[?&]id=([A-Za-z0-9_-]{10,})/.exec(s) || /^([A-Za-z0-9_-]{20,})$/.exec(s.trim()); return m ? m[1] : ""; }
const canKeep = () => NATIVE && !!window.GPNative && typeof window.GPNative.keep === "function" && !(S.data && S.data.memberLink);
const canPhoneFolder = () => canKeep() && typeof window.GPNative.pickFolder === "function";
function phoneFolder() { try { return canPhoneFolder() ? JSON.parse(window.GPNative.folderInfo()) : { set: false }; } catch (e) { return { set: false }; } }
function keepSigs() { try { return JSON.parse(localStorage.getItem("gp-kept") || "{}"); } catch (e) { return {}; } }
function keepSig(inv) { return JSON.stringify([inv.number, inv.date, inv.due, inv.lines, inv.total, inv.gst, inv.customerId, inv.customer, inv.status, inv.paidAt, inv.note, inv.specials, inv.bizId, inv.discount, inv.deposit]); }
function keepTargets() { const c = storeCfg(); return { drive: !!c.drive && hasLink(), phone: !!c.phone && !!phoneFolder().set }; }
const KQ = { list: [], busy: false, t: 0, warned: false };
function queueKeep(id, now) {
  if (!canKeep()) return;
  const k = keepTargets(); if (!k.drive && !k.phone) return;
  if (!KQ.list.includes(id)) KQ.list.push(id);
  clearTimeout(KQ.t); KQ.t = setTimeout(runKeep, now ? 50 : 2500);
}
async function runKeep(report) {
  if (KQ.busy) return; KQ.busy = true;
  let done = 0, failed = 0, lastErr = "";
  try {
    while (KQ.list.length) {
      const id = KQ.list.shift(), inv = D().invoices.find(x => x.id === id);
      if (!inv || inv.sample) continue;
      const sig = keepSig(inv), sigs = keepSigs(), k = keepTargets();
      if (!report && sigs[id] === sig + "|" + k.drive + k.phone) continue;
      if (!k.drive && !k.phone) break;
      const clean = x => String(x || "").replace(/[\\/:*?"<>|#%&{}!'@`=+]+/g, "").replace(/\s+/g, " ").trim();
      const r = await nat("keep", { link: link(), drive: k.drive, phone: k.phone, pdf: pdfModel(inv), filename: pdfName(inv), prefix: inv.number ? clean(inv.number) + " - " : "", folder: clean(bizOf(inv).name) || "My business", folderId: driveFolderId(storeCfg().folderUrl) });
      const errs = [];
      if (k.drive && !(r.drive && r.drive.ok)) errs.push("Drive: " + ((r.drive && r.drive.error) || r.error || "not saved"));
      if (k.phone && !(r.phone && r.phone.ok)) errs.push("Folder: " + ((r.phone && r.phone.error) || r.error || "not saved"));
      if (errs.length) { failed++; lastErr = errs.join(" · "); }
      else { done++; const s2 = keepSigs(); s2[id] = sig + "|" + k.drive + k.phone; try { localStorage.setItem("gp-kept", JSON.stringify(s2)); } catch (e) { } }
      if (report) { const el = $("#keepRes"); if (el) el.textContent = "Saved " + done + (failed ? " · " + failed + " not saved" : "") + (KQ.list.length ? " · " + KQ.list.length + " to go…" : ""); }
    }
  } finally { KQ.busy = false; }
  if (failed && (report || !KQ.warned)) { KQ.warned = true; toast("Invoice copy not saved. " + lastErr, true); }
  if (report) { const el = $("#keepRes"); if (el) el.textContent = failed ? "Saved " + done + ", " + failed + " not saved: " + lastErr : "All " + done + " invoices saved."; if (!failed) toast("All invoices saved"); }
}
// invoices made before (or on another device, or imported) are filled in quietly in the background
function keepBackfill() { try { if (!canKeep() || D().setupNeeded) return; const k = keepTargets(); if (!k.drive && !k.phone) return; D().invoices.forEach(i => { if (!i.sample && !KQ.list.includes(i.id)) KQ.list.push(i.id); }); clearTimeout(KQ.t); KQ.t = setTimeout(runKeep, 1500); } catch (e) { } }
setTimeout(keepBackfill, 8000);
// invoices that arrive from the other device (phone ⇄ computer) get their PDF too, e.g. into OneDrive\ShopMate on the computer
{ const _sn = syncNow; syncNow = async function () { const r = await _sn.apply(this, arguments); try { if (r && r.ok && r.stats && r.stats.fromRemote) setTimeout(keepBackfill, 500); } catch (e) { } return r; }; }
{ const _ss = saveSettings; saveSettings = function () { const before = JSON.stringify(storeCfg()) + hasLink(); const r = _ss.apply(this, arguments); try { if (JSON.stringify(storeCfg()) + hasLink() !== before) setTimeout(keepBackfill, 500); } catch (e) { } return r; }; }
// any change to an invoice (new, edited, sent, paid) refreshes its stored PDF
{ const _sd = saveDoc; saveDoc = function (coll, obj) { const r = _sd.apply(this, arguments); try { if (coll === "invoices" && obj && !obj.sample) queueKeep(obj.id); } catch (e) { } return r; }; }
function storageCard(d) {
  if (!d.store) d.store = clone(storeCfg());
  const st = d.store, pf = phoneFolder(), desk = !!nativeInfo().desktop, here = desk ? "computer" : "phone";
  const row = (on, title, where, extra) => '<div class="kv" style="align-items:flex-start"><span>' + (on ? "✅" : "⬜") + " " + esc(title) + '</span><b style="text-align:right">' + where + "</b></div>" + (extra || "");
  let h = '<div class="card stack"><p class="hint" style="margin:0">Every invoice is saved as a PDF in a <b>ShopMate</b> folder, with a folder for each business, by itself.</p>';
  if (canPhoneFolder()) h += row(st.phone && pf.set, desk ? "This computer" : "This phone", esc(pf.name || "ShopMate") + (desk && pf.app === "OneDrive" ? "<br><small>(OneDrive, so it shows on your phone too)</small>" : !desk ? "<br><small>My Files → Download → ShopMate</small>" : ""));
  h += row(st.drive && hasLink(), "Google Drive", hasLink() ? "My Drive → ShopMate → " + esc(bizList().length > 1 ? "each business" : (curBiz().name || "your business")) : "Not connected", hasLink() ? "" : '<button class="btn sm" type="button" data-setsec="google">Connect Google</button>');
  h += '<button class="btn pri" type="button" data-act="keepAll">Save all my invoices now</button><div id="keepRes" class="hint"></div>' +
    (hasLink() ? '<button class="btn sm" type="button" data-act="checkStoreFolder">Check Google Drive</button><div id="storeRes"></div>' : "") + "</div>";
  // the few choices, out of the way
  h += '<details class="card"><summary class="hint" style="cursor:pointer">Change these (optional)</summary><div class="stack" style="margin-top:10px">' +
    (canPhoneFolder() ? '<label class="toggle"><input type="checkbox" data-sd="store.phone"' + (st.phone ? " checked" : "") + "> Keep invoices on this " + here + "</label>" : "") +
    '<label class="toggle"><input type="checkbox" data-sd="store.drive"' + (st.drive ? " checked" : "") + "> Keep invoices in Google Drive</label>" +
    (desk ? '<button class="btn sm" type="button" data-act="pickStoreFolder">Put the ShopMate folder somewhere else</button>' + (pf.picked ? '<button class="btn sm" type="button" data-act="clearStoreFolder">Back to the usual place</button>' : "") : "") +
    '<div class="field"><label for="s_store.folderUrl">Put the Drive ShopMate folder inside another Drive folder</label><input id="s_store.folderUrl" data-sd="store.folderUrl" type="url" value="' + esc(st.folderUrl || "") + '" placeholder="Paste a Google Drive folder link (optional)"></div>' +
    "</div></details>";
  return h;
}
document.addEventListener("click", async e => {
  const t = e.target.closest("button"); if (!t) return;
  switch (t.dataset.act) {
    case "pickStoreFolder": { const r = await nat("pickFolder", {}); if (r.ok) { toast("Invoices will be kept in " + (r.name || "ShopMate")); renderSettings(); setTimeout(() => { D().invoices.forEach(i => queueKeep(i.id)); }, 300); } else if (r.error && r.error !== "Cancelled") toast(r.error, true); break; }
    case "clearStoreFolder": try { window.GPNative.clearFolder(); } catch (er) { } { const pf = phoneFolder(); toast("Invoices will be kept in " + (pf.name || "ShopMate") + ". Files already in the other place stay there."); } renderSettings(); setTimeout(() => { D().invoices.forEach(i => queueKeep(i.id)); }, 300); break;
    case "checkStoreFolder": {
      const url = ((S.sd && S.sd.store && S.sd.store.folderUrl) || "").trim(), fid = driveFolderId(url), el = $("#storeRes");
      if (url && !fid) { toast("That isn't a Drive folder link.", true); break; }
      if (el) el.innerHTML = '<p class="hint">Checking…</p>';
      const r = await nat("ping", { link: link(), folderId: fid });
      const good = r.ok && r.version >= 4 && r.folderOk !== false;
      if (el) el.innerHTML = '<div class="res"><div><span class="' + (good ? "ok" : "no") + '">' + (good ? "✓" : "✕") + "</span><span>" + esc(!r.ok ? (r.error || "Not connected") : !(r.version >= 4) ? "Your Google script is an older version, so invoices go to its old folder. To get the ShopMate folder: paste the new script into Apps Script, Save, then Deploy → Manage deployments → pencil → Version: New version → Deploy." : r.folderOk === false ? "Google can't open that folder from " + (r.email || "this account") + ". Use a folder in the same Google account." : "Invoices go to “" + r.folderName + "” in " + (r.email || "your") + " Drive." + (S.sdDirty ? " Tap Save to keep these settings." : "")) + "</span></div></div>";
      break;
    }
    case "keepAll": {
      const k = keepTargets(); if (!k.drive && !k.phone) { toast(hasLink() ? "Turn on Google Drive or choose a folder first, then Save." : "Connect the Google link or choose a folder first.", true); break; }
      const ids = D().invoices.filter(i => !i.sample).map(i => i.id); if (!ids.length) { toast("No invoices yet"); break; }
      ids.forEach(id => { if (!KQ.list.includes(id)) KQ.list.push(id); }); const el = $("#keepRes"); if (el) el.textContent = "Saving " + ids.length + " invoices…";
      runKeep(true); break;
    }
  }
});

/* ================= an Invoices tab in the bottom menu, and hold an invoice for quick actions ================= */

document.addEventListener("click", e => {
  const t = e.target.closest(".tabs .tab"); if (!t) return;
  if (t.dataset.invtab) { e.preventDefault(); e.stopPropagation(); S.invOnly = true; S.filter = "all"; if (S.sheet) closeSheet(); goTab("invoices"); return; }
  if (t.dataset.tab === "invoices") S.invOnly = false;
}, true);
{ const _rm9 = renderMain; renderMain = function () {
  if (S.view !== "invoices") S.invOnly = false;
  const r = _rm9.apply(this, arguments);
  try {
    const only = S.view === "invoices" && S.invOnly;
    if (only) { const bn = $("#banner"); if (bn) bn.innerHTML = ""; }
    const home = document.querySelector('.tabs .tab[data-tab="invoices"]'), inv = document.querySelector(".tab[data-invtab]");
    if (home && inv) { const onInv = S.view === "invoices"; home.setAttribute("aria-current", onInv && !only ? "page" : "false"); inv.setAttribute("aria-current", only ? "page" : "false"); inv.hidden = !(typeof featOn !== "function" || featOn("invoices")) || (typeof canSec === "function" && !canSec("invoices")); }
  } catch (e) { }
  return r;
}; }


// Home shows the totals only; the Invoices tab lists invoices grouped under each customer
{ const _vi = viewInvoices; viewInvoices = function () {
  if (!S.invOnly) return draftBanner() + homeLauncher();
  return _vi.apply(this, arguments).replace(/<div class="pghd">.*?<\/div>/, m => m + draftBanner());
}; }
// "Chase", "View" and other shortcuts to a filtered list open the Invoices tab
document.addEventListener("click", e => { const f = e.target.closest("[data-filter]"); if (f) S.invOnly = true; }, true);
document.addEventListener("click", e => {
  if (e.target.closest("[data-invgo]")) { S.invOnly = true; S.filter = "all"; goTab("invoices"); }
});
/* keep your place: main page across re-renders, sheets when you come back to them */
{ let lastView = null; const _rmS = renderMain; renderMain = function () { const y = window.scrollY, same = lastView === S.view; const r = _rmS.apply(this, arguments); lastView = S.view; if (same && y) window.scrollTo(0, y); return r; }; }
S.sy = {};
const sheetKey = () => S.sheet ? S.sheet.kind + ":" + (S.sheet.invId || (S.draft && S.draft.id) || "") + (document.querySelector("#custPane") ? "v" : "") : "";
/* ---- one step back, everywhere: every page remembers the page it was opened from ---- */
function snapSheet() {
  const el = $("#sheet"); if (!S.sheet || !el || !el.firstElementChild) return null;
  const clone = el.cloneNode(true), live = [...el.querySelectorAll("input,textarea,select")], cl = [...clone.querySelectorAll("input,textarea,select")], sb = el.querySelector(".sheet-b");
  live.forEach((x, i) => { const c = cl[i]; if (!c) return;
    if (x.tagName === "TEXTAREA") c.textContent = x.value;
    else if (x.tagName === "SELECT") [...c.options].forEach((o, j) => o.toggleAttribute("selected", j === x.selectedIndex));
    else if (x.type === "checkbox" || x.type === "radio") c.toggleAttribute("checked", x.checked);
    else c.setAttribute("value", x.value); });
  return { html: clone.innerHTML, sheet: S.sheet, draft: S.draft, y: sb ? sb.scrollTop : 0, cust: document.querySelector("#custPane") && S.ct ? S.ct.id : null, inv: S.sheet.kind === "inv" ? S.sheet.invId : null };
}
function sheetUp() {
  const p = S.sheet && S.sheet.parent; if (!p) return false;
  S.restoring = true; S.invFrom = null;
  try {
    const c = p.cust && D().customers.find(x => x.id === p.cust), iv = p.inv && D().invoices.find(x => x.id === p.inv);
    if (c) openCustomer(c); else if (iv) openInvoice(iv.id); else { $("#sheet").innerHTML = p.html; S.sheet = p.sheet; S.draft = p.draft; }
    if (S.sheet && p.sheet) S.sheet.parent = p.sheet.parent;
    const sb = document.querySelector(".sheet-b"); if (sb) sb.scrollTop = p.y || 0;
  } finally { S.restoring = false; }
  return true;
}
{ const _osS = openSheet; openSheet = function () {
  const sb = document.querySelector(".sheet-b"), k = sheetKey(), kind = arguments[0], same = !!(S.sheet && S.sheet.kind === kind), prevParent = S.sheet && S.sheet.parent;
  const par = S.restoring || same ? null : (S.sheet ? snapSheet() : (S.closedSnap && Date.now() - S.closedSnap.t < 700 && S.closedSnap.kind !== kind ? S.closedSnap.snap : null));
  S.closedSnap = null; if (sb && k) S.sy[k] = sb.scrollTop;
  const r = _osS.apply(this, arguments);
  if (same) { S.sheet.parent = prevParent; const sh = document.querySelector(".sheet"), b0 = document.querySelector(".sheet-b"), y0 = S.sy[sheetKey()]; if (sh) sh.classList.add("noanim"); if (b0 && y0) b0.scrollTop = y0; }
  else if (par) S.sheet.parent = par;
  requestAnimationFrame(() => { const b = document.querySelector(".sheet-b"), k2 = sheetKey(), y = S.sy[k2]; if (b && y && !b.scrollTop) b.scrollTop = y; delete S.sy[k2]; });
  return r; }; }
{ const _csS = closeSheet; closeSheet = function () { if (S.sheet && !S.restoring && ["inv", "repeat", "quotes", "quote", "jobs", "job"].includes(S.sheet.kind) || (S.sheet && !S.restoring && S.sheet.kind === "cust" && document.querySelector("#custPane"))) S.closedSnap = { snap: snapSheet(), t: Date.now(), kind: S.sheet.kind }; const r = _csS.apply(this, arguments); setTimeout(() => { if (!S.sheet) S.sy = {}; }, 50); return r; }; }
// light haptic tick on every tab press
(function () {
  const SEL = ".tabs .tab,.seg button,.chips .chip,.chip,.btn,.row"; let cur = null, t0 = 0, tm = 0;
  const off = () => { if (cur) { const el = cur; cur = null; el.classList.remove("pr"); } };
  const later = () => { clearTimeout(tm); tm = setTimeout(off, Math.max(40, 140 - (Date.now() - t0))); };
  document.addEventListener("pointerdown", e => { const t = e.target.closest(SEL); if (!t) return; clearTimeout(tm); off(); cur = t; t0 = Date.now(); t.classList.add("pr"); if (navigator.vibrate && !t.matches(".btn,.row")) try { navigator.vibrate(12); } catch (x) { } }, { passive: true, capture: true });
  ["pointerup", "pointercancel"].forEach(n => document.addEventListener(n, later, { passive: true, capture: true }));
  document.addEventListener("scroll", () => { clearTimeout(tm); off(); }, { passive: true, capture: true });
})();
// hold your finger on an invoice: open, edit, send, copy as a new invoice, mark paid, share, delete
const HOLD = { t: 0, x: 0, y: 0, id: null, fired: 0 };
function holdMenu(id) {
  const inv = D().invoices.find(x => x.id === id); if (!inv) return;
  if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) { }
  const c = custOf(inv), paid = inv.status === "paid", canEdit = typeof canSec !== "function" || canSec("invoices", true);
  const b = (act, label, cls) => '<button class="btn ' + (cls || "") + '" type="button" data-hold="' + act + '">' + label + "</button>";
  const o = document.createElement("div"); o.className = "hold"; o.id = "holdOv";
  o.innerHTML = '<div class="in" role="dialog" aria-label="Invoice actions"><div class="hd">' + esc(inv.number || "Invoice") + " · " + esc(c.name || "No customer") + "<small>" + money(inv.total) + " · " + esc(niceDate(inv.date)) + "</small></div>" +
    b("open", "📄 Open") + (canEdit ? b("edit", "✏️ Edit") + b("send", "📤 Send") + b("dup", "📋 Copy as a new invoice") + b("paid", paid ? "↩️ Mark unpaid" : "✅ Mark paid") : "") +
    b("share", "🔗 Share PDF") + (canEdit ? b("move", "📦 Move to another customer") : "") + b("copytext", "📝 Copy details") + (canEdit ? b("select", "☑️ Select several") + b("del", "🗑️ Delete", "danger") : "") + b("close", "Cancel") + "</div>";
  o.dataset.id = id; document.body.appendChild(o);
}
function closeHold() { const o = $("#holdOv"); if (o) o.remove(); }
document.addEventListener("click", async e => {
  const ov = e.target.closest("#holdOv"); if (!ov) return;
  e.preventDefault(); e.stopPropagation();
  const btn = e.target.closest("[data-hold]"); if (!btn) { if (e.target === ov) closeHold(); return; }
  const id = ov.dataset.id, inv = D().invoices.find(x => x.id === id), act = btn.dataset.hold;
  if (act === "close" || !inv) return closeHold();
  if (act === "del") {
    if (!btn.classList.contains("armed")) { btn.classList.add("armed"); btn.textContent = "Tap again to delete " + (inv.number || "this invoice"); return; }
    closeHold();
    try { if (inv.stockUsed && typeof applyStock === "function") applyStock(inv, [], "Invoice deleted"); binAdd({ cust: [], inv: [inv], rem: S.data.reminders.filter(r => r.invoiceId === inv.id) }); const ids = pendingRems(inv.id).map(r => r.id); await cancelReminders(ids); S.data.reminders = S.data.reminders.filter(r => r.invoiceId !== inv.id); delDoc("invoices", inv.id); toast("Invoice deleted. Restore it from More → Recently deleted"); } catch (er) { toast("Couldn't delete: " + er, true); }
    return;
  }
  closeHold();
  if (act === "copytext") {
    const c = custOf(inv), lines = (inv.lines || []).map(l => l.qty + " × " + l.name + "  " + money(l.qty * l.price)).join("\n");
    const txt = (inv.number || "Invoice") + " · " + (c.name || "") + "\n" + niceDate(inv.date) + " · due " + niceDate(inv.due) + "\n" + lines + "\nTotal " + money(inv.total);
    try { if (window.GPNative && window.GPNative.copyText) window.GPNative.copyText(txt); else await navigator.clipboard.writeText(txt); toast("Copied"); } catch (er) { toast("Couldn't copy", true); }
    return;
  }
  if (act === "move") { closeHold(); selPick("inv", [id], "move"); return; }
  if (act === "select") { closeHold(); selStart("inv", id); return; }
  if (act === "dup") {
    const d = newInvoiceDraft(inv.customerId);
    Object.assign(d, { bizId: inv.bizId || d.bizId, lines: clone(inv.lines || []), note: inv.note || d.note, showSpecials: !!(inv.specials && inv.specials.length) });
    openInvoiceEditor(d); toast("Copy of " + (inv.number || "invoice") + ": check it and tap Save");
    return;
  }
  openInvoice(id);
  const map = { edit: "editInvoice", send: "openSend", paid: "togglePaid", share: "sharePdf" };
  if (map[act]) setTimeout(() => runAct(map[act]), 60);
}, true);
// long press (touch) and right-click / Android long-press (contextmenu)
document.addEventListener("contextmenu", e => { const r = e.target.closest("[data-open-inv]"); if (!r) return; e.preventDefault(); if (Date.now() - HOLD.fired < 800) return; HOLD.fired = Date.now(); clearTimeout(HOLD.t); holdMenu(r.dataset.openInv); });
document.addEventListener("pointerdown", e => {
  const r = e.target.closest("[data-open-inv]"); if (!r || e.button > 0) return;
  HOLD.x = e.clientX; HOLD.y = e.clientY; HOLD.id = r.dataset.openInv; clearTimeout(HOLD.t);
  HOLD.t = setTimeout(() => { if (Date.now() - HOLD.fired < 800) return; HOLD.fired = Date.now(); holdMenu(HOLD.id); }, 550);
});
document.addEventListener("pointermove", e => { if (HOLD.t && (Math.abs(e.clientX - HOLD.x) > 10 || Math.abs(e.clientY - HOLD.y) > 10)) { clearTimeout(HOLD.t); HOLD.t = 0; } });
["pointerup", "pointercancel", "scroll"].forEach(ev => document.addEventListener(ev, () => { clearTimeout(HOLD.t); HOLD.t = 0; }, true));
// the tap that ends a long press doesn't also open the invoice
document.addEventListener("click", e => { if (Date.now() - HOLD.fired < 700 && e.target.closest("[data-open-inv]")) { e.preventDefault(); e.stopPropagation(); } }, true);
/* examples that fit the business: its own customers and products, not dairy ones */
function exProducts() { const ps = (curBiz().products || []).filter(p => p.name && !p.hidden); return ps; }
function exShort(name) { return String(name || "").replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim().split(" ").slice(0, 3).join(" ").toLowerCase(); }
function doExample() {
  const c = D().customers.find(x => !x.sample && x.name), who = c ? c.name.split(/\s+/)[0] : "Ali";
  const p = exProducts()[0], kind = curBiz().kind || "";
  const what = p ? exShort(p.name) : /tiler|painter|builder|clean|trade|hair/i.test(kind) ? "2 hours labour" : "10 items";
  return "invoice " + who + " " + (p ? (/hour|hr|m²|m2|sqm|metre/i.test(p.name) ? "20 " : "2 ") : "") + what;
}
function orderMsgExample() {
  const ps = exProducts();
  if (ps.length >= 2) return "Hi, 2 " + exShort(ps[0].name) + " and 1 " + exShort(ps[1].name) + " for Monday please";
  if (ps.length === 1) return "Hi, can I get 2 " + exShort(ps[0].name) + " for Monday please";
  return "Hi, can you send me 2 of the usual for Monday please";
}
function specialExample() { const p = exProducts()[0]; return p ? exShort(p.name) + " $5 off this week" : "10% off this week"; }
/* ================= easier to get around: simple mode, a "what do you want to do?" box, a quick tour, shorter hints ================= */
const isSimple = () => { try { return !!prefs().simple && !S.showAll; } catch (e) { return false; } };
function runAct(act, extra) { const b = document.createElement("button"); b.type = "button"; b.hidden = true; b.dataset.act = act; Object.assign(b.dataset, extra || {}); document.body.appendChild(b); b.click(); b.remove(); }

/* ---- big buttons for the everyday jobs (simple mode, Home) ---- */
function quickTiles() {
  const T = [];
  const add = (cond, em, label, act, data) => { if (cond) T.push([em, label, act, data]); };
  add(featOn("invoices") && canSec("invoices", true), "🧾", "New invoice", "newInvoice");
  add(featOn("invoices") && canSec("invoices"), "💰", "Who owes me", "qtOwes");
  add(featOn("quotes") && isBoss(), "📝", "New quote", "qtQuote");
  add(featOn("jobs") && canSec("jobs"), "🦺", "Jobs", "qtJobs");
  add(featOn("customers") && canSec("customers"), "👥", "Customers", "qtCustomers");
  add(featOn("takings") && canSec("takings", true), "💵", "Today's takings", "goTakings");
  add(featOn("money") && canSec("money", true), "🧾", "Add a bill", "newExpense");
  add(featOn("money") && canSec("money"), "📊", "How am I doing", "qtProfit");
  add(featOn("staff") && canSec("staff"), "🗓️", "Roster", "qtRoster");
  add(featOn("stock") && canSec("stock"), "📦", "Stock", "qtStock");
  add(isBoss() && !memberNow(), "🏷️", "Products & prices", "qtProducts");
  add(isBoss() && !memberNow(), "⚙️", "Settings", "qtSettings");
  const hero = T[0] && T[0][2] === "newInvoice" ? 1 : 0, room = hero + (T.length - hero >= 6 ? 6 : 3 * Math.floor((T.length - hero) / 3) || T.length - hero);
  return T.slice(0, room);
}
function quickTilesHtml() {
  const T = quickTiles(); if (!T.length) return "";
  const C = { newInvoice: "#E3A21A", qtOwes: "#D9534F", qtQuote: "#7B5CD6", qtJobs: "#E07B24", qtCustomers: "#2F80ED", goTakings: "#27A06B", newExpense: "#C2410C", qtProfit: "#0E9F9A", qtRoster: "#6B7280", qtStock: "#8B5E34", qtProducts: "#D9467A", qtSettings: "#6B7280" };
  const hero = T[0] && T[0][2] === "newInvoice" ? T.shift() : null;
  return (hero ? '<button class="qhero" type="button" data-act="newInvoice"><span class="qh-plus" aria-hidden="true">＋</span><span><b>New invoice</b><small>Pick the customer, tap the products, send</small></span></button>' : "") +
    '<section class="qtiles" aria-label="Everyday jobs">' + T.map(([em, l, act]) => '<button class="qtile" type="button" data-act="' + act + '" style="--c:' + (C[act] || "#E3A21A") + '"><span class="qe" aria-hidden="true">' + em + "</span><b>" + esc(l) + "</b></button>").join("") + "</section>";
}
{ const _rm8 = renderMain; renderMain = function () {
  const r = _rm8.apply(this, arguments);
  try { const bn = $("#banner"); if (S.view === "invoices" && S.invOnly && !D().setupNeeded && isSimple() && bn && !bn.querySelector(".qhero,.qtiles")) bn.insertAdjacentHTML("afterbegin", quickTilesHtml()); } catch (e) { }
  return r;
}; }

/* ---- the "What do you want to do?" box replaces "Ask anything" on the Home card ---- */
{ const _tc = todayCard; todayCard = function () {
  const h = _tc.apply(this, arguments);
  return h.replace(/<button class="ask" type="button" data-act="openAi">[\s\S]*?<\/button>/, '<form class="dobox" data-dobox autocomplete="off"><span aria-hidden="true">✨</span><input id="doIn" type="text" enterkeyhint="go" placeholder="What do you want to do?" aria-label="What do you want to do? For example: ' + esc(doExample()) + '"><button class="btn sm pri" type="submit">Go</button></form><div class="dohint">e.g. “' + esc(doExample()) + '”, “who owes me”, “add a bill”' + (featOn("staff") ? ", “roster”" : "") + '</div>');
}; }
const SCREENS = [
  [/\b(who owes|owing|overdue|unpaid|chase|not paid)\b/, () => runAct("qtOwes")],
  [/\b(gp|gross profit)\b/, () => repTab("gp")],
  [/\b(profit|how am i doing|loss|p&l)\b/, () => repTab("profit")],
  [/\b(gst|bas|sales|tax)\b/, () => repTab("sales")],
  [/\b(expenses?|bills?|receipts?|spent)\b/, () => /\b(add|new|scan|enter|snap)\b/.test(S.doQ) ? runAct("newExpense") : repTab("expenses")],
  [/\b(takings|till|eftpos|cash up)\b/, () => runAct("goTakings")],
  [/\b(stock|inventory)\b/, () => repTab("stock")],
  [/\b(supplier|order stock|purchase order)\b/, () => repTab("orders")],
  [/\b(xero|quickbooks|myob|accountant)\b/, () => { repTab("sales"); setTimeout(() => runAct("acctExp"), 50); }],
  [/\b(quotes?)\b/, () => featOn("quotes") ? (/\b(new|make|create)\b/.test(S.doQ) ? runAct("qtQuote") : openQuotes()) : null],
  [/\b(jobs?|sites?|defects?|crew)\b/, () => featOn("jobs") ? openJobs() : null],
  [/\b(roster|shifts?|wages?|pay ?slips?|staff|workers?)\b/, () => goTab("staff", true)],
  [/\b(food|fridge|temperature|cleaning log|logbook)\b/, () => { S.remTab = "food"; goTab("reminders", true); }],
  [/\b(reminders?|tasks?|maintenance|pest)\b/, () => goTab("reminders", true)],
  [/\b(marketing|ads?|facebook|instagram|post)\b/, () => goTab("marketing", true)],
  [/\b(labels?)\b/, () => { location.href = "labels.html"; }],
  [/\b(contacts?)\b/, () => openContacts("many")],
  [/\b(customers?|clients?)\b/, () => /\b(new|add)\b/.test(S.doQ) ? openCustomer(null) : goTab("customers")],
  [/\b(licen[cs]e|key|subscription)\b/, () => openSettings("licence")],
  [/\b(backup|sync|restore)\b/, () => openSettings("backup")],
  [/\b(google|gmail|drive)\b/, () => openSettings("google")],
  [/\b(products?|prices?|price list|menu)\b/, () => openSettings("biz")],
  [/\b(share|install|download)\b/, () => openSettings("share")],
  [/\b(settings?|theme|dark mode|pin|password)\b/, () => openSettings(/pin|password/.test(S.doQ) ? "lock" : /theme|dark/.test(S.doQ) ? "look" : null)],
  [/\b(tour|help|how do i use)\b/, () => startTour(true)]
];
function repTab(t) { S.rep.tab = t; goTab("reports"); }
function custInText(q) {
  const cs = bizCusts().filter(c => !c.sample && c.name);
  let best = null;
  cs.forEach(c => { const n = c.name.toLowerCase(), first = n.split(/\s+/)[0]; if (q.includes(n) && (!best || n.length > best.n.length)) best = { c, n }; else if (!best && first.length >= 3 && new RegExp("\\b" + first.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b").test(q)) best = { c, n: first }; });
  return best && best.c;
}
function doIt(text) {
  const raw = String(text || "").trim(); if (!raw) return;
  const q = raw.toLowerCase(); S.doQ = q;
  const c = custInText(q);
  // mark someone paid / open what they owe
  if (/\bpaid\b|\bpay(ment)?\b|\bremind\b/.test(q) && c) {
    const open = D().invoices.filter(i => i.customerId === c.id && !i.sample && i.status !== "paid" && i.status !== "draft").sort((a, b) => (a.date || "").localeCompare(b.date || ""));
    if (open.length === 1) { openInvoice(open[0].id); toast(/remind/.test(q) ? "Tap Send payment reminder" : "Tap Mark paid to finish"); return; }
    if (open.length > 1) { openCustomer(c); toast(c.name + " has " + open.length + " unpaid invoices: tap the one they paid"); return; }
    toast(c.name + " doesn't owe anything right now"); openCustomer(c); return;
  }
  // an order or invoice
  const hasQty = /\d/.test(q) && bizList().some(b => (b.products || []).some(p => p.name && q.includes(p.name.toLowerCase().split(/\s+/)[0])));
  if (/\b(invoice|bill them|order|charge)\b/.test(q) || (c && hasQty)) {
    if (!c && !hasQty && /\b(new|make|create|an?)\b/.test(q)) { runAct("newInvoice"); return; }
    if (canSec("invoices", true)) { openOrderFromMessage(raw.replace(/^(new |make (an? )?|create (an? )?)?(invoice|bill them|order|charge)( for| to)?\s*/i, ""), ""); if (c && S.om && !S.om.custId) { S.om.custId = c.id; S.om.custName = c.name; renderOrderMsg(); } return; }
  }
  if (/\bnew customer\b|\badd (a )?customer\b/.test(q)) { openCustomer(null); const name = raw.replace(/.*\bcustomer\b\s*/i, ""); if (name) { S.draft.name = name; const el = $("#c_name"); if (el) el.value = name; } return; }
  if (c && !/\?$/.test(q)) { openCustomer(c); return; }
  for (const [re, go] of SCREENS) if (re.test(q)) { const r = go(); if (r !== null) return; }
  // anything else: ask the assistant
  openAssistant(); if (aiStatus().state === "ready") aiSend(raw); else { const i = $("#aiIn"); if (i) i.value = raw; }
}
document.addEventListener("submit", e => { const f = e.target.closest && e.target.closest("[data-dobox]"); if (!f) return; e.preventDefault(); const i = f.querySelector("input"); const v = i.value; if (!v.trim()) { i.focus(); toast("Type what you want, for example “" + doExample() + "”"); return; } i.value = ""; i.blur(); try { doIt(v); } catch (er) { toast("Couldn't do that: " + (er && er.message || er), true); } });
// the Go button and the keyboard's Go key both run it, even where a phone doesn't send the form
document.addEventListener("click", e => { const b = e.target.closest("[data-dobox] button[type=submit]"); if (!b) return; e.preventDefault(); b.closest("form").dispatchEvent(new Event("submit", { cancelable: true, bubbles: true })); }, true);
document.addEventListener("keydown", e => { if (e.key !== "Enter" || !e.target.closest || !e.target.closest("[data-dobox]")) return; e.preventDefault(); e.target.closest("form").dispatchEvent(new Event("submit", { cancelable: true, bubbles: true })); }, true);

/* ---- simple mode: More shows the main places first; Settings shows the main sections first ---- */
const SIMPLE_MORE = ["quotes", "jobs", "staff", "reminders", "shop", "share"];
{ const _om3 = openMore; openMore = function () {
  const r = _om3.apply(this, arguments);
  const grid = document.querySelector("#main .featgrid"); if (!grid || document.querySelector("#main [data-act='moreAll'],#main [data-act='simpleOff'],#main [data-act='simpleOn']")) return r;
  if (isSimple()) {
    const extra = [...grid.querySelectorAll("[data-morego]")].filter(b => !SIMPLE_MORE.includes(b.dataset.morego));
    extra.forEach(b => b.classList.add("more-x"));
    if (extra.length) grid.insertAdjacentHTML("afterend", '<button class="today-more" type="button" data-act="moreAll" aria-expanded="false">' + extra.length + ' more<span aria-hidden="true">▼</span></button>');
  }
  grid.insertAdjacentHTML("afterend", '<p class="hint" style="text-align:center;margin-top:12px">' + (prefs().simple ? 'Simple mode is on. <button class="linkbtn" type="button" data-act="simpleOff">Show everything</button>' : '<button class="linkbtn" type="button" data-act="simpleOn">Switch to simple mode</button>') + "</p>");
  return r;
}; }
const SIMPLE_SET = ["licence", "biz", "features", "google", "storage", "people", "backup", "look", "lock", "share", "about"];
{ const _vs4 = viewShop; viewShop = function () {
  if (S.setSec || !isSimple() || S.allSet) return _vs4.apply(this, arguments);
  const keep = SET_SECS.slice(), hidden = keep.filter(x => !SIMPLE_SET.includes(x[0])).length;
  for (let i = SET_SECS.length - 1; i >= 0; i--) if (!SIMPLE_SET.includes(SET_SECS[i][0])) SET_SECS.splice(i, 1);
  let h; try { h = _vs4.apply(this, arguments); } finally { SET_SECS.length = 0; keep.forEach(x => SET_SECS.push(x)); }
  return hidden ? h + '<button class="today-more" type="button" data-act="allSet">' + hidden + ' more settings<span aria-hidden="true">▼</span></button>' : h;
}; }
// Look: the switch and the tour
{ const _vs5 = viewShop; viewShop = function () {
  const h = _vs5.apply(this, arguments);
  if (S.setSec !== "look") return h;
  return h + '<div class="card stack"><h3>Easier to use</h3><label class="toggle"><input type="checkbox" data-simple' + (prefs().simple ? " checked" : "") + '> Simple mode: big buttons for everyday jobs, fewer menus</label><button class="btn" type="button" data-act="tourGo">Take the quick tour again</button></div>';
}; }
document.addEventListener("change", e => { const t = e.target; if (t.dataset && t.dataset.simple != null) { prefs().simple = t.checked; S.showAll = false; persist(); toast(t.checked ? "Simple mode on" : "Showing everything"); } });
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  switch (t.dataset.act) {
    case "qtOwes": S.filter = "open"; S.viaMore = false; S.invOnly = true; goTab("invoices"); setTimeout(() => { const el = document.querySelector("#main .list, #main .boxbtns"); if (el) el.scrollIntoView({ block: "start", behavior: "smooth" }); }, 60); break;
    case "qtQuote": openQuoteEditor(newQuoteDraft()); break;
    case "qtJobs": openJobs(); break;
    case "qtCustomers": goTab("customers"); break;
    case "qtProfit": repTab("profit"); break;
    case "qtRoster": goTab("staff", true); break;
    case "qtStock": repTab("stock"); break;
    case "qtProducts": openSettings("biz"); break;
    case "qtSettings": openSettings(); break;
    case "moreAll": { const open = t.getAttribute("aria-expanded") !== "true"; document.querySelectorAll("#main .more-x").forEach(b => b.classList.toggle("show", open)); t.setAttribute("aria-expanded", open); t.innerHTML = (open ? "Show less" : document.querySelectorAll("#main .more-x").length + " more") + '<span aria-hidden="true">' + (open ? "▲" : "▼") + "</span>"; break; }
    case "simpleOff": prefs().simple = false; persist(); renderMain(); toast("Showing everything. Turn simple mode back on in Settings → Look."); break;
    case "simpleOn": prefs().simple = true; persist(); renderMain(); toast("Simple mode on"); break;
    case "allSet": S.allSet = true; renderSettings(); break;
    case "tourGo": startTour(true); break;
  }
});

/* ---- a quick tour: a few tips pointing at the main buttons ---- */
function tourSteps() {
  const s = [];
  const add = (sel, title, text) => { const el = document.querySelector(sel); if (el && el.getBoundingClientRect().height) s.push({ el, title, text }); };
  add(".dobox", "Just type what you want", "For example “" + doExample() + "” or “who owes me”. ShopMate opens the right screen for you.");
  add(".qhero", "Make an invoice", "Tap here, pick the customer, tap the products they're buying, then Save & send. That's it.");
  add(".qtiles", "Your everyday jobs", "The things you do most, one tap away.");
  add("#fab:not([hidden])", "The ＋ button", "Adds something new, or opens Reports: sales, GST, profit, expenses, stock and takings. Choose what's on this list in Settings → Look.");
  add('.tab[data-tab="customers"]', "Customers", "Everyone you sell to: their details, what they owe, their invoices.");
  add(".aibtn", "Ask AI", "Ask anything about your business, in your own words.");
  add('.tab[data-more]', "More", "Everything else: staff, tasks, quotes, jobs, settings and sharing the app.");
  return s;
}
function startTour(force) {
  if (S.view !== "invoices") { S.viaMore = false; goTab("invoices"); }
  closeSheet(); window.scrollTo(0, 0);
  setTimeout(() => {
    const steps = tourSteps(); if (!steps.length) return;
    S.tour = { steps, i: 0 }; showTourStep();
  }, 120);
}
function endTour() { const o = $("#tourOv"); if (o) o.remove(); S.tour = null; try { prefs().tourDone = 1; persist(); } catch (e) { } }
function showTourStep() {
  const t = S.tour; if (!t) return;
  const st = t.steps[t.i]; if (!st) return endTour();
  st.el.scrollIntoView({ block: "center" });
  const r = st.el.getBoundingClientRect(), pad = 6;
  let o = $("#tourOv"); if (!o) { o = document.createElement("div"); o.id = "tourOv"; o.className = "tour"; document.body.appendChild(o); }
  const below = r.top < window.innerHeight / 2;
  o.innerHTML = '<div class="tour-spot" style="left:' + (r.left - pad) + "px;top:" + (r.top - pad) + "px;width:" + (r.width + pad * 2) + "px;height:" + (r.height + pad * 2) + 'px"></div>' +
    '<div class="tour-tip" role="dialog" aria-live="polite" style="' + (below ? "top:" + Math.min(window.innerHeight - 190, r.bottom + 14) + "px" : "bottom:" + Math.min(window.innerHeight - 190, window.innerHeight - r.top + 14) + "px") + '"><div class="tour-n">' + (t.i + 1) + " of " + t.steps.length + "</div><b>" + esc(st.title) + "</b><p>" + esc(st.text) + '</p><div class="tour-b"><button class="btn" type="button" data-tour="skip">' + (t.i === t.steps.length - 1 ? "Close" : "Skip") + '</button><button class="btn pri" type="button" data-tour="next">' + (t.i === t.steps.length - 1 ? "Done" : "Next") + "</button></div></div>";
}
document.addEventListener("click", e => { const b = e.target.closest("[data-tour]"); if (!b || !S.tour) return; e.preventDefault(); e.stopPropagation(); if (b.dataset.tour === "next") { S.tour.i++; showTourStep(); } else endTour(); }, true);
window.addEventListener("resize", () => { if (S.tour) showTourStep(); });
// new users: simple mode on, then the tour, right after setting up
// Home list stretches so its last row lines up with the top of the bottom bar
function fitHome() { const h = document.querySelector(".home-art"), t = document.querySelector(".tabs"); if (!h || !t) return; h.classList.remove("fit"); h.style.minHeight = ""; const top = h.getBoundingClientRect().top, need = t.getBoundingClientRect().top - top - 6; if (need > h.offsetHeight) { h.style.minHeight = need + "px"; h.classList.add("fit"); } }
{ const _rmf = renderMain; renderMain = function () { const r = _rmf.apply(this, arguments); try { fitHome(); setTimeout(fitHome, 150); } catch (e) { } return r; }; }
window.addEventListener("resize", () => { try { fitHome(); } catch (e) { } });
{ const _rm7 = renderMain; renderMain = function () {
  const was = S.wasSetup; S.wasSetup = !!D().setupNeeded;
  const r = _rm7.apply(this, arguments);
  if (was && !D().setupNeeded) {
    if (prefs().simple === undefined) { prefs().simple = true; persist(); setTimeout(renderMain, 0); }
    if (!prefs().tourDone && !window.__noTour) setTimeout(() => { if (!S.sheet && !S.tour) startTour(); }, 900);
  }
  return r;
}; }
S.wasSetup = !!(S.data && D().setupNeeded);

/* ---- shorter words: long hints show their first sentence, with "more" to read the rest ---- */
function shortenHints(root) {
  (root || document).querySelectorAll("p.hint:not([data-sh]), .empty:not([data-sh])").forEach(p => {
    p.dataset.sh = "1";
    if (p.querySelector("button,input,select,a,textarea")) return;
    const head = p.matches(".empty") ? p.querySelector(":scope > h3") : null, headHtml = head ? head.outerHTML : "";
    const full = p.innerHTML, txt = (head ? p.textContent.slice(head.textContent.length) : p.textContent).trim(); if (txt.length < 120) return;
    const m = txt.slice(0, 140).match(/^(.{40,}?[.:!?])\s/); const first = m ? m[1] : txt.slice(0, 100).replace(/\s+\S*$/, "") + "…";
    if (first.length >= txt.length - 10) return;
    p.dataset.full = full; p.innerHTML = headHtml + esc(first) + ' <button class="linkbtn" type="button" data-hintmore>more</button>';
  });
}
document.addEventListener("click", e => { const b = e.target.closest("[data-hintmore]"); if (!b) return; e.preventDefault(); e.stopPropagation(); const p = b.closest("[data-full]"); if (p) { p.innerHTML = p.dataset.full; delete p.dataset.full; } }, true);
{ let q = 0; new MutationObserver(() => { if (q) return; q = requestAnimationFrame(() => { q = 0; shortenHints(document.getElementById("main")); }); }).observe(document.getElementById("main"), { childList: true, subtree: true }); }
// printed reports get the full wording back
{ const _cfp = cleanForPrint; cleanForPrint = function (src) { const c = src.cloneNode(true); c.querySelectorAll("[data-full]").forEach(p => { p.innerHTML = p.dataset.full; p.removeAttribute("data-full"); }); return _cfp.call(this, c); }; }

/* ===== long-press multi-select: customers and invoices -> delete, copy, cut, move ===== */
S.sel = null; S.clip = null;
const SEL = { t: 0, x: 0, y: 0, fired: 0 };
const selSel = k => k === "cust" ? "[data-open-cust]" : "[data-open-inv]";
const selId = (el, k) => k === "cust" ? el.dataset.openCust : el.dataset.openInv;
{
  const st = document.createElement("style");
  st.textContent = ".row.sel{background:var(--gold-soft,#fde8e4);box-shadow:inset 3px 0 0 var(--gold,#e8604c)}.row.sel .t::before{content:'✓ ';color:var(--gold-ink,#c0392b);font-weight:700}" +
    ".selbar,.clipbar{position:fixed;left:0;right:0;z-index:65;display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center;padding:8px 10px;background:var(--surface,#fff);box-shadow:0 -8px 24px -12px rgba(23,26,43,.3)}" +
    ".selbar .btn,.clipbar .btn{min-height:36px;padding:0 10px;font-size:12.5px}.selbar b,.clipbar b{font-size:13px;flex:1 1 100%;text-align:center}";
  document.head.appendChild(st);
}
function selMark() {
  const s = S.sel;
  document.querySelectorAll("[data-open-cust],[data-open-inv]").forEach(el => {
    const k = el.hasAttribute("data-open-cust") ? "cust" : "inv";
    el.classList.toggle("sel", !!s && s.kind === k && s.ids.has(selId(el, k)));
  });
  let bar = document.getElementById("selBar");
  if (!s) { if (bar) bar.remove(); selClipBar(); return; }
  if (!bar) { bar = document.createElement("div"); bar.id = "selBar"; bar.className = "selbar"; document.body.appendChild(bar); }
  const b = (a, l, c) => '<button class="btn ' + (c || "") + '" type="button" data-sel="' + a + '">' + l + "</button>", n = s.ids.size, inv = s.kind === "inv";
  { const html = "<b>" + n + " selected</b>" + b("all", "All") + b("copy", "📋 Copy") + (inv ? b("cut", "✂️ Cut") : "") + (inv || multiBiz() ? b("move", "➡️ Move") : "") + (inv && n === 1 ? b("menu", "⋯") : "") + b("del", "🗑️ Delete", "danger") + b("x", "✕"); if (bar.dataset.html !== html) { bar.dataset.html = html; bar.innerHTML = html; } } // rebuilding it every time made the page rebuild it again, endlessly, so taps on it were lost
  const sh = document.querySelector("#sheet .sheet"), tb = document.querySelector(".tabs");
  bar.style.bottom = sh ? "0" : (tb ? tb.offsetHeight : 0) + "px";
  selClipBar(); selPad();
}
function selPad() {
  const h = [...document.querySelectorAll("#selBar,#clipBar,#undoBar")].reduce((m, b) => Math.max(m, b.offsetHeight), 0);
  const m = document.getElementById("main"), sb = document.querySelector("#sheet .sheet-b");
  if (m) m.style.marginBottom = h ? h + "px" : ""; if (sb) sb.style.paddingBottom = h ? h + 16 + "px" : "";
}
function selClipBar() {
  let bar = document.getElementById("clipBar"); const c = S.clip;
  if (!c || S.sel) { if (bar) bar.remove(); return selPad(); }
  if (!bar) { bar = document.createElement("div"); bar.id = "clipBar"; bar.className = "clipbar"; document.body.appendChild(bar); }
  const n = c.ids.length;
  { const html = "<b>" + (c.mode === "cut" ? "✂️ " : "📋 ") + n + " invoice" + (n === 1 ? "" : "s") + " ready</b><button class=\"btn pri\" type=\"button\" data-sel=\"paste\">Paste into customer…</button><button class=\"btn\" type=\"button\" data-sel=\"clip-x\">✕</button>"; if (bar.dataset.html !== html) { bar.dataset.html = html; bar.innerHTML = html; } } // rebuilding it every time made the page rebuild it again, endlessly, so taps on it were lost
  const sh = document.querySelector("#sheet .sheet"), tb = document.querySelector(".tabs");
  bar.style.bottom = sh ? "0" : (tb ? tb.offsetHeight : 0) + "px"; selPad();
}
function selStart(kind, id) {
  if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) { }
  if (typeof canSec === "function" && !canSec(kind === "cust" ? "customers" : "invoices", true)) { toast("You can only view this", true); return; }
  undoHide(); S.sel = { kind, ids: new Set([id]) }; SEL.swallow = 1; selMark();
}
function selClear() { S.sel = null; selMark(); }
function selToggle(k, id) { const s = S.sel; s.ids.has(id) ? s.ids.delete(id) : s.ids.add(id); if (!s.ids.size) return selClear(); selMark(); }
holdMenu = (function (orig) { const f = function (id) { if (S.sel) return; orig(id); }; f.orig = orig; return f; })(holdMenu);
// customers: long press / right-click
document.addEventListener("contextmenu", e => { const r = e.target.closest("[data-open-cust]"); if (!r) return; e.preventDefault(); if (Date.now() - SEL.fired < 800) return; SEL.fired = Date.now(); clearTimeout(SEL.t); if (!S.sel) selStart("cust", r.dataset.openCust); });
document.addEventListener("pointerdown", e => {
  const r = e.target.closest("[data-open-cust]"); if (!r || e.button > 0 || S.sel) return;
  SEL.x = e.clientX; SEL.y = e.clientY; clearTimeout(SEL.t);
  SEL.t = setTimeout(() => { if (Date.now() - SEL.fired < 800) return; SEL.fired = Date.now(); selStart("cust", r.dataset.openCust); }, 550);
});
document.addEventListener("pointermove", e => { if (SEL.t && (Math.abs(e.clientX - SEL.x) > 10 || Math.abs(e.clientY - SEL.y) > 10)) { clearTimeout(SEL.t); SEL.t = 0; } });
["pointerup", "pointercancel", "scroll"].forEach(ev => document.addEventListener(ev, () => { clearTimeout(SEL.t); SEL.t = 0; }, true));
document.addEventListener("pointerdown", () => { SEL.swallow = 0; }, true);
// taps: toggle while selecting; the tap that ends a long press does nothing
document.addEventListener("click", e => {
  const bar = e.target.closest("[data-sel]");
  if (bar) { e.preventDefault(); e.stopPropagation(); return selAct(bar.dataset.sel); }
  if (SEL.swallow && e.target.closest("[data-open-cust],[data-open-inv]")) { SEL.swallow = 0; e.preventDefault(); e.stopPropagation(); return; }
  if (e.target.closest(".hold,.pk-back,#selBar,#clipBar")) return;
  if (S.sel) {
    const el = e.target.closest(selSel(S.sel.kind));
    if (el) { e.preventDefault(); e.stopPropagation(); selToggle(S.sel.kind, selId(el, S.sel.kind)); return; }
    if (e.target.closest(".tabs")) { selClear(); return; }
    if (e.target.closest("[data-open-cust],[data-open-inv]")) { e.preventDefault(); e.stopPropagation(); }
  }
}, true);
{ let q = 0; new MutationObserver(() => { if (q || !(S.sel || S.clip || S.undo)) return; q = requestAnimationFrame(() => { q = 0; selMark(); }); }).observe(document.body, { childList: true, subtree: true }); }
{ const _o = window.onBack; window.onBack = function () { if (document.getElementById("holdOv")) { closeHold(); return true; } if (document.getElementById("mvOv")) { document.getElementById("mvOv").remove(); return true; } if (S.sel) { selClear(); return true; } return _o.apply(this, arguments); }; }
function selAct(a) {
  const s = S.sel;
  if (a === "undo") return undoRun();
  if (a === "undo-x") return undoHide();
  if (a === "clip-x") { S.clip = null; return selClipBar(); }
  if (a === "paste") return selPick("inv", S.clip.ids, S.clip.mode === "cut" ? "move" : "copy");
  if (!s) return;
  const ids = [...s.ids];
  if (a === "x") return selClear();
  if (a === "all") { document.querySelectorAll(selSel(s.kind)).forEach(el => s.ids.add(selId(el, s.kind))); return selMark(); }
  if (a === "menu") { const o = holdMenu.orig; selClear(); return o(ids[0]); }
  if (a === "copy" || a === "cut") {
    if (s.kind === "cust") return selDupCust(ids);
    S.clip = { ids, mode: a }; selClear(); toast(ids.length + " invoice" + (ids.length === 1 ? "" : "s") + (a === "cut" ? " cut" : " copied") + ": open a customer and tap Paste"); return;
  }
  if (a === "move") return selPick(s.kind, ids, "move");
  if (a === "del") return selDel(s.kind, ids);
}
function selDel(kind, ids) {
  const n = ids.length, extra = kind === "cust" ? D().invoices.filter(i => ids.includes(i.customerId)).length : 0;
  const o = document.createElement("div"); o.className = "hold"; o.id = "mvOv";
  o.innerHTML = '<div class="in" role="dialog"><div class="hd">Delete ' + n + (kind === "cust" ? " customer" : " invoice") + (n === 1 ? "" : "s") + "?<small>" + (extra ? extra + " invoice" + (extra === 1 ? "" : "s") + " of these customers stay in your list with the name saved on them. " : "") + "This can't be undone.</small></div>" +
    '<button class="btn danger" type="button" data-mv="del">🗑️ Delete</button><button class="btn" type="button" data-mv="x">Cancel</button></div>';
  o.dataset.kind = kind; o.dataset.ids = JSON.stringify(ids); document.body.appendChild(o);
}
function selPick(kind, ids, mode) {
  const o = document.createElement("div"); o.className = "hold"; o.id = "mvOv";
  let opts, title;
  if (kind === "cust") { opts = bizList().map(b => [b.id, b.name]); title = "Move " + ids.length + " customer" + (ids.length === 1 ? "" : "s") + " to business"; }
  else { opts = bizCusts().filter(c => !c.sample).sort((a, b) => (a.name || "").localeCompare(b.name || "")).map(c => [c.id, c.name]); title = (mode === "copy" ? "Copy " : "Move ") + ids.length + " invoice" + (ids.length === 1 ? "" : "s") + " to customer"; }
  if (!opts.length) { toast("No one to choose", true); return; }
  o.innerHTML = '<div class="in" role="dialog"><div class="hd">' + esc(title) + '</div><label class="field"><select id="mvTo">' + opts.map(([v, l]) => '<option value="' + esc(v) + '">' + esc(l) + "</option>").join("") + '</select></label><button class="btn pri" type="button" data-mv="go">' + (mode === "copy" ? "Copy here" : "Move here") + '</button><button class="btn" type="button" data-mv="x">Cancel</button></div>';
  o.dataset.kind = kind; o.dataset.mode = mode; o.dataset.ids = JSON.stringify(ids); document.body.appendChild(o);
}
function selDupCust(ids) {
  ids.forEach(id => { const c = D().customers.find(x => x.id === id); if (c) S.data.customers.unshift({ ...clone(c), id: uid(), name: c.name + " (copy)", sample: false, updatedAt: new Date().toISOString() }); });
  sortAll(); persist(); selClear(); renderMain(); toast(ids.length + " customer" + (ids.length === 1 ? "" : "s") + " copied");
}
/* Recently deleted: kept 30 days so a mistaken delete can be restored any time */
function binAdd(U) { const at = new Date().toISOString(); S.data.tomb = S.data.tomb || {}; U.cust.concat(U.inv).forEach(x => { S.data.tomb[x.id] = { at, gone: true }; }); S.data.bin = (S.data.bin || []).concat(U.cust.map(c => ({ id: c.id, kind: "cust", at, item: clone(c), rem: [] })), U.inv.map(i => ({ id: i.id, kind: "inv", at, item: clone(i), rem: U.rem.filter(r => r.invoiceId === i.id).map(clone) }))); }
function binDrop(U) { S.data.tomb = S.data.tomb || {}; U.cust.concat(U.inv).forEach(x => { S.data.tomb[x.id] = { at: new Date().toISOString(), gone: false }; }); const ids = new Set(U.cust.map(c => c.id).concat(U.inv.map(i => i.id))); S.data.bin = (S.data.bin || []).filter(x => !ids.has(x.id)); }
function binSheet() {
  const B = (S.data.bin || []).slice().reverse();
  openSheet("bin", "Recently deleted", '<p class="hint" style="margin:0 2px 10px">Deleted invoices and customers stay here for 30 days. Tap Restore to bring one back.</p>' + (B.length ? '<div class="list">' + B.map(x => '<div class="row"><div class="main"><div class="t">' + esc(x.kind === "cust" ? (x.item.name || "Customer") : ((x.item.number || "Invoice") + " · " + ((x.item.customer || {}).name || ""))) + '</div><div class="sub">' + (x.kind === "cust" ? "Customer" : "Invoice") + " · deleted " + esc(niceDate(x.at.slice(0, 10))) + '</div></div><button class="btn sm pri" type="button" data-binback="' + esc(x.id) + '">Restore</button><button class="btn sm" type="button" data-binkill="' + esc(x.id) + '" aria-label="Delete for good">✕</button></div>').join("") + "</div>" : '<div class="empty">Nothing deleted recently.</div>'), "");
}
document.addEventListener("click", e => {
  if (e.target.closest("[data-binopen]")) { binSheet(); return; }
  const back = e.target.closest("[data-binback]"), kill = e.target.closest("[data-binkill]"); if (!back && !kill) return;
  const id = (back || kill).dataset.binback || (kill || back).dataset.binkill, x = (S.data.bin || []).find(y => y.id === id); if (!x) return;
  S.data.bin = S.data.bin.filter(y => y !== x);
  S.data.tomb = S.data.tomb || {}; S.data.tomb[x.id] = back ? { at: new Date().toISOString(), gone: false } : { at: new Date().toISOString(), gone: true, purged: true };
  if (back) { if (x.kind === "cust") S.data.customers.unshift(x.item); else { const inv = x.item; if (inv.stockUsed && typeof applyStock === "function") { const t = { ...inv }; delete t.stockUsed; inv.stockUsed = applyStock(t, inv.lines || [], "Invoice restored"); } S.data.invoices.unshift(inv); S.data.reminders.unshift(...x.rem); } sortAll(); toast("Restored"); }
  persist(); binSheet(); renderMain();
});
let _undoT = 0;
function undoHide() { clearTimeout(_undoT); S.undo = null; const b = document.getElementById("undoBar"); if (b) b.remove(); selPad(); }
function undoShow(U, n) {
  undoHide(); S.undo = U;
  const bar = document.createElement("div"); bar.id = "undoBar"; bar.className = "clipbar";
  bar.innerHTML = "<b>🗑️ " + n + " deleted</b><button class=\"btn pri\" type=\"button\" data-sel=\"undo\">↩️ Undo</button><button class=\"btn\" type=\"button\" data-sel=\"undo-x\">✕</button>";
  const sh = document.querySelector("#sheet .sheet"), tb = document.querySelector(".tabs");
  bar.style.bottom = sh ? "0" : (tb ? tb.offsetHeight : 0) + "px"; document.body.appendChild(bar); selPad();
  _undoT = setTimeout(undoHide, 90000);
}
function undoRun() {
  const U = S.undo; if (!U) return;
  S.data.customers.unshift(...U.cust);
  U.inv.forEach(inv => { if (inv.stockUsed && typeof applyStock === "function") { const t = { ...inv }; delete t.stockUsed; inv.stockUsed = applyStock(t, inv.lines || [], "Invoice restored"); } S.data.invoices.unshift(inv); });
  S.data.reminders.unshift(...U.rem); binDrop(U);
  undoHide(); sortAll(); persist(); renderMain(); toast("Restored");
}
async function selMoveInv(ids, to, mode) {
  const c = D().customers.find(x => x.id === to); if (!c) return;
  const snap = { name: c.name, phone: c.phone || "", email: c.email || "", address: c.address || "" }, now = new Date().toISOString();
  let cancelled = 0;
  for (const id of ids) {
    const inv = D().invoices.find(x => x.id === id); if (!inv) continue;
    if (mode === "copy") {
      const b = bizOf(inv), no = Math.max(1, parseInt(b.nextNo) || 1);
      S.data.invoices.unshift({ ...clone(inv), id: uid(), number: (b.prefix || "") + pad(no), customerId: c.id, customer: snap, status: "draft", paidAt: "", stockUsed: false, sample: false, createdAt: now, updatedAt: now, history: [{ at: now, what: "Copied from " + inv.number }] });
      b.nextNo = no + 1;
    } else if (inv.customerId !== c.id) {
      const ids2 = pendingRems(inv.id).map(r => r.id);
      if (ids2.length) { await cancelReminders(ids2); cancelled += ids2.length; }
      inv.customerId = c.id; inv.customer = snap; inv.updatedAt = now;
      inv.history = [...(inv.history || []), { at: now, what: "Moved to " + c.name }];
    }
  }
  sortAll(); persist(); renderMain();
  toast(ids.length + " invoice" + (ids.length === 1 ? "" : "s") + (mode === "copy" ? " copied to " : " moved to ") + c.name + (cancelled ? " · " + cancelled + " reminder" + (cancelled === 1 ? "" : "s") + " cancelled" : ""));
}
document.addEventListener("click", async e => {
  const ov = e.target.closest("#mvOv"); if (!ov) return;
  e.preventDefault(); e.stopPropagation();
  const btn = e.target.closest("[data-mv]"); if (!btn) { if (e.target === ov) ov.remove(); return; }
  const a = btn.dataset.mv, kind = ov.dataset.kind, ids = JSON.parse(ov.dataset.ids || "[]"), mode = ov.dataset.mode, to = (ov.querySelector("#mvTo") || {}).value;
  ov.remove(); if (a === "x") return;
  try {
    if (a === "del") {
      const U = { kind, cust: [], inv: [], rem: [] };
      if (kind === "cust") { U.cust = S.data.customers.filter(c => ids.includes(c.id)); S.data.customers = S.data.customers.filter(c => !ids.includes(c.id)); persist(); }
      else for (const id of ids) {
        const inv = D().invoices.find(x => x.id === id); if (!inv) continue;
        U.inv.push(clone(inv)); U.rem.push(...D().reminders.filter(r => r.invoiceId === id));
        if (inv.stockUsed && typeof applyStock === "function") applyStock(inv, [], "Invoice deleted");
        await cancelReminders(pendingRems(id).map(r => r.id)); S.data.reminders = S.data.reminders.filter(r => r.invoiceId !== id);
        S.data.invoices = S.data.invoices.filter(x => x.id !== id);
      }
      binAdd(U); persist(); S.clip = null; selClear(); renderMain(); undoShow(U, ids.length);
    } else if (a === "go") {
      if (kind === "cust") { ids.forEach(id => { const c = D().customers.find(x => x.id === id); if (c) c.bizId = to; }); _cbKey = ""; persist(); selClear(); renderMain(); toast(ids.length + " moved"); }
      else { await selMoveInv(ids, to, mode); S.clip = null; selClear(); }
    }
  } catch (er) { toast("Couldn't finish: " + (er.message || er), true); }
}, true);

/* Quick sale: tap products, take cash or card, done. Saves a paid invoice for the "Walk-in customer". */
function openQuickSale() {
  S.qs = { lines: [] }; const b = curBiz();
  if (!b.products.length) return toast("Add your products under My shop first.", true);
  const prods = b.products.map((p, i) => ({ p, i })).filter(x => Number(x.p.price));
  openSheet("qs", "Quick sale", '<div class="qsgrid">' + prods.map(x => '<button type="button" data-qsadd="' + x.i + '"><b>' + esc(x.p.name) + "</b><span>" + money(x.p.price) + "</span></button>").join("") + '</div><div class="lbl" style="margin-top:14px">This sale</div><div id="qsCart"></div>',
    '<div class="ftot"><span>Total</span><b class="num" id="qsTot">$0.00</b></div><button class="btn" type="button" data-qsclear>Clear</button><button class="btn pri" type="button" data-qspay="cash">💵 Cash</button><button class="btn pri" type="button" data-qspay="card">💳 Card</button>');
  renderQs();
}
function renderQs() {
  const b = curBiz(), L = S.qs.lines, el = $("#qsCart"); if (!el) return;
  el.innerHTML = L.length ? L.map((l, i) => '<div class="qsl"><span class="n">' + esc(l.name) + '</span><div class="step"><button type="button" data-qsminus="' + i + '">−</button><span>' + l.qty + '</span><button type="button" data-qsplus="' + i + '">+</button></div><b class="num">' + money(l.qty * l.price) + "</b></div>").join("") : '<p class="hint">Tap a product to add it.</p>';
  $("#qsTot").textContent = money(calc(L, b).total);
}
document.addEventListener("click", e => {
  if (!S.qs || !S.sheet || S.sheet.kind !== "qs") return;
  const b = curBiz(), a = e.target.closest("[data-qsadd]"), mi = e.target.closest("[data-qsminus]"), pl = e.target.closest("[data-qsplus]"), cl = e.target.closest("[data-qsclear]"), py = e.target.closest("[data-qspay]");
  if (a) { const p = b.products[+a.dataset.qsadd], ex = S.qs.lines.find(l => l.pid === p.id); if (ex) ex.qty++; else S.qs.lines.push({ pid: p.id, name: p.name, qty: 1, price: Number(p.price) || 0, gst: !!p.gst }); renderQs(); }
  else if (mi) { const l = S.qs.lines[+mi.dataset.qsminus]; if (l && --l.qty <= 0) S.qs.lines.splice(+mi.dataset.qsminus, 1); renderQs(); }
  else if (pl) { S.qs.lines[+pl.dataset.qsplus].qty++; renderQs(); }
  else if (cl) { S.qs.lines = []; renderQs(); }
  else if (py) {
    if (!S.qs.lines.length) return toast("Tap a product first.", true);
    let w = bizCusts(b.id).find(c => c.walkin);
    if (!w) { w = { id: uid(), bizId: b.id, name: "Walk-in customer", phone: "", email: "", address: "", note: "", walkin: true, createdAt: new Date().toISOString() }; saveDoc("customers", w); }
    const d = newInvoiceDraft(w.id); d.lines = S.qs.lines.map(l => ({ ...l })); d.due = d.date; S.draft = d; const lines = S.qs.lines, how = py.dataset.qspay;
    saveInvoice(false);
    const inv = D().invoices.filter(i => i.customerId === w.id && i.bizId === b.id).sort((x, y) => (y.createdAt || "").localeCompare(x.createdAt || ""))[0];
    if (inv) { logInv(inv, "Quick sale paid by " + how, { status: "paid", paidAt: new Date().toISOString(), payHow: how }); persist(); }
    closeSheet(); S.qs = null; renderMain(); toast("Sale saved · " + money(inv ? inv.total : 0) + " " + how);
  }
});
/* swipe an invoice row: right-to-left = mark paid, left-to-right = mark unpaid (long, clearly sideways drags only) (pointer events + touch-action:pan-y so Android doesn't swallow the sideways drag) */
{
  let x0 = 0, y0 = 0, row = null, dx = 0, lock = false, pid = null;
  const reset = () => { if (row) { row.style.transform = ""; row.style.background = ""; row.style.transition = ""; } row = null; dx = 0; lock = false; pid = null; };
  document.addEventListener("pointerdown", e => { const r = e.target.closest("#main [data-open-inv]"); if (!r || S.sel || (e.pointerType === "mouse" && e.button !== 0)) return; row = r; x0 = e.clientX; y0 = e.clientY; dx = 0; lock = false; pid = e.pointerId; });
  document.addEventListener("pointermove", e => {
    if (!row || e.pointerId !== pid) return; const mx = e.clientX - x0, my = e.clientY - y0;
    if (!lock) { if (Math.abs(my) > 14 && Math.abs(my) > Math.abs(mx)) { reset(); return; } if (Math.abs(mx) > 12 && Math.abs(mx) > Math.abs(my)) { lock = true; try { row.setPointerCapture(pid); } catch (er) { } } else return; }
    const inv = D().invoices.find(i => i.id === row.dataset.openInv), paid = inv && inv.status === "paid";
    dx = ((mx < 0 && paid) || (mx > 0 && !paid)) ? mx / 5 : mx;
    row.style.transform = "translateX(" + dx + "px)"; row.style.background = (dx < -20 && !paid) ? "color-mix(in srgb,var(--ok) 25%,var(--surface))" : (dx > 20 && paid) ? "color-mix(in srgb,var(--warn) 25%,var(--surface))" : "";
  });
  const end = e => {
    if (!row || (e && e.pointerId !== pid)) return; const id = row.dataset.openInv, d = dx, was = lock, ok = e && e.type === "pointerup"; reset();
    if (!was) return; window.__swipeAt = Date.now(); if (!ok) return;
    const inv = D().invoices.find(i => i.id === id); if (!inv) return;
    if (d > 120 && inv.status === "paid") { logInv(inv, "Marked unpaid", { status: inv.sentAt ? "sent" : "draft", paidAt: null, paidAmt: 0, pays: [] }); unapplyInvoicePayments(inv.id); persist(); renderMain(); toast("Marked unpaid"); }
    else if (d < -110 && inv.status !== "paid") { logInv(inv, "Marked paid", { status: "paid", paidAt: new Date().toISOString() }); persist(); renderMain(); toast("Marked paid"); }
  };
  document.addEventListener("pointerup", end); document.addEventListener("pointercancel", end);
  document.addEventListener("click", e => { if (window.__swipeAt && Date.now() - window.__swipeAt < 500 && e.target.closest("[data-open-inv]")) { e.stopPropagation(); e.preventDefault(); } }, true);
}
/* back never counts as "forward": pages that back-navigation reopens don't become children of the page you left */
{ const _obF = window.onBack; window.onBack = function () { S.restoring = true; try { return _obF.apply(this, arguments); } finally { S.restoring = false; } }; }

/* ================= 2026-11 layout: bottom search + create, one search for everything, menus ================= */
// the search bar and + button sit above the tab bar on every main screen
// the + makes the thing this page is about (Invoices → new invoice, Customers → new customer …); elsewhere it opens the create menu
function fabHere() {
  const v = S.view, t = S.rep && S.rep.tab, k = v === "invoices" && S.invOnly ? "newInvoice" : v === "customers" ? "newCustomer" : v === "staff" ? "newWorker" : v === "reminders" && S.remTab === "customers" ? "newReminder" : v === "reports" && t === "orders" ? "newOrder" : v === "reports" && t === "expenses" ? "newExpense" : "";
  const sec = { newInvoice: "invoices", newCustomer: "customers", newWorker: "staff", newReminder: "invoices", newOrder: "stock", newExpense: "money" }[k];
  return k && (typeof memberNow !== "function" || !memberNow() || canSec(sec, true)) ? k : "";
}
// a page's extra jobs (Customers: statements, group message, phone contacts) sit in the ⋯ button next to +, within thumb reach
function pageActs() {
  if (S.view === "customers") return [['data-stmtall="1"', "📄", "Statements for everyone"], ['data-act="openBroadcast"', "✉️", "Message customers"]].concat(NATIVE && (!memberNow() || canSec("customers", true)) ? [['data-act="ctImport"', "📇", "Add from phone contacts"]] : []);
  return [];
}
function openPageMenu() {
  closeFabMenu();
  const ov = document.createElement("div"); ov.className = "fabmenu-ov"; ov.id = "fabmenuOv";
  const m = document.createElement("div"); m.className = "fabmenu"; m.id = "fabmenu";
  m.innerHTML = pageActs().map(([a, ic, l]) => '<button type="button" ' + a + '><span aria-hidden="true">' + ic + "</span>" + esc(l) + "</button>").join("");
  document.body.appendChild(ov); document.body.appendChild(m);
  m.addEventListener("click", () => setTimeout(closeFabMenu, 0));
}
function updDock() {
  const dk = $("#dock"); if (!dk) return;
  dk.hidden = !!D().setupNeeded || S.view === "shop" || S.view === "search";
  const dm = $("#dockMore"); if (dm) dm.hidden = !pageActs().length;
  const fab = $("#fab"), k = fabHere(); if (fab) { const l = k ? FAB_ITEMS_MAP[k][2] : "Create new"; fab.setAttribute("aria-label", l); fab.title = l; }
  const lbl = $("#dockLbl"); if (lbl) lbl.textContent = S.view === "invoices" && S.invOnly ? "Search invoices" : S.view === "customers" ? "Search customers" : "Search anything";
}
function fakeClick(attrs) { const b = document.createElement("button"); b.type = "button"; b.hidden = true; Object.entries(attrs).forEach(([k, v]) => b.setAttribute(k, v)); document.body.appendChild(b); b.click(); b.remove(); }
// everything the search can find: screens, actions, settings, customers, invoices
function searchIndex() {
  const R = [], add = (g, t, sub, run, words) => R.push({ g, t, sub, run, q: (t + " " + sub + " " + (words || "")).toLowerCase() });
  add("screens", "Home", "Main page", () => { S.invOnly = false; goTab("invoices"); });
  add("screens", "Invoices", "Every invoice, by customer", () => goHomeList(), "bills owing unpaid paid");
  add("screens", "Customers", "Everyone you invoice", () => goTab("customers"), "clients");
  [["sales", "Sales & GST", "bas tax"], ["takings", "Daily takings", "till cash card eftpos"], ["profit", "Profit & costs", "loss"], ["gp", "GP report", "gross profit margin"], ["expenses", "Expenses", "bills receipts spent"], ["bank", "Bank match", "statement payments"]]
    .forEach(([k, l, w]) => add("screens", l, "Reports › " + l, () => { S.rep.tab = k; goTab("reports"); }, "report " + w));
  add("screens", "Stock", "More › Stock", () => { S.rep.tab = "stock"; goTab("reports", true); }, "low running out products");
  add("screens", "Supplier orders", "More › Supplier orders", () => { S.rep.tab = "orders"; goTab("reports", true); }, "purchase order buy");
  add("screens", "Tasks", "More › Tasks", () => fakeClick({ "data-morego": "reminders" }), "reminders food safety maintenance prep");
  add("screens", "Staff and roster", "More › Staff", () => fakeClick({ "data-morego": "staff" }), "pay wages shifts timesheets workers payslips");
  add("screens", "Marketing", "More › Marketing", () => fakeClick({ "data-morego": "marketing" }), "ads facebook group texts");
  add("screens", "Label maker", "More › Label maker", () => fakeClick({ "data-morego": "labels" }), "print allergens nutrition");
  if (typeof featOn !== "function" || featOn("quotes")) add("screens", "Quotes", "More › Quotes", () => fakeClick({ "data-morego": "quotes" }), "estimate");
  if (typeof featOn !== "function" || featOn("jobs")) add("screens", "Jobs & sites", "More › Jobs", () => fakeClick({ "data-morego": "jobs" }));
  add("screens", "Order from a message", "More › Order from a message", () => fakeClick({ "data-morego": "ordermsg" }), "whatsapp text");
  add("screens", "Import old invoices", "More › Import", () => fakeClick({ "data-morego": "importold" }));
  add("screens", "Recently deleted", "More › Recently deleted", () => fakeClick({ "data-binopen": "" }), "bin restore undo");
  add("screens", "Ask AI", "Your business assistant", () => openAssistant(), "help question");
  [["newInvoice", "New invoice"], ["quickSale", "Quick sale"], ["newCustomer", "New customer"], ["newReminder", "New reminder"], ["newOrder", "New supplier order"], ["newExpense", "New expense"], ["newWorker", "New staff member"]]
    .forEach(([k, l]) => add("screens", l, "Create", () => fakeClick({ "data-fabgo": k }), "add make"));
  add("screens", "Record a payment", "Customers › pick a customer › Record payment", () => goTab("customers"), "paid money received");
  SET_SECS.forEach(([k, , t, sub]) => add("settings", t, "Settings › " + sub, () => { if (k === "food") { S.remTab = "food"; goTab("reminders", true); } else if (k === "ai") openAssistant(); else openSettings(k); }, "settings"));
  bizCusts().forEach(c => add("cust", c.name || "No name", [c.phone, c.email].filter(Boolean).join(" · ") || "Customer", () => openCustomer(c), (c.groups || []).join(" ")));
  D().invoices.filter(inView).forEach(i => { const st = statusOf(i); add("inv", (i.number || "Invoice") + " · " + (custOf(i).name || "No customer"), st.label + " · " + money(i.total) + " · " + niceDate(i.date), () => openInvoice(i.id), String(i.total)); });
  return R;
}
function viewSearch() {
  const F = [["all", "All"], ["screens", "Screens and settings"], ["cust", "Customers"], ["inv", "Invoices"]];
  return '<div class="pghd srhd"><button class="bareicon" type="button" data-act="goBack" aria-label="Back">‹</button><h2>Search</h2></div>' +
    boxBtns(F.map(([k, l]) => ['data-srf="' + k + '"', l, (S.srF || "all") === k]), "Search in") +
    '<div id="srRes"></div><form class="srchbar" data-srform autocomplete="off"><span data-ico="search"></span><input id="srQ" type="search" enterkeyhint="search" placeholder="Type to search" aria-label="Search" value="' + esc(S.srQ || "") + '"><button class="bareicon" type="button" data-act="srClear" aria-label="Clear">×</button></form>';
}
function srRender() {
  const el = $("#srRes"); if (!el) return;
  const q = (S.srQ || "").trim().toLowerCase().split(/\s+/).filter(Boolean), f = S.srF || "all";
  S.srIdx = searchIndex().filter(r => (f === "all" || f === r.g || (f === "screens" && r.g === "settings")) && (q.length ? q.every(w => r.q.includes(w)) : r.g === "screens" || r.g === "settings"));
  const G = ["screens", "settings", "cust", "inv"], tl = r => q.length && q.every(w => r.t.toLowerCase().includes(w)) ? 0 : 1;
  S.srIdx.sort((a, b) => G.indexOf(a.g) - G.indexOf(b.g) || tl(a) - tl(b));
  const heads = { screens: "Screens and actions", settings: "Settings", cust: "Customers", inv: "Invoices" };
  let h = "", last = "";
  S.srIdx.slice(0, 80).forEach((r, i) => { if (r.g !== last) { if (last) h += "</div>"; h += '<div class="mgrp-h">' + heads[r.g] + '</div><div class="mcard">'; last = r.g; }
    h += '<button class="feat mrow" type="button" data-sr="' + i + '"><span class="ft">' + esc(r.t) + "<small>" + esc(r.sub) + '</small></span><span class="chev" aria-hidden="true">›</span></button>'; });
  el.innerHTML = last ? h + "</div>" : '<div class="empty">Nothing found for “' + esc(S.srQ) + "”.</div>";
}
function openSearch() {
  if (S.sheet) closeSheet();
  S.srF = S.view === "invoices" && S.invOnly ? "inv" : S.view === "customers" ? "cust" : "all"; S.srQ = "";
  goTab("search");
}
{ const _rmSr = renderMain; renderMain = function () { const r = _rmSr.apply(this, arguments); if (S.view === "search") { paintIcons($("#main")); srRender(); const i = $("#srQ"); if (i && !S.srKeep) setTimeout(() => i.focus(), 60); S.srKeep = false; } updDock(); return r; }; }
document.addEventListener("input", e => { if (e.target.id === "srQ") { S.srQ = e.target.value; srRender(); } });
document.addEventListener("submit", e => { if (e.target.matches("[data-srform]")) { e.preventDefault(); const i = $("#srQ"); if (i) i.blur(); } });
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  const ds = t.dataset;
  if (ds.act === "openSearch") { openSearch(); return; }
  if (ds.act === "pageMenu") { if ($("#fabmenu")) closeFabMenu(); else openPageMenu(); return; }
  if (ds.act === "goBack") { window.onBack(); return; }
  if (ds.act === "srClear") { S.srQ = ""; const i = $("#srQ"); if (i) { i.value = ""; i.focus(); } srRender(); return; }
  if (ds.srf) { S.srF = ds.srf; S.srKeep = true; renderMain(); return; }
  if (ds.sr != null && S.srIdx) { const r = S.srIdx[+ds.sr]; if (r) r.run(); return; }
  if (ds.clist) { S.cfilt = ds.clist; renderMain(); return; }
  if (ds.setgrp != null && S.view === "shop") { if (ds.setgrp) { navPush(); S.setGrp = ds.setgrp; } else { const st = S.nav[S.nav.length - 1]; if (st && st.view === "shop" && !st.setGrp) S.nav.pop(); S.setGrp = null; } S.setSec = null; renderSettings(); return; }
  if (ds.kebab) { const m = document.getElementById(ds.kebab); if (m) { m.hidden = !m.hidden; t.setAttribute("aria-expanded", String(!m.hidden)); } return; }
});
// a menu closes after you pick from it, or tap anywhere else
document.addEventListener("click", e => { document.querySelectorAll(".kmenu:not([hidden])").forEach(m => { const k = document.querySelector('[data-kebab="' + m.id + '"]'); if (k && k.contains(e.target)) return; if (m.querySelector(".armed")) return; m.hidden = true; if (k) k.setAttribute("aria-expanded", "false"); }); });
// More: drop rows this person can't use, then any heading left empty
{ const _omG = openMore; openMore = function () {
  const r = _omG.apply(this, arguments);
  if (memberNow() && !canSec("stock")) document.querySelectorAll('#main [data-morego="stock"]').forEach(b => b.remove());
  document.querySelectorAll("#main .mgrp").forEach(g => { if (!g.querySelector(".feat")) g.remove(); });
  return r;
}; }
// back from a group of settings goes to the Settings menu
{ const _bG = window.onBack; window.onBack = function () { if (S.view === "shop" && S.setGrp && !S.setSec && !S.sheet && !S.nav.length) { S.setGrp = null; renderSettings(); return true; } return _bG.apply(this, arguments); }; }
// an accepted Painting / Tiling quote arrives here as a new invoice to check and send (lines come with prices ex GST)
setTimeout(function () {
  let h = null; try { h = JSON.parse(localStorage.getItem("sm_inv_handoff") || "null"); localStorage.removeItem("sm_inv_handoff"); } catch (e) { }
  if (!h || !Array.isArray(h.lines) || !h.lines.length || !S.data) return;
  goTab("invoices");
  const d = newInvoiceDraft(), b = bizById(d.bizId), reg = !!b.gstRegistered, rate = (Number(b.gstRate) >= 0 && b.gstRate !== "" ? Number(b.gstRate) : 10) / 100, inc = b.gstMode !== "ex";
  const nm = String((h.customer && h.customer.name) || "").trim(), c = nm && bizCusts(b.id).find(x => (x.name || "").trim().toLowerCase() === nm.toLowerCase());
  if (c) d.customerId = c.id; else if (nm) { d.customerId = "__new"; d.newCust = { name: nm, phone: h.customer.phone || "", email: h.customer.email || "" }; }
  d.lines = h.lines.map(l => { const g = reg && !!l.gst; return { name: String(l.name || ""), qty: Number(l.qty) || 1, price: Math.round((Number(l.price) || 0) * (g && inc ? 1 + rate : 1) * 100) / 100, gst: g }; });
  if (h.note) d.note = h.note + (d.note ? "\n" + d.note : "");
  openInvoiceEditor(d);
  toast("Made from your " + String(h.from || "estimate").toLowerCase() + " quote - check it and send");
}, 400);
