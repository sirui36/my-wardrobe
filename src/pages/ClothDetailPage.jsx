import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getClothById, updateCloth, deleteCloth, getTagsByType } from '../db/operations';
import TagPicker from '../components/TagPicker';

export default function ClothDetailPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const [cloth, setCloth] = useState(null);
  const [editing, setEditing] = useState(false);
  const [tags, setTags] = useState({ material: [], category: [], color: [], thickness: [] });
  const [material, setMaterial] = useState(null);
  const [category, setCategory] = useState(null);
  const [color, setColor] = useState(null);
  const [thickness, setThickness] = useState(null);
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    getClothById(Number(id)).then(setCloth);
    Promise.all([
      getTagsByType('material'), getTagsByType('category'),
      getTagsByType('color'), getTagsByType('thickness'),
    ]).then(([m, c, co, t]) => setTags({ material: m, category: c, color: co, thickness: t }));
  }, [id]);

  useEffect(() => {
    if (cloth) {
      setMaterial(cloth.material);
      setCategory(cloth.category);
      setColor(cloth.color);
      setThickness(cloth.thickness);
    }
  }, [cloth]);

  if (!cloth) {
    return <div className="page"><p style={{ color: 'var(--text-tertiary)', textAlign: 'center', marginTop: 80 }}>加载中...</p></div>;
  }

  const handleSave = async () => {
    await updateCloth(cloth.id, { material, category, color, thickness });
    setCloth({ ...cloth, material, category, color, thickness });
    setEditing(false);
  };

  const handleDelete = async () => {
    await deleteCloth(cloth.id);
    nav('/wardrobe');
  };

  return (
    <div className="page" style={{ paddingBottom: 100 }}>
      {/* 顶部栏 */}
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

      {/* 照片 */}
      <div style={{
        width: '100%', aspectRatio: '3/4', borderRadius: 2, overflow: 'hidden',
        background: 'var(--bg-secondary)', marginBottom: 28,
      }}>
        <img src={cloth.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>

      {/* 标签 */}
      {editing ? (
        <>
          <TagPicker label="款式" options={tags.category} selected={category} onChange={setCategory} />
          <TagPicker label="材质" options={tags.material} selected={material} onChange={setMaterial} />
          <TagPicker label="颜色" options={tags.color} selected={color} onChange={setColor} />
          <TagPicker label="厚薄" options={tags.thickness} selected={thickness} onChange={setThickness} />
          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setEditing(false)}>取消</button>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSave}>保存</button>
          </div>
        </>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <span className="tag">{cloth.category}</span>
          <span className="tag">{cloth.material}</span>
          <span className="tag">{cloth.color}</span>
          <span className="tag">{cloth.thickness}</span>
        </div>
      )}

      {/* 删除确认 */}
      {showDelete && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 200,
        }} onClick={() => setShowDelete(false)}>
          <div style={{
            background: 'var(--bg)', padding: 28, borderRadius: 2, width: 280,
            textAlign: 'center',
          }} onClick={(e) => e.stopPropagation()}>
            <p style={{ fontSize: 15, marginBottom: 8 }}>确认删除？</p>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 24 }}>删除后无法恢复</p>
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
