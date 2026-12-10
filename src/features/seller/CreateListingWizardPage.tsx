import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Upload,
  Star,
  ArrowLeft,
  ArrowRight,
  Trash2,
  Save,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type {
  BodyStyle,
  ImporterStockStatus,
  Listing,
  Powertrain,
  PriceType,
  Transmission,
  VehicleCategory,
  VehicleCondition,
  VehiclePhoto,
} from '../../types/domain';
import {
  formatBrokerDisclosure,
  formatEtb,
  getSellerListingQuota,
} from '../../services/businessRules';
import { SellerGuard } from './SellerDashboardPages';
import { BRAND_COLORS } from '../../theme/colors';
import { VehicleVisual } from '../../components/ui/VehicleVisual';
import {
  Button,
  Card,
  FigureLabel,
  Input,
  Modal,
  Select,
} from '../../components/ui/Primitives';

const STEPS = [
  '1. Vehicle Details',
  '2. Price & Location',
  '3. Declarations',
  '4. Photos',
  '5. Preview & Submit',
];

function defaultBodyForCategory(cat: VehicleCategory): BodyStyle {
  if (cat === 'TRUCKS') return 'TRUCK';
  if (cat === 'PICKUPS') return 'PICKUP';
  if (cat === 'VANS_BUSES') return 'VAN_MINIBUS';
  if (cat === 'MOTO_BAJAJ') return 'BAJAJ';
  return 'SEDAN';
}

export function CreateListingWizardPage() {
  const { state, dispatch, notify, getCurrentSeller } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const seller = getCurrentSeller();

  const initialStep = Math.min(5, Math.max(1, Number(searchParams.get('step')) || 1));
  const [step, setStep] = useState(initialStep);

  // Step 1: Vehicle Details
  const [category, setCategory] = useState<VehicleCategory>('CARS');
  const [make, setMake] = useState('Toyota');
  const [model, setModel] = useState('Corolla');
  const [variant, setVariant] = useState('LE 1.8L');
  const [year, setYear] = useState('2023');
  const [condition, setCondition] = useState<VehicleCondition>('FOREIGN_USED');
  const [mileageKm, setMileageKm] = useState('32000');
  const [powertrain, setPowertrain] = useState<Powertrain>('PETROL');
  const [transmission, setTransmission] = useState<Transmission>('AUTOMATIC');
  const [engineCc, setEngineCc] = useState('1798');
  const [batteryKwh, setBatteryKwh] = useState('72');
  const [chargingPort, setChargingPort] = useState<'GB/T' | 'CCS2' | 'Type 2' | 'CHAdeMO'>('GB/T');

  // Step 2: Price & Location
  const [priceEtb, setPriceEtb] = useState('2950000');
  const [priceType, setPriceType] = useState<PriceType>('NEGOTIABLE');
  const [region, setRegion] = useState('Addis Ababa');
  const [city, setCity] = useState('Addis Ababa');
  const [subCity, setSubCity] = useState('Bole');
  const [woreda, setWoreda] = useState('Woreda 03');
  const [brokerOwnerName, setBrokerOwnerName] = useState('Ato Kebede T.');
  const [importerStatus, setImporterStatus] = useState<ImporterStockStatus>('IN_TRANSIT');
  const [portOfOrigin, setPortOfOrigin] = useState('Shanghai Port');
  const [etaDate, setEtaDate] = useState('2027-01-20');

  // Step 3: Declarations
  const [accidentFree, setAccidentFree] = useState(true);
  const [serviceHistory, setServiceHistory] = useState(true);
  const [odometerVerified, setOdometerVerified] = useState(true);
  const [customsPaid, setCustomsPaid] = useState(true);
  const [vinRaw, setVinRaw] = useState('JTDEPRAE8PJ048219');
  const [description, setDescription] = useState(
    'Clean vehicle inspected and ready for Ethiopian road use. Complete ownership documentation available for in-person verification.'
  );

  // Step 4: Photos
  const [photos, setPhotos] = useState<VehiclePhoto[]>([
    {
      id: 'wiz-ph-1',
      label: 'Cover — Front 3/4',
      angle: 'FRONT_3_4',
      gradientFrom: BRAND_COLORS.indigoDeep,
      gradientTo: BRAND_COLORS.indigoPrimary,
      bodyColor: BRAND_COLORS.surfaceLight,
    },
  ]);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [quotaDialogOpen, setQuotaDialogOpen] = useState(false);

  const isEvOrPhev = powertrain === 'BEV' || powertrain === 'PHEV';
  const isIce = powertrain === 'PETROL' || powertrain === 'DIESEL' || powertrain === 'HEV' || powertrain === 'PHEV';

  const regionNode = state.locations.find((r) => r.region === region) ?? state.locations[0];
  const cityNode = regionNode.cities.find((c) => c.name === city) ?? regionNode.cities[0];
  const makeNode = state.catalogMakes.find((m) => m.name === make);

  const maskVin = (vin: string): string => {
    const clean = vin.trim().toUpperCase();
    if (clean.length <= 6) return '*****';
    return `${clean.slice(0, 8)}***${clean.slice(-3)}`;
  };

  const validateStep = (s: number): string | null => {
    const yr = Number(year);
    const maxYear = new Date().getFullYear() + 1;
    if (s === 1) {
      if (!make.trim() || !model.trim()) return 'Make and model are required.';
      if (Number.isNaN(yr) || yr < 1970 || yr > maxYear) return `Model year must be between 1970 and ${maxYear}.`;
      if (isEvOrPhev && (!batteryKwh || Number(batteryKwh) <= 0)) {
        return 'Battery capacity (kWh) and charging port are required for BEV/PHEV vehicles.';
      }
      if (isIce && (!engineCc || Number(engineCc) <= 0)) {
        return 'Engine displacement (cc) is required for Petrol/Diesel/Hybrid vehicles.';
      }
    }
    if (s === 2) {
      if (priceType !== 'ON_REQUEST' && (!priceEtb || Number(priceEtb) < 50000)) {
        return 'Enter a valid asking price in ETB (at least 50,000 ETB), or select On Request.';
      }
      if (!region || !city) return 'Select an Ethiopian region and city.';
    }
    if (s === 3) {
      if (vinRaw.trim().length < 6) return 'Enter at least 6 characters of the vehicle VIN/Chassis number.';
      if (description.trim().length < 15) return 'Provide a clear vehicle description (at least 15 characters).';
    }
    if (s === 4) {
      if (photos.length < 1) return 'Upload at least 1 vehicle photo (JPEG, PNG, or WebP, max 10 MB).';
    }
    return null;
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg('');
    setStep((s) => Math.min(5, s + 1));
  };

  const handleFileUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg('');
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];

    Array.from(files).forEach((file) => {
      if (!validTypes.includes(file.type)) {
        setErrorMsg(`Unsupported file format (${file.name}). Use JPEG, PNG, or WebP.`);
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setErrorMsg(`${file.name} exceeds the 10 MB per-photo limit.`);
        return;
      }
      setUploadProgress(25);
      const reader = new FileReader();
      reader.onload = () => {
        setUploadProgress(80);
        window.setTimeout(() => {
          setPhotos((prev) => [
            ...prev,
            {
              id: `ph-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              label: file.name,
              angle: 'SIDE',
              gradientFrom: BRAND_COLORS.indigoDeep,
              gradientTo: BRAND_COLORS.indigoPrimary,
              bodyColor: BRAND_COLORS.surfaceLight,
              dataUrl: String(reader.result),
            },
          ]);
          setUploadProgress(null);
        }, 250);
      };
      reader.readAsDataURL(file);
    });
  };

  const addStudioSamplePhoto = () => {
    const angles: VehiclePhoto['angle'][] = ['SIDE', 'INTERIOR', 'REAR', 'FRONT_3_4'];
    const labels = ['Side Profile', 'Cabin Interior', 'Rear Quarter', 'Front 3/4'];
    const idx = photos.length % angles.length;
    setPhotos((prev) => [
      ...prev,
      {
        id: `sample-${Date.now()}`,
        label: labels[idx],
        angle: angles[idx],
        gradientFrom: BRAND_COLORS.indigoDeep,
        gradientTo: idx % 2 === 0 ? BRAND_COLORS.indigoPrimary : BRAND_COLORS.indigoHover,
        bodyColor: BRAND_COLORS.studioPedestalLight,
      },
    ]);
  };

  const buildListingPayload = (status: 'DRAFT' | 'PENDING_MODERATION'): Listing => {
    const now = new Date().toISOString();
    const selType = seller?.sellerType ?? 'DEALER';
    return {
      id: `lst-new-${Date.now()}`,
      slug: `${make}-${model}-${year}-${Date.now()}`.toLowerCase().replace(/\s+/g, '-'),
      sellerId: seller?.id ?? 'sel-dealer-1',
      sellerType: selType,
      sellerName: seller?.displayName ?? 'Seller',
      brokerOwnerName: selType === 'BROKER' ? brokerOwnerName : undefined,
      status,
      title: `${year} ${make} ${model} ${variant}`.trim(),
      description,
      priceEtb: priceType === 'ON_REQUEST' ? 0 : Number(priceEtb),
      priceType,
      location: { region, city, subCity, woreda },
      specs: {
        category,
        bodyStyle: powertrain === 'BEV' ? 'EV_CROSSOVER' : defaultBodyForCategory(category),
        make,
        model,
        variant,
        year: Number(year),
        condition,
        mileageKm: Number(mileageKm) || 0,
        powertrain,
        transmission,
        drivetrain: category === 'PICKUPS' || category === 'TRUCKS' ? '4WD' : 'FWD',
        exteriorColor: 'Pearl White',
        interiorColor: 'Charcoal',
        seats: category === 'VANS_BUSES' ? 15 : category === 'MOTO_BAJAJ' ? 3 : 5,
        engineCc: isIce ? Number(engineCc) : undefined,
        batteryKwh: isEvOrPhev ? Number(batteryKwh) : undefined,
        chargingPort: isEvOrPhev ? chargingPort : undefined,
        rangeKm: isEvOrPhev ? 520 : undefined,
        vinMasked: maskVin(vinRaw),
      },
      declarations: {
        accidentFree,
        serviceHistoryAvailable: serviceHistory,
        odometerVerified,
        customsDutyPaid: customsPaid,
      },
      importerDetails:
        selType === 'IMPORTER'
          ? {
              stockStatus: importerStatus,
              portOfOrigin,
              transitPort: 'Djibouti / Modjo Dry Port',
              etaDate: etaDate || undefined,
              batchReference: `IMP-${new Date().getFullYear()}`,
            }
          : undefined,
      photos,
      badges: seller?.badges ?? ['PHONE_VERIFIED'],
      createdAt: now,
      updatedAt: now,
      expiresAt: new Date(Date.now() + state.settings.listingExpiryDays * 86400000).toISOString(),
      viewsCount: 0,
      phoneRevealsCount: 0,
      chatsCount: 0,
      reportCount: 0,
      automatedFlags: {
        duplicateDetected: false,
        priceAnomaly: 'NONE',
        imageQualityWarning: false,
        notes: ['Passed automated pre-check on submission.'],
      },
    };
  };

  const handleSaveDraft = () => {
    const draft = buildListingPayload('DRAFT');
    dispatch({ type: 'CREATE_LISTING', listing: draft });
    notify('info', 'Saved as draft', 'You can finish and submit this listing anytime from My Listings.');
    navigate('/seller/listings');
  };

  const handleSubmitForModeration = () => {
    const err = validateStep(4);
    if (err) {
      setErrorMsg(err);
      return;
    }

    if (seller) {
      const myActive = state.listings.filter(
        (l) => l.sellerId === seller.id && (l.status === 'PUBLISHED' || l.status === 'PENDING_MODERATION')
      ).length;
      const quota = getSellerListingQuota(
        seller.sellerType,
        seller.subscriptionTier,
        state.settings.individualMaxActiveListings
      );
      if (quota !== 'UNLIMITED' && myActive >= quota) {
        setQuotaDialogOpen(true);
        return;
      }
    }

    const created = buildListingPayload('PENDING_MODERATION');
    dispatch({ type: 'CREATE_LISTING', listing: created });
    notify(
      'success',
      'Listing submitted for moderation',
      'Approve it live in /admin/moderation to publish it immediately to the marketplace.'
    );
    navigate('/seller/listings');
  };

  const currentFigure = step === 4 ? '2.25' : step === 5 ? '2.26' : '2.24';

  return (
    <SellerGuard>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Create Vehicle Listing</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Step {step} of 5 · Save as draft at any step. Submitted listings enter moderation before publishing.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <FigureLabel fig={currentFigure} title={STEPS[step - 1]} />
            <Button size="sm" variant="outline" onClick={handleSaveDraft}>
              <Save className="w-4 h-4" />
              <span>Save Draft</span>
            </Button>
          </div>
        </div>

        {/* Stepper Progress Bar */}
        <div className="space-y-2">
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-action-500 transition-all duration-200"
              style={{ width: `${(step / 5) * 100}%` }}
            />
          </div>
          <div className="grid grid-cols-5 gap-1 text-[11px] font-semibold">
            {STEPS.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => idx + 1 <= step && setStep(idx + 1)}
                className={`text-left truncate py-1 cursor-pointer ${
                  idx + 1 === step
                    ? 'text-action-500 dark:text-action-300 font-bold'
                    : idx + 1 < step
                      ? 'text-navy-900 dark:text-slate-200'
                      : 'text-slate-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs font-semibold text-trust-danger">
            {errorMsg}
          </div>
        )}

        <Card padding="lg" className="space-y-5">
          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Vehicle Category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as VehicleCategory)}
                >
                  <option value="CARS">Passenger Cars</option>
                  <option value="PICKUPS">Pickups</option>
                  <option value="TRUCKS">Commercial Trucks</option>
                  <option value="VANS_BUSES">Vans &amp; Buses</option>
                  <option value="MOTO_BAJAJ">Bajaj &amp; Motorcycles</option>
                </Select>

                <Select
                  label="Make"
                  value={make}
                  onChange={(e) => {
                    setMake(e.target.value);
                    const found = state.catalogMakes.find((m) => m.name === e.target.value);
                    if (found?.models[0]) setModel(found.models[0]);
                  }}
                >
                  {state.catalogMakes.map((m) => (
                    <option key={m.id} value={m.name}>
                      {m.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Select label="Model" value={model} onChange={(e) => setModel(e.target.value)}>
                  {(makeNode?.models ?? [model]).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </Select>
                <Input label="Trim / Variant" value={variant} onChange={(e) => setVariant(e.target.value)} />
                <Input
                  label="Model Year (1970–2027)"
                  type="number"
                  min={1970}
                  max={2027}
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Select
                  label="Condition"
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as VehicleCondition)}
                >
                  <option value="BRAND_NEW">Brand New</option>
                  <option value="FOREIGN_USED">Foreign Used</option>
                  <option value="LOCAL_USED">Local Used</option>
                </Select>
                <Input
                  label="Mileage (km)"
                  type="number"
                  min={0}
                  value={mileageKm}
                  onChange={(e) => setMileageKm(e.target.value)}
                />
                <Select
                  label="Transmission"
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value as Transmission)}
                >
                  <option value="AUTOMATIC">Automatic</option>
                  <option value="CVT">CVT</option>
                  <option value="MANUAL">Manual</option>
                  <option value="AMT">AMT</option>
                </Select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Select
                  label="Powertrain"
                  value={powertrain}
                  onChange={(e) => setPowertrain(e.target.value as Powertrain)}
                >
                  <option value="PETROL">Petrol</option>
                  <option value="DIESEL">Diesel</option>
                  <option value="HEV">Hybrid (HEV)</option>
                  <option value="PHEV">Plug-in Hybrid (PHEV)</option>
                  <option value="BEV">Electric (BEV)</option>
                </Select>

                {isIce && (
                  <Input
                    label="Engine Size (cc) *"
                    type="number"
                    value={engineCc}
                    onChange={(e) => setEngineCc(e.target.value)}
                    placeholder="e.g. 1798"
                  />
                )}

                {isEvOrPhev && (
                  <>
                    <Input
                      label="Battery Capacity (kWh) *"
                      type="number"
                      value={batteryKwh}
                      onChange={(e) => setBatteryKwh(e.target.value)}
                      placeholder="e.g. 87"
                    />
                    <Select
                      label="Charging Port *"
                      value={chargingPort}
                      onChange={(e) => setChargingPort(e.target.value as typeof chargingPort)}
                    >
                      <option value="GB/T">GB/T (Ethiopia Standard EV)</option>
                      <option value="CCS2">CCS2</option>
                      <option value="Type 2">Type 2</option>
                      <option value="CHAdeMO">CHAdeMO</option>
                    </Select>
                  </>
                )}
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Price Type"
                  value={priceType}
                  onChange={(e) => setPriceType(e.target.value as PriceType)}
                >
                  <option value="NEGOTIABLE">Negotiable</option>
                  <option value="FIXED">Fixed Price</option>
                  <option value="ON_REQUEST">On Request (hides amount)</option>
                </Select>
                {priceType !== 'ON_REQUEST' && (
                  <Input
                    label="Asking Price (ETB)"
                    type="number"
                    value={priceEtb}
                    onChange={(e) => setPriceEtb(e.target.value)}
                    hint={`Formatted: ${formatEtb(Number(priceEtb) || 0, priceType)}`}
                  />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Region"
                  value={region}
                  onChange={(e) => {
                    setRegion(e.target.value);
                    const found = state.locations.find((r) => r.region === e.target.value);
                    if (found?.cities[0]) {
                      setCity(found.cities[0].name);
                      setSubCity(found.cities[0].subCities?.[0] ?? '');
                    }
                  }}
                >
                  {state.locations.map((r) => (
                    <option key={r.region} value={r.region}>
                      {r.region}
                    </option>
                  ))}
                </Select>
                <Select
                  label="City"
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    const c = regionNode.cities.find((item) => item.name === e.target.value);
                    setSubCity(c?.subCities?.[0] ?? '');
                  }}
                >
                  {regionNode.cities.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select label="Sub-City" value={subCity} onChange={(e) => setSubCity(e.target.value)}>
                  {(cityNode.subCities ?? ['Central']).map((sc) => (
                    <option key={sc} value={sc}>
                      {sc}
                    </option>
                  ))}
                </Select>
                <Input label="Woreda" value={woreda} onChange={(e) => setWoreda(e.target.value)} />
              </div>

              {seller?.sellerType === 'BROKER' && (
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-amber-200">
                    <ShieldAlert className="w-4 h-4" />
                    <span>{formatBrokerDisclosure(seller.displayName)} (Non-editable)</span>
                  </div>
                  <Input
                    label="Vehicle Owner Name (for internal verification)"
                    value={brokerOwnerName}
                    onChange={(e) => setBrokerOwnerName(e.target.value)}
                  />
                </div>
              )}

              {seller?.sellerType === 'IMPORTER' && (
                <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Select
                    label="Importer Stock State"
                    value={importerStatus}
                    onChange={(e) => setImporterStatus(e.target.value as ImporterStockStatus)}
                  >
                    <option value="AVAILABLE_LOCALLY">Available Locally (Tax Paid)</option>
                    <option value="IN_TRANSIT">In Transit</option>
                    <option value="CUSTOMS_CLEARING">Customs Clearing</option>
                    <option value="PRE_ORDER">Pre-Order</option>
                  </Select>
                  <Input label="Port of Origin" value={portOfOrigin} onChange={(e) => setPortOfOrigin(e.target.value)} />
                  <Input label="Estimated Arrival (ETA)" type="date" value={etaDate} onChange={(e) => setEtaDate(e.target.value)} />
                </div>
              )}
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  ['Accident-free structural frame', accidentFree, setAccidentFree],
                  ['Maintenance & service records available', serviceHistory, setServiceHistory],
                  ['Odometer reading declared accurate', odometerVerified, setOdometerVerified],
                  ['Ethiopian customs duty paid', customsPaid, setCustomsPaid],
                ].map(([label, val, setter]) => (
                  <label
                    key={String(label)}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-sm font-medium cursor-pointer"
                  >
                    <span>{String(label)}</span>
                    <input
                      type="checkbox"
                      checked={Boolean(val)}
                      onChange={(e) => (setter as React.Dispatch<React.SetStateAction<boolean>>)(e.target.checked)}
                      className="w-5 h-5 accent-action-500 rounded cursor-pointer"
                    />
                  </label>
                ))}
              </div>

              <Input
                label="VIN / Chassis Number"
                value={vinRaw}
                onChange={(e) => setVinRaw(e.target.value)}
                hint={`Displayed publicly masked as: ${maskVin(vinRaw)}`}
              />

              <div className="space-y-1.5">
                <label htmlFor="wiz-desc" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Vehicle Description
                </label>
                <textarea
                  id="wiz-desc"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-action-500"
                />
              </div>
            </div>
          )}

          {/* STEP 4: PHOTO UPLOAD (Fig 2.25) */}
          {step === 4 && (
            <div className="space-y-4">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFileUpload(e.dataTransfer.files);
                }}
                className="p-6 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 text-center space-y-3"
              >
                <Upload className="w-8 h-8 text-action-500 mx-auto" />
                <div>
                  <p className="text-sm font-bold text-navy-900 dark:text-white">
                    Drag &amp; drop photos or capture from mobile camera
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    JPEG, PNG, or WebP · Max 10 MB per file · At least 1 photo required
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <label className="min-h-[42px] px-4 rounded-xl bg-navy-900 dark:bg-slate-100 text-white dark:text-navy-900 text-xs font-semibold inline-flex items-center cursor-pointer">
                    <span>Choose Files / Camera</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      className="sr-only"
                      onChange={(e) => handleFileUpload(e.target.files)}
                    />
                  </label>
                  <Button size="sm" variant="outline" type="button" onClick={addStudioSamplePhoto}>
                    + Add Studio Sample Angle
                  </Button>
                </div>
                {uploadProgress !== null && (
                  <div className="max-w-xs mx-auto pt-2">
                    <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-full bg-action-500" style={{ width: `${uploadProgress}%` }} />
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                {photos.map((ph, idx) => (
                  <div
                    key={ph.id}
                    className={`rounded-2xl overflow-hidden border ${
                      idx === 0 ? 'border-action-500 ring-1 ring-action-500' : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <VehicleVisual
                      bodyStyle={powertrain === 'BEV' ? 'EV_CROSSOVER' : defaultBodyForCategory(category)}
                      photo={ph}
                      make={make}
                      model={model}
                      year={Number(year) || 2024}
                      aspect="thumb"
                    />
                    <div className="p-2.5 flex items-center justify-between gap-1 bg-white dark:bg-slate-900">
                      <button
                        type="button"
                        onClick={() => {
                          if (idx === 0) return;
                          const copy = [...photos];
                          const [chosen] = copy.splice(idx, 1);
                          setPhotos([chosen, ...copy]);
                        }}
                        className={`text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                          idx === 0 ? 'text-action-600' : 'text-slate-500 hover:text-navy-900'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${idx === 0 ? 'fill-action-500 text-action-500' : ''}`} />
                        <span>{idx === 0 ? 'Cover' : 'Set Cover'}</span>
                      </button>

                      <div className="flex items-center gap-1">
                        {idx > 0 && (
                          <button
                            type="button"
                            aria-label="Move left"
                            onClick={() => {
                              const copy = [...photos];
                              [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                              setPhotos(copy);
                            }}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label="Remove photo"
                          onClick={() => setPhotos((prev) => prev.filter((p) => p.id !== ph.id))}
                          className="p-1.5 rounded-lg text-trust-danger hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 5: PREVIEW & SUBMIT (Fig 2.26) */}
          {step === 5 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-5 rounded-2xl overflow-hidden">
                  <VehicleVisual
                    bodyStyle={powertrain === 'BEV' ? 'EV_CROSSOVER' : defaultBodyForCategory(category)}
                    photo={photos[0]}
                    make={make}
                    model={model}
                    year={Number(year) || 2024}
                  />
                </div>
                <div className="md:col-span-7 space-y-2.5">
                  <p className="text-xs font-semibold text-trust-info">Listing Preview · Ready for Moderation</p>
                  <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">
                    {year} {make} {model} {variant}
                  </h2>
                  <p className="text-xl font-extrabold text-action-500 dark:text-action-300 tabular-nums">
                    {formatEtb(Number(priceEtb) || 0, priceType)}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {subCity}, {city} ({region}) · {Number(mileageKm).toLocaleString()} km · {powertrain} · {transmission}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{description}</p>
                  <p className="text-xs font-mono text-slate-500">Masked VIN: {maskVin(vinRaw)}</p>
                  {seller?.sellerType === 'BROKER' && (
                    <p className="text-xs font-bold text-amber-700 dark:text-amber-400">
                      {formatBrokerDisclosure(seller.displayName)}
                    </p>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-trust-success shrink-0 mt-0.5" />
                <span>
                  Upon submission, your listing enters <strong>PENDING_MODERATION</strong>. A Moderator reviews automated duplicate &amp; price checks before publishing it live.
                </span>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <Button
              variant="outline"
              disabled={step === 1}
              onClick={() => {
                setErrorMsg('');
                setStep((s) => Math.max(1, s - 1));
              }}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </Button>

            {step < 5 ? (
              <Button onClick={handleNext}>
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button onClick={handleSubmitForModeration}>
                Submit for Moderation
              </Button>
            )}
          </div>
        </Card>

        <Modal
          open={quotaDialogOpen}
          onClose={() => setQuotaDialogOpen(false)}
          title="Listing Quota Reached"
        >
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Your seller account has reached its maximum active/pending listing quota ({state.settings.individualMaxActiveListings} for Individual Sellers). Save this listing as a Draft or pause an existing active vehicle first.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setQuotaDialogOpen(false)}>
                Close
              </Button>
              <Button onClick={handleSaveDraft}>Save as Draft Instead</Button>
            </div>
          </div>
        </Modal>
      </div>
    </SellerGuard>
  );
}
