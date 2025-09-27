import React, { useState } from "react";
import { FileText, Plus, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCloudStore } from "@/hooks/use-cloudstore";

interface TemplateCardProps {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  onClick?: () => void;
  isLoading?: boolean;
}

const TemplateCard: React.FC<TemplateCardProps> = ({
  id,
  title,
  description,
  category,
  tags,
  onClick,
  isLoading = false,
}) => {
  return (
    <Card
      className="w-full overflow-hidden group cursor-pointer transition-all border-none duration-200 hover:shadow-md hover:border-accent disabled:opacity-50"
      style={{
        animation: "fade-in 0.25s ease-in-out",
      }}
      onClick={isLoading ? undefined : onClick}
    >
      <CardContent className="px-0 py-0">
        {/* Template Preview */}
        <div className="aspect-[3/4] group-hover:shadow-xl group-hover:border duration-150 transition-all rounded-md bg-neutral-200 mb-3 flex items-center justify-center">
          {isLoading ? (
            <Loader2 className="h-6 w-6 text-muted-foreground animate-spin" />
          ) : (
            <FileText className="h-8 w-8 text-muted-foreground" />
          )}
        </div>

        {/* Title */}
        <h3 className="font-semibold text-sm mb-1 line-clamp-1">{title}</h3>

        {/* Description */}
        <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
          {description}
        </p>

        {/* Category Badge */}
        <Badge
          variant="secondary"
          className="mb-3 text-xs px-2 py-1 rounded-full"
        >
          {category}
        </Badge>
      </CardContent>
    </Card>
  );
};

function SkeletonCard() {
  return (
    <div className="w-full">
      <Skeleton className="aspect-[3/4] rounded-md mb-3" />
      <div className="grid grid-cols-1 gap-y-4">
        <Skeleton className="h-4 w-full rounded-full" />
        <Skeleton className="h-4 w-12 rounded-full" />
      </div>
    </div>
  );
}

export function Templates() {
  const { createDocument } = useCloudStore();
  const [loadingTemplateId, setLoadingTemplateId] = useState<string | null>(null);

  const handleTemplateClick = async (template: any) => {
    setLoadingTemplateId(template.id);

    try {
      const docId = await createDocument({
        title: template.title,
        content: template.content || `<h1>${template.title}</h1><p>Content for ${template.title} goes here...</p>`,
        isNewDocument: true
      });

      if (docId) {
        // Navigate to the new document
        window.location.href = `/document/${docId}`;
      }
    } catch (error) {
      console.error('Failed to create document from template:', error);
    } finally {
      setLoadingTemplateId(null);
    }
  };

  const handleBlankDocumentClick = async () => {
    setLoadingTemplateId('blank');

    try {
      const docId = await createDocument({
        title: `Untitled Document ${new Date().toLocaleDateString()}`,
        content: '<p></p>',
        isNewDocument: true
      });

      if (docId) {
        window.location.href = `/document/${docId}`;
      }
    } catch (error) {
      console.error('Failed to create blank document:', error);
    } finally {
      setLoadingTemplateId(null);
    }
  };

  const $data = {
    loaded: true, items: [
      {
        "id": "1",
        "title": "Power of Attorney",
        "description": "General power of attorney template for legal representation",
        "category": "Legal Documents",
        "tags": ["Power of Attorney", "Legal Representation", "Authorization"],
        "content": `<h1>GENERAL POWER OF ATTORNEY</h1>

<p><strong>KNOW ALL MEN BY THESE PRESENTS</strong> that I, <strong>[Principal's Full Name]</strong>, son/daughter of <strong>[Father's Name]</strong>, aged <strong>[Age]</strong> years, resident of <strong>[Complete Address]</strong>, holding CNIC No. <strong>[CNIC Number]</strong> (hereinafter called the "Principal"), do hereby nominate, constitute and appoint <strong>[Attorney's Full Name]</strong>, son/daughter of <strong>[Father's Name]</strong>, aged <strong>[Age]</strong> years, resident of <strong>[Complete Address]</strong>, holding CNIC No. <strong>[CNIC Number]</strong> (hereinafter called the "Attorney") as my true and lawful attorney to act for me and in my name, place and stead, and for my use and benefit.</p>

<h2>POWERS GRANTED</h2>

<p>I hereby grant to my said Attorney full power and authority to do and perform all and every act and thing whatsoever requisite and necessary to be done in and about the premises, as fully to all intents and purposes as I might or could do if personally present, with full power of substitution and revocation, hereby ratifying and confirming all that my said Attorney shall lawfully do or cause to be done by virtue hereof.</p>

<p>Without limiting the generality of the foregoing, my Attorney is specifically authorized to:</p>

<ol>
<li>Execute, acknowledge and deliver any deed, lease, assignment, contract, obligation or other instrument in writing;</li>
<li>Purchase, lease, or otherwise acquire, and to sell, mortgage, hypothecate, or otherwise dispose of real and personal property;</li>
<li>Request, ask, demand, sue for, recover, collect and receive each and every sum of money, debt, account, legacy, bequest, interest, dividend, annuity and demand;</li>
<li>Appear before any government authority, department, or agency;</li>
<li>Conduct banking transactions including but not limited to opening accounts, depositing and withdrawing funds;</li>
<li>File and prosecute applications, claims, and appeals with any government agency or court of competent jurisdiction.</li>
</ol>

<h2>DURATION</h2>

<p>This Power of Attorney shall remain in full force and effect until <strong>[Date]</strong> or until revoked by me in writing.</p>

<h2>WITNESS</h2>

<p>IN WITNESS WHEREOF, I have hereunto set my hand this <strong>[Date]</strong> day of <strong>[Month]</strong>, <strong>[Year]</strong>.</p>

<br>
<p>_____________________<br>
<strong>[Principal's Name]</strong><br>
Principal</p>

<br>
<p>WITNESSES:</p>

<p>1. _____________________<br>
Name: [Witness 1 Name]<br>
CNIC: [CNIC Number]</p>

<p>2. _____________________<br>
Name: [Witness 2 Name]<br>
CNIC: [CNIC Number]</p>

<br>
<p><strong>ACCEPTANCE</strong></p>

<p>I, <strong>[Attorney's Name]</strong>, do hereby accept the appointment as Attorney-in-fact for the above-named Principal.</p>

<br>
<p>_____________________<br>
<strong>[Attorney's Name]</strong><br>
Attorney-in-fact</p>`
      },
      {
        "id": "2",
        "title": "Employment Contract",
        "description": "Standard employment contract compliant with Pakistani labor law",
        "category": "Employment Law",
        "tags": ["Employment", "Labor Law", "Contract"],
        "content": `<h1>EMPLOYMENT CONTRACT</h1>

<p>This Employment Agreement is made between <strong>[Company Name]</strong>, a company incorporated under the laws of Pakistan (the "Company") and <strong>[Employee Name]</strong>, CNIC: <strong>[CNIC Number]</strong> (the "Employee").</p>

<h2>1. POSITION AND DUTIES</h2>
<p>The Employee shall serve as <strong>[Job Title]</strong> and shall perform duties as assigned by the Company.</p>

<h2>2. COMPENSATION</h2>
<p>The Company shall pay the Employee a monthly salary of PKR <strong>[Amount]</strong> payable in accordance with the Company's standard payroll practices.</p>

<h2>3. TERM OF EMPLOYMENT</h2>
<p>This agreement shall commence on <strong>[Start Date]</strong> and shall continue until terminated by either party.</p>

<h2>4. BENEFITS</h2>
<p>The Employee shall be entitled to:</p>
<ul>
<li>Annual leave as per Company policy</li>
<li>Medical insurance coverage</li>
<li>Provident fund contribution</li>
</ul>

<h2>5. TERMINATION</h2>
<p>Either party may terminate this agreement with <strong>[Notice Period]</strong> written notice.</p>

<br>
<p><strong>COMPANY:</strong></p>
<p>_____________________<br>
[Authorized Signatory]<br>
[Title]<br>
Date: ___________</p>

<br>
<p><strong>EMPLOYEE:</strong></p>
<p>_____________________<br>
[Employee Name]<br>
Date: ___________</p>`
      },
      {
        "id": "3",
        "title": "Non-Disclosure Agreement",
        "description": "Confidentiality agreement for sensitive legal matters",
        "category": "Confidentiality",
        "tags": ["NDA", "Confidentiality", "Legal"],
        "content": `<h1>NON-DISCLOSURE AGREEMENT</h1>

<p>This Non-Disclosure Agreement ("Agreement") is entered into on <strong>[Date]</strong> by and between:</p>

<p><strong>DISCLOSING PARTY:</strong><br>
<strong>[Company/Individual Name]</strong><br>
Address: <strong>[Complete Address]</strong><br>
("Disclosing Party")</p>

<p><strong>RECEIVING PARTY:</strong><br>
<strong>[Company/Individual Name]</strong><br>
Address: <strong>[Complete Address]</strong><br>
("Receiving Party")</p>

<h2>1. PURPOSE</h2>
<p>The parties wish to explore a business relationship relating to <strong>[Purpose/Project Description]</strong> and in connection with such discussions, Disclosing Party may share certain confidential information.</p>

<h2>2. DEFINITION OF CONFIDENTIAL INFORMATION</h2>
<p>For purposes of this Agreement, "Confidential Information" means any and all information disclosed by Disclosing Party, whether orally, in writing, or in any other form, including but not limited to:</p>
<ul>
<li>Technical data, trade secrets, know-how, research, product plans, or software</li>
<li>Business plans, financial information, or customer lists</li>
<li>Any other information marked or identified as confidential</li>
</ul>

<h2>3. OBLIGATIONS</h2>
<p>Receiving Party agrees to:</p>
<ul>
<li>Hold all Confidential Information in strict confidence</li>
<li>Not disclose any Confidential Information to third parties</li>
<li>Use Confidential Information solely for evaluation purposes</li>
<li>Return or destroy all Confidential Information upon request</li>
</ul>

<h2>4. TERM</h2>
<p>This Agreement shall remain in effect for <strong>[Duration]</strong> years from the date of execution.</p>

<h2>5. GOVERNING LAW</h2>
<p>This Agreement shall be governed by the laws of Pakistan.</p>

<br>
<p><strong>DISCLOSING PARTY:</strong></p>
<p>_____________________<br>
Signature<br>
Name: <strong>[Name]</strong><br>
Title: <strong>[Title]</strong><br>
Date: ___________</p>

<br>
<p><strong>RECEIVING PARTY:</strong></p>
<p>_____________________<br>
Signature<br>
Name: <strong>[Name]</strong><br>
Title: <strong>[Title]</strong><br>
Date: ___________</p>`
      },
      {
        "id": "4",
        "title": "Civil Suit Petition",
        "description": "Template for filing civil litigation in district courts",
        "category": "Civil Litigation",
        "tags": ["Civil Suit", "Litigation", "Court Filing"]
      },
      {
        "id": "5",
        "title": "Criminal Bail Application",
        "description": "Standard bail application for criminal cases",
        "category": "Criminal Law",
        "tags": ["Bail", "Criminal", "Application"]
      },
      {
        "id": "6",
        "title": "Property Sale Deed",
        "description": "Property transfer deed template following land registration requirements",
        "category": "Property Law",
        "tags": ["Property", "Sale Deed", "Transfer"]
      },
      {
        "id": "7",
        "title": "Divorce Petition",
        "description": "Petition for dissolution of marriage under family law",
        "category": "Family Law",
        "tags": ["Divorce", "Family Law", "Marriage"]
      },
      {
        "id": "8",
        "title": "Writ Petition (Constitutional)",
        "description": "Constitutional petition template for fundamental rights violations",
        "category": "Constitutional Law",
        "tags": ["Writ Petition", "Constitutional", "Fundamental Rights"]
      },
      {
        "id": "9",
        "title": "Legal Notice",
        "description": "Formal legal notice template for pre-litigation communication",
        "category": "Legal Documents",
        "tags": ["Legal Notice", "Pre-Litigation", "Formal"]
      },
      {
        "id": "10",
        "title": "Affidavit",
        "description": "General affidavit template for sworn statements",
        "category": "Legal Documents",
        "tags": ["Affidavit", "Sworn Statement", "Legal"]
      },
      {
        "id": "11",
        "title": "Appeal Brief",
        "description": "Appellate court brief template for higher court appeals",
        "category": "Appellate Practice",
        "tags": ["Appeal", "Brief", "Appellate Court"]
      },
      {
        "id": "12",
        "title": "Company Registration",
        "description": "Corporate registration documents for SECP filing",
        "category": "Corporate Law",
        "tags": ["Company", "Registration", "Corporate"]
      }
    ]
  };

  return (
    <div className="grid grid-cols-2 gap-x-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {!$data.loaded && [...new Array(8)].map((_, index) => (
        <SkeletonCard key={`skeleton-${index}`} />
      ))}
      {$data.loaded && (
        <Card
          className="w-full group cursor-pointer overflow-hidden transition-all border-none duration-200 hover:shadow-md hover:border-accent disabled:opacity-50"
          style={{
            animation: "fade-in 0.25s ease-in-out",
          }}
          onClick={loadingTemplateId === 'blank' ? undefined : handleBlankDocumentClick}
        >
          <CardContent className="px-0 py-0">
            {/* Template Preview */}
            <div className="aspect-[3/4] group-hover:shadow-xl group-hover:border duration-300 transition-all rounded-md bg-muted mb-3 flex items-center justify-center">
              {loadingTemplateId === 'blank' ? (
                <Loader2 className="h-6 w-6 text-muted-foreground animate-spin" />
              ) : (
                <Plus className="h-8 w-8 text-muted-foreground" />
              )}
            </div>

            {/* Title */}
            <h3 className="font-semibold text-sm mb-1 line-clamp-1">Blank</h3>

            {/* Description */}
            <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
              Start fresh with a crisp new document
            </p>
          </CardContent>
        </Card>
      )}
      {$data.loaded &&
        $data.items.slice(0, 8).map((item) => (
          <TemplateCard
            key={item.id}
            id={item.id}
            title={item.title}
            description={item.description}
            category={item.category}
            tags={item.tags}
            onClick={() => handleTemplateClick(item)}
            isLoading={loadingTemplateId === item.id}
          />
        ))}
    </div>
  );
}