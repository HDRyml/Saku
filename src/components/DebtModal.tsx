import React, { useEffect, useState } from 'react';
import { Calendar, Trash2, User, X } from 'lucide-react';
import { DebtRecord, DebtStatus, DebtType } from '../types/finance';
import {
  formatDateInput,
  formatNumericInput,
  parseNumericInput,
} from '../utils/format';

interface DebtModalProps {
  isOpen: boolean;
  editingDebt: DebtRecord | null;
  defaultType?: DebtType;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    type: DebtType;
    personName: string;
    amount: number;
    note: string;
    date: string;
    status: DebtStatus;
  }) => Promise<void> | void;
  onDelete?: (id: string) => Promise<void> | void;
}

const QUICK_AMOUNTS = [10000, 25000, 50000, 100000, 500000];

export const DebtModal: React.FC<DebtModalProps> = ({
  isOpen,
  editingDebt,
  defaultType = 'receivable',
  onClose,
  onSave,
  onDelete,
}) => {
  const [type, setType] = useState<DebtType>(defaultType);
  const [personName, setPersonName] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [date, setDate] = useState(formatDateInput());
  const [status, setStatus] = useState<DebtStatus>('unpaid');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setConfirmDelete(false);
    setSaving(false);

    if (editingDebt) {
      setType(editingDebt.type);
      setPersonName(editingDebt.personName);
      setAmountInput(formatNumericInput(String(editingDebt.amount)));
      setDate(editingDebt.date);
      setStatus(editingDebt.status);
      setNote(editingDebt.note);
    } else {
      setType(defaultType);
      setPersonName('');
      setAmountInput('');
      setDate(formatDateInput());
      setStatus('unpaid');
      setNote('');
    }
  }, [isOpen, editingDebt, defaultType]);

  if (!isOpen) return null;

  const currentAmount = parseNumericInput(amountInput);

  const handleAddQuickAmount = (delta: number) => {
    const next = currentAmount + delta;
    setAmountInput(formatNumericInput(String(next)));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!personName.trim()) {
      setError('Masukkan nama orang atau pihak terkait');
      return;
    }
    if (currentAmount <= 0) {
      setError('Masukkan nominal lebih dari Rp 0');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        id: editingDebt?.id,
        type,
        personName: personName.trim(),
        amount: currentAmount,
        note: note.trim(),
        date: date || formatDateInput(),
        status,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editingDebt || !onDelete) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setSaving(true);
    try {
      await onDelete(editingDebt.id);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />

        <div className="sheet-header">
          <h2>{editingDebt ? 'Edit Peminjaman' : 'Catat Peminjaman'}</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Tutup form"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="sheet-form">
          <div className="type-switcher">
            <button
              type="button"
              className={`type-pill ${type === 'receivable' ? 'active income' : ''}`}
              onClick={() => setType('receivable')}
            >
              Piutang (Dipinjam)
            </button>
            <button
              type="button"
              className={`type-pill ${type === 'payable' ? 'active expense' : ''}`}
              onClick={() => setType('payable')}
            >
              Hutang (Pinjam)
            </button>
          </div>

          <div className="field-block">
            <label htmlFor="debt-person" className="field-label">
              <User size={13} />{' '}
              {type === 'receivable' ? 'Dipinjam oleh siapa?' : 'Pinjam ke siapa?'}
            </label>
            <input
              id="debt-person"
              type="text"
              className="text-input"
              placeholder="Misal: Budi, Warung Mbak Sari..."
              maxLength={40}
              value={personName}
              onChange={(e) => {
                setPersonName(e.target.value);
                setError('');
              }}
              autoFocus={!editingDebt}
              required
            />
          </div>

          <div className="amount-box">
            <label htmlFor="debt-amount" className="field-label">
              Nominal
            </label>
            <div
              className={`amount-input-wrap ${type === 'receivable' ? 'income' : 'expense'}`}
            >
              <span className="currency-prefix">Rp</span>
              <input
                id="debt-amount"
                type="text"
                inputMode="numeric"
                pattern="[0-9.]*"
                placeholder="0"
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(formatNumericInput(e.target.value));
                  setError('');
                }}
              />
              {amountInput && (
                <button
                  type="button"
                  className="clear-amount-btn"
                  onClick={() => setAmountInput('')}
                  aria-label="Hapus nominal"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="quick-chips">
              {QUICK_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  className="quick-chip"
                  onClick={() => handleAddQuickAmount(val)}
                >
                  +{val / 1000}rb
                </button>
              ))}
            </div>
          </div>

          <div className="field-row-2">
            <div className="field-block">
              <div className="label-with-actions">
                <label htmlFor="debt-date" className="field-label">
                  <Calendar size={13} /> Tanggal
                </label>
                <div className="mini-date-actions">
                  <button type="button" onClick={() => setDate(formatDateInput())}>
                    Hari ini
                  </button>
                </div>
              </div>
              <input
                id="debt-date"
                type="date"
                className="text-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="field-block">
              <span className="field-label">Status</span>
              <div className="type-switcher compact">
                <button
                  type="button"
                  className={`type-pill ${status === 'unpaid' ? 'active expense' : ''}`}
                  onClick={() => setStatus('unpaid')}
                >
                  Belum
                </button>
                <button
                  type="button"
                  className={`type-pill ${status === 'paid' ? 'active income' : ''}`}
                  onClick={() => setStatus('paid')}
                >
                  Lunas
                </button>
              </div>
            </div>
          </div>

          <div className="field-block">
            <label htmlFor="debt-note" className="field-label">
              Catatan (opsional)
            </label>
            <input
              id="debt-note"
              type="text"
              className="text-input"
              placeholder="Misal: Bayar makan siang dulu, janji minggu depan"
              maxLength={100}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="sheet-actions">
            {editingDebt && onDelete && (
              <button
                type="button"
                className={`btn-delete ${confirmDelete ? 'confirm' : ''}`}
                onClick={handleDelete}
                disabled={saving}
              >
                <Trash2 size={18} />
                <span>{confirmDelete ? 'Yakin Hapus?' : 'Hapus'}</span>
              </button>
            )}
            <button type="submit" className="btn-primary flex-1" disabled={saving}>
              {saving ? 'Menyimpan...' : editingDebt ? 'Simpan Perubahan' : 'Simpan Catatan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
