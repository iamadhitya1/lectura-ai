export default function Legal() {
  return (
    <div className="min-h-screen bg-[#0f0e0c] text-stone-100 pb-20">
      <div className="max-w-3xl mx-auto px-4 py-12">

        {/* Header */}
        <div className="mb-10 pb-8 border-b border-stone-800">
          <h1 className="text-2xl font-serif font-semibold text-white mb-1 tracking-wide">
            Legal Information
          </h1>
          <p className="text-stone-500 text-sm">
            Lectura.AI · by Rewrite Labs · Effective June 1, 2026
          </p>
        </div>

        {/* Privacy Policy */}
        <Section title="Privacy Policy">
          <P>Lectura.AI ("we", "us") is a product of Rewrite Labs. This policy explains what personal data we collect and how we use it.</P>

          <H3>What we collect</H3>
          <ul className="list-disc pl-5 space-y-1 text-stone-400 text-sm leading-relaxed mb-3">
            <li><b className="text-stone-200">Account data</b> — your email address and display name, collected via Clerk (our authentication provider) when you sign in.</li>
            <li><b className="text-stone-200">Payment data</b> — processed entirely by Razorpay. We never see or store your card or bank details.</li>
            <li><b className="text-stone-200">Usage data</b> — transcription counts, notes, and preferences stored in your browser's local storage. This data stays in your browser and is never sent to our servers.</li>
            <li><b className="text-stone-200">AI processing</b> — audio content sent to Groq's API for transcription and analysis. Groq's privacy policy applies to this data.</li>
          </ul>

          <H3>How we use it</H3>
          <ul className="list-disc pl-5 space-y-1 text-stone-400 text-sm leading-relaxed mb-3">
            <li>To authenticate you and provide access to your account and Pro features.</li>
            <li>To process subscription payments and verify your plan status.</li>
            <li>We do not sell, rent, or share your personal data with any third party for advertising or marketing.</li>
          </ul>

          <H3>Third-party services</H3>
          <ul className="list-disc pl-5 space-y-1 text-stone-400 text-sm leading-relaxed mb-3">
            <li><b className="text-stone-200">Clerk</b> (authentication) — <a href="https://clerk.com/legal/privacy" target="_blank" rel="noopener noreferrer" className="text-gold-400 hover:text-gold-300 transition-colors">clerk.com/legal/privacy</a></li>
            <li><b className="text-stone-200">Razorpay</b> (payments) — <a href="https://razorpay.com/privacy/" target="_blank" rel="noopener noreferrer" className="text-gold-400 hover:text-gold-300 transition-colors">razorpay.com/privacy</a></li>
            <li><b className="text-stone-200">Groq</b> (AI transcription) — <a href="https://groq.com/privacy-policy/" target="_blank" rel="noopener noreferrer" className="text-gold-400 hover:text-gold-300 transition-colors">groq.com/privacy-policy</a></li>
          </ul>

          <H3>Data retention & deletion</H3>
          <P>Account data is retained as long as your account is active. Email <b className="text-stone-200">rewritelabshq@gmail.com</b> to request deletion — processed within 7 business days.</P>

          <H3>Cookies</H3>
          <P>We use only essential session cookies set by Clerk for authentication. We do not use tracking or advertising cookies.</P>
        </Section>

        {/* Terms & Conditions */}
        <Section title="Terms & Conditions">
          <P>By accessing or using Lectura.AI, you agree to be bound by these Terms. If you do not agree, please do not use the service.</P>

          <H3>Eligibility</H3>
          <P>You must be at least 18 years old to use Lectura.AI. By using the service, you confirm you meet this requirement.</P>

          <H3>Account responsibility</H3>
          <P>You are responsible for the security of your account and for all activity that occurs under it.</P>

          <H3>Subscriptions & billing</H3>
          <ul className="list-disc pl-5 space-y-1 text-stone-400 text-sm leading-relaxed mb-3">
            <li>Pro subscriptions are billed monthly (₹199) or yearly (₹1,499) via Razorpay and auto-renew until cancelled.</li>
            <li>You may cancel at any time; Pro access continues until the end of the current billing period.</li>
            <li>Prices are in Indian Rupees (INR) inclusive of applicable taxes.</li>
            <li><b className="text-stone-200">Grandfathered pricing:</b> Your subscription price is locked in permanently. Future price increases only apply to new subscriptions — your rate will never change as long as your subscription stays active.</li>
          </ul>

          <H3>Acceptable use</H3>
          <P>You may not use Lectura.AI for any unlawful purpose, to infringe intellectual property rights, to reverse-engineer the service, or to interfere with other users' access. Violations may result in account suspension.</P>

          <H3>Disclaimer</H3>
          <P>AI-generated transcriptions and study notes are provided for convenience and may not be 100% accurate. Lectura.AI is not responsible for errors in AI-generated content. Users should verify critical information independently.</P>

          <H3>Limitation of liability</H3>
          <P>Rewrite Labs shall not be liable for any indirect, incidental, or consequential damages arising from your use of Lectura.AI. Our total liability is limited to the amount you paid us in the 30 days prior to the claim.</P>

          <H3>Changes to terms</H3>
          <P>We may update these terms at any time. Continued use after changes constitutes acceptance of the updated terms.</P>
        </Section>

        {/* Refund Policy */}
        <Section title="Refund & Cancellation Policy">
          <H3>7-day money-back guarantee</H3>
          <P>If you are not satisfied with your Pro subscription, you may request a <b className="text-stone-200">full refund within 7 days</b> of your first payment. No questions asked.</P>

          <H3>How to request a refund</H3>
          <P>Email <a href="mailto:rewritelabshq@gmail.com" className="text-gold-400 hover:text-gold-300 transition-colors font-semibold">rewritelabshq@gmail.com</a> with subject "Refund Request" and include:</P>
          <ul className="list-disc pl-5 space-y-1 text-stone-400 text-sm leading-relaxed mb-3">
            <li>Your registered email address</li>
            <li>Date of payment</li>
            <li>Reason (optional)</li>
          </ul>
          <P>Approved refunds are credited to the original payment method within <b className="text-stone-200">5–7 working days</b> via Razorpay.</P>

          <H3>Cancellations</H3>
          <P>Cancelling stops future billing immediately. You retain Pro access until the end of the current paid period. Cancellation does not automatically issue a refund — please follow the refund process above if needed.</P>

          <H3>Renewal charges</H3>
          <P>Refund requests for auto-renewed charges must be made within 7 days of the renewal date. After 7 days, renewal charges are non-refundable.</P>
        </Section>

        {/* Contact */}
        <Section title="Contact Us">
          <P>For support, questions, or refund requests:</P>
          <ul className="list-disc pl-5 space-y-1 text-stone-400 text-sm leading-relaxed mb-3">
            <li><b className="text-stone-200">Email:</b> <a href="mailto:rewritelabshq@gmail.com" className="text-gold-400 hover:text-gold-300 transition-colors">rewritelabshq@gmail.com</a></li>
            <li><b className="text-stone-200">Product:</b> Lectura.AI by Rewrite Labs</li>
            <li><b className="text-stone-200">Response time:</b> within 2 business days</li>
          </ul>
          <p className="text-stone-600 text-xs mt-4 leading-relaxed">
            Rewrite Labs is an independent indie studio based in India, building focused tools for learning and productivity.
          </p>
        </Section>

      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="mb-12">
      <h2 className="text-base font-semibold text-gold-400 mb-4 pb-3 border-b border-stone-800/80 tracking-wide uppercase">
        {title}
      </h2>
      {children}
    </div>
  );
}

function H3({ children }) {
  return (
    <h3 className="text-sm font-semibold text-stone-200 mt-5 mb-1.5">{children}</h3>
  );
}

function P({ children }) {
  return (
    <p className="text-stone-400 text-sm leading-relaxed mb-3">{children}</p>
  );
}
