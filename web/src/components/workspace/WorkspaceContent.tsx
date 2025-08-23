import { useState, useCallback, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { IntegrationPills } from './IntegrationPills';
import { ChatInterface } from './ChatInterface';
import { getChatById } from '@/data/workspace/mock-chats';
import type { Message, Chat } from '@/types/chat';
import { toast } from 'sonner';
import { 
  FileText,
  FileCheck,
  Scale,
  Users,
  Mail,
  Calendar,
  FileBarChart,
  Briefcase
} from 'lucide-react';
import { SidebarTrigger } from '@/components/ui/sidebar';

interface WorkspaceContentProps {
  chatId?: string;
}


export const WorkspaceContent = ({ 
  chatId
}: WorkspaceContentProps) => {
  const [currentChat, setCurrentChat] = useState<Chat | null>(null);
  const [isInChatMode, setIsInChatMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [formError, setFormError] = useState<string>('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Load existing chat if chatId is provided
  useEffect(() => {
    console.log('Loading chat with ID:', chatId);
    setIsInitialLoading(true);
    
    // Simulate loading delay
    setTimeout(() => {
      if (chatId) {
        const chat = getChatById(chatId);
        console.log('Found chat:', chat);
        if (chat) {
          setCurrentChat(chat);
          setIsInChatMode(true);
          toast.success('Chat loaded successfully');
        } else {
          console.warn(`Chat not found for ID: ${chatId}`);
          setCurrentChat(null);
          setIsInChatMode(false);
          toast.error(`Chat not found: ${chatId}`);
        }
      } else {
        setCurrentChat(null);
        setIsInChatMode(false);
      }
      setIsInitialLoading(false);
    }, 500);
  }, [chatId]);

  // Keyboard navigation for workspace
  useEffect(() => {
    if (!isInChatMode && !isInitialLoading) {
      const handleKeyDown = (e: KeyboardEvent) => {
        // Cmd/Ctrl + K to focus search input
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
          e.preventDefault();
          searchInputRef.current?.focus();
        }
        
        // Forward slash to focus search input
        if (e.key === '/' && document.activeElement !== searchInputRef.current) {
          e.preventDefault();
          searchInputRef.current?.focus();
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isInChatMode, isInitialLoading]);

  // Handle starting a new chat
  const handleStartChat = useCallback((initialMessage: string) => {
    try {
      const newChatId = `chat-${Date.now()}`;
      const newChat: Chat = {
        id: newChatId,
        title: generateChatTitle(initialMessage),
        messages: [
          {
            id: `msg-${Date.now()}`,
            content: initialMessage,
            from: 'user',
            timestamp: new Date(),
          }
        ]
      };

      setCurrentChat(newChat);
      setIsInChatMode(true);
      setIsLoading(true);

      // Navigate to new chat URL
      window.history.pushState({}, '', `/chat/${newChatId}`);
      toast.success('New chat started');

      // Simulate AI response
      setTimeout(() => {
        try {
          const aiResponse: Message = {
            id: `msg-${Date.now() + 1}`,
            content: generateAIResponse(initialMessage),
            from: 'assistant',
            timestamp: new Date(),
          };

          setCurrentChat(prev => prev ? {
            ...prev,
            messages: [...prev.messages, aiResponse]
          } : null);
          setIsLoading(false);
        } catch (error) {
          console.error('Error generating AI response:', error);
          toast.error('Failed to get AI response');
          setIsLoading(false);
        }
      }, 1500 + Math.random() * 2000);
    } catch (error) {
      console.error('Error starting chat:', error);
      toast.error('Failed to start chat');
      setIsLoading(false);
    }
  }, []);

  // Handle sending messages in existing chat
  const handleSendMessage = useCallback((content: string) => {
    if (!currentChat) {
      toast.error('No active chat found');
      return;
    }

    try {
      const userMessage: Message = {
        id: `msg-${Date.now()}`,
        content,
        from: 'user',
        timestamp: new Date(),
      };

      setCurrentChat(prev => prev ? {
        ...prev,
        messages: [...prev.messages, userMessage]
      } : null);
      setIsLoading(true);

      // Simulate AI response
      setTimeout(() => {
        try {
          const aiResponse: Message = {
            id: `msg-${Date.now() + 1}`,
            content: generateAIResponse(content),
            from: 'assistant',
            timestamp: new Date(),
          };

          setCurrentChat(prev => prev ? {
            ...prev,
            messages: [...prev.messages, aiResponse]
          } : null);
          setIsLoading(false);
        } catch (error) {
          console.error('Error generating AI response:', error);
          toast.error('Failed to get AI response');
          setIsLoading(false);
        }
      }, 1500 + Math.random() * 2000);
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
      setIsLoading(false);
    }
  }, [currentChat]);

  // Handle going back to workspace
  const handleBackToWorkspace = useCallback(() => {
    setIsInChatMode(false);
    window.history.pushState({}, '', '/chat');
  }, []);

  // Generate chat title from first message
  const generateChatTitle = (message: string): string => {
    const keywords = [
      { words: ['contract', 'agreement'], title: 'Contract Review' },
      { words: ['due diligence', 'property'], title: 'Due Diligence' },
      { words: ['litigation', 'lawsuit', 'case'], title: 'Litigation Strategy' },
      { words: ['merger', 'acquisition'], title: 'M&A Transaction' },
      { words: ['employment', 'employee'], title: 'Employment Matter' },
      { words: ['compliance', 'regulation'], title: 'Compliance Review' }
    ];

    const lowerMessage = message.toLowerCase();
    for (const keyword of keywords) {
      if (keyword.words.some(word => lowerMessage.includes(word))) {
        return keyword.title;
      }
    }

    return 'Legal Consultation';
  };

  // Generate AI response
  const generateAIResponse = (userMessage: string): string => {
    // Check if the message matches one of our action button prompts
    const lowerMessage = userMessage.toLowerCase();
    
    // Draft Document Response
    if (lowerMessage.includes('draft legal document')) {
      return `# Legal Document Template

## Contract Agreement Template

**AGREEMENT** made this _____ day of _________, 2024, between:

**Party A:** ___________________________ ("Party A")
**Party B:** ___________________________ ("Party B")

### 1. RECITALS
WHEREAS, [background information];
WHEREAS, [additional context];

### 2. TERMS AND CONDITIONS

#### 2.1 **Obligations of Party A**
- [Specific obligation 1]
- [Specific obligation 2]
- [Specific obligation 3]

#### 2.2 **Obligations of Party B**
- [Specific obligation 1]
- [Specific obligation 2]
- [Specific obligation 3]

#### 2.3 **Payment Terms**
- Amount: $__________
- Due Date: ___________
- Payment Method: ___________

#### 2.4 **Term and Termination**
- Effective Date: ___________
- Expiration: ___________
- Termination Conditions: ___________

### 3. GENERAL PROVISIONS

#### 3.1 **Governing Law**
This Agreement shall be governed by the laws of [State/Country].

#### 3.2 **Entire Agreement**
This Agreement constitutes the entire agreement between the parties.

#### 3.3 **Amendments**
Any amendments must be in writing and signed by both parties.

---
**IN WITNESS WHEREOF**, the parties have executed this Agreement.

**Party A:** _____________________ Date: _______
**Party B:** _____________________ Date: _______

> **Note**: This is a template document. Please customize all bracketed sections and consult with legal counsel before execution.

*Generated by Lexa AI Legal Assistant*`;
    }
    
    // Review Table Response
    if (lowerMessage.includes('review table')) {
      return `# Document Review Analysis Table

| Section/Clause | Issue Identified | Risk Level | Recommendation | Action Required | Status |
|---|---|---|---|---|---|
| **Section 1: Definitions** | Ambiguous terms | Medium | Define "commercially reasonable efforts" | Clarify language | Pending |
| **Section 3: Payment Terms** | No late penalty clause | High | Add interest on overdue payments | Insert penalty clause | Pending |
| **Section 5: Intellectual Property** | Ownership unclear | High | Specify IP ownership rights | Add IP clause | Pending |
| **Section 7: Liability** | Unlimited liability | Medium | Cap liability at contract value | Modify liability terms | Pending |
| **Section 9: Termination** | No notice period | Medium | Add 30-day notice requirement | Insert notice clause | Pending |
| **Section 11: Governing Law** | Jurisdiction unclear | Low | Specify court jurisdiction | Add jurisdiction clause | Pending |

## Summary of Key Issues

### **Critical Issues (3)**
- Payment terms lack enforcement mechanism
- Intellectual property ownership ambiguous
- Unlimited liability exposure

### **Medium Priority (3)**
- Ambiguous definitions throughout
- Liability cap needed
- Termination notice requirements

### **Low Priority (1)**
- Jurisdiction clarification needed

## Next Steps
1. **Priority 1**: Address critical issues before execution
2. **Priority 2**: Resolve medium-risk items
3. **Priority 3**: Clean up low-priority items

*Generated by Lexa AI Legal Assistant*`;
    }
    
    // Legal Analysis Response
    if (lowerMessage.includes('legal analysis')) {
      return `# Comprehensive Legal Analysis

## Executive Summary
This legal analysis examines the key legal issues, applicable law, and strategic considerations for the matter at hand.

## 1. LEGAL FRAMEWORK

### Applicable Statutes
- **Primary Statute**: [Relevant Code Section]
- **Supporting Regulations**: [CFR/State Regulations]
- **Recent Amendments**: [Date and changes]

### Case Law Precedents
#### Controlling Authority
- **Smith v. Jones** (2023) - Establishes standard for [legal principle]
- **ABC Corp. v. XYZ Ltd.** (2022) - Clarifies liability scope

#### Persuasive Authority
- **Federal Circuit**: Similar factual pattern in [Case Name]
- **State Decisions**: Trending toward [legal trend]

## 2. ISSUE ANALYSIS

### Primary Legal Issues
1. **Contract Interpretation**
   - Standard: Plain meaning rule applies
   - Analysis: Terms are clear and unambiguous
   - Conclusion: Favors Party A's interpretation

2. **Breach of Duty**
   - Standard: Reasonable care under circumstances
   - Analysis: Actions fell below industry standard
   - Conclusion: Potential liability exists

3. **Damages Assessment**
   - Standard: Foreseeable and quantifiable harm
   - Analysis: Economic losses directly traceable
   - Conclusion: Damages range $50K-$150K

## 3. RISK ASSESSMENT

| Legal Theory | Strength | Likelihood of Success | Potential Exposure |
|---|---|---|---|
| Breach of Contract | Strong | 75% | $100,000 |
| Negligence | Moderate | 60% | $75,000 |
| Statutory Violation | Weak | 25% | $25,000 |

## 4. STRATEGIC RECOMMENDATIONS

### Immediate Actions
- [ ] Preserve relevant documentation
- [ ] Interview key witnesses
- [ ] Conduct internal investigation

### Litigation Strategy
- **Strengths**: Clear contractual terms, documented damages
- **Weaknesses**: Potential contributory negligence
- **Settlement Range**: $75,000 - $125,000

### Risk Mitigation
- Implement compliance protocols
- Update contractual language
- Enhanced documentation procedures

> **Disclaimer**: This analysis is for informational purposes only and does not constitute legal advice.

*Generated by Lexa AI Legal Assistant*`;
    }
    
    // Case Summary Response
    if (lowerMessage.includes('case summary')) {
      return `# Case Summary Analysis

## Case Information
- **Case Name**: *[Plaintiff] v. [Defendant]*
- **Court**: [Jurisdiction and Court Level]
- **Date**: [Decision Date]
- **Citation**: [Legal Citation]
- **Judge**: [Presiding Judge]

## Factual Background

### Parties
- **Plaintiff**: [Brief description of plaintiff]
- **Defendant**: [Brief description of defendant]
- **Third Parties**: [If applicable]

### Facts
The case arose when [brief factual summary]. Key events include:
- **[Date]**: Initial incident/agreement
- **[Date]**: Dispute emergence
- **[Date]**: Legal action commenced

## Legal Issues Presented

### Primary Issues
1. **Contract Formation**: Whether valid contract existed between parties
2. **Breach Analysis**: Whether defendant's actions constituted material breach
3. **Damages**: Appropriate measure and calculation of damages

### Secondary Issues
- Statute of limitations applicability
- Jurisdiction and venue questions
- Discovery disputes

## Court's Analysis & Holding

### Legal Standards Applied
- **Contract Law**: Applied traditional formation requirements
- **Damages**: Used expectation damages standard
- **Evidence**: Followed [jurisdiction] evidence rules

### Court's Reasoning
The court found that:
1. Valid contract existed based on [reasoning]
2. Material breach occurred when [specific actions]
3. Damages were properly calculated using [method]

### Final Holding
> **HELD**: [Court's ultimate decision and ruling]

## Significance & Impact

### Legal Precedent
- Clarifies contract formation standards
- Establishes damages calculation method
- Provides guidance on [specific legal area]

### Practical Impact
- **For Businesses**: [Implications for commercial entities]
- **For Consumers**: [Consumer protection implications]
- **For Legal Practice**: [Practice considerations]

## Key Takeaways

### **Practice Points**
- Always document contract negotiations
- Include clear performance standards
- Specify damages calculation methods

### **Legal Principles**
- Good faith dealing requirement reinforced
- Mitigation of damages obligation confirmed
- Notice requirements strictly enforced

*Generated by Lexa AI Legal Assistant*`;
    }
    
    // Meeting Notes Response
    if (lowerMessage.includes('meeting notes')) {
      return `# Legal Meeting Notes Template

## Meeting Information
- **Date**: ${new Date().toLocaleDateString()}
- **Time**: [Start Time] - [End Time]
- **Location**: [Physical/Virtual Location]
- **Meeting Type**: [Client Meeting/Strategy Session/Court Conference]

## Attendees
### Legal Team
- [ ] [Attorney Name] - [Role]
- [ ] [Attorney Name] - [Role]  
- [ ] [Paralegal Name] - [Role]

### Client/External Parties
- [ ] [Client Name] - [Title/Role]
- [ ] [Other Party] - [Title/Role]

## Agenda Items

### 1. Case Status Update
- **Current Phase**: [Discovery/Motion Practice/Settlement]
- **Recent Developments**: [Key updates since last meeting]
- **Upcoming Deadlines**: [Critical dates approaching]

### 2. Strategic Discussion
- **Options Reviewed**: [Available strategies discussed]
- **Client Preferences**: [Client's stated objectives]
- **Risk Assessment**: [Potential risks and mitigation]

### 3. Action Items & Next Steps

| Task | Assigned To | Due Date | Priority | Status |
|---|---|---|---|---|
| [Specific task 1] | [Name] | [Date] | High | Pending |
| [Specific task 2] | [Name] | [Date] | Medium | Pending |
| [Specific task 3] | [Name] | [Date] | Low | Pending |

## Key Decisions Made

### Financial Decisions
- **Budget Approval**: [Amount and scope]
- **Settlement Authority**: [Client's authorization limits]
- **Cost Estimates**: [Updated projections]

### Strategic Decisions  
- **Discovery Scope**: [What will be requested/produced]
- **Motion Strategy**: [Which motions to file]
- **Settlement Approach**: [Negotiation parameters]

## Client Instructions & Preferences
- [Specific client directives]
- [Risk tolerance indicators]
- [Communication preferences]

## Follow-up Actions

### Immediate (Next 7 Days)
- [ ] [Urgent task 1]
- [ ] [Urgent task 2]

### Short-term (Next 30 Days)
- [ ] [Important task 1]  
- [ ] [Important task 2]

### Long-term (Next 90 Days)
- [ ] [Strategic task 1]
- [ ] [Strategic task 2]

## Next Meeting
- **Proposed Date**: [Date]
- **Agenda Preview**: [Key topics for next meeting]
- **Pre-meeting Requirements**: [What to prepare]

---
**Meeting Notes Prepared By**: [Attorney Name]  
**Distribution**: [Who receives these notes]  
**Confidentiality**: Attorney-Client Privileged

*Generated by Lexa AI Legal Assistant*`;
    }
    
    // Draft Email Response
    if (lowerMessage.includes('draft email') || lowerMessage.includes('professional legal email')) {
      return `# Professional Legal Email Template

## Email Draft

**Subject**: Re: [Matter Description] - [Specific Purpose]

---

**From**: [Your Name] <[your.email@firm.com]>  
**To**: [Recipient Name] <[recipient@email.com]>  
**Date**: ${new Date().toLocaleDateString()}  
**Re**: [Matter Reference/Case Number]

---

Dear [Mr./Ms. Last Name],

I am writing regarding [specific matter/case]. [Opening paragraph with purpose and context].

### Background
[Provide relevant background information that sets context for your communication]

### Current Status
[Update on current developments, deadlines, or requirements]

### Required Actions
Based on our review, the following actions are needed:

1. **[Action Item 1]**: [Description and timeline]
2. **[Action Item 2]**: [Description and timeline]  
3. **[Action Item 3]**: [Description and timeline]

### Next Steps
We propose the following timeline:
- **[Date]**: [Milestone 1]
- **[Date]**: [Milestone 2]
- **[Date]**: [Final deadline]

### Questions/Concerns
Please let us know if you have any questions regarding:
- [Specific area of concern 1]
- [Specific area of concern 2]
- [Process or timeline questions]

We look forward to your response by [specific date] so that we can proceed accordingly.

Thank you for your attention to this matter.

Best regards,

[Your Name]  
[Title]  
[Law Firm Name]  
[Address]  
[Phone] | [Email]

---

## Alternative Templates

### **Client Update Email**
*For routine case updates and status reports*

### **Document Request Email**  
*For requesting documents during discovery*

### **Opposing Counsel Communication**
*For formal communications with opposing parties*

### **Meeting Request Email**
*For scheduling depositions, mediations, conferences*

---

### Email Best Practices Checklist
- [ ] Professional subject line
- [ ] Proper salutation and closing
- [ ] Clear, concise language
- [ ] Specific deadlines and action items
- [ ] Appropriate tone for recipient
- [ ] Confidentiality notice if required
- [ ] Proofread for accuracy

> **Confidentiality Notice**: This email may contain attorney-client privileged information. If you received this in error, please notify sender and delete immediately.

*Generated by Lexa AI Legal Assistant*`;
    }
    
    // Schedule Timeline Response  
    if (lowerMessage.includes('timeline') || lowerMessage.includes('schedule')) {
      return `# Legal Matter Timeline & Schedule

## Case Overview
- **Matter**: [Case/Transaction Name]
- **Type**: [Litigation/Transaction/Compliance Matter]
- **Start Date**: ${new Date().toLocaleDateString()}
- **Estimated Completion**: [Projected End Date]

## Timeline Phases

### **Phase 1: Initial Case Development** 
*Weeks 1-4*

| Week | Tasks | Responsible | Deadline |
|---|---|---|---|
| Week 1 | Client intake, retainer execution | Attorney | [Date] |
| Week 2 | Initial case assessment, strategy development | Legal Team | [Date] |
| Week 3 | Document collection and review | Paralegal | [Date] |
| Week 4 | Initial research and case theory | Associate | [Date] |

### **Phase 2: Discovery Period**
*Weeks 5-20*

| Milestone | Description | Due Date | Critical Path |
|---|---|---|---|
| **Initial Disclosures** | Exchange required documents | [Date] | Critical |
| **Document Requests** | Serve discovery requests | [Date + 30] | Critical |
| **Interrogatories** | Written questions to opposing party | [Date + 30] | Important |
| **Depositions** | Key witness examinations | [Date + 60-90] | Critical |
| **Expert Disclosure** | Identify and disclose experts | [Date + 120] | Critical |

### **Phase 3: Pre-Trial Preparation**
*Weeks 21-32*

| Activity | Timeline | Dependencies | Notes |
|---|---|---|---|
| **Motion Practice** | Weeks 21-24 | Discovery completion | Summary judgment motions |
| **Settlement Discussions** | Weeks 25-28 | Case evaluation | Mediation if appropriate |
| **Trial Prep** | Weeks 29-32 | Motion resolution | Witness prep, exhibits |

### **Phase 4: Resolution**
*Weeks 33-40*

- **Trial Period**: [Estimated dates]
- **Post-Trial Motions**: [If applicable]
- **Appeal Deadlines**: [30-60 days post-judgment]

## Critical Deadlines Calendar

### **Immediate Deadlines (Next 30 Days)**
- [ ] **[Date]**: Answer/Response due
- [ ] **[Date]**: Initial case management conference
- [ ] **[Date]**: Preliminary injunction hearing

### **Short-term Deadlines (Next 90 Days)**  
- [ ] **[Date]**: Discovery plan due
- [ ] **[Date]**: First document production
- [ ] **[Date]**: Initial depositions scheduled

### **Long-term Milestones (Next 12 Months)**
- [ ] **[Date]**: Close of discovery
- [ ] **[Date]**: Expert reports due  
- [ ] **[Date]**: Trial date

## Resource Planning

### Staffing Requirements
- **Lead Attorney**: [Hours/week estimate]
- **Associate Attorney**: [Hours/week estimate] 
- **Paralegal**: [Hours/week estimate]
- **Expert Witnesses**: [As needed basis]

### Budget Projections
- **Phase 1**: $[Amount] (Case development)
- **Phase 2**: $[Amount] (Discovery)
- **Phase 3**: $[Amount] (Pre-trial prep)
- **Phase 4**: $[Amount] (Trial/resolution)
- **Total Estimate**: $[Total amount]

## Risk Factors & Contingencies

### Potential Delays
- **Discovery disputes** → Add 2-4 weeks
- **Court scheduling** → Add 4-8 weeks  
- **Settlement negotiations** → Variable timeline

### Mitigation Strategies
- Early case assessment to identify issues
- Proactive discovery management
- Regular client communication
- Flexible resource allocation

## Communication Schedule
- **Weekly Updates**: Every Friday to client
- **Monthly Reports**: Detailed status and budget
- **Milestone Alerts**: 48 hours before critical dates

*Generated by Lexa AI Legal Assistant*`;
    }
    
    // Generate Report Response
    if (lowerMessage.includes('report') || lowerMessage.includes('generate report')) {
      return `# Legal Research & Analysis Report

## Executive Summary

This comprehensive report analyzes [legal issue/matter] and provides strategic recommendations based on applicable law, relevant precedents, and risk assessment.

### Key Findings
- **Primary Legal Issue**: [Main legal question addressed]
- **Applicable Law**: [Controlling statutes and regulations]
- **Case Precedents**: [Key decisions influencing analysis]
- **Recommendation**: [Strategic advice based on research]

---

## 1. BACKGROUND & SCOPE

### Matter Description  
[Detailed description of the legal matter requiring analysis]

### Research Objectives
- Analyze legal framework governing [specific issue]
- Assess strengths and weaknesses of client's position
- Identify potential risks and mitigation strategies
- Provide strategic recommendations

### Methodology
- Comprehensive statutory research
- Case law analysis (federal and state)
- Regulatory review and compliance assessment
- Risk evaluation matrix

---

## 2. LEGAL FRAMEWORK ANALYSIS

### Primary Statutory Authority

#### Federal Law
- **[Statute Name]** ([U.S.C. § Section])
  - *Relevance*: [How it applies to matter]
  - *Key Provisions*: [Important sections]
  - *Recent Amendments*: [Any changes affecting analysis]

#### State Law  
- **[State Statute]** ([State Code § Section])
  - *Application*: [State-specific requirements]
  - *Compliance Issues*: [Areas of concern]

### Regulatory Framework
- **[Relevant Regulation]** ([CFR Citation])
- **Administrative Guidance**: [Agency interpretations]
- **Enforcement History**: [Relevant agency actions]

---

## 3. CASE LAW ANALYSIS

### Controlling Precedents

#### Supreme Court Decisions
- **[Case Name v. Case Name]** ([Year])
  - **Holding**: [Court's decision]
  - **Reasoning**: [Legal analysis]
  - **Application**: [How it affects our matter]

#### Circuit Court Decisions
- **[Case Name]** ([Circuit], [Year])
  - **Facts**: [Relevant factual similarity]
  - **Legal Standard**: [Test or standard applied]
  - **Outcome**: [Result and implications]

### Persuasive Authority
- Recent trends in [relevant jurisdiction]
- Emerging legal theories
- Split circuit decisions

---

## 4. RISK ASSESSMENT MATRIX

| Legal Theory | Strength | Success Probability | Potential Impact | Risk Level |
|---|---|---|---|---|
| **Primary Claim** | High | 75% | $500K exposure | High |
| **Secondary Theory** | Medium | 60% | $200K exposure | Medium |
| **Counterclaim Risk** | Low | 25% | $100K exposure | Low |
| **Regulatory Violation** | Medium | 40% | Injunction risk | High |

### Risk Factors
#### High-Risk Elements
- [Specific legal vulnerability 1]
- [Specific legal vulnerability 2]

#### Mitigating Factors  
- [Strength or advantage 1]
- [Strength or advantage 2]

---

## 5. STRATEGIC ANALYSIS

### Client Position Strengths
1. **Legal Precedent**: [Favorable case law]
2. **Factual Advantages**: [Strong evidence/facts]
3. **Procedural Benefits**: [Timing or venue advantages]

### Vulnerabilities
1. **Legal Challenges**: [Adverse precedents]
2. **Factual Weaknesses**: [Problematic evidence]
3. **Practical Concerns**: [Cost, timing, publicity]

### Opponent Analysis
- **Likely Arguments**: [Anticipated legal theories]
- **Strengths**: [Opponent's advantages]
- **Weaknesses**: [Areas to exploit]

---

## 6. RECOMMENDATIONS

### Immediate Actions (0-30 days)
1. **[Action 1]**: [Specific recommendation with rationale]
2. **[Action 2]**: [Specific recommendation with rationale]
3. **[Action 3]**: [Specific recommendation with rationale]

### Short-term Strategy (30-90 days)
- Strategic litigation positioning  
- Settlement evaluation and negotiation
- Compliance program implementation

### Long-term Considerations (90+ days)
- Policy/procedure updates
- Training and education programs
- Ongoing monitoring requirements

### Settlement Analysis
- **Recommended Range**: $[Amount] - $[Amount]
- **Factors Supporting Settlement**: [List key considerations]
- **Trial Considerations**: [Factors favoring litigation]

---

## 7. CONCLUSION

Based on comprehensive legal research and analysis, [summary of key conclusions and recommended path forward].

### Next Steps
- [ ] **Client Conference**: Present findings and recommendations
- [ ] **Strategy Implementation**: Begin recommended actions  
- [ ] **Ongoing Monitoring**: Track legal developments
- [ ] **Periodic Review**: Reassess as matter progresses

---

**Report Prepared By**: [Attorney Name]  
**Date**: ${new Date().toLocaleDateString()}  
**Classification**: Attorney-Client Privileged  
**Distribution**: [Authorized recipients only]

> **Disclaimer**: This report is prepared for legal strategy purposes and contains confidential attorney-client privileged information. It should not be disclosed to unauthorized parties.

*Generated by Lexa AI Legal Assistant*`;
    }
    
    // Default response for other queries
    return `# Legal Analysis Response

Thank you for your question: **"${userMessage}"**

I'm analyzing your request and providing comprehensive legal guidance. Here's my initial assessment:

## Key Considerations

### Analysis
This matter requires careful review of several legal factors:

1. **Primary Legal Issues**
   - Relevant statutory requirements
   - Applicable case law precedents  
   - Regulatory compliance considerations

2. **Risk Assessment**
   - Potential liability exposure
   - Mitigation strategies
   - Timeline considerations

### Recommendations

\`\`\`legal
Next Steps:
• Document review and analysis
• Legal research on relevant precedents
• Draft initial strategy framework
• Identify key stakeholders
\`\`\`

### Important Notes
> **Disclaimer**: This analysis is for informational purposes only and does not constitute legal advice. Please consult with qualified legal counsel for specific guidance.

Would you like me to elaborate on any particular aspect of this analysis?

*Generated by Lexa AI Legal Assistant*`;
  };

  // Handle action button clicks
  const handleActionButton = useCallback((actionType: string) => {
    const actionPrompts: Record<string, string> = {
      'draft-document': 'I need to create a draft legal document. Please help me with a comprehensive template that includes all necessary sections, clauses, and legal provisions.',
      'review-table': 'Create a review table for legal document analysis. I need a structured table with columns for sections, issues identified, risk level, recommendations, and action items.',
      'legal-analysis': 'Perform a comprehensive legal analysis including relevant statutes, case law, precedents, and provide detailed legal reasoning with citations.',
      'case-summary': 'Create a detailed case summary including case facts, legal issues, court holdings, legal reasoning, and significance of the decision.',
      'meeting-notes': 'Generate a structured legal meeting notes template with sections for attendees, key discussion points, decisions made, action items, and follow-up tasks.',
      'draft-email': 'Help me draft a professional legal email with appropriate tone, structure, and legal disclaimers as needed.',
      'schedule-timeline': 'Create a comprehensive timeline for this legal matter including key deadlines, court dates, discovery periods, and critical milestones.',
      'generate-report': 'Generate a detailed legal research report with executive summary, findings, analysis, recommendations, and supporting documentation.'
    };

    const prompt = actionPrompts[actionType];
    if (prompt) {
      handleStartChat(prompt);
    }
  }, [handleStartChat]);

  // Handle "Ask Lexa" input submission
  const handleAskLexa = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError('');
    
    const formData = new FormData(e.currentTarget);
    const message = formData.get('message') as string;
    
    // Validation
    if (!message || !message.trim()) {
      setFormError('Please enter a message');
      searchInputRef.current?.focus();
      toast.error('Please enter a message');
      return;
    }
    
    if (message.trim().length < 3) {
      setFormError('Message must be at least 3 characters long');
      searchInputRef.current?.focus();
      toast.error('Message must be at least 3 characters long');
      return;
    }
    
    if (message.trim().length > 1000) {
      setFormError('Message must be less than 1000 characters');
      searchInputRef.current?.focus();
      toast.error('Message must be less than 1000 characters');
      return;
    }
    
    try {
      console.log('Starting chat with message:', message.trim());
      handleStartChat(message.trim());
      // Clear form on successful submission
      e.currentTarget.reset();
    } catch (error) {
      setFormError('Failed to start chat. Please try again.');
      toast.error('Failed to start chat. Please try again.');
    }
  };

  // Show skeleton while initially loading
  if (isInitialLoading) {
    return (
      <div className="flex h-full flex-col flex-1 border-r border-gray-400">
        {/* Top Header */}
        <div className="border-b border-gray-400 bg-[#E5E5E5] flex-shrink-0">
          <div className="flex h-14 items-center justify-between px-4">
            <SidebarTrigger />
          </div>
        </div>

        {/* Main Content Skeleton */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#E5E5E5] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <div className="mx-auto max-w-4xl space-y-8">
            {/* Title Skeleton */}
            <div className="text-center">
              <Skeleton className="h-12 w-32 mx-auto mb-8" />
            </div>

            {/* Buttons Skeleton */}
            <div className="flex justify-center gap-4 mb-8">
              <Skeleton className="h-10 w-48" />
              <Skeleton className="h-10 w-48" />
            </div>

            {/* Search Skeleton */}
            <Skeleton className="h-12 w-full max-w-2xl mx-auto" />

            {/* Integration Pills Skeleton */}
            <div className="flex justify-center">
              <div className="flex gap-2">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-28" />
              </div>
            </div>

            {/* Workflows Skeleton */}
            <div className="space-y-4">
              <Skeleton className="h-6 w-48" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // If in chat mode, show chat interface
  if (isInChatMode && currentChat) {
    return (
      <ChatInterface
        messages={currentChat.messages}
        onSendMessage={handleSendMessage}
        onBackToWorkspace={handleBackToWorkspace}
        isLoading={isLoading}
        chatTitle={currentChat.title}
        project={currentChat.project}
      />
    );
  }

  // Otherwise, show workspace interface
  return (
    <div className="flex h-full flex-col flex-1 border-r border-gray-400">
      {/* Top Header */}
      <div className="border-b border-gray-400 bg-[#E5E5E5] flex-shrink-0">
        <div className="flex h-14 items-center justify-between px-4">
          <SidebarTrigger />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6 bg-[#E5E5E5] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="mx-auto max-w-4xl pt-16 space-y-12">
          {/* Title */}
          <div className="text-center">
            <h1 className="text-4xl font-normal text-foreground mb-8">Lexa</h1>
            {chatId && (
              <p className="text-sm text-muted-foreground mb-4">
                Chat ID: {chatId}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap justify-center gap-3 mb-8 max-w-4xl mx-auto">
            <Button 
              variant="outline" 
              className="gap-2" 
              onClick={() => handleActionButton('draft-document')}
            >
              <FileText className="h-4 w-4" />
              Create draft document
            </Button>
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={() => handleActionButton('review-table')}
            >
              <FileCheck className="h-4 w-4" />
              Create review table
            </Button>
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={() => handleActionButton('legal-analysis')}
            >
              <Scale className="h-4 w-4" />
              Legal analysis
            </Button>
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={() => handleActionButton('case-summary')}
            >
              <Briefcase className="h-4 w-4" />
              Case summary
            </Button>
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={() => handleActionButton('meeting-notes')}
            >
              <Users className="h-4 w-4" />
              Meeting notes
            </Button>
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={() => handleActionButton('draft-email')}
            >
              <Mail className="h-4 w-4" />
              Draft email
            </Button>
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={() => handleActionButton('schedule-timeline')}
            >
              <Calendar className="h-4 w-4" />
              Schedule timeline
            </Button>
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={() => handleActionButton('generate-report')}
            >
              <FileBarChart className="h-4 w-4" />
              Generate report
            </Button>
          </div>

          {/* Main Input */}
          <form onSubmit={handleAskLexa} className="relative space-y-2">
            <div className="relative max-w-2xl mx-auto">
              <div className="relative flex items-center bg-white dark:bg-gray-800 rounded-full border border-gray-200 dark:border-gray-700 shadow-lg hover:shadow-xl transition-shadow duration-200 focus-within:shadow-xl focus-within:border-primary/50">
                <Input
                  ref={searchInputRef}
                  name="message"
                  placeholder="Ask Lexa anything..."
                  className={`h-14 text-base px-6 pr-32 border-0 bg-transparent rounded-full shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 ${formError ? 'placeholder:text-red-400' : ''}`}
                  required
                  aria-invalid={formError ? 'true' : 'false'}
                  aria-describedby={formError ? 'message-error' : undefined}
                />
                <div className="absolute right-3 flex items-center gap-2">
                  <Button 
                    type="submit"
                    size="sm" 
                    className="h-8 px-4 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
                  >
                    Ask Lexa
                  </Button>
                </div>
              </div>
            </div>
            {formError && (
              <p 
                id="message-error" 
                className="text-sm text-red-600 mt-2 text-center max-w-2xl mx-auto" 
                role="alert"
                aria-live="polite"
              >
                {formError}
              </p>
            )}
          </form>

          {/* Integration Pills */}
          <IntegrationPills />
        </div>
      </div>
    </div>
  );
};