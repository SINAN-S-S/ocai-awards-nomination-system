import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  fetchAdminNominationById,
  updateNominationStatus,
} from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import {
  formatAgeGroup,
  formatDateTime,
  formatNominationType,
} from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import ConfirmDialog from '../../components/ConfirmDialog';
import Loader from '../../components/Loader';

export default function AdminNominationDetailPage() {
  const { id } = useParams();
  const { notifySuccess, notifyError } = useToast();

  const [nomination, setNomination] = useState(null);
  const [adminRemarks, setAdminRemarks] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingAction, setPendingAction] = useState(null); // 'Accepted' | 'Rejected' | null
  const [submitting, setSubmitting] = useState(false);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminNominationById(id);
      setNomination(res.data);
      setAdminRemarks(res.data?.adminRemarks || '');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  async function handleConfirmDecision() {
    if (!pendingAction) return;
    setSubmitting(true);
    try {
      const res = await updateNominationStatus(id, {
        status: pendingAction,
        adminRemarks: adminRemarks.trim(),
      });
      setNomination(res.data);
      notifySuccess(`Nomination ${res.data.nominationId} marked as ${pendingAction}.`);
      setPendingAction(null);
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Loader label="Loading nomination details..." />;

  if (error || !nomination) {
    return (
      <div>
        <div className="alert alert-error">{error || 'Nomination not found.'}</div>
        <Link to="/admin/nominations" className="btn btn-outline">
          Back to Nominations
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <Link
          to="/admin/nominations"
          style={{ color: 'var(--navy-700)', fontWeight: 600, fontSize: '0.9rem' }}
        >
          &larr; Back to Nomination Management
        </Link>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title serif-heading">{nomination.nominationId}</h1>
          <p className="page-subtitle">
            Submitted on {formatDateTime(nomination.submittedAt)}
          </p>
        </div>
        <StatusBadge status={nomination.status} />
      </div>

      <div className="two-col-grid" style={{ marginBottom: '1.25rem' }}>
        <div className="card">
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.08rem', color: 'var(--navy-900)' }}>
            Nominee &amp; Award Information
          </h2>
          <div className="detail-list">
            <div>
              <div className="detail-item-label">Nominee Name</div>
              <div className="detail-item-value">{nomination.nomineeName}</div>
            </div>
            <div>
              <div className="detail-item-label">Nomination Type</div>
              <div className="detail-item-value">
                {formatNominationType(nomination.nominationType)}
              </div>
            </div>
            <div>
              <div className="detail-item-label">Award Category</div>
              <div className="detail-item-value">{nomination.awardId?.title || '—'}</div>
            </div>
            <div>
              <div className="detail-item-label">Age Group</div>
              <div className="detail-item-value">{formatAgeGroup(nomination.ageGroup)}</div>
            </div>
            <div>
              <div className="detail-item-label">Email Address</div>
              <div className="detail-item-value">{nomination.email}</div>
            </div>
            <div>
              <div className="detail-item-label">Mobile Number</div>
              <div className="detail-item-value">{nomination.mobile}</div>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <div className="detail-item-label">Social Media Profile URL</div>
              <div className="detail-item-value">
                <a
                  href={nomination.socialMediaUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'var(--info-text)', textDecoration: 'underline' }}
                >
                  {nomination.socialMediaUrl}
                </a>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '1.15rem' }}>
            <div className="detail-item-label">Introduction / Short Biography</div>
            <p style={{ margin: '0.35rem 0 0', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {nomination.biography}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card">
            <h2 style={{ margin: '0 0 1rem', fontSize: '1.08rem', color: 'var(--navy-900)' }}>
              Submitted By (Account Holder)
            </h2>
            <div className="detail-list">
              <div>
                <div className="detail-item-label">Account Name</div>
                <div className="detail-item-value">{nomination.userId?.name || '—'}</div>
              </div>
              <div>
                <div className="detail-item-label">Account Email</div>
                <div className="detail-item-value">{nomination.userId?.email || '—'}</div>
              </div>
              <div>
                <div className="detail-item-label">Account Mobile</div>
                <div className="detail-item-value">{nomination.userId?.mobile || '—'}</div>
              </div>
              {nomination.userId?._id && (
                <div>
                  <Link
                    to={`/admin/users/${nomination.userId._id}`}
                    className="btn btn-outline btn-sm"
                  >
                    View User Profile
                  </Link>
                </div>
              )}
            </div>
          </div>

          {nomination.ageGroup === '8-17' && nomination.guardianDetails && (
            <div className="guardian-panel" style={{ marginBottom: 0 }}>
              <h2 style={{ margin: '0 0 0.85rem', fontSize: '1.05rem', color: 'var(--navy-900)' }}>
                Parent / Legal Guardian Details
              </h2>
              <div className="detail-list">
                <div>
                  <div className="detail-item-label">Guardian Name</div>
                  <div className="detail-item-value">{nomination.guardianDetails.name}</div>
                </div>
                <div>
                  <div className="detail-item-label">Relationship</div>
                  <div className="detail-item-value">{nomination.guardianDetails.relationship}</div>
                </div>
                <div>
                  <div className="detail-item-label">Guardian Mobile</div>
                  <div className="detail-item-value">{nomination.guardianDetails.mobile}</div>
                </div>
                <div>
                  <div className="detail-item-label">Guardian Email</div>
                  <div className="detail-item-value">{nomination.guardianDetails.email}</div>
                </div>
              </div>
            </div>
          )}

          <div className="card">
            <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.08rem', color: 'var(--navy-900)' }}>
              Jury Review &amp; Decision
            </h2>

            {nomination.status === 'Pending' ? (
              <>
                <div className="form-group">
                  <label htmlFor="admin-remarks" className="form-label">
                    Admin Remarks (Optional)
                  </label>
                  <textarea
                    id="admin-remarks"
                    rows={3}
                    className="form-control"
                    value={adminRemarks}
                    onChange={(e) => setAdminRemarks(e.target.value)}
                    placeholder="Enter your remarks"
                    maxLength={1000}
                  />
                  <span className="form-hint">{adminRemarks.length} / 1000 characters</span>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-success"
                    onClick={() => setPendingAction('Accepted')}
                  >
                    Accept Nomination
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => setPendingAction('Rejected')}
                  >
                    Reject Nomination
                  </button>
                </div>
              </>
            ) : (
              <div>
                <div className="detail-list" style={{ marginBottom: '0.75rem' }}>
                  <div>
                    <div className="detail-item-label">Final Status</div>
                    <div className="detail-item-value">
                      <StatusBadge status={nomination.status} />
                    </div>
                  </div>
                  <div>
                    <div className="detail-item-label">Reviewed On</div>
                    <div className="detail-item-value">
                      {formatDateTime(nomination.reviewedAt)}
                    </div>
                  </div>
                </div>
                <div>
                  <div className="detail-item-label">Admin Remarks</div>
                  <p style={{ margin: '0.25rem 0 0', color: 'var(--text-secondary)' }}>
                    {nomination.adminRemarks || 'No remarks recorded.'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(pendingAction)}
        title={`${pendingAction === 'Accepted' ? 'Accept' : 'Reject'} Nomination`}
        message={`Are you sure you want to mark nomination ${nomination.nominationId} as ${pendingAction}? This decision cannot be undone.`}
        confirmLabel={`Confirm ${pendingAction}`}
        confirmVariant={pendingAction === 'Accepted' ? 'success' : 'danger'}
        isProcessing={submitting}
        onConfirm={handleConfirmDecision}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}

