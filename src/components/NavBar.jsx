import { useLocation, useNavigate } from 'react-router-dom';
import { IconHome, IconShirt, IconLayers, IconCalendar, IconSettings } from './icons';
import './NavBar.css';

const TABS = [
  { path: '/', label: '首页', Icon: IconHome },
  { path: '/wardrobe', label: '衣橱', Icon: IconShirt },
  { path: '/outfits', label: '穿搭', Icon: IconLayers },
  { path: '/calendar', label: '日历', Icon: IconCalendar },
  { path: '/settings', label: '设置', Icon: IconSettings },
];

export default function NavBar() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className="nav-bar">
      {TABS.map(({ path, label, Icon }) => {
        const active = location.pathname === path;
        return (
          <button
            key={path}
            className={`nav-tab ${active ? 'on' : ''}`}
            onClick={() => navigate(path)}
          >
            <Icon size={22} stroke={active ? 1.8 : 1.2} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
