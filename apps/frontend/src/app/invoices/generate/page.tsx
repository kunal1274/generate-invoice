'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiGet, apiPost } from '@/lib/api';
import { LineItemsTable, LineItemInput } from '@/components/LineItemsTable';

type Template = {
  id: string;
  name: string;
  description?: string | null;
};

type Customer = {
  id: string;
  legalName: string;
  displayName?: string | null;
  paymentTerms: number;
};

type Contract = {
  id: string;
  customerId: string;
  invoicePrefix: string;
  invoiceNumberStart: number;
  taxProfile: 'GST' | 'NON_GST';
  gstType?: 'INTRA_STATE' | 'INTER_STATE' | null;
  templateId?: string | null;
};

export default function GenerateInvoicePage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [selectedContractId, setSelectedContractId] = useState<string>('');

  const [billingPeriod, setBillingPeriod] = useState<string>('');
  const [invoiceDate, setInvoiceDate] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>('');

  const [invoiceNumber, setInvoiceNumber] = useState<string>('');
  const [refVoucherNo, setRefVoucherNo] = useState<string>('');
  const [refPoNo, setRefPoNo] = useState<string>('');
  const [salesOrderNo, setSalesOrderNo] = useState<string>('');
  const [internalNum, setInternalNum] = useState<string>('');
  const [servicePeriod, setServicePeriod] = useState<string>('');
  const [placeOfSupply, setPlaceOfSupply] = useState<string>('');
  const [sellerGstin, setSellerGstin] = useState<string>('');
  const [billToGstin, setBillToGstin] = useState<string>('');
  const [billToCin, setBillToCin] = useState<string>('');
  const [billToName, setBillToName] = useState<string>('');
  const [billToAddressLine1, setBillToAddressLine1] = useState<string>('');
  const [billToAddressLine2, setBillToAddressLine2] = useState<string>('');
  const [billToAddressLine3, setBillToAddressLine3] = useState<string>('');
  const [billToAddressLine4, setBillToAddressLine4] = useState<string>('');

  const [lineItems, setLineItems] = useState<LineItemInput[]>([
    {
      description: 'Monthly Service',
      hsnSac: '998314',
      quantity: 1,
      rate: 50000,
      discount: 0,
      discountType: 'FLAT',
      gstRate: 18,
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);

  const customerContracts = useMemo(
    () => contracts.filter((c) => c.customerId === selectedCustomerId),
    [contracts, selectedCustomerId],
  );

  const selectedContract = useMemo(
    () => contracts.find((c) => c.id === selectedContractId) || null,
    [contracts, selectedContractId],
  );

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
    if (!token) {
      router.push('/login');
      return;
    }

    async function load() {
      try {
        const [tpls, custs, ctrs] = await Promise.all([
          apiGet<Template[]>('/templates'),
          apiGet<Customer[]>('/customers'),
          apiGet<Contract[]>('/contracts'),
        ]);
        setTemplates(tpls);
        setCustomers(custs);
        setContracts(ctrs);
      } catch (e: any) {
        setError(e?.message || 'Failed to load data');
      }
    }

    load();
  }, [router]);

  useEffect(() => {
    const auto = customerContracts[0];
    if (auto && !selectedContractId) {
      setSelectedContractId(auto.id);
    }
  }, [customerContracts, selectedContractId]);

  useEffect(() => {
    if (!selectedContract) return;
    if (!selectedTemplateId && selectedContract.templateId) {
      setSelectedTemplateId(selectedContract.templateId);
    }
  }, [selectedContract, selectedTemplateId]);

  async function onGenerate() {
    setError(null);
    setResult(null);

    if (!selectedContractId) {
      setError('Please select a contract');
      return;
    }

    if (!billingPeriod) {
      setError('Please select billing period (month)');
      return;
    }

    setLoading(true);
    try {
      const payload: any = {
        contractId: selectedContractId,
        billingPeriod,
        lineItems: lineItems.map((li) => ({
          description: li.description,
          hsnSac: li.hsnSac,
          quantity: Number(li.quantity),
          uom: li.uom,
          rate: Number(li.rate),
          discount: Number(li.discount || 0),
          discountType: li.discountType,
          gstRate: Number(li.gstRate || 0),
        })),
      };

      if (selectedTemplateId) payload.templateId = selectedTemplateId;
      if (invoiceDate) payload.invoiceDate = invoiceDate;
      if (dueDate) payload.dueDate = dueDate;
      if (invoiceNumber) payload.invoiceNumber = invoiceNumber;

      payload.metadata = {
        refVoucherNo: refVoucherNo || undefined,
        refPoNo: refPoNo || undefined,
        salesOrderNo: salesOrderNo || undefined,
        internalNum: internalNum || undefined,
        servicePeriod: servicePeriod || undefined,
        placeOfSupply: placeOfSupply || undefined,
        sellerGstin: sellerGstin || undefined,
        billToGstin: billToGstin || undefined,
        billToCin: billToCin || undefined,
        billToName: billToName || undefined,
        billToAddressLine1: billToAddressLine1 || undefined,
        billToAddressLine2: billToAddressLine2 || undefined,
        billToAddressLine3: billToAddressLine3 || undefined,
        billToAddressLine4: billToAddressLine4 || undefined,
      };

      const invoice = await apiPost('/invoices/generate', payload);
      setResult(invoice);
    } catch (e: any) {
      setError(e?.message || 'Generation failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Generate Invoice</h1>
          <button
            className="text-sm text-gray-700 underline"
            onClick={() => {
              localStorage.removeItem('access_token');
              router.push('/login');
            }}
          >
            Logout
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl bg-white shadow p-5 space-y-4">
            <div>
              <label htmlFor="templateId" className="block text-sm font-medium">Template</label>
              <select
                id="templateId"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                value={selectedTemplateId}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
              >
                <option value="">Auto (from contract)</option>
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="border-t pt-4">
              <h3 className="text-sm font-semibold">Invoice Header Details</h3>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="invoiceNumber" className="block text-sm font-medium">Invoice Number</label>
                  <input
                    id="invoiceNumber"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    placeholder="e.g. RX/24-25/Oct/I01"
                  />
                </div>

                <div>
                  <label htmlFor="servicePeriod" className="block text-sm font-medium">Service Period</label>
                  <input
                    id="servicePeriod"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                    value={servicePeriod}
                    onChange={(e) => setServicePeriod(e.target.value)}
                    placeholder="e.g. 01/10/2025-31/10/2025"
                  />
                </div>

                <div>
                  <label htmlFor="refVoucherNo" className="block text-sm font-medium">Ref. Voucher No.</label>
                  <input
                    id="refVoucherNo"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                    value={refVoucherNo}
                    onChange={(e) => setRefVoucherNo(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="refPoNo" className="block text-sm font-medium">Ref. PO No.</label>
                  <input
                    id="refPoNo"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                    value={refPoNo}
                    onChange={(e) => setRefPoNo(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="salesOrderNo" className="block text-sm font-medium">Sales Order No.</label>
                  <input
                    id="salesOrderNo"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                    value={salesOrderNo}
                    onChange={(e) => setSalesOrderNo(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="internalNum" className="block text-sm font-medium">Internal Num</label>
                  <input
                    id="internalNum"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                    value={internalNum}
                    onChange={(e) => setInternalNum(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="placeOfSupply" className="block text-sm font-medium">Place of Supply</label>
                  <input
                    id="placeOfSupply"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                    value={placeOfSupply}
                    onChange={(e) => setPlaceOfSupply(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="sellerGstin" className="block text-sm font-medium">Your GSTIN (Seller)</label>
                  <input
                    id="sellerGstin"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                    value={sellerGstin}
                    onChange={(e) => setSellerGstin(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="billToGstin" className="block text-sm font-medium">Customer GSTIN (Bill To)</label>
                  <input
                    id="billToGstin"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                    value={billToGstin}
                    onChange={(e) => setBillToGstin(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="billToCin" className="block text-sm font-medium">Customer CIN</label>
                  <input
                    id="billToCin"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                    value={billToCin}
                    onChange={(e) => setBillToCin(e.target.value)}
                  />
                </div>
              </div>

              <div className="mt-4">
                <h4 className="text-sm font-semibold">Bill To (override)</h4>
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="billToName" className="block text-sm font-medium">Bill To Name</label>
                    <input
                      id="billToName"
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                      value={billToName}
                      onChange={(e) => setBillToName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="billToAddressLine1" className="block text-sm font-medium">Address Line 1</label>
                    <input
                      id="billToAddressLine1"
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                      value={billToAddressLine1}
                      onChange={(e) => setBillToAddressLine1(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="billToAddressLine2" className="block text-sm font-medium">Address Line 2</label>
                    <input
                      id="billToAddressLine2"
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                      value={billToAddressLine2}
                      onChange={(e) => setBillToAddressLine2(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="billToAddressLine3" className="block text-sm font-medium">Address Line 3</label>
                    <input
                      id="billToAddressLine3"
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                      value={billToAddressLine3}
                      onChange={(e) => setBillToAddressLine3(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="billToAddressLine4" className="block text-sm font-medium">Address Line 4</label>
                    <input
                      id="billToAddressLine4"
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                      value={billToAddressLine4}
                      onChange={(e) => setBillToAddressLine4(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="customerId" className="block text-sm font-medium">Customer</label>
              <select
                id="customerId"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                value={selectedCustomerId}
                onChange={(e) => {
                  setSelectedCustomerId(e.target.value);
                  setSelectedContractId('');
                }}
              >
                <option value="">Select customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.displayName ? `${c.displayName} (${c.legalName})` : c.legalName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="contractId" className="block text-sm font-medium">Contract</label>
              <select
                id="contractId"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                value={selectedContractId}
                onChange={(e) => setSelectedContractId(e.target.value)}
                disabled={!selectedCustomerId}
              >
                <option value="">Select contract</option>
                {customerContracts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.invoicePrefix} (Tax: {c.taxProfile}{c.gstType ? `, ${c.gstType}` : ''})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="billingPeriod" className="block text-sm font-medium">Billing Period</label>
                <input
                  id="billingPeriod"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                  type="text"
                  value={billingPeriod}
                  onChange={(e) => setBillingPeriod(e.target.value)}
                  placeholder="YYYY-MM"
                />
              </div>

              <div>
                <label htmlFor="invoiceDate" className="block text-sm font-medium">Invoice Date</label>
                <input
                  id="invoiceDate"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="dueDate" className="block text-sm font-medium">Due Date</label>
                <input
                  id="dueDate"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>

            {error ? (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 border border-red-200">
                {error}
              </div>
            ) : null}

            <button
              className="w-full rounded-lg bg-gray-900 text-white py-2 font-medium disabled:opacity-60"
              disabled={loading}
              onClick={onGenerate}
            >
              {loading ? 'Generating...' : 'Generate Invoice'}
            </button>

            {result ? (
              <div className="rounded-lg bg-green-50 p-3 text-sm text-green-800 border border-green-200 space-y-2">
                <div>
                  Generated: <span className="font-medium">{result.invoiceNumber}</span>
                </div>
                <div className="flex gap-3 flex-wrap">
                  <a
                    className="underline text-blue-600 hover:text-blue-800"
                    href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:12001'}/pdf/invoice/${result.id}/xlsx`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    📊 Download XLSX (Exact)
                  </a>
                  <a
                    className="underline text-blue-600 hover:text-blue-800"
                    href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:12001'}/pdf/invoice/${result.id}/pdf-from-xlsx`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    📄 Download PDF (from XLSX)
                  </a>
                  <a
                    className="underline text-blue-600 hover:text-blue-800"
                    href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:12001'}/pdf/invoice/${result.id}/mhtml`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    🌐 Download MHTML
                  </a>
                  <a
                    className="underline text-blue-600 hover:text-blue-800"
                    href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:12001'}/pdf/invoice/${result.id}/json`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    📋 Download JSON
                  </a>
                  <a
                    className="underline text-gray-600 hover:text-gray-800"
                    href={`/invoices/${result.id}`}
                  >
                    View Details
                  </a>
                </div>
              </div>
            ) : null}
          </div>

          <div className="rounded-xl bg-white shadow p-5">
            <h2 className="text-lg font-semibold">Line Items</h2>
            <p className="mt-1 text-sm text-gray-600">Add/remove rows. These will be used to generate the invoice.</p>

            <div className="mt-4">
              <LineItemsTable value={lineItems} onChange={setLineItems} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
