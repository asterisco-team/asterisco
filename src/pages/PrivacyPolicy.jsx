const sections = [
  {
    title: "1. Information we handle",
    paragraphs: [
      "When you create an account, Asterisco requests your email address, password, username, country of residence, and date of birth. Your email and password are submitted to Supabase Auth for account creation and authentication. Your username identifies your account and is checked for availability. Country and date of birth are associated with your account; the signup flow uses the date you provide to show a preliminary age group.",
      "Depending on the features you use, Asterisco also processes profile details you provide (such as your display name, bio, and profile image), direct messages and conversation participants, online presence, room membership and invitations, YouTube video identifiers, and playback synchronization events. We use this information to provide profiles, messaging, and watch-together features.",
      "For accounts aged 13–15, the Safety Center can process a guardian's Asterisco account ID and verified email, the time parental permission was confirmed, and account IDs added to or removed from the young person's approved-contact list. The Safety Center also processes account IDs and categories when a user blocks or reports another account. Reports may include optional details submitted by the reporting user.",
      "The country selector retrieves YouTube-supported content regions through an Asterisco server-side function. Your account details are not sent to the YouTube Data API for that lookup. Service providers may also process technical information needed to deliver and secure the service, such as request, device, and connection information.",
    ],
  },
  {
    title: "2. How we use information",
    paragraphs: [
      "We use information to create, authenticate, and secure accounts; check username availability; provide account confirmation and password recovery; operate and protect Asterisco; and meet legal obligations.",
      "The age group displayed during signup is preliminary and based on the date you enter. Asterisco does not currently verify age or parental consent through this step, and the displayed group is not a legal determination of your age.",
      "For users aged 13–15, a guardian with an existing Asterisco account can verify control of that account's email by a one-time code and explicitly approve parental permission for Chat and Rooms. The guardian can manage the young person's approved contacts in the in-app Safety Center. The code confirms access to an email account; it does not independently verify a person's age or legal guardian status.",
    ],
  },
  {
    title: "3. YouTube and other service providers",
    paragraphs: [
      "Asterisco relies on Supabase for authentication and related backend services. The country selector uses the YouTube Data API to retrieve content regions.",
      "When a room's YouTube video is played, the YouTube IFrame Player is loaded from YouTube. Google and YouTube may receive information such as your IP address, device or browser information, and interactions with the player. YouTube may use cookies or similar technologies under its own policies and may show advertisements.",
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
      "Depending on where you live, you may have rights to access, correct, delete, or restrict the use of personal information, or object to certain processing. You can request deletion of your account and associated data at https://tenzsoft.app/delete-account. Some information may be retained where required by law or for security or fraud-prevention purposes.",
      "To make a privacy request, email privacy-aster@tenzsoft.app. For account or technical help, email support-aster@tenzsoft.app. To contact us about legal matters, email legal-aster@tenzsoft.app.",
    ],
    links: [
      { label: "Request account deletion", href: "/delete-account" },
    ],
  },
  {
    title: "7. Children and age information",
    paragraphs: [
      "The signup flow asks for a date of birth and displays a preliminary age group. The date of birth is self-reported and is not independent age verification. Accounts aged 13–15 need parental permission recorded through the in-app guardian email-code flow to use Chat and Rooms. This flow verifies access to an existing Asterisco account's email, but does not independently establish legal guardianship or verify age. Do not create an account if you are not permitted to use the service under the rules that apply to you. Asterisco does not knowingly request more information from children than is needed for the described signup flow.",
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
        <p className="mt-2 text-sm text-[#737b75]">Last updated: December 15, 2026</p>
        <p className="mt-6 text-base leading-7 text-[#59635d]">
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
                <p className="text-base leading-7 text-[#59635d]" key={paragraph}>{paragraph}</p>
              ))}
              {links ? (
                <ul className="list-inside list-disc space-y-2 text-base">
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
          <p className="text-base leading-7 text-[#59635d]">
            The legal entity responsible for Asterisco and its country of
            establishment will be identified here before public release.
          </p>
          <ul className="space-y-2 text-base">
            <li><a className="text-[#16803c] hover:underline" href="mailto:privacy-aster@tenzsoft.app">Privacy: privacy-aster@tenzsoft.app</a></li>
            <li><a className="text-[#16803c] hover:underline" href="mailto:legal-aster@tenzsoft.app">Legal: legal-aster@tenzsoft.app</a></li>
            <li><a className="text-[#16803c] hover:underline" href="mailto:support-aster@tenzsoft.app">Support: support-aster@tenzsoft.app</a></li>
          </ul>
        </section>
      </article>
    </main>
  )
}