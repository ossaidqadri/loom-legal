import { useState, useEffect } from "react";
import { IconDownload, IconBook, IconFilter, IconCalendar, IconScale, IconGridDots, IconList, IconTable, IconEye, IconX, IconAdjustmentsHorizontal, IconShare, IconTrash, IconSearch } from "@tabler/icons-react";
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

interface Statute {
  id: string;
  title: string;
  classification: string;
  actNumber: string;
  year: number;
  promulgationDate: string;
  category: string;
  description?: string;
  tags: string[];
  fileSize: string;
  downloadUrl?: string;
}

const mockStatutes: Statute[] = [
  {
    id: "1",
    title: "Abandoned Properties (Management) Act",
    classification: "Civil Laws",
    actNumber: "XX of 1975",
    year: 1975,
    promulgationDate: "February 17 1975",
    category: "Property Law",
    description: "Comprehensive legislation governing the management and disposal of abandoned properties.",
    tags: ["Property", "Management", "Civil"],
    fileSize: "1.2 MB"
  },
  {
    id: "2", 
    title: "Abolition of the Discretionary Quotas in Housing Schemes Act",
    classification: "General Laws",
    actNumber: "XXI of 2013",
    year: 2013,
    promulgationDate: "April 29 2013",
    category: "Housing Law",
    description: "Act to eliminate discretionary quotas in public housing allocation schemes.",
    tags: ["Housing", "Public Policy", "Quotas"],
    fileSize: "0.8 MB"
  },
  {
    id: "3",
    title: "Abolition of the Punishment of Whipping Act",
    classification: "Criminal Laws",
    actNumber: "VII of 1996",
    year: 1996,
    promulgationDate: "December 01 1996",
    category: "Criminal Law",
    description: "Legislation abolishing corporal punishment in the criminal justice system.",
    tags: ["Criminal", "Punishment", "Reform"],
    fileSize: "0.5 MB"
  },
  {
    id: "4",
    title: "Acceding State (Property) Order",
    classification: "General Laws",
    actNumber: "12 of 1961",
    year: 1961,
    promulgationDate: "August 22 1961",
    category: "Constitutional Law",
    description: "Order governing property rights during state accession processes.",
    tags: ["Constitutional", "Property", "State"],
    fileSize: "0.9 MB"
  },
  {
    id: "5",
    title: "Access to the Media (Deaf) Persons Act",
    classification: "General Laws",
    actNumber: "XL of 2022",
    year: 2022,
    promulgationDate: "December 30 2022",
    category: "Disability Rights",
    description: "Ensuring media accessibility for deaf and hearing-impaired individuals.",
    tags: ["Disability", "Media", "Accessibility"],
    fileSize: "1.1 MB"
  },
  {
    id: "6",
    title: "Acting as Agents of Moallims (Prohibition) Ordinance",
    classification: "Civil Laws",
    actNumber: "L of 1980",
    year: 1980,
    promulgationDate: "September 29 1980",
    category: "Professional Regulation",
    description: "Regulating professional conduct in educational and religious instruction.",
    tags: ["Professional", "Education", "Regulation"],
    fileSize: "0.7 MB"
  },
  {
    id: "7",
    title: "Administrator General's Act",
    classification: "General Laws",
    actNumber: "III of 1913",
    year: 1913,
    promulgationDate: "February 27 1913",
    category: "Administrative Law",
    description: "Establishing the office and powers of the Administrator General.",
    tags: ["Administrative", "Estate", "Government"],
    fileSize: "1.5 MB"
  },
  {
    id: "8",
    title: "Admiralty Jurisdiction of High Courts Ordinance",
    classification: "Departmental Laws",
    actNumber: "XLII of 1980",
    year: 1980,
    promulgationDate: "September 02 1980",
    category: "Maritime Law",
    description: "Defining admiralty jurisdiction and maritime legal procedures.",
    tags: ["Maritime", "Jurisdiction", "Courts"],
    fileSize: "1.3 MB"
  },
  {
    id: "9",
    title: "Agha Khan University Examination Board Ordinance",
    classification: "General Laws",
    actNumber: "CXIV of 2002",
    year: 2002,
    promulgationDate: "June 06 2002",
    category: "Education Law",
    description: "Establishing examination standards and procedures for AKU.",
    tags: ["Education", "University", "Examination"],
    fileSize: "0.9 MB"
  },
  {
    id: "10",
    title: "Agricultural Census Act (Repealed by Act XIV of 2011)",
    classification: "General Laws",
    actNumber: "XLI of 1958",
    year: 1958,
    promulgationDate: "March 18 1958",
    category: "Agricultural Law",
    description: "Historical census legislation for agricultural data collection.",
    tags: ["Agriculture", "Census", "Repealed"],
    fileSize: "0.6 MB"
  },
  {
    id: "11",
    title: "Agricultural Development Bank of Pakistan (Reorganization and Conversion) Ordinance",
    classification: "Financial Laws",
    actNumber: "XL of 2002",
    year: 2002,
    promulgationDate: "May 15 2002",
    category: "Banking Law",
    description: "Restructuring agricultural banking institutions for better service delivery.",
    tags: ["Banking", "Agriculture", "Development"],
    fileSize: "2.1 MB"
  },
  {
    id: "12",
    title: "Agricultural Development Bank Ordinance (Repealed by Ord. 60 of 2002)",
    classification: "General Laws",
    actNumber: "IV of 1961",
    year: 1961,
    promulgationDate: "January 30 1961",
    category: "Banking Law",
    description: "Legacy banking ordinance for agricultural development financing.",
    tags: ["Banking", "Agriculture", "Repealed"],
    fileSize: "1.4 MB"
  }
];

const classifications = ["All Classifications", "General Laws", "Civil Laws", "Criminal Laws", "Departmental Laws", "Financial Laws"];
const categories = ["All Categories", "Property Law", "Housing Law", "Criminal Law", "Constitutional Law", "Disability Rights", "Professional Regulation", "Administrative Law", "Maritime Law", "Education Law", "Agricultural Law", "Banking Law"];

export default function StatutesView() {
  const [selectedClassification, setSelectedClassification] = useState("All Classifications");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [sortBy, setSortBy] = useState("year-desc");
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
  const [selectedStatutes, setSelectedStatutes] = useState<string[]>([]);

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
        setError("Failed to load statutes. Please try again.");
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
    key: 'year' as keyof Statute,
    direction: sortBy.includes('desc') ? 'desc' as const : 'asc' as const,
    type: 'number' as const
  };

  if (sortBy === 'title') {
    sortConfig.key = 'title';
    sortConfig.type = 'string';
    sortConfig.direction = 'asc';
  } else if (sortBy === 'classification') {
    sortConfig.key = 'classification';
    sortConfig.type = 'string';
    sortConfig.direction = 'asc';
  }

  const [searchTerm, setSearchTerm] = useState("");

  // Enhanced filtering logic
  const filteredStatutes = mockStatutes.filter(statute => {
    // Search term filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const titleMatch = statute.title.toLowerCase().includes(searchLower);
      const actNumberMatch = statute.actNumber.toLowerCase().includes(searchLower);
      const tagsMatch = statute.tags.some(tag => tag.toLowerCase().includes(searchLower));
      if (!titleMatch && !actNumberMatch && !tagsMatch) return false;
    }

    // Basic classification filter
    if (selectedClassification !== "All Classifications" && statute.classification !== selectedClassification) {
      return false;
    }

    // Basic category filter
    if (selectedCategory !== "All Categories" && statute.category !== selectedCategory) {
      return false;
    }

    // Advanced classification filter
    if (selectedClassifications.length > 0 && !selectedClassifications.includes(statute.classification)) {
      return false;
    }

    // Advanced category filter
    if (selectedCategories.length > 0 && !selectedCategories.includes(statute.category)) {
      return false;
    }

    // Year range filter
    if (yearRange.from && statute.year < parseInt(yearRange.from)) {
      return false;
    }
    if (yearRange.to && statute.year > parseInt(yearRange.to)) {
      return false;
    }

    return true;
  }).sort((a, b) => {
    if (sortConfig.type === 'number') {
      const aValue = a[sortConfig.key] as number;
      const bValue = b[sortConfig.key] as number;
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

  const totalCount = mockStatutes.length;
  const filteredCount = filteredStatutes.length;

  const handleDownload = (statute: Statute) => {
    try {
      console.log(`Downloading: ${statute.title}`);
      const link = document.createElement('a');
      link.href = '#';
      link.download = `${statute.actNumber.replace(/[^a-zA-Z0-9]/g, '-')}-${statute.title.replace(/[^a-zA-Z0-9]/g, '-')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      setError(`Failed to download ${statute.title}. Please try again.`);
      console.error('Download error:', error);
    }
  };

  const handleBulkDownload = () => {
    try {
      console.log(`Bulk downloading ${selectedStatutes.length} statutes`);
      selectedStatutes.forEach(id => {
        const statute = mockStatutes.find(s => s.id === id);
        if (statute) {
          handleDownload(statute);
        }
      });
      setSelectedStatutes([]);
    } catch (error) {
      setError("Failed to download selected statutes. Please try again.");
      console.error('Bulk download error:', error);
    }
  };

  const handleBulkExport = () => {
    try {
      console.log(`Exporting ${selectedStatutes.length} statutes to list`);
      const selectedData = mockStatutes.filter(s => selectedStatutes.includes(s.id));
      const csvContent = selectedData.map(s => 
        `"${s.title}","${s.actNumber}","${s.year}","${s.classification}","${s.category}","${s.fileSize}"`
      ).join('\n');
      const csvHeader = 'Title,Act Number,Year,Classification,Category,File Size\n';
      const csvData = csvHeader + csvContent;
      
      const blob = new Blob([csvData], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'selected-statutes.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      setSelectedStatutes([]);
    } catch (error) {
      setError("Failed to export selected statutes. Please try again.");
      console.error('Export error:', error);
    }
  };

  const toggleStatuteSelection = (statuteId: string) => {
    setSelectedStatutes(prev => 
      prev.includes(statuteId) 
        ? prev.filter(id => id !== statuteId)
        : [...prev, statuteId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedStatutes.length === filteredStatutes.length) {
      setSelectedStatutes([]);
    } else {
      setSelectedStatutes(filteredStatutes.map(s => s.id));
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
        setError("Failed to load statutes. Please try again.");
        setIsLoading(false);
      } else {
        setError(null);
        setIsLoading(false);
      }
      clearInterval(progressTimer);
    }, 1500);
  };

  const getClassificationVariant = (classification: string): "default" | "secondary" | "destructive" | "outline" => {
    const variants = {
      "General Laws": "default" as const,
      "Civil Laws": "secondary" as const,
      "Criminal Laws": "destructive" as const,
      "Departmental Laws": "outline" as const,
      "Financial Laws": "secondary" as const
    };
    return variants[classification as keyof typeof variants] || "outline";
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
            <h5 className="font-medium mb-2">Classifications</h5>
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
            <h5 className="font-medium mb-2">Categories</h5>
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
          <SheetTitle>Filter Statutes</SheetTitle>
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
                <label htmlFor="mobile-classification" className="text-sm font-medium mb-2 block">Classification</label>
                <Select value={selectedClassification} onValueChange={setSelectedClassification}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select classification" />
                  </SelectTrigger>
                  <SelectContent>
                    {classifications.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label htmlFor="mobile-category" className="text-sm font-medium mb-2 block">Category</label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select category" />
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
                    <SelectItem value="year-desc">Newest First</SelectItem>
                    <SelectItem value="year-asc">Oldest First</SelectItem>
                    <SelectItem value="title">Title A-Z</SelectItem>
                    <SelectItem value="classification">Classification</SelectItem>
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
                <h5 className="font-medium mb-2">Classifications</h5>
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
                <h5 className="font-medium mb-2">Categories</h5>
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
  const StatuteCardSkeleton = () => (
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
      <TableCell><Skeleton className="h-6 w-20" /></TableCell>
      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
      <TableCell><Skeleton className="h-4 w-12" /></TableCell>
      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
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
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-12" />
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
        <StatuteCardSkeleton key={i} />
      ))}
    </div>
  );

  const TableViewSkeleton = () => (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Classification</TableHead>
            <TableHead>Act Number</TableHead>
            <TableHead>Year</TableHead>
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

  const StatutePreviewDialog = ({ statute }: { statute: Statute }) => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <IconEye className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{statute.title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="font-medium">Act Number:</span> {statute.actNumber}
            </div>
            <div>
              <span className="font-medium">Year:</span> {statute.year}
            </div>
            <div>
              <span className="font-medium">Classification:</span> {statute.classification}
            </div>
            <div>
              <span className="font-medium">Category:</span> {statute.category}
            </div>
            <div>
              <span className="font-medium">Promulgation Date:</span> {statute.promulgationDate}
            </div>
            <div>
              <span className="font-medium">File Size:</span> {statute.fileSize}
            </div>
          </div>
          <Separator />
          {statute.description && <p>{statute.description}</p>}
          <div className="flex flex-wrap gap-2">
            {statute.tags.map(tag => (
              <Badge key={tag} variant="outline">{tag}</Badge>
            ))}
          </div>
          <div className="flex gap-2 pt-4">
            <Button onClick={() => handleDownload(statute)} className="flex-1">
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
      aria-label="Statutes collection"
    >
      {filteredStatutes.map((statute, index) => (
        <Card 
          key={statute.id} 
          className="h-full flex flex-col rounded-md hover:rounded-xl hover:shadow-lg duration-150 focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2"
          role="gridcell"
          tabIndex={0}
          aria-labelledby={`statute-title-${statute.id}`}
          aria-describedby={`statute-details-${statute.id}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleDownload(statute);
            }
          }}
        >
          <CardContent className="p-4 flex-1 flex flex-col">
            {/* Header with Checkbox and Classification Badge */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <Checkbox 
                  id={`select-${statute.id}`}
                  checked={selectedStatutes.includes(statute.id)}
                  onCheckedChange={() => toggleStatuteSelection(statute.id)}
                  aria-label={`Select ${statute.title}`}
                />
                <Badge 
                  variant={getClassificationVariant(statute.classification)}
                  className="text-xs font-medium"
                  aria-label={`Classification: ${statute.classification}`}
                >
                  {statute.classification}
                </Badge>
              </div>
              <div className="flex items-center gap-1">
                <StatutePreviewDialog statute={statute} />
                <div className="flex items-center text-xs text-muted-foreground">
                  <IconCalendar className="w-3 h-3 mr-1" aria-hidden="true" />
                  <span aria-label={`Year: ${statute.year}`}>{statute.year}</span>
                </div>
              </div>
            </div>

            {/* Title */}
            <h3 
              id={`statute-title-${statute.id}`}
              className="font-semibold text-sm text-foreground mb-2 line-clamp-3 leading-tight flex-1"
            >
              {statute.title}
            </h3>

            {/* Act Information */}
            <div className="space-y-1 mb-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <IconBook className="w-3 h-3" />
                <span>{statute.classification} | {statute.actNumber}</span>
              </div>
              <div>
                Promulgation Date: {statute.promulgationDate}
              </div>
            </div>

            {/* Category Badge */}
            <div className="mb-3">
              <Badge variant="secondary" className="text-xs">
                {statute.category}
              </Badge>
            </div>

            {/* Description */}
            {statute.description && (
              <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                {statute.description}
              </p>
            )}

            {/* Tags */}
            <div className="flex flex-wrap gap-1 mb-3">
              {statute.tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
              {statute.tags.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{statute.tags.length - 3}
                </Badge>
              )}
            </div>

            {/* File Size */}
            <div className="text-xs text-muted-foreground mb-4">
              File size: {statute.fileSize}
            </div>

            {/* Download Button */}
            <Button 
              className="w-full text-white"
              onClick={() => handleDownload(statute)}
              aria-label={`Download ${statute.title} PDF`}
            >
              <IconDownload className="w-4 h-4 mr-2" aria-hidden="true" />
              Download PDF
            </Button>

            {/* Hidden description for screen readers */}
            <div id={`statute-details-${statute.id}`} className="sr-only">
              {statute.classification} act number {statute.actNumber}, promulgated on {statute.promulgationDate}. 
              Category: {statute.category}. File size: {statute.fileSize}. 
              {statute.description && `Description: ${statute.description}. `}
              Tags: {statute.tags.join(', ')}.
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
                checked={selectedStatutes.length === filteredStatutes.length}
                onCheckedChange={toggleSelectAll}
                aria-label="Select all statutes"
              />
            </TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Classification</TableHead>
            <TableHead>Act Number</TableHead>
            <TableHead>Year</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Size</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredStatutes.map((statute) => (
            <TableRow key={statute.id}>
              <TableCell>
                <Checkbox 
                  checked={selectedStatutes.includes(statute.id)}
                  onCheckedChange={() => toggleStatuteSelection(statute.id)}
                  aria-label={`Select ${statute.title}`}
                />
              </TableCell>
              <TableCell className="font-medium max-w-xs">
                <div className="truncate" title={statute.title}>
                  {statute.title}
                </div>
              </TableCell>
              <TableCell>
                <Badge 
                  variant={getClassificationVariant(statute.classification)}
                  className="text-xs"
                >
                  {statute.classification}
                </Badge>
              </TableCell>
              <TableCell>{statute.actNumber}</TableCell>
              <TableCell>{statute.year}</TableCell>
              <TableCell>{statute.category}</TableCell>
              <TableCell>{statute.fileSize}</TableCell>
              <TableCell className="text-right">
                <div className="flex gap-1 justify-end">
                  <StatutePreviewDialog statute={statute} />
                  <Button size="sm" onClick={() => handleDownload(statute)}>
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
      {filteredStatutes.map((statute) => (
        <Card key={statute.id} className="">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3 flex-1">
                <Checkbox 
                  checked={selectedStatutes.includes(statute.id)}
                  onCheckedChange={() => toggleStatuteSelection(statute.id)}
                  aria-label={`Select ${statute.title}`}
                  className="mt-1"
                />
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-sm">{statute.title}</h3>
                  <Badge 
                    variant={getClassificationVariant(statute.classification)}
                    className="text-xs"
                  >
                    {statute.classification}
                  </Badge>
                  <Badge variant="secondary" className="text-xs">
                    {statute.category}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>{statute.actNumber}</span>
                  <span>{statute.year}</span>
                  <span>{statute.fileSize}</span>
                </div>
                {statute.description && (
                  <p className="text-sm text-muted-foreground line-clamp-1">
                    {statute.description}
                  </p>
                )}
                <div className="flex flex-wrap gap-1">
                  {statute.tags.slice(0, 5).map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {statute.tags.length > 5 && (
                    <Badge variant="outline" className="text-xs">
                      +{statute.tags.length - 5}
                    </Badge>
                  )}
                </div>
                </div>
              </div>
              <div className="flex gap-1 ml-4">
                <StatutePreviewDialog statute={statute} />
                <Button size="sm" onClick={() => handleDownload(statute)}>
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
            <h3 className="text-lg font-medium">Loading statutes...</h3>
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

    if (filteredStatutes.length === 0) {
      return (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center text-center py-12">
            <div className="rounded-full bg-muted p-4 mb-4">
              <IconBook className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No statutes found</h3>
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
            <label htmlFor="statute-search" className="sr-only">
              Search statutes
            </label>
            <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              id="statute-search"
              placeholder="Search by title, act number, or tags..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              aria-describedby="search-help"
              aria-label={`Search through ${totalCount} statutes by title, act number, or tags`}
            />
            <span id="search-help" className="sr-only">
              Search through {totalCount} statutes by title, act number, or tags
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
              <SelectTrigger className="w-48" aria-label="Filter statutes by classification">
                <SelectValue placeholder="Classification" />
              </SelectTrigger>
              <SelectContent>
                {classifications.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48" aria-label="Filter statutes by category">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40" aria-label="Sort statutes by different criteria">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="year-desc">Newest First</SelectItem>
                <SelectItem value="year-asc">Oldest First</SelectItem>
                <SelectItem value="title">Title A-Z</SelectItem>
                <SelectItem value="classification">Classification</SelectItem>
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
          `Showing ${filteredCount} of ${totalCount} statutes`
        )}
      </div>

      {/* Bulk Operations Toolbar */}
      {selectedStatutes.length > 0 && (
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">
                {selectedStatutes.length} statute(s) selected
              </span>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setSelectedStatutes([])}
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
                  <p>Export selected statutes as CSV file</p>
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
                  <p>Download all selected statute PDFs</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>
      )}

      {/* Select All Option */}
      {!isLoading && filteredStatutes.length > 0 && (
        <div className="flex items-center gap-2 text-sm">
          <Checkbox 
            id="select-all"
            checked={selectedStatutes.length === filteredStatutes.length}
            onCheckedChange={toggleSelectAll}
          />
          <label htmlFor="select-all" className="cursor-pointer">
            Select all {filteredStatutes.length} statutes
          </label>
        </div>
      )}

        {/* Content */}
        {renderContent()}
      </div>
    </TooltipProvider>
  );
}