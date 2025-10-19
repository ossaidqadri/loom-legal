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
    <div className="page-container">
      <Header />
      <main className="flex-grow">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="content-section">
            <h1 className="section-title">Privacy Policy</h1>
            <p className="last-updated">Last updated: October 20, 2025</p>
            
            <div className="content-block">
              <p>
                At Lexa, accessible from https://lexa-ui.vercel.app/, one of our main priorities 
                is the privacy of our visitors. This Privacy Policy document contains types of 
                information that is collected and recorded by Lexa and how we use it.
              </p>
              
              <p>
                If you have additional questions or require more information about our Privacy Policy, 
                do not hesitate to contact us.
              </p>
            </div>

            <div className="content-block">
              <h3>General Data Protection Regulation (GDPR)</h3>
              <p>We are a Data Controller of your information.</p>
              
              <p>
                Lexa legal basis for collecting and using the personal information described 
                in this Privacy Policy depends on the Personal Information we collect and the 
                specific context of how we collect it.
              </p>
              
              <p>Lexa may process your Personal Information because:</p>
              <ul>
                <li>We need to perform a contract with you</li>
                <li>You have given us permission to do so</li>
                <li>The processing is in our legitimate interests and it's not overridden by your rights</li>
                <li>For payment processing purposes</li>
                <li>To comply with the law</li>
              </ul>
            </div>

            <div className="content-block">
              <h3>Retention of Your Personal Data</h3>
              <p>
                The Company will retain Your Personal Data only for as long as is necessary for 
                the purposes set out in this Privacy Policy. We will retain and use Your Personal 
                Data to the extent necessary to comply with our legal obligations (for example, 
                if we are required to retain your data to comply with applicable laws), resolve 
                disputes, and enforce our legal agreements and policies.
              </p>
              
              <p>
                The Company will also retain Usage Data for internal analysis purposes. Usage Data 
                is generally retained for a shorter period of time, except when this data is used 
                to strengthen the security or to improve the functionality of Our Service, or We 
                are legally obligated to retain this data for longer time periods.
              </p>
            </div>

            <div className="content-block">
              <h3>Transfer of Your Personal Data</h3>
              <p>
                Your information, including Personal Data, is processed at the Company's operating 
                offices and in any other places where the parties involved in the processing are 
                located. It means that this information may be transferred to — and maintained on — 
                computers located outside of Your state, province, country or other governmental 
                jurisdiction where the data protection laws may differ than those from Your jurisdiction.
              </p>
              
              <p>
                Your consent to this Privacy Policy followed by Your submission of such information 
                represents your agreement to that transfer.
              </p>
              
              <p>
                The Company will take all steps reasonably necessary to ensure that Your data is 
                treated securely and in accordance with this Privacy Policy and no transfer of Your 
                Personal Data will take place to an organization or a country unless there are 
                adequate controls in place including the security of Your data and other personal 
                information.
              </p>
            </div>

            <div className="content-block">
              <h3>Delete Your Personal Data</h3>
              <p>
                You have the right to delete or request that We assist in deleting the Personal 
                Information that We have collected about You.
              </p>
              
              <p>
                Our Service may give You the ability to delete certain information about You from 
                within the Service.
              </p>
              
              <p>
                You may update, amend, or delete Your information at any time by signing in to Your 
                Account, if you have one, and visiting the account settings section that allows you 
                to manage Your personal information. You may also contact Us to request access to, 
                correct, or delete any personal information that You have provided to Us.
              </p>
              
              <p>
                Please note, however, that We may need to retain certain information when we have a 
                legal obligation or lawful basis to do so.
              </p>
            </div>

            <div className="content-block">
              <h3>Disclosure of Your Personal Data</h3>
              <h4>Business Transactions</h4>
              <p>
                If the Company is involved in a merger, acquisition or asset sale, Your Personal 
                Data may be transferred. We will provide notice before Your Personal Data is 
                transferred and becomes subject to a different Privacy Policy.
              </p>

              <h4>Law enforcement</h4>
              <p>
                Under certain circumstances, the Company may be required to disclose Your Personal 
                Data if required to do so by law or in response to valid requests by public 
                authorities (e.g. a court or a government agency).
              </p>

              <h4>Other legal requirements</h4>
              <p>
                The Company may disclose Your Personal Data in the good faith belief that such 
                action is necessary to:
              </p>
              <ul>
                <li>Comply with a legal obligation</li>
                <li>Protect and defend the rights or property of the Company</li>
                <li>Prevent or investigate possible wrongdoing in connection with the Service</li>
                <li>Protect the personal safety of Users of the Service or the public</li>
                <li>Protect against legal liability</li>
              </ul>
            </div>

            <div className="content-block">
              <h3>Security of Your Personal Data</h3>
              <p>
                The security of Your Personal Data is important to Us, but remember that no method 
                of transmission over the Internet, or method of electronic storage is 100% secure. 
                While We strive to use commercially acceptable means to protect Your Personal Data, 
                We cannot guarantee its absolute security.
              </p>
            </div>

            <div className="content-block">
              <h3>Children's Privacy</h3>
              <p>
                Our Service does not address anyone under the age of 13. We do not knowingly 
                collect personally identifiable information from anyone under the age of 13. If 
                You are a parent or guardian and You are aware that Your child has provided Us 
                with Personal Data, please contact Us. If We become aware that We have collected 
                Personal Data from children without verification of parental consent, We take steps 
                to remove that information from Our servers.
              </p>
              
              <p>
                If We need to rely on consent as a legal basis for processing Your information and 
                Your country requires consent from a parent, We may require Your parent's consent 
                before We collect and use that information.
              </p>
            </div>

            <div className="content-block">
              <h3>Links to Other Websites</h3>
              <p>
                Our Service may contain links to other websites that are not operated by Us. If 
                You click on a third party link, You will be directed to that third party's site. 
                We strongly advise You to review the Privacy Policy of every site You visit.
              </p>
              
              <p>
                We have no control over and assume no responsibility for the content, privacy 
                policies or practices of any third party sites or services.
              </p>
            </div>

            <div className="content-block">
              <h3>Changes to this Privacy Policy</h3>
              <p>
                We may update Our Privacy Policy from time to time. We will notify You of any 
                changes by posting the new Privacy Policy on this page.
              </p>
              
              <p>
                We will let You know via email and/or a prominent notice on Our Service, prior to 
                the change becoming effective and update the "Last updated" date at the top of 
                this Privacy Policy.
              </p>
              
              <p>
                You are advised to review this Privacy Policy periodically for any changes. Changes 
                to this Privacy Policy are effective when they are posted on this page.
              </p>
            </div>

            <div className="content-block">
              <h3>Contact Us</h3>
              <p>
                If you have any questions about this Privacy Policy, You can contact us:
              </p>
              <ul>
                <li>By email: info@lexa.com</li>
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
  title: "Privacy Policy - Lexa",
  meta: [
    {
      name: "description",
      content: "Read our privacy policy to understand how we collect, use, and protect your personal information.",
    },
  ],
};