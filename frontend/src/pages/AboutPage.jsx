import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import HeatmapView from '../components/HeatmapView';

export default function AboutPage() {
  useEffect(() => {
    document.title = 'ProteQ — About Us';
  }, []);

  return (
    <Layout>
      <div className="site-breadcrumb" style={{ backgroundImage: 'url(/assets/img/pages/breadcrumb.jpg)' }}>
        <div className="container">
          <h2 className="breadcrumb-title">About Us</h2>
          <ul className="breadcrumb-menu">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li className="active">About Us</li>
          </ul>
        </div>
      </div>

      <div className="about-area py-120">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <div className="about-left">
                <div className="about-img">
                  <img src="/assets/img/pages/about.jpg" alt="About ProteQ" />
                </div>
                <div className="about-experience">
                  <div className="about-experience-icon">
                    <img src="/assets/img/icon/station.svg" alt="Station" />
                  </div>
                  <b className="text-start">
                    100% Secure <br /> &amp; Private
                  </b>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="about-right">
                <div className="site-heading mb-3">
                  <span className="site-title-tagline">
                    <i className="far fa-user-police" /> About Us
                  </span>
                  <h2 className="site-title">
                    Making <span>Venda Safer</span> Through Technology.
                  </h2>
                </div>
                <p className="about-text">
                  ProteQ helps South African communities report incidents safely and easily. We use smart tools like live heatmaps and 5-minute officer acknowledgment tracking to strengthen transparency and community safety.
                </p>
                <div className="about-list-wrapper">
                  <ul className="about-list list-unstyled">
                    <li>Report Anonymously: Optional name and phone fields keep your identity private.</li>
                    <li>See Crime Maps: View high-risk areas on a live interactive heatmap.</li>
                    <li>Transparent Tracking: Follow your report from submission to resolution.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="service-area bg py-120">
        <div className="container">
          <div className="row">
            <div className="col-lg-7 mx-auto">
              <div className="site-heading text-center">
                <span className="site-title-tagline">
                  <i className="far fa-map-marker-alt" /> Live Tracking
                </span>
                <h2 className="site-title">
                  Live Safety <span>Heat Map</span> In Your Area
                </h2>
                <div className="heading-divider" />
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-12 mt-4">
              <div
                className="heatmap-wrapper"
                style={{
                  borderRadius: 10,
                  overflow: 'hidden',
                  height: 600,
                  boxShadow: '0px 5px 20px rgba(0,0,0,0.1)',
                  border: '2px solid #ddd'
                }}
              >
                <HeatmapView height="100%" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
