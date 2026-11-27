import type {
  GeneratedContract,
  LicensePreset,
  OrderInput,
  ProducerProfile,
} from '../types/license';

export function calculateProRataUnitPrice(
  totalPaid: number,
  trackCount: number,
  currency: 'THB' | 'USD',
  promoLabel: string
): string {
  const safeCount = Math.max(trackCount, 1);
  const unitAmount = totalPaid / safeCount;

  const formattedUnit =
    currency === 'THB'
      ? `THB ${unitAmount.toLocaleString('en-US', {
          minimumFractionDigits: unitAmount % 1 === 0 ? 0 : 2,
          maximumFractionDigits: 2,
        })}`
      : `USD $${unitAmount.toFixed(2)}`;

  if (safeCount <= 1) {
    return formattedUnit;
  }

  const formattedTotal =
    currency === 'THB'
      ? `THB ${totalPaid.toLocaleString('en-US')}`
      : `USD $${totalPaid.toFixed(2)}`;

  const label = promoLabel.trim() || 'Multi-Beat Bundle';
  return `${formattedUnit} (1/${safeCount} of ${formattedTotal} ${label})`;
}

function formatPercent(value: number | undefined): string {
  const n = Number.isFinite(value) ? Math.max(0, Math.min(100, Number(value))) : 0;
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

/**
 * Resolves {IF_ROYALTY}…{ELSE}…{END_IF} blocks (the {ELSE} part is optional).
 * The first part is kept when the master royalty is above 0%, the second when it is 0%.
 */
export function applyRoyaltyConditionals(template: string, royaltyPercent: number | undefined): string {
  const hasRoyalty = Number.isFinite(royaltyPercent) && Number(royaltyPercent) > 0;
  return template.replace(
    /\{IF_ROYALTY\}([\s\S]*?)(?:\{ELSE\}([\s\S]*?))?\{END_IF\}/g,
    (_match, withRoyalty: string, withoutRoyalty?: string) =>
      hasRoyalty ? withRoyalty : withoutRoyalty ?? ''
  );
}

export function generateContracts(
  rawTemplate: string,
  preset: LicensePreset,
  producer: ProducerProfile,
  order: OrderInput
): GeneratedContract[] {
  const cleanedTracks = order.trackTitles
    .map((t) => t.trim())
    .filter((t) => t.length > 0);

  const tracksToRender =
    cleanedTracks.length > 0 ? cleanedTracks : ['[Untitled Beat]'];

  const effectivePriceLabel = calculateProRataUnitPrice(
    order.totalPaid,
    tracksToRender.length,
    order.currency,
    order.promoLabel
  );

  return tracksToRender.map((trackTitle, index) => {
    const variableMap: Record<string, string> = {
      LICENSE_NAME: preset.name,
      CONTRACT_DATE: order.contractDate || '[Date]',
      PRODUCER_FULLNAME: producer.legalName,
      PRODUCER_ALIAS: producer.alias,
      PRODUCER_LOCATION: producer.location,
      PRODUCER_VENUE: producer.venue?.trim() || '[Court Venue]',
      PRODUCER_CONTACT: producer.emailOrContact,
      PRODUCER_IPI: producer.ipiNumber?.trim() || 'provided on request',
      CUSTOMER_FULLNAME: order.customerFullName.trim() || '[Buyer Full Name]',
      CUSTOMER_ADDRESS: order.customerAddress.trim() || '[Buyer City, Province, Country]',
      CUSTOMER_CONTACT: order.customerContact.trim() || '[Buyer Email / Social Handle]',
      PRODUCT_TITLE: trackTitle,
      PRODUCT_PRICE: effectivePriceLabel,
      FILE_TYPE: preset.fileType,
      TERM_YEARS: String(preset.termYears),
      DISTRIBUTE_COPIES: preset.distributeCopies,
      AUDIO_STREAMS: preset.audioStreams,
      MONETIZED_MUSIC_VIDEOS: preset.monetizedVideos,
      NON_MONETIZED_MUSIC_VIDEOS: preset.nonMonetizedVideos,
      MONETIZED_VIDEO_STREAMS_ALLOWED: preset.monetizedVideoViews,
      FREE_DOWNLOADS: preset.freeDownloads,
      PERFORMANCES_FOR_PROFIT: preset.forProfitLive ? 'Allowed (true)' : 'Not Allowed (false)',
      PERFORMANCES_NOT_FOR_PROFIT: preset.notForProfitLive,
      NUMBER_OF_RADIO_STATIONS: preset.radioStations,
      MASTER_ROYALTY_PERCENT: formatPercent(order.masterRoyaltyPercent),
    };

    let renderedText = applyRoyaltyConditionals(rawTemplate, order.masterRoyaltyPercent);
    for (const [key, value] of Object.entries(variableMap)) {
      const regex = new RegExp(`\\{${key}\\}`, 'g');
      renderedText = renderedText.replace(regex, value);
    }

    const leftoverMatches = renderedText.match(/\{[A-Z0-9_]+\}/g) || [];
    const missingVariables = Array.from(new Set(leftoverMatches));

    return {
      index,
      trackTitle,
      effectivePriceLabel,
      renderedText,
      missingVariables,
    };
  });
}