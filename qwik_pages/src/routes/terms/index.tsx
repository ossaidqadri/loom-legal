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
    
    .content-section {
      padding: 2rem 0;
    }
    
    .section-title {
      font-size: 2rem;
      font-weight: bold;
      margin-bottom: 1rem;
    }
    
    .section-content {
      margin-bottom: 2rem;
    }
    
    .content-block {
      margin-bottom: 2rem;
    }
    
    .content-block h3 {
      font-size: 1.25rem;
      font-weight: 600;
      margin: 1.5rem 0 0.5rem 0;
    }
    
    .content-block h4 {
      font-size: 1.1rem;
      font-weight: 500;
      margin: 1.2rem 0 0.5rem 0;
    }
    
    .content-block p {
      margin-bottom: 1rem;
      line-height: 1.6;
    }
    
    .content-block ul {
      margin-left: 1.5rem;
      margin-bottom: 1rem;
    }
    
    .content-block li {
      margin-bottom: 0.5rem;
      line-height: 1.6;
    }
    
    .last-updated {
      font-style: italic;
      color: #6b7280;
      margin-bottom: 2rem;
    }
  `);

  useClientEffect$(() => {
    // Animate page sections on load
    const sections = document.querySelectorAll('.content-section');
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
  });

  return (
    <div class="page-container">
      <Header />
      <main class="flex-grow">
        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div class="content-section">
            <h1 class="section-title">Terms of Service</h1>
            <p class="last-updated">Last updated: October 20, 2025</p>
            
            <div class="content-block">
              <p>
                Welcome to Lexa! These terms and conditions outline the rules and regulations 
                for the use of Lexa's Website and Services.
              </p>
              
              <p>
                By accessing this website and using our services, we assume you accept these 
                terms and conditions. Do not continue to use Lexa if you do not agree to take 
                all of the terms and conditions stated on this page.
              </p>
            </div>

            <div class="content-block">
              <h3>Eligibility</h3>
              <p>
                By using our Service, you represent and warrant that you: (i) are at least 18 
                years of age or have legal parental or guardian consent to use our Service; 
                (ii) are not a person barred from using the Service under the laws of the United 
                States or other applicable jurisdiction; and (iii) have full power and authority 
                to enter into this Agreement.
              </p>
            </div>

            <div class="content-block">
              <h3>License to Use Service</h3>
              <p>
                Subject to these Terms, Lexa grants you a limited, non-exclusive, non-transferable, 
                revocable license to use our Service for your internal business purposes during the 
                Term, in accordance with the features and functionality of our Service.
              </p>
              
              <p>
                This license is subject to your compliance with these Terms. Any use of our 
                Service not explicitly permitted by these Terms is strictly prohibited.
              </p>
            </div>

            <div class="content-block">
              <h3>User Accounts</h3>
              <p>
                When you create an account with us, you must provide us with accurate and complete 
                information. You are responsible for maintaining the security of your account 
                and password, including but not limited to the restriction of access to your 
                computer and/or account.
              </p>
              
              <p>
                You agree to accept responsibility for all activities that occur under your 
                account and/or password. Lexa has the right to suspend or terminate your account 
                if any information provided during the registration process or at any other time 
                is untrue, inaccurate, not current, or incomplete.
              </p>
            </div>

            <div class="content-block">
              <h3>Prohibited Uses</h3>
              <p>
                You are specifically restricted from all of the following, and may not:
              </p>
              <ul>
                <li>Systematically retrieve data or other content from our Service to create or compile, directly or indirectly, a collection, compilation, database, or directory without written permission from us.</li>
                <li>Trick, defraud, or mislead Lexa and other users, especially in any attempt to learn sensitive account information such as user passwords.</li>
                <li>Circumvent, disable, or otherwise interfere with security-related features of the Service, including features that prevent or restrict the use or copying of any Content or enforce limitations on the use of the Service or the Content therein.</li>
                <li>Disparage, tarnish, or otherwise harm, in our opinion, us and/or our Service.</li>
                <li>Use our Service in a manner inconsistent with any applicable laws or regulations.</li>
                <li>Upload or transmit (or attempt to upload or to transmit) viruses, Trojan horses, or other material that interferes with any party's uninterrupted use and enjoyment of the Service.</li>
              </ul>
            </div>

            <div class="content-block">
              <h3>Intellectual Property</h3>
              <p>
                The Service and its original content (excluding Content provided by users), 
                features and functionality are and will remain the exclusive property of 
                Lexa and its licensors. The Service is protected by copyright, trademark, 
                and other laws of both the United States and foreign countries. Our 
                trademarks and trade dress may not be used in connection with any product 
                or service without the prior written consent of Lexa.
              </p>
            </div>

            <div class="content-block">
              <h3>User-Generated Content</h3>
              <p>
                Our Service allows you to post, link, store, share and otherwise make available 
                certain information, text, graphics, videos, or other material ("Content"). 
                You are responsible for the Content that you post to the Service, including 
                its legality, reliability, and appropriateness.
              </p>
              
              <p>
                By posting Content to the Service, you grant us the right and license to use, 
                modify, publicly perform, publicly display, reproduce, and distribute such 
                Content on and through the Service. You retain any and all of your rights 
                to any Content you submit, post or display on or through the Service.
              </p>
            </div>

            <div class="content-block">
              <h3>Links to Other Websites</h3>
              <p>
                Our Service may contain links to third-party websites or services that are 
                not owned or controlled by Lexa.
              </p>
              
              <p>
                Lexa has no control over, and assumes no responsibility for, the content, 
                privacy policies, or practices of any third-party websites or services. 
                You further acknowledge and agree that Lexa shall not be responsible or 
                liable, directly or indirectly, for any damage or loss caused or alleged 
                to be caused by or in connection with the use of or reliance on any such 
                content, goods or services available on or through any such websites or services.
              </p>
              
              <p>
                We strongly advise you to read the terms and conditions and privacy policies 
                of any third-party websites or services that you visit.
              </p>
            </div>

            <div class="content-block">
              <h3>Termination</h3>
              <p>
                We may terminate or suspend your account immediately, without prior notice or 
                liability, for any reason whatsoever, including without limitation if you breach 
                the Terms.
              </p>
              
              <p>
                Upon termination, your right to use the Service will immediately cease. If you 
                wish to terminate your account, you may simply discontinue using the Service.
              </p>
            </div>

            <div class="content-block">
              <h3>Limitation of Liability</h3>
              <p>
                In no event shall Lexa, nor its directors, employees, partners, agents, 
                suppliers, or affiliates, be liable for any indirect, incidental, special, 
                consequential or punitive damages, including without limitation, loss of 
                profits, data, use, goodwill, or other intangible losses, resulting from 
                your access to or use of or inability to access or use the Service.
              </p>
              
              <p>
                We make no representations, warranties, or guarantees about the accuracy, 
                completeness, or timeliness of content available through our Service. 
                Your use of our Service is at your sole risk.
              </p>
            </div>

            <div class="content-block">
              <h3>Changes to These Terms</h3>
              <p>
                We reserve the right, at our sole discretion, to modify or replace these 
                Terms at any time. If a revision is material we will provide at least 30 
                days' notice prior to any new terms taking effect. What constitutes a 
                material change will be determined at our sole discretion.
              </p>
              
              <p>
                By continuing to access or use our Service after any revisions become 
                effective, you agree to be bound by the revised terms. If you do not 
                agree to the new terms, you are no longer authorized to use the Service.
              </p>
            </div>

            <div class="content-block">
              <h3>Governing Law</h3>
              <p>
                These Terms shall be governed and construed in accordance with the laws 
                of the State of Delaware, United States, without regard to its conflict 
                of law provisions.
              </p>
              
              <p>
                Our failure to enforce any right or provision of these Terms will not be 
                considered a waiver of those rights. If any provision of these Terms is 
                held to be invalid or unenforceable by a court, the remaining provisions 
                of these Terms will remain in effect. These Terms constitute the entire 
                agreement between us regarding our Service, and supersede and replace any 
                prior agreements we might have had between us regarding the Service.
              </p>
            </div>

            <div class="content-block">
              <h3>Contact Us</h3>
              <p>
                If you have any questions about these Terms, please contact us:
              </p>
              <ul>
                <li>By email: legal@lexa.com</li>
              </ul>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
});

export const head: DocumentHead = {
  title: "Terms of Service - Lexa",
  meta: [
    {
      name: "description",
      content: "Read our terms of service to understand the rules and regulations for using our website and services.",
    },
  ],
};