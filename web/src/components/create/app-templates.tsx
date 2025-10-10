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
  const { createDocument, updateDocument } = useCloudStore();
  const [loadingTemplateId, setLoadingTemplateId] = useState<string | null>(null);

  // Get document ID from URL if it exists
  const getDocIdFromUrl = () => {
    const pathSegments = window.location.pathname.split('/');
    const docIndex = pathSegments.indexOf('document');
    return docIndex !== -1 && pathSegments[docIndex + 1] ? pathSegments[docIndex + 1] : null;
  };

  const handleTemplateClick = async (template: any) => {
    setLoadingTemplateId(template.id);

    try {
      const existingDocId = getDocIdFromUrl();

      let docId: string | undefined;
      if (existingDocId) {
        // Update existing document with template title and content
        const success = await updateDocument(existingDocId, {
          title: template.title,
          pages: [{
            id: existingDocId + '-page-1',
            content: template.content || `<h1>${template.title}</h1><p>Content for ${template.title} goes here...</p>`,
            format: 'Letter',
            pageNumber: 1,
          }],
          updatedAt: new Date(),
        });

        if (success) {
          docId = existingDocId;
          // Wait a bit for CloudStore to propagate the update
          await new Promise(resolve => setTimeout(resolve, 300));
        }
      } else {
        // Create new document if no ID in URL
        docId = (await createDocument({
          title: template.title,
          initialContent: template.content || `<h1>${template.title}</h1><p>Content for ${template.title} goes here...</p>`
        })) ?? undefined;

        if (docId) {
          // Wait a bit for CloudStore to propagate the creation
          await new Promise(resolve => setTimeout(resolve, 300));
        }
      }

      if (docId) {
        // Navigate to the document
        window.location.href = `/document/${docId}`;
      }
    } catch (error) {
      console.error('Failed to apply template:', error);
    } finally {
      setLoadingTemplateId(null);
    }
  };

  const handleBlankDocumentClick = async () => {
    setLoadingTemplateId('blank');

    try {
      const existingDocId = getDocIdFromUrl();

      let docId: string | undefined;
      if (existingDocId) {
        // Just use existing document (it's already blank)
        docId = existingDocId;
      } else {
        // Create new blank document if no ID in URL
        docId = (await createDocument({
          title: `Untitled Document ${new Date().toLocaleDateString()}`,
          initialContent: '<p></p>'
        })) ?? undefined;

        if (docId) {
          // Wait a bit for CloudStore to propagate the creation
          await new Promise(resolve => setTimeout(resolve, 300));
        }
      }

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
        "tags": ["Civil Suit", "Litigation", "Court Filing"],
        "content": `<h1>CIVIL SUIT FOR SPECIFIC PERFORMANCE</h1>

<p><strong>IN THE COURT OF THE CIVIL JUDGE</strong><br>
<strong>[District Name]</strong></p>

<p><strong>Suit No.</strong> ___________ of 20___</p>

<h2>BETWEEN:</h2>

<p><strong>[Plaintiff's Name]</strong><br>
S/o, D/o, W/o [Father's/Husband's Name]<br>
Resident of [Complete Address]<br>
CNIC No. [CNIC Number]<br>
<strong>(Hereinafter referred to as "Plaintiff")</strong></p>

<p><strong>VERSUS</strong></p>

<p><strong>[Defendant's Name]</strong><br>
S/o, D/o, W/o [Father's/Husband's Name]<br>
Resident of [Complete Address]<br>
CNIC No. [CNIC Number]<br>
<strong>(Hereinafter referred to as "Defendant")</strong></p>

<h2>PLAINT</h2>

<p>Most respectfully showeth:</p>

<ol>
<li>That the Plaintiff is a law-abiding citizen of Pakistan and presently residing at the address mentioned above.</li>

<li>That the Defendant entered into an Agreement to Sell dated <strong>[Date]</strong> with the Plaintiff for the sale of property situated at <strong>[Property Address]</strong> measuring <strong>[Area]</strong> for a consideration of Rs. <strong>[Amount]</strong>.</li>

<li>That the Plaintiff has paid the entire consideration amount of Rs. <strong>[Amount]</strong> to the Defendant as per the terms of the agreement.</li>

<li>That despite receiving full payment, the Defendant has failed and refused to execute the Sale Deed in favor of the Plaintiff.</li>

<li>That the Plaintiff has repeatedly requested the Defendant to perform his obligations under the agreement but the Defendant has deliberately avoided the same.</li>

<li>That the Plaintiff has no other adequate remedy except to seek specific performance of the contract.</li>

<li>That this Honorable Court has the jurisdiction to try this suit as the cause of action arose within its territorial limits.</li>

<li>That the present suit is within limitation and is filed in accordance with law.</li>
</ol>

<h2>PRAYER</h2>

<p>In view of the facts and circumstances stated above, it is most respectfully prayed that this Honorable Court may be pleased to:</p>

<ol type="a">
<li>Direct the Defendant to execute the Sale Deed in favor of the Plaintiff;</li>
<li>Award costs of the suit;</li>
<li>Grant any other relief which this Honorable Court deems fit and proper.</li>
</ol>

<br>
<p><strong>PLAINTIFF</strong></p>
<p>Through Counsel</p>

<br>
<p><strong>VERIFICATION</strong></p>
<p>I, <strong>[Plaintiff's Name]</strong>, S/o, D/o [Father's/Husband's Name], do hereby solemnly affirm and verify that the contents of the above plaint are true and correct to the best of my knowledge and belief.</p>

<br>
<p>_____________________<br>
<strong>PLAINTIFF</strong></p>

<p>Verified at <strong>[Place]</strong> on <strong>[Date]</strong></p>`
      },
      {
        "id": "5",
        "title": "Criminal Bail Application",
        "description": "Standard bail application for criminal cases",
        "category": "Criminal Law",
        "tags": ["Bail", "Criminal", "Application"],
        "content": `<h1>BAIL APPLICATION UNDER SECTION 497 CR.P.C</h1>

<p><strong>IN THE COURT OF SESSIONS JUDGE</strong><br>
<strong>[District Name]</strong></p>

<p><strong>Criminal Misc. No.</strong> ___________ of 20___</p>

<h2>IN THE MATTER OF:</h2>

<p><strong>[Applicant's Name]</strong><br>
S/o [Father's Name]<br>
Resident of [Complete Address]<br>
CNIC No. [CNIC Number]<br>
<strong>(Applicant/Accused)</strong></p>

<p><strong>VERSUS</strong></p>

<p><strong>The State</strong><br>
Through Station House Officer<br>
Police Station [Name]<br>
<strong>(Respondent)</strong></p>

<h2>APPLICATION FOR POST-ARREST BAIL</h2>

<p>Most respectfully showeth:</p>

<ol>
<li>That the Applicant has been falsely implicated in FIR No. <strong>[FIR Number]</strong> dated <strong>[Date]</strong> under sections <strong>[Sections]</strong> of PPC registered at Police Station <strong>[Name]</strong>.</li>

<li>That the Applicant was arrested by the police on <strong>[Date]</strong> and is currently in judicial custody.</li>

<li>That the Applicant is innocent and has been falsely implicated in the said case due to personal enmity.</li>

<li>That the allegations leveled against the Applicant are baseless and without any corroborative evidence.</li>

<li>That the Applicant is a respectable citizen with permanent residence and is not a flight risk.</li>

<li>That the Applicant has no previous criminal record and has always been a law-abiding citizen.</li>

<li>That the offence alleged against the Applicant is bailable in nature and the Applicant is entitled to bail as a matter of right.</li>

<li>That the further detention of the Applicant in custody would serve no useful purpose as the investigation has been completed and challan has been submitted.</li>

<li>That the Applicant is ready and willing to furnish bail bonds and surety to the satisfaction of this Honorable Court.</li>

<li>That the Applicant undertakes to appear before this Honorable Court on each and every date of hearing.</li>
</ol>

<h2>PRAYER</h2>

<p>In view of the facts and circumstances stated above, it is most respectfully prayed that this Honorable Court may be pleased to:</p>

<ol type="a">
<li>Admit the Applicant to post-arrest bail on furnishing bail bonds with surety;</li>
<li>Pass any other order which this Honorable Court deems fit and proper in the circumstances of the case.</li>
</ol>

<br>
<p><strong>APPLICANT</strong></p>
<p>Through Counsel</p>

<p>Place: <strong>[Place]</strong><br>
Date: <strong>[Date]</strong></p>`
      },
      {
        "id": "6",
        "title": "Property Sale Deed",
        "description": "Property transfer deed template following land registration requirements",
        "category": "Property Law",
        "tags": ["Property", "Sale Deed", "Transfer"],
        "content": `<h1>SALE DEED</h1>

<p>This DEED OF SALE is executed at <strong>[City]</strong> on this <strong>[Date]</strong> day of <strong>[Month]</strong>, <strong>[Year]</strong></p>

<h2>BETWEEN:</h2>

<p><strong>[Seller's Name]</strong><br>
S/o, D/o [Father's Name]<br>
Resident of [Complete Address]<br>
CNIC No. [CNIC Number]<br>
<strong>(Hereinafter referred to as "VENDOR/SELLER")</strong></p>

<p><strong>AND</strong></p>

<p><strong>[Buyer's Name]</strong><br>
S/o, D/o [Father's Name]<br>
Resident of [Complete Address]<br>
CNIC No. [CNIC Number]<br>
<strong>(Hereinafter referred to as "VENDEE/PURCHASER")</strong></p>

<h2>WHEREAS:</h2>

<ol type="A">
<li>The Vendor is the absolute owner and in lawful possession of the property described in Schedule "A" hereto.</li>

<li>The Vendor has agreed to sell and the Vendee has agreed to purchase the said property for a total consideration of Rs. <strong>[Amount in words] (Rs. [Amount in figures]/-)</strong>.</li>
</ol>

<h2>NOW THIS DEED WITNESSETH AS FOLLOWS:</h2>

<ol>
<li><strong>SALE:</strong> The Vendor hereby sells, transfers, and conveys unto the Vendee ALL THAT property more particularly described in Schedule "A" hereto together with all rights, easements, and appurtenances thereto.</li>

<li><strong>CONSIDERATION:</strong> The total consideration for the sale is Rs. <strong>[Amount]</strong> which has been paid by the Vendee to the Vendor as follows:
<ul>
<li>Rs. <strong>[Token Money]</strong> paid as token money on <strong>[Date]</strong></li>
<li>Rs. <strong>[Balance]</strong> paid at the time of execution of this deed</li>
</ul>
The Vendor hereby acknowledges receipt of the entire consideration amount.</li>

<li><strong>POSSESSION:</strong> The Vendor hereby delivers vacant, peaceful, and physical possession of the said property to the Vendee on the execution of this deed.</li>

<li><strong>TITLE:</strong> The Vendor hereby warrants that the property is free from all encumbrances, charges, liens, and claims.</li>

<li><strong>INDEMNITY:</strong> The Vendor undertakes to indemnify the Vendee against all claims, demands, and actions in respect of the said property.</li>
</ol>

<h2>SCHEDULE "A" - DESCRIPTION OF PROPERTY</h2>

<p><strong>Property Address:</strong> <strong>[Complete Address]</strong></p>

<p><strong>Particulars:</strong></p>
<ul>
<li>Khasra No.: <strong>[Number]</strong></li>
<li>Khewat No.: <strong>[Number]</strong></li>
<li>Khatoni No.: <strong>[Number]</strong></li>
<li>Total Area: <strong>[Area in Marlas/Kanals/Acres]</strong></li>
<li>Boundaries:
  <ul>
    <li>North: <strong>[Description]</strong></li>
    <li>South: <strong>[Description]</strong></li>
    <li>East: <strong>[Description]</strong></li>
    <li>West: <strong>[Description]</strong></li>
  </ul>
</li>
</ul>

<h2>WITNESSES:</h2>

<br>
<p><strong>VENDOR/SELLER:</strong></p>
<p>_____________________<br>
<strong>[Seller's Name]</strong><br>
CNIC: [Number]</p>

<br>
<p><strong>VENDEE/PURCHASER:</strong></p>
<p>_____________________<br>
<strong>[Buyer's Name]</strong><br>
CNIC: [Number]</p>

<br>
<p><strong>WITNESSES:</strong></p>

<p>1. _____________________<br>
Name: [Witness 1 Name]<br>
CNIC: [CNIC Number]<br>
Address: [Address]</p>

<p>2. _____________________<br>
Name: [Witness 2 Name]<br>
CNIC: [CNIC Number]<br>
Address: [Address]</p>`
      },
      {
        "id": "7",
        "title": "Divorce Petition",
        "description": "Petition for dissolution of marriage under family law",
        "category": "Family Law",
        "tags": ["Divorce", "Family Law", "Marriage"],
        "content": `<h1>PETITION FOR DISSOLUTION OF MARRIAGE</h1>
<h2>Under Section 10 of West Pakistan Family Courts Act, 1964</h2>

<p><strong>IN THE FAMILY COURT</strong><br>
<strong>[District Name]</strong></p>

<p><strong>Case No.</strong> ___________ of 20___</p>

<h2>BETWEEN:</h2>

<p><strong>[Petitioner's Name]</strong><br>
D/o, W/o [Father's/Husband's Name]<br>
Resident of [Complete Address]<br>
CNIC No. [CNIC Number]<br>
<strong>(Petitioner/Wife)</strong></p>

<p><strong>VERSUS</strong></p>

<p><strong>[Respondent's Name]</strong><br>
S/o [Father's Name]<br>
Resident of [Complete Address]<br>
CNIC No. [CNIC Number]<br>
<strong>(Respondent/Husband)</strong></p>

<h2>PETITION</h2>

<p>Most respectfully showeth:</p>

<ol>
<li>That the Petitioner was married to the Respondent on <strong>[Date]</strong> in accordance with Muslim law at <strong>[Place]</strong>.</li>

<li>That out of the wedlock, <strong>[Number]</strong> children were born namely:
<ul>
<li><strong>[Child 1 Name]</strong>, aged <strong>[Age]</strong> years</li>
<li><strong>[Child 2 Name]</strong>, aged <strong>[Age]</strong> years</li>
</ul>
</li>

<li>That after marriage, the Petitioner lived with the Respondent at <strong>[Address]</strong>.</li>

<li>That the Respondent has subjected the Petitioner to mental and physical cruelty by:
<ul>
<li>[Describe specific instances of cruelty]</li>
<li>[Additional grounds]</li>
</ul>
</li>

<li>That despite repeated efforts, it has become impossible for the Petitioner to continue living with the Respondent.</li>

<li>That the Petitioner has been constrained to file this petition due to the cruel behavior of the Respondent.</li>

<li>That the Petitioner seeks dissolution of marriage on the grounds of cruelty under Section 2 of the Dissolution of Muslim Marriages Act, 1939.</li>

<li>That the Petitioner is entitled to her dower amount of Rs. <strong>[Amount]</strong> which has not been paid by the Respondent.</li>

<li>That the Petitioner also seeks maintenance for herself and the minor children.</li>

<li>That this Honorable Court has jurisdiction to try this petition.</li>
</ol>

<h2>PRAYER</h2>

<p>In view of the facts and circumstances stated above, it is most respectfully prayed that this Honorable Court may be pleased to:</p>

<ol type="a">
<li>Declare the marriage between the Petitioner and Respondent dissolved;</li>
<li>Grant custody of minor children to the Petitioner;</li>
<li>Direct the Respondent to pay the dower amount of Rs. <strong>[Amount]</strong>;</li>
<li>Direct the Respondent to pay maintenance for the Petitioner and minor children;</li>
<li>Award costs of the petition;</li>
<li>Grant any other relief which this Honorable Court deems fit and proper.</li>
</ol>

<br>
<p><strong>PETITIONER</strong></p>
<p>Through Counsel</p>

<br>
<p><strong>VERIFICATION</strong></p>
<p>I, <strong>[Petitioner's Name]</strong>, D/o [Father's Name], do hereby solemnly affirm and verify that the contents of the above petition are true and correct to the best of my knowledge and belief.</p>

<br>
<p>_____________________<br>
<strong>PETITIONER</strong></p>

<p>Verified at <strong>[Place]</strong> on <strong>[Date]</strong></p>`
      },
      {
        "id": "8",
        "title": "Writ Petition (Constitutional)",
        "description": "Constitutional petition template for fundamental rights violations",
        "category": "Constitutional Law",
        "tags": ["Writ Petition", "Constitutional", "Fundamental Rights"],
        "content": `<h1>CONSTITUTIONAL PETITION</h1>
<h2>Under Article 199 of the Constitution of Pakistan, 1973</h2>

<p><strong>IN THE [HIGH COURT NAME] HIGH COURT</strong><br>
<strong>[Bench Name]</strong></p>

<p><strong>W.P. No.</strong> ___________ of 20___</p>

<h2>IN THE MATTER OF:</h2>

<p><strong>[Petitioner's Name]</strong><br>
S/o, D/o [Father's Name]<br>
Resident of [Complete Address]<br>
CNIC No. [CNIC Number]<br>
<strong>(PETITIONER)</strong></p>

<p><strong>VERSUS</strong></p>

<ol>
<li><strong>[Respondent 1 - Usually Government Authority]</strong><br>
Through [Designation]<br>
[Address]<br>
<strong>(RESPONDENT NO. 1)</strong></li>

<li><strong>[Respondent 2]</strong><br>
[Designation/Description]<br>
[Address]<br>
<strong>(RESPONDENT NO. 2)</strong></li>
</ol>

<h2>CONSTITUTIONAL PETITION</h2>

<p>Most respectfully showeth:</p>

<ol>
<li>That the Petitioner is a law-abiding citizen of Pakistan and is presently residing at the address mentioned above.</li>

<li>That the fundamental rights of the Petitioner guaranteed under Articles <strong>[Relevant Articles - e.g., 9, 10, 10-A, 14, 25]</strong> of the Constitution of Pakistan have been violated by the Respondents.</li>

<li>That on <strong>[Date]</strong>, the Respondents have:
<ul>
<li>[Describe the illegal/unconstitutional action taken]</li>
<li>[Additional details of the violation]</li>
</ul>
</li>

<li>That the actions of the Respondents are:
<ul>
<li>Illegal and without lawful authority;</li>
<li>Violative of the fundamental rights guaranteed under the Constitution;</li>
<li>Arbitrary, capricious, and malafide;</li>
<li>Contrary to the principles of natural justice.</li>
</ul>
</li>

<li>That the Petitioner has no alternative remedy available and has been constrained to file this Constitutional Petition.</li>

<li>That the Petitioner has a legal right to seek protection of fundamental rights under Article 199 of the Constitution.</li>

<li>That this Honorable Court has the jurisdiction under Article 199 to issue appropriate writs, orders, or directions.</li>

<li>That the impugned action/order dated <strong>[Date]</strong> is illegal, void, and of no legal effect.</li>

<li>That the Petitioner has approached this Honorable Court with clean hands and has not suppressed any material fact.</li>
</ol>

<h2>GROUNDS</h2>

<ol type="A">
<li><strong>Violation of Article [X]:</strong> [Detailed explanation of how this fundamental right was violated]</li>

<li><strong>Lack of Jurisdiction:</strong> [If applicable, explain how respondents acted beyond their jurisdiction]</li>

<li><strong>Violation of Natural Justice:</strong> [If applicable, explain procedural irregularities]</li>

<li><strong>Malafide Exercise of Power:</strong> [If applicable, explain arbitrary or discriminatory treatment]</li>
</ol>

<h2>PRAYER</h2>

<p>In view of the facts and circumstances stated above, and in the interest of justice, it is most respectfully prayed that this Honorable Court may be pleased to:</p>

<ol type="a">
<li>Issue a writ in the nature of <strong>[Mandamus/Prohibition/Certiorari/Quo Warranto/Habeas Corpus]</strong> directing the Respondents to <strong>[specific relief sought]</strong>;</li>

<li>Declare the impugned order/action dated <strong>[Date]</strong> as illegal, unconstitutional, void, and of no legal effect;</li>

<li>Direct the Respondents to restore the rights of the Petitioner;</li>

<li>Award costs of the petition;</li>

<li>Grant any other relief which this Honorable Court deems fit and proper in the circumstances of the case.</li>
</ol>

<br>
<p><strong>PETITIONER</strong></p>
<p>Through Counsel</p>

<br>
<p><strong>VERIFICATION</strong></p>
<p>I, <strong>[Petitioner's Name]</strong>, S/o, D/o [Father's Name], do hereby solemnly affirm and verify that the contents of the above petition are true and correct to the best of my knowledge and belief and nothing material has been concealed therefrom.</p>

<br>
<p>_____________________<br>
<strong>PETITIONER</strong></p>

<p>Verified at <strong>[Place]</strong> on <strong>[Date]</strong></p>`
      },
      {
        "id": "9",
        "title": "Legal Notice",
        "description": "Formal legal notice template for pre-litigation communication",
        "category": "Legal Documents",
        "tags": ["Legal Notice", "Pre-Litigation", "Formal"],
        "content": `<h1>LEGAL NOTICE</h1>

<p><strong>Date:</strong> <strong>[Date]</strong></p>

<p><strong>To,</strong><br>
<strong>[Recipient's Name]</strong><br>
[Designation/Title]<br>
[Complete Address]</p>

<p><strong>Subject: Legal Notice under Section [X] of [Act Name]</strong></p>

<p>Dear Sir/Madam,</p>

<p>Under instructions from and on behalf of my client <strong>[Client's Name]</strong>, S/o, D/o [Father's Name], resident of <strong>[Address]</strong>, CNIC No. <strong>[CNIC Number]</strong> (hereinafter referred to as "my client"), I serve upon you this legal notice as follows:</p>

<h2>1. FACTS OF THE CASE:</h2>

<ol>
<li>That my client and your goodself entered into an agreement dated <strong>[Date]</strong> whereby <strong>[describe the agreement/transaction]</strong>.</li>

<li>That as per the terms and conditions of the said agreement, you were required to <strong>[obligations]</strong>.</li>

<li>That my client has fulfilled all his/her obligations under the agreement by <strong>[describe compliance]</strong>.</li>

<li>That despite repeated requests and reminders, you have failed, neglected, and refused to fulfill your contractual obligations.</li>

<li>That your failure to perform the contract has caused substantial financial loss and mental agony to my client.</li>
</ol>

<h2>2. LEGAL POSITION:</h2>

<p>Your actions/inactions constitute a clear breach of contract and violation of <strong>[relevant laws/sections]</strong>. Under the law, my client is entitled to:</p>
<ul>
<li>Specific performance of the contract;</li>
<li>Damages for breach of contract;</li>
<li>Interest on the outstanding amount;</li>
<li>Compensation for mental agony and harassment.</li>
</ul>

<h2>3. NOTICE:</h2>

<p>Under instructions from my client and under the relevant provisions of law, I hereby call upon you to:</p>

<ol>
<li><strong>[Specific demand - e.g., "Pay the outstanding amount of Rs. [Amount]"]</strong></li>
<li><strong>[Additional demands]</strong></li>
<li>Compensate my client for all losses suffered;</li>
</ol>

<p><strong>within SEVEN (07) days</strong> from the receipt of this notice, failing which my client shall be constrained to initiate appropriate legal proceedings against you without any further notice, and in that eventuality, you shall be liable for all costs, damages, and consequences.</p>

<h2>4. WITHOUT PREJUDICE:</h2>

<p>This notice is issued without prejudice to any and all rights, remedies, claims, and defenses available to my client under law, all of which are expressly reserved.</p>

<p>Please treat this notice as extremely urgent and act accordingly.</p>

<br>
<p>Yours faithfully,</p>

<br>
<p>_____________________<br>
<strong>[Advocate's Name]</strong><br>
Advocate High Court<br>
Enrolment No. [Number]<br>
On behalf of <strong>[Client's Name]</strong></p>

<br>
<p><strong>Address for Service:</strong><br>
[Law Firm Name]<br>
[Complete Address]<br>
Phone: [Number]<br>
Email: [Email]</p>

<br>
<p><strong>ACKNOWLEDGMENT OF RECEIPT:</strong></p>

<p>I, <strong>[Recipient's Name]</strong>, acknowledge receipt of the above legal notice on <strong>[Date]</strong>.</p>

<br>
<p>_____________________<br>
Signature of Recipient</p>`
      },
      {
        "id": "10",
        "title": "Affidavit",
        "description": "General affidavit template for sworn statements",
        "category": "Legal Documents",
        "tags": ["Affidavit", "Sworn Statement", "Legal"],
        "content": `<h1>AFFIDAVIT</h1>

<p>I, <strong>[Deponent's Name]</strong>, S/o, D/o [Father's Name], aged about <strong>[Age]</strong> years, resident of <strong>[Complete Address]</strong>, holder of CNIC No. <strong>[CNIC Number]</strong>, do hereby solemnly affirm and state on oath as under:</p>

<ol>
<li>That I am the <strong>[relationship/designation - e.g., "Director of the Company"]</strong> and am fully conversant with the facts and circumstances of the present case, hence competent to swear this affidavit.</li>

<li>That <strong>[state the facts - first major point]</strong>.</li>

<li>That <strong>[state the facts - second major point]</strong>.</li>

<li>That <strong>[state the facts - third major point]</strong>.</li>

<li>That <strong>[state the facts - fourth major point]</strong>.</li>

<li>That I have not suppressed any material fact and the contents of this affidavit are true to the best of my knowledge and belief.</li>

<li>That I have read over and understood the contents of this affidavit which are correct and I am signing the same voluntarily.</li>
</ol>

<br>
<p><strong>DEPONENT</strong></p>

<br>
<p>_____________________<br>
<strong>[Deponent's Name]</strong><br>
CNIC: [Number]</p>

<br>
<p><strong>VERIFICATION</strong></p>

<p>Verified at <strong>[Place]</strong> on this <strong>[Date]</strong> day of <strong>[Month]</strong>, <strong>[Year]</strong> that the contents of the above affidavit are true and correct to the best of my knowledge and belief and nothing has been concealed therein.</p>

<br>
<p>_____________________<br>
<strong>DEPONENT</strong></p>

<br>
<br>
<p><strong>SOLEMNLY AFFIRMED AND SIGNED</strong><br>
before me at <strong>[Place]</strong><br>
on <strong>[Date]</strong></p>

<br>
<br>
<p>_____________________<br>
<strong>OATH COMMISSIONER/NOTARY PUBLIC/MAGISTRATE</strong></p>

<p>Seal:</p>`
      },
      {
        "id": "11",
        "title": "Appeal Brief",
        "description": "Appellate court brief template for higher court appeals",
        "category": "Appellate Practice",
        "tags": ["Appeal", "Brief", "Appellate Court"],
        "content": `<h1>MEMORANDUM OF APPEAL</h1>

<p><strong>IN THE [APPELLATE COURT NAME]</strong><br>
<strong>[Bench Name]</strong></p>

<p><strong>Appeal No.</strong> ___________ of 20___</p>

<p><strong>Against the Judgment/Order dated [Date] passed by [Lower Court Name]</strong><br>
<strong>in [Case Title and Number]</strong></p>

<h2>BETWEEN:</h2>

<p><strong>[Appellant's Name]</strong><br>
S/o, D/o [Father's Name]<br>
Resident of [Complete Address]<br>
CNIC No. [CNIC Number]<br>
<strong>(APPELLANT)</strong><br>
<em>(Original Plaintiff/Defendant)</em></p>

<p><strong>VERSUS</strong></p>

<p><strong>[Respondent's Name]</strong><br>
S/o, D/o [Father's Name]<br>
Resident of [Complete Address]<br>
CNIC No. [CNIC Number]<br>
<strong>(RESPONDENT)</strong><br>
<em>(Original Defendant/Plaintiff)</em></p>

<h2>MEMORANDUM OF APPEAL</h2>

<p>The Appellant most respectfully submits this appeal against the judgment/order dated <strong>[Date]</strong> passed by the <strong>[Lower Court Name]</strong> on the following grounds:</p>

<h2>GROUNDS OF APPEAL:</h2>

<ol>
<li>That the learned trial court has erred in law and facts in holding that <strong>[describe the finding]</strong>.</li>

<li>That the impugned judgment is contrary to law, facts, and evidence on record.</li>

<li>That the learned trial court has misread and misinterpreted the evidence on record.</li>

<li>That the learned trial court has failed to consider material evidence produced by the Appellant.</li>

<li>That the learned trial court has wrongly appreciated the documentary evidence.</li>

<li>That the findings of the learned trial court are based on conjectures and surmises rather than evidence.</li>

<li>That the learned trial court has erred in not considering <strong>[specific legal point]</strong>.</li>

<li>That the impugned judgment is perverse and suffers from material irregularities.</li>

<li>That the learned trial court has passed the judgment in violation of principles of natural justice.</li>

<li>That the impugned order has caused grave miscarriage of justice to the Appellant.</li>
</ol>

<h2>FACTS OF THE CASE:</h2>

<ol>
<li>That <strong>[brief background of the original case]</strong>.</li>

<li>That the case was decided by the learned trial court vide impugned judgment dated <strong>[Date]</strong> whereby <strong>[describe the decision]</strong>.</li>

<li>That the Appellant is aggrieved by the said judgment and has filed this appeal within the prescribed period of limitation.</li>
</ol>

<h2>LEGAL ARGUMENTS:</h2>

<h3>Point No. 1: [Legal Issue]</h3>
<p><strong>[Detailed legal argument with citations]</strong></p>

<h3>Point No. 2: [Legal Issue]</h3>
<p><strong>[Detailed legal argument with citations]</strong></p>

<h3>Point No. 3: [Legal Issue]</h3>
<p><strong>[Detailed legal argument with citations]</strong></p>

<h2>PRAYER:</h2>

<p>In view of the facts and circumstances of the case and in the interest of justice, it is most respectfully prayed that this Honorable Court may be pleased to:</p>

<ol type="a">
<li>Allow this appeal and set aside the impugned judgment/order dated <strong>[Date]</strong>;</li>

<li>Pass judgment in favor of the Appellant;</li>

<li>Remand the case back to the trial court for fresh decision, if deemed necessary;</li>

<li>Award costs of the appeal;</li>

<li>Grant any other relief which this Honorable Court deems fit and proper.</li>
</ol>

<br>
<p><strong>APPELLANT</strong></p>
<p>Through Counsel</p>

<p>Place: <strong>[Place]</strong><br>
Date: <strong>[Date]</strong></p>`
      },
      {
        "id": "12",
        "title": "Company Registration",
        "description": "Corporate registration documents for SECP filing",
        "category": "Corporate Law",
        "tags": ["Company", "Registration", "Corporate"],
        "content": `<h1>APPLICATION FOR INCORPORATION OF COMPANY</h1>
<h2>Under Section 15 of the Companies Act, 2017</h2>

<p><strong>TO THE REGISTRAR</strong><br>
<strong>Securities and Exchange Commission of Pakistan (SECP)</strong></p>

<h2>PARTICULARS OF THE PROPOSED COMPANY</h2>

<p><strong>1. NAME OF THE COMPANY:</strong> <strong>[Company Name]</strong> (Private) Limited</p>

<p><strong>2. TYPE OF COMPANY:</strong> Private Limited Company</p>

<p><strong>3. REGISTERED OFFICE:</strong> <strong>[Complete Address]</strong></p>

<p><strong>4. AUTHORIZED CAPITAL:</strong> Rs. <strong>[Amount]</strong> divided into <strong>[Number]</strong> ordinary shares of Rs. <strong>[Value]</strong> each</p>

<p><strong>5. PRINCIPAL BUSINESS ACTIVITY:</strong> <strong>[Description]</strong></p>

<h2>MEMORANDUM OF ASSOCIATION</h2>

<ol type="I">
<li><strong>NAME:</strong> The name of the Company is <strong>[Company Name]</strong> (Private) Limited.</li>

<li><strong>REGISTERED OFFICE:</strong> The registered office of the Company will be situated in <strong>[Province]</strong>, Pakistan.</li>

<li><strong>OBJECTS:</strong> The objects for which the Company is established are:

<p><strong>Main Objects:</strong></p>
<ol type="a">
<li>To carry on business of <strong>[main business activity]</strong>;</li>
<li>To <strong>[additional business activities]</strong>;</li>
<li>To engage in all activities ancillary or incidental to the above objects.</li>
</ol>

<p><strong>Ancillary Objects:</strong></p>
<ol type="a">
<li>To acquire, purchase, lease, or otherwise obtain property and rights;</li>
<li>To borrow money and secure payment by mortgage or charge;</li>
<li>To enter into contracts and agreements for business purposes;</li>
<li>To do all such things as are conducive to the attainment of the above objects.</li>
</ol>
</li>

<li><strong>LIABILITY:</strong> The liability of the members is limited to the amount unpaid on shares held by them.</li>

<li><strong>CAPITAL:</strong> The authorized share capital of the Company is Rs. <strong>[Amount]</strong> divided into <strong>[Number]</strong> ordinary shares of Rs. <strong>[Value]</strong> each.</li>
</ol>

<h2>SUBSCRIBERS TO MEMORANDUM</h2>

<table border="1" cellpadding="5">
<tr>
<th>Name & Address</th>
<th>CNIC No.</th>
<th>No. of Shares</th>
<th>Signature</th>
</tr>
<tr>
<td><strong>[Subscriber 1 Name]</strong><br>[Address]</td>
<td>[CNIC]</td>
<td>[Number]</td>
<td>_____________</td>
</tr>
<tr>
<td><strong>[Subscriber 2 Name]</strong><br>[Address]</td>
<td>[CNIC]</td>
<td>[Number]</td>
<td>_____________</td>
</tr>
<tr>
<td><strong>[Subscriber 3 Name]</strong><br>[Address]</td>
<td>[CNIC]</td>
<td>[Number]</td>
<td>_____________</td>
</tr>
</table>

<h2>WITNESSES TO SIGNATURES:</h2>

<p>1. _____________________<br>
Name: [Witness Name]<br>
CNIC: [Number]<br>
Address: [Address]</p>

<p>2. _____________________<br>
Name: [Witness Name]<br>
CNIC: [Number]<br>
Address: [Address]</p>

<h2>DIRECTORS OF THE COMPANY</h2>

<ol>
<li><strong>[Director 1 Name]</strong><br>
CNIC: [Number]<br>
Address: [Address]</li>

<li><strong>[Director 2 Name]</strong><br>
CNIC: [Number]<br>
Address: [Address]</li>

<li><strong>[Director 3 Name]</strong><br>
CNIC: [Number]<br>
Address: [Address]</li>
</ol>

<h2>COMPANY SECRETARY</h2>

<p><strong>Name:</strong> [Secretary Name]<br>
<strong>CNIC:</strong> [Number]<br>
<strong>Address:</strong> [Address]</p>

<h2>DECLARATION</h2>

<p>I, <strong>[Declarant Name]</strong>, one of the persons named in the Articles of Association as a Director of <strong>[Company Name]</strong> (Private) Limited, do solemnly and sincerely declare that:</p>

<ol>
<li>All requirements of the Companies Act, 2017, in respect of registration and matters precedent and incidental thereto have been complied with;</li>

<li>I am authorized by all subscribers to the Memorandum and Articles of Association to make this declaration;</li>

<li>The information given in this application is correct to the best of my knowledge and belief.</li>
</ol>

<br>
<p>_____________________<br>
<strong>DECLARANT</strong></p>

<p>Date: <strong>[Date]</strong><br>
Place: <strong>[Place]</strong></p>`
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