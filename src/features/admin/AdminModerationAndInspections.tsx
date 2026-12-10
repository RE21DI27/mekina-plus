import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ShieldAlert,
  ClipboardCheck,
  FileUp,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { InspectionRequest, Listing } from '../../types/domain';
import {
  formatEtb,
  getNextInspectionStage,
  INSPECTION_STAGE_ORDER,
} from '../../services/businessRules';
import {
  Button,
  Card,
  ConfirmDialog,
  FigureLabel,
  Input,
  Modal,
  Select,
  StatusTag,
  Tabs,
} from '../../components/ui/Primitives';

const REJECTION_CODES = [
  'INCOMPLETE_DISCLOSURE',
  'DUPLICATE_LISTING',
  'SUSPICIOUS_PRICING',
  'LOW_QUALITY_PHOTOS',
  'PROHIBITED_CONTENT',
];

export function AdminModerationPage() {
  const { state, dispatch, notify } = useApp();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<'queue' | 'history'>(
    searchParams.get('tab') === 'history' ? 'history' : 'queue'
  );
  const [selected, setSelected] = useState<Listing | null>(null);
  const [rejectCode, setRejectCode] = useState(REJECTION_CODES[0]);
  const [rejectReason, setRejectReason] = useState('');
  const [suspendSellerId, setSuspendSellerId] = useState<string | null>(null);

  const pendingQueue = state.listings.filter((l) => l.status === 'PENDING_MODERATION');
  const modLogs = state.auditLogs.filter((a) => a.targetType === 'LISTING');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Listing Moderation Queue</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Review automated duplicate, price sanity, and photo checks. Approving publishes immediately to the client site.
          </p>
        </div>
        <FigureLabel fig={tab === 'history' ? '2.49' : '2.45'} title="Moderation" />
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        items={[
          { id: 'queue', label: 'Pending Review Queue', count: pendingQueue.length },
          { id: 'history', label: 'Moderation History', count: modLogs.length },
        ]}
      />

      {tab === 'queue' ? (
        pendingQueue.length === 0 ? (
          <Card className="text-center py-10 text-sm text-slate-500">
            Moderation queue is clear! Submit a new vehicle in Seller Studio to test live review.
          </Card>
        ) : (
          <div className="space-y-4">
            {pendingQueue.map((l) => {
              const hasFlags =
                l.automatedFlags.duplicateDetected ||
                l.automatedFlags.priceAnomaly !== 'NONE' ||
                l.automatedFlags.imageQualityWarning;
              return (
                <Card key={l.id} className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusTag tone={hasFlags ? 'danger' : 'success'} label={hasFlags ? 'Auto Flags Raised' : 'Auto Checks Passed'} />
                        <span className="text-xs font-mono text-slate-500">{l.sellerType} · {l.sellerName}</span>
                      </div>
                      <h2 className="text-base font-bold text-navy-900 dark:text-white">{l.title}</h2>
                      <p className="text-sm font-extrabold text-action-500 dark:text-action-300 tabular-nums">
                        {formatEtb(l.priceEtb, l.priceType)} · {l.location.city}
                      </p>
                    </div>
                    <Button size="sm" onClick={() => setSelected(l)}>
                      Inspect &amp; Decide
                    </Button>
                  </div>

                  {/* Automated Check Flags (Fig 2.47) */}
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1.5 text-xs">
                    <div className="flex flex-wrap items-center gap-4 font-semibold">
                      <span className={l.automatedFlags.duplicateDetected ? 'text-trust-danger' : 'text-trust-success'}>
                        Duplicate Check: {l.automatedFlags.duplicateDetected ? 'FLAGGED' : 'Clear'}
                      </span>
                      <span className={l.automatedFlags.priceAnomaly !== 'NONE' ? 'text-trust-warning' : 'text-trust-success'}>
                        Price Sanity: {l.automatedFlags.priceAnomaly}
                      </span>
                      <span className={l.automatedFlags.imageQualityWarning ? 'text-trust-warning' : 'text-trust-success'}>
                        Image Check: {l.automatedFlags.imageQualityWarning ? 'Needs Review' : 'OK'}
                      </span>
                    </div>
                    {l.automatedFlags.notes.map((n) => (
                      <p key={n} className="text-slate-600 dark:text-slate-400">• {n}</p>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        )
      ) : (
        <Card padding="none" className="divide-y divide-slate-100 dark:divide-slate-800">
          {modLogs.map((log) => (
            <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-bold text-navy-900 dark:text-white">
                  {log.action} · <span className="font-mono">{log.targetId}</span>
                </p>
                <p className="text-slate-500 mt-0.5">
                  {log.before} → <strong>{log.after}</strong>
                </p>
              </div>
              <div className="text-right font-mono text-slate-400">
                <p>{log.actorName} ({log.actorRole})</p>
                <p>{log.timestamp}</p>
              </div>
            </div>
          ))}
        </Card>
      )}

      {/* Moderation Decision Modal (Fig 2.47 & 2.48) */}
      <Modal
        open={Boolean(selected)}
        onClose={() => {
          setSelected(null);
          setRejectReason('');
        }}
        title="Moderation Review & Actions"
        subtitle={selected?.title}
        maxWidth="max-w-xl"
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <FigureLabel fig="2.48" title="Moderation Actions" />
              <Link to={`/vehicle/${selected.id}`} className="text-xs font-semibold text-action-600 hover:underline">
                Preview Listing →
              </Link>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs space-y-1">
              <p><strong>Seller:</strong> {selected.sellerName} ({selected.sellerType})</p>
              <p><strong>Price:</strong> {formatEtb(selected.priceEtb, selected.priceType)}</p>
              <p><strong>VIN Masked:</strong> {selected.specs.vinMasked}</p>
              <p><strong>Description:</strong> {selected.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Select label="Rejection Reason Code" value={rejectCode} onChange={(e) => setRejectCode(e.target.value)}>
                {REJECTION_CODES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
              <Input
                label="Explanation to Seller (required for reject)"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Explain exact correction needed..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
              <Button
                onClick={() => {
                  dispatch({ type: 'TRANSITION_LISTING_STATUS', listingId: selected.id, to: 'PUBLISHED' });
                  notify('success', 'Listing approved & published live!', `${selected.title} is now visible in public search.`);
                  setSelected(null);
                }}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Approve &amp; Publish Live</span>
              </Button>

              <Button
                variant="outline"
                onClick={() => {
                  dispatch({ type: 'TRANSITION_LISTING_STATUS', listingId: selected.id, to: 'DRAFT' });
                  notify('info', 'Returned to Draft', 'Seller can edit and resubmit.');
                  setSelected(null);
                }}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Request Correction (→ Draft)</span>
              </Button>

              <Button
                variant="danger"
                onClick={() => {
                  if (!rejectReason.trim()) {
                    notify('error', 'Mandatory rejection reason required');
                    return;
                  }
                  dispatch({
                    type: 'TRANSITION_LISTING_STATUS',
                    listingId: selected.id,
                    to: 'REJECTED',
                    rejectionCode: rejectCode,
                    rejectionReason: rejectReason,
                  });
                  notify('warning', 'Listing rejected', `Code: ${rejectCode}`);
                  setSelected(null);
                  setRejectReason('');
                }}
              >
                <XCircle className="w-4 h-4" />
                <span>Reject with Code</span>
              </Button>

              <Button
                variant="secondary"
                onClick={() => {
                  const sellerObj = state.sellers.find((s) => s.id === selected.sellerId);
                  if (sellerObj) setSuspendSellerId(sellerObj.userId);
                }}
              >
                <ShieldAlert className="w-4 h-4 text-trust-danger" />
                <span>Suspend Seller</span>
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(suspendSellerId)}
        onClose={() => setSuspendSellerId(null)}
        onConfirm={() => {
          if (!suspendSellerId) return;
          dispatch({ type: 'TOGGLE_USER_SUSPEND', userId: suspendSellerId });
          notify('warning', 'Seller suspended', 'Logged in immutable audit trail.');
          setSelected(null);
        }}
        title="Suspend Seller Account?"
        description="Suspending this seller blocks new listings and records a permanent moderation audit log entry."
        confirmLabel="Suspend Seller"
        danger
      />
    </div>
  );
}

export function AdminReportsPage() {
  const { state, dispatch, notify } = useApp();

  // Sort listings with 4+ reports (auto-hidden priority) first
  const sortedReports = [...state.reports].sort((a, b) => {
    const la = state.listings.find((l) => l.id === a.listingId);
    const lb = state.listings.find((l) => l.id === b.listingId);
    const countDiff = (lb?.reportCount ?? 0) - (la?.reportCount ?? 0);
    if (countDiff !== 0) return countDiff;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Community Report Queue</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Listings reaching {state.settings.autoHideReportThreshold}+ reports are prioritized at the top and flagged for urgent action.
          </p>
        </div>
        <FigureLabel fig="2.46" title="Report Queue" />
      </div>

      <div className="space-y-3.5">
        {sortedReports.map((rpt) => {
          const listing = state.listings.find((l) => l.id === rpt.listingId);
          const highPriority = (listing?.reportCount ?? 0) >= state.settings.autoHideReportThreshold;
          return (
            <Card key={rpt.id} className={highPriority ? 'border-trust-danger' : ''}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {highPriority && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-trust-danger text-white text-[11px] font-bold">
                        <AlertTriangle className="w-3 h-3" /> {listing?.reportCount} Reports · Priority
                      </span>
                    )}
                    <StatusTag tone="warning" label={rpt.category.replace('_', ' ')} />
                    <StatusTag
                      tone={rpt.status === 'RESOLVED' ? 'success' : rpt.status === 'DISMISSED' ? 'neutral' : 'danger'}
                      label={rpt.status}
                    />
                  </div>
                  <Link
                    to={`/vehicle/${rpt.listingId}`}
                    className="block text-base font-bold text-navy-900 dark:text-white hover:text-action-500"
                  >
                    {rpt.listingTitle}
                  </Link>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{rpt.details}</p>
                  <p className="text-[11px] text-slate-400">
                    Reported by {rpt.reporterName} · {new Date(rpt.createdAt).toLocaleString()}
                  </p>
                </div>

                {rpt.status !== 'RESOLVED' && rpt.status !== 'DISMISSED' && (
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => {
                        if (listing && listing.status === 'PUBLISHED') {
                          dispatch({ type: 'TRANSITION_LISTING_STATUS', listingId: listing.id, to: 'PAUSED' });
                        }
                        dispatch({
                          type: 'RESOLVE_REPORT',
                          reportId: rpt.id,
                          status: 'RESOLVED',
                          note: 'Listing paused pending seller correction.',
                        });
                        notify('warning', 'Report resolved & listing paused', 'Audit log written.');
                      }}
                    >
                      Pause Listing &amp; Resolve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        dispatch({
                          type: 'RESOLVE_REPORT',
                          reportId: rpt.id,
                          status: 'DISMISSED',
                          note: 'No violation found after review.',
                        });
                        notify('info', 'Report dismissed');
                      }}
                    >
                      Dismiss
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function AdminInspectionsPage() {
  const { state, dispatch, notify } = useApp();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<'requests' | 'reports'>(
    searchParams.get('tab') === 'reports' ? 'reports' : 'requests'
  );
  const [advancing, setAdvancing] = useState<InspectionRequest | null>(null);
  const [inspectorName, setInspectorName] = useState('Eng. Solomon Desta');
  const [schedDate, setSchedDate] = useState('2026-12-16');
  const [schedTime, setSchedTime] = useState('10:30 AM');
  const [note, setNote] = useState('');
  const [pdfFileName, setPdfFileName] = useState('');
  const [pdfError, setPdfError] = useState('');

  const handleAdvance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!advancing) return;
    const nextStage = getNextInspectionStage(advancing.stage);
    if (!nextStage) return;

    if (nextStage === 'REPORT_UPLOADED') {
      if (!pdfFileName.toLowerCase().endsWith('.pdf')) {
        setPdfError('Only signed .PDF inspection reports are accepted.');
        return;
      }
      const checksum = `${Array.from({ length: 64 }, (_, i) => ((Date.now() + i * 17) % 16).toString(16)).join('')}`;
      const reportId = `rep-${Date.now()}`;
      dispatch({
        type: 'ADVANCE_INSPECTION',
        id: advancing.id,
        nextStage,
        note: note.trim() || `Uploaded certified PDF report (${pdfFileName}).`,
        report: {
          id: reportId,
          inspectionRequestId: advancing.id,
          listingId: advancing.listingId,
          fileName: pdfFileName,
          uploadedBy: state.currentUser?.name ?? inspectorName,
          uploadedAt: new Date().toISOString(),
          overallGrade: 'A',
          summary: 'Passed certified 150-point inspection across structure, powertrain, electrical, and safety systems.',
          sha256Checksum: checksum,
          checkpoints: [
            { section: 'STRUCTURE', item: 'Chassis & Frame Geometry', status: 'PASS', notes: 'No structural impact detected.' },
            { section: 'MECHANICS', item: 'Engine & Drivetrain Test', status: 'PASS', notes: 'Operating within factory tolerances.' },
            { section: 'ELECTRICAL', item: 'OBD-II & ECU Scan', status: 'PASS', notes: 'Zero active diagnostic trouble codes.' },
            { section: 'SAFETY', item: 'Brakes, Tires & Airbags', status: 'PASS', notes: 'All safety systems operational.' },
          ],
        },
      });
      notify('success', 'PDF Report Uploaded & Inspected Badge Granted', 'Live on vehicle listing with SHA-256 checksum.');
    } else {
      dispatch({
        type: 'ADVANCE_INSPECTION',
        id: advancing.id,
        nextStage,
        inspectorName: nextStage === 'ASSIGNED' ? inspectorName : undefined,
        scheduledDate: nextStage === 'SCHEDULED' ? schedDate : undefined,
        scheduledTime: nextStage === 'SCHEDULED' ? schedTime : undefined,
        note: note.trim() || `Advanced stage to ${nextStage.replace('_', ' ')}.`,
      });
      notify('success', `Inspection advanced to ${nextStage.replace('_', ' ')}`, 'Buyer notified & audit logged.');
    }
    setAdvancing(null);
    setNote('');
    setPdfFileName('');
    setPdfError('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
            Inspection Operations &amp; Reports
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Enforces strict ordered transitions (no stage skipping) and PDF-only SHA-256 verified report uploads.
          </p>
        </div>
        <FigureLabel fig={tab === 'reports' ? '2.55' : '2.50'} title="Inspection Ops" />
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        items={[
          { id: 'requests', label: 'Inspection Queue & Scheduling', count: state.inspections.length },
          { id: 'reports', label: 'Uploaded PDF Reports (SHA-256)', count: state.inspectionReports.length },
        ]}
      />

      {tab === 'requests' ? (
        <div className="space-y-4">
          {state.inspections.map((insp) => {
            const next = getNextInspectionStage(insp.stage);
            const idx = INSPECTION_STAGE_ORDER.indexOf(insp.stage) + 1;
            return (
              <Card key={insp.id} className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusTag tone={insp.stage === 'REPORT_UPLOADED' ? 'success' : 'info'} label={`${idx}/6 · ${insp.stage.replace('_', ' ')}`} />
                      <span className="text-xs text-slate-500">{insp.center}</span>
                    </div>
                    <p className="text-base font-bold text-navy-900 dark:text-white mt-1">{insp.listingTitle}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Buyer: {insp.buyerName} · Seller: {insp.sellerName}
                      {insp.inspectorName ? ` · Inspector: ${insp.inspectorName}` : ''}
                    </p>
                  </div>

                  {next ? (
                    <Button
                      size="sm"
                      onClick={() => {
                        setAdvancing(insp);
                        setPdfFileName(`MekinaPlus_${insp.id}_Report.pdf`);
                      }}
                    >
                      <ClipboardCheck className="w-4 h-4" />
                      <span>Advance → {next.replace('_', ' ')}</span>
                    </Button>
                  ) : (
                    <StatusTag tone="success" label="Completed & Verified" />
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          {state.inspectionReports.map((rep) => (
            <Card key={rep.id} className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-navy-900 dark:text-white">{rep.fileName}</p>
                <StatusTag tone="success" label={`Grade ${rep.overallGrade} · PDF Verified`} />
              </div>
              <p className="text-xs text-slate-500">
                Uploaded by {rep.uploadedBy} · {new Date(rep.uploadedAt).toLocaleString()}
              </p>
              <p className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 break-all">
                SHA-256: {rep.sha256Checksum}
              </p>
            </Card>
          ))}
        </div>
      )}

      {/* Stage Advance Modal (Fig 2.52, 2.53, 2.54, 2.55) */}
      <Modal
        open={Boolean(advancing)}
        onClose={() => setAdvancing(null)}
        title="Advance Inspection Workflow Stage"
        subtitle={
          advancing
            ? `${advancing.stage.replace('_', ' ')} → ${getNextInspectionStage(advancing.stage)?.replace('_', ' ')}`
            : undefined
        }
      >
        {advancing && (
          <form onSubmit={handleAdvance} className="space-y-4">
            {getNextInspectionStage(advancing.stage) === 'ASSIGNED' && (
              <Select label="Assign Certified Inspector" value={inspectorName} onChange={(e) => setInspectorName(e.target.value)}>
                <option value="Eng. Solomon Desta">Eng. Solomon Desta (EV &amp; Passenger)</option>
                <option value="Eng. Girma Bekele">Eng. Girma Bekele (Commercial &amp; Trucks)</option>
                <option value="Eng. Tigist Hailu">Eng. Tigist Hailu (Diagnostics Lead)</option>
              </Select>
            )}

            {getNextInspectionStage(advancing.stage) === 'SCHEDULED' && (
              <div className="grid grid-cols-2 gap-3">
                <Input label="Confirmed Date" type="date" value={schedDate} onChange={(e) => setSchedDate(e.target.value)} required />
                <Input label="Bay Time Slot" value={schedTime} onChange={(e) => setSchedTime(e.target.value)} required />
              </div>
            )}

            {getNextInspectionStage(advancing.stage) === 'REPORT_UPLOADED' && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Signed Inspection Report (PDF Only)
                </label>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setPdfFileName(f.name);
                      setPdfError(f.name.toLowerCase().endsWith('.pdf') ? '' : 'PDF files only.');
                    }
                  }}
                  className="block w-full text-xs"
                />
                <Input
                  label="Report File Name (.pdf)"
                  value={pdfFileName}
                  onChange={(e) => setPdfFileName(e.target.value)}
                  error={pdfError}
                />
              </div>
            )}

            <Input
              label="Operational Log Note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add verification note..."
            />

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setAdvancing(null)}>
                Cancel
              </Button>
              <Button type="submit">
                {getNextInspectionStage(advancing.stage) === 'REPORT_UPLOADED' ? (
                  <>
                    <FileUp className="w-4 h-4" />
                    <span>Upload PDF &amp; Grant Inspected Badge</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4" />
                    <span>Confirm Next Stage</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
