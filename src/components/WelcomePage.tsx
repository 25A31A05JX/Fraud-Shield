import { ArrowRight, CheckCircle2, FileSearch, Lock, Mail, ShieldCheck, BarChart3 } from 'lucide-react';
import { ModelMetrics } from '../types';

interface WelcomePageProps {
  metrics: ModelMetrics | null;
  onGoRegister: () => void;
  onGoLogin: () => void;
  onDemoQuickEnter: () => void;
}

export function WelcomePage({
  metrics,
  onGoRegister,
  onGoLogin,
  onDemoQuickEnter
}: WelcomePageProps) {
  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#0B1220] flex flex-col">
      {/* Top Bar Contract: 3 zones, gap-8, single-line controls */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-[#0B1220] whitespace-nowrap shrink-0"
          >
            FraudShield
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#capabilities" className="hover:text-[#0B1220] transition-colors whitespace-nowrap shrink-0">
              Capabilities
            </a>
            <a href="#detection-engine" className="hover:text-[#0B1220] transition-colors whitespace-nowrap shrink-0">
              Detection Engine
            </a>
            <a href="#security" className="hover:text-[#0B1220] transition-colors whitespace-nowrap shrink-0">
              Security
            </a>
            <a href="#demo-access" className="hover:text-[#0B1220] transition-colors whitespace-nowrap shrink-0">
              Demo Access
            </a>
          </nav>

          <button
            onClick={onGoRegister}
            className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
          >
            Get Started
          </button>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split */}
        <section className="max-w-[1280px] mx-auto px-6 pt-12 pb-10 lg:pt-16 lg:pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#1D4ED8] tracking-wide mb-4">
                AI-Powered Banking Email Fraud Detection &amp; Transaction Security
              </p>
              <h1
                className="font-display font-bold tracking-tight text-[#0B1220] leading-[1.08] mb-5"
                style={{ fontSize: 'clamp(2.2rem, 3.8vw, 3.5rem)', textWrap: 'balance' }}
              >
                FraudShield – Protection Against Banking Email Frauds
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-[54ch] mb-8">
                Investigate suspicious bank alerts, UPI notifications, KYC warnings, and payment requests with an ensemble machine-learning classifier, sender domain forensics, and transaction risk analysis—all isolated inside your personal security workspace.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 mb-8">
                <button
                  onClick={onGoRegister}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  <span>Get Started / Register</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={onGoLogin}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#0B1220] bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Login
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Runs with zero paid API keys
                </span>
                <span aria-hidden="true">·</span>
                <span>SQLite user-isolated database</span>
                <span aria-hidden="true">·</span>
                <span>Instant Demo Gmail mode</span>
              </div>
            </div>

            <div className="lg:col-span-6 relative rounded-xl overflow-hidden bg-[#0B1220] min-h-[340px] lg:min-h-[460px] border border-slate-200">
              <img
                src="/src/assets/images/hero_fraudshield_1798012542120.jpg"
                alt="Minimalist dark glass financial vault corridor representing institutional banking email security"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220]/90 via-[#0B1220]/30 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-7 text-white">
                <p className="text-xs font-mono text-blue-200 mb-2 tabular-nums">
                  Ensemble Pipeline · Naive Bayes + Logistic Regression + Header Forensics
                </p>
                <p className="font-display text-lg font-semibold leading-snug max-w-md">
                  Inspect sender spoofing, lookalike domains, credential lures, and risky payment links before acting on any banking email.
                </p>
              </div>
            </div>
          </div>

          {/* Full-width 4-column real ML metric strip */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-slate-200 bg-white rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 overflow-hidden">
            <div className="p-6">
              <p className="text-xs text-slate-500 mb-1.5">Validation Accuracy</p>
              <p className="font-mono text-2xl font-semibold text-[#0B1220] tabular-nums">
                {metrics ? `${metrics.accuracy}%` : '—'}
              </p>
              <p className="text-xs text-slate-500 mt-1">Holdout banking email fold</p>
            </div>
            <div className="p-6">
              <p className="text-xs text-slate-500 mb-1.5">F1 Detection Score</p>
              <p className="font-mono text-2xl font-semibold text-[#0B1220] tabular-nums">
                {metrics ? `${metrics.f1Score}%` : '—'}
              </p>
              <p className="text-xs text-slate-500 mt-1">Balanced precision &amp; recall</p>
            </div>
            <div className="p-6">
              <p className="text-xs text-slate-500 mb-1.5">Labeled Training Corpus</p>
              <p className="font-mono text-2xl font-semibold text-[#0B1220] tabular-nums">
                {metrics ? metrics.trainingSamples : '—'}
              </p>
              <p className="text-xs text-slate-500 mt-1">Genuine &amp; phishing bank mails</p>
            </div>
            <div className="p-6">
              <p className="text-xs text-slate-500 mb-1.5">TF-IDF Vocabulary</p>
              <p className="font-mono text-2xl font-semibold text-[#0B1220] tabular-nums">
                {metrics ? `${metrics.vocabularySize} terms` : '—'}
              </p>
              <p className="text-xs text-slate-500 mt-1">Unigrams, bigrams &amp; domain cues</p>
            </div>
          </div>
        </section>

        {/* Capabilities Bento Grid */}
        <section id="capabilities" className="max-w-[1280px] mx-auto px-6 py-14">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-[#0B1220] mb-3">
              End-to-End Investigation Workflow
            </h2>
            <p className="text-sm lg:text-base text-slate-600 leading-relaxed">
              Every module connects directly to the backend database and machine-learning classifier so every upload, scan, and status change updates your dashboard immediately.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-7">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#1D4ED8] flex items-center justify-center mb-5">
                <FileSearch className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#0B1220] mb-2">
                01. Multi-Source Banking Email Investigation
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-5 max-w-xl">
                Paste suspicious messages manually, upload raw .eml email files, pull from simulated Demo Gmail inboxes, or test 12 realistic banking email samples covering debit alerts, KYC warnings, UPI collect traps, wire scams, and reward lures.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-xs text-slate-600">
                <span>Sender &amp; domain forensics</span>
                <span>Inert URL risk extraction</span>
                <span>Transaction reference IDs</span>
                <span>12 banking mail categories</span>
                <span>Safe raw EML parser</span>
                <span>Exportable CSV history</span>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-7">
              <div className="w-10 h-10 rounded-lg bg-slate-100 text-[#0B1220] flex items-center justify-center mb-5">
                <Mail className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#0B1220] mb-2">
                02. Dual Gmail Connection
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Explore immediately with a clearly labeled simulated Gmail connection, alongside a read-only Google OAuth 2.0 blueprint prepared for real account integration—never asking for your Gmail password.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-7">
              <div className="w-10 h-10 rounded-lg bg-slate-100 text-[#0B1220] flex items-center justify-center mb-5">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#0B1220] mb-2">
                03. Transaction Security Review
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Automatically extracts payment rails (UPI, Wire, NEFT, IMPS, Card, PayPal), amounts, deadline pressure, and beneficiary anomalies. Flag, block, mark safe, or report phishing transactions directly inside your ledger.
              </p>
            </div>

            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-7">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mb-5">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#0B1220] mb-2">
                04. Real Machine-Learning Classification With Explainability
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                Instead of opaque random scores, FraudShield trains a genuine TF-IDF Multinomial Naive Bayes model and L2-regularized Logistic Regression classifier on startup, combining them with Levenshtein typosquatting detection, TLS/URL inspection, and credential-solicitation rules. Every verdict displays its exact model breakdown and influential keywords.
              </p>
            </div>
          </div>
        </section>

        {/* Detection Engine & Security */}
        <section id="detection-engine" className="bg-white border-y border-slate-200">
          <div className="max-w-[1280px] mx-auto px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-[#0B1220] mb-3">
                Transparent Ensemble Scoring
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Each analyzed banking message is scored independently across three complementary detection layers before producing a unified risk score (0–100) and confidence rating.
              </p>
              <button
                onClick={onDemoQuickEnter}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
              >
                <span>Open live evaluator dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-7 divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
              {(metrics?.modelsUsed || [
                { name: 'Multinomial Naive Bayes', weight: 25, description: 'Laplace-smoothed unigram & bigram term-frequency classifier.' },
                { name: 'Logistic Regression (L2)', weight: 35, description: 'Gradient-descent linear model on L2-normalized TF-IDF vectors.' },
                { name: 'Header & URL Heuristics', weight: 40, description: 'Lookalike domain edit-distance, URL forensics & banking rules.' }
              ]).map((m) => (
                <div key={m.name} className="p-5 flex items-start justify-between gap-6 bg-[#F6F8FB]/50">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#0B1220]">{m.name}</h3>
                    <p className="text-sm text-slate-600 mt-1">{m.description}</p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-[#1D4ED8] tabular-nums whitespace-nowrap shrink-0">
                    {m.weight}% weight
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Security & Demo Access */}
        <section id="security" className="max-w-[1280px] mx-auto px-6 py-14">
          <div id="demo-access" className="bg-[#0B1220] text-white rounded-xl p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-xs text-blue-200 font-medium mb-3">
                <Lock className="w-3.5 h-3.5" />
                <span>Strict User Isolation &amp; Salted Scrypt Password Protection</span>
              </div>
              <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight mb-3" style={{ textWrap: 'balance' }}>
                Explore immediately with the Evaluator Demo Account or register your own
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
                Every registered user receives a unique user ID, demo OTP email verification, isolated investigation records, and dynamic dashboard charts. Use the demo credentials below to inspect a pre-populated workspace right away.
              </p>
            </div>

            <div className="lg:col-span-5 bg-white/5 border border-white/15 rounded-xl p-6">
              <p className="text-xs text-slate-300 font-medium mb-3">Evaluator Demo Credentials</p>
              <div className="space-y-2 text-sm mb-5 font-mono">
                <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-2">
                  <span className="text-slate-400">Email</span>
                  <span className="text-white select-all">demo@fraudshield.app</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-slate-400">Password</span>
                  <span className="text-white select-all">DemoUser@2026</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={onDemoQuickEnter}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B1220] bg-white hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Open Demo Login
                </button>
                <button
                  onClick={onGoRegister}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Create Account
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-[1280px] mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>FraudShield – Protection Against Banking Email Frauds</span>
          <div className="flex items-center gap-5">
            <button onClick={onGoLogin} className="hover:text-[#0B1220] transition-colors cursor-pointer">
              Login
            </button>
            <button onClick={onGoRegister} className="hover:text-[#0B1220] transition-colors cursor-pointer">
              Register
            </button>
            <span>Local Demo &amp; ML Verification Suite</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
