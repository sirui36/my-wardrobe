import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getOutfitById, updateOutfit, deleteOutfit, getTagsByType } from '../db/operations';

export default function OutfitDetailPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const [outfit, setOutfit] = useState(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [occasion, setOccasion] = useState(null);
  const [occasions, setOccasions] = useState([]);
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    getOutfitById(Number(id)).then(setOutfit);
    getTagsByType('occasion').then(setOccasions);
  }, [id]);

  useEffect(() => {
    if (outfit) {
      setName(outfit.name);
      setOccasion(outfit.occasion);
    }
  }, [outfit]);

  if (!outfit) {
    return <div className="page"><p style={{ color: 'var(--text-tertiary)', textAlign: 'center', marginTop: 80 }}>加载中...</p></div>;
  }

  const handleSave = async () => {
    await updateOutfit(outfit.id, { name: name.trim(), occasion });
    setOutfit({ ...outfit, name: name.trim(), occasion });
    setEditing(false);
  };

  const handleDelete = async () => {
    await deleteOutfit(outfit.id);
    nav('/outfits');
  };

  return (
    <div className="page" style={{ paddingBottom: 100 }}>
      {/* 顶部 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <button
          onClick={() => nav(-1)}
          style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: 'var(--text-tertiary)', lineHeight: 1 }}
        >
          ←
        </button>
        <div style={{ display: 'flex', gap: 12 }}>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              style={{ background: 'none', border: 'none', fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer', letterSpacing: 0.3 }}
            >
              编辑
            </button>
          )}
          <button
            onClick={() => setShowDelete(true)}
            style={{ background: 'none', border: 'none', fontSize: 13, color: 'var(--danger)', cursor: 'pointer', letterSpacing: 0.3 }}
          >
            删除
          </button>
        </div>
      </div>

      {/* 名称 & 场合 */}
      {editing ? (
        <div style={{ marginBottom: 28 }}>
          <input
            type="text" value={name} onChange={(e) => setName(e.target.value)}
            placeholder="穿搭名称"
            style={{
              width: '100%', height: 48, padding: '0 16px', marginBottom: 16,
              border: '1px solid var(--border)', borderRadius: 2,
              fontFamily: 'var(--font)', fontSize: 15, color: 'var(--text)', outline: 'none',
            }}
          />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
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
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setEditing(false)}>取消</button>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSave}>保存</button>
          </div>
        </div>
      ) : (
        <div style={{ marginBottom: 28 }}>
          <h2 style={{ fontSize: 22, fontWeight: 300, letterSpacing: -0.5, marginBottom: 8 }}>{outfit.name}</h2>
          {outfit.occasion && (
            <span className="tag" style={{ fontSize: 12 }}>{outfit.occasion}</span>
          )}
        </div>
      )}

      {/* 衣服列表 */}
      <p style={{ fontSize: 13, color: 'var(--text-secondary)', letterSpacing: 0.5, marginBottom: 12 }}>
        包含衣物 · {outfit.clothes?.length || 0} 件
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
        {(outfit.clothes || []).map((c) => (
          <div
            key={c.id}
            onClick={() => nav(`/wardrobe/${c.id}`)}
            style={{
              cursor: 'pointer', borderRadius: 2, overflow: 'hidden',
              aspectRatio: '3/4', background: 'var(--bg-secondary)',
            }}
          >
            <img src={c.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{ padding: '6px 8px', fontSize: 11, color: 'var(--text-secondary)' }}>
              {c.category} · {c.material} · {c.color}
            </div>
          </div>
        ))}
      </div>

      {/* 删除确认 */}
      {showDelete && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200,
        }} onClick={() => setShowDelete(false)}>
          <div style={{
            background: 'var(--bg)', padding: 28, borderRadius: 2, width: 280, textAlign: 'center',
          }} onClick={(e) => e.stopPropagation()}>
            <p style={{ fontSize: 15, marginBottom: 8 }}>删除这套穿搭？</p>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 24 }}>
              衣物不会被删除，只删除这个组合
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowDelete(false)}>取消</button>
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={handleDelete}>删除</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
