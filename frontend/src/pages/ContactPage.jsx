import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = 'ProteQ — Contact Us';
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    setSent(true);
    setForm({ name: '', email: '', subject: '', message: '' });
  }

  return (
    <Layout>
      <div className="site-breadcrumb" style={{ backgroundImage: 'url(/assets/img/pages/breadcrumb.jpg)' }}>
        <div className="container">
          <h2 className="breadcrumb-title">Contact Us</h2>
          <ul className="breadcrumb-menu">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li className="active">Contact Us</li>
          </ul>
        </div>
      </div>

      <div className="contact-area py-120">
        <div className="container">
          <div className="contact-content">
            <div className="row">
              <div className="col-md-3">
                <div className="contact-info">
                  <div className="contact-info-icon">
                    <i className="fal fa-map-location-dot" />
                  </div>
                  <div className="contact-info-content">
                    <h5>Station Address</h5>
                    <p>Thohoyandou, Limpopo, South Africa</p>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="contact-info">
                  <div className="contact-info-icon">
                    <i className="fal fa-phone-volume" />
                  </div>
                  <div className="contact-info-content">
                    <h5>Emergency Line</h5>
                    <p>10111 / +2 333 444 666</p>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="contact-info">
                  <div className="contact-info-icon">
                    <i className="fal fa-envelopes" />
                  </div>
                  <div className="contact-info-content">
                    <h5>Email Us</h5>
                    <p>info@proteq.co.za</p>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="contact-info">
                  <div className="contact-info-icon">
                    <i className="fal fa-alarm-clock" />
                  </div>
                  <div className="contact-info-content">
                    <h5>Availability</h5>
                    <p>24/7 Community Support</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="contact-wrapper">
            <div className="row">
              <div className="col-lg-5">
                <div className="contact-img">
                  <img src="/assets/img/pages/contact.jpg" alt="Contact ProteQ" />
                </div>
              </div>
              <div className="col-lg-7 align-self-center">
                <div className="contact-form">
                  <div className="contact-form-header">
                    <h2>Get In Touch</h2>
                    <p>
                      Have questions about reporting an incident or community safety initiatives? Send us a message below.
                    </p>
                  </div>
                  <form onSubmit={handleSubmit}>
                    <div className="row">
                      <div className="col-md-6">
                        <div className="form-group">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Your Name"
                            required
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="form-group">
                          <input
                            type="email"
                            className="form-control"
                            placeholder="Your Email"
                            required
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="form-group">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Your Subject"
                        required
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <textarea
                        rows="5"
                        className="form-control"
                        placeholder="Write Your Message"
                        required
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                      />
                    </div>
                    <button type="submit" className="theme-btn">
                      Send Message <i className="far fa-paper-plane" />
                    </button>
                    {sent && (
                      <div className="mt-3 text-success fw-semibold">
                        Thank you — your inquiry has been noted. For urgent incidents, use Report Crime or call 10111.
                      </div>
                    )}
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
