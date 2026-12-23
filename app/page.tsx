"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  ChevronDown,
  Sparkles,
  Image as ImageIcon,
  Video,
  MessageSquare,
  Library,
  Lock,
  Zap,
  CheckCircle2,
  ArrowRight,
  Menu,
  X
} from "lucide-react";

const FEATURES = [
  {
    title: "AI Image (FLUX)",
    description: "Generate photorealistic, high-resolution images in seconds using the latest FLUX models.",
    icon: ImageIcon,
    color: "text-purple-500",
  },
  {
    title: "AI Video",
    description: "Transform static images or text prompts into stunning, fluid animations and videos.",
    icon: Video,
    color: "text-blue-500",
  },
  {
    title: "Custom Chat",
    description: "Converse with highly-tuned AI assistants specialized in coding, writing, and analysis.",
    icon: MessageSquare,
    color: "text-purple-400",
  },
  {
    title: "Prompt Library",
    description: "Access our curated repository of thousands of expert-crafted engineering prompts.",
    icon: Library,
    color: "text-blue-400",
  },
  {
    title: "Private Vault",
    description: "Your data is yours. Secure, private storage for all your generated assets and chats.",
    icon: Lock,
    color: "text-purple-500",
  },
  {
    title: "High Speed API",
    description: "Integrate our insanely fast inference engines directly into your own applications.",
    icon: Zap,
    color: "text-blue-500",
  },
];

const FAQS = [
  {
    question: "What makes AKSION AI Studio different?",
    answer: "Our platform integrates state-of-the-art models like FLUX for imagery and advanced LLMs into a single, cohesive interface. You no longer need 5 different subscriptions."
  },
  {
    question: "Can I use the images and videos commercially?",
    answer: "Yes! All content generated on Pro Creator and Studio Elite plans includes full commercial usage rights."
  },
  {
    question: "Do you offer API access?",
    answer: "API access is included in the Studio Elite tier. We provide robust, heavily rate-limited endpoints for high-throughput applications."
  },
  {
    question: "How does the Private Vault work?",
    answer: "Every generation is encrypted and stored in your Private Vault. We do not use your private generations to train our public models."
  }
];

const TESTIMONIALS = [
  {
    name: "Sarah Jenkins",
    role: "Creative Director",
    content: "AKSION has completely transformed my workflow. The FLUX integration alone saves me hours of concept work."
  },
  {
    name: "David Chen",
    role: "Indie Game Developer",
    content: "The API speed is unreal. I integrated their custom chat endpoints into my NPC system in an afternoon."
  },
  {
    name: "Elena Rodriguez",
    role: "Marketing Head",
    content: "We dropped Midjourney and ChatGPT for our team. The all-in-one approach of AKSION AI Studio is just better."
  },
];

export default function LandingPage() {
  const [isAnnual, setIsAnnual] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#030205] text-white selection:bg-brand-purple-500/30 font-sans overflow-x-hidden">

      {/* Interactive Glass Header */}
      <header className="fixed top-0 w-full glass border-b border-white/10 z-50 transition-all duration-300">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 z-50">
            <span className="font-display font-bold text-2xl tracking-tight">
              AKSION<span className="text-[#a855f7]">.</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-white/70">
            <Link href="#features" className="hover:text-white transition-colors">Features</Link>
            <Link href="#how-it-works" className="hover:text-white transition-colors">How it works</Link>
            <Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link>
            <Link href="#faq" className="hover:text-white transition-colors">FAQ</Link>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <Link href="/sign-in" className="text-sm font-medium text-white/80 hover:text-white transition-colors">
              Sign In
            </Link>
            <Link href="/sign-up">
              <Button className="bg-[#a855f7] hover:bg-[#c084fc] text-white rounded-full px-6 transition-all glow-purple">
                Dashboard
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button className="md:hidden z-50 text-white/80" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-16 left-0 w-full glass-card border-b border-white/10 flex flex-col p-4 md:hidden shadow-2xl"
            >
              <Link href="#features" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 border-b border-white/5 text-lg">Features</Link>
              <Link href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 border-b border-white/5 text-lg">How it works</Link>
              <Link href="#pricing" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 border-b border-white/5 text-lg">Pricing</Link>
              <Link href="#faq" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 border-b border-white/5 text-lg">FAQ</Link>
              <div className="flex flex-col gap-3 mt-4 px-4 pb-2">
                <Link href="/sign-in" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full border-white/20 bg-transparent text-white">Sign In</Button>
                </Link>
                <Link href="/sign-up" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full bg-[#a855f7] hover:bg-[#c084fc] text-white glow-purple">Dashboard</Button>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#a855f7]/15 via-[#030205] to-[#030205] opacity-80 pointer-events-none -z-10" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#a855f7]/20 rounded-full blur-[120px] pointer-events-none -z-10 animate-pulse duration-[4000ms]" />

        <div className="container mx-auto px-4 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-8"
          >
            <Sparkles size={14} className="text-[#a855f7]" />
            <span className="text-xs font-medium text-white/80">AKSION 2.0 is now live</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-7xl font-display font-bold tracking-tight max-w-4xl mx-auto leading-tight mb-6"
          >
            Create the impossible with <br className="hidden md:block"/>
            <span className="text-gradient-purple">AKSION AI Studio</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-10"
          >
            The all-in-one AI platform for generating stunning images, cinematic videos, and building custom conversational experiences.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/sign-up">
              <Button size="lg" className="bg-[#a855f7] hover:bg-[#c084fc] text-white rounded-full px-8 h-14 text-lg w-full sm:w-auto glow-purple group transition-all border-none">
                Start Creating Free
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/sign-in">
              <Button variant="outline" size="lg" className="rounded-full px-8 h-14 text-lg border-white/20 hover:bg-white/5 text-white w-full sm:w-auto bg-transparent">
                View Gallery
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 relative">
        <div className="container mx-auto px-4 z-10 relative">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">A complete <span className="text-[#a855f7]">creator toolkit</span></h2>
            <p className="text-white/60 max-w-2xl mx-auto text-lg">Everything you need to turn your imagination into reality, powered by industry-leading models.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="glass-card p-8 rounded-2xl transition-all duration-300 group"
              >
                <div className={`w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform ${feature.color}`}>
                  <feature.icon size={24} />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-white/50 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 bg-white/[0.02] border-y border-white/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">From idea to <span className="text-[#3b82f6]">masterpiece</span></h2>
            <p className="text-white/60 max-w-2xl mx-auto text-lg">Our streamlined pipeline makes complex generations feel effortless.</p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row gap-8 relative">
              <div className="hidden md:block absolute top-[45px] left-[10%] right-[10%] h-[2px] bg-gradient-to-r from-[#a855f7] to-[#3b82f6] opacity-30 z-0"></div>

              {[
                { step: "01", title: "Input Prompt", desc: "Describe your vision in natural language or use our prompt library." },
                { step: "02", title: "Generate", desc: "Our engine processes your request utilizing state-of-the-art models." },
                { step: "03", title: "Refine & Export", desc: "Tweak details via chat, upscale, and export in maximum resolution." }
              ].map((item, i) => (
                <div key={i} className="flex-1 relative z-10">
                  <div className="glass w-24 h-24 rounded-full flex flex-col items-center justify-center mx-auto mb-6 border-white/10 shadow-lg group hover:border-[#a855f7]/50 transition-colors">
                    <span className="text-[#a855f7] font-bold text-xl">{item.step}</span>
                  </div>
                  <div className="text-center">
                    <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                    <p className="text-white/50 text-sm px-4">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#3b82f6]/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Loved by <span className="text-gradient">creators</span></h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card p-8 rounded-2xl flex flex-col justify-between"
              >
                <p className="text-white/80 text-lg italic mb-8">"{t.content}"</p>
                <div>
                  <div className="font-bold">{t.name}</div>
                  <div className="text-[#a855f7] text-sm">{t.role}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Simple, transparent <span className="text-[#a855f7]">pricing</span></h2>
            <p className="text-white/60 max-w-2xl mx-auto text-lg mb-8">Scale your creativity without worrying about hidden token fees.</p>

            <div className="flex items-center justify-center gap-4 mb-12">
              <span className={`text-sm font-medium ${!isAnnual ? 'text-white' : 'text-white/50'}`}>Monthly</span>
              <button
                onClick={() => setIsAnnual(!isAnnual)}
                className="w-14 h-7 rounded-full bg-white/10 p-1 relative transition-colors focus:outline-none"
              >
                <motion.div
                  className="w-5 h-5 rounded-full bg-[#a855f7]"
                  animate={{ x: isAnnual ? 28 : 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              </button>
              <span className={`text-sm font-medium flex items-center gap-2 ${isAnnual ? 'text-white' : 'text-white/50'}`}>
                Annually <span className="text-xs bg-[#a855f7]/20 text-[#a855f7] px-2 py-0.5 rounded-full">Save 20%</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto items-center">
            {/* Free Tier */}
            <div className="glass-card p-8 rounded-2xl border-white/5">
              <h3 className="text-xl font-bold mb-2">Free</h3>
              <p className="text-white/50 text-sm mb-6">Perfect for trying out the platform.</p>
              <div className="mb-6"><span className="text-4xl font-bold">$0</span><span className="text-white/50">/mo</span></div>
              <ul className="space-y-4 mb-8">
                {["100 Credits per month", "Standard generation speed", "Shared models", "Community support"].map((ft, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-white/80">
                    <CheckCircle2 size={16} className="text-[#3b82f6]" /> {ft}
                  </li>
                ))}
              </ul>
              <Button variant="outline" className="w-full bg-white/5 border-white/10 hover:bg-white/10 text-white">Get Started</Button>
            </div>

            {/* Pro Tier */}
            <div className="glass-card p-8 rounded-2xl border-[#a855f7]/50 glow-purple relative transform md:-translate-y-4 shadow-2xl bg-black/40">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-[#a855f7] to-[#c084fc] text-white text-xs font-bold px-3 py-1 rounded-full">
                MOST POPULAR
              </div>
              <h3 className="text-xl font-bold mb-2">Pro Creator</h3>
              <p className="text-white/50 text-sm mb-6">For professionals who need speed and volume.</p>
              <div className="mb-6">
                <span className="text-4xl font-bold">${isAnnual ? '24' : '29'}</span><span className="text-white/50">/mo</span>
              </div>
              <ul className="space-y-4 mb-8">
                {["2000 Credits per month", "Fast generation speed", "Private Vault Access", "Commercial Rights", "Priority Support"].map((ft, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-white/90">
                    <CheckCircle2 size={16} className="text-[#a855f7]" /> {ft}
                  </li>
                ))}
              </ul>
              <Button className="w-full bg-[#a855f7] hover:bg-[#c084fc] text-white glow-purple border-none">Subscribe Now</Button>
            </div>

            {/* Elite Tier */}
            <div className="glass-card p-8 rounded-2xl border-white/5">
              <h3 className="text-xl font-bold mb-2">Studio Elite</h3>
              <p className="text-white/50 text-sm mb-6">For teams and high-volume applications.</p>
              <div className="mb-6">
                <span className="text-4xl font-bold">${isAnnual ? '79' : '99'}</span><span className="text-white/50">/mo</span>
              </div>
              <ul className="space-y-4 mb-8">
                {["Unlimited Base Generations", "Highest priority speed", "API Access (Rate limited)", "Custom Model Finetuning", "24/7 Dedicated Support"].map((ft, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-white/80">
                    <CheckCircle2 size={16} className="text-[#3b82f6]" /> {ft}
                  </li>
                ))}
              </ul>
              <Button variant="outline" className="w-full bg-white/5 border-white/10 hover:bg-white/10 text-white">Contact Sales</Button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 bg-white/[0.01]">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Frequently Asked <span className="text-[#a855f7]">Questions</span></h2>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, i) => (
              <div key={i} className="glass-card rounded-xl border border-white/5 overflow-hidden transition-all duration-200">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full text-left px-6 py-5 flex items-center justify-between focus:outline-none"
                >
                  <span className="font-semibold text-lg">{faq.question}</span>
                  <ChevronDown
                    className={`transition-transform duration-300 ${openFaq === i ? 'rotate-180 text-[#a855f7]' : 'text-white/50'}`}
                    size={20}
                  />
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 text-white/60">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-[#a855f7]/10" />
        <div className="container mx-auto px-4 relative z-10 text-center max-w-3xl">
          <h2 className="text-4xl md:text-6xl font-bold mb-6">Ready to build the future?</h2>
          <p className="text-xl text-white/80 mb-10">Join thousands of creators using AKSION to push the boundaries of AI generation.</p>
          <Link href="/sign-up">
            <Button size="lg" className="bg-white text-black hover:bg-white/90 rounded-full px-10 h-14 text-lg font-bold border-none">
              Get Started for Free
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/10 bg-[#030205]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12 flex-wrap text-sm">
            <div className="col-span-2 md:col-span-1">
              <Link href="/" className="font-display font-bold text-2xl tracking-tight mb-4 inline-block">
                AKSION<span className="text-[#a855f7]">.</span>
              </Link>
              <p className="text-white/50 mb-4">The ultimate AI studio for professional creators.</p>
            </div>

            <div>
              <h4 className="font-bold mb-4 text-white">Product</h4>
              <ul className="space-y-2 text-white/60">
                <li><Link href="#features" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link></li>
                <li><Link href="/api-docs" className="hover:text-white transition-colors">API Docs</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4 text-white">Company</h4>
              <ul className="space-y-2 text-white/60">
                <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link href="/blog" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4 text-white">Legal</h4>
              <ul className="space-y-2 text-white/60">
                <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between text-sm text-white/40">
            <p>© {new Date().getFullYear()} AKSION AI Studio. All rights reserved.</p>
            <div className="flex items-center gap-4 mt-4 md:mt-0">
              <a href="#" className="hover:text-white transition-colors">Twitter</a>
              <a href="#" className="hover:text-white transition-colors">Discord</a>
              <a href="#" className="hover:text-white transition-colors">GitHub</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
