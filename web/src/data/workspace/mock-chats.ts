export interface Message {
  id: string;
  content: string;
  from: 'user' | 'assistant';
  timestamp: Date;
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  project?: string;
  matter?: string;
}

export const mockChats: Record<string, Chat> = {
  'contract-review-abc123': {
    id: 'contract-review-abc123',
    title: 'Contract Review - TechCorp',
    project: 'techcorp-merger',
    matter: 'employment-contracts',
    messages: [
      {
        id: 'm1',
        content: 'I need help reviewing the employment contracts for the TechCorp merger. Can you analyze the key terms and identify any potential issues?',
        from: 'user',
        timestamp: new Date(Date.now() - 3600000)
      },
      {
        id: 'm2',
        content: `# Employment Contract Analysis - TechCorp Merger

## Key Terms Review

I've analyzed the employment contracts and identified several important areas:

### **Critical Issues Found:**

1. **Non-Compete Clauses**
   - Duration: 24 months (industry standard: 12-18 months)
   - Geographic scope: Nationwide (may be overly broad)
   - **Recommendation**: Narrow scope to relevant markets only

2. **Severance Provisions**
   - Current: 3 months base salary
   - Market standard: 6-12 months for senior roles
   - **Action needed**: Negotiate enhanced severance

3. **Intellectual Property Assignment**
   - ✅ Standard IP assignment language present
   - ✅ Proper work-for-hire clauses included
   - ⚠️ Consider adding invention disclosure requirements

### **Compliance Check:**

| Area | Status | Risk Level |
|------|--------|------------|
| FLSA Compliance | ✅ Compliant | Low |
| State Law Alignment | ⚠️ Needs Review | Medium |
| Non-Compete Enforceability | ❌ High Risk | High |

### **Next Steps:**
1. Revise non-compete geographic scope
2. Enhance severance terms for key employees
3. Add invention disclosure procedures
4. Legal review by employment counsel

Would you like me to draft specific revision language for any of these areas?`,
        from: 'assistant',
        timestamp: new Date(Date.now() - 3540000)
      },
      {
        id: 'm3',
        content: 'Yes, please draft revision language for the non-compete clauses. Focus on making them more reasonable and enforceable.',
        from: 'user',
        timestamp: new Date(Date.now() - 1800000)
      },
      {
        id: 'm4',
        content: `# Non-Compete Clause Revisions

## Recommended Language

### **Current Problematic Language:**
> *"Employee agrees not to compete with Company anywhere in the United States for 24 months..."*

### **Proposed Revision:**

\`\`\`legal
**Section 8. Non-Competition Agreement**

8.1 **Restricted Period**: For twelve (12) months following termination of employment for any reason.

8.2 **Geographic Scope**: Within a fifty (50) mile radius of any Company facility where Employee provided services during the final two (2) years of employment, and within the specific metropolitan markets where Company actively conducts business operations.

8.3 **Scope of Restriction**: Employee shall not directly or indirectly:
   (a) Engage in any business that competes with Company's core software development services;
   (b) Solicit Company's clients with whom Employee had material contact;
   (c) Recruit Company employees in roles similar to Employee's position.

8.4 **Reasonableness**: The parties acknowledge these restrictions are reasonable in scope, duration, and geography, and necessary to protect Company's legitimate business interests.
\`\`\`

## **Key Improvements:**

✅ **Duration**: Reduced from 24 to 12 months
✅ **Geography**: Limited to 50-mile radius + specific markets  
✅ **Scope**: Narrowed to core business only
✅ **Enforceability**: Added reasonableness acknowledgment

## **State Law Considerations:**

- **California**: Non-competes generally unenforceable
- **Texas**: Reasonable restrictions permitted
- **New York**: Geographic limitations preferred

**Recommendation**: Include choice of law provision selecting business-friendly jurisdiction.

Should I also draft the enhanced severance language?`,
        from: 'assistant',
        timestamp: new Date(Date.now() - 1740000)
      },
      {
        id: 'm5',
        content: 'This looks great! Yes, please draft the enhanced severance language. Also, what about the intellectual property clauses? Do they need any modifications?',
        from: 'user',
        timestamp: new Date(Date.now() - 1680000)
      },
      {
        id: 'm6',
        content: `# Enhanced Severance & IP Provisions

## **Severance Language Revision**

### **Current Language:**
> *"Company will provide three (3) months base salary upon termination without cause."*

### **Enhanced Provision:**

\`\`\`legal
**Section 12. Severance Benefits**

12.1 **Involuntary Termination**: If Employee's employment is terminated by Company without Cause (as defined below), Employee shall receive:
   (a) Continuation of base salary for six (6) months for roles below VP level, twelve (12) months for VP+ roles
   (b) COBRA premium coverage for the severance period
   (c) Acceleration of 25% of unvested equity grants
   (d) Outplacement services (up to $10,000 value)

12.2 **Change in Control**: Additional 6 months severance if termination occurs within 12 months of change in control

12.3 **Conditions**: Subject to execution of separation agreement and compliance with restrictive covenants
\`\`\`

## **IP Assignment - Recommended Additions**

The current IP clauses are solid but could benefit from:

### **Addition 1: Invention Disclosure Process**
\`\`\`legal
Employee shall promptly disclose in writing to Company all inventions, discoveries, or improvements made during employment, whether patentable or not.
\`\`\`

### **Addition 2: Prior IP Carve-out**
\`\`\`legal
This agreement does not apply to inventions that Employee developed entirely on their own time without using Company equipment, supplies, facilities, or trade secret information, except those relating to Company's business or research.
\`\`\`

### **Addition 3: Assignment Assistance**
\`\`\`legal
Employee agrees to assist Company in obtaining and enforcing intellectual property rights, including executing necessary documents and providing testimony.
\`\`\`

The IP clauses are actually well-drafted already. These additions just provide more clarity and process.

**Next steps**: Want me to review the termination definitions or move to another section?`,
        from: 'assistant',
        timestamp: new Date(Date.now() - 1620000)
      },
      {
        id: 'm7',
        content: 'Perfect! The severance terms look much more reasonable now. One question - should we be concerned about the "change in control" trigger? Our client mentioned they might be acquired in the next 18 months.',
        from: 'user',
        timestamp: new Date(Date.now() - 1560000)
      },
      {
        id: 'm8',
        content: `# Change in Control Considerations

Great question! Given the potential acquisition timeline, we should definitely refine this provision.

## **Key Concerns:**

### **1. Double-Trigger Protection**
The current language provides "double-trigger" protection (change in control + termination). This is **good for employees** but may concern acquirers.

### **2. Cost Implications**
If 50+ employees have enhanced severance rights, this could be a $2-5M liability in an acquisition.

### **3. Deal Structure Impact**
Acquirers often prefer "single-trigger" for key employees (immediate vesting on acquisition).

## **Recommendations:**

### **Option A: Buyer-Friendly** (May help deal valuation)
\`\`\`legal
"Enhanced severance applies only if termination occurs within 6 months (instead of 12) of change in control, and only for involuntary termination without cause or constructive dismissal."
\`\`\`

### **Option B: Employee-Protective** (Better retention)
\`\`\`legal
"Maintain 12-month window but cap total company exposure at $3M across all employees."
\`\`\`

### **Option C: Tiered Approach**
- **C-Level**: 12 months + full acceleration  
- **VP Level**: 6 months + 50% acceleration
- **Other**: 3 months + 25% acceleration

**My recommendation**: Go with Option C. It balances employee protection with deal feasibility.

**Question**: Do we know the likely acquisition structure (asset vs. stock deal)? This affects how we define "change in control."`,
        from: 'assistant',
        timestamp: new Date(Date.now() - 1500000)
      },
      {
        id: 'm9',
        content: 'They mentioned it would likely be a stock deal. Also, should we add any retention bonuses to keep key employees during the transition?',
        from: 'user',
        timestamp: new Date(Date.now() - 1440000)
      },
      {
        id: 'm10',
        content: `# Retention Strategy for Stock Deal

Excellent thinking! Stock deals create unique retention challenges.

## **Why Retention Bonuses Matter:**

### **Stock Deal Dynamics:**
- Employees become acquirer employees immediately
- Cultural integration stress
- Potential role redundancies
- Key talent flight risk

## **Recommended Retention Structure:**

### **Transaction Bonuses**
\`\`\`legal
"Stay Bonus": 50% of annual salary for employees who remain employed through closing + 6 months post-closing
\`\`\`

### **Integration Incentives**
- **Month 6**: 25% of annual salary  
- **Month 12**: Additional 50% of annual salary
- **Month 18**: Equity grant in acquirer (if public)

### **Success Metrics Bonuses**
Tie additional 25% to successful integration milestones:
- System integration completion
- Customer retention targets
- Team performance metrics

## **Tax Considerations:**
⚠️ **280G Golden Parachute Rules**: May apply if payments exceed 3x base salary
- Consider 280G gross-up provisions
- Or cap payments at 2.99x to avoid penalties

## **Implementation Timeline:**
1. **Now**: Draft retention agreements for top 10 employees
2. **Pre-LOI**: Get board approval for retention pool ($1-2M budget)
3. **Due Diligence**: Present retention plan to buyers
4. **Pre-Closing**: Execute all retention agreements

**Budget estimate**: $1.5M for 20-person retention program

Want me to draft specific retention agreement language?`,
        from: 'assistant',
        timestamp: new Date(Date.now() - 1380000)
      }
    ]
  },
  'due-diligence-def456': {
    id: 'due-diligence-def456',
    title: 'Due Diligence Checklist',
    project: 'property-acquisition',
    messages: [
      {
        id: 'm5',
        content: 'I need a comprehensive due diligence checklist for a commercial property acquisition. The property is a 50,000 sq ft office building.',
        from: 'user',
        timestamp: new Date(Date.now() - 7200000)
      },
      {
        id: 'm6',
        content: `# Commercial Property Due Diligence Checklist
## 50,000 Sq Ft Office Building

### **Phase 1: Initial Document Review** ⏱️ *Week 1-2*

#### **Title & Legal Documents**
- [ ] Title insurance commitment and policy
- [ ] Survey and ALTA boundary survey
- [ ] Deed and chain of title (10+ years)
- [ ] Easements, covenants, and restrictions
- [ ] Zoning compliance letter
- [ ] Property tax records (3 years)

#### **Environmental Assessment**
- [ ] Phase I Environmental Site Assessment
- [ ] Historical use investigation
- [ ] Underground storage tank records
- [ ] Hazardous materials disclosure
- [ ] **If needed**: Phase II Environmental Assessment

### **Phase 2: Financial Analysis** ⏱️ *Week 2-3*

#### **Operating Performance**
- [ ] Rent rolls (current and historical 3 years)
- [ ] Operating statements (3+ years)
- [ ] Capital expenditure history
- [ ] Utility costs and consumption data
- [ ] Property management agreements
- [ ] Service contracts (cleaning, security, maintenance)

#### **Income Verification**
\`\`\`financial
Key Metrics to Verify:
• Occupancy Rate: Target >85%
• Average Rent/SF: Compare to market
• Operating Expense Ratio: Benchmark <40%
• Net Operating Income: Verify calculations
\`\`\`

### **Phase 3: Physical Inspection** ⏱️ *Week 3-4*

#### **Building Systems**
- [ ] HVAC systems inspection
- [ ] Electrical systems and capacity
- [ ] Plumbing and water systems
- [ ] Fire safety and sprinkler systems
- [ ] Elevator inspection certificates
- [ ] Roof condition assessment
- [ ] Structural engineering review (if concerns)

#### **Code Compliance**
- [ ] Building permits and certificates
- [ ] ADA compliance assessment
- [ ] Fire department approvals
- [ ] Occupancy permits current

### **Critical Risk Areas** ⚠️

| Risk Factor | Impact | Mitigation |
|-------------|--------|------------|
| Environmental Issues | High | Phase I/II Assessment |
| Deferred Maintenance | Medium | Capital reserve analysis |
| Lease Rollover | Medium | Tenant credit analysis |
| Market Vacancy | Medium | Market study review |

### **Recommended Timeline: 45-60 Days**

Would you like me to elaborate on any specific section or create templates for the key documents?`,
        from: 'assistant',
        timestamp: new Date(Date.now() - 7140000)
      },
      {
        id: 'm11',
        content: 'This is very comprehensive! I\'m particularly concerned about the environmental assessment. The property is near an old industrial area. Should we order a Phase II immediately or wait for Phase I results?',
        from: 'user',
        timestamp: new Date(Date.now() - 7080000)
      },
      {
        id: 'm12',
        content: `# Environmental Assessment Strategy

Smart to flag this early! Proximity to industrial areas definitely raises the stakes.

## **My Recommendation: Phase I First, But Accelerated Timeline**

### **Why Phase I First:**
- **Cost-effective**: $3-5K vs $15-25K for Phase II
- **Risk assessment**: May identify that Phase II isn't needed
- **Baseline documentation**: Creates clean environmental record

### **However, Given Industrial Proximity:**

#### **Modified Phase I Approach:**
1. **Enhanced Historical Research**
   - Expanded radius search (1-mile instead of standard 0.5-mile)
   - Focus on upgradient industrial sites
   - Review historical Sanborn maps back 50+ years

2. **Additional Site Investigation**
   - Soil vapor sampling near building foundations
   - Groundwater monitoring well review
   - Visual inspection of neighboring properties

#### **Phase II Trigger Points:**
Order **immediate Phase II** if Phase I reveals:
- Historical dry cleaning operations within 0.25 miles
- Former gas stations/auto repair shops on-site or adjacent
- Underground storage tank records
- Evidence of fill material or dumping

## **Timeline Considerations:**

### **Standard Timeline:**
- Phase I: 2-3 weeks
- Phase II (if needed): 3-4 weeks
- Total: 5-7 weeks

### **Accelerated Option:**
- Commission both simultaneously with **conditional Phase II**
- Phase II proceeds only if Phase I triggers concern
- Saves 2-3 weeks but costs ~$5K more upfront

## **Budget Planning:**
- **Phase I Enhanced**: $5,000
- **Phase II (if needed)**: $20,000
- **Contingency reserve**: $15,000

**My recommendation**: Go with enhanced Phase I immediately, but budget for Phase II and build environmental contingencies into your purchase agreement.

Want me to draft specific environmental contingency language for the purchase contract?`,
        from: 'assistant',
        timestamp: new Date(Date.now() - 7020000)
      },
      {
        id: 'm13',
        content: 'Yes, please draft the environmental contingency language. Also, what\'s your take on the 45-60 day timeline? The seller is pushing for 30 days due diligence.',
        from: 'user',
        timestamp: new Date(Date.now() - 6960000)
      },
      {
        id: 'm14',
        content: `# Environmental Contingency & Timeline Strategy

## **Environmental Contingency Language**

\`\`\`legal
**Section 7. Environmental Contingency**

7.1 **Phase I Requirement**: Buyer shall obtain Phase I Environmental Site Assessment within fifteen (15) days of execution, prepared by qualified environmental consultant meeting ASTM E1527-21 standards.

7.2 **Phase II Rights**: If Phase I identifies Recognized Environmental Conditions (RECs), Buyer may order Phase II assessment at Buyer's expense. Seller shall provide reasonable access for sampling.

7.3 **Termination Rights**: Buyer may terminate this Agreement if environmental assessment reveals:
   (a) Contamination requiring remediation exceeding $50,000
   (b) Regulatory compliance issues requiring immediate action
   (c) Conditions that would materially impair intended use

7.4 **Remediation**: If environmental issues are discovered but Buyer elects to proceed:
   - Seller credit at closing for estimated remediation costs
   - Maximum Seller liability: $100,000
   - Buyer assumes all environmental liability post-closing

7.5 **Indemnification**: Seller indemnifies Buyer for pre-closing environmental conditions, limited to $500,000 and 5 years post-closing.
\`\`\`

## **Timeline Negotiation Strategy**

### **30 Days is Risky For:**
- Environmental assessments (3-5 weeks alone)
- Financing approval (4-6 weeks typical)
- Legal/title review (2-3 weeks thorough)
- **Total realistic timeline**: 6-8 weeks minimum

### **Compromise Proposal:**

#### **Option 1: Tiered Approach**
- **Day 15**: Environmental contingency removal
- **Day 25**: Financing contingency removal  
- **Day 35**: All other contingencies removal

#### **Option 2: "Soft" 30-Day Period**
\`\`\`legal
"30-day due diligence period, automatically extending to 45 days if Buyer orders Phase II environmental assessment or encounters title issues requiring cure."
\`\`\`

#### **Option 3: Hard Money Deposit**
- Accept 30 days BUT increase earnest money to $100K (shows commitment)
- Seller gets to keep $25K if buyer terminates for non-contingency reasons

## **Market Leverage Analysis:**
- **Seller's Position**: May have backup offers, wants certainty
- **Your Position**: Commercial property = higher stakes, thorough diligence essential
- **Market Context**: Current interest rates favor cash buyers

**Recommendation**: Propose Option 2 (soft 30-day with automatic extensions). It gives seller the "30 days" they want while protecting your ability to complete proper diligence.

How strong is your financing position? Cash purchase gives you more negotiating leverage on timeline.`,
        from: 'assistant',
        timestamp: new Date(Date.now() - 6900000)
      }
    ]
  },
  'litigation-strategy-ghi789': {
    id: 'litigation-strategy-ghi789',
    title: 'Litigation Strategy - Smith vs. Johnson',
    project: 'smith-johnson',
    messages: [
      {
        id: 'm7',
        content: 'Help me develop a litigation strategy for Smith vs. Johnson. It\'s a breach of contract case involving a $2M software development agreement.',
        from: 'user',
        timestamp: new Date(Date.now() - 10800000)
      },
      {
        id: 'm8',
        content: `# Litigation Strategy: Smith vs. Johnson
## Breach of Contract - $2M Software Development Agreement

### **Case Overview**
- **Plaintiff**: Smith Technologies Inc.
- **Defendant**: Johnson Software Solutions
- **Claim Amount**: $2,000,000
- **Contract Date**: March 2024
- **Alleged Breach**: Failure to deliver software per specifications

---

### **Strategic Analysis**

#### **Strengths of Our Position** ✅
1. **Clear Contract Terms**
   - Detailed specifications in Statement of Work
   - Defined milestones with payment schedule
   - Explicit delivery dates and acceptance criteria

2. **Documentation Evidence**
   - Email communications showing non-performance
   - Meeting minutes documenting missed deadlines
   - Technical reports on software deficiencies

3. **Damages Calculation**
   - Direct costs: $1.2M paid for incomplete work
   - Consequential damages: $800K lost revenue
   - Mitigation costs: Additional developer fees

#### **Potential Weaknesses** ⚠️
1. **Scope Creep Issues**
   - Multiple change requests during development
   - Some verbal modifications to original specs
   - **Mitigation**: Document that changes were authorized

2. **Acceptance Testing**
   - Defendant may claim software met basic requirements
   - Technical disputes over "material compliance"
   - **Strategy**: Expert witness on industry standards

### **Recommended Litigation Strategy**

#### **Phase 1: Pre-Trial Preparation** (Months 1-6)

\`\`\`legal
Discovery Strategy:
• Document Production: Focus on project communications
• Depositions: Key technical personnel from both sides  
• Expert Witnesses: Software development expert + damages expert
• Technical Review: Independent code audit of deliverables
\`\`\`

#### **Phase 2: Motion Practice** (Months 4-8)
- **Summary Judgment Motion**: On clear contract breaches
- **Daubert Challenges**: Exclude defendant's technical experts
- **Damages Motion**: Establish consequential damages framework

#### **Settlement Leverage Points** 💪
1. **Business Relationship Risk**: Future contract opportunities
2. **Reputation Concerns**: Public litigation in tech industry  
3. **Cost of Defense**: Extended discovery and expert costs
4. **Timing Pressure**: Defendant's upcoming funding round

### **Budget Estimate**
| Phase | Timeline | Estimated Cost |
|-------|----------|----------------|
| Discovery | 6 months | $150,000 |
| Expert Witnesses | 4 months | $75,000 |
| Trial Prep | 3 months | $100,000 |
| **Total Litigation** | **12-18 months** | **$325,000** |

### **Settlement Recommendation**
**Target Range**: $1.4M - $1.6M (70-80% of claim)
**Timing**: After initial discovery but before expensive expert phase

Would you like me to draft the initial complaint or develop the discovery plan in more detail?`,
        from: 'assistant',
        timestamp: new Date(Date.now() - 10740000)
      },
      {
        id: 'm13',
        content: 'This strategy looks solid. I\'m leaning toward the settlement range you suggested. Before we file, though - Johnson\'s team reached out informally suggesting mediation. Should we consider that first?',
        from: 'user',
        timestamp: new Date(Date.now() - 10680000)
      },
      {
        id: 'm14',
        content: `# Pre-Filing Mediation Analysis

Interesting development! Johnson reaching out suggests they recognize exposure. Let's analyze this strategically.

## **Pros of Early Mediation:**

### **Cost Benefits**
- **Immediate savings**: $100-200K in litigation costs
- **Time savings**: 6-12 months vs 18+ months for trial
- **Relationship preservation**: May salvage future business opportunities

### **Leverage Factors**
- **Their initiative**: Shows they're concerned about liability
- **Discovery avoidance**: They may want to prevent document disclosure
- **Cash flow**: Early resolution helps both parties' working capital

## **Cons of Early Mediation:**

### **Incomplete Information**
- Haven't seen their internal communications yet
- No depositions of key technical staff
- **Risk**: Settling without knowing full extent of their failures

### **Negotiating Position**
- **Weaker leverage**: Discovery often reveals damaging evidence
- **Lower settlement value**: Without litigation pressure, offers may be conservative

## **Strategic Recommendation:**

### **"Mediation with Conditions" Approach**

#### **Phase 1: Limited Discovery Exchange** (30 days)
- Each side produces core project documents
- Key communication chains (project manager level)
- Technical delivery documentation
- **No depositions yet**

#### **Phase 2: Mediation** (Day 45)
- Armed with basic document review
- Better understanding of their defense
- More informed settlement negotiations

#### **Phase 3: Litigation** (if mediation fails)
- File complaint immediately after mediation
- Discovery already partially complete
- Maintain momentum

## **Proposed Response to Johnson:**

*"We're open to mediation, but propose exchanging core project documents first. This ensures productive discussions based on facts, not just positions. 30-day document exchange, then mediation within 45 days."*

### **Benefits of This Approach:**
✅ Shows good faith cooperation
✅ Gets key documents without formal discovery costs
✅ Preserves all litigation options
✅ May actually increase settlement value (they see the evidence)

**Question**: Do we know who's driving the mediation suggestion on their side? CEO, general counsel, or outside litigation counsel? This affects their settlement authority.`,
        from: 'assistant',
        timestamp: new Date(Date.now() - 10620000)
      },
      {
        id: 'm15',
        content: 'Great analysis! It was their outside counsel who reached out, which I take as a good sign. They mentioned bringing in someone with "full settlement authority." What should our mediation strategy be?',
        from: 'user',
        timestamp: new Date(Date.now() - 10560000)
      },
      {
        id: 'm16',
        content: `# Mediation Strategy & Tactics

**Excellent signal!** Outside counsel + "full settlement authority" = they're serious about resolving this.

## **Pre-Mediation Preparation**

### **1. Settlement Authority Analysis**
- **Their range**: Likely $800K - $1.2M (based on their counsel reaching out)
- **Our target**: $1.4M - $1.6M (stick to original range)
- **Walk-away**: $1.0M minimum (50% of damages)

### **2. Mediation Team Structure**
**Our side:**
- You (business decision maker)
- Me (legal counsel) 
- **Optional**: Technical expert for credibility

**Avoid**: Too many people (shows desperation)

## **Opening Strategy**

### **First Session Positioning:**
- **Opening demand**: $1.8M (above our target, room to negotiate)
- **Justification**: Full damages + attorney fees + business disruption
- **Tone**: Professional but firm on the strength of our case

### **Key Themes to Emphasize:**
1. **Clear contractual breach** (undisputable delivery failures)
2. **Business impact** (not just monetary - reputation, customer relationships)
3. **Their pattern of behavior** (missed deadlines, inadequate communication)

## **Negotiation Phases**

### **Phase 1: Information Exchange** (Morning)
- Listen to their defense/justifications
- Gauge their genuine settlement range
- **Don't concede major points early**

### **Phase 2: Shuttle Diplomacy** (Afternoon)
Mediator will work between rooms. Expect:
- **Their first offer**: Probably $400-600K
- **Your response**: Come down to $1.6M (shows movement)
- **Continue**: Move in $200K increments

### **Phase 3: Final Push** (End of day)
- **Decision point**: Accept $1.2M+ or continue to litigation
- **Pressure point**: "This is our final offer, we file Monday"

## **Tactical Considerations**

### **Strengths to Highlight:**
- Detailed contract specifications (their deliverables fell short)
- Email trail showing we repeatedly flagged issues
- **Expert testimony ready**: Software development standards

### **Their Likely Arguments:**
- Scope creep (additional requests)
- Technical complexity beyond original specs  
- **Our response**: Changes were authorized, basic functionality still missing

### **Closing Leverage:**
*"We believe in this case strongly enough to spend $300K+ in litigation costs. The question is whether Johnson wants certainty today or uncertainty in court."*

**Key psychological insight**: Their outside counsel probably told them litigation will cost $200-400K with uncertain outcome. Settlement at $1.2M+ starts looking attractive.

Ready to proceed with the document exchange proposal?`,
        from: 'assistant',
        timestamp: new Date(Date.now() - 10500000)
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