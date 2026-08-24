// src/website/Homepage.jsx
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Add this import
import './Homepage.css';
import logo from "../../asset/gif/logo.svg";

const Homepage = () => {
  const navigate = useNavigate(); // Add this hook
  const homeRef = useRef(null);
  const servicesRef = useRef(null);
  const contactRef = useRef(null);
  const loginRef = useRef(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (section, ref) => {
    setActiveSection(section);
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    
    // Close mobile menu
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) {
      navMenu.classList.remove('active');
    }
  };

  // Handle login navigation
  const handleLoginClick = () => {
    navigate('/login');
  };

  return (
    <div className="homepage">
      {/* ====== FIXED HEADER ====== */}
      <header className={`fixed-header ${isScrolled ? 'scrolled' : ''}`}>
        <div className="header-container">
          <div className="logo" onClick={() => scrollToSection('home', homeRef)}>
            <img src={logo} alt="Live Board KH" style={{width: '170px', height: "60px", objectFit:'contain'}} />
          </div>
          <nav className="nav-menu">
            <a 
              onClick={() => scrollToSection('home', homeRef)} 
              className={activeSection === 'home' ? 'active' : ''}
            >
              Home
            </a>
            <a 
              onClick={() => scrollToSection('services', servicesRef)} 
              className={activeSection === 'services' ? 'active' : ''}
            >
              Services
            </a>
            <a 
              onClick={() => scrollToSection('contact', contactRef)} 
              className={activeSection === 'contact' ? 'active' : ''}
            >
              Contact
            </a>
            <a
              onClick={handleLoginClick}
              className={`nav-login ${activeSection === 'login' ? 'active' : ''}`}
            >
              Login
            </a>
          </nav>
          <div className="hamburger" onClick={() => document.querySelector('.nav-menu').classList.toggle('active')}>
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </header>

      {/* ====== HERO SECTION ====== */}
      <section ref={homeRef} className="hero">
        <div className="hero-bg-pattern"></div>
        <div className="hero-container">
          <div className="hero-left">
            <div className="hero-tag">
              <span className="live-dot"></span>
              <span>Live Platform</span>
            </div>
            <h1>
              <span className="gradient-text">Schedule Display</span><br />
              Made Simple
            </h1>
            <p>
              Create, manage, and share your schedules with the world. 
              Generate public URLs instantly and display your timetables 
              anywhere, anytime.
            </p>
            <div className="hero-actions">
              <button className="btn-primary" onClick={() => scrollToSection('services', servicesRef)}>
                Start Free Trial
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </button>
              <button className="btn-outline" onClick={() => scrollToSection('contact', contactRef)}>
                Contact Us
              </button>
            </div>
           
          </div>
          <div className="hero-right">
            <div className="hero-dashboard-preview">
              <div className="preview-header">
                <div className="preview-dots">
                  <span></span><span></span><span></span>
                </div>
                <span>Schedule Board</span>
              </div>
              <div className="preview-content">
                <div className="preview-row">
                  <span className="time">09:00</span>
                  <span className="event">Morning Show</span>
                  <span className="status live">LIVE</span>
                </div>
                <div className="preview-row">
                  <span className="time">10:30</span>
                  <span className="event">News Update</span>
                  <span className="status upcoming">Upcoming</span>
                </div>
                <div className="preview-row">
                  <span className="time">12:00</span>
                  <span className="event">Lunch Break</span>
                  <span className="status">Break</span>
                </div>
                <div className="preview-row">
                  <span className="time">14:00</span>
                  <span className="event">Afternoon Session</span>
                  <span className="status upcoming">Upcoming</span>
                </div>
                <div className="preview-row highlight">
                  <span className="time">16:30</span>
                  <span className="event">Evening News</span>
                  <span className="status live">LIVE</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====== SERVICES SECTION ====== */}
      <section ref={servicesRef} className="services">
        <div className="container">
          <div className="section-label">
            <span>✦ Services</span>
          </div>
          <h2 className="section-title">Everything You Need</h2>
          <p className="section-subtitle">
            Powerful tools to create, manage, and display your schedules
          </p>

          <div className="services-grid">
            <div className="service-card">
              <div className="service-icon-wrapper">
                <span>📋</span>
              </div>
              <h3>Create Timetables</h3>
              <p>Build custom schedules with drag-and-drop simplicity. Add events, times, and descriptions.</p>
             
            </div>

            <div className="service-card featured">
              <div className="service-badge">Popular</div>
              <div className="service-icon-wrapper">
                <span>🔗</span>
              </div>
              <h3>Public URLs</h3>
              <p>Get unique, shareable links for every schedule. Display them anywhere instantly.</p>
             
            </div>

            <div className="service-card">
              <div className="service-icon-wrapper">
                <span>📱</span>
              </div>
              <h3>Responsive Design</h3>
              <p>Your schedules look perfect on every device — desktop, tablet, or mobile.</p>
        
            </div>

            <div className="service-card">
              <div className="service-icon-wrapper">
                <span>🔄</span>
              </div>
              <h3>Real-Time Sync</h3>
              <p>Changes reflect instantly. No page refresh needed. Always up to date.</p>
              <a href="#" className="service-link">Learn More →</a>
            </div>

            <div className="service-card">
              <div className="service-icon-wrapper">
                <span>🎨</span>
              </div>
              <h3>Templates</h3>
              <p>Choose from beautiful templates for events, TV, sports, conferences, and more.</p>
            
            </div>

            <div className="service-card">
              <div className="service-icon-wrapper">
                <span>📊</span>
              </div>
              <h3>Analytics</h3>
              <p>Track views, engagement, and performance of all your published schedules.</p>
              
            </div>
          </div>

          {/* Workflow */}
          <div className="workflow">
            <div className="workflow-step">
              <div className="step-number">01</div>
              <div className="step-content">
                <h4>Create</h4>
                <p>Build your schedule with our intuitive editor</p>
              </div>
            </div>
            <div className="workflow-arrow">→</div>
            <div className="workflow-step">
              <div className="step-number">02</div>
              <div className="step-content">
                <h4>Generate</h4>
                <p>Get a unique public URL instantly</p>
              </div>
            </div>
            <div className="workflow-arrow">→</div>
            <div className="workflow-step">
              <div className="step-number">03</div>
              <div className="step-content">
                <h4>Share</h4>
                <p>Display your schedule anywhere, anytime</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====== CONTACT SECTION ====== */}
      <section ref={contactRef} className="contact">
        <div className="container">
          <div className="contact-wrapper">
            <div className="contact-left">
              <div className="section-label">
                <span>✦ Contact</span>
              </div>
              <h2 className="section-title">Get in Touch</h2>
              <p className="section-subtitle">
                Have questions? We're here to help. Reach out to our team.
              </p>

              <div className="contact-info-list">
                <div className="contact-item">
                  <div className="contact-item-icon">📧</div>
                  <div>
                    <h4>Email</h4>
                    <p>liveboardkh@gmail.com.com</p>
                  </div>
                </div>
                <div className="contact-item">
                  <div className="contact-item-icon">📞</div>
                  <div>
                    <h4>Phone</h4>
                    <p>+855 10 288 105</p>
                  </div>
                </div>
                <div className="contact-item">
                  <div className="contact-item-icon">📍</div>
                  <div>
                    <h4>Location</h4>
                    <p>Phnom Penh, Cambodia</p>
                  </div>
                </div>
                <div className="contact-item">
                  <div className="contact-item-icon">🕐</div>
                  <div>
                    <h4>Working Hours</h4>
                    <p>Mon - Fri, 8:00 AM - 6:00 PM</p>
                  </div>
                </div>
              </div>

              {/* <div highlight className="social-links">
                <a href="#" className="social-link">Facebook</a>
                <a href="#" className="social-link">Instagram</a>
                <a href="#" className="social-link">Twitter</a>
                <a href="#" className="social-link">YouTube</a>
              </div> */}
            </div>

            <div className="contact-right">
              <form className="contact-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input type="text" placeholder="John Doe" />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input type="email" placeholder="john@example.com" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Subject</label>
                  <input type="text" placeholder="How can we help?" />
                </div>
                <div className="form-group">
                  <label>Message</label>
                  <textarea rows="4" placeholder="Write your message here..."></textarea>
                </div>
                <button type="submit" className="btn-primary full-width">
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ====== FOOTER ====== */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="logo" onClick={() => scrollToSection('home', homeRef)}>
                <span className="logo-live">LIVE</span>
                <span className="logo-board">BOARD</span>
                <span className="logo-kh">KH</span>
              </div>
              <p>Schedule display platform for modern businesses. Create, share, and showcase your timetables with ease.</p>
              <div className="footer-email">support@liveboardkh.com</div>
            </div>

            <div className="footer-col">
              <h4>Product</h4>
              <a onClick={() => scrollToSection('services', servicesRef)}>Features</a>
              <a onClick={() => scrollToSection('services', servicesRef)}>Pricing</a>
              <a onClick={() => scrollToSection('contact', contactRef)}>Support</a>
              <a onClick={handleLoginClick}>Login</a>
            </div>
{/* 
            <div className="footer-col">
              <h4>Company</h4>
              <a onClick={() => scrollToSection('contact', contactRef)}>About</a>
              <a onClick={() => scrollToSection('contact', contactRef)}>Careers</a>
              <a onClick={() => scrollToSection('contact', contactRef)}>Blog</a>
              <a onClick={() => scrollToSection('contact', contactRef)}>Press</a>
            </div> */}

            {/* <div className="footer-col">
              <h4>Legal</h4>
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
              <a href="#">Security</a>
              <a href="#">Cookies</a>
            </div> */}
          </div>

          {/* <div className="footer-bottom">
            <p>&copy; 2026 Live Board KH. Built with ❤️ in Cambodia</p>
            <div className="footer-social">
              <a href="#">Facebook</a>
              <a href="#">Twitter</a>
              <a href="#">LinkedIn</a>
            </div>
          </div> */}
        </div>
      </footer>
    </div>
  );
};

export default Homepage;