const sections = [
  {
    title: "1. Information we handle",
    paragraphs: [
      "When you create an account, Asterisco requests your email address, password, username, country of residence, and date of birth. Your email and password are submitted to Supabase Auth for account creation and authentication. Your username identifies your account and is checked for availability. Country and date of birth are associated with your account; the signup flow uses the date you provide to show a preliminary age group.",
      "The country selector retrieves YouTube-supported content regions through an Asterisco server-side function. Your account details are not sent to the YouTube Data API for that lookup. Service providers may also process technical information needed to deliver and secure the service, such as request, device, and connection information.",
    ],
  },
  {
    title: "2. How we use information",
    paragraphs: [
      "We use information to create, authenticate, and secure accounts; check username availability; provide account confirmation and password recovery; operate and protect Asterisco; and meet legal obligations.",
      "The age group displayed during signup is preliminary and based on the date you enter. It is not a legal determination of your age.",
    ],
  },
  {
    title: "3. YouTube and other service providers",
    paragraphs: [
      "Asterisco relies on Supabase for authentication and related backend services. The country selector uses the YouTube Data API to retrieve content regions.",
      "When YouTube video playback or an embedded YouTube Player is available in Asterisco, Google and YouTube may receive information such as your IP address, device or browser information, and interactions with the player. They may use cookies or similar technologies under their own policies.",
    ],
    links: [
      { label: "Google Privacy Policy", href: "https://policies.google.com/privacy" },
      { label: "YouTube Terms of Service", href: "https://www.youtube.com/t/terms" },
    ],
  },
  {
    title: "4. How information may be shared",
    paragraphs: [
      "We may share information with providers such as Supabase when needed to operate Asterisco; with Google or YouTube when you use a feature that relies on their services; when required by law or valid legal process; or when necessary to protect users or Asterisco. We do not sell your personal information.",
    ],
  },
  {
    title: "5. Retention and security",
    paragraphs: [
      "We retain account information for as long as needed to provide the service, maintain account records, resolve disputes, and meet legal obligations. The specific period may depend on the information and the reason it is retained.",
      "We use reasonable measures intended to protect information. No online service or storage method can be guaranteed completely secure.",
    ],
  },
  {
    title: "6. Your choices and rights",
    paragraphs: [
      "Depending on where you live, you may have rights to access, correct, delete, or restrict the use of personal information, or object to certain processing. You may close your account, subject to information that must be retained for legal or security reasons.",
      "To make a privacy request, contact Asterisco using the official privacy contact details that will be published here before public launch.",
    ],
  },
  {
    title: "7. Children and age information",
    paragraphs: [
      "The signup flow asks for a date of birth and displays a preliminary age group. Do not create an account if you are not permitted to use the service under the rules that apply to you. Asterisco does not knowingly request more information from children than is needed for the described signup flow.",
    ],
  },
  {
    title: "8. International processing",
    paragraphs: [
      "Our service providers may process information in countries other than the country where you live. Where required, appropriate safeguards will apply to international transfers.",
    ],
  },
  {
    title: "9. Changes to this policy",
    paragraphs: [
      "We may update this Privacy Policy when Asterisco or its services change. We will update the date above when a revised policy is published and provide additional notice or obtain consent where required.",
    ],
  },
]

export default function PrivacyPolicy() {
  return (
    <main className="min-h-svh bg-white px-5 py-12 text-[#202522] sm:px-8 sm:py-16">
      <article className="mx-auto max-w-3xl">
        <a className="text-sm font-medium text-[#16803c] hover:underline" href="/">
          Back to signup
        </a>
        <h1 className="mt-6 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-[#737b75]">Last updated: December 10, 2026</p>
        <p className="mt-6 leading-7 text-[#59635d]">
          This policy explains how Asterisco handles information when you create
          an account or use the service. It describes the information currently
          requested by the signup flow and the third-party services that may be
          involved in the multimedia experience.
        </p>

        <div className="mt-8 space-y-8">
          {sections.map(({ title, paragraphs, links }) => (
            <section className="space-y-3" key={title}>
              <h2 className="text-lg font-semibold">{title}</h2>
              {paragraphs.map((paragraph) => (
                <p className="leading-7 text-[#59635d]" key={paragraph}>{paragraph}</p>
              ))}
              {links ? (
                <ul className="list-inside list-disc space-y-1 text-sm">
                  {links.map(({ label, href }) => (
                    <li key={href}>
                      <a className="text-[#16803c] hover:underline" href={href} rel="noreferrer" target="_blank">
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>

        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-semibold">10. Contact</h2>
          <p className="leading-7 text-[#59635d]">
            Before public release, Asterisco must add its official privacy
            contact email and identify the legal entity responsible for the
            service here.
          </p>
        </section>
      </article>
    </main>
  )
}