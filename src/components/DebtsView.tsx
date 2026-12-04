import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { DebtRecord, DebtStatus, DebtType } from '../types/finance';
import { calculateDebtSummary } from '../utils/analytics';
import { formatRupiah, getDateGroupLabel } from '../utils/format';

interface DebtsViewProps {
  debts: DebtRecord[];
  hideBalance: boolean;
  onAddDebt: (defaultType?: DebtType) => void;
  onEditDebt: (debt: DebtRecord) => void;
  onTogglePaid: (debt: DebtRecord) => void;
  onDeleteDebt: (id: string) => void;
  onClearPaidDebts: () => void;
}

export const DebtsView: React.FC<DebtsViewProps> = ({
  debts,
  hideBalance,
  onAddDebt,
  onEditDebt,
  onTogglePaid,
  onDeleteDebt,
  onClearPaidDebts,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<DebtType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<DebtStatus | 'all'>('all');
  const [confirmClearPaid, setConfirmClearPaid] = useState(false);

  const summary = useMemo(() => calculateDebtSummary(debts), [debts]);

  const filteredDebts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...debts]
      .filter((item) => {
        if (typeFilter !== 'all' && item.type !== typeFilter) return false;
        if (statusFilter !== 'all' && item.status !== statusFilter) return false;
        if (q) {
          const matchPerson = item.personName.toLowerCase().includes(q);
          const matchNote = item.note.toLowerCase().includes(q);
          const matchAmount = String(item.amount).includes(q);
          if (!matchPerson && !matchNote && !matchAmount) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'unpaid' ? -1 : 1;
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return b.createdAt - a.createdAt;
      });
  }, [debts, typeFilter, statusFilter, searchQuery]);

  return (
    <div className="view-stack">
      {/* Debt Summary KPIs */}
      <div className="debt-summary-grid">
        <div className="card debt-kpi receivable">
          <span className="kpi-label">Piutang (Dipinjam Orang)</span>
          <strong className="debt-kpi-value text-income">
            {formatRupiah(summary.totalReceivableUnpaid, { masked: hideBalance })}
          </strong>
        </div>
        <div className="card debt-kpi payable">
          <span className="kpi-label">Hutang (Saya Pinjam)</span>
          <strong className="debt-kpi-value text-expense">
            {formatRupiah(summary.totalPayableUnpaid, { masked: hideBalance })}
          </strong>
        </div>
      </div>

      {/* Add Debt CTA */}
      <button
        type="button"
        className="btn-primary full-width"
        onClick={() => onAddDebt('receivable')}
      >
        <Plus size={18} />
        <span>Catat Hutang / Piutang</span>
      </button>

      {/* Search */}
      <div className="search-box">
        <Search size={17} className="search-icon" />
        <input
          type="search"
          placeholder="Cari nama orang, catatan, atau nominal..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            className="search-clear"
            onClick={() => setSearchQuery('')}
            aria-label="Hapus pencarian"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="filter-controls">
        <div className="period-pills">
          {(
            [
              { value: 'all', label: 'Semua' },
              { value: 'receivable', label: 'Piutang' },
              { value: 'payable', label: 'Hutang' },
            ] as const
          ).map((item) => (
            <button
              key={item.value}
              type="button"
              className={`pill-btn ${typeFilter === item.value ? 'active' : ''}`}
              onClick={() => setTypeFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="period-pills">
          {(
            [
              { value: 'all', label: `Semua (${debts.length})` },
              { value: 'unpaid', label: `Belum Lunas (${summary.unpaidCount})` },
              { value: 'paid', label: `Lunas (${summary.paidCount})` },
            ] as const
          ).map((item) => (
            <button
              key={item.value}
              type="button"
              className={`pill-btn ${statusFilter === item.value ? 'active' : ''}`}
              onClick={() => setStatusFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bulk Delete Paid */}
      {summary.paidCount > 0 && (
        <button
          type="button"
          className={`btn-danger-outline full-width ${confirmClearPaid ? 'confirm' : ''}`}
          onClick={() => {
            if (!confirmClearPaid) {
              setConfirmClearPaid(true);
              return;
            }
            onClearPaidDebts();
            setConfirmClearPaid(false);
          }}
        >
          <Trash2 size={16} />
          <span>
            {confirmClearPaid
              ? `Ketuk Sekali Lagi untuk Hapus ${summary.paidCount} Catatan Lunas`
              : `Hapus Semua yang Sudah Lunas (${summary.paidCount})`}
          </span>
        </button>
      )}

      {/* List */}
      {filteredDebts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-illustration">Rp</div>
          <h3>
            {debts.length === 0
              ? 'Belum ada catatan hutang/piutang'
              : 'Tidak ada catatan yang cocok'}
          </h3>
          <p>
            {debts.length === 0
              ? 'Catat uang yang dipinjamkan atau dipinjam agar tidak lupa. Catatan ini terpisah dari saldo kas harian.'
              : 'Coba ubah filter atau kata kunci pencarian.'}
          </p>
        </div>
      ) : (
        <div className="debt-list">
          {filteredDebts.map((debt) => {
            const isPaid = debt.status === 'paid';
            return (
              <article
                key={debt.id}
                className={`card debt-card ${isPaid ? 'is-paid' : ''}`}
              >
                <button
                  type="button"
                  className="debt-card-main"
                  onClick={() => onEditDebt(debt)}
                >
                  <div className="debt-card-top">
                    <div className="debt-person-wrap">
                      <span className={`debt-type-tag ${debt.type}`}>
                        {debt.type === 'receivable' ? 'Piutang' : 'Hutang'}
                      </span>
                      <strong className="debt-person">{debt.personName}</strong>
                    </div>
                    <span
                      className={`debt-amount ${
                        debt.type === 'receivable' ? 'text-income' : 'text-expense'
                      }`}
                    >
                      {formatRupiah(debt.amount, { masked: hideBalance })}
                    </span>
                  </div>

                  <div className="debt-card-meta">
                    <span>{getDateGroupLabel(debt.date)}</span>
                    {debt.note && <span className="debt-note-sep">· {debt.note}</span>}
                  </div>
                </button>

                <div className="debt-card-actions">
                  <button
                    type="button"
                    className={`debt-status-btn ${isPaid ? 'paid' : 'unpaid'}`}
                    onClick={() => onTogglePaid(debt)}
                  >
                    {isPaid ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                    <span>{isPaid ? 'Lunas' : 'Tandai Lunas'}</span>
                  </button>

                  <button
                    type="button"
                    className="debt-delete-btn"
                    onClick={() => onDeleteDebt(debt.id)}
                    aria-label={`Hapus catatan ${debt.personName}`}
                  >
                    <Trash2 size={15} />
                    <span>Hapus</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
