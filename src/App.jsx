import { Routes, Route, useLocation } from 'react-router-dom';
import NavBar from './components/NavBar';
import HomePage from './pages/HomePage';
import WardrobePage from './pages/WardrobePage';
import AddClothPage from './pages/AddClothPage';
import ClothDetailPage from './pages/ClothDetailPage';
import OutfitPage from './pages/OutfitPage';
import AddOutfitPage from './pages/AddOutfitPage';
import OutfitDetailPage from './pages/OutfitDetailPage';
import CalendarPage from './pages/CalendarPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  const location = useLocation();
  const p = location.pathname;

  /* 子页面（添加/详情）隐藏底部导航 */
  const isSubPage =
    p === '/wardrobe/add' ||
    /^\/wardrobe\/\d+$/.test(p) ||
    p === '/outfits/add' ||
    /^\/outfits\/\d+$/.test(p);

  return (
    <div className="app">
      <main className="app-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/wardrobe" element={<WardrobePage />} />
          <Route path="/wardrobe/add" element={<AddClothPage />} />
          <Route path="/wardrobe/:id" element={<ClothDetailPage />} />
          <Route path="/outfits" element={<OutfitPage />} />
          <Route path="/outfits/add" element={<AddOutfitPage />} />
          <Route path="/outfits/:id" element={<OutfitDetailPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
      {!isSubPage && <NavBar />}
    </div>
  );
}
