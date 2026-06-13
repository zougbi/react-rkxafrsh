import React, { useState, useMemo } from "react";
const SERIOUSNESS_CRITERIA = {
  budget: { label: "ميزانية محددة", points: 30 },
  visit: { label: "طلب معاينة", points: 25 },
  multiContact: { label: "تواصل متكرر", points: 20 },
  timeframe: { label: "وقت شراء محدد", points: 15 },
  preApproved: { label: "تمويل جاهز", points: 10 },
};

const PROPERTY_TYPES = ["فيلا", "شقة", "أرض", "محل تجاري", "مكتب", "دوبلكس", "ستوديو"];
const WILAYAS = ["الجزائر", "البليدة", "بومرداس", "تيبازة", "سطيف", "وهران", "قسنطينة", "عنابة", "أخرى"];

const initialBuyers = [
  { id: 1, name: "أحمد بن عمر", phone: "0555123456", budget: "8000000", wilaya: "الجزائر", propertyType: "فيلا", criteria: { budget: true, visit: true, multiContact: true, timeframe: false, preApproved: false }, notes: "يبحث في الأبيار", date: "2026-05-28" },
  { id: 2, name: "فاطمة زروال", phone: "0661987654", budget: "3500000", wilaya: "البليدة", propertyType: "شقة", criteria: { budget: true, visit: false, multiContact: true, timeframe: true, preApproved: false }, notes: "F3 أو F4", date: "2026-05-27" },
  { id: 3, name: "كريم مسعود", phone: "0770456789", budget: "15000000", wilaya: "الجزائر", propertyType: "فيلا", criteria: { budget: true, visit: true, multiContact: true, timeframe: true, preApproved: true }, notes: "عنده تمويل جاهز، جاد جداً", date: "2026-05-29" },
];

const initialProperties = [
  { id: 1752, title: "فيلا R+1 الأبيار", type: "فيلا", wilaya: "الجزائر", price: "0", rooms: 7, area: 563, phone: "0672351691", interested: 62, date: "2026-05-29" },
  { id: 1751, title: "فيلاتان R+3 سطيف", type: "فيلا", wilaya: "سطيف", price: "0", rooms: 19, area: 275, phone: "0779785870", interested: 4, date: "2026-05-29" },
  { id: 1748, title: "شقة F3 البليدة", type: "شقة", wilaya: "البليدة", price: "0", rooms: 3, area: 100, phone: "0563613412", interested: 84, date: "2026-05-28" },
  { id: 1747, title: "فيلا R+1 الأبيار", type: "فيلا", wilaya: "الجزائر", price: "8800000000", rooms: 4, area: 210, phone: "0697751332", interested: 0, date: "2026-05-27" },
  { id: 1744, title: "أرض مفتاح البليدة", type: "أرض", wilaya: "البليدة", price: "375000000", rooms: 0, area: 150, phone: "0563614113", interested: 16, date: "2026-05-26" },
];

function calcScore(criteria) {
  return Object.entries(criteria).reduce((sum, [key, val]) => val ? sum + SERIOUSNESS_CRITERIA[key].points : sum, 0);
}

function ScoreBadge({ score }) {
  const color = score >= 70 ? "#00c853" : score >= 40 ? "#ffd600" : "#ff5252";
  const label = score >= 70 ? "جاد جداً 🔥" : score >= 40 ? "محتمل ⚡" : "متردد 👀";
  return (
    <span style={{ background: color + "22", color, border: `1px solid ${color}44`, borderRadius: 20, padding: "3px 12px", fontWeight: 700, fontSize: 13, whiteSpace: "nowrap" }}>
      {label} {score}%
    </span>
  );
}

function Modal({ children, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "#000a", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#1a1f2e", border: "1px solid #2a3050", borderRadius: 16, padding: 28, width: "min(95vw, 520px)", maxHeight: "90vh", overflowY: "auto" }}>
        {children}
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("buyers");
  const [buyers, setBuyers] = useState(initialBuyers);
  const [properties, setProperties] = useState(initialProperties);
  const [showAddBuyer, setShowAddBuyer] = useState(false);
  const [showAddProp, setShowAddProp] = useState(false);
  const [matchModal, setMatchModal] = useState(null);
  const [search, setSearch] = useState("");
  const [filterWilaya, setFilterWilaya] = useState("الكل");
  const [sortBy, setSortBy] = useState("score");

  const [newBuyer, setNewBuyer] = useState({ name: "", phone: "", budget: "", wilaya: "الجزائر", propertyType: "شقة", notes: "", criteria: { budget: false, visit: false, multiContact: false, timeframe: false, preApproved: false } });
  const [newProp, setNewProp] = useState({ title: "", type: "شقة", wilaya: "الجزائر", price: "", rooms: "", area: "", phone: "", interested: 0, date: new Date().toISOString().split("T")[0] });

  const sortedBuyers = useMemo(() => {
    let list = buyers.filter(b =>
      (b.name.includes(search) || b.phone.includes(search) || b.notes.includes(search)) &&
      (filterWilaya === "الكل" || b.wilaya === filterWilaya)
    );
    if (sortBy === "score") list = list.sort((a, b) => calcScore(b.criteria) - calcScore(a.criteria));
    else if (sortBy === "date") list = list.sort((a, b) => b.date.localeCompare(a.date));
    else if (sortBy === "budget") list = list.sort((a, b) => Number(b.budget) - Number(a.budget));
    return list;
  }, [buyers, search, filterWilaya, sortBy]);

  const sortedProps = useMemo(() => {
    return [...properties].sort((a, b) => b.interested - a.interested);
  }, [properties]);

  const stats = useMemo(() => ({
    total: buyers.length,
    hot: buyers.filter(b => calcScore(b.criteria) >= 70).length,
    medium: buyers.filter(b => calcScore(b.criteria) >= 40 && calcScore(b.criteria) < 70).length,
    cold: buyers.filter(b => calcScore(b.criteria) < 40).length,
  }), [buyers]);

  function addBuyer() {
    if (!newBuyer.name || !newBuyer.phone) return;
    setBuyers(prev => [...prev, { ...newBuyer, id: Date.now(), date: new Date().toISOString().split("T")[0] }]);
    setNewBuyer({ name: "", phone: "", budget: "", wilaya: "الجزائر", propertyType: "شقة", notes: "", criteria: { budget: false, visit: false, multiContact: false, timeframe: false, preApproved: false } });
    setShowAddBuyer(false);
  }

  function addProp() {
    if (!newProp.title || !newProp.phone) return;
    setProperties(prev => [...prev, { ...newProp, id: Date.now(), rooms: Number(newProp.rooms), area: Number(newProp.area), interested: Number(newProp.interested) }]);
    setNewProp({ title: "", type: "شقة", wilaya: "الجزائر", price: "", rooms: "", area: "", phone: "", interested: 0, date: new Date().toISOString().split("T")[0] });
    setShowAddProp(false);
  }

  function getMatches(buyer) {
    return properties.filter(p =>
      p.type === buyer.propertyType &&
      p.wilaya === buyer.wilaya
    );
  }

  const inputStyle = { background: "#0d1117", border: "1px solid #2a3050", borderRadius: 8, color: "#e0e6ff", padding: "8px 12px", width: "100%", fontSize: 14, outline: "none" };
  const labelStyle = { color: "#7986ad", fontSize: 13, marginBottom: 4, display: "block" };

  return (
    <div style={{ minHeight: "100vh", background: "#0d1117", color: "#e0e6ff", fontFamily: "'Cairo', 'Segoe UI', sans-serif", direction: "rtl" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #1a1f2e 0%, #0f1623 100%)", borderBottom: "1px solid #1e2640", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: "linear-gradient(135deg, #c9a84c, #f0d080)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🏠</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 18, color: "#f0d080" }}>ElWakil CRM</div>
            <div style={{ fontSize: 12, color: "#5a6a9a" }}>لوحة تحكم الوكيل العقاري</div>
          </div>
        </div>
        <div style={{ fontSize: 13, color: "#5a6a9a" }}>{new Date().toLocaleDateString("ar-DZ", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, padding: "20px 24px 0" }}>
        {[
          { label: "إجمالي العملاء", value: stats.total, icon: "👥", color: "#4a9eff" },
          { label: "جادون 🔥", value: stats.hot, icon: "🔥", color: "#00c853" },
          { label: "محتملون ⚡", value: stats.medium, icon: "⚡", color: "#ffd600" },
          { label: "عقارات", value: properties.length, icon: "🏘️", color: "#c9a84c" },
        ].map((s, i) => (
          <div key={i} style={{ background: "#1a1f2e", border: `1px solid ${s.color}33`, borderRadius: 12, padding: "14px 16px" }}>
            <div style={{ fontSize: 22, marginBottom: 4 }}>{s.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: "#5a6a9a" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 8, padding: "20px 24px 0" }}>
        {[["buyers", "👥 المشترون"], ["properties", "🏠 العقارات"]].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} style={{ background: tab === key ? "linear-gradient(135deg, #c9a84c, #f0d080)" : "#1a1f2e", color: tab === key ? "#0d1117" : "#7986ad", border: "none", borderRadius: 10, padding: "10px 24px", fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "inherit" }}>
            {label}
          </button>
        ))}
      </div>

      <div style={{ padding: "16px 24px 32px" }}>

        {/* BUYERS TAB */}
        {tab === "buyers" && (
          <div>
            {/* Controls */}
            <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 بحث بالاسم أو الهاتف..." style={{ ...inputStyle, width: 200, flex: 1 }} />
              <select value={filterWilaya} onChange={e => setFilterWilaya(e.target.value)} style={{ ...inputStyle, width: "auto" }}>
                <option>الكل</option>
                {WILAYAS.map(w => <option key={w}>{w}</option>)}
              </select>
              <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ ...inputStyle, width: "auto" }}>
                <option value="score">ترتيب حسب الجدية</option>
                <option value="date">ترتيب حسب التاريخ</option>
                <option value="budget">ترتيب حسب الميزانية</option>
              </select>
              <button onClick={() => setShowAddBuyer(true)} style={{ background: "linear-gradient(135deg, #c9a84c, #f0d080)", color: "#0d1117", border: "none", borderRadius: 10, padding: "8px 20px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap" }}>
                + إضافة مشترٍ
              </button>
            </div>

            {/* Table */}
            <div style={{ background: "#1a1f2e", borderRadius: 14, border: "1px solid #2a3050", overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead>
                  <tr style={{ background: "#111827", borderBottom: "1px solid #2a3050" }}>
                    {["الاسم", "الهاتف", "الميزانية (دج)", "الولاية", "نوع العقار", "درجة الجدية", "ملاحظات", "إجراءات"].map(h => (
                      <th key={h} style={{ padding: "12px 14px", color: "#5a6a9a", fontWeight: 600, textAlign: "right", whiteSpace: "nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedBuyers.map((b, i) => {
                    const score = calcScore(b.criteria);
                    return (
                      <tr key={b.id} style={{ borderBottom: "1px solid #1e2640", background: i % 2 === 0 ? "transparent" : "#ffffff04" }}>
                        <td style={{ padding: "12px 14px", fontWeight: 600 }}>{b.name}</td>
                        <td style={{ padding: "12px 14px" }}>
                          <a href={`https://wa.me/213${b.phone.slice(1)}`} target="_blank" rel="noreferrer" style={{ color: "#25d366", textDecoration: "none" }}>📱 {b.phone}</a>
                        </td>
                        <td style={{ padding: "12px 14px", color: "#f0d080" }}>{Number(b.budget).toLocaleString("ar-DZ")}</td>
                        <td style={{ padding: "12px 14px" }}>{b.wilaya}</td>
                        <td style={{ padding: "12px 14px" }}>{b.propertyType}</td>
                        <td style={{ padding: "12px 14px" }}><ScoreBadge score={score} /></td>
                        <td style={{ padding: "12px 14px", color: "#7986ad", maxWidth: 150, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.notes}</td>
                        <td style={{ padding: "12px 14px" }}>
                          <button onClick={() => setMatchModal(b)} style={{ background: "#4a9eff22", color: "#4a9eff", border: "1px solid #4a9eff44", borderRadius: 8, padding: "4px 12px", cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>
                            🔍 مطابقة
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {sortedBuyers.length === 0 && <div style={{ textAlign: "center", padding: 40, color: "#5a6a9a" }}>لا توجد نتائج</div>}
            </div>
          </div>
        )}

        {/* PROPERTIES TAB */}
        {tab === "properties" && (
          <div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
              <button onClick={() => setShowAddProp(true)} style={{ background: "linear-gradient(135deg, #c9a84c, #f0d080)", color: "#0d1117", border: "none", borderRadius: 10, padding: "8px 20px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                + إضافة عقار
              </button>
            </div>
            <div style={{ background: "#1a1f2e", borderRadius: 14, border: "1px solid #2a3050", overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead>
                  <tr style={{ background: "#111827", borderBottom: "1px solid #2a3050" }}>
                    {["العقار", "النوع", "الولاية", "السعر", "الغرف", "المساحة م²", "المهتمون", "الهاتف"].map(h => (
                      <th key={h} style={{ padding: "12px 14px", color: "#5a6a9a", fontWeight: 600, textAlign: "right", whiteSpace: "nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedProps.map((p, i) => (
                    <tr key={p.id} style={{ borderBottom: "1px solid #1e2640", background: i % 2 === 0 ? "transparent" : "#ffffff04" }}>
                      <td style={{ padding: "12px 14px", fontWeight: 600 }}>{p.title}</td>
                      <td style={{ padding: "12px 14px" }}>{p.type}</td>
                      <td style={{ padding: "12px 14px" }}>{p.wilaya}</td>
                      <td style={{ padding: "12px 14px", color: "#f0d080" }}>{p.price === "0" ? "غير محدد" : Number(p.price).toLocaleString("ar-DZ")}</td>
                      <td style={{ padding: "12px 14px" }}>{p.rooms || "-"}</td>
                      <td style={{ padding: "12px 14px" }}>{p.area}</td>
                      <td style={{ padding: "12px 14px" }}>
                        <span style={{ background: p.interested > 50 ? "#00c85322" : p.interested > 10 ? "#ffd60022" : "#ffffff11", color: p.interested > 50 ? "#00c853" : p.interested > 10 ? "#ffd600" : "#7986ad", borderRadius: 20, padding: "3px 12px", fontWeight: 700 }}>
                          👁️ {p.interested}
                        </span>
                      </td>
                      <td style={{ padding: "12px 14px" }}>
                        <a href={`tel:${p.phone}`} style={{ color: "#4a9eff", textDecoration: "none" }}>📞 {p.phone}</a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ADD BUYER MODAL */}
      {showAddBuyer && (
        <Modal onClose={() => setShowAddBuyer(false)}>
          <h3 style={{ margin: "0 0 20px", color: "#f0d080" }}>➕ إضافة مشترٍ جديد</h3>
          <div style={{ display: "grid", gap: 12 }}>
            <div><label style={labelStyle}>الاسم الكامل *</label><input value={newBuyer.name} onChange={e => setNewBuyer(p => ({ ...p, name: e.target.value }))} style={inputStyle} /></div>
            <div><label style={labelStyle}>رقم الهاتف *</label><input value={newBuyer.phone} onChange={e => setNewBuyer(p => ({ ...p, phone: e.target.value }))} style={inputStyle} /></div>
            <div><label style={labelStyle}>الميزانية (دج)</label><input type="number" value={newBuyer.budget} onChange={e => setNewBuyer(p => ({ ...p, budget: e.target.value }))} style={inputStyle} /></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div><label style={labelStyle}>الولاية</label>
                <select value={newBuyer.wilaya} onChange={e => setNewBuyer(p => ({ ...p, wilaya: e.target.value }))} style={inputStyle}>
                  {WILAYAS.map(w => <option key={w}>{w}</option>)}
                </select>
              </div>
              <div><label style={labelStyle}>نوع العقار</label>
                <select value={newBuyer.propertyType} onChange={e => setNewBuyer(p => ({ ...p, propertyType: e.target.value }))} style={inputStyle}>
                  {PROPERTY_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label style={labelStyle}>معايير الجدية</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {Object.entries(SERIOUSNESS_CRITERIA).map(([key, { label, points }]) => (
                  <label key={key} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", color: newBuyer.criteria[key] ? "#00c853" : "#7986ad", fontSize: 13 }}>
                    <input type="checkbox" checked={newBuyer.criteria[key]} onChange={e => setNewBuyer(p => ({ ...p, criteria: { ...p.criteria, [key]: e.target.checked } }))} />
                    {label} (+{points})
                  </label>
                ))}
              </div>
            </div>
            <div><label style={labelStyle}>ملاحظات</label><input value={newBuyer.notes} onChange={e => setNewBuyer(p => ({ ...p, notes: e.target.value }))} style={inputStyle} /></div>
            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button onClick={addBuyer} style={{ flex: 1, background: "linear-gradient(135deg, #c9a84c, #f0d080)", color: "#0d1117", border: "none", borderRadius: 10, padding: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>حفظ</button>
              <button onClick={() => setShowAddBuyer(false)} style={{ flex: 1, background: "#ffffff11", color: "#7986ad", border: "none", borderRadius: 10, padding: 12, cursor: "pointer", fontFamily: "inherit" }}>إلغاء</button>
            </div>
          </div>
        </Modal>
      )}

      {/* ADD PROPERTY MODAL */}
      {showAddProp && (
        <Modal onClose={() => setShowAddProp(false)}>
          <h3 style={{ margin: "0 0 20px", color: "#f0d080" }}>🏠 إضافة عقار جديد</h3>
          <div style={{ display: "grid", gap: 12 }}>
            <div><label style={labelStyle}>عنوان العقار *</label><input value={newProp.title} onChange={e => setNewProp(p => ({ ...p, title: e.target.value }))} style={inputStyle} /></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div><label style={labelStyle}>النوع</label>
                <select value={newProp.type} onChange={e => setNewProp(p => ({ ...p, type: e.target.value }))} style={inputStyle}>
                  {PROPERTY_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div><label style={labelStyle}>الولاية</label>
                <select value={newProp.wilaya} onChange={e => setNewProp(p => ({ ...p, wilaya: e.target.value }))} style={inputStyle}>
                  {WILAYAS.map(w => <option key={w}>{w}</option>)}
                </select>
              </div>
            </div>
            <div><label style={labelStyle}>السعر (دج)</label><input type="number" value={newProp.price} onChange={e => setNewProp(p => ({ ...p, price: e.target.value }))} style={inputStyle} /></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
              <div><label style={labelStyle}>الغرف</label><input type="number" value={newProp.rooms} onChange={e => setNewProp(p => ({ ...p, rooms: e.target.value }))} style={inputStyle} /></div>
              <div><label style={labelStyle}>المساحة م²</label><input type="number" value={newProp.area} onChange={e => setNewProp(p => ({ ...p, area: e.target.value }))} style={inputStyle} /></div>
              <div><label style={labelStyle}>المهتمون</label><input type="number" value={newProp.interested} onChange={e => setNewProp(p => ({ ...p, interested: e.target.value }))} style={inputStyle} /></div>
            </div>
            <div><label style={labelStyle}>هاتف البائع *</label><input value={newProp.phone} onChange={e => setNewProp(p => ({ ...p, phone: e.target.value }))} style={inputStyle} /></div>
            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button onClick={addProp} style={{ flex: 1, background: "linear-gradient(135deg, #c9a84c, #f0d080)", color: "#0d1117", border: "none", borderRadius: 10, padding: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>حفظ</button>
              <button onClick={() => setShowAddProp(false)} style={{ flex: 1, background: "#ffffff11", color: "#7986ad", border: "none", borderRadius: 10, padding: 12, cursor: "pointer", fontFamily: "inherit" }}>إلغاء</button>
            </div>
          </div>
        </Modal>
      )}

      {/* MATCH MODAL */}
      {matchModal && (
        <Modal onClose={() => setMatchModal(null)}>
          <h3 style={{ margin: "0 0 6px", color: "#f0d080" }}>🔍 مطابقة عقار لـ {matchModal.name}</h3>
          <p style={{ color: "#5a6a9a", fontSize: 13, margin: "0 0 16px" }}>يبحث عن: {matchModal.propertyType} في {matchModal.wilaya} — ميزانية: {Number(matchModal.budget).toLocaleString("ar-DZ")} دج</p>
          {getMatches(matchModal).length === 0
            ? <div style={{ textAlign: "center", padding: 24, color: "#5a6a9a" }}>لا توجد عقارات مطابقة حالياً في قائمتك</div>
            : getMatches(matchModal).map(p => (
              <div key={p.id} style={{ background: "#111827", borderRadius: 10, padding: 14, marginBottom: 10, border: "1px solid #2a3050" }}>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>{p.title}</div>
                <div style={{ fontSize: 13, color: "#7986ad" }}>{p.area} م² — {p.rooms} غرف — 👁️ {p.interested} مهتم</div>
                <a href={`https://wa.me/213${p.phone.slice(1)}?text=السلام عليكم، لدي مشترٍ مهتم بعقاركم`} target="_blank" rel="noreferrer"
                  style={{ display: "inline-block", marginTop: 8, background: "#25d36622", color: "#25d366", border: "1px solid #25d36644", borderRadius: 8, padding: "4px 14px", fontSize: 13, textDecoration: "none" }}>
                  💬 تواصل عبر واتساب
                </a>
              </div>
            ))
          }
          <button onClick={() => setMatchModal(null)} style={{ width: "100%", background: "#ffffff11", color: "#7986ad", border: "none", borderRadius: 10, padding: 10, cursor: "pointer", marginTop: 8, fontFamily: "inherit" }}>إغلاق</button>
        </Modal>
      )}
    </div>
  );
}
