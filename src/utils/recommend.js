import { getAllClothes, getAllOutfits, getOutfitById } from '../db/operations';

/* 温度 → 厚薄映射（从用户设置读取，默认 25/15） */
function getTempRules() {
  const saved = localStorage.getItem('temp_thresholds');
  const t = saved ? JSON.parse(saved) : { thin: 25, thick: 15 };
  return [
    { thickness: '薄款', min: t.thin, max: 99 },
    { thickness: '适中', min: t.thick, max: t.thin },
    { thickness: '加厚', min: -99, max: t.thick },
  ];
}

/* 根据当日温度获取推荐厚薄 */
function getThicknessForTemp(temp) {
  const avg = (temp.max + temp.min) / 2;
  for (const rule of getTempRules()) {
    if (avg >= rule.min && avg < rule.max) return rule.thickness;
  }
  return '适中';
}

/* 主推荐函数 */
export async function getRecommendations(temp) {
  const thickness = getThicknessForTemp(temp);
  const allClothes = await getAllClothes();
  const allOutfits = await getAllOutfits();

  // 筛选匹配厚薄的衣服
  const matchedClothes = allClothes.filter((c) => c.thickness === thickness);

  // 找出包含这些衣服的穿搭
  const matchedOutfitIds = new Set();
  for (const outfit of allOutfits) {
    const hasMatch = outfit.clothIds.some((id) =>
      matchedClothes.some((c) => c.id === id)
    );
    if (hasMatch) matchedOutfitIds.add(outfit.id);
  }

  // 获取匹配穿搭的完整数据
  const matchedOutfits = [];
  for (const id of matchedOutfitIds) {
    const full = await getOutfitById(id);
    if (full) matchedOutfits.push(full);
  }

  return {
    thickness,
    matchedClothes: matchedClothes.slice(0, 6),  // 最多展示6件
    matchedOutfits,
    totalClothes: matchedClothes.length,
    totalOutfits: matchedOutfits.length,
  };
}
