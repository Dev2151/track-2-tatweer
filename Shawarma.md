<a id="top"></a>

<div align="center">

<img src="assets/two-phones.jpg" alt="Shawarma: the find-a-shift screen and the say-what-you-did proof screen" width="640">

<br><br>

# 🌯 SHAWARMA &nbsp;`SHA`

### A voice-to-credential platform for seasonal youth work in Al Dhafra, UAE

**From temporary shifts to lasting career opportunities.**<br>
<sub>A strategic project proposal and impact case · Concept document · December 2026</sub>

<br>

![Status](https://img.shields.io/badge/STATUS-CONCEPT_PROPOSAL-000000?style=for-the-badge&labelColor=000000&color=000000)
![Region](https://img.shields.io/badge/REGION-AL_DHAFRA_·_UAE-f1eee6?style=for-the-badge&labelColor=000000)
![Ages](https://img.shields.io/badge/AGES-15_to_21-f1eee6?style=for-the-badge&labelColor=000000)
![License](https://img.shields.io/badge/LICENSE-APACHE_2.0-f1eee6?style=for-the-badge&labelColor=000000)

<br>

**[▶ Live demo](https://dev2151.github.io/track-2-tatweer/)** &nbsp;·&nbsp; **[README](README.md)** &nbsp;·&nbsp; **[Progress notes](PROGRESS.md)** &nbsp;·&nbsp; **[Run it locally](RUN.md)**

</div>

<br>

> *Shawarma, "Sha" for short, is a hiring app. It turns short event work into proof of skill that employers can read.*

<br>

## The pitch at a glance

<table>
<tr>
<td align="center" width="33%"><h3>🎙️ SPEAK</h3>A worker records a short Arabic or English voice note after the shift.</td>
<td align="center" width="33%"><h3>✅ VERIFY</h3>A supervisor scans a one-time QR code and confirms what they saw.</td>
<td align="center" width="33%"><h3>🔗 SHARE</h3>Confirmed shifts become a Proof-of-Work Passport an employer can read.</td>
</tr>
</table>

| Pilot | Target |
| --- | --- |
| **Where** | One event season in Al Dhafra, with 2 or 3 organisers |
| **Who** | 150 to 250 young workers, over 8 to 12 weeks |
| **Shifts confirmed by a witness** | 60% of recorded shifts |
| **Time to confirm** | Under 40 seconds, median |
| **Interviews that follow a passport** | 20 or more |

<sub>Targets are design goals to test, not achieved results. Details in [section 9.1](#91-pilot-numbers-and-metrics).</sub>

<br>

## Contents

| | Section |
| :-: | --- |
| 🧭 | [Executive summary](#executive-summary) |
| ⏱️ | [The idea in one minute](#the-idea-in-one-minute) |
| 🕳️ | [1. The problem: experience can disappear when the event ends](#1-the-problem-experience-can-disappear-when-the-event-ends) |
| 🎙️ | [2. The proposed solution](#2-the-proposed-solution) |
| 🌱 | [3. Why Shawarma is beneficial](#3-why-shawarma-is-beneficial) |
| ⚖️ | [4. Why it can be better than existing alternatives](#4-why-it-can-be-better-than-existing-alternatives) |
| ⚙️ | [5. The technology and how it supports the idea](#5-the-technology-and-how-it-supports-the-idea) |
| 🔐 | [6. Trust, safety, privacy and fairness](#6-trust-safety-privacy-and-fairness) |
| 🎪 | [7. Practical use case: a festival shift](#7-practical-use-case-a-festival-shift) |
| 🤝 | [8. Business and partnership model](#8-business-and-partnership-model) |
| 🧪 | [9. Pilot plan: prove the concept before scaling](#9-pilot-plan-prove-the-concept-before-scaling) |
| ⚠️ | [10. Risks and how to reduce them](#10-risks-and-how-to-reduce-them) |
| ✅ | [11. Why the project is credible, and what it must not claim](#11-why-the-project-is-credible-and-what-it-must-not-claim) |
| 📍 | [12. Why now, and why Al Dhafra?](#12-why-now-and-why-al-dhafra) |
| 🏁 | [13. The competitive advantage in a sentence](#13-the-competitive-advantage-in-a-sentence) |
| 🔭 | [14. Future development](#14-future-development) |
| 🌅 | [15. Conclusion: turning a short shift into a lasting opportunity](#15-conclusion-turning-a-short-shift-into-a-lasting-opportunity) |
| 📄 | [Appendix A: Sample Proof-of-Work Passport entry](#appendix-a-sample-proof-of-work-passport-entry) |
| 💬 | [Appendix B: Questions judges may ask](#appendix-b-questions-judges-may-ask) |
| 📣 | [Appendix C: Suggested one-line positioning statements](#appendix-c-suggested-one-line-positioning-statements) |
| 📝 | [Document note](#document-note) |

<br>

---

<br>

## Executive summary

Shawarma is a proposed voice-to-credential platform. It helps young adults turn short festival and event work into credible evidence of skills. That evidence can support longer-term employment.

Its starting point is a practical problem. Seasonal events create chances to work, serve visitors, solve problems and gain experience. But when the event ends, that value can disappear, because the worker leaves without a reliable record.

The platform gives a worker a simple way to record what they did. It turns the account into structured skill suggestions. Then a supervisor or other authorised witness confirms the shift with a lightweight QR-based process. When the connection is available, confirmed records build a shareable Proof-of-Work Passport, with a CV-ready summary and links to relevant openings.

The proposition is not that a QR code or an AI model can prove every aspect of a person's ability. Shawarma combines three kinds of evidence: the worker's own account, AI-assisted sorting of that account, and a human witness's confirmation. Employers then read a clear, specific record instead of a general claim such as "good communication skills".

The strongest potential advantage is the focus on the gap between temporary work and the next hire. Many job platforms help people find vacancies. Many CV tools help people describe experience. Many credential systems record formal learning. Shawarma captures evidence at the moment the work happens, including in low-connectivity settings, and makes that evidence useful afterwards.

> [!NOTE]
> The proposal must be piloted before it is scaled. Three questions decide whether it works: will supervisors actually confirm, will employers trust the result, and can the system protect young workers' data. Sections 4 to 6 answer each one.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## The idea in one minute

| Stage | What happens | What it creates |
| --- | --- | --- |
| 1. SPEAK | After a shift, a worker records a short Arabic or English voice note. On-device processing extracts a draft description and skill tags. | A structured shift record, saved locally until connectivity returns. |
| 2. VERIFY | A supervisor or authorised witness scans a one-time QR code and confirms the shift and selected details. | A timestamped human confirmation linked to the shift record. |
| 3. SHARE | When online, records are synchronised and organised into a worker-controlled profile or Proof-of-Work Passport. | A shareable evidence profile, CV-ready summary and relevant job links. |

> [!TIP]
> **Core promise:** make real work easier to record, easier to verify and easier for employers to understand.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 1. The problem: experience can disappear when the event ends

### 1.1 Seasonal work creates real skills

Events and visitor seasons can involve guest reception, queue guidance, ticketing support, translation, customer service, logistics, stock coordination, basic administration, teamwork and problem-solving. These are meaningful workplace activities. A young person who handles a busy check-in desk or helps visitors understand a schedule may be practising skills that are relevant to hotels, retail, customer operations, tourism, administration and event services.

The issue is not necessarily a lack of experience. It is a lack of portable evidence. A worker may remember what happened, and a supervisor may remember that the worker was helpful, but neither memory becomes a clear, consistent record that can be shared with a future employer.

### 1.2 The evidence gap

A short-term worker may leave an event with a payment record, a message from a coordinator or a verbal reference. Those items can be useful, but they do not always describe the tasks performed, the context, the skills involved or who can confirm the work. A conventional CV is also hard to build when the experience is brief, informal or spread across several shifts.

This creates an evidence gap between doing work and being able to show that work. Shawarma is designed to close that gap.

### 1.3 Why the gap matters

- Workers may understate their experience because they do not know how to translate tasks into employer-recognised skills.
- Employers may find it difficult to assess candidates when CVs contain broad claims without examples or references.
- Supervisors may be willing to confirm a worker's contribution but lack time to write individual letters after every shift.
- Useful evidence can be scattered across chats, paper notes, personal phones and memories.
- People in remote or temporary work settings may face connectivity or travel barriers when they try to use recruitment services.

> [!NOTE]
> These are the problem statements the pilot must test locally. The project must not present estimates such as "thousands of workers". It must not claim that all seasonal workers lack records, unless reliable local data supports the statement.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 2. The proposed solution

### 2.1 A record created close to the work

Shawarma moves evidence capture to the end of a shift. At that moment the tasks are fresh in the worker's memory and a supervisor may still be nearby. The worker does not need to write a formal CV entry. They explain the work in ordinary language, and the system helps organise it.

### 2.2 Speak: voice-first, offline-friendly capture

The worker opens the app and records a short voice note in Arabic or English. For example: "I welcomed visitors, checked their booking details and explained the event schedule to guests who spoke English." The app can convert this into a concise draft, such as "Supported visitor reception, booking checks and bilingual event information."

The on-device AI may suggest tags such as customer service, visitor assistance, communication, bilingual support and attention to detail. The worker can edit or reject those suggestions before saving.

- Offline-first design: capture and save the recording and draft locally, then synchronise when a connection is available.
- Clear consent: explain what is recorded, who can see it and how long raw audio is kept.
- Worker control: allow review, correction and deletion before sharing, subject to any legitimate record-retention requirements.
- Honest status: label AI-generated text as a draft until the worker confirms it.

### 2.3 Verify: a human confirmation step

The app generates a QR code or secure confirmation link for the specific shift record. An authorised supervisor scans it with a normal phone camera or browser and sees a small, clear confirmation screen. The supervisor confirms only what they can reasonably attest to: that the person worked the shift, the date or time window, the role or task category, and any selected skill evidence they directly observed.

The confirmation must not imply that a witness has certified every skill to a professional standard. It confirms an observed work record. The system shows who verified it, when, and what exactly was confirmed.

- Use one-time, short-lived tokens to reduce the risk of copied or reused QR codes.
- Show the witness a concise summary before confirmation.
- Do not let a worker verify their own record.
- Offer a correction or dispute process if a shift detail is wrong.
- Keep an audit trail of changes and verification events.

> [!IMPORTANT]
> **The witness step is the weak link, so design for it directly.** See [section 9.2](#92-the-witness-question-will-a-supervisor-scan-the-code) for the fixes and the target.

### 2.4 Share: a portable Proof-of-Work Passport

When online, the app synchronises confirmed records and assembles them into a profile. The worker chooses which records to share with a prospective employer. The passport can present role, event or organisation, date range, tasks, skill tags, witness status and short examples. A CV export turns selected records into readable experience statements.

A public link must be optional, never the default. The safer design is a private profile with worker-controlled sharing links that can be revoked or set to expire. A public profile must never expose a young person's phone number, home address, identity documents or precise location history.

### 2.5 Job discovery and next steps

The platform can present relevant openings from participating employers and trusted job sources. A one-tap WhatsApp link can make it easier to contact a recruiter, but it opens a message for the worker to review and send. It must not disclose the passport or personal details automatically. Job matching must explain why an opportunity is suggested, and the worker can ignore it.

The first version should prioritise a small number of verified employer partners and quality openings over a large, unmoderated job feed.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 3. Why Shawarma is beneficial

### 3.1 Benefits for young workers

- Experience becomes visible: a short shift is recorded as specific tasks and examples, and does not disappear into memory.
- Less dependence on formal writing: voice capture reduces the effort needed to create a useful record, especially for workers who are less confident writing a CV.
- Evidence travels with the worker: a portable profile can be shared with employers beyond the original event.
- Skills become easier to explain: structured tags and task descriptions help workers see their transferable abilities.
- More control over applications: workers choose which records to share and can prepare a CV from evidence they have already reviewed.
- Potentially lower access barriers: an offline-first workflow supports capture where mobile data is unreliable, although final synchronisation and online sharing still need connectivity.

A useful benefit is confidence grounded in evidence. Instead of saying "I am good with customers", a candidate can show a verified example of welcoming visitors, answering questions or resolving a routine issue.

### 3.2 Benefits for employers

- More specific applications: employers see what a candidate actually did, not only a job title.
- A clearer reference trail: the record names a witness and the scope of their confirmation.
- Potentially faster screening: structured records help recruiters find relevant experience more quickly.
- Better visibility of transferable skills: event work can show communication, reliability, teamwork and service skills relevant to other sectors.
- A repeatable process: organisers can confirm many shifts with a standard workflow instead of separate letters for every worker.

> [!NOTE]
> Shawarma is a supporting evidence tool. It does not replace interviews, reference checks, work trials or an employer's normal recruitment process.

### 3.3 Benefits for event organisers and supervisors

- A simple method to confirm work while the shift is fresh.
- A consistent record of roles and shift completion.
- A way to recognise workers and help them carry experience into future opportunities.
- Less repetitive administration than writing individual reference letters, if the QR process is well designed.
- A small incentive is available to the witness, because their time is real.

The system must be quick enough that it does not interrupt operations. If confirmation takes longer than promised, supervisors will stop using it. The target to test is under 40 seconds per shift. This is a design goal, not a promised performance figure.

### 3.4 Benefits for Al Dhafra and the wider UAE

- Stronger links between seasonal economic activity and longer-term employability.
- A way to make local work experience visible to employers in other emirates and sectors.
- A potential contribution to youth skills development and labour-market participation.
- A reusable digital record that can support future training, mentoring and career guidance.
- A model that could be adapted to other festivals, tourism events, exhibitions and temporary-work settings if the Al Dhafra pilot succeeds.

The regional value is not simply that an app is created. It is that experience gained in one place becomes useful evidence when a worker applies somewhere else.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 4. Why it can be better than existing alternatives

No responsible proposal claims that Shawarma is better than every CV platform, job board or credential service. Those tools solve different problems and can be excellent at what they do. Shawarma's potential advantage is the specific workflow it connects: capture a real shift, organise the worker's account, obtain a witness confirmation, and reuse the evidence in future applications.

| Alternative | What it does well | Gap Shawarma aims to address |
| --- | --- | --- |
| Traditional CV | Summarises experience and qualifications in a familiar format. | Often depends on the worker describing short-term tasks; claims may not include structured witness confirmation. |
| LinkedIn profile | Builds a professional presence and helps people connect with employers. | A profile is usually self-authored; it does not capture and verify each temporary shift at the point of work. |
| Job boards | Help candidates discover and apply for vacancies. | Usually focus on the vacancy and the application, not on creating evidence of experience gained during a seasonal shift. |
| Paper reference letter | Can provide a meaningful human reference. | Takes time to prepare, may be inconsistent in format, and is hard to collect after every short shift. |
| Training certificates | Show completion of a course or assessment. | Record learning or qualification, not necessarily practical work performed during a live event. |
| Generic voice-note app | Makes it easy to record a person's account. | Does not structure skills, connect a record to a shift witness or create an employer-readable profile. |
| Generic digital credential | Can issue portable credentials with defined metadata. | May need a formal issuer or assessment process; Shawarma focuses on lightweight evidence capture for temporary work. |

### 4.1 The key differentiators

1. **Capture at the moment of work.** The record is created at the end of the shift, not months later when details are forgotten.
2. **Voice-first entry.** Workers describe tasks naturally, with AI helping organise the description into a readable format.
3. **Offline-first capture.** The worker can create and save a record without a live connection at the event site, provided the device and model support offline operation.
4. **Human witness confirmation.** A supervisor or authorised witness confirms defined facts, which adds evidence beyond a self-written CV.
5. **One record, multiple uses.** The same confirmed shift can support a passport, a CV summary and a job application.
6. **Designed around seasonal work.** The workflow fits short shifts, busy event environments and workers who have no HR department.

### 4.2 Why the combination matters

Each component alone is not unique. Voice recording, AI summarisation, QR codes, digital profiles and job links already exist in many forms. The innovation is the integration of these parts around a specific labour-market gap. A voice note without verification is only a self-report. A QR confirmation without a useful record is just a check-in. A CV without concrete examples is still hard to assess. The value comes from connecting them into one low-friction evidence pathway.

> [!TIP]
> **The strongest and most defensible comparison claim:** Shawarma does not replace every existing platform. It creates the evidence that those platforms expect a candidate to already have.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 5. The technology and how it supports the idea

### 5.1 On-device AI and offline operation

The proposed architecture uses on-device speech processing and language models to create a draft record. Raw audio is not sent to a cloud service during capture. The exact feasibility depends on the model, the supported languages, device memory, processing speed, licence terms and battery use. The technical team must select and validate the components in the prototype phase. This proposal does not name or depend on a specific vendor.

A robust offline flow must save the original recording and the structured draft locally, mark the record as pending synchronisation, and upload it securely when the device reconnects. The system must handle interrupted uploads and avoid duplicate records.

### 5.2 Arabic and English quality

Bilingual support is central to the concept, but Arabic speech technology must be tested across accents, dialects, noisy environments and code-switching between Arabic and English. The system must not assume that one speech model performs equally well for every speaker. A readable transcript and editable skill tags are essential safeguards.

### 5.3 QR verification

A QR code is a convenient way to open a confirmation page, but it is not proof by itself. The backend must create a cryptographically random, single-use token tied to a specific shift record. The token must expire, and the confirmation page must show only what the witness needs. Verification is recorded on a secure server when online. If the witness is also offline, a signed offline confirmation can be considered in a later technical phase.

### 5.4 Trust and evidence levels

| Evidence status | Meaning | How it should appear |
| --- | --- | --- |
| Worker recorded | The worker has submitted a shift account. | Self-reported; not yet confirmed. |
| AI organised | The system has suggested a clearer description and skill tags. | AI-assisted draft; reviewed by worker. |
| Witness confirmed | An authorised witness confirmed the specific shift details shown. | Witness-confirmed shift record. |
| Employer assessed | An employer assessed the worker through an interview, work sample or other process. | Employer assessment, only if actually completed. |

> [!NOTE]
> These labels stop the platform from overstating what a verification means. A witness-confirmed shift is useful evidence, but it is not a professional licence, a formal qualification or a promise of job performance.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 6. Trust, safety, privacy and fairness

A platform that records employment activity must earn the trust of workers, supervisors and employers. Privacy and accuracy must be designed in from the start, not added after launch.

### 6.1 Data minimisation

- Collect only the information needed to create and verify a shift record.
- Do not collect identity documents unless a specific, lawful use needs them.
- Never make raw audio public. Delete raw audio 30 days after capture, unless the worker chooses to keep it or a clearly stated policy requires it.
- Never expose personal phone numbers, home addresses or precise location data on shareable profiles.
- Use encryption in transit and at rest, access controls and secure account recovery.
- Restrict witnesses to the shift they confirm. They do not see the worker's full profile.

### 6.2 Consent and worker control

- Explain recording, AI processing, verification and sharing in simple language, before the first recording.
- Require one clear consent step at capture: who sees the note, and for how long.
- Make sharing optional, and show exactly what an employer will receive.
- Allow workers to revoke share links and to ask for correction of inaccurate records.
- Do not make access to a shift or payment conditional on unnecessary public exposure.
- Provide a route to report fake, coercive or retaliatory verification.
- **Workers under 18 need a guardian's consent before the first recording.**
- A withdrawn shift is marked as withdrawn. It is not hidden or deleted without a trace.

### 6.3 Fairness and non-discrimination

AI-generated skill tags can be inaccurate or biased. A system may misunderstand an accent, misread a noisy recording or assign a skill the worker did not show. Workers must be able to edit tags. Employers must see the evidence behind a tag, not an unexplained score. The product must not rank a young person's worth or reject candidates automatically.

### 6.4 UAE legal and operational review

> [!WARNING]
> Before a real pilot, the project team must obtain UAE legal and data-protection review. This covers personal-data requirements, consent, retention, cross-border hosting, employment rules, event-site permissions and the responsibilities of each organisation. This document is a concept proposal, not legal advice.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 7. Practical use case: a festival shift

### Example scenario

A young adult works at a visitor information booth during a seasonal event. During the shift, they help guests find locations, explain the programme and assist visitors who speak other languages.

1. At the end of the shift, the worker records a short voice note in Arabic or English.
2. The app creates a draft summary: "Assisted visitors with event information, directions and programme enquiries; supported communication with English-speaking guests."
3. The worker checks the summary and removes anything inaccurate.
4. The app suggests skill tags such as visitor assistance, customer communication, bilingual support and information handling.
5. The booth supervisor scans the shift QR code, reviews the details and confirms only the tasks they observed. The check takes under a minute.
6. The record is saved offline if necessary and synchronised later.
7. The worker adds the record to a passport and shares it with a customer-operations employer.

The employer can now review a concrete example of relevant experience. The record does not guarantee a hire, but it gives the employer a better starting point for an interview.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 8. Business and partnership model

Shawarma is a partnership platform, not an app that asks young workers to pay to prove their experience. Workers and employers gain from better evidence. Event organisers and workforce partners have reasons to support the process.

### 8.1 Potential partners

- Festival and event organisers who coordinate temporary roles.
- Staffing agencies and workforce suppliers who recruit event workers.
- Local employers in hospitality, retail, tourism, customer operations and administration.
- Youth development, training and career-support organisations.
- Educational institutions and community partners that help workers understand and use their records.

### 8.2 Possible revenue options

| Model | How it could work | Important safeguard |
| --- | --- | --- |
| Event organiser licence | An organiser pays for shift-record and verification tools for an event. | Workers do not pay to access their own records. |
| Employer subscription | Participating employers pay for tools to review candidate evidence. | Do not sell personal data or hide candidate information behind unfair paywalls. |
| Staffing partner service | A staffing partner pays for reporting and credential workflows across events. | Workers can export their records even if a partner leaves. |
| Social-impact partnership | A sponsor funds access for a defined youth programme. | Publish transparent impact measures and avoid overstating outcomes. |

The pilot must test willingness to pay, not assume a revenue stream. A small paid pilot or a written partner commitment is stronger evidence than a large market estimate.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 9. Pilot plan: prove the concept before scaling

The best way to show that Shawarma is valuable is a controlled pilot with one event partner, a manageable number of workers and a small group of employers.

| Phase | Activities | Evidence of success |
| --- | --- | --- |
| 1. Discovery | Interview workers, supervisors, organisers and recruiters. Map current shift-record processes and pain points. | Confirmed problem statements; agreed pilot requirements; partner interest. |
| 2. Prototype | Build voice capture, editable AI draft, local storage, QR witness page and basic passport. | A worker completes the full workflow in a realistic test. |
| 3. Field test | Test in noisy conditions, weak connectivity and Arabic/English use. Watch supervisors use the verification page. | Completion rate, error rate, time per verification and user feedback. |
| 4. Employer test | Ask recruiters to review anonymised sample passports and compare them with ordinary CV summaries. | Recruiter comprehension, trust ratings and willingness to use the evidence. |
| 5. Outcome follow-up | Track whether workers use their records in applications and whether interviews or offers result. | Documented application, interview and employment outcomes, with consent. |

### 9.1 Pilot numbers and metrics

Place: one event season in Al Dhafra, with 2 or 3 organisers. Size: 150 to 250 young workers. Length: one season, 8 to 12 weeks.

| Measure | Target | Why it matters |
| --- | --- | --- |
| Shifts recorded | 70% of eligible shifts | Does the habit stick? |
| Shifts confirmed by a witness | 60% of recorded shifts | Does the chain work? |
| Time to confirm | Under 40 seconds, median | Is it light enough for a busy supervisor? |
| AI drafts accepted with small edits | 70% or more | Is the AI any good? |
| Offline records synced with no loss | 95% or more | Is the offline promise real? |
| Passport opened by an employer | 30% of shared passports | Is it read? |
| Interviews that follow a passport | 20 or more | Does it lead to work? |
| Workers still using it after week 4 | 50% | Is it worth the effort? |

> [!WARNING]
> **Downloads are not a measure. Interviews and hires are.**
> Set the final numbers from baseline research. Do not present targets as achieved results.

### 9.2 The witness question: will a supervisor scan the code?

> [!CAUTION]
> This is where the chain breaks. If the witness does not confirm, there is no evidence. The witness is tired, busy and, today, unpaid for this task.

Four fixes:

1. **Reward the witness.** Give a small incentive: a shift bonus, a supervisor score, or a discount for the organiser on the next event.
2. **One tap, no app.** The scan opens a web page. No install, no login, and no form longer than three fields.
3. **Batch confirm.** A supervisor confirms a group of workers on one screen at the end of the shift.
4. **Time limit.** The code expires in 24 hours. This keeps records honest and gives a reason to confirm while details are fresh.

> [!IMPORTANT]
> **Target:** at least 60 of every 100 shifts confirmed. If the rate stays under 40, the model needs rework before any scale-up.

### 9.3 The employer question: will a hiring manager trust it?

We assume employers will value this. That assumption needs a test, not a claim.

Test group: 10 to 15 hiring managers in Al Dhafra, in hotels, retail and events. Recruit them through local operators and business groups.

The test: show each manager two candidate cards. One has a standard CV line and a past employer. The other has a Sha passport with three confirmed shifts and short evidence notes. Ask three questions:

1. Which candidate would you call first?
2. What makes you doubt the passport?
3. What single detail would make you believe it?

**Pass mark:** 7 of 10 managers pick the passport, and their doubts can be answered by a product change.

> [!TIP]
> **Expected answer:** "Who confirmed this, and can I contact them?" Design for that from day one. Each passport names the confirming supervisor and their role, with permission.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 10. Risks and how to reduce them

| Risk | Why it matters | Mitigation |
| --- | --- | --- |
| Witnesses do not confirm | No confirmation means no evidence, so the platform has no value. | Reward, one-tap flow, batch mode and a 24-hour code (section 9.2). |
| False or careless verification | A witness may confirm a shift without observing the claimed tasks. | Define what is confirmed; use authorised witnesses, audit trails and spot checks. |
| Employers do not trust it | The passport has no hiring value. | Run the trust test first (section 9.3), then build to its result. |
| AI mistakes | Speech recognition may mishear names, tasks or skills. | Show editable drafts, keep source context with consent, never certify skills automatically. |
| QR misuse | A copied code could be reused or confirmed by the wrong person. | One-time expiring tokens, secure server validation and witness identity controls. |
| Poor connectivity | Records may fail to sync or may duplicate. | Local queue, retry logic, sync status, conflict handling and field testing. |
| Low supervisor adoption | A slow or confusing process will not be used during a busy shift. | Co-design the flow; keep it short; test with real supervisors. |
| Privacy incident | Loss of trust and legal risk, plus harm to young workers. | Section 6 rules, data kept in-country where the law requires it. |
| Workers see it as a chore | Low use, and the record set stays thin. | 60-second capture, clear payoff, visible value in the passport. |
| Weak job matching | Poor-quality vacancies damage trust. | Start with verified partners and explain each match. |
| Digital exclusion | Some workers lack a compatible phone. | Assisted capture or an organiser-supported device; never make access depend on owning a smartphone. |

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 11. Why the project is credible, and what it must not claim

Shawarma is credible when it makes a focused promise: it can help create a more structured, portable and witness-confirmed record of temporary work. It becomes less credible if it promises guaranteed jobs, perfect AI, tamper-proof evidence or universal employer acceptance.

### Claims the project can responsibly make

- It is designed to reduce the effort involved in recording short-term work experience.
- It can organise worker-provided descriptions into structured, editable skill evidence.
- It can add a human confirmation step for specific shift details.
- It is designed to capture records offline and synchronise later, subject to technical validation.
- It may help employers review more concrete examples of experience.

### Claims that require proof before being made

- That it has already helped a certain number of young people find jobs.
- That every verification takes a fixed number of seconds.
- That the AI recognises every Arabic dialect accurately.
- That every employer will accept the passport.
- That the system is legally compliant or fully secure without independent review.
- That it is the first or only product of its kind without a proper competitor and patent search.

> [!NOTE]
> A clear line between current capability, proposed feature and future ambition strengthens the project.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 12. Why now, and why Al Dhafra?

Al Dhafra gives the project a focused place to test the idea. Seasonal events create temporary roles. Workers may operate where connectivity varies. The experience gained is relevant to employers elsewhere in the UAE. Starting in one region gives the team a defined user group and a practical setting to observe the whole process.

The project should start locally, learn from real users, and only then consider expansion. If the model works, it can be adapted for other seasonal events, exhibitions, tourism operations, sports events and temporary staffing settings. Expansion must follow evidence of adoption and employer value. It must not come first.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 13. The competitive advantage in a sentence

Most tools help people describe themselves, find jobs or record formal learning. Shawarma aims to capture what a person actually did during a temporary shift, organise that account, and connect it to a human witness, so the experience stays useful after the event is over.

### 13.1 The defensible advantage

The long-term advantage will not come from the QR code or the AI model alone. Those parts can be copied. A stronger advantage can come from trusted relationships with event organisers, a consistent verification standard, employer acceptance of the evidence format, a strong Arabic and English user experience, and a reliable network of openings. These partnerships and practices take time to build.

### 13.2 Why it complements rather than replaces existing tools

A worker can still use LinkedIn, a conventional CV, a job board or a formal certificate. Shawarma supplies a new source of structured evidence that feeds into those tools. This makes adoption easier: the project does not ask the labour market to drop familiar systems. It helps workers arrive with clearer proof to put into them.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 14. Future development

- Employer dashboards that let authorised recruiters review records shared with them.
- Multiple witness roles for shifts with teams or rotating supervisors.
- Optional links to training pathways when a worker wants to strengthen a skill.
- Portable credential standards so records can be exported and verified outside the platform.
- A verified opportunity directory with clear employer identity and application steps.
- Accessibility work, including assisted onboarding and support for different literacy levels.
- Analytics for organisers, using aggregated and privacy-protective data.

Any future feature must pass one test: does it make work evidence more accurate, more trusted or more useful, without adding unnecessary burden or privacy risk?

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## 15. Conclusion: turning a short shift into a lasting opportunity

A temporary job should not become a forgotten line in someone's memory. A young worker may spend a day welcoming visitors, solving problems, translating information, supporting a team or keeping an event running. Those actions build practical experience, but only if the worker can explain and show them later.

Shawarma is a straightforward bridge between the work itself and the next opportunity. The worker speaks. AI helps organise the account. A witness confirms defined details. The worker chooses how to share the evidence.

Its value is not that technology turns every shift into a qualification. Its value is that it makes real experience easier to capture, easier to understand and easier to carry forward. If a careful pilot shows that workers use it, supervisors can confirm without disruption, and employers find the evidence useful, then Shawarma can become a practical piece of youth-employment infrastructure, starting in Al Dhafra.

<br>

<p align="center"><b>Do not let the value of a young person's work disappear when the event ends.</b><br><br><code>CAPTURE IT</code> &nbsp;→&nbsp; <code>VERIFY IT</code> &nbsp;→&nbsp; <code>CARRY IT FORWARD</code></p>

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## Appendix A: Sample Proof-of-Work Passport entry

| Field | Illustrative entry |
| --- | --- |
| Role | Visitor information assistant |
| Context | Seasonal public event in Al Dhafra |
| Tasks | Welcomed visitors, answered programme questions and explained directions. |
| Skill tags | Customer service; communication; visitor assistance; teamwork |
| Evidence source | Worker voice account, reviewed and edited by the worker |
| Verification | Shift details confirmed by an authorised booth supervisor |
| Verification scope | Supervisor confirmed the shift and the tasks they directly observed |
| Witness contact | Name and role shown; contact only with the witness's permission |
| Status | Witness-confirmed shift record |
| Sharing | Worker-selected link; access can be limited or revoked |

> [!CAUTION]
> This is an illustrative example. It is not a real worker record, and it is not evidence that a pilot has taken place.

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## Appendix B: Questions judges may ask

*Click a question to open the answer.*

<details>
<summary><b>How is this different from LinkedIn?</b></summary>

LinkedIn is a professional networking and profile platform. Shawarma creates structured evidence at the end of a temporary shift and attaches a defined witness confirmation. The record can then be used on LinkedIn or in a CV.

</details>

<details>
<summary><b>Can a worker fake a shift?</b></summary>

No system removes fraud entirely. Shawarma reduces risk with authorised witnesses, one-time expiring QR tokens, audit trails and a clear scope for each confirmation. The record must never be described as impossible to fake.

</details>

<details>
<summary><b>What if there is no internet?</b></summary>

The worker can record and save the shift locally if the device has the needed offline components. The record is queued for secure synchronisation later. Offline witness verification needs a separate workflow, and must be built and tested before it is promised.

</details>

<details>
<summary><b>Does AI decide whether someone has a skill?</b></summary>

No. AI suggests tags based on the worker's account. The worker reviews the draft, and a witness confirms only what they saw. Employers make their own assessment.

</details>

<details>
<summary><b>Will this guarantee a job?</b></summary>

No. It improves the quality and portability of evidence. Hiring still depends on vacancies, qualifications, interviews, employer requirements and the candidate's suitability.

</details>

<details>
<summary><b>Who pays?</b></summary>

Possible customers include event organisers, staffing partners and employers. The pilot tests which partners see enough value to fund the service. Workers' access to their own records stays free or very low cost.

</details>

<details>
<summary><b>Why start in Al Dhafra?</b></summary>

It offers a focused seasonal-event use case and a clear target workflow. A local pilot tests the concept before any expansion.

</details>

<details>
<summary><b>What is the biggest risk?</b></summary>

Adoption. The system works only if workers find it easy, supervisors are willing to confirm and employers find the evidence useful. The pilot measures all three, with a pass mark for each.

</details>

<details>
<summary><b>What happens if a supervisor never confirms?</b></summary>

The worker still keeps their own record, marked as self-reported. The service must show the difference clearly, and must not present self-reported shifts as verified.

</details>

<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## Appendix C: Suggested one-line positioning statements

> **For workers:** Your shift happened. Your skills should not disappear when it ends.

> **For employers:** See concrete, witness-confirmed examples of what a candidate has done.

> **For organisers:** Help seasonal workers carry their experience into the next opportunity.

> **For the region:** Connect seasonal work experience to year-round employability.


<div align="right"><sub><a href="#top">↑ back to top</a></sub></div>

## Document note

> [!NOTE]
> This document develops the concept supplied by the project proposer. It is a strategic proposal. It is not market research, a technical audit, a legal opinion or evidence of completed pilot results. Competitor descriptions are high-level category comparisons. Before external publication, check local workforce figures, partner commitments, technical claims, applicable laws, and the licensing of the chosen AI parts.

---

<div align="center">

<sub>**Shawarma (Sha)** · Track 2 · December 2026<br>
Apache 2.0 · Copyright 2026 Dev2151, contributors Dev2151 and ehenyi-cpu · See [LICENSE](LICENSE)</sub>

</div>
