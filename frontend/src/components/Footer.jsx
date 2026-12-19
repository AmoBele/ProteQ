import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function Footer({ compact = false }) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 100);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function handleSubscribe(e) {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail('');
  }

  return (
    <>
      <footer className="footer-area">
        {!compact && (
          <div className="footer-widget">
            <div className="container">
              <div className="row footer-widget-wrapper pt-100 pb-70">
                <div className="col-md-6 col-lg-4">
                  <div className="footer-widget-box about-us">
                    <Link to="/" className="footer-logo">
                      <img src="/assets/img/logo/ProteQ_logo.png" alt="ProteQ" />
                    </Link>
                    <p className="mb-3">
                      ProteQ helps you report incidents safely and easily. We use smart tools like live heatmaps and response tracking to help keep communities safer.
                    </p>
                    <ul className="footer-contact">
                      <li>
                        <a href="tel:10111">
                          <i className="far fa-phone" />
                          10111
                        </a>
                      </li>
                      <li>
                        <i className="far fa-map-marker-alt" />
                        Thohoyandou, Limpopo, South Africa
                      </li>
                      <li>
                        <a href="mailto:info@proteq.co.za">
                          <i className="far fa-envelope" />
                          info@proteq.co.za
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="col-md-6 col-lg-2">
                  <div className="footer-widget-box list">
                    <h4 className="footer-widget-title">Quick Links</h4>
                    <ul className="footer-list">
                      <li>
                        <Link to="/about">
                          <i className="fas fa-caret-right" /> About Us
                        </Link>
                      </li>
                      <li>
                        <Link to="/heatmap">
                          <i className="fas fa-caret-right" /> Heat Map
                        </Link>
                      </li>
                      <li>
                        <Link to="/report-crime">
                          <i className="fas fa-caret-right" /> Report Crime
                        </Link>
                      </li>
                      <li>
                        <Link to="/track-report">
                          <i className="fas fa-caret-right" /> Track Report
                        </Link>
                      </li>
                      <li>
                        <Link to="/contact">
                          <i className="fas fa-caret-right" /> Contact Us
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="col-md-6 col-lg-3">
                  <div className="footer-widget-box list">
                    <h4 className="footer-widget-title">Our Services</h4>
                    <ul className="footer-list">
                      <li>
                        <Link to="/report-crime">
                          <i className="fas fa-caret-right" /> Incident Reporting
                        </Link>
                      </li>
                      <li>
                        <Link to="/heatmap">
                          <i className="fas fa-caret-right" /> Live Heatmap
                        </Link>
                      </li>
                      <li>
                        <Link to="/track-report">
                          <i className="fas fa-caret-right" /> Case Tracking
                        </Link>
                      </li>
                      <li>
                        <Link to="/about">
                          <i className="fas fa-caret-right" /> Community Safety
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="col-md-6 col-lg-3">
                  <div className="footer-widget-box list">
                    <h4 className="footer-widget-title">Newsletter</h4>
                    <div className="footer-newsletter">
                      <p>Subscribe to get community safety updates and alerts</p>
                      <div className="subscribe-form">
                        <form onSubmit={handleSubscribe}>
                          <input
                            type="email"
                            className="form-control"
                            placeholder="Your Email"
                            value={newsletterEmail}
                            onChange={(e) => setNewsletterEmail(e.target.value)}
                          />
                          <button className="theme-btn" type="submit">
                            Subscribe Now <i className="far fa-paper-plane" />
                          </button>
                          {subscribed && (
                            <small style={{ display: 'block', color: '#4ade80', marginTop: 8 }}>
                              Subscribed for community updates.
                            </small>
                          )}
                        </form>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="copyright">
          <div className="container">
            <div className="row">
              <div className="col-md-6 align-self-center">
                <p className="copyright-text">
                  &copy; Copyright {new Date().getFullYear()} <Link to="/">ProteQ</Link> All Rights Reserved.
                </p>
              </div>
              <div className="col-md-6 align-self-center">
                <ul className="footer-social">
                  <li>
                    <a href="#facebook" onClick={(e) => e.preventDefault()} aria-label="Facebook">
                      <i className="fab fa-facebook-f" />
                    </a>
                  </li>
                  <li>
                    <a href="#twitter" onClick={(e) => e.preventDefault()} aria-label="Twitter">
                      <i className="fab fa-x-twitter" />
                    </a>
                  </li>
                  <li>
                    <a href="#linkedin" onClick={(e) => e.preventDefault()} aria-label="LinkedIn">
                      <i className="fab fa-linkedin-in" />
                    </a>
                  </li>
                  <li>
                    <a href="#youtube" onClick={(e) => e.preventDefault()} aria-label="YouTube">
                      <i className="fab fa-youtube" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <button
        type="button"
        id="scroll-top"
        className={showScrollTop ? 'active' : ''}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Scroll to top"
      >
        <i className="far fa-arrow-up-from-arc" />
      </button>
    </>
  );
}
