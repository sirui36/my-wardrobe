import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllOutfits, getOutfitById, getOutfitsByOccasion, getTagsByType } from '../db/operations';
import { IconPlus, IconLayers } from '../components/icons';

export default function OutfitPage() {
  const nav = useNavigate();
  const [outfits, setOutfits] = useState([]);
  const [occasions, setOccasions] = useState([]);
  const [filter, setFilter] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const data = filter ? await getOutfitsByOccasion(filter) : await getAllOutfits();
    // 加载每套穿搭的衣服详情
    const enriched = await Promise.all(
      data.map(async (o) => {
        const full = await getOutfitById(o.id);
        return full;
      })
    );
    setOutfits(enriched.filter(Boolean));
    const tags = await getTagsByType('occasion');
    setOccasions(tags);
    setLoading(false);
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="page">
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1 className="page-title" style={{ margin: 0 }}>穿搭</h1>
        <button
          className="btn btn-outline"
          style={{ height: 36, padding: '0 16px', fontSize: 13, borderRadius: 18 }}
          onClick={() => nav('/outfits/add')}
        >
          <IconPlus size={14} stroke={1.5} />
          创建
        </button>
      </div>

      {/* 场合筛选 */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        <button
          className={`tag-btn ${!filter ? 'on' : ''}`}
          style={{ height: 30, padding: '0 14px', fontSize: 12, borderRadius: 15 }}
          onClick={() => setFilter(null)}
        >
          全部
        </button>
        {occasions.map((o) => (
          <button
            key={o.id}
            className={`tag-btn ${filter === o.value ? 'on' : ''}`}
            style={{ height: 30, padding: '0 14px', fontSize: 12, borderRadius: 15 }}
            onClick={() => setFilter(filter === o.value ? null : o.value)}
          >
            {o.value}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', color: 'var(--text-tertiary)', marginTop: 80, fontSize: 14 }}>加载中...</p>
      ) : outfits.length === 0 ? (
        <div className="empty-state">
          <IconLayers size={48} stroke={0.8} />
          <p>还没有穿搭组合<br />添加衣物后即可搭配</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {outfits.map((o) => (
            <div
              key={o.id}
              className="card"
              style={{ cursor: 'pointer', display: 'flex', gap: 12, alignItems: 'center' }}
              onClick={() => nav(`/outfits/${o.id}`)}
            >
              {/* 衣服缩略图 */}
              <div style={{ display: 'flex', gap: 4, flex: 1, minWidth: 0 }}>
                {(o.clothes || []).slice(0, 4).map((c, i) => (
                  <div
                    key={i}
                    style={{
                      width: 56, height: 72, borderRadius: 2, overflow: 'hidden',
                      background: 'var(--bg-secondary)', flexShrink: 0,
                    }}
                  >
                    <img src={c.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ))}
                {(o.clothes || []).length > 4 && (
                  <div style={{
                    width: 56, height: 72, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 13, color: 'var(--text-tertiary)',
                  }}>
                    +{o.clothes.length - 4}
                  </div>
                )}
              </div>

              {/* 名称 + 场合 */}
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 400 }}>{o.name}</div>
                {o.occasion && (
                  <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 2 }}>{o.occasion}</div>
                )}
                <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 2 }}>
                  {o.clothes?.length || 0} 件
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ height: 32 }} />
    </div>
  );
}
