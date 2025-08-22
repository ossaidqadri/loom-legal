import { useState, useEffect } from "react";
import { IconDownload, IconFileText, IconFilter, IconCalendar, IconScale, IconGridDots, IconList, IconTable, IconEye, IconX, IconAdjustmentsHorizontal, IconShare, IconTrash, IconSearch } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ContentGrid } from "@/components/ui/content-grid";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useSearchFilter } from "@/hooks/use-search-filter";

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

const classifications = ["All Classifications", "Constitutional Law", "Criminal Law", "Human Rights", "Administrative Law", "Civil Law"];
const categories = ["All Categories", "Supreme Court", "High Court", "Federal Court", "Appellate Court", "Civil Court"];

export default function JudgmentsView() {
  const [selectedClassification, setSelectedClassification] = useState("All Classifications");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [sortBy, setSortBy] = useState("date-desc");
  const [viewMode, setViewMode] = useState<"grid" | "table" | "list">("grid");
  
  // Advanced filter state
  const [selectedClassifications, setSelectedClassifications] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [yearRange, setYearRange] = useState({ from: "", to: "" });
  const [advancedFiltersOpen, setAdvancedFiltersOpen] = useState(false);
  
  // Loading state
  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  
  // Error state
  const [error, setError] = useState<string | null>(null);
  
  // Mobile filter sheet state
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  
  // Bulk operations state
  const [selectedJudgments, setSelectedJudgments] = useState<string[]>([]);

  // Simulate loading data with potential errors
  useEffect(() => {
    const progressTimer = setInterval(() => {
      setLoadingProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressTimer);
          return 100;
        }
        return prev + 10;
      });
    }, 150);

    const timer = setTimeout(() => {
      // Simulate random error (5% chance)
      if (Math.random() < 0.05) {
        setError("Failed to load judgments. Please try again.");
        setIsLoading(false);
      } else {
        setError(null);
        setIsLoading(false);
      }
      clearInterval(progressTimer);
    }, 1500);
    
    return () => {
      clearTimeout(timer);
      clearInterval(progressTimer);
    };
  }, []);

  const sortConfig = {
    key: 'date' as keyof Judgment,
    direction: sortBy.includes('desc') ? 'desc' as const : 'asc' as const,
    type: 'date' as const
  };

  if (sortBy === 'title') {
    sortConfig.key = 'title';
    sortConfig.type = 'string';
    sortConfig.direction = 'asc';
  } else if (sortBy === 'court') {
    sortConfig.key = 'court';
    sortConfig.type = 'string';
    sortConfig.direction = 'asc';
  }

  const [searchTerm, setSearchTerm] = useState("");

  // Enhanced filtering logic
  const filteredJudgments = mockJudgments.filter(judgment => {
    // Search term filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const titleMatch = judgment.title.toLowerCase().includes(searchLower);
      const caseNumberMatch = judgment.caseNumber.toLowerCase().includes(searchLower);
      const courtMatch = judgment.court.toLowerCase().includes(searchLower);
      const tagsMatch = judgment.tags.some(tag => tag.toLowerCase().includes(searchLower));
      if (!titleMatch && !caseNumberMatch && !courtMatch && !tagsMatch) return false;
    }

    // Basic classification filter (using category since judgments don't have classifications)
    if (selectedClassification !== "All Classifications" && judgment.category !== selectedClassification) {
      return false;
    }

    // Basic category filter (using court since judgments categorize by court type)
    if (selectedCategory !== "All Categories" && !judgment.court.includes(selectedCategory.replace("All Categories", "").trim())) {
      return false;
    }

    // Advanced classification filter
    if (selectedClassifications.length > 0 && !selectedClassifications.includes(judgment.category)) {
      return false;
    }

    // Advanced category filter
    if (selectedCategories.length > 0 && !selectedCategories.some(cat => judgment.court.includes(cat))) {
      return false;
    }

    // Year range filter
    const judgmentYear = new Date(judgment.date).getFullYear();
    if (yearRange.from && judgmentYear < parseInt(yearRange.from)) {
      return false;
    }
    if (yearRange.to && judgmentYear > parseInt(yearRange.to)) {
      return false;
    }

    return true;
  }).sort((a, b) => {
    if (sortConfig.type === 'date') {
      const aValue = new Date(a.date).getTime();
      const bValue = new Date(b.date).getTime();
      return sortConfig.direction === 'desc' ? bValue - aValue : aValue - bValue;
    } else {
      const aValue = String(a[sortConfig.key]).toLowerCase();
      const bValue = String(b[sortConfig.key]).toLowerCase();
      if (sortConfig.direction === 'desc') {
        return bValue.localeCompare(aValue);
      } else {
        return aValue.localeCompare(bValue);
      }
    }
  });

  const totalCount = mockJudgments.length;
  const filteredCount = filteredJudgments.length;

  const handleDownload = (judgment: Judgment) => {
    try {
      console.log(`Downloading: ${judgment.title}`);
      const link = document.createElement('a');
      link.href = '#';
      link.download = `${judgment.caseNumber.replace(/[^a-zA-Z0-9]/g, '-')}-${judgment.title.replace(/[^a-zA-Z0-9]/g, '-')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      setError(`Failed to download ${judgment.title}. Please try again.`);
      console.error('Download error:', error);
    }
  };

  const handleBulkDownload = () => {
    try {
      console.log(`Bulk downloading ${selectedJudgments.length} judgments`);
      selectedJudgments.forEach(id => {
        const judgment = mockJudgments.find(s => s.id === id);
        if (judgment) {
          handleDownload(judgment);
        }
      });
      setSelectedJudgments([]);
    } catch (error) {
      setError("Failed to download selected judgments. Please try again.");
      console.error('Bulk download error:', error);
    }
  };

  const handleBulkExport = () => {
    try {
      console.log(`Exporting ${selectedJudgments.length} judgments to list`);
      const selectedData = mockJudgments.filter(s => selectedJudgments.includes(s.id));
      const csvContent = selectedData.map(s => 
        `"${s.title}","${s.caseNumber}","${s.court}","${s.category}","${s.date}","${s.fileSize}"`
      ).join('\n');
      const csvHeader = 'Title,Case Number,Court,Category,Date,File Size\n';
      const csvData = csvHeader + csvContent;
      
      const blob = new Blob([csvData], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'selected-judgments.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      setSelectedJudgments([]);
    } catch (error) {
      setError("Failed to export selected judgments. Please try again.");
      console.error('Export error:', error);
    }
  };

  const toggleJudgmentSelection = (judgmentId: string) => {
    setSelectedJudgments(prev => 
      prev.includes(judgmentId) 
        ? prev.filter(id => id !== judgmentId)
        : [...prev, judgmentId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedJudgments.length === filteredJudgments.length) {
      setSelectedJudgments([]);
    } else {
      setSelectedJudgments(filteredJudgments.map(s => s.id));
    }
  };

  const retryLoading = () => {
    setError(null);
    setIsLoading(true);
    setLoadingProgress(0);
    
    const progressTimer = setInterval(() => {
      setLoadingProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressTimer);
          return 100;
        }
        return prev + 10;
      });
    }, 150);

    // Re-trigger the useEffect
    setTimeout(() => {
      if (Math.random() < 0.05) {
        setError("Failed to load judgments. Please try again.");
        setIsLoading(false);
      } else {
        setError(null);
        setIsLoading(false);
      }
      clearInterval(progressTimer);
    }, 1500);
  };

  const getCategoryVariant = (category: string): "default" | "secondary" | "destructive" | "outline" => {
    const variants = {
      "Constitutional Law": "default" as const,
      "Criminal Law": "destructive" as const,
      "Human Rights": "secondary" as const,
      "Administrative Law": "outline" as const,
      "Civil Law": "secondary" as const
    };
    return variants[category as keyof typeof variants] || "outline";
  };

  const clearAdvancedFilters = () => {
    setSelectedClassifications([]);
    setSelectedCategories([]);
    setYearRange({ from: "", to: "" });
  };

  const hasAdvancedFilters = selectedClassifications.length > 0 || selectedCategories.length > 0 || yearRange.from || yearRange.to;

  const AdvancedFilters = () => (
    <Popover open={advancedFiltersOpen} onOpenChange={setAdvancedFiltersOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className={`hidden lg:flex ${hasAdvancedFilters ? "border-primary" : ""}`}>
          <IconAdjustmentsHorizontal className="w-4 h-4 mr-2" />
          Advanced Filters
          {hasAdvancedFilters && <div className="w-2 h-2 bg-primary rounded-full ml-2" />}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Advanced Filters</h4>
            {hasAdvancedFilters && (
              <Button variant="ghost" size="sm" onClick={clearAdvancedFilters}>
                <IconX className="w-4 h-4" />
                Clear
              </Button>
            )}
          </div>
          
          <div>
            <h5 className="font-medium mb-2">Year Range</h5>
            <div className="flex gap-2">
              <Input
                placeholder="From"
                type="number"
                value={yearRange.from}
                onChange={(e) => setYearRange(prev => ({ ...prev, from: e.target.value }))}
                className="h-9"
              />
              <Input
                placeholder="To"
                type="number"
                value={yearRange.to}
                onChange={(e) => setYearRange(prev => ({ ...prev, to: e.target.value }))}
                className="h-9"
              />
            </div>
          </div>
          
          <Separator />
          
          <div>
            <h5 className="font-medium mb-2">Legal Areas</h5>
            <ScrollArea className="h-32 w-full">
              <div className="space-y-2 pr-4">
                {classifications.slice(1).map((classification) => (
                  <div key={classification} className="flex items-center space-x-2">
                    <Checkbox 
                      id={`classification-${classification}`}
                      checked={selectedClassifications.includes(classification)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedClassifications(prev => [...prev, classification]);
                        } else {
                          setSelectedClassifications(prev => prev.filter(c => c !== classification));
                        }
                      }}
                    />
                    <label htmlFor={`classification-${classification}`} className="text-sm cursor-pointer" aria-label={`Filter by ${classification}`}>
                      {classification}
                    </label>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
          
          <Separator />
          
          <div>
            <h5 className="font-medium mb-2">Courts</h5>
            <ScrollArea className="h-32 w-full">
              <div className="space-y-2 pr-4">
                {categories.slice(1).map((category) => (
                  <div key={category} className="flex items-center space-x-2">
                    <Checkbox 
                      id={`category-${category}`}
                      checked={selectedCategories.includes(category)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedCategories(prev => [...prev, category]);
                        } else {
                          setSelectedCategories(prev => prev.filter(c => c !== category));
                        }
                      }}
                    />
                    <label htmlFor={`category-${category}`} className="text-sm cursor-pointer" aria-label={`Filter by ${category}`}>
                      {category}
                    </label>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );

  const MobileFilters = () => (
    <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className={`lg:hidden ${hasAdvancedFilters ? "border-primary" : ""}`}>
          <IconFilter className="w-4 h-4 mr-2" />
          Filters
          {hasAdvancedFilters && <div className="w-2 h-2 bg-primary rounded-full ml-2" />}
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80">
        <SheetHeader>
          <SheetTitle>Filter Judgments</SheetTitle>
          {hasAdvancedFilters && (
            <Button variant="outline" size="sm" onClick={clearAdvancedFilters} className="w-fit">
              <IconX className="w-4 h-4 mr-2" />
              Clear All Filters
            </Button>
          )}
        </SheetHeader>
        <div className="space-y-6 mt-6">
          <div>
            <h4 className="font-medium mb-3">Basic Filters</h4>
            <div className="space-y-3">
              <div>
                <label htmlFor="mobile-classification" className="text-sm font-medium mb-2 block">Legal Area</label>
                <Select value={selectedClassification} onValueChange={setSelectedClassification}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select legal area" />
                  </SelectTrigger>
                  <SelectContent>
                    {classifications.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label htmlFor="mobile-category" className="text-sm font-medium mb-2 block">Court Type</label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select court type" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label htmlFor="mobile-sort" className="text-sm font-medium mb-2 block">Sort By</label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select sort option" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date-desc">Newest First</SelectItem>
                    <SelectItem value="date-asc">Oldest First</SelectItem>
                    <SelectItem value="title">Title A-Z</SelectItem>
                    <SelectItem value="court">Court</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          
          <Separator />
          
          <div>
            <h4 className="font-medium mb-3">Advanced Filters</h4>
            <div className="space-y-4">
              <div>
                <h5 className="font-medium mb-2">Year Range</h5>
                <div className="flex gap-2">
                  <Input
                    placeholder="From"
                    type="number"
                    value={yearRange.from}
                    onChange={(e) => setYearRange(prev => ({ ...prev, from: e.target.value }))}
                    className="h-9"
                  />
                  <Input
                    placeholder="To"
                    type="number"
                    value={yearRange.to}
                    onChange={(e) => setYearRange(prev => ({ ...prev, to: e.target.value }))}
                    className="h-9"
                  />
                </div>
              </div>
              
              <div>
                <h5 className="font-medium mb-2">Legal Areas</h5>
                <ScrollArea className="h-32 w-full">
                  <div className="space-y-2 pr-4">
                    {classifications.slice(1).map((classification) => (
                      <div key={classification} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`mobile-classification-${classification}`}
                          checked={selectedClassifications.includes(classification)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedClassifications(prev => [...prev, classification]);
                            } else {
                              setSelectedClassifications(prev => prev.filter(c => c !== classification));
                            }
                          }}
                        />
                        <label htmlFor={`mobile-classification-${classification}`} className="text-sm cursor-pointer" aria-label={`Filter by ${classification}`}>
                          {classification}
                        </label>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
              
              <div>
                <h5 className="font-medium mb-2">Courts</h5>
                <ScrollArea className="h-32 w-full">
                  <div className="space-y-2 pr-4">
                    {categories.slice(1).map((category) => (
                      <div key={category} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`mobile-category-${category}`}
                          checked={selectedCategories.includes(category)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedCategories(prev => [...prev, category]);
                            } else {
                              setSelectedCategories(prev => prev.filter(c => c !== category));
                            }
                          }}
                        />
                        <label htmlFor={`mobile-category-${category}`} className="text-sm cursor-pointer" aria-label={`Filter by ${category}`}>
                          {category}
                        </label>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );

  // Skeleton components for loading states
  const JudgmentCardSkeleton = () => (
    <Card className="h-full">
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="flex justify-between items-start">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-12" />
          </div>
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <div className="space-y-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-2/3" />
          </div>
          <Skeleton className="h-4 w-16" />
          <div className="flex gap-1">
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-14" />
          </div>
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-8 w-full" />
        </div>
      </CardContent>
    </Card>
  );

  const TableRowSkeleton = () => (
    <TableRow>
      <TableCell><Skeleton className="h-4 w-48" /></TableCell>
      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
      <TableCell><Skeleton className="h-6 w-20" /></TableCell>
      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
      <TableCell className="text-right">
        <div className="flex gap-1 justify-end">
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-8" />
        </div>
      </TableCell>
    </TableRow>
  );

  const ListItemSkeleton = () => (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-64" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-24" />
            </div>
            <div className="flex items-center gap-4">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
            <Skeleton className="h-4 w-3/4" />
            <div className="flex gap-1">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-14" />
            </div>
          </div>
          <div className="flex gap-1">
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-8 w-8" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const GridViewSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: 8 }).map((_, i) => (
        <JudgmentCardSkeleton key={i} />
      ))}
    </div>
  );

  const TableViewSkeleton = () => (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Court</TableHead>
            <TableHead>Case Number</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Size</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 8 }).map((_, i) => (
            <TableRowSkeleton key={i} />
          ))}
        </TableBody>
      </Table>
    </div>
  );

  const ListViewSkeleton = () => (
    <div className="space-y-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <ListItemSkeleton key={i} />
      ))}
    </div>
  );

  const JudgmentPreviewDialog = ({ judgment }: { judgment: Judgment }) => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <IconEye className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{judgment.title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="font-medium">Case Number:</span> {judgment.caseNumber}
            </div>
            <div>
              <span className="font-medium">Court:</span> {judgment.court}
            </div>
            <div>
              <span className="font-medium">Judge:</span> {judgment.judge}
            </div>
            <div>
              <span className="font-medium">Date:</span> {new Date(judgment.date).toLocaleDateString()}
            </div>
            <div>
              <span className="font-medium">Category:</span> {judgment.category}
            </div>
            <div>
              <span className="font-medium">File Size:</span> {judgment.fileSize}
            </div>
          </div>
          <Separator />
          {judgment.summary && <p>{judgment.summary}</p>}
          <div className="flex flex-wrap gap-2">
            {judgment.tags.map(tag => (
              <Badge key={tag} variant="outline">{tag}</Badge>
            ))}
          </div>
          <div className="flex gap-2 pt-4">
            <Button onClick={() => handleDownload(judgment)} className="flex-1">
              <IconDownload className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );

  const GridView = () => (
    <div 
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      role="grid"
      aria-label="Judgments collection"
    >
      {filteredJudgments.map((judgment, index) => (
        <Card 
          key={judgment.id} 
          className="h-full flex flex-col rounded-md hover:rounded-xl hover:shadow-lg duration-150 focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2"
          role="gridcell"
          tabIndex={0}
          aria-labelledby={`judgment-title-${judgment.id}`}
          aria-describedby={`judgment-details-${judgment.id}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleDownload(judgment);
            }
          }}
        >
          <CardContent className="p-4 flex-1 flex flex-col">
            {/* Header with Checkbox and Category Badge */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <Checkbox 
                  id={`select-${judgment.id}`}
                  checked={selectedJudgments.includes(judgment.id)}
                  onCheckedChange={() => toggleJudgmentSelection(judgment.id)}
                  aria-label={`Select ${judgment.title}`}
                />
                <Badge 
                  variant={getCategoryVariant(judgment.category)}
                  className="text-xs font-medium"
                  aria-label={`Category: ${judgment.category}`}
                >
                  {judgment.category}
                </Badge>
              </div>
              <div className="flex items-center gap-1">
                <JudgmentPreviewDialog judgment={judgment} />
                <div className="flex items-center text-xs text-muted-foreground">
                  <IconCalendar className="w-3 h-3 mr-1" aria-hidden="true" />
                  <span aria-label={`Date: ${new Date(judgment.date).getFullYear()}`}>{new Date(judgment.date).getFullYear()}</span>
                </div>
              </div>
            </div>

            {/* Title */}
            <h3 
              id={`judgment-title-${judgment.id}`}
              className="font-semibold text-sm text-foreground mb-2 line-clamp-3 leading-tight flex-1"
            >
              {judgment.title}
            </h3>

            {/* Case Information */}
            <div className="space-y-1 mb-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <IconScale className="w-3 h-3" />
                <span>{judgment.court}</span>
              </div>
              <div>
                Case No: {judgment.caseNumber}
              </div>
              <div>
                Judge: {judgment.judge}
              </div>
            </div>

            {/* Summary */}
            {judgment.summary && (
              <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                {judgment.summary}
              </p>
            )}

            {/* Tags */}
            <div className="flex flex-wrap gap-1 mb-3">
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

            {/* File Info */}
            <div className="text-xs text-muted-foreground mb-4">
              {judgment.pageCount} pages • {judgment.fileSize}
            </div>

            {/* Download Button */}
            <Button 
              className="w-full text-white"
              onClick={() => handleDownload(judgment)}
              aria-label={`Download ${judgment.title} PDF`}
            >
              <IconDownload className="w-4 h-4 mr-2" aria-hidden="true" />
              Download PDF
            </Button>

            {/* Hidden description for screen readers */}
            <div id={`judgment-details-${judgment.id}`} className="sr-only">
              {judgment.category} case from {judgment.court}, case number {judgment.caseNumber}. 
              Decided on {new Date(judgment.date).toLocaleDateString()}. 
              Judge: {judgment.judge}. File size: {judgment.fileSize}. 
              {judgment.summary && `Summary: ${judgment.summary}. `}
              Tags: {judgment.tags.join(', ')}.
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const TableView = () => (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">
              <Checkbox 
                checked={selectedJudgments.length === filteredJudgments.length}
                onCheckedChange={toggleSelectAll}
                aria-label="Select all judgments"
              />
            </TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Court</TableHead>
            <TableHead>Case Number</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Size</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredJudgments.map((judgment) => (
            <TableRow key={judgment.id}>
              <TableCell>
                <Checkbox 
                  checked={selectedJudgments.includes(judgment.id)}
                  onCheckedChange={() => toggleJudgmentSelection(judgment.id)}
                  aria-label={`Select ${judgment.title}`}
                />
              </TableCell>
              <TableCell className="font-medium max-w-xs">
                <div className="truncate" title={judgment.title}>
                  {judgment.title}
                </div>
              </TableCell>
              <TableCell className="max-w-xs">
                <div className="truncate" title={judgment.court}>
                  {judgment.court}
                </div>
              </TableCell>
              <TableCell>{judgment.caseNumber}</TableCell>
              <TableCell>{new Date(judgment.date).toLocaleDateString()}</TableCell>
              <TableCell>
                <Badge 
                  variant={getCategoryVariant(judgment.category)}
                  className="text-xs"
                >
                  {judgment.category}
                </Badge>
              </TableCell>
              <TableCell>{judgment.fileSize}</TableCell>
              <TableCell className="text-right">
                <div className="flex gap-1 justify-end">
                  <JudgmentPreviewDialog judgment={judgment} />
                  <Button size="sm" onClick={() => handleDownload(judgment)}>
                    <IconDownload className="w-4 h-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );

  const ListView = () => (
    <div className="space-y-4">
      {filteredJudgments.map((judgment) => (
        <Card key={judgment.id} className="">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3 flex-1">
                <Checkbox 
                  checked={selectedJudgments.includes(judgment.id)}
                  onCheckedChange={() => toggleJudgmentSelection(judgment.id)}
                  aria-label={`Select ${judgment.title}`}
                  className="mt-1"
                />
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-sm">{judgment.title}</h3>
                    <Badge 
                      variant={getCategoryVariant(judgment.category)}
                      className="text-xs"
                    >
                      {judgment.category}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>{judgment.court}</span>
                    <span>{judgment.caseNumber}</span>
                    <span>{new Date(judgment.date).toLocaleDateString()}</span>
                    <span>{judgment.fileSize}</span>
                  </div>
                  {judgment.summary && (
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {judgment.summary}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1">
                    {judgment.tags.slice(0, 5).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {judgment.tags.length > 5 && (
                      <Badge variant="outline" className="text-xs">
                        +{judgment.tags.length - 5}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex gap-1 ml-4">
                <JudgmentPreviewDialog judgment={judgment} />
                <Button size="sm" onClick={() => handleDownload(judgment)}>
                  <IconDownload className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderContent = () => {
    if (error) {
      return (
        <Alert variant="destructive">
          <AlertDescription className="flex items-center justify-between">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={retryLoading}>
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      );
    }

    if (isLoading) {
      return (
        <div className="space-y-6">
          <div className="text-center space-y-4">
            <h3 className="text-lg font-medium">Loading judgments...</h3>
            <div className="max-w-md mx-auto space-y-2">
              <Progress value={loadingProgress} className="w-full" />
              <p className="text-sm text-muted-foreground">{loadingProgress}% loaded</p>
            </div>
          </div>
          {(() => {
            switch (viewMode) {
              case "table":
                return <TableViewSkeleton />;
              case "list":
                return <ListViewSkeleton />;
              default:
                return <GridViewSkeleton />;
            }
          })()}
        </div>
      );
    }

    if (filteredJudgments.length === 0) {
      return (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center text-center py-12">
            <div className="rounded-full bg-muted p-4 mb-4">
              <IconFileText className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No judgments found</h3>
            <p className="text-muted-foreground mb-4 max-w-md">
              Try adjusting your search terms or filters to find what you're looking for.
            </p>
            {(searchTerm || selectedClassification !== "All Classifications" || selectedCategory !== "All Categories" || hasAdvancedFilters) && (
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm("");
                  setSelectedClassification("All Classifications");
                  setSelectedCategory("All Categories");
                  clearAdvancedFilters();
                }}
              >
                Clear all filters
              </Button>
            )}
          </CardContent>
        </Card>
      );
    }

    switch (viewMode) {
      case "table":
        return <TableView />;
      case "list":
        return <ListView />;
      default:
        return <GridView />;
    }
  };

  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* Search and Filter Controls */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="judgment-search" className="sr-only">
              Search judgments
            </label>
            <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              id="judgment-search"
              placeholder="Search by title, case number, court..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              aria-describedby="search-help"
              aria-label={`Search through ${totalCount} judgments by title, case number, court`}
            />
            <span id="search-help" className="sr-only">
              Search through {totalCount} judgments by title, case number, court
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            {/* View Mode Toggle */}
            <ToggleGroup type="single" value={viewMode} onValueChange={(value) => value && setViewMode(value as "grid" | "table" | "list")}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <ToggleGroupItem value="grid" aria-label="Grid view">
                    <IconGridDots className="h-4 w-4" />
                  </ToggleGroupItem>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Grid view</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <ToggleGroupItem value="list" aria-label="List view">
                    <IconList className="h-4 w-4" />
                  </ToggleGroupItem>
                </TooltipTrigger>
                <TooltipContent>
                  <p>List view</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <ToggleGroupItem value="table" aria-label="Table view">
                    <IconTable className="h-4 w-4" />
                  </ToggleGroupItem>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Table view</p>
                </TooltipContent>
              </Tooltip>
            </ToggleGroup>

            {/* Desktop Filters */}
            <div className="hidden lg:flex gap-2 flex-wrap">
              <Select value={selectedClassification} onValueChange={setSelectedClassification}>
                <SelectTrigger className="w-48" aria-label="Filter judgments by legal area">
                  <SelectValue placeholder="Legal Area" />
                </SelectTrigger>
                <SelectContent>
                  {classifications.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48" aria-label="Filter judgments by court type">
                  <SelectValue placeholder="Court Type" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40" aria-label="Sort judgments by different criteria">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date-desc">Newest First</SelectItem>
                  <SelectItem value="date-asc">Oldest First</SelectItem>
                  <SelectItem value="title">Title A-Z</SelectItem>
                  <SelectItem value="court">Court</SelectItem>
                </SelectContent>
              </Select>
              
              <AdvancedFilters />
            </div>

            {/* Mobile Filters */}
            <MobileFilters />
          </div>
        </div>

        {/* Dismissible Error Alert for operation errors */}
        {error && !isLoading && (
          <Alert variant="destructive">
            <AlertDescription className="flex items-center justify-between">
              <span>{error}</span>
              <Button variant="ghost" size="sm" onClick={() => setError(null)}>
                <IconX className="w-4 h-4" />
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Results Summary */}
        <div className="text-sm text-muted-foreground">
          {isLoading ? (
            <Skeleton className="h-4 w-48" />
          ) : (
            `Showing ${filteredCount} of ${totalCount} judgments`
          )}
        </div>

        {/* Bulk Operations Toolbar */}
        {selectedJudgments.length > 0 && (
          <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium">
                  {selectedJudgments.length} judgment(s) selected
                </span>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setSelectedJudgments([])}
                >
                  <IconX className="w-4 h-4 mr-2" />
                  Clear Selection
                </Button>
              </div>
              <div className="flex gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button size="sm" variant="outline" onClick={handleBulkExport}>
                      <IconShare className="w-4 h-4 mr-2" />
                      Export Selected
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Export selected judgments as CSV file</p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button size="sm" onClick={handleBulkDownload}>
                      <IconDownload className="w-4 h-4 mr-2" />
                      Download Selected
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Download all selected judgment PDFs</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          </div>
        )}

        {/* Select All Option */}
        {!isLoading && filteredJudgments.length > 0 && (
          <div className="flex items-center gap-2 text-sm">
            <Checkbox 
              id="select-all"
              checked={selectedJudgments.length === filteredJudgments.length}
              onCheckedChange={toggleSelectAll}
            />
            <label htmlFor="select-all" className="cursor-pointer">
              Select all {filteredJudgments.length} judgments
            </label>
          </div>
        )}

        {/* Content */}
        {renderContent()}
      </div>
    </TooltipProvider>
  );
}