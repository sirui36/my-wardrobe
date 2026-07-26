import db from './index';

/* ========== 衣服 CRUD ========== */

export async function getAllClothes() {
  return db.clothes.orderBy('createdAt').reverse().toArray();
}

export async function getClothById(id) {
  return db.clothes.get(id);
}

export async function addCloth({ photo, material, category, color, thickness }) {
  return db.clothes.add({
    photo,
    material,
    category,
    color,
    thickness,
    createdAt: new Date().toISOString(),
  });
}

export async function updateCloth(id, updates) {
  return db.clothes.update(id, updates);
}

export async function deleteCloth(id) {
  return db.clothes.delete(id);
}

export async function getClothesByFilter({ material, category, color, thickness, search }) {
  let collection = db.clothes.orderBy('createdAt').reverse();

  const items = await collection.toArray();

  return items.filter((cloth) => {
    if (material && cloth.material !== material) return false;
    if (category && cloth.category !== category) return false;
    if (color && cloth.color !== color) return false;
    if (thickness && cloth.thickness !== thickness) return false;
    if (search) {
      const s = search.toLowerCase();
      const match =
        cloth.material?.toLowerCase().includes(s) ||
        cloth.category?.toLowerCase().includes(s) ||
        cloth.color?.toLowerCase().includes(s) ||
        cloth.thickness?.toLowerCase().includes(s);
      if (!match) return false;
    }
    return true;
  });
}

/* ========== 标签 CRUD ========== */

export async function getTagsByType(type) {
  return db.tags.where('type').equals(type).toArray();
}

export async function addTag(type, value) {
  try {
    return await db.tags.add({ type, value });
  } catch {
    return null; // 重复标签忽略
  }
}

export async function deleteTag(id) {
  return db.tags.delete(id);
}

/* ========== 默认标签初始化 ========== */

const DEFAULT_TAGS = [
  // 材质
  { type: 'material', value: '棉' },
  { type: 'material', value: '丝绸' },
  { type: 'material', value: '羽绒' },
  { type: 'material', value: '羊毛' },
  { type: 'material', value: '牛仔' },
  { type: 'material', value: '化纤' },
  { type: 'material', value: '麻' },
  { type: 'material', value: '皮革' },
  // 款式
  { type: 'category', value: '上衣' },
  { type: 'category', value: '裤子' },
  { type: 'category', value: '裙子' },
  { type: 'category', value: '外套' },
  { type: 'category', value: '连衣裙' },
  { type: 'category', value: '短裤' },
  { type: 'category', value: '卫衣' },
  { type: 'category', value: '衬衫' },
  // 颜色
  { type: 'color', value: '黑色' },
  { type: 'color', value: '白色' },
  { type: 'color', value: '灰色' },
  { type: 'color', value: '红色' },
  { type: 'color', value: '蓝色' },
  { type: 'color', value: '绿色' },
  { type: 'color', value: '黄色' },
  { type: 'color', value: '粉色' },
  { type: 'color', value: '棕色' },
  { type: 'color', value: '米色' },
  // 厚薄
  { type: 'thickness', value: '薄款' },
  { type: 'thickness', value: '适中' },
  { type: 'thickness', value: '加厚' },
  // 场合
  { type: 'occasion', value: '工作' },
  { type: 'occasion', value: '运动' },
  { type: 'occasion', value: '开会' },
  { type: 'occasion', value: '在家' },
];

export async function initDefaultTags() {
  const count = await db.tags.count();
  if (count === 0) {
    await db.tags.bulkAdd(DEFAULT_TAGS);
  }
}

/* ========== 穿搭 CRUD ========== */

export async function getAllOutfits() {
  return db.outfits.orderBy('createdAt').reverse().toArray();
}

export async function getOutfitById(id) {
  const outfit = await db.outfits.get(id);
  if (!outfit) return null;
  const clothItems = await db.clothes.bulkGet(outfit.clothIds);
  return { ...outfit, clothes: clothItems.filter(Boolean) };
}

export async function addOutfit({ name, clothIds, occasion }) {
  return db.outfits.add({
    name,
    clothIds,
    occasion: occasion || null,
    createdAt: new Date().toISOString(),
  });
}

export async function updateOutfit(id, updates) {
  return db.outfits.update(id, updates);
}

export async function deleteOutfit(id) {
  return db.outfits.delete(id);
}

export async function getOutfitsByOccasion(occasion) {
  if (!occasion) return getAllOutfits();
  return db.outfits.where('occasion').equals(occasion).reverse().sortBy('createdAt');
}

/* ========== 日历 CRUD ========== */

export async function getCalendarEntry(date) {
  return db.calendar.get(date);
}

export async function setCalendarEntry(date, outfitId) {
  const existing = await db.calendar.get(date);
  if (existing) {
    return db.calendar.update(date, { outfitId });
  }
  return db.calendar.put({ date, outfitId });
}

export async function removeCalendarEntry(date) {
  return db.calendar.delete(date);
}

export async function getCalendarMonth(year, month) {
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  return db.calendar
    .where('date')
    .startsWith(prefix)
    .toArray();
}
