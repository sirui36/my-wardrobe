import { useState, useEffect } from 'react';
import { getTagsByType, addTag, deleteTag, initDefaultTags } from '../db/operations';
import db from '../db';
import { IconArrowRight } from '../components/icons';

const TAG_TYPES = [
  { key: 'material', label: '材质' },
  { key: 'category', label: '款式' },
  { key: 'color', label: '颜色' },
  { key: 'thickness', label: '厚薄' },
  { key: 'occasion', label: '场合' },
];

export default function SettingsPage() {
  return (
    <div className="page">
      <h1 className="page-title">设置</h1>

      <div style={{ margin: '0 -20px' }}>
        {/* 标签管理 */}
        {TAG_TYPES.map((t) => (
          <TagSection key={t.key} type={t.key} label={t.label} />
        ))}

        {/* 温度偏好 */}
        <TempSection />

        {/* 数据备份 */}
        <BackupSection />

        {/* 关于 */}
        <div className="list-item" style={{ paddingLeft: 20, paddingRight: 20 }}>
          <div>
            <div className="list-item-title">关于</div>
            <div className="list-item-sub">我的衣柜 v1.0.0</div>
          </div>
        </div>
      </div>

      <div style={{ height: 32 }} />
    </div>
  );
}

/* ========== 标签管理区块 ========== */
function TagSection({ type, label }) {
  const [open, setOpen] = useState(false);
  const [tags, setTags] = useState([]);
  const [newVal, setNewVal] = useState('');

  const load = async () => {
    await initDefaultTags();
    setTags(await getTagsByType(type));
  };

  useEffect(() => { if (open) load(); }, [open]);

  const handleAdd = async () => {
    if (!newVal.trim()) return;
    await addTag(type, newVal.trim());
    setNewVal('');
    setTags(await getTagsByType(type));
  };

  const handleDelete = async (id) => {
    await deleteTag(id);
    setTags(await getTagsByType(type));
  };

  return (
    <div>
      <div
        className="list-item"
        style={{ paddingLeft: 20, paddingRight: 20, cursor: 'pointer' }}
        onClick={() => setOpen(!open)}
      >
        <div>
          <div className="list-item-title">{label}标签</div>
          <div className="list-item-sub">{tags.map((t) => t.value).join('、') || '加载中...'}</div>
        </div>
        <IconArrowRight size={16} />
      </div>

      {open && (
        <div style={{
          padding: '16px 20px', background: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border)',
        }}>
          {/* 添加 */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
            <input
              type="text"
              value={newVal}
              onChange={(e) => setNewVal(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder={`新${label}`}
              style={{
                flex: 1, height: 36, padding: '0 10px',
                border: '1px solid var(--border)', borderRadius: 2,
                fontFamily: 'var(--font)', fontSize: 13, outline: 'none',
                background: 'var(--bg)',
              }}
            />
            <button
              className="btn btn-primary"
              style={{ height: 36, padding: '0 14px', fontSize: 12, borderRadius: 2 }}
              onClick={handleAdd}
            >
              添加
            </button>
          </div>

          {/* 已有标签 */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {tags.map((t) => (
              <div
                key={t.id}
                className="tag-btn"
                style={{ height: 30, padding: '0 12px', fontSize: 12, borderRadius: 15 }}
                onClick={() => handleDelete(t.id)}
                title="点击删除"
              >
                {t.value} ×
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ========== 温度偏好 ========== */
function TempSection() {
  const [open, setOpen] = useState(false);
  const [thresholds, setThresholds] = useState(() => {
    const saved = localStorage.getItem('temp_thresholds');
    return saved ? JSON.parse(saved) : { thin: 25, thick: 15 };
  });

  const save = (val) => {
    setThresholds(val);
    localStorage.setItem('temp_thresholds', JSON.stringify(val));
  };

  return (
    <div>
      <div
        className="list-item"
        style={{ paddingLeft: 20, paddingRight: 20, cursor: 'pointer' }}
        onClick={() => setOpen(!open)}
      >
        <div>
          <div className="list-item-title">温度偏好</div>
          <div className="list-item-sub">
            薄款 ≥ {thresholds.thin}°C · {thresholds.thick}°C ≤ 加厚
          </div>
        </div>
        <IconArrowRight size={16} />
      </div>

      {open && (
        <div style={{
          padding: '20px', background: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border)',
        }}>
          <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginBottom: 16 }}>
            调整温度分界线，影响天气推荐结果
          </p>

          <div style={{ marginBottom: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>薄款 / 适中分界</span>
              <span style={{ fontSize: 13 }}>{thresholds.thin}°C</span>
            </div>
            <input
              type="range"
              min="20" max="35" value={thresholds.thin}
              onChange={(e) => save({ ...thresholds, thin: Number(e.target.value) })}
              style={{ width: '100%' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-tertiary)' }}>
              <span>20°C</span><span>35°C</span>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>适中 / 加厚分界</span>
              <span style={{ fontSize: 13 }}>{thresholds.thick}°C</span>
            </div>
            <input
              type="range"
              min="5" max="20" value={thresholds.thick}
              onChange={(e) => save({ ...thresholds, thick: Number(e.target.value) })}
              style={{ width: '100%' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-tertiary)' }}>
              <span>5°C</span><span>20°C</span>
            </div>
          </div>

          <div style={{
            marginTop: 16, padding: '12px 14px', background: 'var(--bg)',
            borderRadius: 2, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6,
          }}>
            薄款 ≥ {thresholds.thin}°C<br />
            {thresholds.thick}°C ~ {thresholds.thin}°C 适中<br />
            加厚 &lt; {thresholds.thick}°C
          </div>
        </div>
      )}
    </div>
  );
}

/* ========== 数据备份 ========== */
function BackupSection() {
  const [msg, setMsg] = useState('');

  const handleExport = async () => {
    const clothes = await db.clothes.toArray();
    const outfits = await db.outfits.toArray();
    const tags = await db.tags.toArray();
    const calendar = await db.calendar.toArray();

    const json = JSON.stringify({ clothes, outfits, tags, calendar, version: 1 }, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `衣柜备份-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg('导出成功');
    setTimeout(() => setMsg(''), 2000);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);

        if (!data.clothes || !data.version) throw new Error('无效格式');

        // 清空并导入
        await db.clothes.clear();
        await db.outfits.clear();
        await db.tags.clear();
        await db.calendar.clear();

        if (data.clothes.length) await db.clothes.bulkAdd(data.clothes);
        if (data.outfits.length) await db.outfits.bulkAdd(data.outfits);
        if (data.tags.length) await db.tags.bulkAdd(data.tags);
        if (data.calendar.length) await db.calendar.bulkAdd(data.calendar);

        setMsg('导入成功，请刷新页面');
        setTimeout(() => { window.location.reload(); }, 1500);
      } catch {
        setMsg('文件格式错误');
        setTimeout(() => setMsg(''), 3000);
      }
    };
    input.click();
  };

  return (
    <div>
      <div className="list-item" style={{ paddingLeft: 20, paddingRight: 20 }}>
        <div>
          <div className="list-item-title">数据备份</div>
          <div className="list-item-sub">导出或恢复数据</div>
          {msg && (
            <div style={{ fontSize: 12, color: 'var(--accent)', marginTop: 4 }}>{msg}</div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="btn btn-outline"
            style={{ height: 32, padding: '0 12px', fontSize: 12, borderRadius: 16 }}
            onClick={handleExport}
          >
            导出
          </button>
          <button
            className="btn btn-outline"
            style={{ height: 32, padding: '0 12px', fontSize: 12, borderRadius: 16 }}
            onClick={handleImport}
          >
            导入
          </button>
        </div>
      </div>
    </div>
  );
}
