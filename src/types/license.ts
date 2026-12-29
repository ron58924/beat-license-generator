export type Currency = 'THB' | 'USD';

export type ContractType = 'non-exclusive' | 'exclusive' | 'free';

export interface ProducerProfile {
  legalName: string;
  alias: string;
  ipiNumber: string;
  location: string;
  venue?: string;
  emailOrContact: string;
  signatureImage?: string;
}

export interface LicensePreset {
  id: string;
  name: string;
  defaultPriceTHB: number;
  defaultPriceUSD: number;
  fileType: string;
  termYears: number;
  distributeCopies: string;
  audioStreams: string;
  monetizedVideos: string;
  nonMonetizedVideos: string;
  monetizedVideoViews: string;
  freeDownloads: string;
  forProfitLive: boolean;
  notForProfitLive: string;
  radioStations: string;
  /** Which contract template this tier uses. Defaults to non-exclusive. */
  contractType?: ContractType;
  /** Default master royalty % paid to the producer (exclusive tiers). */
  masterRoyaltyPercent?: number;
}

export interface OrderInput {
  presetId: string;
  contractDate: string;
  customerFullName: string;
  customerAddress: string;
  customerContact: string;
  currency: Currency;
  totalPaid: number;
  promoLabel: string;
  trackTitles: string[];
  /** Master royalty % for this order (exclusive contracts). */
  masterRoyaltyPercent: number;
  priorLicenses: string;
}

export interface GeneratedContract {
  index: number;
  trackTitle: string;
  renderedText: string;
  missingVariables: string[];
  effectivePriceLabel: string;
}