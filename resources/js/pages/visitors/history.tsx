
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useEffect, useState, type FormEvent } from 'react';
import {
    CalendarDays,
    Download,
    FileText,
    Search,
    Users,
    Building2,
    UserRound,
    RotateCcw,
    Pencil,
    Trash2,
    X,
    Save,
    Clock,
    Shield,
} from 'lucide-react';

interface Office {
    id: number;
    name: string;
    code: string;
}

interface SecurityPersonnel {
    id: number;
    name: string;
    office_id: number;
    is_active?: boolean;
}

interface Visitor {
    id: number;
    name: string;
    phone: string | null;
    address: string;
    visitor_type: 'perusahaan' | 'perorangan';
    company: string | null;
    purpose: string;
    visited_at: string;
    office_id: number;
    security_id: number | null;

    office: Office | null;

    security: {
        id: number;
        name: string;
    } | null;

    receptionist: {
        name: string;
    } | null;
}

type Period = 'all' | 'day' | 'week' | 'month' | 'custom';

interface Props {
    period: Period;
    startDate: string | null;
    endDate: string | null;
    visitors: Visitor[];
    totalVisitors: number;
    securityPersonnel?: SecurityPersonnel[];
    offices: Office[];
    selectedOfficeId?: number | null;
    flash?: {
        success?: string;
    };
}

const periods: { label: string; value: Period }[] = [
    { label: 'Semua Data', value: 'all' },
    { label: '1 Hari', value: 'day' },
    { label: '1 Minggu', value: 'week' },
    { label: '1 Bulan', value: 'month' },
    { label: 'Custom', value: 'custom' },
];

const inputClass =
    'h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20';

const labelClass =
    'mb-2 block text-sm font-medium text-foreground';

export default function VisitorHistory({
    period,
    startDate,
    endDate,
    visitors = [],
    totalVisitors = 0,
    securityPersonnel = [],
    offices = [],
    selectedOfficeId = null,
    flash,
}: Props) {
    const [selectedPeriod, setSelectedPeriod] = useState<Period>(period);
    const [customStart, setCustomStart] = useState(startDate ?? '');
    const [customEnd, setCustomEnd] = useState(endDate ?? '');
    const [search, setSearch] = useState('');
    const [editingVisitor, setEditingVisitor] = useState<Visitor | null>(null);

    const {
        data,
        setData,
        put,
        processing,
        errors,
        reset,
        clearErrors,
    } = useForm({
        name: '',
        phone: '',
        address: '',
        visitor_type: 'perorangan' as 'perusahaan' | 'perorangan',
        company: '',
        purpose: '',
        office_id: '',
        use_custom_time: false,
        visit_date: '',
        visit_time: '',
        security_id: '',
    });

    const selectedOffice = offices.find(
        (office) => String(office.id) === data.office_id,
    );

    const isMorotai = selectedOffice?.code === 'MOROTAI';

    // OTOMATIS MEMBUKA MODAL DARI PARAMETER edit_id
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const editId = params.get('edit_id');

        if (!editId) return;

        const visitor = visitors.find(
            (item) => String(item.id) === editId,
        );

        if (visitor) {
            openEditModal(visitor);

            params.delete('edit_id');

            const query = params.toString();

            window.history.replaceState(
                window.history.state,
                '',
                `${window.location.pathname}${query ? `?${query}` : ''}`,
            );
        }
    }, [visitors]);

    // FILTER PERIODE
    const applyPeriod = (value: Period) => {
        setSelectedPeriod(value);

        if (value === 'custom') {
            return;
        }

        router.get(
            '/history',
            {
                period: value,
                office_id: selectedOfficeId ?? '',
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    // FILTER TANGGAL CUSTOM
    const applyCustomDate = () => {
        if (!customStart || !customEnd) {
            return;
        }

        if (customEnd < customStart) {
            alert('Tanggal akhir tidak boleh lebih awal dari tanggal awal.');
            return;
        }

        router.get(
            '/history',
            {
                period: 'custom',
                start_date: customStart,
                end_date: customEnd,
                office_id: selectedOfficeId ?? '',
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    // RESET FILTER
    const resetFilter = () => {
        setSelectedPeriod('all');
        setCustomStart('');
        setCustomEnd('');
        setSearch('');

        router.get(
            '/history',
            { period: 'all' },
            {
                preserveState: false,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    // FORMAT TANGGAL
    const formatDate = (value: string) => {
        return new Date(value).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            timeZone: 'Asia/Jakarta',
        });
    };

    // FORMAT TANGGAL DAN JAM
    const formatDateTime = (value: string) => {
        return new Date(value).toLocaleString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'Asia/Jakarta',
        }) + ' WIB';
    };

    // MENGAMBIL TANGGAL DARI DATETIME
    const getVisitDate = (value: string) => {
        if (!value) return '';

        return value.substring(0, 10);
    };

    // MENGAMBIL JAM DARI DATETIME
    const getVisitTime = (value: string) => {
        if (!value) return '';

        return value.substring(11, 16);
    };

    // BUKA MODAL EDIT
    const openEditModal = (visitor: Visitor) => {
        clearErrors();

        setEditingVisitor(visitor);

        setData({
            name: visitor.name ?? '',
            phone: visitor.phone ?? '',
            address: visitor.address ?? '',
            visitor_type: visitor.visitor_type ?? 'perorangan',
            company: visitor.company ?? '',
            purpose: visitor.purpose ?? '',
            office_id: String(visitor.office_id ?? visitor.office?.id ?? ''),
            use_custom_time: false,
            visit_date: getVisitDate(visitor.visited_at),
            visit_time: getVisitTime(visitor.visited_at),
            security_id: visitor.security_id
                ? String(visitor.security_id)
                : '',
        });
    };

    // TUTUP MODAL
    const closeEditModal = () => {
        if (processing) return;

        setEditingVisitor(null);
        reset();
        clearErrors();
    };

    // SIMPAN PERUBAHAN
    const submitEdit = (event: FormEvent) => {
        event.preventDefault();

        if (!editingVisitor) return;

        put(`/visitors/${editingVisitor.id}`, {
            preserveScroll: true,

            onSuccess: () => {
                setEditingVisitor(null);
                reset();
                clearErrors();
            },
        });
    };

    // HAPUS PENGUNJUNG
    const deleteVisitor = (visitor: Visitor) => {
        const confirmed = window.confirm(
            `Apakah Anda yakin ingin menghapus data pengunjung ${visitor.name}?`,
        );

        if (!confirmed) return;

        router.delete(`/visitors/${visitor.id}`, {
            preserveScroll: true,
        });
    };

    // PENCARIAN
    const filteredVisitors = visitors.filter((visitor) => {
        const keyword = search.toLowerCase();

        return (
            (visitor.name ?? '').toLowerCase().includes(keyword) ||
            (visitor.phone ?? '').toLowerCase().includes(keyword) ||
            (visitor.company ?? '').toLowerCase().includes(keyword) ||
            (visitor.address ?? '').toLowerCase().includes(keyword) ||
            (visitor.purpose ?? '').toLowerCase().includes(keyword) ||
            (visitor.receptionist?.name ?? '').toLowerCase().includes(keyword) ||
            (visitor.office?.name ?? '').toLowerCase().includes(keyword) ||
            (visitor.security?.name ?? '').toLowerCase().includes(keyword)
        );
    });

    // RINGKASAN
    const companyTotal = visitors.filter(
        (visitor) => visitor.visitor_type === 'perusahaan',
    ).length;

    const individualTotal = visitors.filter(
        (visitor) => visitor.visitor_type === 'perorangan',
    ).length;

    const periodLabel =
        periods.find((item) => item.value === period)?.label ?? 'Semua Data';

    // URL EXPORT PDF
    const exportUrl = () => {
        const params = new URLSearchParams();

        params.set('period', selectedPeriod);

        if (selectedPeriod === 'custom') {
            params.set('start_date', customStart);
            params.set('end_date', customEnd);
        }

        if (selectedOfficeId) {
            params.set('office_id', String(selectedOfficeId));
        }

        return `/history/pdf?${params.toString()}`;
    };

    return (
        <>
            <Head title="History Pengunjung - ITN" />

            <div className="space-y-6 p-4 sm:p-6 lg:p-8">

                {/* HEADER */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <CalendarDays className="size-6" />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-foreground">
                                History Pengunjung
                            </h1>

                            <p className="text-sm text-muted-foreground">
                                Riwayat seluruh kunjungan PT Indonesia Trans Network
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Link
                            href="/visitors"
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
                        >
                            <Users className="size-4" />
                            Input Tamu
                        </Link>

                        <a
                            href={exportUrl()}
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-accent"
                        >
                            <Download className="size-4" />
                            Export PDF
                        </a>
                    </div>
                </div>

                {/* SUCCESS MESSAGE */}
                {flash?.success && (
                    <div className="rounded-xl border border-green-500/30 bg-green-500/10 px-5 py-4 text-sm font-medium text-green-600 dark:text-green-400">
                        {flash.success}
                    </div>
                )}

                {/* SUMMARY */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-muted-foreground">
                                Total Pengunjung
                            </p>

                            <div className="rounded-lg bg-primary/10 p-2 text-primary">
                                <Users className="size-5" />
                            </div>
                        </div>

                        <p className="mt-3 text-3xl font-bold text-foreground">
                            {totalVisitors.toLocaleString('id-ID')}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Periode: {periodLabel}
                        </p>
                    </div>

                    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-muted-foreground">
                                Pengunjung Perusahaan
                            </p>

                            <div className="rounded-lg bg-blue-500/10 p-2 text-blue-600 dark:text-blue-400">
                                <Building2 className="size-5" />
                            </div>
                        </div>

                        <p className="mt-3 text-3xl font-bold text-foreground">
                            {companyTotal.toLocaleString('id-ID')}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Kunjungan dari perusahaan
                        </p>
                    </div>

                    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-muted-foreground">
                                Pengunjung Perorangan
                            </p>

                            <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-600 dark:text-emerald-400">
                                <UserRound className="size-5" />
                            </div>
                        </div>

                        <p className="mt-3 text-3xl font-bold text-foreground">
                            {individualTotal.toLocaleString('id-ID')}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Kunjungan perorangan
                        </p>
                    </div>
                </div>

                {/* FILTER */}
                <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
                    <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="font-semibold text-foreground">
                                Filter Riwayat
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                Pilih periode dan kantor yang ingin ditampilkan.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={resetFilter}
                            className="inline-flex items-center gap-2 self-start rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground"
                        >
                            <RotateCcw className="size-4" />
                            Reset Filter
                        </button>
                    </div>

                    {/* FILTER PERIODE */}
                    <div className="flex flex-wrap gap-2">
                        {periods.map((item) => (
                            <button
                                key={item.value}
                                type="button"
                                onClick={() => applyPeriod(item.value)}
                                className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                                    selectedPeriod === item.value
                                        ? 'border-primary bg-primary text-primary-foreground'
                                        : 'border-border bg-background text-foreground hover:bg-accent'
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>

                    {/* FILTER TANGGAL CUSTOM */}
                    {selectedPeriod === 'custom' && (
                        <div className="mt-5 grid gap-3 border-t border-border pt-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                            <div>
                                <label className={labelClass}>
                                    Tanggal Awal
                                </label>

                                <input
                                    type="date"
                                    value={customStart}
                                    onChange={(event) =>
                                        setCustomStart(event.target.value)
                                    }
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Tanggal Akhir
                                </label>

                                <input
                                    type="date"
                                    value={customEnd}
                                    min={customStart || undefined}
                                    onChange={(event) =>
                                        setCustomEnd(event.target.value)
                                    }
                                    className={inputClass}
                                />
                            </div>

                            <button
                                type="button"
                                onClick={applyCustomDate}
                                disabled={!customStart || !customEnd}
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Search className="size-4" />
                                Terapkan
                            </button>
                        </div>
                    )}

                    {/* FILTER KANTOR */}
                    <div className="mt-5 border-t border-border pt-5">
                        <label className={labelClass}>
                            Filter Kantor
                        </label>

                        <select
                            value={selectedOfficeId ? String(selectedOfficeId) : ''}
                            onChange={(event) => {
                                router.get(
                                    '/history',
                                    {
                                        period: selectedPeriod,
                                        start_date: selectedPeriod === 'custom' ? customStart : undefined,
                                        end_date: selectedPeriod === 'custom' ? customEnd : undefined,
                                        office_id: event.target.value || undefined,
                                    },
                                    {
                                        preserveState: true,
                                        preserveScroll: true,
                                        replace: true,
                                    },
                                );
                            }}
                            className={inputClass}
                        >
                            <option value="">
                                Semua Kantor
                            </option>

                            {offices.map((office) => (
                                <option key={office.id} value={String(office.id)}>
                                    {office.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {period === 'custom' && startDate && endDate && (
                        <p className="mt-4 text-sm text-muted-foreground">
                            Menampilkan data dari{' '}
                            <span className="font-semibold text-foreground">
                                {formatDate(startDate)}
                            </span>{' '}
                            sampai{' '}
                            <span className="font-semibold text-foreground">
                                {formatDate(endDate)}
                            </span>
                        </p>
                    )}
                </section>

                {/* TABLE */}
                <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                    <div className="flex flex-col justify-between gap-3 border-b border-border p-5 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="font-semibold text-foreground">
                                Daftar Pengunjung
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                {filteredVisitors.length.toLocaleString('id-ID')} data ditampilkan
                            </p>
                        </div>

                        <div className="relative w-full sm:max-w-xs">
                            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                            <input
                                type="text"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Cari nama, perusahaan, tujuan..."
                                className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1400px] text-left text-sm">
                            <thead className="bg-muted/60 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                <tr>
                                    <th className="px-5 py-4">No.</th>
                                    <th className="px-5 py-4">Nama Pengunjung</th>
                                    <th className="px-5 py-4">Telepon</th>
                                    <th className="px-5 py-4">Kantor</th>
                                    <th className="px-5 py-4">Jenis</th>
                                    <th className="px-5 py-4">Perusahaan</th>
                                    <th className="px-5 py-4">Alamat</th>
                                    <th className="px-5 py-4">Tujuan</th>
                                    <th className="px-5 py-4">Waktu Kunjungan</th>
                                    <th className="px-5 py-4">Security</th>
                                    <th className="px-5 py-4">Receptionist</th>
                                    <th className="px-5 py-4 text-center">Aksi</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-border">
                                {filteredVisitors.map((visitor, index) => (
                                    <tr
                                        key={visitor.id}
                                        className="transition hover:bg-muted/40"
                                    >
                                        <td className="px-5 py-4 text-muted-foreground">
                                            {index + 1}
                                        </td>

                                        <td className="px-5 py-4 font-semibold text-foreground">
                                            {visitor.name}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                                            {visitor.phone || '-'}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                                                {visitor.office?.name ?? '-'}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                    visitor.visitor_type === 'perusahaan'
                                                        ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                                                        : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                                }`}
                                            >
                                                {visitor.visitor_type === 'perusahaan'
                                                    ? 'Perusahaan'
                                                    : 'Perorangan'}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-foreground">
                                            {visitor.company || '-'}
                                        </td>

                                        <td className="max-w-xs whitespace-normal px-5 py-4 text-muted-foreground">
                                            {visitor.address}
                                        </td>

                                        <td className="max-w-xs whitespace-normal px-5 py-4 text-muted-foreground">
                                            {visitor.purpose}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                                            {formatDateTime(visitor.visited_at)}
                                        </td>

                                        <td className="px-5 py-4 text-muted-foreground">
                                            {visitor.security?.name ?? '-'}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
                                                {visitor.receptionist?.name ?? '-'}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditModal(visitor)}
                                                    className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground transition hover:border-primary hover:bg-primary/5 hover:text-primary"
                                                >
                                                    <Pencil className="size-3.5" />
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => deleteVisitor(visitor)}
                                                    className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-background px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-500/10"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                    Hapus
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {filteredVisitors.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={12}
                                            className="px-5 py-16 text-center"
                                        >
                                            <div className="flex flex-col items-center gap-3">
                                                <div className="rounded-full bg-muted p-4 text-muted-foreground">
                                                    <FileText className="size-7" />
                                                </div>

                                                <div>
                                                    <p className="font-semibold text-foreground">
                                                        Tidak ada data pengunjung
                                                    </p>

                                                    <p className="mt-1 text-sm text-muted-foreground">
                                                        Tidak ditemukan data yang sesuai dengan filter atau pencarian.
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="border-t border-border px-5 py-4 text-xs text-muted-foreground">
                        Menampilkan {filteredVisitors.length} dari {totalVisitors} data pengunjung.
                    </div>
                </section>
            </div>

            {/* MODAL EDIT */}
            {editingVisitor && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm">
                    <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">

                        {/* HEADER MODAL */}
                        <div className="flex items-center justify-between border-b border-border px-6 py-5">
                            <div>
                                <h2 className="text-lg font-bold text-foreground">
                                    Edit Data Pengunjung
                                </h2>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Perbarui informasi pengunjung.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeEditModal}
                                disabled={processing}
                                className="rounded-lg p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground disabled:opacity-50"
                            >
                                <X className="size-5" />
                            </button>
                        </div>

                        {/* FORM EDIT */}
                        <form onSubmit={submitEdit}>
                            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-6">

                                {/* PILIH KANTOR */}
                                <div>
                                    <label className={labelClass}>
                                        Kantor Tujuan <span className="text-red-500">*</span>
                                    </label>

                                    <select
                                        value={data.office_id}
                                        onChange={(event) => {
                                            const officeId = event.target.value;

                                            setData((current) => ({
                                                ...current,
                                                office_id: officeId,
                                                security_id: '',
                                            }));
                                        }}
                                        className={inputClass}
                                        required
                                    >
                                        <option value="">
                                            Pilih kantor
                                        </option>

                                        {offices.map((office) => (
                                            <option
                                                key={office.id}
                                                value={String(office.id)}
                                            >
                                                {office.name}
                                            </option>
                                        ))}
                                    </select>

                                    {errors.office_id && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {errors.office_id}
                                        </p>
                                    )}
                                </div>

                                {/* INFORMASI KANTOR */}
                                <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 p-4">
                                    <div>
                                        <p className="text-xs font-medium text-muted-foreground">
                                            Kantor yang dipilih
                                        </p>

                                        <p className="mt-1 font-semibold text-foreground">
                                            {selectedOffice?.name ?? '-'}
                                        </p>
                                    </div>

                                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                                        {selectedOffice?.code ?? '-'}
                                    </span>
                                </div>

                                {/* DATA PENGUNJUNG */}
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-foreground">
                                        Informasi Pengunjung
                                    </h3>

                                    <div>
                                        <label className={labelClass}>
                                            Nama Pengunjung
                                        </label>

                                        <input
                                            type="text"
                                            value={data.name}
                                            onChange={(event) =>
                                                setData('name', event.target.value)
                                            }
                                            className={inputClass}
                                            required
                                        />

                                        {errors.name && (
                                            <p className="mt-1 text-xs text-red-500">
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className={labelClass}>
                                            Nomor Telepon
                                        </label>

                                        <input
                                            type="text"
                                            value={data.phone}
                                            onChange={(event) =>
                                                setData('phone', event.target.value)
                                            }
                                            className={inputClass}
                                            required
                                        />

                                        {errors.phone && (
                                            <p className="mt-1 text-xs text-red-500">
                                                {errors.phone}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className={labelClass}>
                                            Alamat
                                        </label>

                                        <textarea
                                            value={data.address}
                                            onChange={(event) =>
                                                setData('address', event.target.value)
                                            }
                                            rows={3}
                                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                                            required
                                        />

                                        {errors.address && (
                                            <p className="mt-1 text-xs text-red-500">
                                                {errors.address}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className={labelClass}>
                                            Jenis Pengunjung
                                        </label>

                                        <select
                                            value={data.visitor_type}
                                            onChange={(event) => {
                                                const visitorType = event.target.value as
                                                    | 'perusahaan'
                                                    | 'perorangan';

                                                setData((current) => ({
                                                    ...current,
                                                    visitor_type: visitorType,
                                                    company:
                                                        visitorType === 'perorangan'
                                                            ? ''
                                                            : current.company,
                                                }));
                                            }}
                                            className={inputClass}
                                            required
                                        >
                                            <option value="perorangan">
                                                Perorangan
                                            </option>

                                            <option value="perusahaan">
                                                Perusahaan
                                            </option>
                                        </select>

                                        {errors.visitor_type && (
                                            <p className="mt-1 text-xs text-red-500">
                                                {errors.visitor_type}
                                            </p>
                                        )}
                                    </div>

                                    {data.visitor_type === 'perusahaan' && (
                                        <div>
                                            <label className={labelClass}>
                                                Nama Perusahaan
                                            </label>

                                            <input
                                                type="text"
                                                value={data.company}
                                                onChange={(event) =>
                                                    setData('company', event.target.value)
                                                }
                                                className={inputClass}
                                                required
                                            />

                                            {errors.company && (
                                                <p className="mt-1 text-xs text-red-500">
                                                    {errors.company}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    <div>
                                        <label className={labelClass}>
                                            Tujuan Kunjungan
                                        </label>

                                        <textarea
                                            value={data.purpose}
                                            onChange={(event) =>
                                                setData('purpose', event.target.value)
                                            }
                                            rows={3}
                                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                                            required
                                        />

                                        {errors.purpose && (
                                            <p className="mt-1 text-xs text-red-500">
                                                {errors.purpose}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* INFORMASI WAKTU */}
                                <div className="space-y-4 border-t border-border pt-5">
                                    <div className="flex items-center gap-2">
                                        <Clock className="size-4 text-primary" />

                                        <h3 className="text-sm font-semibold text-foreground">
                                            Waktu Kunjungan
                                        </h3>
                                    </div>

                                    {/* WAKTU TERSIMPAN */}
                                    <div className="rounded-xl border border-border bg-muted/40 p-4">
                                        <p className="text-xs font-medium text-muted-foreground">
                                            Waktu kunjungan yang tersimpan
                                        </p>

                                        <p className="mt-1 text-sm font-semibold text-foreground">
                                            {formatDateTime(editingVisitor.visited_at)}
                                        </p>
                                    </div>

                                    {/* PILIHAN CUSTOM */}
                                    <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-background p-4">
                                        <input
                                            type="checkbox"
                                            checked={data.use_custom_time}
                                            onChange={(event) => {
                                                setData(
                                                    'use_custom_time',
                                                    event.target.checked,
                                                );

                                                if (event.target.checked) {
                                                    setData((current) => ({
                                                        ...current,
                                                        visit_date: getVisitDate(editingVisitor.visited_at),
                                                        visit_time: getVisitTime(editingVisitor.visited_at),
                                                    }));
                                                }
                                            }}
                                            className="mt-0.5 size-4 rounded border-input text-primary"
                                        />

                                        <div>
                                            <p className="text-sm font-semibold text-foreground">
                                                Ubah tanggal dan waktu kunjungan
                                            </p>

                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Aktifkan jika ingin mengganti tanggal atau jam kunjungan yang tersimpan.
                                            </p>
                                        </div>
                                    </label>

                                    {data.use_custom_time && (
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div>
                                                <label className={labelClass}>
                                                    Tanggal Kunjungan
                                                </label>

                                                <div className="relative">
                                                    <CalendarDays className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                                                    <input
                                                        type="date"
                                                        value={data.visit_date}
                                                        onChange={(event) =>
                                                            setData('visit_date', event.target.value)
                                                        }
                                                        className={`${inputClass} pl-10`}
                                                        required
                                                    />
                                                </div>

                                                {errors.visit_date && (
                                                    <p className="mt-1 text-xs text-red-500">
                                                        {errors.visit_date}
                                                    </p>
                                                )}
                                            </div>

                                            <div>
                                                <label className={labelClass}>
                                                    Jam Kunjungan
                                                </label>

                                                <div className="relative">
                                                    <Clock className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                                                    <input
                                                        type="time"
                                                        value={data.visit_time}
                                                        onChange={(event) =>
                                                            setData('visit_time', event.target.value)
                                                        }
                                                        className={`${inputClass} pl-10`}
                                                        required
                                                    />
                                                </div>

                                                {errors.visit_time && (
                                                    <p className="mt-1 text-xs text-red-500">
                                                        {errors.visit_time}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* SECURITY MOROTAI */}
                                {isMorotai && (
                                    <div className="space-y-4 border-t border-border pt-5">
                                        <div className="flex items-center gap-2">
                                            <Shield className="size-4 text-primary" />

                                            <h3 className="text-sm font-semibold text-foreground">
                                                Informasi Security Morotai
                                            </h3>
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Security yang Bertugas
                                            </label>

                                            <select
                                                value={data.security_id}
                                                onChange={(event) =>
                                                    setData('security_id', event.target.value)
                                                }
                                                className={inputClass}
                                                required
                                            >
                                                <option value="">
                                                    Pilih Security
                                                </option>

                                                {securityPersonnel
                                                    .filter((security) => {
                                                        return (
                                                            security.office_id === Number(data.office_id) ||
                                                            security.id === editingVisitor.security_id
                                                        );
                                                    })
                                                    .map((security) => (
                                                        <option
                                                            key={security.id}
                                                            value={String(security.id)}
                                                        >
                                                            {security.name}
                                                        </option>
                                                    ))}
                                            </select>

                                            {errors.security_id && (
                                                <p className="mt-1 text-xs text-red-500">
                                                    {errors.security_id}
                                                </p>
                                            )}

                                            {securityPersonnel.length === 0 && (
                                                <p className="mt-1 text-xs text-amber-600">
                                                    Belum ada security aktif yang terdaftar.
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* INFORMASI KIMAJA */}
                                {selectedOffice?.code === 'KIMAJA' && (
                                    <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-sm text-blue-700 dark:text-blue-300">
                                        Kantor Kimaja tidak memerlukan data security. Waktu kunjungan lama akan tetap digunakan kecuali Anda memilih untuk mengubahnya.
                                    </div>
                                )}
                            </div>

                            {/* FOOTER MODAL */}
                            <div className="flex flex-col-reverse gap-2 border-t border-border bg-muted/30 px-6 py-4 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeEditModal}
                                    disabled={processing}
                                    className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-5 text-sm font-semibold text-foreground transition hover:bg-accent disabled:opacity-50"
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    disabled={processing || !selectedOffice}
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Save className="size-4" />

                                    {processing
                                        ? 'Menyimpan...'
                                        : 'Simpan Perubahan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
