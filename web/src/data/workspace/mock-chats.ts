import type { Message, Chat } from '@/types/chat';

export type { Message, Chat } from '@/types/chat';

export const mockChats: Record<string, Chat> = {
  'contract-review-abc123': {
    id: 'contract-review-abc123',
    title: 'Contract Review - TechCorp',
    project: 'techcorp-merger',
    matter: 'employment-contracts',
    messages: [
      {
        id: 'm1',
        content: 'Can you review this employment contract for our TechCorp acquisition? I need to understand the non-compete and severance terms.',
        from: 'user',
        timestamp: new Date(Date.now() - 3600000)
      },
      {
        id: 'm2',
        content: `I have reviewed the employment contract. The non-compete clause extends for 24 months nationwide, which may not be enforceable under Pakistani labour law. Article 18 of the Constitution guarantees freedom of trade and profession.

The severance provision offers only 3 months salary, which is below market standard. Under Section 12 of the Industrial Relations Act 2012, employees are entitled to proper notice and compensation.

Key concerns:
1. Non-compete duration exceeds reasonable limits
2. Geographic scope is too broad for Pakistani courts
3. Severance package insufficient for senior positions
4. IP assignment clauses need clarity on existing inventions

I recommend reducing the non-compete to 12 months and limiting it to Karachi and Lahore markets only. The severance should be increased to 6 months for senior roles to align with local practice.`,
        from: 'assistant',
        timestamp: new Date(Date.now() - 3540000)
      },
      {
        id: 'm3',
        content: 'What specific changes should we make to the non-compete language?',
        from: 'user',
        timestamp: new Date(Date.now() - 1800000)
      },
      {
        id: 'm4',
        content: `Replace the current clause with:

"The Employee agrees that for a period of twelve (12) months following termination, they shall not engage in competing business activities within Karachi and Lahore metropolitan areas, provided such restriction is limited to direct competitors in the software development sector."

This revision addresses:
- Reduces duration from 24 to 12 months
- Limits geography to major business centers
- Specifies industry scope to avoid constitutional challenges
- Uses language consistent with Pakistani employment law

The courts in Malik v. National Bank of Pakistan (2019 SCMR 1756) established that reasonable restrictions are enforceable if they protect legitimate business interests without unduly restricting fundamental rights.`,
        from: 'assistant',
        timestamp: new Date(Date.now() - 1740000)
      }
    ]
  },
  'due-diligence-def456': {
    id: 'due-diligence-def456',
    title: 'Property Due Diligence',
    project: 'property-acquisition',
    messages: [
      {
        id: 'm5',
        content: 'We are acquiring a commercial building in Gulberg, Lahore. What documents should we verify for due diligence?',
        from: 'user',
        timestamp: new Date(Date.now() - 7200000)
      },
      {
        id: 'm6',
        content: `For commercial property acquisition in Lahore, you must verify these critical documents:

**Title Documents:**
1. Original registry/sale deed
2. Mutation entries (Intiqal) in revenue records
3. Khasra Girdawari from Patwari office
4. NOC from Lahore Development Authority
5. Building plan approval from LDA

**Compliance Certificates:**
1. Completion certificate from LDA
2. Fire safety certificate from Rescue 1122
3. Environmental clearance if required
4. Property tax clearance certificate

**Legal Verification:**
Check for any pending litigation in District Courts Lahore or LDA tribunals. Verify the seller's legal title through chain of ownership going back 30 years as required under Registration Act 1908.

The most critical step is physical verification of Khasra number with revenue records. Many properties in Gulberg have discrepancies due to old surveys.`,
        from: 'assistant',
        timestamp: new Date(Date.now() - 7140000)
      },
      {
        id: 'm7',
        content: 'What about zoning issues? The property was residential but now has commercial use.',
        from: 'user',
        timestamp: new Date(Date.now() - 7080000)
      },
      {
        id: 'm8',
        content: `This is a common issue in Gulberg. You need to obtain change of land use approval from LDA.

Under Punjab Local Government Act 2013 and LDA building regulations, commercial use of residential property requires:

1. Change of Land Use (CLU) certificate from LDA
2. Payment of conversion fees (usually 2-3% of property value)
3. Updated building plan showing commercial layout
4. Parking compliance as per commercial standards

If the seller has been operating commercially without CLU, there may be penalties. Check with LDA enforcement wing for any violation notices.

I recommend making the CLU approval a condition precedent in your sale agreement. Without proper zoning, you could face closure notices or heavy fines under Section 21 of LDA Act 1975.`,
        from: 'assistant',
        timestamp: new Date(Date.now() - 7020000)
      }
    ]
  },
  'litigation-strategy-ghi789': {
    id: 'litigation-strategy-ghi789',
    title: 'Contract Dispute - Ahmed vs. Malik',
    project: 'ahmed-malik-dispute',
    messages: [
      {
        id: 'm7',
        content: 'We have a contract dispute case. Ahmed Industries claims Malik Construction breached their agreement for a factory construction project worth Rs. 5 crore.',
        from: 'user',
        timestamp: new Date(Date.now() - 10800000)
      },
      {
        id: 'm8',
        content: `I have reviewed the facts. This appears to be a straightforward breach of contract claim under Section 73 of the Contract Act 1872.

**Strengths of our case:**
1. Clear written agreement with defined milestones
2. Documentary evidence of delayed performance
3. Quantifiable financial losses due to delay

**Key issues to address:**
Under Pakistani contract law, we must prove actual breach and resulting damages. The defendant may claim force majeure or cite Section 56 for impossibility of performance.

For damages calculation, we can claim:
- Direct costs for incomplete work
- Consequential losses under Hadley v. Baxendale principles (recognized by Supreme Court in Messrs Dewan Mushtaq and Co. v. State (1994))
- Interest under Section 61 of Contract Act

The case should be filed in the Commercial Court in Lahore under Commercial Courts Act 2010, which provides for expedited hearing within 4 months.`,
        from: 'assistant',
        timestamp: new Date(Date.now() - 10740000)
      },
      {
        id: 'm9',
        content: 'What about attempting arbitration first? The contract has an arbitration clause.',
        from: 'user',
        timestamp: new Date(Date.now() - 10680000)
      },
      {
        id: 'm10',
        content: `Arbitration would be preferable under the Arbitration Act 2016. The clause in your contract appears to be valid and enforceable.

**Advantages of arbitration:**
- Faster resolution (typically 6-9 months vs 2-3 years in court)
- Expertise of arbitrator in construction disputes  
- Confidential proceedings protect business reputation
- Lower costs compared to lengthy court litigation

**Procedure:**
1. Serve notice of arbitration under Section 21 of Arbitration Act 2016
2. Appoint arbitrator (preferably construction expert)
3. Arbitral proceedings typically complete within 12 months per Section 29A

The Lahore High Court has consistently upheld arbitral awards in construction disputes, including the recent judgment in M/s Allied Bank v. M/s Iqbal Construction (2023).

I recommend initiating arbitration proceedings. The arbitrator can award damages, interest and costs. The award would be enforceable like a decree under Section 51.`,
        from: 'assistant',
        timestamp: new Date(Date.now() - 10620000)
      }
    ]
  }
};

export const getChatById = (id: string): Chat | undefined => {
  return mockChats[id];
};

export const getAllChats = (): Chat[] => {
  return Object.values(mockChats);
};