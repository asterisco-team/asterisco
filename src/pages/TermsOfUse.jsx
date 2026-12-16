const sections = [
  {
    title: "1. About Asterisco",
    paragraphs: [
      "Asterisco is a social service being developed to let people interact around multimedia content. Features may change as the service develops. Available features will be described in the application when they are offered.",
    ],
  },
  {
    title: "2. Your account",
    paragraphs: [
      "You are responsible for providing accurate signup information, keeping your sign-in credentials secure, and activity carried out through your account. Notify us if you believe your account has been accessed without authorization.",
      "You must be at least 13 years old to create an account. Users aged 13–15 may use Chat and Rooms only after parental permission is recorded in the Safety Center, and may interact only with approved contacts. The guardian email-code flow does not independently verify age or legal guardianship.",
      "You may not impersonate another person, use a username or account to mislead others, or use Asterisco in violation of applicable law.",
    ],
  },
  {
    title: "3. Acceptable use",
    paragraphs: [
      "You agree not to use Asterisco to break the law or violate another person's rights; harass, threaten, exploit, or discriminate against others; distribute malware, conduct phishing, commit fraud, or interfere with the service or its security; upload or share content you do not have the right to use; or evade access restrictions or disrupt other users.",
      "You are responsible for the content and conduct associated with your account.",
    ],
  },
  {
    title: "4. YouTube content and services",
    paragraphs: [
      "The multimedia experience is intended to use YouTube content and the YouTube Player. YouTube videos are provided by YouTube and their respective creators, not hosted by Asterisco. Videos, trademarks, and other materials remain subject to the rights of their respective owners.",
      "When you use YouTube playback through Asterisco, your use is also subject to the YouTube Terms of Service and Google Privacy Policy. YouTube controls its player, content availability, advertisements, and service features. Videos may be unavailable, removed, restricted, or changed without notice.",
      "By accessing or using any Asterisco feature that uses YouTube API Services, you agree to be bound by the YouTube Terms of Service, in addition to these Terms of Use.",
      "Do not download, copy, redistribute, or otherwise use YouTube content except as permitted by YouTube's terms and applicable rights.",
    ],
    links: [
      { label: "YouTube Terms of Service", href: "https://www.youtube.com/t/terms" },
      { label: "Google Privacy Policy", href: "https://policies.google.com/privacy" },
    ],
  },
  {
    title: "5. Third-party services",
    paragraphs: [
      "Asterisco depends on third-party services, including Supabase for account and backend functionality and Google/YouTube for the country-region lookup and multimedia features. Those providers may change or discontinue their services. Asterisco is not responsible for third-party services it does not control. Your use of a third-party service may be subject to that provider's terms and policies.",
    ],
  },
  {
    title: "6. Availability and changes",
    paragraphs: [
      "We aim to keep Asterisco available but do not guarantee uninterrupted, error-free, or synchronized operation. Features may be changed, suspended, or removed for maintenance, security, legal, or operational reasons.",
    ],
  },
  {
    title: "7. Suspension and ending use",
    paragraphs: [
      "You may stop using Asterisco at any time. We may restrict or suspend access when reasonably necessary to protect users or the service, comply with law, or address a violation of these Terms. Where appropriate, we will provide notice.",
    ],
  },
  {
    title: "8. Disclaimers and liability",
    paragraphs: [
      'To the extent permitted by applicable law, Asterisco is provided on an "as available" basis. We do not guarantee that third-party content or services will remain available or suitable for a particular purpose.',
      "Nothing in these Terms excludes or limits liability that cannot lawfully be excluded or limited. To the extent permitted by law, Asterisco is not liable for indirect or consequential loss arising from use of the service or third-party services.",
    ],
  },
  {
    title: "9. Changes to these Terms",
    paragraphs: [
      "We may update these Terms as the service changes or as required by law. We will update the date above when revised Terms are published and give notice or ask for renewed acceptance where required.",
    ],
  },
]

export default function TermsOfUse() {
  return (
    <main className="min-h-svh bg-white px-5 py-12 text-[#202522] sm:px-8 sm:py-16">
      <article className="mx-auto max-w-3xl">
        <a className="text-sm font-medium text-[#16803c] hover:underline" href="/">
          Back to signup
        </a>
        <h1 className="mt-6 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
          Terms of Use
        </h1>
        <p className="mt-2 text-sm text-[#737b75]">Last updated: December 15, 2026</p>
        <p className="mt-6 text-base leading-7 text-[#59635d]">
          These Terms of Use apply when you access or use Asterisco. By creating
          an account or using the service, you agree to these Terms. If you do
          not agree, do not use Asterisco.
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
            For legal matters, email <a className="text-[#16803c] hover:underline" href="mailto:legal-aster@tenzsoft.app">legal-aster@tenzsoft.app</a>.
            {" "}For support, email <a className="text-[#16803c] hover:underline" href="mailto:support-aster@tenzsoft.app">support-aster@tenzsoft.app</a>.
            {" "}The legal entity responsible for Asterisco and its country of
            establishment will be identified here before public release.
          </p>
        </section>
      </article>
    </main>
  )
}