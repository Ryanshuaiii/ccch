import { useState, useEffect } from 'react';
import { ShieldCheck, Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: '體位總覽' },
  { id: 'bmi', label: '身高與 BMI 試算' },
  { id: 'standards', label: '完整項次總表' },
  { id: 'retina', label: '視網膜剝離專區' },
  { id: 'checklist', label: '備件與官方查詢' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('overview');

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-80px 0px -55% 0px', threshold: 0.05 }
    );

    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleLinkClick = (id) => {
    setActiveId(id);
    setMenuOpen(false);
  };

  return (
    <header className="site-header" id="site-header">
      <div className="container header-inner">
        <a href="#top" className="brand-link" id="brand-home-link">
          <span className="brand-mark" aria-hidden="true">
            <ShieldCheck size={19} />
          </span>
          <span>
            94 年次後兵役體位查詢
            <span className="brand-sub">現行版《體位區分標準》</span>
          </span>
        </a>

        <nav className="nav-links" aria-label="主要導覽">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              id={`nav-link-${item.id}`}
              className={`nav-link ${activeId === item.id ? 'active' : ''}`}
              onClick={() => handleLinkClick(item.id)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          id="mobile-menu-toggle"
          className="mobile-menu-btn"
          aria-label={menuOpen ? '關閉導覽選單' : '開啟導覽選單'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <nav
        className={`mobile-nav-drawer ${menuOpen ? 'open' : ''}`}
        aria-label="行動版導覽"
      >
        {NAV_ITEMS.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            id={`mobile-nav-link-${item.id}`}
            className={`nav-link ${activeId === item.id ? 'active' : ''}`}
            onClick={() => handleLinkClick(item.id)}
          >
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
