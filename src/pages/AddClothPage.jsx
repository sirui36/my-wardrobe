import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { addCloth, getTagsByType, initDefaultTags } from '../db/operations';
import { compressImage } from '../utils/image';
import TagPicker from '../components/TagPicker';
import { IconCamera, IconArrowRight } from '../components/icons';

export default function AddClothPage() {
  const nav = useNavigate();
  const fileRef = useRef(null);
  const [photo, setPhoto] = useState(null);
  const [material, setMaterial] = useState(null);
  const [category, setCategory] = useState(null);
  const [color, setColor] = useState(null);
  const [thickness, setThickness] = useState(null);
  const [tags, setTags] = useState({ material: [], category: [], color: [], thickness: [] });
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(photo ? 1 : 0); // 0=拍照, 1=选标签

  useEffect(() => {
    initDefaultTags().then(() => {
      Promise.all([
        getTagsByType('material'),
        getTagsByType('category'),
        getTagsByType('color'),
        getTagsByType('thickness'),
      ]).then(([m, c, co, t]) => setTags({ material: m, category: c, color: co, thickness: t }));
    });
  }, []);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImage(file);
    setPhoto(dataUrl);
    setStep(1);
  };

  const canSave = material && category && color && thickness;

  const handleSave = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    await addCloth({ photo, material, category, color, thickness });
    nav('/wardrobe');
  };

  /* 步骤 0：拍照 */
  if (step === 0) {
    return (
      <div className="page" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
          <h1 className="page-title" style={{ margin: 0 }}>添加衣物</h1>
          <button
            onClick={() => nav(-1)}
            style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: 'var(--text-tertiary)', lineHeight: 1 }}
          >
            ×
          </button>
        </div>

        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          border: '1px dashed var(--border)', borderRadius: 2, marginBottom: 24, minHeight: 320,
        }}>
          <IconCamera size={40} color="var(--text-tertiary)" stroke={1} />
          <p style={{ marginTop: 16, color: 'var(--text-tertiary)', fontSize: 14 }}>拍摄或选择衣物照片</p>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFile}
          style={{ display: 'none' }}
        />

        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => fileRef.current?.click()}>
            从相册选择
          </button>
          <button
            className="btn btn-primary" style={{ flex: 1 }}
            onClick={() => {
              const input = fileRef.current;
              if (input) {
                input.setAttribute('capture', 'environment');
                input.click();
              }
            }}
          >
            <IconCamera size={18} stroke={1.5} />
            拍照
          </button>
        </div>
      </div>
    );
  }

  /* 步骤 1：选标签 */
  return (
    <div className="page" style={{ paddingBottom: 100 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1 className="page-title" style={{ margin: 0 }}>标签</h1>
        <button
          onClick={() => setStep(0)}
          style={{ background: 'none', border: 'none', fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer' }}
        >
          重新拍照
        </button>
      </div>

      {/* 预览图 */}
      <div style={{
        width: 120, height: 120, borderRadius: 2, overflow: 'hidden', marginBottom: 28,
        background: 'var(--bg-secondary)',
      }}>
        <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>

      <TagPicker label="款式" options={tags.category} selected={category} onChange={setCategory} />
      <TagPicker label="材质" options={tags.material} selected={material} onChange={setMaterial} />
      <TagPicker label="颜色" options={tags.color} selected={color} onChange={setColor} />
      <TagPicker label="厚薄" options={tags.thickness} selected={thickness} onChange={setThickness} />

      {/* 底部保存 */}
      <div style={{
        position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
        width: '100%', maxWidth: 480, padding: '16px 20px', background: 'var(--bg)',
        borderTop: '1px solid var(--border)',
      }}>
        <button
          className="btn btn-primary"
          style={{ width: '100%', opacity: canSave ? 1 : 0.3, transition: 'opacity 0.2s' }}
          disabled={!canSave || saving}
          onClick={handleSave}
        >
          {saving ? '保存中...' : '保存'}
        </button>
      </div>
    </div>
  );
}
