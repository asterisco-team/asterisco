export default function DeleteAccount() {
  const email = "support-aster@tenzsoft.app"
  const subject = encodeURIComponent("Asterisco account deletion request")
  const body = encodeURIComponent(
    "I am requesting deletion of my Asterisco account and associated data. I am sending this request from the email address registered to my account."
  )

  return (
    <main className="min-h-svh bg-white px-5 py-12 text-[#202522] sm:px-8 sm:py-16">
      <article className="mx-auto max-w-2xl">
        <a className="text-sm font-medium text-[#16803c] hover:underline" href="/">
          Back to Asterisco
        </a>
        <h1 className="mt-6 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
          Request account deletion
        </h1>
        <p className="mt-5 leading-7 text-[#59635d]">
          You can request deletion of your Asterisco account and associated
          personal data by emailing us from the email address registered to
          your account. We may ask for additional information to verify that
          you own the account.
        </p>
        <p className="mt-4 leading-7 text-[#59635d]">
          We will review the request and delete the account and associated data
          as required by applicable law. Some information may need to be
          retained for legal, security, or fraud-prevention reasons. If this
          applies, we will explain what is retained and why.
        </p>
        <a
          className="mt-7 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#3ecf8e] px-5 text-sm font-semibold text-[#073b24] hover:bg-[#32bd80]"
          href={`mailto:${email}?subject=${subject}&body=${body}`}
        >
          Start deletion request
        </a>
        <p className="mt-4 text-base leading-7 text-[#737b75]">
          Or email{" "}
          <a className="text-[#16803c] underline" href={`mailto:${email}`}>
            {email}
          </a>
          .
        </p>
      </article>
    </main>
  )
}
