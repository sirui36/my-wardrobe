import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllClothes, addOutfit, getTagsByType, initDefaultTags } from '../db/operations';

export default function AddOutfitPage() {
  const nav = useNavigate();
  const [clothes, setClothes] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [name, setName] = useState('');
  const [occasion, setOccasion] = useState(null);
  const [occasions, setOccasions] = useState([]);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(0); // 0=选衣服, 1=命名+场合

  useEffect(() => {
    initDefaultTags();
    getAllClothes().then(setClothes);
    getTagsByType('occasion').then(setOccasions);
  }, []);

  const toggleCloth = (id) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };

  const handleNext = () => {
    if (selected.size < 2) return;
    setStep(1);
  };

  const handleSave = async () => {
    if (!name.trim() || saving) return;
    setSaving(true);
    await addOutfit({ name: name.trim(), clothIds: [...selected], occasion });
    nav('/outfits');
  };

  return (
    <div className="page" style={{ paddingBottom: 100 }}>
      {/* 顶部 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button
            onClick={() => (step === 0 ? nav(-1) : setStep(0))}
            style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: 'var(--text-tertiary)', lineHeight: 1 }}
          >
            ←
          </button>
          <h1 className="page-title" style={{ margin: 0 }}>
            {step === 0 ? '选择衣物' : '穿搭信息'}
          </h1>
        </div>
        {step === 0 && (
          <button
            className="btn btn-primary"
            style={{ height: 36, padding: '0 20px', fontSize: 13, borderRadius: 18, opacity: selected.size >= 2 ? 1 : 0.3 }}
            disabled={selected.size < 2}
            onClick={handleNext}
          >
            下一步 ({selected.size})
          </button>
        )}
      </div>

      {step === 0 ? (
        /* 步骤 0：选衣服 */
        <>
          {clothes.length === 0 ? (
            <div className="empty-state">
              <p>请先在衣橱中添加衣物</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {clothes.map((c) => {
                const isSel = selected.has(c.id);
                return (
                  <div
                    key={c.id}
                    onClick={() => toggleCloth(c.id)}
                    style={{
                      cursor: 'pointer', position: 'relative',
                      borderRadius: 2, overflow: 'hidden',
                      aspectRatio: '3/4', background: 'var(--bg-secondary)',
                      opacity: isSel ? 1 : 0.55,
                      transition: 'opacity 0.15s',
                    }}
                  >
                    <img src={c.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    {isSel && (
                      <div style={{
                        position: 'absolute', top: 6, right: 6,
                        width: 22, height: 22, borderRadius: '50%',
                        background: 'var(--text)', color: '#fff',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 12, fontWeight: 600,
                      }}>
                        ✓
                      </div>
                    )}
                    <div style={{
                      position: 'absolute', bottom: 0, left: 0, right: 0,
                      padding: '4px 6px', background: 'rgba(255,255,255,0.85)',
                      fontSize: 11, color: 'var(--text-secondary)',
                    }}>
                      {c.category} · {c.material}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        /* 步骤 1：命名 + 场合 */
        <>
          {/* 已选衣物预览 */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 28, flexWrap: 'wrap' }}>
            {[...selected].map((id) => {
              const c = clothes.find((x) => x.id === id);
              if (!c) return null;
              return (
                <div key={id} style={{
                  width: 64, height: 80, borderRadius: 2, overflow: 'hidden', background: 'var(--bg-secondary)',
                }}>
                  <img src={c.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              );
            })}
          </div>

          {/* 名称输入 */}
          <div style={{ marginBottom: 24 }}>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', letterSpacing: 0.5, marginBottom: 10 }}>
              穿搭名称
            </p>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如：周一通勤"
              autoFocus
              style={{
                width: '100%', height: 48, padding: '0 16px',
                border: '1px solid var(--border)', borderRadius: 2,
                fontFamily: 'var(--font)', fontSize: 15, color: 'var(--text)',
                outline: 'none', background: 'var(--bg)',
              }}
            />
          </div>

          {/* 场合选择 */}
          <div style={{ marginBottom: 32 }}>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', letterSpacing: 0.5, marginBottom: 10 }}>
              场合（可选）
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {occasions.map((o) => (
                <button
                  key={o.id}
                  className={`tag-btn ${occasion === o.value ? 'on' : ''}`}
                  style={{ height: 32, padding: '0 14px', fontSize: 13, borderRadius: 16 }}
                  onClick={() => setOccasion(occasion === o.value ? null : o.value)}
                >
                  {o.value}
                </button>
              ))}
            </div>
          </div>

          {/* 保存按钮 */}
          <button
            className="btn btn-primary"
            style={{ width: '100%', opacity: name.trim() ? 1 : 0.3 }}
            disabled={!name.trim() || saving}
            onClick={handleSave}
          >
            {saving ? '保存中...' : '保存穿搭'}
          </button>
        </>
      )}
    </div>
  );
}
