import { lazy, Suspense, useEffect } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import './legal-page.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

export default function PrivacyPolicyPage() {
  useEffect(() => {
    document.title = 'Privacy & Cookie Notice | Third Biome';
  }, []);

  return (
    <div className="leg-page" id="privacy-top">
      <Header />

      <main className="leg-main">
        <section className="leg-hero">
          <div className="leg-shell">
            <span className="leg-eyebrow">Legal · Privacy</span>
            <h1>Aeobiome Website Visitor Privacy &amp; Cookie Notice</h1>
            <span className="leg-effective">Effective Date: July 19, 2025</span>
          </div>
        </section>

        <section className="leg-shell" aria-label="Privacy policy content">
          <article className="leg-card">
            <h2>Welcome</h2>
            <p>
              This Privacy and Cookie Notice (&ldquo;Notice&rdquo;) outlines how Aeobiome
              Healthcare Pvt. Ltd. (&ldquo;Aeobiome,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; or
              &ldquo;our&rdquo;) collects, processes, uses, discloses, and protects personal data of
              visitors (&ldquo;you,&rdquo; &ldquo;your,&rdquo; or &ldquo;Visitor&rdquo;) who access
              and use our website located at www.thirdbiome.com (&ldquo;Website&rdquo;). This Notice
              also describes your rights regarding your personal data and how to contact us with any
              questions or concerns.
            </p>
            <div className="leg-address-box">
              <strong>Company Address:</strong>
              <br />
              Aeobiome Healthcare Pvt. Ltd., Peelamedu, Coimbatore - 641004, Tamil Nadu, India.
            </div>
          </article>

          <article className="leg-card">
            <h2>1. How We Collect and Receive Personal Data</h2>
            <p>We may collect or receive personal data about you from a variety of sources, including:</p>
            <ul>
              <li>
                <strong>&ldquo;Direct Interactions&rdquo;:</strong> You may provide personal data by
                filling in forms, contacting us via email, phone, or WhatsApp.
              </li>
              <li>
                <strong>&ldquo;Automated Technologies&rdquo;:</strong> As you interact with our
                Website, we may automatically collect technical data about your device, browsing
                actions, and usage patterns through cookies, server logs, and similar technologies.
              </li>
              <li>
                <strong>&ldquo;Third-Party Services&rdquo;:</strong> We may receive technical data
                from analytics providers or advertisement networks.
              </li>
            </ul>
          </article>

          <article className="leg-card">
            <h2>2. Types of Personal Data We Process</h2>
            <p>The categories of personal data we may collect and process include:</p>
            <ul>
              <li>
                <strong>&ldquo;Identity and Contact Data&rdquo;:</strong> Name, email address, phone
                number, physical address.
              </li>
              <li>
                <strong>&ldquo;Technical Data&rdquo;:</strong> IP address, browser type, operating
                system, referring URLs, device identifiers.
              </li>
              <li>
                <strong>&ldquo;Usage Data&rdquo;:</strong> Information about how you use our Website,
                including time spent on pages and interaction metrics.
              </li>
              <li>
                <strong>&ldquo;Communication Data&rdquo;:</strong> Records of correspondence with
                Aeobiome, including customer support interactions.
              </li>
            </ul>
            <p>
              We do not intentionally collect special categories of personal data unless explicitly
              provided by you.
            </p>
          </article>

          <article className="leg-card">
            <h2>3. Legal Basis and Purpose for Processing</h2>
            <p>
              We will only process your personal data when we have a lawful basis to do so. These
              include:
            </p>
            <ul>
              <li>
                <strong>&ldquo;Consent&rdquo;:</strong> When you provide explicit consent to process
                your data (e.g., for newsletter subscription).
              </li>
              <li>
                <strong>&ldquo;Contractual Necessity&rdquo;:</strong> To fulfill a request or
                agreement with you.
              </li>
              <li>
                <strong>&ldquo;Legal Obligation&rdquo;:</strong> Compliance with applicable laws,
                regulatory requirements, or legal proceedings.
              </li>
              <li>
                <strong>&ldquo;Legitimate Interests&rdquo;:</strong> For business operations such as
                analytics, website improvement, and fraud prevention.
              </li>
            </ul>
            <p>The purposes for processing include:</p>
            <ul>
              <li>Responding to inquiries and support requests.</li>
              <li>Analyzing website performance and user interaction.</li>
              <li>Enhancing and securing our services.</li>
            </ul>
          </article>

          <article className="leg-card">
            <h2>4. Sharing of Personal Data</h2>
            <p>We do not sell or rent your personal data. We may share your data with:</p>
            <ul>
              <li>Internal teams within Aeobiome for business operations.</li>
              <li>
                Third-party service providers offering cloud hosting, analytics, or marketing
                support under strict confidentiality agreements.
              </li>
              <li>Regulatory bodies and authorities, where required by law.</li>
            </ul>
            <p>All data sharing is limited to the purposes specified in this Notice.</p>
          </article>

          <article className="leg-card">
            <h2>5. International Data Transfers</h2>
            <p>
              Your personal data may be transferred to and processed in countries outside India.
              Where such transfers occur, we ensure appropriate safeguards are in place, including:
            </p>
            <ul>
              <li>Standard contractual clauses (SCCs).</li>
              <li>Binding corporate rules or equivalent legal mechanisms.</li>
            </ul>
            <p>
              These safeguards are designed to ensure an adequate level of data protection in line
              with applicable laws.
            </p>
          </article>

          <article className="leg-card">
            <h2>6. Data Retention</h2>
            <p>
              We retain personal data only for as long as necessary to fulfill the purposes for which
              it was collected, including:
            </p>
            <ul>
              <li>Legal, accounting, or reporting obligations.</li>
              <li>Customer service, research, and marketing analytics.</li>
            </ul>
            <p>
              Upon expiry of the retention period, personal data will be securely deleted or
              anonymized.
            </p>
          </article>

          <article className="leg-card">
            <h2>7. Data Security</h2>
            <p>
              Aeobiome implements appropriate administrative, technical, and physical security
              measures to:
            </p>
            <ul>
              <li>Prevent unauthorized access, disclosure, or misuse.</li>
              <li>Ensure the confidentiality, integrity, and availability of data.</li>
            </ul>
            <p>
              These include SSL encryption, restricted access protocols, regular system updates, and
              staff training.
            </p>
          </article>

          <article className="leg-card">
            <h2>8. Third-Party Links</h2>
            <p>
              Our Website may include links to third-party websites, plugins, or services. We are
              not responsible for the privacy practices or content of such external websites. We
              recommend reviewing their privacy notices before submitting any personal data.
            </p>
          </article>

          <article className="leg-card">
            <h2>9. Your Data Protection Rights</h2>
            <p>Depending on applicable laws, you have the following rights:</p>
            <ul>
              <li>
                <strong>&ldquo;Right to Access&rdquo;:</strong> Request a copy of your personal
                data.
              </li>
              <li>
                <strong>&ldquo;Right to Rectify&rdquo;:</strong> Request corrections to inaccurate or
                incomplete data.
              </li>
              <li>
                <strong>&ldquo;Right to Erasure&rdquo;:</strong> Request deletion of your personal
                data under certain conditions.
              </li>
              <li>
                <strong>&ldquo;Right to Restrict Processing&rdquo;:</strong> Request limitations on
                how we process your data.
              </li>
              <li>
                <strong>&ldquo;Right to Data Portability&rdquo;:</strong> Request a copy of your
                data in a structured, machine-readable format.
              </li>
              <li>
                <strong>&ldquo;Right to Withdraw Consent&rdquo;:</strong> Withdraw previously given
                consent at any time.
              </li>
              <li>
                <strong>&ldquo;Right to Object&rdquo;:</strong> Object to processing based on
                legitimate interest.
              </li>
            </ul>
            <p>
              To exercise your rights, please email us at:{' '}
              <a href="mailto:privacy@thirdbiome.com">privacy@thirdbiome.com</a>
            </p>
          </article>

          <article className="leg-card">
            <h2>10. Updates to This Notice</h2>
            <p>
              This Privacy Notice may be updated periodically to reflect changes in legal
              requirements or our data practices. We encourage you to review this Notice regularly.
              Material updates will be communicated via the Website.
            </p>
          </article>

          <article className="leg-card">
            <h2>Contact Information</h2>
            <p>
              If you have questions, requests, or complaints regarding this Privacy Notice or our
              data practices, please contact:
            </p>
            <div className="leg-address-box">
              <strong>Data Protection Officer</strong>
              <br />
              Aeobiome Healthcare Pvt. Ltd.
              <br />
              Email: <a href="mailto:privacy@thirdbiome.com">privacy@thirdbiome.com</a>
            </div>
          </article>
        </section>
      </main>

      <SiteFooter />

      <Suspense fallback={null}>
        <TabbyChatWidget />
      </Suspense>
    </div>
  );
}
