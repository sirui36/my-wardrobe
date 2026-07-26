import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCalendarMonth, setCalendarEntry, removeCalendarEntry, getOutfitById, getAllOutfits } from '../db/operations';
import { IconCalendar } from '../components/icons';

export default function CalendarPage() {
  const nav = useNavigate();
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [entries, setEntries] = useState({});
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedOutfit, setSelectedOutfit] = useState(null);
  const [outfits, setOutfits] = useState([]);
  const [showPicker, setShowPicker] = useState(false);

  // 加载当月记录
  useEffect(() => {
    getCalendarMonth(year, month).then((rows) => {
      const map = {};
      rows.forEach((r) => { map[r.date] = r.outfitId; });
      setEntries(map);
    });
    getAllOutfits().then(setOutfits);
  }, [year, month]);

  // 加载选中日期的穿搭详情
  useEffect(() => {
    if (selectedDate) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(selectedDate).padStart(2, '0')}`;
      const outfitId = entries[dateStr];
      if (outfitId) {
        getOutfitById(outfitId).then(setSelectedOutfit);
      } else {
        setSelectedOutfit(null);
      }
    }
  }, [selectedDate, entries, year, month]);

  const prevMonth = () => {
    if (month === 1) { setYear(y - 1); setMonth(12); }
    else setMonth(m - 1);
  };
  const nextMonth = () => {
    if (month === 12) { setYear(y + 1); setMonth(1); }
    else setMonth(m + 1);
  };

  // 日历数据
  const firstDay = new Date(year, month - 1, 1).getDay(); // 0=周日
  const daysInMonth = new Date(year, month, 0).getDate();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  const dateStr = (d) => `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  const handleRecord = async () => {
    const d = selectedDate;
    const ds = dateStr(d);
    if (selectedOutfit) {
      await removeCalendarEntry(ds);
      setEntries((e) => { const n = { ...e }; delete n[ds]; return n; });
      setSelectedOutfit(null);
    } else if (showPicker) {
      setShowPicker(false);
    } else {
      setShowPicker(true);
    }
  };

  const handlePickOutfit = async (outfitId) => {
    const d = selectedDate;
    const ds = dateStr(d);
    await setCalendarEntry(ds, outfitId);
    setEntries((e) => ({ ...e, [ds]: outfitId }));
    getOutfitById(outfitId).then(setSelectedOutfit);
    setShowPicker(false);
  };

  return (
    <div className="page">
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 20 }}>
        <h1 className="page-title" style={{ margin: 0 }}>日历</h1>
      </div>

      {/* 月份切换 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <button onClick={prevMonth} style={{
          background: 'none', border: 'none', fontSize: 18, cursor: 'pointer',
          color: 'var(--text-tertiary)', padding: 8,
        }}>←</button>
        <span style={{ fontSize: 16, fontWeight: 400, letterSpacing: 0.5 }}>
          {year}年{month}月
        </span>
        <button onClick={nextMonth} style={{
          background: 'none', border: 'none', fontSize: 18, cursor: 'pointer',
          color: 'var(--text-tertiary)', padding: 8,
        }}>→</button>
      </div>

      {/* 星期头 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 8 }}>
        {['日', '一', '二', '三', '四', '五', '六'].map((w) => (
          <div key={w} style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-tertiary)', padding: '6px 0' }}>
            {w}
          </div>
        ))}
      </div>

      {/* 日期格子 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
        {days.map((d, i) => {
          if (!d) return <div key={`e${i}`} />;
          const ds = dateStr(d);
          const hasOutfit = !!entries[ds];
          const isToday = ds === todayStr;
          const isSel = d === selectedDate;

          return (
            <button
              key={d}
              onClick={() => setSelectedDate(isSel ? null : d)}
              style={{
                aspectRatio: '1', display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                background: isSel ? 'var(--bg-secondary)' : 'transparent',
                border: isToday ? '1px solid var(--text)' : '1px solid transparent',
                borderRadius: 2, cursor: 'pointer', fontFamily: 'var(--font)',
                fontSize: 14, color: isSel ? 'var(--text)' : 'var(--text-secondary)',
                position: 'relative',
              }}
            >
              {d}
              {hasOutfit && (
                <div style={{
                  width: 5, height: 5, borderRadius: '50%', background: 'var(--accent)',
                  marginTop: 2,
                }} />
              )}
            </button>
          );
        })}
      </div>

      {/* 选中日期详情 */}
      {selectedDate && (
        <div style={{
          marginTop: 24, padding: '20px 0',
          borderTop: '1px solid var(--border)',
        }}>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', letterSpacing: 0.5, marginBottom: 16 }}>
            {month}月{selectedDate}日
          </p>

          {selectedOutfit ? (
            <>
              <div
                className="card"
                style={{ cursor: 'pointer', display: 'flex', gap: 10, alignItems: 'center', marginBottom: 16 }}
                onClick={() => nav(`/outfits/${selectedOutfit.id}`)}
              >
                <div style={{ display: 'flex', gap: 3 }}>
                  {(selectedOutfit.clothes || []).slice(0, 3).map((c, i) => (
                    <div key={i} style={{
                      width: 44, height: 56, borderRadius: 2, overflow: 'hidden', background: 'var(--bg-secondary)',
                    }}>
                      <img src={c.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  ))}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14 }}>{selectedOutfit.name}</div>
                  {selectedOutfit.occasion && (
                    <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>
                      {selectedOutfit.occasion}
                    </div>
                  )}
                </div>
              </div>
              <button
                className="btn btn-outline"
                style={{ width: '100%', fontSize: 13 }}
                onClick={handleRecord}
              >
                移除记录
              </button>
            </>
          ) : showPicker ? (
            <div>
              <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginBottom: 12 }}>选择穿搭</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16, maxHeight: 240, overflowY: 'auto' }}>
                {outfits.length === 0 ? (
                  <p style={{ fontSize: 13, color: 'var(--text-tertiary)', padding: 20, textAlign: 'center' }}>
                    还没有穿搭，先去创建吧
                  </p>
                ) : (
                  outfits.map((o) => (
                    <button
                      key={o.id}
                      onClick={() => handlePickOutfit(o.id)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8, padding: 10,
                        border: '1px solid var(--border)', borderRadius: 2, background: 'var(--bg)',
                        cursor: 'pointer', fontFamily: 'var(--font)', textAlign: 'left', width: '100%',
                      }}
                    >
                      <span style={{ fontSize: 14, flex: 1 }}>{o.name}</span>
                      {o.occasion && (
                        <span style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{o.occasion}</span>
                      )}
                    </button>
                  ))
                )}
              </div>
              <button
                className="btn btn-outline"
                style={{ width: '100%', fontSize: 13 }}
                onClick={() => setShowPicker(false)}
              >
                取消
              </button>
            </div>
          ) : (
            <button
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={handleRecord}
              disabled={outfits.length === 0}
            >
              记录穿搭
            </button>
          )}
        </div>
      )}

      {!selectedDate && (
        <div className="empty-state" style={{ padding: '48px 20px' }}>
          <IconCalendar size={48} stroke={0.8} />
          <p>点击日期<br />记录当天的穿搭</p>
        </div>
      )}

      <div style={{ height: 32 }} />
    </div>
  );
}
