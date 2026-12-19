import Header from './Header';
import Footer from './Footer';
import ThusoWidget from './ThusoWidget';

export default function Layout({ children, compactFooter = false }) {
  return (
    <>
      <Header />
      <main className="main">{children}</main>
      <Footer compact={compactFooter} />
      <ThusoWidget />
    </>
  );
}
