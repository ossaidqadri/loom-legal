import { e as createComponent, k as renderComponent, r as renderTemplate, m as maybeRenderHead } from '../chunks/astro/server_IaJ2Mtfa.mjs';
import 'kleur/colors';
import { B as Badge, $ as $$DashboardLayout } from '../chunks/DashboardLayout_wdPe-rix.mjs';
import { jsxs, jsx } from 'react/jsx-runtime';
import { useState } from 'react';
import { IconSearch, IconFilter, IconFileText, IconCalendar, IconDownload } from '@tabler/icons-react';
import { B as Button } from '../chunks/button_BsnSGHYh.mjs';
import { C as Card, a as CardHeader, b as CardTitle, d as CardAction, c as CardContent } from '../chunks/card_DTxcAeZE.mjs';
import { I as Input } from '../chunks/input_BTpCnDSz.mjs';
import { S as Select, a as SelectTrigger, b as SelectValue, c as SelectContent, d as SelectItem } from '../chunks/select_DyUi-VOl.mjs';
import { formatDistanceToNow } from 'date-fns';
export { renderers } from '../renderers.mjs';

const mockJudgments = [
  {
    id: "1",
    title: "Federation of Pakistan v. Molvi Tamizuddin Khan",
    court: "Supreme Court of Pakistan",
    caseNumber: "PLD 1955 FC 240",
    judge: "Chief Justice Muhammad Munir",
    date: "1955-03-21",
    category: "Constitutional Law",
    summary: "Landmark constitutional case regarding dissolution of Constituent Assembly and doctrine of necessity.",
    tags: ["Constitutional", "Dissolution", "Assembly", "Necessity"],
    pageCount: 72,
    fileSize: "3.8 MB"
  },
  {
    id: "2",
    title: "State v. Dosso",
    court: "Supreme Court of Pakistan",
    caseNumber: "PLD 1958 SC 533",
    judge: "Chief Justice Muhammad Munir",
    date: "1958-10-07",
    category: "Constitutional Law",
    summary: "Revolutionary legality and validation of martial law through doctrine of necessity.",
    tags: ["Martial Law", "Revolutionary Legality", "Necessity", "Validation"],
    pageCount: 45,
    fileSize: "2.4 MB"
  },
  {
    id: "3",
    title: "Asma Jilani v. Government of Punjab",
    court: "Supreme Court of Pakistan",
    caseNumber: "PLD 1972 SC 139",
    judge: "Justice Hamoodur Rahman",
    date: "1972-04-03",
    category: "Constitutional Law",
    summary: "Rejection of doctrine of necessity and restoration of constitutional supremacy.",
    tags: ["Constitutional Supremacy", "Doctrine of Necessity", "Fundamental Rights"],
    pageCount: 68,
    fileSize: "3.2 MB"
  },
  {
    id: "4",
    title: "Zafar Ali Shah v. General Pervez Musharraf",
    court: "Supreme Court of Pakistan",
    caseNumber: "PLD 2000 SC 869",
    judge: "Chief Justice Saeeduzzaman Siddiqui",
    date: "2000-05-12",
    category: "Constitutional Law",
    summary: "Constitutional validation of 1999 military coup and provisional constitutional order.",
    tags: ["Military Coup", "PCO", "Constitutional Validation", "Emergency"],
    pageCount: 89,
    fileSize: "4.1 MB"
  },
  {
    id: "5",
    title: "Muhammad Nawaz Sharif v. President of Pakistan",
    court: "Supreme Court of Pakistan",
    caseNumber: "PLD 1993 SC 473",
    judge: "Chief Justice Nasim Hasan Shah",
    date: "1993-05-26",
    category: "Constitutional Law",
    summary: "Prime Minister's dismissal case and powers of President under Article 58(2)(b).",
    tags: ["Presidential Powers", "Dismissal", "Article 58", "Parliamentary"],
    pageCount: 156,
    fileSize: "6.2 MB"
  },
  {
    id: "6",
    title: "Al-Jehad Trust v. Federation of Pakistan",
    court: "Supreme Court of Pakistan",
    caseNumber: "PLD 1996 SC 324",
    judge: "Chief Justice Sajjad Ali Shah",
    date: "1996-11-18",
    category: "Constitutional Law",
    summary: "Judicial independence and contempt of court proceedings against government officials.",
    tags: ["Judicial Independence", "Contempt", "Government Officials", "Separation"],
    pageCount: 201,
    fileSize: "7.8 MB"
  },
  {
    id: "7",
    title: "Lawyers Movement Case (Iftikhar Muhammad Chaudhry)",
    court: "Supreme Court of Pakistan",
    caseNumber: "Constitution Petition No. 21 of 2007",
    judge: "Justice Iftikhar Muhammad Chaudhry",
    date: "2007-07-20",
    category: "Constitutional Law",
    summary: "Chief Justice's reference case and restoration of judiciary movement.",
    tags: ["Chief Justice", "Reference", "Judicial Independence", "Lawyers Movement"],
    pageCount: 324,
    fileSize: "12.1 MB"
  },
  {
    id: "8",
    title: "Suo Motu Case No. 1 of 2005 (Missing Persons)",
    court: "Supreme Court of Pakistan",
    caseNumber: "SMC No. 1 of 2005",
    judge: "Chief Justice Iftikhar Muhammad Chaudhry",
    date: "2005-12-14",
    category: "Human Rights",
    summary: "Landmark case on enforced disappearances and missing persons in Pakistan.",
    tags: ["Missing Persons", "Enforced Disappearance", "Human Rights", "Suo Motu"],
    pageCount: 478,
    fileSize: "18.3 MB"
  },
  {
    id: "9",
    title: "Mehram Ali v. Federation of Pakistan",
    court: "Supreme Court of Pakistan",
    caseNumber: "PLD 1998 SC 1445",
    judge: "Chief Justice Ajmal Mian",
    date: "1998-09-15",
    category: "Criminal Law",
    summary: "Death penalty and Islamic provisions in Pakistan Penal Code interpretation.",
    tags: ["Death Penalty", "Islamic Law", "Penal Code", "Qisas"],
    pageCount: 67,
    fileSize: "3.4 MB"
  },
  {
    id: "10",
    title: "Benazir Bhutto v. Federation of Pakistan",
    court: "Supreme Court of Pakistan",
    caseNumber: "PLD 1989 SC 66",
    judge: "Chief Justice Muhammad Haleem",
    date: "1989-02-08",
    category: "Constitutional Law",
    summary: "Constitutional interpretation regarding women's eligibility as Prime Minister in Islamic state.",
    tags: ["Women Rights", "Prime Minister", "Islamic State", "Constitutional"],
    pageCount: 89,
    fileSize: "4.2 MB"
  },
  {
    id: "11",
    title: "Hakim Khan v. Government of Pakistan",
    court: "Supreme Court of Pakistan",
    caseNumber: "PLD 1992 SC 595",
    judge: "Justice Shafiur Rahman",
    date: "1992-08-11",
    category: "Administrative Law",
    summary: "Service law and government employees' fundamental rights in dismissal proceedings.",
    tags: ["Service Law", "Government Employees", "Dismissal", "Fundamental Rights"],
    pageCount: 43,
    fileSize: "2.1 MB"
  },
  {
    id: "12",
    title: "Darshan Masih v. State",
    court: "Supreme Court of Pakistan",
    caseNumber: "PLD 1990 SC 513",
    judge: "Chief Justice Afzal Zullah",
    date: "1990-06-30",
    category: "Criminal Law",
    summary: "Blasphemy law application and religious minorities' protection under Pakistani law.",
    tags: ["Blasphemy Law", "Religious Minorities", "Protection", "Criminal"],
    pageCount: 78,
    fileSize: "3.7 MB"
  }
];
function JudgmentsView() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const categories = ["all", "Contract Law", "Criminal Law", "Tax Law", "IP Law", "Administrative Law", "Employment Law"];
  const filteredJudgments = mockJudgments.filter((judgment) => {
    const matchesSearch = judgment.title.toLowerCase().includes(searchTerm.toLowerCase()) || judgment.court.toLowerCase().includes(searchTerm.toLowerCase()) || judgment.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === "all" || judgment.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    switch (sortBy) {
      case "date":
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      case "title":
        return a.title.localeCompare(b.title);
      case "court":
        return a.court.localeCompare(b.court);
      default:
        return 0;
    }
  });
  const handleDownload = (judgment) => {
    console.log(`Downloading: ${judgment.title}`);
    const link = document.createElement("a");
    link.href = "#";
    link.download = `${judgment.caseNumber}-${judgment.title.replace(/[^a-zA-Z0-9]/g, "-")}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  return /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between", children: [
      /* @__PURE__ */ jsxs("div", { className: "relative flex-1 max-w-md", children: [
        /* @__PURE__ */ jsx(IconSearch, { className: "absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" }),
        /* @__PURE__ */ jsx(
          Input,
          {
            placeholder: "Search judgments...",
            value: searchTerm,
            onChange: (e) => setSearchTerm(e.target.value),
            className: "pl-10"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ jsxs(Select, { value: selectedCategory, onValueChange: setSelectedCategory, children: [
          /* @__PURE__ */ jsxs(SelectTrigger, { className: "w-48", children: [
            /* @__PURE__ */ jsx(IconFilter, { className: "w-4 h-4 mr-2" }),
            /* @__PURE__ */ jsx(SelectValue, { placeholder: "Filter by category" })
          ] }),
          /* @__PURE__ */ jsx(SelectContent, { children: categories.map((category) => /* @__PURE__ */ jsx(SelectItem, { value: category, children: category === "all" ? "All Categories" : category }, category)) })
        ] }),
        /* @__PURE__ */ jsxs(Select, { value: sortBy, onValueChange: setSortBy, children: [
          /* @__PURE__ */ jsx(SelectTrigger, { className: "w-40", children: /* @__PURE__ */ jsx(SelectValue, { placeholder: "Sort by" }) }),
          /* @__PURE__ */ jsxs(SelectContent, { children: [
            /* @__PURE__ */ jsx(SelectItem, { value: "date", children: "Date" }),
            /* @__PURE__ */ jsx(SelectItem, { value: "title", children: "Title" }),
            /* @__PURE__ */ jsx(SelectItem, { value: "court", children: "Court" })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "text-sm text-muted-foreground", children: [
      "Showing ",
      filteredJudgments.length,
      " of ",
      mockJudgments.length,
      " judgments"
    ] }),
    /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: filteredJudgments.map((judgment) => /* @__PURE__ */ jsxs(Card, { className: "h-full", children: [
      /* @__PURE__ */ jsxs(CardHeader, { children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3", children: [
          /* @__PURE__ */ jsx("div", { className: "flex-shrink-0 w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center", children: /* @__PURE__ */ jsx(IconFileText, { className: "w-5 h-5 text-primary" }) }),
          /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
            /* @__PURE__ */ jsx(CardTitle, { className: "text-base line-clamp-2 leading-tight", children: judgment.title }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 mt-2 text-sm text-muted-foreground", children: [
              /* @__PURE__ */ jsx(IconCalendar, { className: "w-3 h-3" }),
              /* @__PURE__ */ jsx("span", { children: formatDistanceToNow(new Date(judgment.date), { addSuffix: true }) })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx(CardAction, { children: /* @__PURE__ */ jsx(
          Button,
          {
            variant: "ghost",
            size: "sm",
            onClick: () => handleDownload(judgment),
            className: "text-muted-foreground hover:text-foreground",
            children: /* @__PURE__ */ jsx(IconDownload, { className: "w-4 h-4" })
          }
        ) })
      ] }),
      /* @__PURE__ */ jsxs(CardContent, { className: "space-y-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsx("div", { className: "text-sm", children: /* @__PURE__ */ jsx("span", { className: "font-medium", children: judgment.court }) }),
          /* @__PURE__ */ jsxs("div", { className: "text-sm text-muted-foreground", children: [
            "Case No: ",
            judgment.caseNumber
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "text-sm text-muted-foreground", children: [
            "Judge: ",
            judgment.judge
          ] })
        ] }),
        /* @__PURE__ */ jsx(Badge, { variant: "secondary", className: "text-xs", children: judgment.category }),
        /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground line-clamp-3", children: judgment.summary }),
        /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-1", children: [
          judgment.tags.slice(0, 3).map((tag) => /* @__PURE__ */ jsx(Badge, { variant: "outline", className: "text-xs", children: tag }, tag)),
          judgment.tags.length > 3 && /* @__PURE__ */ jsxs(Badge, { variant: "outline", className: "text-xs", children: [
            "+",
            judgment.tags.length - 3
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center pt-2 border-t text-xs text-muted-foreground", children: [
          /* @__PURE__ */ jsxs("span", { children: [
            judgment.pageCount,
            " pages"
          ] }),
          /* @__PURE__ */ jsx("span", { children: judgment.fileSize })
        ] }),
        /* @__PURE__ */ jsxs(
          Button,
          {
            className: "w-full",
            onClick: () => handleDownload(judgment),
            children: [
              /* @__PURE__ */ jsx(IconDownload, { className: "w-4 h-4 mr-2" }),
              "Download PDF"
            ]
          }
        )
      ] })
    ] }, judgment.id)) }),
    filteredJudgments.length === 0 && /* @__PURE__ */ jsxs("div", { className: "text-center py-12", children: [
      /* @__PURE__ */ jsx(IconFileText, { className: "w-12 h-12 text-muted-foreground mx-auto mb-4" }),
      /* @__PURE__ */ jsx("h3", { className: "text-lg font-medium text-foreground mb-2", children: "No judgments found" }),
      /* @__PURE__ */ jsx("p", { className: "text-muted-foreground", children: "Try adjusting your search terms or filters to find what you're looking for." })
    ] })
  ] });
}

const $$Judgments = createComponent(($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "DashboardLayout", $$DashboardLayout, { "title": "Judgments Library" }, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="p-6"> <div class="mb-6"> <h1 class="text-2xl font-bold text-foreground">Judgments Library</h1> <p class="text-muted-foreground mt-1">
Browse and download legal judgments and court decisions.
</p> </div> ${renderComponent($$result2, "JudgmentsView", JudgmentsView, { "client:load": true, "client:component-hydration": "load", "client:component-path": "@/components/dashboard/judgments-view", "client:component-export": "default" })} </div> ` })}`;
}, "D:/work/lexa-history-reset/web/src/pages/judgments.astro", void 0);

const $$file = "D:/work/lexa-history-reset/web/src/pages/judgments.astro";
const $$url = "/judgments";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Judgments,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
