'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { apiGet } from '@/lib/api';

export default function InvoiceDetailsPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [invoice, setInvoice] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
    if (!token) {
      router.push('/login');
      return;
    }

    async function load() {
      try {
        const data = await apiGet(`/invoices/${id}`);
        setInvoice(data);
      } catch (e: any) {
        setError(e?.message || 'Failed to load invoice');
      }
    }

    if (id) load();
  }, [id, router]);

  if (error) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 border border-red-200">{error}</div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="text-sm text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Invoice {invoice.invoiceNumber}</h1>
        <div className="flex gap-3 flex-wrap text-sm">
          <a
            className="underline text-blue-600 hover:text-blue-800"
            href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:12001'}/pdf/invoice/${invoice.id}/xlsx`}
            target="_blank"
            rel="noreferrer"
          >
            📊 XLSX
          </a>
          <a
            className="underline text-blue-600 hover:text-blue-800"
            href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:12001'}/pdf/invoice/${invoice.id}/pdf-from-xlsx`}
            target="_blank"
            rel="noreferrer"
          >
            📄 PDF
          </a>
          <a
            className="underline text-blue-600 hover:text-blue-800"
            href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:12001'}/pdf/invoice/${invoice.id}/mhtml`}
            target="_blank"
            rel="noreferrer"
          >
            🌐 MHTML
          </a>
          <a
            className="underline text-blue-600 hover:text-blue-800"
            href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:12001'}/pdf/invoice/${invoice.id}/json`}
            target="_blank"
            rel="noreferrer"
          >
            📋 JSON
          </a>
        </div>
      </div>

      <div className="mt-4 rounded-xl bg-white shadow p-5">
        <pre className="text-xs overflow-auto">{JSON.stringify(invoice, null, 2)}</pre>
      </div>
    </div>
  );
}
