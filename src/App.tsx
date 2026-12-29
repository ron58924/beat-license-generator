import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AVAILABLE_VARIABLES,
  DEFAULT_CONTRACT_TEMPLATE,
  DEFAULT_EXCLUSIVE_TEMPLATE,
  DEFAULT_FREE_TEMPLATE,
  DEFAULT_MASTER_ROYALTY_PERCENT,
  DEFAULT_PRESETS,
  DEFAULT_PRODUCER,
} from './data/defaultPresets';
import {
  contractFileBaseName,
  exportAsPdf,
  exportAsTxt,
  exportAsWordDoc,
} from './engine/exporters';
import { generateContracts } from './engine/templateParser';
import { CONTRACT_CSS, renderContractHtml } from './engine/contractFormatter';
import type {
  ContractType,
  Currency,
  GeneratedContract,
  LicensePreset,
  OrderInput,
  ProducerProfile,
} from './types/license';

type ActiveTab = 'generator' | 'presets' | 'template';

const STORAGE_KEYS = {
  PRESETS: 'beat_license_presets_v1',
  TEMPLATE: 'beat_license_template_v1',
  PRODUCER: 'beat_license_producer_v1',
  TEMPLATE_EXCLUSIVE: 'beat_license_template_exclusive_v1',
  MIGRATED_EXCLUSIVE: 'beat_license_migrated_exclusive_v2',
  TEMPLATE_FREE: 'beat_license_template_free_v1',
  MIGRATED_FREE: 'beat_license_migrated_free_v1',
};

const CONTRACT_TYPES: ContractType[] = ['non-exclusive', 'exclusive', 'free'];

const DEFAULT_TEMPLATES: Record<ContractType, string> = {
  'non-exclusive': DEFAULT_CONTRACT_TEMPLATE,
  exclusive: DEFAULT_EXCLUSIVE_TEMPLATE,
  free: DEFAULT_FREE_TEMPLATE,
};

const CONTRACT_TYPE_LABEL: Record<ContractType, string> = {
  'non-exclusive': 'Non-exclusive',
  exclusive: 'Exclusive',
  free: 'Free',
};

const contractTypeOf = (preset?: LicensePreset): ContractType =>
  preset?.contractType && CONTRACT_TYPES.includes(preset.contractType)
    ? preset.contractType
    : 'non-exclusive';

const royaltyOf = (preset?: LicensePreset): number =>
  preset?.masterRoyaltyPercent ?? DEFAULT_MASTER_ROYALTY_PERCENT;

function hashString(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return `${(h >>> 0).toString(16)}:${s.length}`;
}

/**
 * Fingerprints of earlier built-in exclusive templates. A saved template that
 * matches one was never edited by the user, so it is upgraded to the current
 * default (which handles a 0% master royalty).
 */
const LEGACY_EXCLUSIVE_TEMPLATE_HASHES = ['e1ca8a73:20254'];

function loadExclusiveTemplate(): string {
  const saved = localStorage.getItem(STORAGE_KEYS.TEMPLATE_EXCLUSIVE);
  if (!saved) return DEFAULT_EXCLUSIVE_TEMPLATE;
  return LEGACY_EXCLUSIVE_TEMPLATE_HASHES.includes(hashString(saved))
    ? DEFAULT_EXCLUSIVE_TEMPLATE
    : saved;
}

function loadTemplates(): Record<ContractType, string> {
  return {
    'non-exclusive':
      localStorage.getItem(STORAGE_KEYS.TEMPLATE) || DEFAULT_CONTRACT_TEMPLATE,
    exclusive: loadExclusiveTemplate(),
    free: localStorage.getItem(STORAGE_KEYS.TEMPLATE_FREE) || DEFAULT_FREE_TEMPLATE,
  };
}

const SIGNATURE_LINE_MARKER =
  '____________________________________         ____________________________________';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function formatDateLabel(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function optimizeSignatureDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxWidth = 520;
        const maxHeight = 200;
        let { width, height } = img;
        const scale = Math.min(1, maxWidth / width, maxHeight / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function formatSignatureSection(
  text: string,
  producer: ProducerProfile,
  buyerName: string,
  dateStr: string
): string {
  const sigRegex =
    /LICENSOR \(PRODUCER\):[^\n]*LICENSEE \(ARTIST \/ BUYER\):[\s\S]*$/i;
  if (!sigRegex.test(text)) return text;

  const colWidth = 45;
  const padCol = (left: string) =>
    left.length >= colWidth - 1 ? `${left}  ` : left.padEnd(colWidth, ' ');

  const producerDisplay = producer.alias
    ? `${producer.legalName} (p/k/a ${producer.alias})`
    : producer.legalName;
  const buyerDisplay = buyerName.trim() || '[Buyer Full Name]';

  const alignedBlock = [
    `${padCol('LICENSOR (PRODUCER):')}LICENSEE (ARTIST / BUYER):`,
    '',
    SIGNATURE_LINE_MARKER,
    `${padCol('Signature')}Signature`,
    '',
    `${padCol(`Name: ${producerDisplay}`)}Name: ${buyerDisplay}`,
    `${padCol(`Date: ${dateStr}`)}Date: ${dateStr}`,
  ].join('\n');

  return text.replace(sigRegex, alignedBlock);
}

/* ---------- Small icon set (stroke icons, 16px) ---------- */

type IconName =
  | 'file'
  | 'layers'
  | 'code'
  | 'calendar'
  | 'plus'
  | 'x'
  | 'download'
  | 'chevron'
  | 'check'
  | 'upload'
  | 'trash'
  | 'copy';

function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };
  switch (name) {
    case 'file':
      return (
        <svg {...common}>
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
          <path d="M14 3v5h5M9 13h6M9 17h6" />
        </svg>
      );
    case 'layers':
      return (
        <svg {...common}>
          <path d="m12 3 9 5-9 5-9-5z" />
          <path d="m3 13 9 5 9-5" />
        </svg>
      );
    case 'code':
      return (
        <svg {...common}>
          <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />
        </svg>
      );
    case 'calendar':
      return (
        <svg {...common}>
          <rect x="3" y="4.5" width="18" height="16.5" rx="2" />
          <path d="M16 2.5v4M8 2.5v4M3 10h18" />
        </svg>
      );
    case 'plus':
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case 'x':
      return (
        <svg {...common}>
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      );
    case 'download':
      return (
        <svg {...common}>
          <path d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5M4 19h16" />
        </svg>
      );
    case 'chevron':
      return (
        <svg {...common}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      );
    case 'check':
      return (
        <svg {...common}>
          <path d="M20 6 9 17l-5-5" />
        </svg>
      );
    case 'upload':
      return (
        <svg {...common}>
          <path d="M12 21V9m0 0-4.5 4.5M12 9l4.5 4.5M4 5h16" />
        </svg>
      );
    case 'trash':
      return (
        <svg {...common}>
          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
        </svg>
      );
    case 'copy':
      return (
        <svg {...common}>
          <rect x="9" y="9" width="12" height="12" rx="2" />
          <path d="M5 15V5a2 2 0 0 1 2-2h10" />
        </svg>
      );
  }
}

/* ---------- Date picker ---------- */

interface CalendarDatePickerProps {
  value: Date;
  onChange: (date: Date) => void;
}

function CalendarDatePicker({ value, onChange }: CalendarDatePickerProps) {
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(value.getFullYear());
  const [viewMonth, setViewMonth] = useState(value.getMonth());
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const today = new Date();

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDay = (day: number) => {
    onChange(new Date(viewYear, viewMonth, day));
    setOpen(false);
  };

  const handleJumpToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    onChange(now);
    setOpen(false);
  };

  const blanks = Array.from({ length: firstDayOfMonth }, (_, i) => i);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="date-picker" ref={wrapperRef}>
      <button
        type="button"
        className={`input date-trigger ${open ? 'is-open' : ''}`}
        onClick={() => {
          setViewYear(value.getFullYear());
          setViewMonth(value.getMonth());
          setOpen((o) => !o);
        }}
      >
        <span>{formatDateLabel(value)}</span>
        <Icon name="calendar" />
      </button>

      {open && (
        <div className="calendar">
          <div className="calendar-head">
            <button
              type="button"
              className="icon-btn"
              onClick={handlePrevMonth}
              aria-label="Previous month"
            >
              <span style={{ transform: 'rotate(90deg)', display: 'grid' }}>
                <Icon name="chevron" />
              </span>
            </button>
            <span className="calendar-title">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              className="icon-btn"
              onClick={handleNextMonth}
              aria-label="Next month"
            >
              <span style={{ transform: 'rotate(-90deg)', display: 'grid' }}>
                <Icon name="chevron" />
              </span>
            </button>
          </div>

          <div className="calendar-weekdays">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          <div className="calendar-grid">
            {blanks.map((b) => (
              <span key={`blank-${b}`} />
            ))}
            {days.map((day) => {
              const cellDate = new Date(viewYear, viewMonth, day);
              const selected = isSameDay(cellDate, value);
              const isToday = isSameDay(cellDate, today);
              return (
                <button
                  key={day}
                  type="button"
                  className={`calendar-day ${selected ? 'is-selected' : ''} ${isToday ? 'is-today' : ''
                    }`}
                  onClick={() => handleSelectDay(day)}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="calendar-foot">
            <button type="button" className="link-btn" onClick={handleJumpToday}>
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- App ---------- */

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('generator');

  const [presets, setPresets] = useState<LicensePreset[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PRESETS);
    if (!saved) return DEFAULT_PRESETS;
    let parsed: LicensePreset[] = JSON.parse(saved);
    // Add tiers introduced after the user's tiers were saved. Kept pure (no
    // storage writes here) because React StrictMode runs this twice in dev.
    const addIfMissing = (type: ContractType, flag: string, atStart: boolean) => {
      if (localStorage.getItem(flag)) return;
      const tier = DEFAULT_PRESETS.find((p) => p.contractType === type);
      if (tier && !parsed.some((p) => p.contractType === type)) {
        parsed = atStart ? [tier, ...parsed] : [...parsed, tier];
      }
    };
    addIfMissing('exclusive', STORAGE_KEYS.MIGRATED_EXCLUSIVE, false);
    addIfMissing('free', STORAGE_KEYS.MIGRATED_FREE, true);
    return parsed;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MIGRATED_EXCLUSIVE, '1');
    localStorage.setItem(STORAGE_KEYS.MIGRATED_FREE, '1');
  }, []);

  const [templates, setTemplates] = useState<Record<ContractType, string>>(loadTemplates);
  const [templateDrafts, setTemplateDrafts] =
    useState<Record<ContractType, string>>(loadTemplates);
  const [templateTab, setTemplateTab] = useState<ContractType>('non-exclusive');

  const templateDraft = templateDrafts[templateTab];
  const isTabDirty = (t: ContractType) => templateDrafts[t] !== templates[t];
  const hasUnsavedTemplate = CONTRACT_TYPES.some(isTabDirty);
  const currentTabDirty = isTabDirty(templateTab);
  const setTemplateDraft = (value: string | ((prev: string) => string)) =>
    setTemplateDrafts((prev) => ({
      ...prev,
      [templateTab]: typeof value === 'function' ? value(prev[templateTab]) : value,
    }));

  const [producer, setProducer] = useState<ProducerProfile>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PRODUCER);
    return saved ? { ...DEFAULT_PRODUCER, ...JSON.parse(saved) } : DEFAULT_PRODUCER;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRESETS, JSON.stringify(presets));
  }, [presets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TEMPLATE, templates['non-exclusive']);
    localStorage.setItem(STORAGE_KEYS.TEMPLATE_EXCLUSIVE, templates.exclusive);
    localStorage.setItem(STORAGE_KEYS.TEMPLATE_FREE, templates.free);
  }, [templates]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCER, JSON.stringify(producer));
    } catch {
      alert('Signature image is too large for browser storage. Please use a smaller file.');
    }
  }, [producer]);

  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());

  const [order, setOrder] = useState<OrderInput>(() => ({
    presetId: presets[1]?.id || presets[0].id,
    contractDate: formatDateLabel(new Date()),
    customerFullName: '',
    customerAddress: '',
    customerContact: '',
    currency: 'THB',
    totalPaid: presets[1]?.defaultPriceTHB || 1690,
    promoLabel: '',
    priorLicenses: '',
    trackTitles: [''],
    masterRoyaltyPercent: royaltyOf(presets[1] || presets[0]),
  }));

  const [selectedDocIndex, setSelectedDocIndex] = useState(0);
  const [editingPresetId, setEditingPresetId] = useState<string>(
    presets[0]?.id || ''
  );
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [exportingLabel, setExportingLabel] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState('');

  const templateTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const importFileRef = useRef<HTMLInputElement | null>(null);
  const signatureFileRef = useRef<HTMLInputElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(''), 2600);
  };

  const handleSignatureUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const optimizedDataUrl = await optimizeSignatureDataUrl(file);
      setProducer((prev) => ({
        ...prev,
        signatureImage: optimizedDataUrl,
      }));
      showToast('Signature updated');
    } catch {
      alert('Could not load signature image. Please choose a valid PNG or JPG.');
    }
    e.target.value = '';
  };

  const handleRemoveSignature = () => {
    setProducer((prev) => ({
      ...prev,
      signatureImage: undefined,
    }));
    showToast('Signature removed');
  };

  const handleApplyTemplate = () => {
    setTemplates((prev) => ({ ...prev, [templateTab]: templateDraft }));
    showToast(`${CONTRACT_TYPE_LABEL[templateTab]} template saved`);
  };

  const handleDiscardTemplate = () => {
    setTemplateDraft(templates[templateTab]);
    showToast('Changes discarded');
  };

  const selectedPreset = useMemo(() => {
    return presets.find((p) => p.id === order.presetId) || presets[0];
  }, [presets, order.presetId]);

  const activeEditingPreset = useMemo(() => {
    return presets.find((p) => p.id === editingPresetId) || presets[0];
  }, [presets, editingPresetId]);

  const generatedDocs = useMemo(() => {
    const activeDateStr = formatDateLabel(selectedDate);
    const template = templates[contractTypeOf(selectedPreset)];
    const rawDocs = generateContracts(template, selectedPreset, producer, {
      ...order,
      contractDate: activeDateStr,
    });

    return rawDocs.map((doc) => {
      const cleanedText = doc.renderedText
        .replace(/,?\s*residing at\s*\[CUSTOMER ADDRESS\]/gi, '')
        .replace(/\[CUSTOMER ADDRESS\]/g, 'N/A')
        .replace(/^Address \/ Location:.*$\n?/gm, '')
        .replace(/\s*\((true|false)\)/gi, '');

      const alignedText = formatSignatureSection(
        cleanedText,
        producer,
        order.customerFullName,
        activeDateStr
      );

      return {
        ...doc,
        renderedText: alignedText,
        missingVariables: doc.missingVariables.filter(
          (v: string) => v !== '{{CUSTOMER_ADDRESS}}'
        ),
      };
    });
  }, [templates, selectedPreset, producer, order, selectedDate]);

  const isExclusive = contractTypeOf(selectedPreset) === 'exclusive';
  const isFree = contractTypeOf(selectedPreset) === 'free';

  const currentDoc =
    generatedDocs[Math.min(selectedDocIndex, generatedDocs.length - 1)] ||
    generatedDocs[0];
  const isBundle = generatedDocs.length > 1;

  const sheetHtml = useMemo(
    () =>
      currentDoc
        ? renderContractHtml(currentDoc.renderedText, producer.signatureImage)
        : '',
    [currentDoc, producer.signatureImage]
  );

  const handleSelectTier = (presetId: string) => {
    const found = presets.find((p) => p.id === presetId);
    if (!found) return;
    setOrder((prev) => ({
      ...prev,
      presetId,
      totalPaid:
        prev.currency === 'THB' ? found.defaultPriceTHB : found.defaultPriceUSD,
      masterRoyaltyPercent: royaltyOf(found),
    }));
  };

  const handleCurrencyChange = (currency: Currency) => {
    setOrder((prev) => ({
      ...prev,
      currency,
      totalPaid:
        currency === 'THB'
          ? selectedPreset.defaultPriceTHB
          : selectedPreset.defaultPriceUSD,
    }));
  };

  const handleTrackChange = (idx: number, value: string) => {
    setOrder((prev) => {
      const next = [...prev.trackTitles];
      next[idx] = value;
      return { ...prev, trackTitles: next };
    });
  };

  const handleAddTrack = () => {
    setOrder((prev) => {
      const nextTracks = [...prev.trackTitles, ''];
      const autoLabels = ['', 'Buy 1 Get 1 Free Bundle', 'Buy 2 Get 1 Free Bundle'];
      const isAuto = autoLabels.includes(prev.promoLabel);
      return {
        ...prev,
        trackTitles: nextTracks,
        promoLabel: !isAuto
          ? prev.promoLabel
          : nextTracks.length === 2
            ? 'Buy 1 Get 1 Free Bundle'
            : nextTracks.length === 3
              ? 'Buy 2 Get 1 Free Bundle'
              : prev.promoLabel,
      };
    });
  };

  const handleRemoveTrack = (idx: number) => {
    setOrder((prev) => {
      if (prev.trackTitles.length <= 1) return prev;
      const next = prev.trackTitles.filter((_, i) => i !== idx);
      return { ...prev, trackTitles: next };
    });
    setSelectedDocIndex(0);
  };

  /** Downloads one PDF per contract. Bundles give one file per beat. */
  const handleExportPdfs = async (docs: GeneratedContract[]) => {
    if (exportingLabel || docs.length === 0) return;
    setExportMenuOpen(false);
    const usedNames = new Map<string, number>();
    try {
      for (let i = 0; i < docs.length; i++) {
        setExportingLabel(
          docs.length > 1 ? `Exporting ${i + 1} of ${docs.length}…` : 'Exporting…'
        );
        const base = contractFileBaseName(docs[i].trackTitle);
        const seen = usedNames.get(base) ?? 0;
        usedNames.set(base, seen + 1);
        const fileBase = seen ? `${base}_${seen + 1}` : base;
        await exportAsPdf(
          docs[i].trackTitle,
          docs[i].renderedText,
          producer.signatureImage,
          fileBase
        );
        if (i < docs.length - 1) await wait(400);
      }
      showToast(
        docs.length > 1 ? `${docs.length} PDF files downloaded` : 'PDF downloaded'
      );
    } catch (err) {
      console.error(err);
      alert('Could not create the PDF. Please try again.');
    } finally {
      setExportingLabel(null);
    }
  };

  const handleCopyContract = async () => {
    if (!currentDoc) return;
    await navigator.clipboard.writeText(currentDoc.renderedText);
    setExportMenuOpen(false);
    showToast('Contract text copied');
  };

  const handleInsertVariable = (variableTag: string) => {
    const textarea = templateTextareaRef.current;
    if (!textarea) {
      setTemplateDraft((prev) => prev + ' ' + variableTag);
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const updated =
      templateDraft.substring(0, start) +
      variableTag +
      templateDraft.substring(end);
    setTemplateDraft(updated);
    showToast(`Inserted ${variableTag}`);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + variableTag.length,
        start + variableTag.length
      );
    }, 0);
  };

  const handleUpdatePreset = (
    id: string,
    field: keyof LicensePreset,
    value: string | number | boolean
  ) => {
    setPresets((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleAddPreset = () => {
    const newId = 'custom-' + Date.now();
    setPresets((prev) => [
      ...prev,
      {
        id: newId,
        name: 'Custom Lease',
        defaultPriceTHB: 1200,
        defaultPriceUSD: 35,
        fileType: 'WAV, MP3',
        termYears: 10,
        distributeCopies: '5,000',
        audioStreams: '100,000',
        monetizedVideos: '1',
        nonMonetizedVideos: 'Unlimited',
        monetizedVideoViews: '100,000',
        freeDownloads: '0',
        forProfitLive: true,
        notForProfitLive: 'Unlimited',
        radioStations: '1',
        contractType: 'non-exclusive',
      },
    ]);
    setEditingPresetId(newId);
    showToast('New license tier created');
  };

  const handleDeletePreset = (id: string) => {
    if (presets.length <= 1) return;
    const next = presets.filter((p) => p.id !== id);
    setPresets(next);
    setEditingPresetId(next[0].id);
    showToast('License tier removed');
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      producer,
      presets,
      template: templates['non-exclusive'],
      templateExclusive: templates.exclusive,
      templateFree: templates.free,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `beat-license-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup downloaded');
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed.producer) setProducer({ ...DEFAULT_PRODUCER, ...parsed.producer });
        if (Array.isArray(parsed.presets) && parsed.presets.length > 0) {
          setPresets(parsed.presets);
          setEditingPresetId(parsed.presets[0].id);
        }
        const restored: Partial<Record<ContractType, string>> = {};
        if (typeof parsed.template === 'string') restored['non-exclusive'] = parsed.template;
        if (typeof parsed.templateExclusive === 'string')
          restored.exclusive = parsed.templateExclusive;
        if (typeof parsed.templateFree === 'string') restored.free = parsed.templateFree;
        if (Object.keys(restored).length) {
          setTemplates((prev) => ({ ...prev, ...restored }));
          setTemplateDrafts((prev) => ({ ...prev, ...restored }));
        }
        showToast('Settings restored from backup');
      } catch {
        alert('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const formatPrice = (preset: LicensePreset) =>
    contractTypeOf(preset) === 'free'
      ? 'Free'
      : order.currency === 'THB'
        ? `฿${preset.defaultPriceTHB.toLocaleString()}`
        : `$${preset.defaultPriceUSD}`;

  const producerName = producer.alias || producer.legalName || 'Producer';

  const PAGE_META: Record<ActiveTab, { title: string; sub: string }> = {
    generator: {
      title: 'New contract',
      sub: 'Choose a license, add the beat and buyer, then download the agreement.',
    },
    presets: {
      title: 'Licenses & profile',
      sub: 'Your details and the license tiers used in every contract.',
    },
    template: {
      title: 'Contract template',
      sub: 'Edit the agreement text. Variables in braces are filled in automatically.',
    },
  };

  const NAV: { id: ActiveTab; label: string; icon: IconName; count?: number }[] = [
    { id: 'generator', label: 'New contract', icon: 'file' },
    { id: 'presets', label: 'Licenses & profile', icon: 'layers', count: presets.length },
    { id: 'template', label: 'Template', icon: 'code' },
  ];

  return (
    <div className="app">
      <input
        ref={signatureFileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        hidden
        onChange={handleSignatureUpload}
      />

      {/* ---------- Sidebar ---------- */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="logo-mark" aria-hidden="true">
            BL
          </span>
          <span className="logo-text">Beat License</span>
        </div>

        <nav className="sidebar-nav" aria-label="Main">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${activeTab === item.id ? 'is-active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon name={item.icon} />
              <span className="nav-label">{item.label}</span>
              {item.count !== undefined && (
                <span className="nav-count">{item.count}</span>
              )}
              {item.id === 'template' && hasUnsavedTemplate && (
                <span className="nav-dot" title="Unsaved changes" />
              )}
            </button>
          ))}
        </nav>

        <button
          type="button"
          className="sidebar-account"
          onClick={() => setActiveTab('presets')}
          title="Edit producer profile"
        >
          <span className="avatar">{producerName.slice(0, 2).toUpperCase()}</span>
          <span className="account-meta">
            <span className="account-name">{producerName}</span>
            <span className="account-sub">
              {producer.signatureImage ? 'Signature on file' : 'No signature yet'}
            </span>
          </span>
        </button>
      </aside>

      {/* ---------- Main ---------- */}
      <main className="main">
        <header className="page-header">
          <div>
            <h1>{PAGE_META[activeTab].title}</h1>
            <p>{PAGE_META[activeTab].sub}</p>
          </div>

          {activeTab === 'presets' && (
            <div className="page-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setPresets(DEFAULT_PRESETS);
                  setEditingPresetId(DEFAULT_PRESETS[0].id);
                  showToast('Tiers restored to default');
                }}
              >
                Restore default tiers
              </button>
              <button type="button" className="btn btn-primary" onClick={handleAddPreset}>
                <Icon name="plus" />
                New tier
              </button>
            </div>
          )}

          {activeTab === 'template' && (
            <div className="page-actions">
              <button type="button" className="btn btn-outline" onClick={handleExportBackup}>
                Backup
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => importFileRef.current?.click()}
              >
                Restore
              </button>
              <input
                ref={importFileRef}
                type="file"
                accept=".json"
                hidden
                onChange={handleImportBackup}
              />
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  if (
                    window.confirm(
                      `Reset the ${CONTRACT_TYPE_LABEL[templateTab].toLowerCase()} contract text back to the default?`
                    )
                  ) {
                    setTemplateDraft(DEFAULT_TEMPLATES[templateTab]);
                    showToast('Default loaded. Save to keep it.');
                  }
                }}
              >
                Reset to default
              </button>
            </div>
          )}
        </header>

        {/* ===== Page: New contract ===== */}
        {activeTab === 'generator' && (
          <div className="generator">
            <div className="form-column">
              {/* License */}
              <section className="card">
                <div className="card-head">
                  <h2>License</h2>
                </div>
                <div className="card-body">
                  <div className="tier-list" role="radiogroup" aria-label="License tier">
                    {presets.map((preset) => {
                      const isSelected = preset.id === order.presetId;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          className={`tier-option ${isSelected ? 'is-selected' : ''}`}
                          onClick={() => handleSelectTier(preset.id)}
                        >
                          <span className="radio" aria-hidden="true" />
                          <span className="tier-option-main">
                            <span className="tier-option-name">{preset.name}</span>
                            <span className="tier-option-meta">
                              {contractTypeOf(preset) === 'exclusive'
                                ? royaltyOf(preset) > 0
                                  ? `Exclusive · ${royaltyOf(preset)}% master royalty`
                                  : 'Exclusive · license fee only'
                                : contractTypeOf(preset) === 'free'
                                  ? 'Non-profit only · YouTube claimed'
                                  : `${preset.fileType} · ${preset.audioStreams} streams`}
                            </span>
                          </span>
                          <span className="tier-option-price">{formatPrice(preset)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Beats & payment */}
              <section className="card">
                <div className="card-head">
                  <h2>Beats &amp; payment</h2>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={handleAddTrack}>
                    <Icon name="plus" size={14} />
                    Add beat
                  </button>
                </div>
                <div className="card-body">
                  <div className="field">
                    <label className="label" htmlFor="beat-0">
                      Beat title{order.trackTitles.length > 1 ? 's' : ''}
                    </label>
                    <div className="beat-list">
                      {order.trackTitles.map((title, idx) => (
                        <div key={idx} className="beat-row">
                          {isBundle || order.trackTitles.length > 1 ? (
                            <span className="beat-index">{idx + 1}</span>
                          ) : null}
                          <input
                            id={`beat-${idx}`}
                            className="input"
                            type="text"
                            placeholder="e.g. Midnight Drive"
                            value={title}
                            onChange={(e) => handleTrackChange(idx, e.target.value)}
                          />
                          {order.trackTitles.length > 1 && (
                            <button
                              type="button"
                              className="icon-btn"
                              aria-label={`Remove beat ${idx + 1}`}
                              onClick={() => handleRemoveTrack(idx)}
                            >
                              <Icon name="x" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="field-label">Prior non-exclusive licenses (Exclusive only)</label>
                    <textarea
                      rows={4}
                      placeholder="Leave blank if none. One per line: buyer, license type, date, limits, expiry"
                      value={order.priorLicenses}
                      onChange={(e) => setOrder({ ...order, priorLicenses: e.target.value })}
                    />
                  </div>
                  {isFree ? (
                    <div className="static-value">
                      Free license · no payment · YouTube uploads claimed by you
                    </div>
                  ) : (
                    <div className="field-row">
                      <div className="field">
                        <span className="label">Currency</span>
                        <div className="segmented" role="tablist">
                          {(['THB', 'USD'] as Currency[]).map((c) => (
                            <button
                              key={c}
                              type="button"
                              className={order.currency === c ? 'is-active' : ''}
                              onClick={() => handleCurrencyChange(c)}
                            >
                              {c === 'THB' ? 'THB ฿' : 'USD $'}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="field">
                        <label className="label" htmlFor="total-paid">
                          Total paid
                        </label>
                        <div className="input-affix">
                          <span>{order.currency === 'THB' ? '฿' : '$'}</span>
                          <input
                            id="total-paid"
                            className="input"
                            type="number"
                            min={0}
                            step="any"
                            value={order.totalPaid}
                            onChange={(e) =>
                              setOrder({
                                ...order,
                                totalPaid: parseFloat(e.target.value) || 0,
                              })
                            }
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {isExclusive && (
                    <div className="field-row" style={{ marginTop: 16 }}>
                      <div className="field">
                        <label className="label" htmlFor="royalty">
                          Master royalty
                        </label>
                        <div className="input-affix is-suffix">
                          <input
                            id="royalty"
                            className="input"
                            type="number"
                            min={0}
                            max={100}
                            step="any"
                            value={order.masterRoyaltyPercent}
                            onChange={(e) =>
                              setOrder({
                                ...order,
                                masterRoyaltyPercent: Math.min(
                                  100,
                                  Math.max(0, parseFloat(e.target.value) || 0)
                                ),
                              })
                            }
                          />
                          <span>%</span>
                        </div>
                      </div>
                      <div className="field">
                        <span className="label">Publishing</span>
                        <div className="static-value">Buyer 100% · You 0%</div>
                      </div>
                      {order.masterRoyaltyPercent <= 0 && (
                        <span className="help" style={{ gridColumn: '1 / -1' }}>
                          0% = license fee only. The royalty clauses are left out of the contract.
                        </span>
                      )}
                    </div>
                  )}

                  {order.trackTitles.length > 1 && (
                    <div className="notice">
                      <div className="notice-text">
                        Bundle: <strong>{generatedDocs.length} separate contracts</strong>,
                        one PDF per beat, each at {currentDoc?.effectivePriceLabel}.
                      </div>
                      <div className="field" style={{ marginBottom: 0 }}>
                        <label className="label" htmlFor="promo">
                          Promo label
                        </label>
                        <input
                          id="promo"
                          className="input"
                          type="text"
                          placeholder="e.g. Buy 2 Get 1 Free Bundle"
                          value={order.promoLabel}
                          onChange={(e) => setOrder({ ...order, promoLabel: e.target.value })}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* Buyer */}
              <section className="card">
                <div className="card-head">
                  <h2>Buyer</h2>
                </div>
                <div className="card-body">
                  <div className="field">
                    <label className="label" htmlFor="buyer-name">
                      Full name / stage name
                    </label>
                    <input
                      id="buyer-name"
                      className="input"
                      type="text"
                      placeholder="e.g. Somchai Jaidee (p/k/a Lil Chai)"
                      value={order.customerFullName}
                      onChange={(e) => setOrder({ ...order, customerFullName: e.target.value })}
                    />
                  </div>
                  <div className="field-row">
                    <div className="field">
                      <label className="label" htmlFor="buyer-contact">
                        Email or social handle
                      </label>
                      <input
                        id="buyer-contact"
                        className="input"
                        type="text"
                        placeholder="artist@email.com"
                        value={order.customerContact}
                        onChange={(e) => setOrder({ ...order, customerContact: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <span className="label">Effective date</span>
                      <CalendarDatePicker
                        value={selectedDate}
                        onChange={(date) => {
                          setSelectedDate(date);
                          setOrder((prev) => ({
                            ...prev,
                            contractDate: formatDateLabel(date),
                          }));
                        }}
                      />
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* Preview */}
            <section className="card preview">
              <div className="preview-toolbar">
                <div className="preview-title">
                  {isBundle ? (
                    <div className="doc-tabs" role="tablist">
                      {generatedDocs.map((doc) => (
                        <button
                          key={doc.index}
                          type="button"
                          role="tab"
                          aria-selected={currentDoc?.index === doc.index}
                          className={`doc-tab ${currentDoc?.index === doc.index ? 'is-active' : ''
                            }`}
                          onClick={() => setSelectedDocIndex(doc.index)}
                        >
                          {doc.trackTitle}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <span className="preview-name">{currentDoc?.trackTitle}</span>
                  )}
                  {currentDoc && currentDoc.missingVariables.length === 0 ? (
                    <span className="badge badge-success">Ready</span>
                  ) : (
                    <span
                      className="badge badge-warning"
                      title={currentDoc?.missingVariables.join(', ')}
                    >
                      {currentDoc?.missingVariables.length} unresolved
                    </span>
                  )}
                </div>

                <div className="preview-actions">
                  <div className="dropdown" ref={dropdownRef}>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => setExportMenuOpen((o) => !o)}
                      aria-expanded={exportMenuOpen}
                    >
                      More
                      <Icon name="chevron" size={14} />
                    </button>

                    {exportMenuOpen && (
                      <div className="menu" role="menu">
                        {isBundle && currentDoc && (
                          <button
                            type="button"
                            className="menu-item"
                            onClick={() => handleExportPdfs([currentDoc])}
                          >
                            <span>This contract only</span>
                            <span className="menu-hint">PDF</span>
                          </button>
                        )}
                        <button
                          type="button"
                          className="menu-item"
                          onClick={() => {
                            if (!currentDoc) return;
                            exportAsWordDoc(
                              currentDoc.trackTitle,
                              currentDoc.renderedText,
                              producer.signatureImage
                            );
                            setExportMenuOpen(false);
                            showToast('Word file downloaded');
                          }}
                        >
                          <span>Word document</span>
                          <span className="menu-hint">DOC</span>
                        </button>
                        <button
                          type="button"
                          className="menu-item"
                          onClick={() => {
                            if (!currentDoc) return;
                            exportAsTxt(currentDoc.trackTitle, currentDoc.renderedText);
                            setExportMenuOpen(false);
                            showToast('Text file downloaded');
                          }}
                        >
                          <span>Plain text</span>
                          <span className="menu-hint">TXT</span>
                        </button>
                        <div className="menu-sep" />
                        <button type="button" className="menu-item" onClick={handleCopyContract}>
                          <span>Copy text</span>
                          <Icon name="copy" size={14} />
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={!!exportingLabel}
                    onClick={() => handleExportPdfs(generatedDocs)}
                  >
                    {exportingLabel ? (
                      <>
                        <span className="spinner" aria-hidden="true" />
                        {exportingLabel}
                      </>
                    ) : (
                      <>
                        <Icon name="download" />
                        {isBundle ? `Download ${generatedDocs.length} PDFs` : 'Download PDF'}
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="paper-stage">
                <style>{CONTRACT_CSS}</style>
                <div className="a4-sheet" dangerouslySetInnerHTML={{ __html: sheetHtml }} />
              </div>
            </section>
          </div>
        )}

        {/* ===== Page: Licenses & profile ===== */}
        {activeTab === 'presets' && (
          <div className="stack">
            <section className="card">
              <div className="card-head">
                <div>
                  <h2>Producer profile</h2>
                  <p className="card-sub">Filled into every contract and the publishing split.</p>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setProducer((prev) => ({
                      ...DEFAULT_PRODUCER,
                      signatureImage: prev.signatureImage,
                    }));
                    showToast('Profile reset to default');
                  }}
                >
                  Reset
                </button>
              </div>
              <div className="card-body">
                <div className="field-grid">
                  <div className="field">
                    <label className="label" htmlFor="p-legal">
                      Legal full name
                    </label>
                    <input
                      id="p-legal"
                      className="input"
                      type="text"
                      value={producer.legalName}
                      onChange={(e) => setProducer({ ...producer, legalName: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label className="label" htmlFor="p-alias">
                      Producer alias (p/k/a)
                    </label>
                    <input
                      id="p-alias"
                      className="input"
                      type="text"
                      value={producer.alias}
                      onChange={(e) => setProducer({ ...producer, alias: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label className="label" htmlFor="p-contact">
                      Contact (email / handle)
                    </label>
                    <input
                      id="p-contact"
                      className="input"
                      type="text"
                      value={producer.emailOrContact}
                      onChange={(e) =>
                        setProducer({ ...producer, emailOrContact: e.target.value })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="label" htmlFor="p-loc">
                      Address
                    </label>
                    <input
                      id="p-loc"
                      className="input"
                      type="text"
                      placeholder="Province, postal code, country"
                      value={producer.location}
                      onChange={(e) => setProducer({ ...producer, location: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label className="label" htmlFor="p-venue">
                      Court venue
                    </label>
                    <input
                      id="p-venue"
                      className="input"
                      type="text"
                      value={producer.venue ?? ''}
                      onChange={(e) => setProducer({ ...producer, venue: e.target.value })}
                    />
                    <span className="help">Used in the Governing Law clause.</span>
                  </div>
                  <div className="field">
                    <label className="label" htmlFor="p-ipi">
                      IPI number
                    </label>
                    <input
                      id="p-ipi"
                      className="input"
                      type="text"
                      value={producer.ipiNumber}
                      onChange={(e) => setProducer({ ...producer, ipiNumber: e.target.value })}
                    />
                    <span className="help">Leave blank to show “provided on request”.</span>
                  </div>
                </div>

                <div className="signature-row">
                  <div className="signature-box">
                    {producer.signatureImage ? (
                      <img src={producer.signatureImage} alt="Producer signature" />
                    ) : (
                      <span>No signature</span>
                    )}
                  </div>
                  <div className="signature-info">
                    <div className="signature-title">Signature</div>
                    <p>
                      Placed on the Licensor signature line in the preview, PDF and Word
                      files. A PNG with a transparent background works best.
                    </p>
                    <div className="btn-row">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => signatureFileRef.current?.click()}
                      >
                        <Icon name="upload" size={14} />
                        {producer.signatureImage ? 'Replace' : 'Upload'}
                      </button>
                      {producer.signatureImage && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm btn-danger"
                          onClick={handleRemoveSignature}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <div className="tiers-layout">
              <section className="card">
                <div className="card-head">
                  <h2>License tiers</h2>
                </div>
                <div className="tier-nav">
                  {presets.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`tier-nav-item ${activeEditingPreset?.id === p.id ? 'is-active' : ''
                        }`}
                      onClick={() => setEditingPresetId(p.id)}
                    >
                      <span className="tier-nav-name">{p.name}</span>
                      <span className="tier-nav-price">
                        ฿{p.defaultPriceTHB.toLocaleString()} · ${p.defaultPriceUSD}
                        {contractTypeOf(p) === 'exclusive'
                          ? ' · Exclusive'
                          : contractTypeOf(p) === 'free'
                            ? ' · Free'
                            : ''}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              {activeEditingPreset && (
                <section className="card">
                  <div className="card-head">
                    <div>
                      <h2>{activeEditingPreset.name}</h2>
                      <p className="card-sub">
                        {CONTRACT_TYPE_LABEL[contractTypeOf(activeEditingPreset)]} contract ·
                        changes are saved automatically.
                      </p>
                    </div>
                    {presets.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm btn-danger"
                        onClick={() => handleDeletePreset(activeEditingPreset.id)}
                      >
                        <Icon name="trash" size={14} />
                        Delete
                      </button>
                    )}
                  </div>

                  <div className="card-body">
                    <h3 className="section-title">Pricing &amp; files</h3>
                    <div className="field-grid">
                      <div className="field span-2">
                        <label className="label" htmlFor="t-name">
                          Tier name
                        </label>
                        <input
                          id="t-name"
                          className="input"
                          type="text"
                          value={activeEditingPreset.name}
                          onChange={(e) =>
                            handleUpdatePreset(activeEditingPreset.id, 'name', e.target.value)
                          }
                        />
                      </div>
                      <div className="field">
                        <label className="label" htmlFor="t-thb">
                          Price (THB)
                        </label>
                        <div className="input-affix">
                          <span>฿</span>
                          <input
                            id="t-thb"
                            className="input"
                            type="number"
                            value={activeEditingPreset.defaultPriceTHB}
                            onChange={(e) =>
                              handleUpdatePreset(
                                activeEditingPreset.id,
                                'defaultPriceTHB',
                                parseFloat(e.target.value) || 0
                              )
                            }
                          />
                        </div>
                      </div>
                      <div className="field">
                        <label className="label" htmlFor="t-usd">
                          Price (USD)
                        </label>
                        <div className="input-affix">
                          <span>$</span>
                          <input
                            id="t-usd"
                            className="input"
                            type="number"
                            step="0.01"
                            value={activeEditingPreset.defaultPriceUSD}
                            onChange={(e) =>
                              handleUpdatePreset(
                                activeEditingPreset.id,
                                'defaultPriceUSD',
                                parseFloat(e.target.value) || 0
                              )
                            }
                          />
                        </div>
                      </div>
                      <div className="field">
                        <label className="label" htmlFor="t-files">
                          Delivered formats
                        </label>
                        <input
                          id="t-files"
                          className="input"
                          type="text"
                          value={activeEditingPreset.fileType}
                          onChange={(e) =>
                            handleUpdatePreset(activeEditingPreset.id, 'fileType', e.target.value)
                          }
                        />
                      </div>
                      <div className="field">
                        <label className="label" htmlFor="t-type">
                          Contract type
                        </label>
                        <select
                          id="t-type"
                          className="input"
                          value={contractTypeOf(activeEditingPreset)}
                          onChange={(e) => {
                            const type = e.target.value as ContractType;
                            handleUpdatePreset(activeEditingPreset.id, 'contractType', type);
                            if (type === 'exclusive' && activeEditingPreset.masterRoyaltyPercent === undefined) {
                              handleUpdatePreset(
                                activeEditingPreset.id,
                                'masterRoyaltyPercent',
                                DEFAULT_MASTER_ROYALTY_PERCENT
                              );
                            }
                          }}
                        >
                          <option value="non-exclusive">Non-exclusive (lease)</option>
                          <option value="exclusive">Exclusive license</option>
                          <option value="free">Free (non-profit)</option>
                        </select>
                      </div>
                      {contractTypeOf(activeEditingPreset) === 'exclusive' ? (
                        <div className="field">
                          <label className="label" htmlFor="t-royalty">
                            Default master royalty
                          </label>
                          <div className="input-affix is-suffix">
                            <input
                              id="t-royalty"
                              className="input"
                              type="number"
                              min={0}
                              max={100}
                              step="any"
                              value={royaltyOf(activeEditingPreset)}
                              onChange={(e) =>
                                handleUpdatePreset(
                                  activeEditingPreset.id,
                                  'masterRoyaltyPercent',
                                  Math.min(100, Math.max(0, parseFloat(e.target.value) || 0))
                                )
                              }
                            />
                            <span>%</span>
                          </div>
                        </div>
                      ) : contractTypeOf(activeEditingPreset) === 'free' ? null : (
                        <div className="field">
                          <label className="label" htmlFor="t-term">
                            Term (years)
                          </label>
                          <input
                            id="t-term"
                            className="input"
                            type="number"
                            value={activeEditingPreset.termYears}
                            onChange={(e) =>
                              handleUpdatePreset(
                                activeEditingPreset.id,
                                'termYears',
                                parseInt(e.target.value, 10) || 10
                              )
                            }
                          />
                        </div>
                      )}
                    </div>

                    <hr className="divider" />

                    <h3 className="section-title">Usage limits</h3>
                    <div className="field-grid">
                      {(
                        [
                          ['distributeCopies', 'Distribution copies'],
                          ['audioStreams', 'Monetized audio streams'],
                          ['monetizedVideos', 'Monetized music videos'],
                          ['monetizedVideoViews', 'Monetized video views'],
                          ['radioStations', 'Radio stations'],
                        ] as [keyof LicensePreset, string][]
                      ).map(([field, label]) => (
                        <div className="field" key={field}>
                          <label className="label" htmlFor={`t-${field}`}>
                            {label}
                          </label>
                          <input
                            id={`t-${field}`}
                            className="input"
                            type="text"
                            value={String(activeEditingPreset[field])}
                            onChange={(e) =>
                              handleUpdatePreset(activeEditingPreset.id, field, e.target.value)
                            }
                          />
                        </div>
                      ))}
                      <div className="field">
                        <label className="label" htmlFor="t-live">
                          For-profit live shows
                        </label>
                        <select
                          id="t-live"
                          className="input"
                          value={activeEditingPreset.forProfitLive ? 'true' : 'false'}
                          onChange={(e) =>
                            handleUpdatePreset(
                              activeEditingPreset.id,
                              'forProfitLive',
                              e.target.value === 'true'
                            )
                          }
                        >
                          <option value="true">Allowed</option>
                          <option value="false">Not allowed</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </section>
              )}
            </div>
          </div>
        )}

        {/* ===== Page: Template ===== */}
        {activeTab === 'template' && (
          <div className="template-layout">
            <section className="card">
              <div className="card-head">
                <div className="card-head-title">
                  <div className="segmented segmented-sm" role="tablist" aria-label="Contract type">
                    {CONTRACT_TYPES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        role="tab"
                        aria-selected={templateTab === t}
                        className={templateTab === t ? 'is-active' : ''}
                        onClick={() => setTemplateTab(t)}
                      >
                        {CONTRACT_TYPE_LABEL[t]}
                        {isTabDirty(t) && <span className="tab-dot" aria-label="unsaved" />}
                      </button>
                    ))}
                  </div>
                  {currentTabDirty ? (
                    <span className="badge badge-warning">Unsaved changes</span>
                  ) : (
                    <span className="badge badge-neutral">Saved</span>
                  )}
                </div>
                <div className="btn-row">
                  {currentTabDirty && (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={handleDiscardTemplate}>
                      Discard
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={!currentTabDirty}
                    onClick={handleApplyTemplate}
                  >
                    Save changes
                  </button>
                </div>
              </div>
              <div className="card-body">
                <textarea
                  ref={templateTextareaRef}
                  className={`input code-editor ${currentTabDirty ? 'is-dirty' : ''}`}
                  rows={30}
                  spellCheck={false}
                  value={templateDraft}
                  onChange={(e) => setTemplateDraft(e.target.value)}
                />
              </div>
            </section>

            <aside className="card variables">
              <div className="card-head">
                <div>
                  <h2>Variables</h2>
                  <p className="card-sub">Click to insert at the cursor.</p>
                </div>
              </div>
              <div className="var-list">
                {AVAILABLE_VARIABLES.map((v) => (
                  <button
                    key={v.key}
                    type="button"
                    className="var-item"
                    onClick={() => handleInsertVariable(v.key)}
                  >
                    <code>{v.key}</code>
                    <span>{v.description}</span>
                  </button>
                ))}
              </div>
            </aside>
          </div>
        )}
      </main>

      {toastMsg && (
        <div className="toast" role="status">
          <Icon name="check" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}

export default App;