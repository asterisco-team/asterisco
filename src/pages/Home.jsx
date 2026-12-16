import { useState } from "react"
import {
  ArrowRight,
  Languages,
  Menu,
  Music2,
  Pause,
  Play,
  Video,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const navigation = ["Docs", "Pricing", "Enterprise", "Community", "Support"]

const footerGroups = [
  ["FAQs", "About", "Sitemap"],
  ["What is DITM?", "Who are Ditmer?", "Who are Tasker?", "What is a Task?"],
  ["Abuse Report", "Solutions", "Beta Programme", "Whitelist", "Blacklist"],
  ["Career", "Partner", "Forum", "Meeting"],
  ["Brazil", "European Union", "United States"],
]

const legalLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Use", href: "/terms-of-use" },
  { label: "LICENSE.txt", href: "#" },
]

const languageOptions = ["France", "Germany", "Portugal", "Spain", "United States"]

function Logo() {
  return (
    <a className="text-base font-semibold tracking-[-0.03em] text-[#202522]" href="/">
      Asterisco
    </a>
  )
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [language, setLanguage] = useState("United States")

  return (
    <main className="min-h-svh bg-white text-[#202522]">
      <style>
        {`
          @keyframes asterisco-highlight {
            from { background-position: 0% 50%; }
            to { background-position: 300% 50%; }
          }
          .asterisco-highlight {
            background-image: linear-gradient(90deg, #ff6b6b, #ffd93d, #6bcb77, #ff6b6b, #3ecf8e, #ff00ff);
            background-size: 300% 100%;
            background-clip: text;
            -webkit-background-clip: text;
            color: transparent;
            animation: asterisco-highlight 4s linear infinite;
          }
        `}
      </style>

      <header className="sticky top-0 z-40 border-b border-[#e5eae7] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Logo />

          <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
            {navigation.map((item) => (
              <a
                className="text-sm text-[#59635d] transition-colors hover:text-[#16803c]"
                href="#"
                key={item}
              >
                {item}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Select onValueChange={setLanguage} value={language}>
              <SelectTrigger
                aria-label="Language"
                className="h-9 w-[138px] rounded-full border-[#dfe5e1] bg-white text-xs"
              >
                <Languages aria-hidden="true" className="size-4 text-[#737b75]" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {languageOptions.map((option) => (
                  <SelectItem key={option} value={option}>{option}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              asChild
              className="h-9 rounded-full bg-[#3ecf8e] px-5 text-[#073b24] hover:bg-[#32bd80]"
            >
              <a href="/signup">Get started</a>
            </Button>
          </div>

          <Button
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            className="md:hidden"
            onClick={() => setMenuOpen((current) => !current)}
            size="icon"
            variant="ghost"
          >
            {menuOpen ? <X /> : <Menu />}
          </Button>
        </div>

        {menuOpen ? (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[#e5eae7] px-5 py-4 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {navigation.map((item) => (
                <a
                  className="rounded-lg px-3 py-2 text-sm text-[#59635d] hover:bg-[#f5f8f6]"
                  href="#"
                  key={item}
                  onClick={() => setMenuOpen(false)}
                >
                  {item}
                </a>
              ))}
              <a
                className="mt-2 inline-flex h-10 items-center justify-center rounded-xl bg-[#3ecf8e] px-5 text-sm font-semibold text-[#073b24]"
                href="/signup"
              >
                Get started
              </a>
            </div>
          </nav>
        ) : null}
      </header>

      <section className="overflow-hidden px-5 pb-20 pt-16 sm:px-8 sm:pb-28 sm:pt-24">
        <div className="mx-auto max-w-5xl text-center">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.18em] text-[#16803c]">
            A social multimedia space
          </p>
          <h1 className="text-[clamp(2.7rem,8vw,6.2rem)] font-semibold leading-[0.95] tracking-[-0.07em] text-[#202522]">
            Enjoy Asterisco
            <br />
            and share{" "}
            <span className="asterisco-highlight">multimedia</span>
            <br />
            with friends.
          </h1>
          <p className="mx-auto mt-7 max-w-xl text-base leading-7 text-[#737b75] sm:text-lg">
            Discover a place to bring videos, music, and shared moments together
            with the people you care about.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              asChild
              className="h-12 rounded-xl bg-[#3ecf8e] px-6 text-sm font-semibold text-[#073b24] hover:bg-[#32bd80]"
            >
              <a href="/signup">
                Get started
                <ArrowRight aria-hidden="true" />
              </a>
            </Button>
            <Button
              asChild
              className="h-12 rounded-xl border-[#dfe5e1] px-6 text-sm"
              variant="outline"
            >
              <a href="#features">Explore features</a>
            </Button>
          </div>
        </div>
      </section>

      <section
        className="border-y border-[#e5eae7] bg-[#f5f8f6] px-5 py-20 sm:px-8 sm:py-28"
        id="features"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#16803c]">
              Made for shared moments
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] sm:text-5xl">
              See most multimedia features on the app
            </h2>
            <p className="mt-5 text-base leading-7 text-[#737b75]">
              Asterisco is designed around shared playback and the media formats
              that make every conversation more expressive.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Video, title: "Video", description: "Share and enjoy video together." },
              { icon: Music2, title: "Music", description: "Bring sound into every moment." },
              { icon: Play, title: "Play", description: "Start playback with your friends." },
              { icon: Pause, title: "Pause", description: "Stay in sync, whenever you need." },
            ].map(({ icon: Icon, title, description }) => (
              <article
                className="rounded-2xl border border-[#dfe5e1] bg-white p-6 shadow-sm"
                key={title}
              >
                <span className="flex size-12 items-center justify-center rounded-xl bg-[#edf8f0] text-[#16803c]">
                  <Icon aria-hidden="true" className="size-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-base leading-7 text-[#737b75]">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-[#e5eae7] px-5 py-12 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-6">
            <div>
              <Logo />
              <p className="mt-3 max-w-xs text-base leading-7 text-[#737b75]">
                A social multimedia space for sharing moments with friends.
              </p>
            </div>

            {footerGroups.map((group, index) => (
              <ul className="space-y-3 text-base" key={group[0]}>
                {group.map((item) => (
                  <li key={item}>
                    <a
                      className="text-[#737b75] hover:text-[#16803c]"
                      href={index === 0 && item === "About" ? "#features" : "#"}
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            ))}
          </div>

          <div className="mt-10 flex flex-col gap-5 border-t border-[#e5eae7] pt-6 text-base sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[#737b75]">
              © Asterisco 2026 · TenzSoft, LLC. All rights reserved.
            </p>
            <div className="flex flex-wrap gap-5">
              {legalLinks.map(({ label, href }) => (
                <a className="text-[#737b75] hover:text-[#16803c]" href={href} key={href}>
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </main>
  )
}
