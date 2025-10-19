import { component$, useClientEffect$, useStyles$ } from "@builder.io/qwik";
import { DocumentHead } from "@builder.io/qwik-city";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Header } from "~/components/header";
import { Footer } from "~/components/footer";

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

export default component$(() => {
  useStyles$(`
    .page-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    
    .section {
      padding: 4rem 0;
    }
    
    .section-title {
      font-size: 2.5rem;
      font-weight: bold;
      margin-bottom: 2rem;
      text-align: center;
    }
    
    .section-subtitle {
      font-size: 1.5rem;
      font-weight: bold;
      margin-bottom: 1.5rem;
    }
    
    .section-description {
      font-size: 1.25rem;
      color: #6b7280;
      margin-bottom: 2rem;
      text-align: center;
    }
    
    .grid-container {
      display: grid;
      grid-template-columns: repeat(1, 1fr);
      gap: 2rem;
      margin-bottom: 3rem;
    }
    
    @media (min-width: 768px) {
      .grid-container {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    
    @media (min-width: 1024px) {
      .grid-container {
        grid-template-columns: repeat(3, 1fr);
      }
    }
    
    .stat-card {
      background: white;
      border-radius: 0.5rem;
      padding: 1.5rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
      text-align: center;
    }
    
    .stat-number {
      font-size: 2.5rem;
      font-weight: bold;
      color: #111827;
      margin-bottom: 0.5rem;
    }
    
    .stat-label {
      font-size: 1rem;
      color: #6b7280;
    }
    
    .value-card {
      background: white;
      border-radius: 0.5rem;
      padding: 2rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    }
    
    .value-icon {
      width: 3rem;
      height: 3rem;
      background-color: #4b5563;
      border-radius: 0.5rem;
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .value-icon svg {
      width: 1.5rem;
      height: 1.5rem;
      color: white;
    }
    
    .value-title {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 1rem;
      color: #111827;
    }
    
    .value-description {
      color: #6b7280;
    }
    
    .team-card {
      text-align: center;
    }
    
    .team-image {
      width: 8rem;
      height: 8rem;
      background-color: #d1d5db;
      border-radius: 50%;
      margin: 0 auto 1.5rem;
    }
    
    .team-title {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: #111827;
    }
    
    .team-subtitle {
      color: #6b7280;
      margin-bottom: 1rem;
    }
    
    .team-description {
      font-size: 0.875rem;
      color: #6b7280;
    }
    
    .tech-card {
      background: white;
      border-radius: 0.5rem;
      padding: 2rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    }
    
    .tech-title {
      font-size: 1.5rem;
      font-weight: bold;
      margin-bottom: 1rem;
      text-align: center;
    }
    
    .tech-stats {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
      text-align: center;
    }
    
    .tech-stat {
      background: #f3f4f6;
      border-radius: 0.5rem;
      padding: 1rem;
    }
    
    .tech-stat-title {
      font-weight: 600;
      color: #111827;
    }
    
    .tech-stat-value {
      color: #6b7280;
    }
    
    .feature-list {
      margin-left: 1.5rem;
      margin-bottom: 1rem;
    }
    
    .feature-list li {
      margin-bottom: 0.5rem;
      line-height: 1.6;
      display: flex;
      align-items: flex-start;
    }
    
    .feature-list li::before {
      content: "";
      display: inline-block;
      width: 0.5rem;
      height: 0.5rem;
      background-color: #4b5563;
      border-radius: 50%;
      margin-right: 0.75rem;
      margin-top: 0.5rem;
    }
    
    .btn-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
    }
    
    .btn {
      display: inline-block;
      padding: 1rem 2rem;
      border-radius: 0.5rem;
      font-weight: 500;
      text-align: center;
      transition-colors;
    }
    
    .btn-primary {
      background-color: #4b5563;
      color: white;
    }
    
    .btn-primary:hover {
      background-color: #374151;
    }
    
    .btn-secondary {
      border: 1px solid #4b5563;
      color: #4b5563;
    }
    
    .btn-secondary:hover {
      background-color: #f9fafb;
    }
  `);

  useClientEffect$(() => {
    // Animate page sections on load
    const sections = document.querySelectorAll('.section');
    sections.forEach((section, index) => {
      gsap.fromTo(section, 
        { opacity: 0, y: 30 },
        { 
          opacity: 1, 
          y: 0, 
          duration: 0.8, 
          ease: "power2.out",
          delay: index * 0.1,
          scrollTrigger: {
            trigger: section,
            start: "top 80%",
            toggleActions: "play none none reverse"
          }
        }
      );
    });
    
    // Animate stat cards
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach((card, index) => {
      gsap.fromTo(card,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power2.out",
          delay: 0.2 + index * 0.1,
          scrollTrigger: {
            trigger: card,
            start: "top 90%",
            toggleActions: "play none none reverse"
          }
        }
      );
    });
    
    // Animate value cards
    const valueCards = document.querySelectorAll('.value-card');
    valueCards.forEach((card, index) => {
      gsap.fromTo(card,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power2.out",
          delay: 0.3 + index * 0.1,
          scrollTrigger: {
            trigger: card,
            start: "top 90%",
            toggleActions: "play none none reverse"
          }
        }
      );
    });
  });

  return (
    <div className="page-container">
      <Header />
      <main className="flex-grow">
        {/* Hero Section */}
        <div className="relative bg-neutral-600 text-white">
          <div className="max-w-7xl mx-auto px-4 py-20 md:py-32">
            <div className="text-center">
              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                About Lexa
              </h1>
              <p className="text-xl md:text-2xl text-neutral-200 max-w-3xl mx-auto">
                Empowering legal professionals and SMEs with AI-driven contract management
              </p>
            </div>
          </div>
        </div>

        {/* Mission Section */}
        <section className="max-w-7xl mx-auto px-4 py-16 md:py-24 section">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="section-subtitle text-neutral-800">
                Our Mission
              </h2>
              <p className="text-lg text-neutral-600 mb-6">
                At Lexa, we believe that contract management should be accessible, efficient, and intelligent. Our mission is to democratize legal technology for small and medium enterprises across Asia and the Middle East.
              </p>
              <p className="text-lg text-neutral-600">
                We're transforming how contracts are drafted, shared, translated, and managed through cutting-edge AI technology that understands the nuances of multilingual legal documents.
              </p>
            </div>
            <div className="bg-neutral-200 rounded-lg p-8">
              <div className="grid grid-cols-2 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-neutral-800 mb-2">1000+</div>
                  <div className="text-sm text-neutral-600">Legal Professionals</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-neutral-800 mb-2">15+</div>
                  <div className="text-sm text-neutral-600">Languages Supported</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-neutral-800 mb-2">50+</div>
                  <div className="text-sm text-neutral-600">Countries Served</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-neutral-800 mb-2">99.9%</div>
                  <div className="text-sm text-neutral-600">Uptime</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="bg-neutral-100 py-16 md:py-24 section">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="section-title text-neutral-800">
                Our Values
              </h2>
              <p className="section-description text-neutral-600">
                These core values guide everything we do at Lexa
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="value-card">
                <div className="value-icon">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                  </svg>
                </div>
                <h3 className="value-title text-neutral-800">Innovation</h3>
                <p className="value-description">
                  We continuously push the boundaries of legal technology, leveraging AI to solve complex contract management challenges.
                </p>
              </div>
              
              <div className="value-card">
                <div className="value-icon">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                  </svg>
                </div>
                <h3 className="value-title text-neutral-800">Security</h3>
                <p className="value-description">
                  Your contracts and data are protected with enterprise-grade security measures and compliance standards.
                </p>
              </div>
              
              <div className="value-card">
                <div className="value-icon">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                  </svg>
                </div>
                <h3 className="value-title text-neutral-800">Accessibility</h3>
                <p className="value-description">
                  We make advanced legal technology accessible to businesses of all sizes, regardless of technical expertise.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="max-w-7xl mx-auto px-4 py-16 md:py-24 section">
          <div className="text-center mb-16">
            <h2 className="section-title text-neutral-800">
              Our Team
            </h2>
            <p className="section-description text-neutral-600">
              Meet the experts behind Lexa's innovative legal technology
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="team-card">
              <div className="team-image"></div>
              <h3 className="team-title text-neutral-800">Legal Technology Experts</h3>
              <p className="team-subtitle text-neutral-600">Former lawyers and legal consultants</p>
              <p className="team-description">
                Our team includes experienced legal professionals who understand the real-world challenges of contract management.
              </p>
            </div>
            
            <div className="team-card">
              <div className="team-image"></div>
              <h3 className="team-title text-neutral-800">AI & Engineering Team</h3>
              <p className="team-subtitle text-neutral-600">Machine learning and software engineers</p>
              <p className="team-description">
                Cutting-edge AI researchers and engineers building the future of legal document processing.
              </p>
            </div>
            
            <div className="team-card">
              <div className="team-image"></div>
              <h3 className="team-title text-neutral-800">Regional Specialists</h3>
              <p className="team-subtitle text-neutral-600">Asia and Middle East experts</p>
              <p className="team-description">
                Local market experts ensuring our platform meets regional legal and cultural requirements.
              </p>
            </div>
          </div>
        </section>

        {/* Technology Section */}
        <section className="bg-neutral-100 py-16 md:py-24 section">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="section-subtitle text-neutral-800">
                  Powered by Advanced AI
                </h2>
                <p className="text-lg text-neutral-600 mb-6">
                  Our platform leverages state-of-the-art natural language processing and machine learning to understand legal documents across multiple languages and jurisdictions.
                </p>
                <ul className="feature-list">
                  <li>
                    <span>Multilingual contract analysis and translation</span>
                  </li>
                  <li>
                    <span>Intelligent clause recognition and categorization</span>
                  </li>
                  <li>
                    <span>Risk assessment and compliance checking</span>
                  </li>
                  <li>
                    <span>Automated contract generation and customization</span>
                  </li>
                </ul>
              </div>
              <div className="tech-card">
                <div className="text-center">
                  <div className="text-4xl font-bold text-neutral-800 mb-2">AI-Powered</div>
                  <div className="text-neutral-600 mb-6">Contract Intelligence</div>
                  <div className="tech-stats">
                    <div className="tech-stat">
                      <div className="tech-stat-title">NLP Processing</div>
                      <div className="tech-stat-value">99.2% accuracy</div>
                    </div>
                    <div className="tech-stat">
                      <div className="tech-stat-title">Translation</div>
                      <div className="tech-stat-value">15+ languages</div>
                    </div>
                    <div className="tech-stat">
                      <div className="tech-stat-title">Processing</div>
                      <div className="tech-stat-value">&lt;2 seconds</div>
                    </div>
                    <div className="tech-stat">
                      <div className="tech-stat-title">Compliance</div>
                      <div className="tech-stat-value">Multi-jurisdiction</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section className="max-w-7xl mx-auto px-4 py-16 md:py-24 section">
          <div className="text-center">
            <h2 className="section-subtitle text-neutral-800">
              Ready to Get Started?
            </h2>
            <p className="text-lg text-neutral-600 mb-8 max-w-2xl mx-auto">
              Join thousands of legal professionals and SMEs who trust Lexa for their contract management needs.
            </p>
            <div className="btn-container">
              <a href="#newsletter" className="btn btn-primary">
                Request Demo
              </a>
              <a href="/auth/login" className="btn btn-secondary">
                Get Started Free
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
});

export const head: DocumentHead = {
  title: "About Lexa - AI-Powered Contract Management",
  meta: [
    {
      name: "description",
      content: "Learn about Lexa, an AI-powered contract management platform empowering legal professionals and SMEs.",
    },
  ],
};