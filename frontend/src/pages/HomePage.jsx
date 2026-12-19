import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import HeatmapView from '../components/HeatmapView';

const SLIDES = [
  '/assets/img/hero/slider-1.jpg',
  '/assets/img/hero/slider-2.jpg',
  '/assets/img/hero/slider-3.jpg'
];

const TEAM = [
  { name: 'Rinae J. Ndou', img: '/assets/img/team/01.webp' },
  { name: 'Gundo N. Mulaudzi', img: '/assets/img/team/02.webp' },
  { name: 'Susan D. Lunford', img: '/assets/img/team/03.jpg' },
  { name: 'Jephry Mudau', img: '/assets/img/team/04.jpg' }
];

const TESTIMONIALS = [
  {
    name: 'Tshilidzi Mudzwiri',
    role: 'Thohoyandou Vendor',
    quote:
      'Reporting a suspicious vehicle near my stall used to feel hopeless. With ProteQ, I submitted the report anonymously and police responded the same day. I now feel much safer.'
  },
  {
    name: 'Ndivhuwo Ramavhoya',
    role: 'Sibasa Market Vendor',
    quote:
      'The live crime heatmap helped me avoid high-risk routes. I now plan my travel safely and have peace of mind when transporting goods to market.'
  },
  {
    name: 'Azwihangwisi Nedzamba',
    role: 'Vhufuli Community Member',
    quote:
      'I tracked my submitted report and saw it acknowledged within hours. Knowing the police received my case gave me real confidence in this system.'
  },
  {
    name: 'Futuwani Madzivhandila',
    role: 'Thohoyandou Street Vendor',
    quote:
      'After a robbery near my shop, ProteQ let me report anonymously without fear of retaliation. The crime rate in my area has visibly improved since more people started using it.'
  },
  {
    name: 'Mashudu Netshiunda',
    role: 'Limpopo Community Resident',
    quote:
      'ProteQ is what our community needed. Reporting is quick and actually works. The heatmap shows crime hotspots so we can warn our neighbours and stay safe.'
  }
];

export default function HomePage() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [reviewStart, setReviewStart] = useState(0);

  useEffect(() => {
    document.title = 'ProteQ — Community Crime Reporting';
    const timer = setInterval(() => {
      setSlideIdx((i) => (i + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const visibleReviews = [0, 1, 2].map(
    (offset) => TESTIMONIALS[(reviewStart + offset) % TESTIMONIALS.length]
  );

  return (
    <Layout>
      {/* Hero Slider */}
      <div className="hero-section">
        <div className="hero-slider owl-theme" style={{ position: 'relative' }}>
          <div className="hero-single" style={{ backgroundImage: `url(${SLIDES[slideIdx]})` }}>
            <div className="container">
              <div className="row align-items-center">
                <div className="col-md-12 col-lg-7">
                  <div className="hero-content">
                    <h6 className="hero-sub-title">
                      <i className="fal fa-user-police" /> Honesty &amp; Discipline Security!
                    </h6>
                    <h1 className="hero-title">We Are Here To Save And Protect You</h1>
                    <p>
                      Report incidents safely, track your case, and view real-time crime data in your community to help make Venda safer for everyone.
                    </p>
                    <div className="hero-btn">
                      <Link to="/report-crime" className="theme-btn">
                        Report a Crime <i className="fas fa-arrow-right" />
                      </Link>
                      <Link to="/heatmap" className="theme-btn theme-btn2">
                        View Heat Map <i className="fas fa-arrow-right" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="owl-nav">
            <button
              type="button"
              className="owl-prev"
              aria-label="Previous slide"
              onClick={() => setSlideIdx((i) => (i - 1 + SLIDES.length) % SLIDES.length)}
            >
              <i className="far fa-long-arrow-left" />
            </button>
            <button
              type="button"
              className="owl-next"
              aria-label="Next slide"
              onClick={() => setSlideIdx((i) => (i + 1) % SLIDES.length)}
            >
              <i className="far fa-long-arrow-right" />
            </button>
          </div>

          <div className="owl-dots">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`owl-dot${i === slideIdx ? ' active' : ''}`}
                aria-label={`Slide ${i + 1}`}
                onClick={() => setSlideIdx(i)}
              >
                <span />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* About Area */}
      <div className="about-area py-120">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <div className="about-left">
                <div className="about-img">
                  <img src="/assets/img/pages/gallery.jpg" alt="Community safety" />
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
                  ProteQ helps you report incidents safely and easily. We use smart tools like live heatmaps to help the police understand where crime happens most. By working together, we can make our streets safer for everyone.
                </p>
                <div className="about-list-wrapper">
                  <ul className="about-list list-unstyled">
                    <li>Report Anonymously: No names, no tracking, just the facts.</li>
                    <li>See Crime Maps: View high-risk areas on a live heatmap.</li>
                    <li>Fast Police Alerts: Get information to the right people instantly.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Counter Area */}
      <div className="counter-area pt-40 pb-30">
        <div className="container">
          <div className="row">
            {[
              { icon: 'investigation.svg', val: '500', label: '+ Inspection Requests' },
              { icon: 'case.svg', val: '900', label: '+ Cases Solved' },
              { icon: 'police.svg', val: '1500', label: '+ Police Force' },
              { icon: 'station.svg', val: '30', label: '+ Years Of Experience' }
            ].map((c) => (
              <div key={c.label} className="col-lg-3 col-sm-6">
                <div className="counter-box">
                  <div className="icon">
                    <img src={`/assets/img/icon/${c.icon}`} alt="" />
                  </div>
                  <div>
                    <span className="counter">{c.val}</span>
                    <h6 className="title">{c.label}</h6>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Heatmap Section */}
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

      {/* Video Area */}
      <div className="video-area pt-100 pb-70">
        <div className="container">
          <div className="row">
            <div className="col-lg-6 mx-auto">
              <div className="site-heading text-center">
                <span className="site-title-tagline">WATCH VIDEO</span>
                <h2 className="site-title">
                  Watch Our Latest <span>Activities</span>
                </h2>
                <div className="heading-divider" />
              </div>
            </div>
          </div>
          <div className="row mt-4">
            <div className="col-md-6 mb-4">
              <div
                className="video-card bg-white h-100"
                style={{
                  boxShadow: '0 4px 15px rgba(0,0,0,0.06)',
                  borderRadius: 10,
                  overflow: 'hidden',
                  border: '1px solid #eaeaea'
                }}
              >
                <video controls style={{ width: '100%', display: 'block', borderBottom: '4px solid #3b82f6' }}>
                  <source src="/assets/video/South_African_Police_Video_Generation.mp4" type="video/mp4" />
                </video>
                <div className="video-info" style={{ padding: 20 }}>
                  <h5 style={{ fontWeight: 600, marginBottom: 8, fontSize: 18 }}>
                    <i className="fas fa-video" style={{ color: '#3b82f6', marginRight: 6 }} /> South African Police Operations
                  </h5>
                  <p style={{ marginBottom: 0, color: '#64748b', fontSize: 14 }}>
                    Professional police operations and community engagement
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-6 mb-4">
              <div
                className="video-card bg-white h-100"
                style={{
                  boxShadow: '0 4px 15px rgba(0,0,0,0.06)',
                  borderRadius: 10,
                  overflow: 'hidden',
                  border: '1px solid #eaeaea'
                }}
              >
                <video controls style={{ width: '100%', display: 'block', borderBottom: '4px solid #3b82f6' }}>
                  <source src="/assets/video/Video_of_Arrest_Created.mp4" type="video/mp4" />
                </video>
                <div className="video-info" style={{ padding: 20 }}>
                  <h5 style={{ fontWeight: 600, marginBottom: 8, fontSize: 18 }}>
                    <i className="fas fa-handcuffs" style={{ color: '#3b82f6', marginRight: 6 }} /> Arrest Procedures &amp; Training
                  </h5>
                  <p style={{ marginBottom: 0, color: '#64748b', fontSize: 14 }}>
                    Law enforcement training and arrest protocols
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Area */}
      <div className="cta-area pt-100">
        <div className="container">
          <div className="cta-wrapper" style={{ backgroundImage: 'url(/assets/img/pages/cta.jpg)' }}>
            <div className="row align-items-center">
              <div className="col-lg-7 text-center text-lg-start">
                <div className="cta-text cta-divider">
                  <h1>24/7 Available! Toll Free Number Call Us Immediately.</h1>
                  <p>
                    Report crimes anonymously and securely. Our South African emergency line is available 24/7 to assist you. Your safety is our priority.
                  </p>
                </div>
              </div>
              <div className="col-lg-5 text-center text-lg-end">
                <div className="mb-20">
                  <a href="tel:10111" className="cta-number">
                    <i className="far fa-headset" /> 10111
                  </a>
                </div>
                <div className="cta-btn">
                  <Link to="/contact" className="theme-btn theme-btn2">
                    Contact Us Now <i className="fas fa-arrow-right" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Team Area */}
      <div className="team-area pt-120 pb-80">
        <div className="container">
          <div className="row">
            <div className="col-lg-6 mx-auto">
              <div className="site-heading text-center">
                <span className="site-title-tagline">
                  <i className="far fa-user-police" /> Police Force
                </span>
                <h2 className="site-title">
                  Meet With Our <span>Expert</span> Police Force
                </h2>
                <div className="heading-divider" />
              </div>
            </div>
          </div>
          <div className="row mt-5">
            {TEAM.map((member) => (
              <div key={member.name} className="col-md-6 col-lg-3">
                <div className="team-item">
                  <div className="team-img">
                    <img src={member.img} alt={member.name} />
                  </div>
                  <div className="team-social">
                    <a href="#fb" onClick={(e) => e.preventDefault()}><i className="fab fa-facebook-f" /></a>
                    <a href="#tw" onClick={(e) => e.preventDefault()}><i className="fab fa-x-twitter" /></a>
                    <a href="#li" onClick={(e) => e.preventDefault()}><i className="fab fa-linkedin-in" /></a>
                    <a href="#yt" onClick={(e) => e.preventDefault()}><i className="fab fa-youtube" /></a>
                  </div>
                  <div className="team-content">
                    <div className="team-bio">
                      <h5>{member.name}</h5>
                      <span>Police Officer</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Testimonials */}
      <div className="testimonial-area ts-bg py-120">
        <div className="container">
          <div className="row">
            <div className="col-lg-6 mx-auto">
              <div className="site-heading text-center">
                <span className="site-title-tagline">
                  <i className="far fa-user-police" /> Testimonials
                </span>
                <h2 className="site-title text-white">
                  Community <span>Safety</span> Reviews
                </h2>
                <div className="heading-divider light" />
              </div>
            </div>
          </div>

          <div className="row g-4">
            {visibleReviews.map((t) => (
              <div key={t.name} className="col-md-6 col-lg-4">
                <div className="testimonial-single h-100">
                  <div className="testimonial-content">
                    <div
                      className="testimonial-author-img"
                      style={{
                        width: 70,
                        height: 70,
                        minWidth: 70,
                        background: 'linear-gradient(135deg,#3350B9,#5b77d8)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '50%',
                        flexShrink: 0
                      }}
                    >
                      <i className="fas fa-user" style={{ fontSize: 28, color: '#fff' }} />
                    </div>
                    <div className="testimonial-author-info">
                      <h4>{t.name}</h4>
                      <p>{t.role}</p>
                    </div>
                  </div>
                  <div className="testimonial-quote">
                    <span className="testimonial-quote-icon">
                      <i className="far fa-quote-right" />
                    </span>
                    <p>{t.quote}</p>
                  </div>
                  <div className="testimonial-rate">
                    <i className="fas fa-star" />
                    <i className="fas fa-star" />
                    <i className="fas fa-star" />
                    <i className="fas fa-star" />
                    <i className="fas fa-star" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="owl-dots mt-4 text-center">
            {TESTIMONIALS.map((t, i) => (
              <button
                key={t.name}
                type="button"
                className={`owl-dot${i === reviewStart ? ' active' : ''}`}
                aria-label={`Review ${i + 1}`}
                onClick={() => setReviewStart(i)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}
              >
                <span />
              </button>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
