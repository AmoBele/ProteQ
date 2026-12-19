import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';

export default function NotFoundPage() {
  useEffect(() => {
    document.title = 'ProteQ — Page Not Found';
  }, []);

  return (
    <Layout>
      <div className="site-breadcrumb" style={{ backgroundImage: 'url(/assets/img/pages/breadcrumb.jpg)' }}>
        <div className="container">
          <h2 className="breadcrumb-title">404 Error</h2>
          <ul className="breadcrumb-menu">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li className="active">404 Error</li>
          </ul>
        </div>
      </div>

      <div className="error-area py-120">
        <div className="container">
          <div className="col-md-6 mx-auto">
            <div className="error-wrapper">
              <div className="error-img">
                <img src="/assets/img/pages/404.png" alt="404 Not Found" />
              </div>
              <h2>Page Not Found</h2>
              <p>The page you are looking for does not exist or has been moved.</p>
              <Link to="/" className="theme-btn">
                Go Back Home <i className="far fa-home" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
