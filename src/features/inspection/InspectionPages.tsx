import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  ShieldCheck,
  FileText,
  AlertTriangle,
  Copy,
  Printer,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { InspectionRequest } from '../../types/domain';
import { INSPECTION_STAGE_ORDER } from '../../services/businessRules';
import { BuyerSubNav } from '../buyer/BuyerDashboardPages';
import {
  Button,
  Card,
  EmptyState,
  FigureLabel,
  Input,
  Select,
  StatusTag,
} from '../../components/ui/Primitives';

const INSPECTION_CENTERS = [
  'Addis Ababa — Bole Hub',
  'Addis Ababa — Kazanchis EV Center',
  'Addis Ababa — Kaliti Heavy Commercial Bay',
  'Adama — Ring Road Inspection Hub',
  'Hawassa — Industrial Corridor Center',
  'Bahir Dar — Tana Diagnostic Center',
];

export function InspectionRequestPage() {
  const { listingId } = useParams<{ listingId: string }>();
  const { state, dispatch, notify } = useApp();
  const navigate = useNavigate();

  const listing = state.listings.find((l) => l.id === listingId) ?? state.listings[0];
  const existingOpen = state.inspections.find(
    (i) => i.listingId === listing.id && i.stage !== 'REPORT_UPLOADED'
  );

  const [center, setCenter] = useState(INSPECTION_CENTERS[0]);
  const [date, setDate] = useState('2026-12-15');
  const [time, setTime] = useState('10:00 AM');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (existingOpen) {
      notify('warning', 'Open inspection already exists', 'Only one active inspection request is allowed per listing.');
      return;
    }
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
    const req: InspectionRequest = {
      id: `insp-${Date.now()}`,
      listingId: listing.id,
      listingTitle: listing.title,
      buyerId: state.currentUser?.id ?? 'usr-buyer-1',
      buyerName: state.currentUser?.name ?? 'Abel Tesfaye',
      sellerId: listing.sellerId,
      sellerName: listing.sellerName,
      center,
      preferredDate: date,
      preferredTime: time,
      notes: notes.trim() || 'Standard 150-point pre-purchase evaluation.',
      stage: 'SUBMITTED',
      createdAt: new Date().toISOString(),
      timeline: [
        {
          stage: 'SUBMITTED',
          timestamp: nowStr,
          actor: state.currentUser?.name ?? 'Buyer',
          note: `Inspection requested at ${center}.`,
        },
      ],
    };
    dispatch({ type: 'CREATE_INSPECTION', request: req });
    notify('success', 'Inspection request submitted', 'Seller and Mekina Plus Operations have been notified.');
    navigate('/buyer/inspections');
  };

  return (
    <>
      <BuyerSubNav />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 md:py-10 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Request Independent Inspection</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              150-point structural, mechanical, electrical, safety, and EV battery check before offline purchase.
            </p>
          </div>
          <FigureLabel fig="2.17" title="Inspection Request" />
        </div>

        <Card>
          <p className="text-xs font-semibold text-slate-500">Selected Vehicle</p>
          <p className="text-base font-bold text-navy-900 dark:text-white mt-0.5">{listing.title}</p>
          <p className="text-xs text-slate-500 mt-0.5">
            Seller: {listing.sellerName} · {listing.location.city}
          </p>

          {existingOpen ? (
            <div className="mt-4 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-2">
              <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                An open inspection request already exists for this vehicle
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-300">
                Business rule: only one open inspection request is allowed per listing at a time. Current stage:{' '}
                <strong>{existingOpen.stage}</strong>.
              </p>
              <Button size="sm" onClick={() => navigate('/buyer/inspections')}>
                Track Existing Request
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <Select label="Inspection Center" value={center} onChange={(e) => setCenter(e.target.value)}>
                {INSPECTION_CENTERS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Preferred Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
                <Select label="Preferred Time Slot" value={time} onChange={(e) => setTime(e.target.value)}>
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="11:30 AM">11:30 AM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="04:00 PM">04:00 PM</option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="insp-notes" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Specific Areas to Check (Optional)
                </label>
                <textarea
                  id="insp-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Check suspension bushings, paint thickness, or EV battery cell health..."
                  className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-action-500"
                />
              </div>

              <Button type="submit" fullWidth size="lg">
                Submit Inspection Request
              </Button>
            </form>
          )}
        </Card>
      </div>
    </>
  );
}

export function InspectionTrackingPage() {
  const { state } = useApp();
  const navigate = useNavigate();

  return (
    <>
      <BuyerSubNav />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Inspection Tracking</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Strict 6-stage verification pipeline: Submitted → Seller Confirmed → Assigned → Scheduled → Completed → Report Uploaded.
            </p>
          </div>
          <FigureLabel fig="2.18" title="Inspection Tracking" />
        </div>

        {state.inspections.length === 0 ? (
          <EmptyState
            title="No inspection requests yet"
            description="Open any vehicle detail page to request a certified 150-point inspection."
            actionLabel="Browse Vehicles"
            onAction={() => navigate('/search')}
          />
        ) : (
          <div className="space-y-5">
            {state.inspections.map((insp) => {
              const currentIdx = INSPECTION_STAGE_ORDER.indexOf(insp.stage);
              return (
                <Card key={insp.id} className="space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <Link
                        to={`/vehicle/${insp.listingId}`}
                        className="text-base font-bold text-navy-900 dark:text-white hover:text-action-500"
                      >
                        {insp.listingTitle}
                      </Link>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {insp.center} · Preferred {insp.preferredDate} ({insp.preferredTime})
                        {insp.inspectorName ? ` · Inspector: ${insp.inspectorName}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusTag
                        tone={insp.stage === 'REPORT_UPLOADED' ? 'success' : 'info'}
                        label={insp.stage.replace('_', ' ')}
                      />
                      {insp.reportId && (
                        <Button
                          size="sm"
                          onClick={() => navigate(`/buyer/inspections/${insp.id}/report`)}
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>View Report</span>
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Ordered Vertical Timeline */}
                  <ol className="space-y-3">
                    {INSPECTION_STAGE_ORDER.map((stage, idx) => {
                      const done = idx <= currentIdx;
                      const event = insp.timeline.find((t) => t.stage === stage);
                      return (
                        <li key={stage} className="flex items-start gap-3">
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                              done
                                ? 'bg-trust-success text-white'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                            }`}
                          >
                            {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p
                                className={`text-sm font-bold ${
                                  done ? 'text-navy-900 dark:text-white' : 'text-slate-400'
                                }`}
                              >
                                {idx + 1}. {stage.replace('_', ' ')}
                              </p>
                              {event && (
                                <span className="text-[11px] font-mono tabular-nums text-slate-500">
                                  {event.timestamp}
                                </span>
                              )}
                            </div>
                            {event && (
                              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                                {event.note} — <span className="font-medium">{event.actor}</span>
                              </p>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

export function InspectionReportPage() {
  const { id } = useParams<{ id: string }>();
  const { state, notify } = useApp();

  const insp = state.inspections.find((i) => i.id === id) ?? state.inspections[0];
  const report =
    state.inspectionReports.find((r) => r.id === insp?.reportId) ?? state.inspectionReports[0];

  if (!report) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState title="Report not uploaded yet" description="The certified PDF inspection report will appear here once uploaded." />
      </div>
    );
  }

  return (
    <>
      <BuyerSubNav />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
              Verified Inspection Report
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {report.fileName} · Uploaded by {report.uploadedBy}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <FigureLabel fig="2.19" title="Inspection Report" />
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                window.print();
              }}
            >
              <Printer className="w-4 h-4" />
              <span>Print / PDF</span>
            </Button>
          </div>
        </div>

        {/* SHA-256 Cryptographic Integrity Banner */}
        <Card className="bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-6 h-6 text-trust-success shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-emerald-900 dark:text-emerald-200">
                  Integrity verified (SHA-256)
                </p>
                <p className="text-xs font-mono text-emerald-800/80 dark:text-emerald-300/80 break-all mt-0.5">
                  {report.sha256Checksum}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                navigator.clipboard?.writeText(report.sha256Checksum).catch(() => {});
                notify('success', 'Checksum copied', 'SHA-256 hash copied to clipboard.');
              }}
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Hash</span>
            </Button>
          </div>
        </Card>

        {/* Summary & Grade */}
        <Card className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-3 flex flex-col items-center justify-center p-4 rounded-2xl bg-navy-900 text-white">
            <span className="text-xs text-slate-300">Overall Grade</span>
            <span className="text-4xl font-extrabold text-action-500 mt-1">{report.overallGrade}</span>
          </div>
          <div className="md:col-span-9 space-y-2">
            <h2 className="text-base font-bold text-navy-900 dark:text-white">Inspector Summary</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{report.summary}</p>
            {report.evBatterySohPercent !== undefined && (
              <div className="inline-flex items-center gap-2 text-xs font-bold text-trust-info pt-1">
                <Zap className="w-4 h-4" />
                <span>EV Battery State of Health (SoH): {report.evBatterySohPercent}%</span>
              </div>
            )}
          </div>
        </Card>

        {/* Multi-Point Breakdown */}
        <Card padding="none" className="overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-bold text-navy-900 dark:text-white">Multi-Point Evaluation</h2>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {report.checkpoints.map((cp) => (
              <div key={cp.item} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-mono text-slate-400">{cp.section.replace('_', ' ')}</p>
                  <p className="text-sm font-bold text-navy-900 dark:text-white">{cp.item}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{cp.notes}</p>
                </div>
                <div className="shrink-0">
                  {cp.status === 'PASS' ? (
                    <StatusTag tone="success" label="Pass" />
                  ) : cp.status === 'ATTENTION' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs font-semibold">
                      <AlertTriangle className="w-3.5 h-3.5" /> Attention
                    </span>
                  ) : (
                    <StatusTag tone="danger" label="Fail" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
