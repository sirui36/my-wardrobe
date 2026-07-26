import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllClothes, getClothesByFilter, getTagsByType, initDefaultTags } from '../db/operations';
import ClothCard from '../components/ClothCard';
import FilterBar from '../components/FilterBar';
import { IconPlus } from '../components/icons';

export default function WardrobePage() {
  const nav = useNavigate();
  const [clothes, setClothes] = useState([]);
  const [tags, setTags] = useState({ material: [], category: [], color: [], thickness: [] });
  const [filters, setFilters] = useState({ _group: null });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    await initDefaultTags();
    const data = await getClothesByFilter(filters);
    setClothes(data);
    const [m, c, co, t] = await Promise.all([
      getTagsByType('material'), getTagsByType('category'),
      getTagsByType('color'), getTagsByType('thickness'),
    ]);
    setTags({ material: m, category: c, color: co, thickness: t });
    setLoading(false);
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const hasFilter = Object.keys(filters).some((k) => k !== '_group' && filters[k]);

  return (
    <div className="page">
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1 className="page-title" style={{ margin: 0 }}>衣橱</h1>
        <button
          className="btn btn-outline"
          style={{ height: 36, padding: '0 16px', fontSize: 13, borderRadius: 18 }}
          onClick={() => nav('/wardrobe/add')}
        >
          <IconPlus size={14} stroke={1.5} />
          添加
        </button>
      </div>

      <FilterBar tags={tags} filters={filters} onChange={setFilters} />

      {loading ? (
        <p style={{ textAlign: 'center', color: 'var(--text-tertiary)', marginTop: 80, fontSize: 14 }}>
          加载中...
        </p>
      ) : clothes.length === 0 ? (
        <div className="empty-state" style={{ padding: hasFilter ? '40px 20px' : '80px 40px' }}>
          <p>{hasFilter ? '没有匹配的衣物' : '衣橱是空的\n拍下第一件衣服吧'}</p>
        </div>
      ) : (
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10,
        }}>
          {clothes.map((cloth) => (
            <ClothCard key={cloth.id} cloth={cloth} onClick={() => nav(`/wardrobe/${cloth.id}`)} />
          ))}
        </div>
      )}

      {/* 底部留白 */}
      <div style={{ height: 32 }} />
    </div>
  );
}
