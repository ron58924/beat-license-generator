import type { LicensePreset, ProducerProfile } from '../types/license';
export { DEFAULT_EXCLUSIVE_TEMPLATE } from './exclusiveTemplate';
export { DEFAULT_FREE_TEMPLATE } from './freeTemplate';

export const DEFAULT_MASTER_ROYALTY_PERCENT = 20;

export const DEFAULT_PRODUCER: ProducerProfile = {
  legalName: 'Natthaphon Wutthiphok',
  alias: 'R0N',
  location: 'Chachoengsao 24150, Thailand', // producer address
  venue: 'Bangkok, Thailand', // court venue (Governing Law clause)
  emailOrContact: 'prodbyyr0n@gmail.com',
  ipiNumber: '', // leave blank until MCT confirms; contract then says "provided on request"
};

export const DEFAULT_PRESETS: LicensePreset[] = [
  {
    id: 'free-non-profit',
    name: 'Free (Non-Profit)',
    defaultPriceTHB: 0,
    defaultPriceUSD: 0,
    fileType: 'MP3 (tagged)',
    termYears: 0,
    distributeCopies: '0',
    audioStreams: '0 (non-monetized only)',
    monetizedVideos: '0',
    nonMonetizedVideos: 'Unlimited',
    monetizedVideoViews: '0',
    freeDownloads: '0',
    forProfitLive: false,
    notForProfitLive: 'Unlimited',
    radioStations: '0',
    contractType: 'free',
  },
  {
    id: 'mp3-lease',
    name: 'MP3 Lease',
    defaultPriceTHB: 850,
    defaultPriceUSD: 24.99,
    fileType: 'MP3',
    termYears: 10,
    distributeCopies: '2,000',
    audioStreams: '50,000',
    monetizedVideos: '1',
    nonMonetizedVideos: 'Unlimited',
    monetizedVideoViews: '50,000',
    freeDownloads: '0',
    forProfitLive: false,
    notForProfitLive: 'Unlimited',
    radioStations: '0',
  },
  {
    id: 'wav-lease',
    name: 'WAV Lease',
    defaultPriceTHB: 1690,
    defaultPriceUSD: 49.99,
    fileType: 'WAV, MP3',
    termYears: 10,
    distributeCopies: '3,000',
    audioStreams: '200,000',
    monetizedVideos: '1',
    nonMonetizedVideos: 'Unlimited',
    monetizedVideoViews: '200,000',
    freeDownloads: '0',
    forProfitLive: true,
    notForProfitLive: 'Unlimited',
    radioStations: '1',
  },
  {
    id: 'stems-lease',
    name: 'Stems Lease',
    defaultPriceTHB: 2690,
    defaultPriceUSD: 79.99,
    fileType: 'WAV, MP3, Track Stems',
    termYears: 10,
    distributeCopies: '15,000',
    audioStreams: '500,000',
    monetizedVideos: '2',
    nonMonetizedVideos: 'Unlimited',
    monetizedVideoViews: '500,000',
    freeDownloads: '0',
    forProfitLive: true,
    notForProfitLive: 'Unlimited',
    radioStations: '2',
  },
  {
    id: 'unlimited-lease',
    name: 'Unlimited Lease',
    defaultPriceTHB: 4990,
    defaultPriceUSD: 149.99,
    fileType: 'WAV, MP3, Track Stems',
    termYears: 10,
    distributeCopies: 'Unlimited',
    audioStreams: 'Unlimited',
    monetizedVideos: 'Unlimited',
    nonMonetizedVideos: 'Unlimited',
    monetizedVideoViews: 'Unlimited',
    freeDownloads: '0',
    forProfitLive: true,
    notForProfitLive: 'Unlimited',
    radioStations: 'Unlimited',
  },
  {
    id: 'exclusive-license',
    name: 'Exclusive License',
    defaultPriceTHB: 9990,
    defaultPriceUSD: 299.99,
    fileType: 'WAV, MP3, Track Stems',
    termYears: 0,
    distributeCopies: 'Unlimited',
    audioStreams: 'Unlimited',
    monetizedVideos: 'Unlimited',
    nonMonetizedVideos: 'Unlimited',
    monetizedVideoViews: 'Unlimited',
    freeDownloads: 'Unlimited',
    forProfitLive: true,
    notForProfitLive: 'Unlimited',
    radioStations: 'Unlimited',
    contractType: 'exclusive',
    masterRoyaltyPercent: DEFAULT_MASTER_ROYALTY_PERCENT,
  },
];

export const AVAILABLE_VARIABLES: { key: string; description: string }[] = [
  { key: '{LICENSE_NAME}', description: 'Selected license tier name' },
  { key: '{CONTRACT_DATE}', description: 'Effective date of agreement' },
  { key: '{PRODUCER_FULLNAME}', description: 'Producer legal full name' },
  { key: '{PRODUCER_ALIAS}', description: 'Producer stage name / alias' },
  { key: '{PRODUCER_LOCATION}', description: 'Producer address (province, postal code, country)' },
  { key: '{PRODUCER_VENUE}', description: 'Court venue for disputes (Governing Law clause)' },
  { key: '{PRODUCER_CONTACT}', description: 'Producer email or social handle' },
  { key: '{PRODUCER_IPI}', description: 'Producer IPI number (blank = "provided on request")' },
  { key: '{CUSTOMER_FULLNAME}', description: 'Buyer legal or stage name' },
  { key: '{CUSTOMER_ADDRESS}', description: 'Buyer location / address' },
  { key: '{CUSTOMER_CONTACT}', description: 'Buyer email or social handle' },
  { key: '{PRODUCT_TITLE}', description: 'Beat / instrumental title' },
  { key: '{PRODUCT_PRICE}', description: 'Effective price paid (pro-rated for bundles)' },
  { key: '{FILE_TYPE}', description: 'Delivered audio formats' },
  { key: '{TERM_YEARS}', description: 'License duration in years' },
  { key: '{DISTRIBUTE_COPIES}', description: 'Max physical/digital copies' },
  { key: '{AUDIO_STREAMS}', description: 'Max monetized audio streams' },
  { key: '{MONETIZED_MUSIC_VIDEOS}', description: 'Max monetized music videos' },
  { key: '{NON_MONETIZED_MUSIC_VIDEOS}', description: 'Max non-monetized videos' },
  { key: '{MONETIZED_VIDEO_STREAMS_ALLOWED}', description: 'Max monetized video views' },
  { key: '{FREE_DOWNLOADS}', description: 'Allowed free downloads' },
  { key: '{PERFORMANCES_FOR_PROFIT}', description: 'For-profit live show status' },
  { key: '{PERFORMANCES_NOT_FOR_PROFIT}', description: 'Non-profit live show limit' },
  { key: '{NUMBER_OF_RADIO_STATIONS}', description: 'Allowed radio stations' },
  { key: '{MASTER_ROYALTY_PERCENT}', description: 'Master royalty % paid to producer (exclusive)' },
  { key: '{IF_ROYALTY}{ELSE}{END_IF}', description: 'Text before {ELSE} shows when royalty > 0%; after {ELSE} when royalty is 0%' },
];

export const DEFAULT_CONTRACT_TEMPLATE = `NON-EXCLUSIVE BEAT LICENSE AGREEMENT (DIRECT SALE)

This Non-Exclusive Beat License Agreement (the "Agreement") is made on and effective as of {CONTRACT_DATE} (the "Effective Date") by and between:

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
SCHEDULE A: LICENSE TIER & USAGE LIMITS SUMMARY
================================================================================
Track Title:          {PRODUCT_TITLE}
Selected License:     {LICENSE_NAME}
License Fee Paid:     {PRODUCT_PRICE}
Delivered File(s):    {FILE_TYPE}
Term:                 {TERM_YEARS} Years from the Effective Date (or until first usage limit is reached)

USAGE LIMITS FOR SELECTED LICENSE TIER:
- Distribution Copies (Sales/Downloads): {DISTRIBUTE_COPIES}
- Monetized Audio Streams:               {AUDIO_STREAMS}
- Monetized Music Videos:                {MONETIZED_MUSIC_VIDEOS}
- Non-Monetized Music Videos:            {NON_MONETIZED_MUSIC_VIDEOS}
- Monetized Video Streams (Views):       {MONETIZED_VIDEO_STREAMS_ALLOWED}
- Non-Monetized Video Streams (Views):   Unlimited
- Free Downloads:                        {FREE_DOWNLOADS}
- For-Profit Live Performances:          {PERFORMANCES_FOR_PROFIT}
- Not-for-Profit Live Performances:      {PERFORMANCES_NOT_FOR_PROFIT}
- Radio Broadcasting Stations:           {NUMBER_OF_RADIO_STATIONS}
================================================================================

In consideration for Licensee's payment of the License Fee set forth in Schedule A, Licensor grants Licensee the rights to use the instrumental music file(s) entitled above (the "Track") pursuant and subject to all terms and conditions set forth herein. For convenience, the so-called "Track" shall also mean all files comprising such Track, individually and collectively. "New Master(s)" and "New Composition(s)" mean the new master recording(s) and new musical composition(s) created by the Licensee that incorporate the Track, as further described in Clause 4.7.

1. COMPENSATION & PAYMENT:

   1.1 License Fee: The Licensee shall make full payment of the License Fee to Licensor via bank transfer, PromptPay, or other agreed payment method on or before the Effective Date. All rights granted to Licensee by Producer in the Track are strictly conditional upon Licensor's receipt of the full License Fee. The License Fee is a one-time payment for the rights granted to Licensee and this Agreement is not valid until the License Fee has been paid in full. Licensee's failure to pay the License Fee prior to delivery of the Track by Producer shall result in the automatic and immediate termination of this Agreement. Upon termination, Licensee shall be legally prohibited from using the Track in any manner unless and until a new Track License is entered into by the Parties.

   1.2 No Refunds: All sales are final. The License Fee is non-refundable once the Track has been delivered, except (a) where the Producer fails to deliver the Track, in which case the License Fee shall be refunded in full, and (b) as stated in Clause 4.9.

2. DELIVERY OF THE TRACK:

   2.1 Licensor agrees to deliver the Track in the high-quality file format(s) specified in Schedule A, as such terms are understood in the music industry.

   2.2 Licensor shall use commercially reasonable efforts to deliver the Track (via download link or email) to Licensee promptly after full payment of the License Fee is verified.

3. TERM:

   The Term of this Agreement shall be {TERM_YEARS} years from the Effective Date, or until the first usage limit set forth in Schedule A is reached, whichever comes first. Clause 4.8 applies on expiry or when a usage limit is reached.

4. USE OF THE TRACK:

   4.1 The license for this product is granted only to a single user (Licensee). If more users require rights, special arrangements must be made on a case-by-case basis. The Track is licensed, but not sold, to Licensee by {PRODUCER_ALIAS}, and may be used only as stated in this Agreement.

   4.2 In consideration for Licensee's payment of the License Fee, the Producer hereby grants Licensee a limited non-exclusive, non-transferable license and the right to incorporate, include and/or use the Track in connection with the Licensee's production of music. Specifically, any or all of the sound files within the Track may be used ONLY in compositions (music) that are written or produced by the Licensee, individually or as a collaborator. The Licensee may use the Track in this manner, so long as its use of the Track does not violate the terms of this Agreement.

   4.3 Any composition (music) created by Licensee which contains one or more of the sound files from the Track may be used for any promotional or commercial purposes, including but not limited to demo tracks, free mix-tapes, singles, EPs or albums sold at digital retailers, records and remixes. Any other use, including commercials, jingles, film, television, theatre, video games, and production music libraries, requires the Licensor's prior written consent. Licensee agrees to use the Track solely in the manners and for the purposes expressly provided for herein, subject to the sale restrictions, limitations and prohibited uses stated in this Agreement. Licensee acknowledges and agrees that any and all rights granted to Licensee in the Track pursuant to this Agreement are on a non-exclusive basis and Producer shall continue to license the Track upon the same or similar terms and conditions as this Agreement to other potential third-party licensees.

   4.4 This License grants Licensee a worldwide, non-exclusive license to use the Track as incorporated in the New Master(s) and New Composition(s) solely in the manners and for the purposes expressly provided for herein, subject to the sale restrictions, limitations and prohibited uses stated in this Agreement.

   4.5 The New Master(s) and New Composition(s) may be used for any promotional purposes, including but not limited to, a release in a single format, for inclusion in a mixtape or free compilation of music bundled together (EP or album), and/or promotional, non-monetized digital streaming;

      4.5.1 The Licensee may use the New Master(s) and Licensor's share of the New Composition(s) in synchronization with {MONETIZED_MUSIC_VIDEOS} monetized music video(s) and {NON_MONETIZED_MUSIC_VIDEOS} non-monetized music video(s), each of which shall be no longer than five (5) minutes in length (a "Video"). In the event that the applicable New Master(s) and corresponding New Composition(s) itself is longer than five (5) minutes in length, the Video may not play for longer than the length of the applicable New Composition(s) as recorded and embodied on the applicable New Master(s). The Video may be broadcast on any television network and/or uploaded to the internet for digital streaming, including but not limited to on YouTube and/or Vevo, but may not be made available for free download by the public. Producer grants no other synchronization rights to Licensee;

      4.5.2 The Licensee may make the New Master(s) and Licensor's share of the New Composition(s) as embodied therein available for sale in physical and/or digital form and sell {DISTRIBUTE_COPIES} downloads/physical music products and are allowed {AUDIO_STREAMS} monetized audio streams, {MONETIZED_VIDEO_STREAMS_ALLOWED} monetized video streams, unlimited non-monetized video streams and are allowed {FREE_DOWNLOADS} free downloads. The New Master(s) and New Composition(s) may be available for sale as a single and/or included in a compilation of other songs bundled together by Licensee as an EP or a full-length Album. The New Master(s) and New Composition(s) may be sold via digital retailers for permanent digital download in mp3 format and/or physical format, including compact disc and vinyl records. For clarity and avoidance of doubt, the Licensee does NOT have the right to sell the Track in the form that it was delivered to Licensee. The Licensee must create a New Master and New Composition (or instrumental as detailed above) for its rights under this provision to vest. Any sale of the Track in its original form by Licensee shall be a material breach of this Agreement and the Licensee shall be liable to the Licensor for damages as provided hereunder.

      4.5.3 For clarity, the following also apply: live performances for profit allowed: {PERFORMANCES_FOR_PROFIT}; number of not-for-profit live performances allowed: {PERFORMANCES_NOT_FOR_PROFIT}; number of radio stations allowed: {NUMBER_OF_RADIO_STATIONS}. In case of any inconsistency between this Clause 4.5 and Schedule A, Schedule A prevails.

   4.6 Subject to the Licensee's compliance with the terms and conditions of this Agreement, Licensee shall not be required to account or pay to Producer any royalties, fees, or monies paid to or collected by the Licensee (expressly excluding mechanical royalties and the Producer's share of the New Composition(s) under Clauses 6, 9 and 10), or which would otherwise be payable to Producer in connection with the use/exploitation of the New Composition(s) and/or New Master(s) as set forth in this Agreement.

   4.7 In consideration for Licensee's payment of the License Fee, the Producer hereby grants Licensee a limited non-exclusive, non-transferable license and the right to incorporate, include and/or use the Track in the creation of new musical compositions (each, a "New Composition" and collectively, the "New Compositions") and new master recordings (each, a "New Master" and collectively, the "New Masters") embodying the New Composition(s). Licensee may create the New Master(s) and New Composition(s) by recording his/her written lyrics over the Track and/or by incorporating portions/samples of the Track into pre-existing instrumental music written, produced and/or owned by Licensee. Permission is granted to Licensee to modify the arrangement, length, tempo, or pitch of the Track in preparation of the New Composition(s) for public release.

   4.8 Usage Limits, Expiry and Upgrade: The Licensee shall notify the Licensor in writing within fourteen (14) days after any usage limit in Schedule A is reached, and preferably before. The Licensee shall then either (a) upgrade to a higher license offered by the Licensor (Exclusive only if the Track is still available, at a price set by the Licensor) by paying the difference between the price of the new license and the amount the Licensee actually paid for this license, the new license taking effect on payment; or (b) remove the New Master(s) from all platforms and stop distributing them within thirty (30) days after the notice.

      When the Term expires, the Licensee may instead obtain a new license at the Licensor's then-current price, failing which the Licensee shall remove the New Master(s) from all platforms within thirty (30) days after expiry.

      The amount actually paid shall be shown by proof of payment (such as a bank transfer slip or payment receipt). The Producer may also verify it from the Producer's own records, and if the Licensee cannot show proof, the Producer's records apply. If this license was obtained in a bundle or multi-beat promotion, the amount actually paid for this license is the total paid for the order or bundle divided by the number of beats licensed in that order or bundle. If the amounts are in different currencies, they are converted at the exchange rate on the date of the upgrade payment.

      The usage limits in Schedule A apply in total to all New Master(s) and New Composition(s) created from the Track, combined.

      Use beyond a usage limit, or after the Term expires, without an upgrade or a new license is a breach of this Agreement.

   4.9 Licensor's Option: The Licensor may, at its sole discretion, terminate this license by written notice to the Licensee at any time within three (3) years after the Effective Date. If the Licensor does so, the Licensor shall refund the Licensee one hundred percent (100%) of the License Fee actually paid within fourteen (14) days after the notice, and the Licensee shall remove the New Master(s) from all platforms and stop distributing them within thirty (30) days after receiving the refund. Upon the Licensor's refund under this clause, Clauses 6.4 and 6.5 shall cease to apply to income received after the removal deadline stated in this clause, and the Licensee shall withdraw or amend any registration listing the Producer within thirty (30) days. The Licensee shall not exploit any New Composition embodying the Track after that deadline.

5. RESTRICTIONS ON THE USE OF THE TRACK:

   Licensee hereby agrees and acknowledges that it is expressly prohibited from taking any action(s) and from engaging in any use of the Track, other than as expressly set forth hereinabove without first entering into a separate written agreement with Licensor. For the avoidance of doubt, Licensee shall not use or exploit the Track in the manners, or for the purposes, set forth below without first obtaining Licensor's prior written consent:

   5.1 The rights granted to Licensee are NON-TRANSFERABLE. Licensee may not transfer or assign any of its rights hereunder to any third-party without first obtaining Licensor's prior written consent, which may be withheld within Licensor's sole discretion, and any purported assignment in violation of the foregoing will be deemed void ab initio;

   5.2 The Licensee shall not synchronize, or permit third parties to synchronize, the Track with any audiovisual works EXCEPT as expressly provided for and pursuant to this Agreement in connection with any Video(s). This restriction includes, but is not limited to, use of the Track in television, commercials, film/movies, theatrical works, video games, and in any other form on the Internet which is not expressly permitted herein;

   5.3 The Licensee shall not have the right to license or sublicense any use of the Track in whole or in part, for any so-called "samples";

   5.4 Licensee shall not engage in any unlawful copying, streaming, duplicating, selling, lending, renting, hiring, broadcasting, uploading, or downloading to any database, servers, computers, peer to peer sharing, or other file-sharing services, posting on websites, or distribution of the Track or the Track in the form, or a substantially similar form, as delivered to Licensee. Licensee may send the Track file(s) to any individual musician, engineer, studio manager or other people who are working on the New Master(s);

   5.5 THE LICENSEE IS EXPRESSLY PROHIBITED FROM REGISTERING THE TRACK, OR ANY FILES CONTAINED THEREIN, WITH ANY CONTENT IDENTIFICATION SYSTEM, SERVICE PROVIDER, PERFORMING RIGHTS ORGANIZATION (E.G., MCT/ASCAP/BMI/SESAC), MUSIC DISTRIBUTOR, RECORD LABEL OR DIGITAL AGGREGATOR (for example TuneCore, DistroKid, or CDBaby, and any other provider of user-generated content identification services). The purpose of this restriction is to prevent Licensee from receiving a copyright infringement takedown notice from a third party who also received a non-exclusive license to use the Track in a New Master and/or New Composition. The Producer may register the Track for Content Identification as a pre-emptive measure to protect all interested parties in the New Master(s) and/or New Composition(s). Licensee's failure to comply with the foregoing shall be deemed a material breach of the terms of this License, and Licensee's license to use the Track may be revoked without notice or compensation. The Licensee may distribute the New Master(s) through a music distributor but shall not opt the New Master(s) or the Track into Content ID or any similar claiming system, and shall have any such claim removed on the Licensor's request.

6. OWNERSHIP OF THE TRACK & PUBLISHING SPLIT:

   6.1 The Producer is and shall remain the sole owner and holder of all rights, title, and interest in the Track, including all copyrights to and in the sound recording(s) and the underlying musical compositions written and composed by Producer. Nothing contained herein shall constitute an assignment by Producer to Licensee of any of the foregoing rights. Licensee may not, under any circumstances, register or attempt to register the Track with any copyright office or registry. The aforementioned right to register the Track is reserved by and for Producer. Licensee will, upon request, execute, acknowledge and deliver to Producer such additional documents as Producer may deem necessary to evidence and effectuate Producer's rights hereunder, and Licensee hereby grants to Producer the right as attorney-in-fact to execute, acknowledge, deliver and record in any copyright office or registry any and all such documents if Licensee shall fail to execute same within five (5) days after so requested by Producer.

   6.2 The Licensee shall be deemed to have signed, affirmed and ratified its acceptance of the terms of this Agreement by virtue of its payment of the License Fee to Licensor and receipt of the Track by Licensee.

   6.3 Licensee has been licensed the right to use the Track in the New Master(s) solely in accordance with the terms and conditions of this Agreement. Notwithstanding the foregoing, Licensee owns the lyrics or other original musical components of the New Composition(s) that were written or composed solely by Licensee.

   6.4 Licensee hereby acknowledges and agrees that Licensee and Licensor shall jointly own and control all rights, title and interest in and to the New Composition(s), including, without limitation, all copyrights, where the Track is incorporated into the New Composition(s) by Licensee. With respect to the publishing rights and ownership of the underlying composition embodied in the New Composition(s), the Licensee and the Producer hereby acknowledge and agree that the underlying compositions shall be jointly owned and controlled as follows:
      - Licensor / Producer ({PRODUCER_FULLNAME} p/k/a {PRODUCER_ALIAS}): 50%
      - Licensee (Artist / Writer): 50%
      Subject to all of the terms and restrictions set forth in this Agreement, each party shall be entitled to solely administer their respective share of the New Composition(s).

   6.5 Registration of Shares: The Licensee agrees that any registration of the New Composition(s) with any performing rights organization, collecting society, publisher, or music distributor (for example MCT, ASCAP, BMI) will list the Producer as owning 50% of the total writer's share and 50% of the total publisher's share, using the writer name {PRODUCER_FULLNAME} (IPI: {PRODUCER_IPI}), and any publishing entity name or publisher IPI number that the Producer provides on request. The Licensee shall sign a split sheet confirming these shares when asked. Notwithstanding Clause 5.5, the Licensee may register the New Composition(s) (but not the Track on its own) for this purpose.

7. MECHANICAL LICENSE:

   If any selection or musical composition, or any portion thereof, recorded in any New Composition(s) hereunder is written or composed by Producer, in whole or in part, alone or in collaboration with others, or is owned or controlled, in whole or in part, directly or indirectly, by Producer or any person, firm, or corporation in which Producer has a direct or indirect interest, then such selection and/or musical composition shall be hereinafter referred to as a "Controlled Composition". Producer hereby agrees to issue or cause to be issued, as applicable, to Licensee, mechanical licenses in respect of each Controlled Composition, which are embodied on the New Composition(s) solely as necessary to allow Licensee to use the New Composition(s) solely as expressly permitted under this Agreement. For that license, on the United States and Canada sales, Licensee will pay mechanical royalties at one hundred percent (100%) of the minimum statutory rate, subject to no cap of that rate for albums and/or EPs. For licenses outside the United States and Canada, the mechanical royalty rate will be the rate prevailing on an industry-wide basis in the country concerned on the date that this agreement has been entered into.

8. CREDIT:

   Licensee shall have the right to use and permit others to use Producer's approved name, approved likeness, and other approved identification and approved biographical material concerning the Producer solely for purposes of trade and otherwise without restriction solely in connection with the New Master(s) and New Composition(s) recorded hereunder. Licensee shall use best efforts to have Producer credited as a "producer" and "writer", as applicable, and shall give Producer appropriate production and songwriting credit on all compact discs, record, music video, and digital labels or any other record configuration manufactured which is now known or created in the future that embodies the New Master(s) and New Composition(s) created hereunder and on all cover liner notes, any records containing the New Master(s) and/or New Composition(s) and on the front and/or back cover of any album listing the New Composition(s) and other musician credits. The Licensee shall use its best efforts to ensure that Producer is properly credited and Licensee shall check all proofs for the accuracy of credits, and shall use its best efforts to cure any mistakes regarding Producer's credit. In the event of any failure by Licensee to issue the credit to Producer, Licensee must use reasonable efforts to correct any such failure immediately and on a prospective basis. Such credit shall be in the substantial form: "Produced by {PRODUCER_ALIAS}".

   Licensor shall have the right to use and permit others to use Licensee's approved name, approved likeness, and other approved identification and approved biographical material concerning the Licensee solely for purposes of trade and otherwise without restriction solely in connection with the New Master(s) and New Composition(s) recorded hereunder.

9. ACCOUNTING:

   Licensee shall and Licensee shall cause any and all of their respective PROs (Performing Rights Organizations), CMOs (Collective Management Organization), publishing administrators, Distributors, agents, Entities, their parent company and subsidiaries, or their respective employees, officers, directors, members, managers, shareholders, agents, vendors, licensors, licensees, contractors, customers, successors, and assigns, as applicable, to account directly to, and pay Producer, at the same time and subject to the same conditions pursuant to which they account to Licensee. Producer shall have the right to sue or otherwise commence any action against Licensee, in connection with any particular statement rendered or required to be rendered hereunder, so long as such suit or other action is filed within twenty-four (24) months after such statement is required to be rendered. If Licensee conducts an audit of any third party that results in a net recovery, then Producer shall be entitled to a pro-rata share thereof. Any monies found to be owed to the Producer shall be paid within 7 business days of the audit. Notwithstanding the foregoing, if the Licensee fails to provide the Producer the right to an accounting, this is considered a material breach of contract.

10. AUDITING:

    In consideration of the rights granted to Licensee by Producer, Producer reserves the right to audit Licensee's books and records as it pertains to the royalties that have accrued and will accrue in the future from the use of the New Composition(s). Such an audit can be conducted by a Certified Public Accountant or Attorney. Licensee will account to Producer directly and Licensee shall cause any and all of their respective PROs (Performing Rights Organizations), CMOs (Collective Management Organization), publishing administrators, Distributors, agents, Entities, their parent company and subsidiaries, or their respective employees, officers, directors, members, managers, shareholders, agents, vendors, licensors, licensees, contractors, customers, successors, and assigns, as applicable, to do the same. Such direct accounting will occur within thirty (30) days after Licensee's receipt of any corresponding accounting statement related to the New Composition(s), but in no event less frequently than semi-annually. Producer may, at Producer's own expense, audit Licensee's books and records directly relating to this agreement that report the sales and other exploitations of records for which royalties are payable hereunder. Any such audit shall be noticed to Licensee at least thirty (30) days prior to the date thereof. Producer may make such an examination for a particular statement only once and only within twenty-four (24) months after the date any such statement is rendered. This audit shall be conducted where the Licensee keeps the books and records on reasonable notice by Producer. Any monies found to be owed to the Producer shall be paid within 7 business days of the audit. Notwithstanding the foregoing, if the Licensee fails to provide the Producer the right to audit the books or records, this is considered a material breach of contract.

11. FORCE MAJEURE:

    In consideration of the rights granted to Licensee by Producer and all services rendered by Producer, Producer reserves the right by reasonable notice to Licensee, to suspend the operation of this Agreement and its obligations hereunder for the duration of any contingencies by reason of which Producer is hampered in its delivery or if its performance becomes impossible, impracticable, or there is a frustration of purpose. For example, unforeseen circumstances, labor disagreements, catastrophe, destruction of Producer equipment, etc. Producer will not be deemed in default hereunder if performance of its obligations hereunder is delayed or becomes impossible or commercially impractical, or if Producer is hampered. Upon the happening of any such event, Producer, in addition to any other rights or remedies it may have hereunder or otherwise, may elect, by written notice to Licensee, to terminate its obligations under this Agreement or to suspend Producer's obligations under this Agreement for the period of time that the effects of any such force majeure event continue.

12. TERMINATION:

    If the Licensee breaches this Agreement and does not cure the breach within the period stated in Clause 13.1, the Producer may, by written notice, (i) suspend the Producer's obligations to the Licensee during the period of default and/or (ii) terminate this Agreement without any further obligation to the Licensee and without refund. Upon termination under this clause, the Licensee shall remove the New Master(s) from all platforms and stop distributing them within thirty (30) days after the notice. The Producer's separate right to terminate under Clause 4.9 is not affected.

13. BREACH BY LICENSEE:

    13.1 The Licensee shall have five (5) business days from its receipt of written notice by Producer and/or Producer's authorized representative to cure any alleged breach of this Agreement by Licensee. Licensee's failure to cure the alleged breach within five (5) business days shall result in Licensee's default of its obligations, its breach of this Agreement, and at Producer's sole discretion, the termination of Licensee's rights hereunder. A breach consisting of use beyond a usage limit may be cured by upgrading or removing under Clause 4.8 within the periods stated there.

    13.2 Subject to the Licensee's right to cure under Clause 13.1, if Licensee engages in the commercial exploitation and/or sale of the Track, New Master(s) or New Composition(s) outside of the manner and amount expressly provided for in this Agreement, then, in addition to any other rights or remedies available to Producer at law or in equity, Licensee shall be liable to Producer for monetary damages in an amount equal to any and all monies paid, collected by, or received by Licensee, or any third party on its behalf, in connection with such unauthorized commercial exploitation of the Track, New Master(s) and/or New Composition(s).

    13.3 Licensee recognizes and agrees that a breach or threatened breach of this Agreement by Licensee gives rise to irreparable injury to Producer, which may not be adequately compensated by damages. Accordingly, in the event of a breach or threatened breach by the Licensee of the provisions of this Agreement, Producer may seek and shall be entitled to a temporary restraining order and a preliminary injunction restraining the Licensee from violating the provisions of this Agreement. Nothing herein shall prohibit Producer from pursuing any other available legal or equitable remedy from such breach or threatened breach, including but not limited to the recovery of damages from the Licensee. The Licensee shall be responsible for all costs, expenses or damages that Producer incurs as a result of any violation by the Licensee of any provision of this Agreement. Licensee's obligation shall include court costs, litigation expenses, and reasonable attorneys' fees.

14. WARRANTIES, REPRESENTATIONS, AND INDEMNIFICATION:

    14.1 Licensee hereby agrees that Licensor has not made any guarantees or promises that the Track fits the particular creative use or musical purpose intended or desired by the Licensee. Except as expressly stated in Clause 14.4, the Track, and all sound recording(s) and underlying musical composition(s) embodied therein are licensed to the Licensee "as is" without warranties of any kind or fitness for a particular purpose.

    14.2 Licensee hereby agrees that Licensee or anyone acting on Licensee's behalf, will be responsible for obtaining and paying for any and all clearances or licenses required worldwide for the use of any musical works embodied in the New Master(s) and New Composition(s). Without limiting the generality of the foregoing, Licensee (either directly or through a third party acting on Licensee's behalf) shall be responsible for and shall pay (i) any royalties and other sums due to Artists (featured and non-featured), authors, co-authors, copyright owners and co-owners, producers, engineers, and any other record royalty participants from sales or other uses of the New Master(s) and New Composition(s), (ii) all mechanical royalties or other sums payable to music publishers and/or authors or co-authors of musical compositions embodied in the New Master(s) and New Composition(s) from sales or other uses of them, (iii) all payments that may be required under any collective bargaining agreements applicable to Licensee or any third party, and (iv) any other royalties, fees and/or sums payable with respect to the New Master(s) and New Composition(s) or other materials provided by Licensor to Licensee.

    14.3 Licensee shall indemnify and hold harmless Producer and each of Producer's employees, licensees, designees, agents, affiliates, successors and assigns (collectively, the "Indemnitees") from any and all third party claims, liabilities, costs, losses, damages or expenses as are actually incurred by the Indemnitees and shall hold the Indemnitees free, safe, and harmless against and from any and all claims, suits, demands, costs, liabilities, loss, damages, judgments, recoveries, costs, and expenses (including, without limitation, reasonable attorneys' fees), which may be made or brought, paid, or incurred by reason of or in connection with any breach or claim of breach of the warranties and representations hereunder by Licensee, Licensee's agents, heirs, successors, assigns and employees or any failure by Licensee to perform any of Licensee's obligations hereunder.

    14.4 Producer's Limited Warranty and Liability:
        (a) The Producer warrants that the Track is the Producer's own original production, except for any pre-existing sounds, samples, loops or other third-party material incorporated into it ("Third-Party Material").
        (b) To the Producer's knowledge, any Third-Party Material in the Track was obtained lawfully and under a license or from a source that permits its use in commercial music production, such that the Licensee's use of the Track as permitted by this Agreement does not infringe the rights of a third party. The Licensee shall not extract or use any Third-Party Material separately from the Track.
        (c) The Producer did not use generative artificial intelligence to create the melody, harmony, drums or other musical elements of the Track. Ordinary production tools (such as plug-ins, virtual instruments, mixing and mastering processors and stem-separation software) are not generative AI for this purpose.
        (d) Except as stated in (a) to (c), the Track is licensed "as is" under Clause 14.1. The Producer does not warrant that no Content ID or similar claim will be made by a third party, including another licensee of the Track. On receiving such a claim, the Licensee shall notify the Producer in writing and the Producer shall use reasonable efforts to help resolve it.
        (e) If the Licensee notifies the Producer in writing within thirty (30) days of a third-party claim arising from a breach of (b), the Producer may at its option (i) obtain the necessary rights, (ii) replace or modify the Track so that it no longer infringes, or (iii) terminate this Agreement and refund the License Fee actually paid. This is the Licensee's sole and exclusive remedy for that breach.
        (f) To the maximum extent permitted by law, the Producer's total liability under or in connection with this Agreement shall not exceed the License Fee actually paid by the Licensee, and the Producer shall not be liable for indirect, consequential or loss-of-profit damages.

15. MISCELLANEOUS:

    15.1 Entire Agreement & Amendments: This Agreement constitutes the entire understanding of the Parties and is intended as a final expression of their agreement and cannot be altered, modified, amended or waived, in whole or in part, except by written instrument (email or electronic signature being sufficient) signed by both Parties hereto. This Agreement supersedes all prior agreements between the Parties, whether oral or written. Should any provision of this Agreement be held to be void, invalid or inoperative, such decision shall not affect any other provision hereof, and the remainder of this Agreement shall be effective as though such void, invalid or inoperative provision had not been contained herein.

    15.2 Licensor Cure Period: No failure by Licensor hereto to perform any of its obligations hereunder shall be deemed a material breach of this Agreement until the Licensee gives Licensor written notice of its failure to perform, and such failure has not been corrected within thirty (30) days from and after the service of such notice, or, if such breach is not reasonably capable of being cured within such thirty (30) day period, Licensor does not commence to cure such breach within said time period, and proceed with reasonable diligence to complete the curing of such breach thereafter.

    15.3 Governing Law & Jurisdiction: This Agreement shall be governed by and interpreted in accordance with the laws of Thailand, without regard to any conflict of laws principles. The Parties hereby agree that the exclusive jurisdiction and venue for any action, suit or proceeding based upon any matter, claim or controversy arising hereunder or relating hereto shall be in the competent courts located in {PRODUCER_VENUE}. Licensee shall not be entitled to any monies from the Producer in connection with the New Master(s) other than as specifically set forth herein.

    15.4 Notices: All notices pursuant to this Agreement shall be in writing and shall be given by email or any other electronic communication channel or contact method provided by or previously used to communicate with the receiving party (such as direct messaging on social media platforms or messaging applications), or by registered or certified mail, return receipt requested (prepaid) at the respective addresses set forth above or such other address as may be designated by either party. Such notices shall be deemed given when received (or, in the case of electronic notices, when transmitted without a delivery failure notification). Any notice mailed will be deemed to have been received five (5) business days after it is mailed; any notice dispatched by expedited delivery service will be deemed to be received two (2) business days after it is dispatched.

    15.5 Independent Legal Counsel & Electronic Execution: LICENSOR AND LICENSEE EACH ACKNOWLEDGES AND AGREES THAT IT HAS READ THIS AGREEMENT AND HAS BEEN ADVISED OF THE SIGNIFICANT IMPORTANCE OF RETAINING AN INDEPENDENT ATTORNEY OF THEIR OWN CHOICE TO REVIEW THIS AGREEMENT ON THEIR BEHALF. This Agreement may be executed in counterparts, each of which shall be deemed an original, and said counterparts shall constitute one and the same instrument. In addition, a signed copy of this Agreement transmitted via email, scanned image, or electronic signature platform shall, for all purposes, be treated as an original manual signature and shall be binding upon such party. Notwithstanding the foregoing, in the event that Licensee does not physically or electronically sign this Agreement, Licensee's acknowledgment that it has reviewed the terms and conditions of this Agreement and Licensee's payment of the License Fee shall serve as Licensee's binding signature and acceptance of the terms and conditions of this Agreement.

    15.6 Survival: Clauses 4.8, 4.9, 5, 6 (subject to Clause 4.9), 7, 8, 9, 10, 13, 14 and 15 survive the expiry or termination of this Agreement to the extent necessary to give effect to them.

IN WITNESS WHEREOF, the Parties hereto have executed this Agreement as of the Effective Date.

LICENSOR (PRODUCER):                            LICENSEE (ARTIST / BUYER):

____________________________________            ____________________________________
Signature                                       Signature

Name: {PRODUCER_FULLNAME} (p/k/a {PRODUCER_ALIAS})
Date: {CONTRACT_DATE}                           Name: {CUSTOMER_FULLNAME}
                                                Date: {CONTRACT_DATE}`;