/**
 * Exclusive Beat License Agreement (license, not a buyout).
 * - Producer keeps the copyright in the Track.
 * - Licensee gets 100% of the writer's and publisher's share of the New Composition(s).
 * - Licensee manages Content ID / rights management for the New Master(s).
 * - Optional master royalty of {MASTER_ROYALTY_PERCENT}% of Net Master Receipts
 *   (set the royalty to 0 for a License-Fee-only deal, e.g. THB 6,000 flat).
 *
 * Text between {IF_ROYALTY} and {ELSE} is used when the royalty is above 0%;
 * text between {ELSE} and {END_IF} is used when it is 0% (license fee only).
 */
export const DEFAULT_EXCLUSIVE_TEMPLATE = `EXCLUSIVE BEAT LICENSE AGREEMENT (DIRECT SALE)

This Exclusive Beat License Agreement (the "Agreement") is made on and effective as of {CONTRACT_DATE} (the "Effective Date") by and between:

LICENSOR (PRODUCER):
Legal Name: {PRODUCER_FULLNAME}
Producer Alias (p/k/a): {PRODUCER_ALIAS}
Location: {PRODUCER_LOCATION}
Email / Contact: {PRODUCER_CONTACT}

AND

LICENSEE (ARTIST / BUYER):
Legal Name / Stage Name: {CUSTOMER_FULLNAME}
Email / Contact: {CUSTOMER_CONTACT}
Collectively referred to as the "Parties".

================================================================================
SCHEDULE A: EXCLUSIVE LICENSE SUMMARY
================================================================================
Track Title:          {PRODUCT_TITLE}
Selected License:     {LICENSE_NAME}
License Fee Paid:     {PRODUCT_PRICE}
Delivered File(s):    {FILE_TYPE}
Type of License:      Exclusive license (not a sale or assignment of copyright)
Term:                 Perpetual from the Effective Date, unless terminated under Clause 10
Territory:            Worldwide
Usage Limits:         Unlimited
Publishing Split:     Licensee 100% / Licensor 0% (writer's share and publisher's share)
Master Royalty:       {IF_ROYALTY}{MASTER_ROYALTY_PERCENT}% of Net Master Receipts, payable to Licensor{ELSE}None (License Fee only){END_IF}
Prior Licenses:       See Schedule B
================================================================================

In consideration for Licensee's payment of the License Fee set forth in Schedule A{IF_ROYALTY} and the Master Royalty{END_IF}, Licensor grants Licensee the rights to use the instrumental music file(s) entitled above (the "Track") pursuant and subject to all terms and conditions set forth herein. For convenience, the so-called "Track" shall also mean all files comprising such Track, individually and collectively, including any stems delivered. "New Master(s)" means the new master recording(s) created by Licensee that incorporate the Track, and "New Composition(s)" means the new musical composition(s) embodied in the New Master(s).

1. COMPENSATION & PAYMENT:

   1.1 License Fee: The Licensee shall make full payment of the License Fee to Licensor via bank transfer, PromptPay, or other agreed payment method on or before the Effective Date. All rights granted to Licensee in the Track, including exclusivity, are strictly conditional upon Licensor's receipt of the full License Fee. The License Fee is a one-time payment and this Agreement is not valid until the License Fee has been paid in full. If the License Fee is not paid in full, this Agreement terminates automatically and Licensee shall not use the Track in any manner.

   1.2 No Refunds: All sales are final. The License Fee is non-refundable once the Track has been delivered, except (a) where the Licensor fails to deliver the Track, in which case the License Fee shall be refunded in full, and (b) as stated in Clause 12.4(e).

{IF_ROYALTY}   1.3 Master Royalty: In addition to the License Fee, Licensee shall pay Licensor the Master Royalty of {MASTER_ROYALTY_PERCENT}% of Net Master Receipts for as long as the New Master(s) are exploited, as set out in Clause 7.{ELSE}   1.3 No Royalty: The License Fee is the only payment due under this Agreement. No master royalty is payable.{END_IF}

2. DELIVERY OF THE TRACK:

   2.1 Licensor agrees to deliver the Track in the high-quality file format(s) specified in Schedule A, as such terms are understood in the music industry.

   2.2 Licensor shall use commercially reasonable efforts to deliver the Track (via download link or email) to Licensee promptly after full payment of the License Fee is verified.

3. TERM & TERRITORY:

   This Agreement and the exclusive license granted under it start on the Effective Date, subject to full payment of the License Fee, apply worldwide, and continue in perpetuity unless terminated under Clause 10.

4. GRANT OF EXCLUSIVE LICENSE:

   4.1 Exclusive License: Licensor hereby grants Licensee an exclusive, worldwide, perpetual license to use the Track to create, record, reproduce, distribute, sell, perform, broadcast, stream, synchronize and otherwise exploit the New Master(s) and New Composition(s) in any media now known or later devised, subject to the terms of this Agreement.

   4.2 License, Not Sale: This Agreement is a license and not a sale or assignment. Licensor keeps ownership of the copyright in the Track, as set out in Clause 6.1. Nothing in this Agreement transfers ownership of the Track to Licensee.

   4.3 No Usage Limits: There are no limits on the number of copies, downloads, audio streams, video streams, music videos, live performances (for profit or not for profit) or radio and television broadcasts of the New Master(s). Licensee may use the New Master(s) in singles, EPs, albums, mixtapes, remixes, music videos, live shows, radio, television, film, advertising, video games and any other audiovisual work{IF_ROYALTY}, provided that all income from such uses is included in Net Master Receipts{END_IF}.

   4.4 Changes to the Track: Licensee may edit, arrange, shorten, lengthen and change the tempo or pitch of the Track, and use any delivered stems, in creating the New Master(s) and New Composition(s). Licensee may release an instrumental version of a New Master as part of Licensee's own release of that New Master.

5. EXCLUSIVITY:

   5.1 No Further Licensing: From the date Licensor receives the full License Fee, Licensor shall not sell, lease, license or otherwise make the Track available to any third party. Within seven (7) days Licensor shall mark the Track as "Sold Out" or remove it from Licensor's online stores and beat marketplaces (for example BeatStars and YouTube sale listings), so that it can no longer be purchased or licensed.

   5.2 Prior Non-Exclusive Licenses: Licensee acknowledges that Licensor may have granted non-exclusive licenses of the Track before the Effective Date. Licensor has listed all such licenses in Schedule B. Those licenses remain valid under their own terms until they expire or end, and Licensor shall not renew, extend or upgrade any of them. Licensor is not liable for any use of the Track by those prior licensees within the terms of their licenses.

   5.3 Content ID and Rights Management: Licensee has the sole right to register, manage and enforce the New Master(s) (including instrumental, alternate and remix versions released by Licensee, and the Track as embodied in them) with YouTube Content ID and any audio fingerprinting or rights management system on any platform, and to claim and collect income from user-generated content that uses the New Master(s). Licensee may assign or delegate these rights to a record label, distributor or agent. Licensor shall not register or claim the Track or the New Master(s) in any such system and shall withdraw any existing registration or claim within fourteen (14) days after the Effective Date. These rights do not extend to (a) any use of the Track by a prior non-exclusive licensee within the terms of its license under Clause 5.2, which Licensee shall not claim and shall release promptly when Licensor asks, or (b) Licensor's uses under Clause 5.4.

   5.4 Portfolio: Licensor may display the Track, marked as sold, in Licensor's portfolio, profile and promotional materials, including a preview stream, without offering it for sale or license. This does not breach Clause 5.1.

6. OWNERSHIP & PUBLISHING:

   6.1 The Track: Licensor is and shall remain the sole owner of all rights, title and interest in the Track, including the copyright in the sound recording and in the underlying music written and composed by Licensor. Except as permitted by Clauses 5.3 and 6.4, Licensee shall not register or claim ownership of the Track on its own, apart from the New Master(s) and New Composition(s), with any copyright office, registry or performing rights organization. Registering the New Composition(s) under Clause 6.4 does not make Licensee the author of the Track standing alone.

   6.2 The New Master(s): Licensee owns the sound recording of each New Master created by Licensee, subject to Licensor's ownership of the Track embodied in it{IF_ROYALTY}, the license terms of this Agreement and the Master Royalty{ELSE} and the license terms of this Agreement{END_IF}.

   6.3 Publishing (100% to Licensee): The Parties agree that Licensee shall own and control one hundred percent (100%) of the writer's share and one hundred percent (100%) of the publisher's share of the New Composition(s). Licensor hereby waives any claim to a writer's share, publisher's share, performance royalties, mechanical royalties or any other publishing income from the New Composition(s), and grants Licensee an exclusive license of Licensor's interest in the music of the Track as embodied in the New Composition(s) for this purpose.

   6.4 Registration: Licensee may register the New Composition(s) with any performing rights organization, collecting society (for example MCT), publisher or music distributor as owning 100% of the writer's share and 100% of the publisher's share. Licensor shall not register the New Composition(s) and shall sign a split sheet or written confirmation of these shares when asked.

   6.5 The Licensee shall be deemed to have accepted the terms of this Agreement by paying the License Fee and receiving the Track.

{IF_ROYALTY}7. MASTER ROYALTY:

   7.1 Royalty: Licensee shall pay Licensor {MASTER_ROYALTY_PERCENT}% of all Net Master Receipts (the "Master Royalty").

   7.2 Net Master Receipts: "Net Master Receipts" means all money actually received by or credited to Licensee, or to any distributor, record label, aggregator or other party on Licensee's behalf, from the exploitation of the New Master(s), including downloads and physical sales, audio and video streaming, platform advertising revenue on the sound recording, neighbouring rights and other master performance income, and master use and synchronization fees, less only (a) distribution fees or commissions actually deducted by a third-party distributor and (b) taxes withheld by the paying platform. Publishing income from the New Composition(s) is not included.

   7.3 Statements and Payment: Within forty-five (45) days after 30 June and 31 December of each year, Licensee shall send Licensor a statement for the preceding six (6) month period, with copies of the relevant distributor and platform reports, and pay the Master Royalty due by bank transfer, PromptPay or another agreed method.

   7.4 Automatic Split: Instead of Clause 7.3, Licensee may, with Licensor's written agreement, set up an automatic split of {MASTER_ROYALTY_PERCENT}% of the New Master(s) earnings to Licensor through Licensee's distributor (for example DistroKid Splits or a similar feature). Amounts paid to Licensor that way count as payment of the Master Royalty, and Licensee shall account under Clause 7.3 for any income not covered by the split.

   7.5 Labels and Third Parties: If Licensee assigns or licenses the New Master(s) to a record label or any other party, Licensee shall ensure that such party accounts to and pays Licensor the Master Royalty on the Net Master Receipts it receives. If that party does not, Licensee remains responsible for paying the Master Royalty.

   7.6 Audit: Licensor may, once per calendar year and on thirty (30) days' written notice, inspect Licensee's books and records relating to the New Master(s), either itself or through a certified public accountant or attorney. If the audit shows an underpayment of more than ten percent (10%), Licensee shall pay the shortfall and the reasonable cost of the audit within seven (7) business days. Each statement becomes binding twenty-four (24) months after it is given unless Licensor objects in writing before then.

   7.7 Duration: The Master Royalty applies for as long as the New Master(s) are exploited, including after any assignment by Licensee.{ELSE}7. NO MASTER ROYALTY:

   The License Fee is a one-time payment and the only payment due for the rights granted in this Agreement. Licensee shall not owe Licensor any master royalty, and is not required to send statements or account to Licensor for income from the New Master(s).{END_IF}

8. CREDIT:

   Licensee shall use best efforts to credit Licensor as a producer in the credits of each release embodying the New Master(s), such as the credits or description of a music video, streaming-platform credits and digital metadata, and liner notes, in the substantial form: "Produced by {PRODUCER_ALIAS}". No credit is required in the title of the release or on the cover artwork. If Licensee fails to give the credit, Licensee shall use reasonable efforts to correct the failure promptly and on a prospective basis. Each Party may use the other's approved name, approved likeness and approved biographical material solely in connection with the promotion of the New Master(s) and New Composition(s).

9. RESTRICTIONS & ASSIGNMENT:

   9.1 Licensee shall not sell, lease, license or distribute the Track on its own, in the form delivered or a substantially similar form, including offering it as an instrumental or beat to other artists. Licensee may send the Track file(s) to musicians, engineers and studios working on the New Master(s).

   9.2 Licensee shall not sublicense the Track, in whole or in part, for use as samples by third parties.

   9.3 Licensee may assign or transfer this Agreement to any third party (including a record label or distributor) without Licensor's consent, by written notice to Licensor, provided the assignee agrees in writing to be bound by this Agreement{IF_ROYALTY}, including the Master Royalty{END_IF}. Any assignment that does not comply with this clause is void.

10. TERMINATION:

    10.1 If Licensee {IF_ROYALTY}fails to pay the Master Royalty when due or otherwise {END_IF}materially breaches this Agreement, and does not cure the breach within thirty (30) days after receiving written notice from Licensor, Licensor may terminate this Agreement by written notice, without refund.

    10.2 Upon termination under Clause 10.1, the exclusive license ends, Licensee shall stop distributing the New Master(s) and remove them from all platforms within thirty (30) days after the notice{IF_ROYALTY}, and all Master Royalty accrued up to that date remains payable{END_IF}.

    10.3 Licensor may not terminate this Agreement for convenience.

11. REMEDIES:

    11.1 If Licensee exploits the Track, New Master(s) or New Composition(s) outside the manner expressly permitted by this Agreement, then, in addition to any other rights or remedies available to Licensor at law or in equity, Licensee shall be liable to Licensor for monetary damages equal to all money received by Licensee, or any third party on its behalf, in connection with such unauthorized exploitation.

    11.2 Licensee recognizes that a breach or threatened breach of this Agreement by Licensee may cause irreparable injury to Licensor which may not be adequately compensated by damages. Licensor may therefore seek a temporary restraining order and injunction, in addition to any other available remedy. Licensee shall be responsible for all costs, expenses or damages that Licensor incurs as a result of Licensee's breach, including court costs and reasonable attorneys' fees.

12. WARRANTIES, REPRESENTATIONS, AND INDEMNIFICATION:

    12.1 Licensee agrees that Licensor has not promised that the Track fits any particular creative use or musical purpose. Except as expressly stated in Clause 12.4, the Track is licensed "as is" without warranties of any kind or fitness for a particular purpose.

    12.2 Licensee is responsible for obtaining and paying for all clearances, licenses and royalties owed to any other party for musical works, performances and recordings embodied in the New Master(s) and New Composition(s), other than the Track.

    12.3 Licensee shall indemnify and hold harmless Licensor and Licensor's agents, affiliates, successors and assigns from all third-party claims, liabilities, losses, damages and expenses (including reasonable attorneys' fees) arising from any breach by Licensee of its warranties or obligations under this Agreement.

    12.4 Producer's Limited Warranty and Liability:
        (a) The Producer warrants that the Track is the Producer's own original production, except for any pre-existing sounds, samples, loops or other third-party material incorporated into it ("Third-Party Material"), and that the Producer has the right to grant this exclusive license and has not granted any other exclusive license or assignment of the Track.
        (b) To the Producer's knowledge, any Third-Party Material in the Track was obtained lawfully and under a license or from a source that permits its use in commercial music production, such that the Licensee's use of the Track as permitted by this Agreement does not infringe the rights of a third party. The Licensee shall not extract or use any Third-Party Material separately from the Track.
        (c) The Producer did not use generative artificial intelligence to create the melody, harmony, drums or other musical elements of the Track. Ordinary production tools (such as plug-ins, virtual instruments, mixing and mastering processors and stem-separation software) are not generative AI for this purpose.
        (d) Except as stated in (a) to (c), the Track is licensed "as is" under Clause 12.1. Because of Clause 5.2, the Producer does not warrant that no Content ID or similar claim will be made by a third party, including a prior non-exclusive licensee of the Track. On receiving such a claim, the Licensee shall notify the Producer in writing and the Producer shall use reasonable efforts to help resolve it.
        (e) If the Licensee notifies the Producer in writing within thirty (30) days of a third-party claim arising from a breach of (a) or (b), the Producer may at its option (i) obtain the necessary rights, (ii) replace or modify the Track so that it no longer infringes, or (iii) terminate this Agreement and refund the License Fee actually paid. This is the Licensee's sole and exclusive remedy for that breach.
        (f) To the maximum extent permitted by law, the Producer's total liability under or in connection with this Agreement shall not exceed the License Fee actually paid by the Licensee, and the Producer shall not be liable for indirect, consequential or loss-of-profit damages.

13. FORCE MAJEURE:

    Neither Party shall be in default if performance of its obligations (other than payment obligations) is delayed or becomes impossible because of events beyond its reasonable control, such as natural disasters, epidemics, labour disputes, war, government action or destruction of equipment. The affected Party shall notify the other Party promptly and resume performance as soon as reasonably possible.

14. MISCELLANEOUS:

    14.1 Entire Agreement & Amendments: This Agreement constitutes the entire understanding of the Parties and supersedes all prior agreements between them about the Track, whether oral or written, including any earlier non-exclusive license of the Track between the Parties. It cannot be altered, modified, amended or waived except by written instrument (email or electronic signature being sufficient) signed by both Parties. Should any provision of this Agreement be held void, invalid or inoperative, the remaining provisions shall remain in effect.

    14.2 Licensor Cure Period: No failure by Licensor to perform any of its obligations shall be deemed a material breach of this Agreement until Licensee gives Licensor written notice of the failure and the failure has not been corrected within thirty (30) days after the notice.

    14.3 Governing Law & Jurisdiction: This Agreement shall be governed by and interpreted in accordance with the laws of Thailand, without regard to any conflict of laws principles. The Parties agree that the exclusive jurisdiction and venue for any action, suit or proceeding arising under or relating to this Agreement shall be the competent courts located in {PRODUCER_VENUE}.

    14.4 Notices: All notices under this Agreement shall be in writing and may be given by email or any other electronic communication channel or contact method provided by or previously used to communicate with the receiving party (such as direct messaging on social media platforms or messaging applications), or by registered mail to the addresses set forth above. Electronic notices are deemed given when transmitted without a delivery failure notification; mailed notices are deemed received five (5) business days after mailing.

    14.5 Independent Legal Counsel & Electronic Execution: LICENSOR AND LICENSEE EACH ACKNOWLEDGES AND AGREES THAT IT HAS READ THIS AGREEMENT AND HAS BEEN ADVISED OF THE SIGNIFICANT IMPORTANCE OF RETAINING AN INDEPENDENT ATTORNEY OF THEIR OWN CHOICE TO REVIEW THIS AGREEMENT ON THEIR BEHALF. This Agreement may be executed in counterparts, each of which shall be deemed an original. A signed copy transmitted via email, scanned image or electronic signature platform shall be treated as an original manual signature. If Licensee does not physically or electronically sign this Agreement, Licensee's payment of the License Fee shall serve as Licensee's binding signature and acceptance of this Agreement.

    14.6 Survival: Clauses 5.2, 5.3, 6, 7, 8, 9, 10.2, 11, 12 and 14 survive the expiry or termination of this Agreement to the extent necessary to give effect to them.

IN WITNESS WHEREOF, the Parties hereto have executed this Agreement as of the Effective Date.

LICENSOR (PRODUCER):                            LICENSEE (ARTIST / BUYER):

____________________________________            ____________________________________
Signature                                       Signature

Name: {PRODUCER_FULLNAME} (p/k/a {PRODUCER_ALIAS})
Date: {CONTRACT_DATE}                           Name: {CUSTOMER_FULLNAME}
                                                Date: {CONTRACT_DATE}

================================================================================
SCHEDULE B: PRIOR NON-EXCLUSIVE LICENSES OF THE TRACK (Clause 5.2)
================================================================================
Licenses granted by Licensor before the Effective Date and still valid:

{PRIOR_LICENSES}
================================================================================`;