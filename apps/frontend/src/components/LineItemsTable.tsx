'use client';

import { useMemo } from 'react';

export type LineItemInput = {
  description: string;
  hsnSac?: string;
  quantity: number;
  uom?: string;
  rate: number;
  discount?: number;
  discountType?: string;
  gstRate?: number;
};

export function LineItemsTable({
  value,
  onChange,
}: {
  value: LineItemInput[];
  onChange: (next: LineItemInput[]) => void;
}) {
  const rows = value;

  const subtotal = useMemo(() => {
    return rows.reduce((sum, r) => {
      const amount = Number(r.quantity || 0) * Number(r.rate || 0);
      const discount = Number(r.discount || 0);
      return sum + (amount - discount);
    }, 0);
  }, [rows]);

  function updateRow(idx: number, patch: Partial<LineItemInput>) {
    const next = rows.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    onChange(next);
  }

  function addRow() {
    onChange([
      ...rows,
      {
        description: '',
        hsnSac: '',
        quantity: 1,
        uom: 'Month',
        rate: 0,
        discount: 0,
        discountType: 'FLAT',
        gstRate: 18,
      },
    ]);
  }

  function removeRow(idx: number) {
    onChange(rows.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-2">Description</th>
              <th className="text-left p-2">HSN/SAC</th>
              <th className="text-right p-2">Qty</th>
              <th className="text-left p-2">UOM</th>
              <th className="text-right p-2">Rate</th>
              <th className="text-right p-2">Discount</th>
              <th className="text-left p-2">Type</th>
              <th className="text-right p-2">GST%</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={idx} className="border-t border-gray-200">
                <td className="p-2">
                  <input
                    aria-label={`Description row ${idx + 1}`}
                    className="w-64 rounded border border-gray-300 px-2 py-1"
                    value={r.description}
                    onChange={(e) => updateRow(idx, { description: e.target.value })}
                  />
                </td>
                <td className="p-2">
                  <input
                    aria-label={`HSN/SAC row ${idx + 1}`}
                    className="w-28 rounded border border-gray-300 px-2 py-1"
                    value={r.hsnSac || ''}
                    onChange={(e) => updateRow(idx, { hsnSac: e.target.value })}
                  />
                </td>
                <td className="p-2 text-right">
                  <input
                    aria-label={`Quantity row ${idx + 1}`}
                    className="w-20 text-right rounded border border-gray-300 px-2 py-1"
                    type="number"
                    step="0.001"
                    value={r.quantity}
                    onChange={(e) => updateRow(idx, { quantity: Number(e.target.value) })}
                  />
                </td>
                <td className="p-2">
                  <input
                    aria-label={`UOM row ${idx + 1}`}
                    className="w-24 rounded border border-gray-300 px-2 py-1"
                    value={r.uom || ''}
                    onChange={(e) => updateRow(idx, { uom: e.target.value })}
                  />
                </td>
                <td className="p-2 text-right">
                  <input
                    aria-label={`Rate row ${idx + 1}`}
                    className="w-28 text-right rounded border border-gray-300 px-2 py-1"
                    type="number"
                    step="0.01"
                    value={r.rate}
                    onChange={(e) => updateRow(idx, { rate: Number(e.target.value) })}
                  />
                </td>
                <td className="p-2 text-right">
                  <input
                    aria-label={`Discount row ${idx + 1}`}
                    className="w-28 text-right rounded border border-gray-300 px-2 py-1"
                    type="number"
                    step="0.01"
                    value={r.discount || 0}
                    onChange={(e) => updateRow(idx, { discount: Number(e.target.value) })}
                  />
                </td>
                <td className="p-2">
                  <select
                    aria-label={`Discount type row ${idx + 1}`}
                    className="w-24 rounded border border-gray-300 px-2 py-1"
                    value={r.discountType || 'FLAT'}
                    onChange={(e) => updateRow(idx, { discountType: e.target.value })}
                  >
                    <option value="FLAT">Flat</option>
                    <option value="PERCENTAGE">%</option>
                  </select>
                </td>
                <td className="p-2 text-right">
                  <input
                    aria-label={`GST rate row ${idx + 1}`}
                    className="w-20 text-right rounded border border-gray-300 px-2 py-1"
                    type="number"
                    step="0.01"
                    value={r.gstRate || 0}
                    onChange={(e) => updateRow(idx, { gstRate: Number(e.target.value) })}
                  />
                </td>
                <td className="p-2 text-right">
                  <button
                    className="text-red-700 underline"
                    onClick={() => removeRow(idx)}
                    disabled={rows.length <= 1}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <button className="rounded-lg border border-gray-300 px-3 py-2" onClick={addRow}>
          Add row
        </button>
        <div className="text-sm text-gray-700">
          Subtotal (before tax): <span className="font-medium">₹{subtotal.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
