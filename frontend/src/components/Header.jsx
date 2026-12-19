import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [fixed, setFixed] = useState(false);
  const [lang, setLang] = useState('en');
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setFixed(window.scrollY > 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (window.googleTranslateElementInit) return;
    window.googleTranslateElementInit = function () {
      if (window.google && window.google.translate) {
        new window.google.translate.TranslateElement(
          { pageLanguage: 'en', includedLanguages: 'en,ve,ts,nso' },
          'google_translate_element'
        );
      }
    };
    const script = document.createElement('script');
    script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    document.body.appendChild(script);
  }, []);

  function handleLanguageChange(langCode) {
    setLang(langCode);
    const selectField = document.querySelector('.goog-te-combo');
    if (langCode === 'en' && selectField) {
      selectField.value = 'en';
      selectField.dispatchEvent(new Event('change'));
      setTimeout(() => {
        if (selectField.value !== 'en') {
          document.cookie = 'googtrans=/en/en; expires=Thu, 01-Jan-1970 00:00:01 GMT; path=/';
          window.location.reload();
        }
      }, 100);
      return;
    }
    if (selectField) {
      selectField.value = langCode;
      selectField.dispatchEvent(new Event('change'));
    }
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    if (/^crs-/i.test(q)) {
      navigate(`/track-report?id=${encodeURIComponent(q.toUpperCase())}`);
    } else {
      navigate('/report-crime');
    }
  }

  return (
    <header className="header">
      <div
        id="google_translate_element"
        style={{ position: 'absolute', left: '-9999px', width: 0, height: 0, overflow: 'hidden', opacity: 0 }}
      />
      <div className="main-navigation">
        <nav className={`navbar navbar-expand-lg${fixed ? ' fixed-top' : ''}`}>
          <div className="container position-relative">
            <Link className="navbar-brand" to="/" onClick={() => setMenuOpen(false)}>
              <img src="/assets/img/logo/ProteQ_logo.png" alt="ProteQ logo" />
            </Link>

            <div className="mobile-menu-right">
              <div className="search-btn">
                <button type="button" className="nav-right-link" onClick={() => setSearchOpen((s) => !s)}>
                  <i className="far fa-search" />
                </button>
              </div>
              <button
                className="navbar-toggler"
                type="button"
                aria-expanded={menuOpen}
                aria-label="Toggle navigation"
                onClick={() => setMenuOpen((o) => !o)}
              >
                <span className="navbar-toggler-mobile-icon">
                  <i className="far fa-bars" />
                </span>
              </button>
            </div>

            <div className={`collapse navbar-collapse${menuOpen ? ' show' : ''}`} id="main_nav">
              <ul className="navbar-nav">
                <li className="nav-item">
                  <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={() => setMenuOpen(false)}>
                    Home
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink to="/about" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={() => setMenuOpen(false)}>
                    About
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink to="/heatmap" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={() => setMenuOpen(false)}>
                    Heat Map
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    to="/report-crime"
                    className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                    style={{ fontWeight: 'bold', color: '#ff5252' }}
                    onClick={() => setMenuOpen(false)}
                  >
                    Report Crime
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    to="/track-report"
                    className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                    style={{ fontWeight: 'bold', color: '#3b82f6' }}
                    onClick={() => setMenuOpen(false)}
                  >
                    Track Report
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink to="/contact" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={() => setMenuOpen(false)}>
                    Contact
                  </NavLink>
                </li>
              </ul>

              <div className="nav-right">
                <div className="search-btn">
                  <button type="button" className="nav-right-link" onClick={() => setSearchOpen((s) => !s)}>
                    <i className="far fa-search" />
                  </button>
                </div>
                <div className="lang-switcher-pill">
                  <i className="fas fa-globe" />
                  <select
                    id="custom_lang_select"
                    value={lang}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    title="Select Language"
                  >
                    <option value="en">English</option>
                    <option value="ve">TshiVenda</option>
                    <option value="nso">Sepedi</option>
                    <option value="ts">Tsonga</option>
                  </select>
                </div>
                <Link to="/login" className="nav-officer-chip" aria-label="Officer Login" onClick={() => setMenuOpen(false)}>
                  <img
                    src="/assets/img/icon/login_logo.png"
                    alt="Officer"
                    style={{ width: 24, height: 24, objectFit: 'contain', verticalAlign: 'middle' }}
                  />
                  <span>Officer Login</span>
                </Link>
              </div>
            </div>

            <div className={`search-area${searchOpen ? ' open' : ''}`}>
              <form onSubmit={handleSearchSubmit}>
                <div className="form-group">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter Tracking ID (e.g. CRS-2026-...)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button type="submit" className="search-icon-btn">
                    <i className="far fa-search" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
