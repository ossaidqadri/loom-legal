import { useState } from "react";
import { IconDownload, IconBook, IconSearch, IconFilter, IconCalendar, IconScale } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClassification, setSelectedClassification] = useState("All Classifications");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [sortBy, setSortBy] = useState("year-desc");

  const filteredStatutes = mockStatutes
    .filter(statute => {
      const matchesSearch = statute.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          statute.actNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          statute.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesClassification = selectedClassification === "All Classifications" || statute.classification === selectedClassification;
      const matchesCategory = selectedCategory === "All Categories" || statute.category === selectedCategory;
      return matchesSearch && matchesClassification && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "year-desc":
          return b.year - a.year;
        case "year-asc":
          return a.year - b.year;
        case "title":
          return a.title.localeCompare(b.title);
        case "classification":
          return a.classification.localeCompare(b.classification);
        default:
          return 0;
      }
    });

  const handleDownload = (statute: Statute) => {
    console.log(`Downloading: ${statute.title}`);
    const link = document.createElement('a');
    link.href = '#';
    link.download = `${statute.actNumber.replace(/[^a-zA-Z0-9]/g, '-')}-${statute.title.replace(/[^a-zA-Z0-9]/g, '-')}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getClassificationColor = (classification: string) => {
    const colors = {
      "General Laws": "bg-blue-100 text-blue-800 border-blue-200",
      "Civil Laws": "bg-green-100 text-green-800 border-green-200", 
      "Criminal Laws": "bg-red-100 text-red-800 border-red-200",
      "Departmental Laws": "bg-purple-100 text-purple-800 border-purple-200",
      "Financial Laws": "bg-orange-100 text-orange-800 border-orange-200"
    };
    return colors[classification as keyof typeof colors] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  return (
    <div className="space-y-6">
      {/* Search and Filter Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search statutes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <div className="flex gap-2 flex-wrap">
          <Select value={selectedClassification} onValueChange={setSelectedClassification}>
            <SelectTrigger className="w-48">
              <IconFilter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter by classification" />
            </SelectTrigger>
            <SelectContent>
              {classifications.map(classification => (
                <SelectItem key={classification} value={classification}>
                  {classification}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-48">
              <IconScale className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map(category => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Sort by" />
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

      {/* Results Summary */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredStatutes.length} of {mockStatutes.length} statutes
      </div>

      {/* Statutes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredStatutes.map((statute) => (
          <Card key={statute.id} className="h-full flex flex-col">
            <CardContent className="p-4 flex-1 flex flex-col">
              {/* Header with Classification Badge */}
              <div className="flex items-start justify-between mb-3">
                <Badge 
                  variant="outline" 
                  className={`text-xs font-medium ${getClassificationColor(statute.classification)}`}
                >
                  {statute.classification}
                </Badge>
                <div className="flex items-center text-xs text-muted-foreground">
                  <IconCalendar className="w-3 h-3 mr-1" />
                  {statute.year}
                </div>
              </div>

              {/* Title */}
              <h3 className="font-semibold text-sm text-foreground mb-2 line-clamp-3 leading-tight flex-1">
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
                className="w-full bg-teal-600 hover:bg-teal-700 text-white"
                onClick={() => handleDownload(statute)}
              >
                <IconDownload className="w-4 h-4 mr-2" />
                Download PDF
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredStatutes.length === 0 && (
        <div className="text-center py-12">
          <IconBook className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No statutes found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search terms or filters to find what you're looking for.
          </p>
        </div>
      )}
    </div>
  );
}