import assert from 'node:assert/strict';
import {
  DEFAULT_CONTRACT_TEMPLATE,
  DEFAULT_PRESETS,
  DEFAULT_PRODUCER,
} from '../src/data/defaultPresets.ts';
import {
  calculateProRataUnitPrice,
  generateContracts,
} from '../src/engine/templateParser.ts';

// Test 1: Pro-rata bundle price calculation (Buy 2 Get 1 Free)
const bundleLabel = calculateProRataUnitPrice(
  3380,
  3,
  'THB',
  'Buy 2 Get 1 Free Bundle'
);
assert.equal(
  bundleLabel,
  'THB 1,126.67 (1/3 of THB 3,380 Buy 2 Get 1 Free Bundle)'
);

// Test 2: Multi-track order splits into N individual agreements with zero unresolved tags
const wavPreset = DEFAULT_PRESETS[1];
const docs = generateContracts(DEFAULT_CONTRACT_TEMPLATE, wavPreset, DEFAULT_PRODUCER, {
  presetId: wavPreset.id,
  contractDate: 'November 24, 2026',
  customerFullName: 'Somchai Jaidee',
  customerAddress: 'Bangkok, Thailand',
  customerContact: 'somchai@example.com',
  currency: 'THB',
  totalPaid: 3380,
  promoLabel: 'Buy 2 Get 1 Free Bundle',
  trackTitles: ['Midnight Soul', 'Chachoengsao Rain', 'Late Night Rhodes'],
});

assert.equal(docs.length, 3);
for (const doc of docs) {
  assert.equal(doc.missingVariables.length, 0);
  assert.ok(doc.renderedText.includes('01257956213'));
  assert.ok(doc.renderedText.includes('Natthaphon Wutthiphok'));
}

console.log('All templateParser unit tests passed!');
