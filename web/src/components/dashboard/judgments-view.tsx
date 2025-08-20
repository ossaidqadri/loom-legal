import { useState } from "react";
import { IconDownload, IconFileText, IconSearch, IconFilter, IconCalendar } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardAction } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDistanceToNow } from "date-fns";

interface Judgment {
  id: string;
  title: string;
  court: string;
  caseNumber: string;
  judge: string;
  date: string;
  category: string;
  summary: string;
  tags: string[];
  pageCount: number;
  fileSize: string;
  downloadUrl?: string;
}

const mockJudgments: Judgment[] = [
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

export default function JudgmentsView() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("date");

  const categories = ["all", "Contract Law", "Criminal Law", "Tax Law", "IP Law", "Administrative Law", "Employment Law"];

  const filteredJudgments = mockJudgments
    .filter(judgment => {
      const matchesSearch = judgment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          judgment.court.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          judgment.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = selectedCategory === "all" || judgment.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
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

  const handleDownload = (judgment: Judgment) => {
    // In a real app, this would trigger the actual download
    console.log(`Downloading: ${judgment.title}`);
    // Simulate download
    const link = document.createElement('a');
    link.href = '#';
    link.download = `${judgment.caseNumber}-${judgment.title.replace(/[^a-zA-Z0-9]/g, '-')}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Search and Filter Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search judgments..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <div className="flex gap-2">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-48">
              <IconFilter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map(category => (
                <SelectItem key={category} value={category}>
                  {category === "all" ? "All Categories" : category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date">Date</SelectItem>
              <SelectItem value="title">Title</SelectItem>
              <SelectItem value="court">Court</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results Summary */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredJudgments.length} of {mockJudgments.length} judgments
      </div>

      {/* Judgments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredJudgments.map((judgment) => (
          <Card key={judgment.id} className="h-full">
            <CardHeader>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <IconFileText className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-base line-clamp-2 leading-tight">
                    {judgment.title}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                    <IconCalendar className="w-3 h-3" />
                    <span>{formatDistanceToNow(new Date(judgment.date), { addSuffix: true })}</span>
                  </div>
                </div>
              </div>
              <CardAction>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDownload(judgment)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <IconDownload className="w-4 h-4" />
                </Button>
              </CardAction>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="text-sm">
                  <span className="font-medium">{judgment.court}</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Case No: {judgment.caseNumber}
                </div>
                <div className="text-sm text-muted-foreground">
                  Judge: {judgment.judge}
                </div>
              </div>

              <Badge variant="secondary" className="text-xs">
                {judgment.category}
              </Badge>

              <p className="text-sm text-muted-foreground line-clamp-3">
                {judgment.summary}
              </p>

              <div className="flex flex-wrap gap-1">
                {judgment.tags.slice(0, 3).map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
                {judgment.tags.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{judgment.tags.length - 3}
                  </Badge>
                )}
              </div>

              <div className="flex justify-between items-center pt-2 border-t text-xs text-muted-foreground">
                <span>{judgment.pageCount} pages</span>
                <span>{judgment.fileSize}</span>
              </div>

              <Button 
                className="w-full"
                onClick={() => handleDownload(judgment)}
              >
                <IconDownload className="w-4 h-4 mr-2" />
                Download PDF
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredJudgments.length === 0 && (
        <div className="text-center py-12">
          <IconFileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No judgments found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search terms or filters to find what you're looking for.
          </p>
        </div>
      )}
    </div>
  );
}