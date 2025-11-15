# Task Flow PRD
## Product Requirements Document v1.0

## Executive Summary

Task Flow is a multi-tenant SaaS platform that automates the follow-up process after healthcare payer enrollment applications have been submitted. The platform leverages AI agents to conduct intelligent email and voice follow-ups, transforming a manual 90-180 day process into an automated workflow that recovers revenue faster and provides visibility into enrollment status.

## Problem Statement

### The Current State
After submitting enrollment applications to insurance companies (payers), healthcare organisations face a critical operational bottleneck:

- **The Black Hole**: After submission, applications disappear into payer systems with no visibility or tracking
- **Revenue Impact**: 90-180 day processing times cause $250-500K in lost revenue per provider
- **Resource Drain**: Manual follow-up requires 120+ hours per provider enrollment
- **Hidden Failures**: 30% of applications stall due to missing information, often discovered too late
- **Scale Challenges**: No systematic way to track hundreds of enrollments across dozens of payers

### The Human Cost
- **Enrollment Specialists** spend 60% of their time on repetitive follow-up calls and emails
- **Providers** cannot see patients or generate revenue while waiting for enrollment
- **Healthcare Organizations** struggle with cash flow and provider satisfaction

## Market Opportunity

### Market Size
- Global credentialing software market: $807.8M in 2023, growing at 8.3% CAGR
- US healthcare payer enrollment services: $6.85B in 2024
- Average healthcare organization manages 200-500 active enrollments at any time

### Target Customers
- **Primary**: Mid-size medical groups (50-200 providers)
- **Secondary**: Healthcare staffing agencies
- **Tertiary**: Hospital systems and health networks

### Competitive Landscape
Current solutions focus on document collection and credentialing, but none specifically address the post-submission follow-up gap. Competitors like Medallion and symplr offer end-to-end platforms but lack dedicated follow-up automation.

## Solution Overview

### Core Concept
Task Flow creates an intelligent follow-up system that acts as a persistent, professional advocate for each enrollment application. The platform combines AI-powered communication with systematic tracking to ensure no enrollment falls through the cracks.

### Key Innovations
1. **Conversational AI Agents**: Natural language processing for email and voice interactions
2. **Intelligent Scheduling**: Learning-based optimization of follow-up timing and methods
3. **Status Extraction**: Automated parsing of payer responses to identify updates
4. **Compliance-First Design**: Complete audit trail for every interaction

## High-Level Architecture

### System Components

#### Core Services Layer
Business logic encapsulated in services accessible by both web app and API:
- **EnrollmentService**: Manages enrollment lifecycle
- **FollowUpService**: Orchestrates AI follow-up actions
- **PayerService**: Handles payer-specific configurations
- **AuditService**: Ensures compliance tracking
- **NotificationService**: Manages alerts and updates

#### Data Layer
Normalized relational database structure with key entities:
- Organizations (multi-tenancy)
- Providers (healthcare professionals)
- Facilities (practice locations)
- Payers (insurance companies)
- Enrollments (applications being tracked)
- Tasks (scheduled follow-up actions)
- Interactions (AI communication records)
- Audit Logs (compliance trail)

#### AI Integration Layer
- **Anthropic Claude API**: Conversational AI for natural language generation and response parsing
- **Email Service (Resend)**: Transactional email delivery and inbox monitoring
- **Voice Service (Vapi)**: AI-powered phone calls with natural conversation flow

#### Application Layer
- **Next.js 16 Web App**: Primary user interface with App Router
- **RESTful API**: External integration endpoints
- **Background Jobs**: Scheduled task execution
- **Webhook Handlers**: Inbound communication processing

### Technical Stack
- **Frontend**: Next.js 16 with TypeScript
- **Backend**: Node.js with service-oriented architecture
- **Database**: PostgreSQL via Supabase
- **Authentication**: Supabase Auth with RLS
- **AI**: Anthropic Claude API
- **Infrastructure**: Vercel hosting with edge functions

### Security & Compliance
- HIPAA-compliant infrastructure
- Row-level security for multi-tenancy
- Encrypted PHI at rest and in transit
- Comprehensive audit logging
- Role-based access control

---

## V1 Features

### 1. Enrollment Management

#### 1.1 Enrollment Dashboard
- **List View**: View all enrollments with filters for status, provider, payer, days waiting
- **Detail View**: Individual enrollment page showing timeline, current status, follow-up history
- **Quick Actions**: Manual trigger for follow-up, update status, add notes
- **Metrics Bar**: Total enrollments, average days waiting, success rate

#### 1.2 Add New Enrollment
Simple form to create new enrollment record:
- Select provider (or quick-add new)
- Select facility
- Select payer
- Enter application reference number
- Enter submission date
- Enter estimated monthly revenue (optional)

### 2. AI Follow-up Automation

#### 2.1 Email Follow-ups
**Automated email system using Resend API:**

- **Trigger Logic**:
  - First follow-up: X days after submission (per payer config)
  - Subsequent: Every Y days until max attempts reached
  - Skip if response received within Z days

- **Email Templates**:
  - Initial follow-up (polite check-in)
  - Second follow-up (gentle reminder)
  - Third+ follow-up (escalated urgency)
  - Final attempt (notification of escalation)

- **Smart Features**:
  - Merge fields: Provider name, submission date, reference number, days waiting
  - Reply detection: Monitor shared inbox for responses
  - Status extraction: AI parses responses for status updates

#### 2.2 Voice Follow-ups (Vapi Integration)
**AI phone calls for high-priority enrollments:**

- **Trigger Conditions**:
  - After 3 failed email attempts
  - For urgent enrollments (high revenue impact)
  - When payer prefers phone contact

- **Call Flow**:
  - Greeting and identification
  - Request for enrollment department
  - Status inquiry with reference number
  - Capture response or leave voicemail
  - Thank you and next steps

- **Post-call Processing**:
  - Automatic transcription
  - AI extracts status updates
  - Updates enrollment record
  - Schedules next action

### 3. Audit Trail & Compliance

#### 3.1 Comprehensive Logging
Every action logged with:
- Timestamp
- User/system identifier
- Action type
- Previous and new values
- Related entity IDs

#### 3.2 Audit Views
- **By Enrollment**: See all actions for specific enrollment
- **By Date Range**: Export all actions within period
- **By User**: Track human vs AI actions

### 4. Core Administration

#### 4.1 Payer Management
- Add/edit payer information
- Configure follow-up rules per payer
- Set contact preferences
- Track average processing times

#### 4.2 Provider Management
- Basic provider directory
- Add/edit provider details
- View provider's enrollments

#### 4.3 Organization Settings
- Configure shared inbox for email
- Set up Vapi credentials
- Manage users and permissions
- Branding (logo, colors)

---

## User Flows

### Primary Flow: Enrollment Specialist

1. **Morning Check**
   - Log in → Dashboard
   - See overnight AI follow-ups
   - Review any payer responses
   - Check flagged items needing attention

2. **Add New Enrollment**
   - Click "New Enrollment"
   - Select/add provider
   - Select payer and facility
   - Enter submission details
   - System schedules first follow-up

3. **Handle Response**
   - AI flags email from payer
   - Click to view enrollment
   - Review extracted status
   - Confirm or correct status
   - Add notes if needed

4. **Manual Intervention**
   - View stuck enrollment
   - Click "Send Follow-up Now"
   - Choose email or call
   - AI executes immediately
   - Review outcome

### AI Agent Flow

1. **Scheduled Task Execution**
   - Cron job checks for due tasks
   - Retrieves enrollment context
   - Generates appropriate message
   - Sends via configured channel

2. **Response Processing**
   - Monitor shared inbox
   - Match responses to enrollments
   - Extract status information
   - Update enrollment record
   - Create audit log entry

3. **Escalation Logic**
   - Check attempt count
   - If max reached → Create escalation task
   - If response unclear → Flag for human review
   - If approved/denied → Mark complete

---

## Success Metrics

### Primary KPIs
- **Time to Enrollment**: Target 30-45 days (from 90-180)
- **Follow-up Efficiency**: 80% reduction in manual work
- **Response Rate**: >60% payer response rate

### Operational Metrics
- Enrollments processed per day
- Average follow-up attempts before response
- AI task success rate
- Human intervention rate

---

## Pricing Considerations

### Potential Models
1. **Per Enrollment**: $X per enrollment tracked
2. **Per Provider**: $Y per provider per month
3. **Platform Fee**: $Z per organization per month + usage

### Cost Drivers
- AI API calls (OpenAI)
- Email sends (Resend)
- Voice minutes (Vapi)
- Database storage (Supabase)

---

## Implementation Phases

### Phase 1: Foundation
- Database design and multi-tenant infrastructure
- Core CRUD operations for providers, payers, enrollments
- Authentication and authorization
- Basic dashboard and enrollment views
- Audit logging framework

### Phase 2: AI Integration
- Email follow-up automation with Anthropic Claude
- Resend email service integration
- AI response parsing and status extraction
- Task scheduling system
- Interaction tracking

### Phase 3: Voice & Polish
- Vapi voice call integration
- Admin configuration interface
- Payer-specific customization
- Testing and optimization
- Beta customer onboarding

---

## Future Features (Post-V1)

### Near-term Enhancements
- **Document Management**: Upload and track required documents
- **Provider Portal**: Self-service status checking for providers
- **Advanced Analytics**: Payer scorecards, bottleneck analysis
- **Bulk Operations**: Import enrollments via CSV
- **Smart Scheduling**: ML-based optimal follow-up timing

### Longer-term Vision
- **Pre-submission Support**: Document collection and application prep
- **Payer Portal Integration**: Direct API connections where available
- **CAQH Integration**: Auto-populate provider information
- **Revenue Cycle Integration**: Connect to billing systems
- **Predictive Analytics**: Estimate completion dates with ML
- **Custom Workflows**: Configurable multi-step enrollment processes
- **Mobile App**: iOS/Android apps for on-the-go management

### Platform Expansion
- **Credentialing Support**: Expand beyond enrollment to full credentialing
- **Network Adequacy**: Help payers meet network requirements
- **Contract Management**: Track payer contracts and rates
- **Telehealth Enrollment**: Specific workflows for virtual care

---

## Risk Mitigation

### Technical Risks
- **AI Accuracy**: Human review for first 50 interactions per payer
- **Email Deliverability**: Monitor sender reputation, use dedicated IPs
- **Voice Quality**: Test scripts extensively, fallback to human if needed

### Compliance Risks
- **HIPAA**: Ensure BAAs with all vendors
- **Audit Trail**: Immutable logs for all PHI access
- **Data Retention**: Clear policies on document storage

### Business Risks
- **Payer Relationships**: Position as helping, not harassing
- **Change Management**: Gradual rollout with training
- **ROI Proof**: Track and report revenue recovery metrics

---

## Appendix: Example Follow-up Templates

### Email Template (First Attempt)
```
Subject: Checking on Provider Enrollment Status - [Provider Name]

Dear Provider Enrollment Team,

I hope this finds you well. I'm following up on our recent enrollment 
application for Dr. [Provider Name], which was submitted on [Date] 
with reference number [Ref].

We wanted to check if you need any additional information from us 
to complete the enrollment process. Dr. [Provider] is eager to begin 
serving [Payer] members at [Facility].

Could you please provide an update on the current status and expected timeline?

Thank you for your assistance.

Best regards,
[Organization Enrollment Team]
```

### Voice Script (Escalated)
```
"Hi, this is [AI Name] from [Organization]. I'm calling regarding 
a provider enrollment application we submitted [X] weeks ago for 
Dr. [Provider Name], reference number [Ref].

We haven't received any updates despite several attempts to reach out. 
This enrollment is becoming urgent as Dr. [Provider] has patients 
waiting for care.

Could you help me understand the current status or connect me with 
someone who can assist?"
```