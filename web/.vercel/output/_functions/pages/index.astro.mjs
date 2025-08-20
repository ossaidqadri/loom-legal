import { e as createComponent, f as createAstro, k as renderComponent, r as renderTemplate, m as maybeRenderHead, h as addAttribute } from '../chunks/astro/server_DvPbuPO7.mjs';
import 'kleur/colors';
import { $ as $$Layout } from '../chunks/Layout_CtvG-l4m.mjs';
/* empty css                                 */
export { renderers } from '../renderers.mjs';

const $$Astro = createAstro();
const $$Index = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$Index;
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "data-astro-cid-j7pv25f6": true }, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<div data-astro-cid-j7pv25f6>  <!-- Skip to content --> <a href="#main-content" class="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-gray-900 text-white px-4 py-2 rounded text-sm z-50" data-astro-cid-j7pv25f6>
Skip to main content
</a> <main id="main-content" data-astro-cid-j7pv25f6> <!-- Hero --> <section class="relative py-24 sm:py-32 px-6 max-w-4xl mx-auto text-center" style="min-height: calc(100vh - 64px); display: flex; flex-direction: column; justify-content: center;" data-astro-cid-j7pv25f6> <div class="mb-6" data-astro-cid-j7pv25f6> <span class="text-sm font-medium text-gray-500 tracking-wide uppercase" data-astro-cid-j7pv25f6>Legal Collaboration Reimagined</span> </div> <h1 class="text-4xl sm:text-5xl lg:text-6xl font-medium text-gray-900 leading-tight animate-fade-in" data-astro-cid-j7pv25f6>
Draft, review, and sign legal documents <span class="text-blue-600" data-astro-cid-j7pv25f6>together</span>.
</h1> <p class="mt-6 text-lg text-gray-600 max-w-2xl mx-auto animate-fade-in delay-1" data-astro-cid-j7pv25f6>
A minimalist platform built for lawyers. Collaborate in real time, manage
					e-signatures, and stay compliant — without complexity.
</p> <div class="mt-10 flex flex-col sm:flex-row gap-4 justify-center animate-fade-in delay-2" data-astro-cid-j7pv25f6> <a href="/dashboard" class="px-6 py-3 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition focus:outline-none focus:ring-2 focus:ring-gray-500 min-w-36" data-astro-cid-j7pv25f6>
Get Started Free
</a> <a href="#features" class="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition focus:outline-none focus:ring-2 focus:ring-gray-300 min-w-36" data-astro-cid-j7pv25f6>
Learn More
</a> </div> <p class="mt-4 text-sm text-gray-500 animate-fade-in delay-3" data-astro-cid-j7pv25f6>
No credit card. Ready in 30 seconds.
</p> </section> <!-- Features Strip (Minimal) --> <section id="features" class="px-6 py-12 border-t border-gray-100" data-astro-cid-j7pv25f6> <div class="max-w-5xl mx-auto" data-astro-cid-j7pv25f6> <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center text-sm" data-astro-cid-j7pv25f6> <div data-astro-cid-j7pv25f6> <div class="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-3" data-astro-cid-j7pv25f6> <svg class="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" data-astro-cid-j7pv25f6> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" data-astro-cid-j7pv25f6></path> </svg> </div> <h3 class="font-medium text-gray-900 mb-1" data-astro-cid-j7pv25f6>Real-time Editing</h3> <p class="text-gray-600" data-astro-cid-j7pv25f6>
Collaborate with your team or clients — no version chaos.
</p> </div> <div data-astro-cid-j7pv25f6> <div class="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-3" data-astro-cid-j7pv25f6> <svg class="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" data-astro-cid-j7pv25f6> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" data-astro-cid-j7pv25f6></path> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4" data-astro-cid-j7pv25f6></path> </svg> </div> <h3 class="font-medium text-gray-900 mb-1" data-astro-cid-j7pv25f6>E-Signatures</h3> <p class="text-gray-600" data-astro-cid-j7pv25f6>
Legally binding, audit-tracked, and easy to send.
</p> </div> <div data-astro-cid-j7pv25f6> <div class="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-3" data-astro-cid-j7pv25f6> <svg class="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" data-astro-cid-j7pv25f6> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" data-astro-cid-j7pv25f6></path> </svg> </div> <h3 class="font-medium text-gray-700 mb-1" data-astro-cid-j7pv25f6>AI Assistant</h3> <p class="text-gray-500 text-xs" data-astro-cid-j7pv25f6>Coming soon</p> </div> <div data-astro-cid-j7pv25f6> <div class="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-3" data-astro-cid-j7pv25f6> <svg class="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" data-astro-cid-j7pv25f6> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16l3-1m-3 1l-3-1" data-astro-cid-j7pv25f6></path> </svg> </div> <h3 class="font-medium text-gray-900 mb-1" data-astro-cid-j7pv25f6>Compliance</h3> <p class="text-gray-600" data-astro-cid-j7pv25f6>
GDPR, SOC2, and legal-grade data protection.
</p> </div> </div> </div> </section> <!-- Core Features --> <section class="px-6 py-20 max-w-4xl mx-auto" data-astro-cid-j7pv25f6> <div class="text-center mb-16" data-astro-cid-j7pv25f6> <h2 class="text-3xl sm:text-4xl font-medium text-gray-900" data-astro-cid-j7pv25f6>
Built for legal clarity
</h2> <p class="mt-4 text-lg text-gray-600" data-astro-cid-j7pv25f6>
Everything you need — nothing you don’t.
</p> </div> <div class="space-y-12" data-astro-cid-j7pv25f6> ${[
    {
      title: "Real-time Collaboration",
      desc: "Edit contracts together with live cursors, comments, and change tracking. No more emailing PDFs back and forth.",
      icon: "M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
    },
    {
      title: "Secure E-Signatures",
      desc: "Send, sign, and track documents with legally compliant e-signatures and full audit trails.",
      icon: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
    },
    {
      title: "Document Dashboard",
      desc: "See all your contracts at a glance \u2014 signed, pending, or in draft \u2014 with smart filters and status labels.",
      icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
    }
  ].map(({ title, desc, icon }) => renderTemplate`<div class="flex flex-col sm:flex-row gap-6 items-start animate-fade-in" data-astro-cid-j7pv25f6> <div class="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0" data-astro-cid-j7pv25f6> <svg class="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" data-astro-cid-j7pv25f6> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"${addAttribute(icon, "d")} data-astro-cid-j7pv25f6></path> </svg> </div> <div data-astro-cid-j7pv25f6> <h3 class="text-xl font-medium text-gray-900 mb-2" data-astro-cid-j7pv25f6>${title}</h3> <p class="text-gray-600" data-astro-cid-j7pv25f6>${desc}</p> </div> </div>`)} </div> </section> <!-- Product Preview (Clean Device Frame) --> <section class="px-6 py-20 max-w-3xl mx-auto" data-astro-cid-j7pv25f6> <div class="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm" data-astro-cid-j7pv25f6> <div class="bg-gray-50 px-4 py-2 border-b border-gray-200 text-xs text-gray-600 flex items-center gap-1" data-astro-cid-j7pv25f6> <div class="w-2 h-2 bg-red-400 rounded-full" data-astro-cid-j7pv25f6></div> <div class="w-2 h-2 bg-yellow-400 rounded-full" data-astro-cid-j7pv25f6></div> <div class="w-2 h-2 bg-green-400 rounded-full" data-astro-cid-j7pv25f6></div> <span class="ml-2" data-astro-cid-j7pv25f6>dashboard.lexa.pk</span> </div> <div class="p-6 bg-gray-50" data-astro-cid-j7pv25f6> <h3 class="font-medium text-gray-900 mb-4" data-astro-cid-j7pv25f6>Your Documents</h3> <div class="space-y-3" data-astro-cid-j7pv25f6> <div class="bg-white p-3 rounded text-sm border" data-astro-cid-j7pv25f6> <div class="flex justify-between" data-astro-cid-j7pv25f6> <span data-astro-cid-j7pv25f6>Client NDA – Final</span> <span class="text-green-700 bg-green-100 px-2 py-0.5 rounded text-xs" data-astro-cid-j7pv25f6>Signed</span> </div> </div> <div class="bg-white p-3 rounded text-sm border" data-astro-cid-j7pv25f6> <div class="flex justify-between" data-astro-cid-j7pv25f6> <span data-astro-cid-j7pv25f6>Service Agreement v3</span> <span class="text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded text-xs" data-astro-cid-j7pv25f6>Pending</span> </div> </div> <div class="bg-white p-3 rounded text-sm border" data-astro-cid-j7pv25f6> <div class="flex justify-between" data-astro-cid-j7pv25f6> <span data-astro-cid-j7pv25f6>Employment Contract</span> <span class="text-gray-600 bg-gray-100 px-2 py-0.5 rounded text-xs" data-astro-cid-j7pv25f6>Draft</span> </div> </div> </div> </div> </div> <p class="mt-4 text-center text-sm text-gray-500" data-astro-cid-j7pv25f6>
Simple. Secure. Built for legal work.
</p> </section> <!-- Trust & Compliance --> <section class="px-6 py-16 max-w-4xl mx-auto text-center" data-astro-cid-j7pv25f6> <h2 class="text-2xl font-medium text-gray-900 mb-4" data-astro-cid-j7pv25f6>Trusted with your data</h2> <p class="text-gray-600 mb-8 max-w-xl mx-auto" data-astro-cid-j7pv25f6>
Enterprise-grade security, without the enterprise complexity.
</p> <div class="flex flex-wrap justify-center gap-8 text-sm" data-astro-cid-j7pv25f6> ${[
    {
      name: "SSL Encrypted",
      icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
    },
    {
      name: "SOC2 Compliant",
      icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    },
    {
      name: "GDPR Ready",
      icon: "M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    },
    {
      name: "Legal-Grade",
      icon: "M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16l3-1m-3 1l-3-1"
    }
  ].map(({ name, icon }) => renderTemplate`<div class="flex items-center gap-2 text-gray-700" data-astro-cid-j7pv25f6> <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" data-astro-cid-j7pv25f6> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"${addAttribute(icon, "d")} data-astro-cid-j7pv25f6></path> </svg> <span data-astro-cid-j7pv25f6>${name}</span> </div>`)} </div> </section> <!-- Testimonials --> <section class="px-6 py-16 max-w-4xl mx-auto" data-astro-cid-j7pv25f6> <div class="text-center mb-12" data-astro-cid-j7pv25f6> <h2 class="text-2xl font-medium text-gray-900" data-astro-cid-j7pv25f6>
Used by legal teams across Pakistan
</h2> </div> <div class="grid gap-6 sm:grid-cols-1 md:grid-cols-3" data-astro-cid-j7pv25f6> ${[
    {
      name: "Ahmed Ali",
      role: "Senior Partner, Ali & Associates",
      quote: "Reduced contract turnaround from days to hours."
    },
    {
      name: "Sana Khan",
      role: "Legal Counsel, Karachi Tech",
      quote: "Perfect for distributed teams. So much simpler than legacy tools."
    },
    {
      name: "Muhammad Hassan",
      role: "Head of Legal, IBG",
      quote: "Enterprise security with the usability we actually want."
    }
  ].map(({ name, role, quote }) => renderTemplate`<blockquote class="text-sm text-gray-700 border-l-2 border-gray-200 pl-4 italic" data-astro-cid-j7pv25f6>
“${quote}”
<footer class="mt-3" data-astro-cid-j7pv25f6> <strong class="block text-gray-900" data-astro-cid-j7pv25f6>${name}</strong> <span class="text-gray-600" data-astro-cid-j7pv25f6>${role}</span> </footer> </blockquote>`)} </div> </section> <!-- Final CTA --> <section class="px-6 py-24 text-center" data-astro-cid-j7pv25f6> <div class="max-w-3xl mx-auto" data-astro-cid-j7pv25f6> <h2 class="text-3xl sm:text-4xl font-medium text-gray-900 mb-6" data-astro-cid-j7pv25f6>
Start drafting smarter today.
</h2> <p class="text-lg text-gray-600 mb-8" data-astro-cid-j7pv25f6>
Join hundreds of legal professionals using Lexa to simplify their workflow.
</p> <div class="flex flex-col sm:flex-row gap-4 justify-center" data-astro-cid-j7pv25f6> <a href="/dashboard" class="px-6 py-3 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 min-w-36" data-astro-cid-j7pv25f6>
Get Started Free
</a> <a href="#" class="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 min-w-36" data-astro-cid-j7pv25f6>
Book a Demo
</a> </div> <p class="mt-6 text-sm text-gray-500" data-astro-cid-j7pv25f6>
Free plan • No credit card • 2-minute setup
</p> </div> </section> </main> </div> ` })}`;
}, "C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/index.astro", void 0);

const $$file = "C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/index.astro";
const $$url = "";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
	__proto__: null,
	default: $$Index,
	file: $$file,
	url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
