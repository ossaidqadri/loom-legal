import { useState } from "react";
import { IconDownload, IconFileText, IconFilter, IconCalendar, IconEye, IconGridDots, IconList, IconTable } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardAction } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ContentGrid } from "@/components/ui/content-grid";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { useSearchFilter } from "@/hooks/use-search-filter";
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
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'table'>('grid');

  const categories = ["all", "Constitutional Law", "Criminal Law", "Human Rights", "Administrative Law"];

  const sortConfig = {
    key: 'date' as keyof Judgment,
    direction: 'desc' as const,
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

  const { searchTerm, setSearchTerm, filteredData: filteredJudgments, totalCount, filteredCount } = useSearchFilter({
    data: mockJudgments,
    searchFields: ['title', 'court', 'tags'],
    filterFields: [
      { key: 'category', value: selectedCategory }
    ],
    sortBy: sortConfig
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

  const JudgmentDetailDialog = ({ judgment }: { judgment: Judgment }) => (
    <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle className="text-xl">{judgment.title}</DialogTitle>
        <DialogDescription className="text-lg">{judgment.court}</DialogDescription>
      </DialogHeader>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold mb-2">Case Details</h4>
            <div className="space-y-2 text-sm">
              <div><span className="font-medium">Case Number:</span> {judgment.caseNumber}</div>
              <div><span className="font-medium">Judge:</span> {judgment.judge}</div>
              <div><span className="font-medium">Date:</span> {new Date(judgment.date).toLocaleDateString()}</div>
              <div><span className="font-medium">Category:</span> {judgment.category}</div>
              <div><span className="font-medium">Pages:</span> {judgment.pageCount}</div>
              <div><span className="font-medium">File Size:</span> {judgment.fileSize}</div>
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold mb-2">Summary</h4>
            <p className="text-sm text-muted-foreground">{judgment.summary}</p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Tags</h4>
            <div className="flex flex-wrap gap-2">
              {judgment.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Separator className="my-6" />
      <div className="flex justify-end">
        <Button onClick={() => handleDownload(judgment)}>
          <IconDownload className="w-4 h-4 mr-2" />
          Download PDF
        </Button>
      </div>
    </DialogContent>
  );

  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array(6).fill(0).map((_, i) => (
        <Card key={i} className="h-full">
          <CardHeader>
            <div className="flex items-start gap-3">
              <Skeleton className="w-10 h-10 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-6 w-16" />
            </div>
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Judgments</h2>
        <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as typeof viewMode)} className="w-auto">
          <TabsList>
            <TabsTrigger value="grid" className="flex items-center gap-2">
              <IconGridDots className="w-4 h-4" />
              Grid
            </TabsTrigger>
            <TabsTrigger value="list" className="flex items-center gap-2">
              <IconList className="w-4 h-4" />
              List
            </TabsTrigger>
            <TabsTrigger value="table" className="flex items-center gap-2">
              <IconTable className="w-4 h-4" />
              Table
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      
      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <Tabs value={viewMode} className="w-full">
          <TabsContent value="grid">
            <ContentGrid
              totalCount={totalCount}
              filteredCount={filteredCount}
              itemName="judgments"
              gridCols="grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
              emptyIcon={<IconFileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />}
              emptyTitle="No judgments found"
              emptyDescription="Try adjusting your search terms or filters to find what you're looking for."
              filters={[
                {
                  value: selectedCategory,
                  onValueChange: setSelectedCategory,
                  options: categories.map(c => ({ 
                    value: c, 
                    label: c === "all" ? "All Categories" : c 
                  })),
                  placeholder: "Filter by category",
                  icon: <IconFilter className="w-4 h-4 mr-2" />,
                  width: "w-48"
                },
                {
                  value: sortBy,
                  onValueChange: setSortBy,
                  options: [
                    { value: "date", label: "Date" },
                    { value: "title", label: "Title" },
                    { value: "court", label: "Court" }
                  ],
                  placeholder: "Sort by",
                  width: "w-40"
                }
              ]}
            >
              {filteredJudgments.map((judgment) => (
                <Dialog key={judgment.id}>
                  <DialogTrigger asChild>
                    <Card className="h-full rounded-md cursor-pointer hover:shadow-md transition-shadow">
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
                <div className="flex gap-1">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label="Quick preview"
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <IconEye className="w-4 h-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Quick preview</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDownload(judgment)}
                          aria-label={`Download ${judgment.title} PDF`}
                          title={`Download ${judgment.title} (${judgment.fileSize})`}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <IconDownload className="w-4 h-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Download {judgment.fileSize}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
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
                aria-label={`Download ${judgment.title} PDF (${judgment.fileSize})`}
              >
                <IconDownload className="w-4 h-4 mr-2" />
                Download PDF
              </Button>
                    </CardContent>
                    </Card>
                  </DialogTrigger>
                  <JudgmentDetailDialog judgment={judgment} />
                </Dialog>
              ))}
            </ContentGrid>
          </TabsContent>
          
          <TabsContent value="list">
            <ContentGrid
              totalCount={totalCount}
              filteredCount={filteredCount}
              itemName="judgments"
              gridCols="grid-cols-1"
              emptyIcon={<IconFileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />}
              emptyTitle="No judgments found"
              emptyDescription="Try adjusting your search terms or filters to find what you're looking for."
              filters={[
                {
                  value: selectedCategory,
                  onValueChange: setSelectedCategory,
                  options: categories.map(c => ({ 
                    value: c, 
                    label: c === "all" ? "All Categories" : c 
                  })),
                  placeholder: "Filter by category",
                  icon: <IconFilter className="w-4 h-4 mr-2" />,
                  width: "w-48"
                },
                {
                  value: sortBy,
                  onValueChange: setSortBy,
                  options: [
                    { value: "date", label: "Date" },
                    { value: "title", label: "Title" },
                    { value: "court", label: "Court" }
                  ],
                  placeholder: "Sort by",
                  width: "w-40"
                }
              ]}
            >
              {filteredJudgments.map((judgment) => (
                <Dialog key={judgment.id}>
                  <DialogTrigger asChild>
                    <Card className="cursor-pointer hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                          <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                            <IconFileText className="w-6 h-6 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-lg line-clamp-1">{judgment.title}</h3>
                            <p className="text-muted-foreground">{judgment.court}</p>
                            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                              <span>Case: {judgment.caseNumber}</span>
                              <span>{formatDistanceToNow(new Date(judgment.date), { addSuffix: true })}</span>
                              <Badge variant="secondary">{judgment.category}</Badge>
                            </div>
                          </div>
                          <div className="flex-shrink-0 flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">{judgment.fileSize}</span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownload(judgment);
                              }}
                              aria-label={`Download ${judgment.title} PDF`}
                            >
                              <IconDownload className="w-4 h-4 mr-2" />
                              Download
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </DialogTrigger>
                  <JudgmentDetailDialog judgment={judgment} />
                </Dialog>
              ))}
            </ContentGrid>
          </TabsContent>
          
          <TabsContent value="table">
            <div className="space-y-4">
              <ContentGrid
                totalCount={totalCount}
                filteredCount={filteredCount}
                itemName="judgments"
                gridCols=""
                emptyIcon={<IconFileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />}
                emptyTitle="No judgments found"
                emptyDescription="Try adjusting your search terms or filters to find what you're looking for."
                filters={[
                  {
                    value: selectedCategory,
                    onValueChange: setSelectedCategory,
                    options: categories.map(c => ({ 
                      value: c, 
                      label: c === "all" ? "All Categories" : c 
                    })),
                    placeholder: "Filter by category",
                    icon: <IconFilter className="w-4 h-4 mr-2" />,
                    width: "w-48"
                  },
                  {
                    value: sortBy,
                    onValueChange: setSortBy,
                    options: [
                      { value: "date", label: "Date" },
                      { value: "title", label: "Title" },
                      { value: "court", label: "Court" }
                    ],
                    placeholder: "Sort by",
                    width: "w-40"
                  }
                ]}
              >
                <div className="rounded-md border">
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
                      {filteredJudgments.map((judgment) => (
                        <Dialog key={judgment.id}>
                          <DialogTrigger asChild>
                            <TableRow className="cursor-pointer hover:bg-muted/50">
                              <TableCell className="font-medium max-w-xs truncate">{judgment.title}</TableCell>
                              <TableCell className="max-w-xs truncate">{judgment.court}</TableCell>
                              <TableCell>{judgment.caseNumber}</TableCell>
                              <TableCell>{new Date(judgment.date).toLocaleDateString()}</TableCell>
                              <TableCell>
                                <Badge variant="secondary" className="text-xs">{judgment.category}</Badge>
                              </TableCell>
                              <TableCell>{judgment.fileSize}</TableCell>
                              <TableCell className="text-right">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDownload(judgment);
                                  }}
                                  aria-label={`Download ${judgment.title} PDF`}
                                >
                                  <IconDownload className="w-4 h-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          </DialogTrigger>
                          <JudgmentDetailDialog judgment={judgment} />
                        </Dialog>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </ContentGrid>
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}