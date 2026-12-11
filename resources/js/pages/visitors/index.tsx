
import { Head, useForm, Link, router } from '@inertiajs/react';
import { useEffect, type FormEvent } from 'react';
import {
    UserPlus,
    Users,
    Building2,
    UserRound,
    ClipboardList,
    CheckCircle2,
    CalendarDays,
    Clock,
    Phone,
    Shield,
    Pencil,
    Trash2,
} from 'lucide-react';

interface Office {
    id: number;
    name: string;
    code: string;
}

interface SecurityPersonnel {
    id: number;
    office_id: number;
    name: string;
}

interface Visitor {
    id: number;
    name: string;
    phone: string | null;
    address: string;
    visitor_type: string;
    company: string | null;
    purpose: string;
    visited_at: string;
    office: Office | null;
    security: SecurityPersonnel | null;
    receptionist: {
        name: string;
    } | null;
}

interface Props {
    visitors: {
        data: Visitor[];
        current_page: number;
        last_page: number;
        links: {
            url: string | null;
            label: string;
            active: boolean;
        }[];
    };
    offices: Office[];
    securityPersonnel: SecurityPersonnel[];
    flash?: {
        success?: string;
    };
}

export default function VisitorIndex({
    visitors,
    offices,
    securityPersonnel,
    flash,
}: Props) {
    const {
        data,
        setData,
        post,
        processing,
        errors,
        reset,
    } = useForm({
        office_id: '',
        name: '',
        phone: '',
        address: '',
        visitor_type: 'perorangan',
        company: '',
        purpose: '',
        use_custom_time: false,
        visit_date: '',
        visit_time: '',
        security_id: '',
    });

    const selectedOffice = offices.find(
        (office) => String(office.id) === data.office_id,
    );

    const isMorotai = selectedOffice?.code === 'MOROTAI';

    // WAKTU OTOMATIS WIB
    const currentDateTime = new Date().toLocaleString('id-ID', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Jakarta',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();

        post('/visitors', {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'Asia/Jakarta',
        }) + ' WIB';
    };

    const inputClass =
        'w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20';

    const renderError = (field: keyof typeof errors) => {
        const message = errors[field];

        if (!message) return null;

        return (
            <p className="mt-1.5 text-xs text-red-500">
                {message}
            </p>
        );
    };

    const getOfficeBadgeClass = (code: string) => {
        switch (code) {
            case 'KIMAJA':
                return 'bg-blue-500/10 text-blue-600 dark:text-blue-400';
            case 'MOROTAI':
                return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
            default:
                return 'bg-muted text-muted-foreground';
        }
    };

    const getVisitorTypeBadgeClass = (type: string) => {
        return type === 'perusahaan'
            ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
            : 'bg-orange-500/10 text-orange-600 dark:text-orange-400';
    };

    const deleteVisitor = (visitor: Visitor) => {
        const confirmed = window.confirm(
            `Apakah Anda yakin ingin menghapus data pengunjung ${visitor.name}?`,
        );

        if (!confirmed) return;

        router.delete(`/visitors/${visitor.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Input Buku Tamu" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">

                {/* HEADER */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-1 flex items-center gap-2 text-sm text-muted-foreground">
                            <UserPlus className="size-4" />
                            Digital Guest Book ITN
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight">
                            Input Buku Tamu
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Catat informasi pengunjung PT Indonesia Trans Network.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 rounded-lg border bg-card px-4 py-2.5 text-sm text-muted-foreground">
                        <CalendarDays className="size-4" />
                        {new Date().toLocaleDateString('id-ID', {
                            weekday: 'long',
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric',
                            timeZone: 'Asia/Jakarta',
                        })}
                    </div>
                </div>

                {/* SUCCESS MESSAGE */}
                {flash?.success && (
                    <div className="flex items-center gap-3 rounded-xl border border-green-500/30 bg-green-500/10 px-5 py-4 text-sm font-medium text-green-600 dark:text-green-400">
                        <CheckCircle2 className="size-5 shrink-0" />
                        {flash.success}
                    </div>
                )}

                {/* FORM INPUT */}
                <section className="rounded-xl border bg-card shadow-sm">

                    <div className="flex items-center gap-3 border-b px-5 py-5 md:px-6">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <UserPlus className="size-5" />
                        </div>

                        <div>
                            <h2 className="font-semibold">
                                Tambah Data Pengunjung
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Pilih kantor terlebih dahulu, kemudian lengkapi data pengunjung.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={submit} className="space-y-6 p-5 md:p-6">

                        {/* PILIH KANTOR */}
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Kantor Tujuan <span className="text-red-500">*</span>
                            </label>

                            <div className="grid gap-3 sm:grid-cols-2">
                                {offices.map((office) => {
                                    const selected =
                                        data.office_id === String(office.id);

                                    return (
                                        <button
                                            key={office.id}
                                            type="button"
                                            onClick={() => {
                                                setData((current) => ({
                                                    ...current,
                                                    office_id: String(office.id),
                                                    use_custom_time: false,
                                                    visit_date: '',
                                                    visit_time: '',
                                                    security_id: '',
                                                }));
                                            }}
                                            className={`flex items-center gap-3 rounded-lg border p-4 text-left transition ${
                                                selected
                                                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                                    : 'border-input hover:bg-muted/50'
                                            }`}
                                        >
                                            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                                <Building2 className="size-5" />
                                            </div>

                                            <div>
                                                <p className="text-sm font-semibold">
                                                    {office.name}
                                                </p>
                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                    {office.code}
                                                </p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            {renderError('office_id')}
                        </div>

                        {/* FORM MUNCUL SETELAH PILIH KANTOR */}
                        {selectedOffice && (
                            <>
                                <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
                                    <p className="text-sm font-semibold text-primary">
                                        Form {selectedOffice.name}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Lengkapi informasi pengunjung di bawah ini.
                                    </p>
                                </div>

                                {/* NAMA DAN TELEPON */}
                                <div className="grid gap-5 md:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-sm font-medium">
                                            Nama Lengkap <span className="text-red-500">*</span>
                                        </label>

                                        <input
                                            type="text"
                                            value={data.name}
                                            onChange={(e) =>
                                                setData('name', e.target.value)
                                            }
                                            placeholder="Masukkan nama pengunjung"
                                            className={inputClass}
                                        />

                                        {renderError('name')}
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium">
                                            Nomor Telepon <span className="text-red-500">*</span>
                                        </label>

                                        <div className="relative">
                                            <Phone className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                                            <input
                                                type="tel"
                                                value={data.phone}
                                                onChange={(e) =>
                                                    setData('phone', e.target.value)
                                                }
                                                placeholder="Contoh: 081234567890"
                                                className={`${inputClass} pl-10`}
                                            />
                                        </div>

                                        {renderError('phone')}
                                    </div>
                                </div>

                                {/* ALAMAT */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Alamat <span className="text-red-500">*</span>
                                    </label>

                                    <input
                                        type="text"
                                        value={data.address}
                                        onChange={(e) =>
                                            setData('address', e.target.value)
                                        }
                                        placeholder="Masukkan alamat pengunjung"
                                        className={inputClass}
                                    />

                                    {renderError('address')}
                                </div>

                                {/* JENIS PENGUNJUNG */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Jenis Pengunjung <span className="text-red-500">*</span>
                                    </label>

                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setData((current) => ({
                                                    ...current,
                                                    visitor_type: 'perorangan',
                                                    company: '',
                                                }));
                                            }}
                                            className={`flex items-center gap-3 rounded-lg border p-4 text-left transition ${
                                                data.visitor_type === 'perorangan'
                                                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                                    : 'border-input hover:bg-muted/50'
                                            }`}
                                        >
                                            <div className="flex size-10 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500">
                                                <UserRound className="size-5" />
                                            </div>

                                            <div>
                                                <p className="text-sm font-semibold">
                                                    Perorangan
                                                </p>
                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                    Pengunjung individu
                                                </p>
                                            </div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setData('visitor_type', 'perusahaan')
                                            }
                                            className={`flex items-center gap-3 rounded-lg border p-4 text-left transition ${
                                                data.visitor_type === 'perusahaan'
                                                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                                    : 'border-input hover:bg-muted/50'
                                            }`}
                                        >
                                            <div className="flex size-10 items-center justify-center rounded-lg bg-purple-500/10 text-purple-500">
                                                <Building2 className="size-5" />
                                            </div>

                                            <div>
                                                <p className="text-sm font-semibold">
                                                    Perusahaan
                                                </p>
                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                    Perwakilan perusahaan
                                                </p>
                                            </div>
                                        </button>
                                    </div>

                                    {renderError('visitor_type')}
                                </div>

                                {/* NAMA PERUSAHAAN */}
                                {data.visitor_type === 'perusahaan' && (
                                    <div>
                                        <label className="mb-2 block text-sm font-medium">
                                            Nama Perusahaan <span className="text-red-500">*</span>
                                        </label>

                                        <input
                                            type="text"
                                            value={data.company}
                                            onChange={(e) =>
                                                setData('company', e.target.value)
                                            }
                                            placeholder="Masukkan nama perusahaan"
                                            className={inputClass}
                                        />

                                        {renderError('company')}
                                    </div>
                                )}

                                {/* TUJUAN KUNJUNGAN */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Tujuan Kunjungan <span className="text-red-500">*</span>
                                    </label>

                                    <textarea
                                        value={data.purpose}
                                        onChange={(e) =>
                                            setData('purpose', e.target.value)
                                        }
                                        placeholder="Tuliskan tujuan kunjungan"
                                        rows={4}
                                        className={`${inputClass} resize-y`}
                                    />

                                    {renderError('purpose')}
                                </div>

                                {/* WAKTU KUNJUNGAN */}
                                <div className="space-y-4 rounded-xl border border-primary/20 bg-primary/5 p-5">
                                    <div>
                                        <div className="flex items-center gap-2 font-semibold">
                                            <Clock className="size-5 text-primary" />
                                            Waktu Kunjungan
                                        </div>

                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Secara default waktu menggunakan waktu saat data disimpan.
                                        </p>
                                    </div>

                                    {/* WAKTU OTOMATIS */}
                                    <div className="rounded-lg border bg-background p-4">
                                        <div className="flex items-center justify-between gap-3">
                                            <div>
                                                <p className="text-xs text-muted-foreground">
                                                    Waktu otomatis (WIB)
                                                </p>
                                                <p className="mt-1 text-sm font-semibold">
                                                    {currentDateTime}
                                                </p>
                                            </div>

                                            <CheckCircle2 className="size-5 shrink-0 text-green-600" />
                                        </div>
                                    </div>

                                    {/* CUSTOM TIME */}
                                    <label className="flex cursor-pointer items-center gap-3 rounded-lg border bg-background p-4">
                                        <input
                                            type="checkbox"
                                            checked={data.use_custom_time}
                                            onChange={(e) => {
                                                setData(
                                                    'use_custom_time',
                                                    e.target.checked,
                                                );

                                                if (!e.target.checked) {
                                                    setData((current) => ({
                                                        ...current,
                                                        visit_date: '',
                                                        visit_time: '',
                                                    }));
                                                }
                                            }}
                                            className="size-4 rounded border-input text-primary"
                                        />

                                        <div>
                                            <p className="text-sm font-semibold">
                                                Gunakan waktu custom
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                Pilih jika data kunjungan baru dimasukkan belakangan.
                                            </p>
                                        </div>
                                    </label>

                                    {data.use_custom_time && (
                                        <div className="grid gap-5 md:grid-cols-2">
                                            <div>
                                                <label className="mb-2 block text-sm font-medium">
                                                    Tanggal Kunjungan <span className="text-red-500">*</span>
                                                </label>

                                                <div className="relative">
                                                    <CalendarDays className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                                                    <input
                                                        type="date"
                                                        value={data.visit_date}
                                                        onChange={(e) =>
                                                            setData('visit_date', e.target.value)
                                                        }
                                                        className={`${inputClass} pl-10`}
                                                        required
                                                    />
                                                </div>

                                                {renderError('visit_date')}
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-sm font-medium">
                                                    Jam Kunjungan <span className="text-red-500">*</span>
                                                </label>

                                                <div className="relative">
                                                    <Clock className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                                                    <input
                                                        type="time"
                                                        value={data.visit_time}
                                                        onChange={(e) =>
                                                            setData('visit_time', e.target.value)
                                                        }
                                                        className={`${inputClass} pl-10`}
                                                        required
                                                    />
                                                </div>

                                                {renderError('visit_time')}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* SECURITY MOROTAI */}
                                {isMorotai && (
                                    <div className="space-y-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5">
                                        <div>
                                            <div className="flex items-center gap-2 font-semibold">
                                                <Shield className="size-5 text-emerald-600" />
                                                Informasi Security Morotai
                                            </div>

                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Pilih petugas security yang bertugas saat kunjungan.
                                            </p>
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-medium">
                                                Nama Security <span className="text-red-500">*</span>
                                            </label>

                                            <select
                                                value={data.security_id}
                                                onChange={(e) =>
                                                    setData('security_id', e.target.value)
                                                }
                                                className={inputClass}
                                                required
                                            >
                                                <option value="">
                                                    Pilih petugas security
                                                </option>

                                                {securityPersonnel.map((security) => (
                                                    <option
                                                        key={security.id}
                                                        value={String(security.id)}
                                                    >
                                                        {security.name}
                                                    </option>
                                                ))}
                                            </select>

                                            {renderError('security_id')}

                                            {securityPersonnel.length === 0 && (
                                                <p className="mt-2 text-xs text-amber-600">
                                                    Belum ada security aktif yang terdaftar.
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* FOOTER FORM */}
                                <div className="flex flex-col-reverse justify-between gap-4 border-t pt-5 sm:flex-row sm:items-center">
                                    <p className="text-xs text-muted-foreground">
                                        * Waktu dan tanggal dapat disesuaikan jika data dimasukkan terlambat.
                                    </p>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <UserPlus className="size-4" />
                                        {processing ? 'Menyimpan...' : 'Simpan Data Tamu'}
                                    </button>
                                </div>
                            </>
                        )}
                    </form>
                </section>

                {/* TABEL RIWAYAT */}
                <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="flex flex-col justify-between gap-3 border-b p-5 sm:flex-row sm:items-center md:px-6">
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <ClipboardList className="size-5" />
                            </div>

                            <div>
                                <h2 className="font-semibold">
                                    Riwayat Pengunjung
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Daftar kunjungan terbaru yang tercatat.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="rounded-lg bg-muted px-3 py-2 text-xs font-medium text-muted-foreground">
                                {visitors.data.length} data di halaman ini
                            </span>

                            <Link
                                href="/history"
                                className="rounded-lg border px-3 py-2 text-xs font-medium transition hover:bg-muted"
                            >
                                Lihat semua
                            </Link>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full whitespace-nowrap text-left text-sm">
                            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                                <tr>
                                    <th className="px-5 py-4 font-medium">No.</th>
                                    <th className="px-5 py-4 font-medium">Kantor</th>
                                    <th className="px-5 py-4 font-medium">Nama Pengunjung</th>
                                    <th className="px-5 py-4 font-medium">Telepon</th>
                                    <th className="px-5 py-4 font-medium">Jenis</th>
                                    <th className="px-5 py-4 font-medium">Perusahaan</th>
                                    <th className="px-5 py-4 font-medium">Tujuan</th>
                                    <th className="px-5 py-4 font-medium">Waktu</th>
                                    <th className="px-5 py-4 font-medium">Security</th>
                                    <th className="px-5 py-4 font-medium">Petugas Input</th>
                                    <th className="px-5 py-4 text-center font-medium">Aksi</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {visitors.data.map((visitor, index) => (
                                    <tr
                                        key={visitor.id}
                                        className="transition hover:bg-muted/30"
                                    >
                                        <td className="px-5 py-4 text-muted-foreground">
                                            {(visitors.current_page - 1) * 10 + index + 1}
                                        </td>

                                        <td className="px-5 py-4">
                                            {visitor.office ? (
                                                <span
                                                    className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${getOfficeBadgeClass(visitor.office.code)}`}
                                                >
                                                    {visitor.office.name}
                                                </span>
                                            ) : '-'}
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="font-medium">
                                                {visitor.name}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {visitor.address}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            {visitor.phone || '-'}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getVisitorTypeBadgeClass(visitor.visitor_type)}`}
                                            >
                                                {visitor.visitor_type === 'perusahaan'
                                                    ? 'Perusahaan'
                                                    : 'Perorangan'}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-muted-foreground">
                                            {visitor.company || '-'}
                                        </td>

                                        <td className="max-w-xs whitespace-normal px-5 py-4 text-muted-foreground">
                                            {visitor.purpose}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                                            {formatDate(visitor.visited_at)}
                                        </td>

                                        <td className="px-5 py-4 text-muted-foreground">
                                            {visitor.security?.name || '-'}
                                        </td>

                                        <td className="px-5 py-4 text-muted-foreground">
                                            {visitor.receptionist?.name || '-'}
                                        </td>

                                        {/* AKSI */}
                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-center gap-2">
                                                <Link
                                                    href={`/history?period=all&edit_id=${visitor.id}`}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 px-3 py-2 text-xs font-semibold text-primary transition hover:bg-primary/5"
                                                >
                                                    <Pencil className="size-3.5" />
                                                    Edit
                                                </Link>

                                                <button
                                                    type="button"
                                                    onClick={() => deleteVisitor(visitor)}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-500/10"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                    Hapus
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {visitors.data.length === 0 && (
                                    <tr>
                                        <td colSpan={11} className="px-5 py-16 text-center">
                                            <div className="flex flex-col items-center gap-3">
                                                <div className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                                    <Users className="size-7" />
                                                </div>

                                                <p className="font-semibold">
                                                    Belum ada data pengunjung
                                                </p>

                                                <p className="text-xs text-muted-foreground">
                                                    Data tamu yang dimasukkan akan muncul di sini.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* PAGINATION */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4">
                        <p className="text-xs text-muted-foreground">
                            Halaman {visitors.current_page} dari {visitors.last_page}
                        </p>

                        <div className="flex flex-wrap gap-2">
                            {visitors.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url || '#'}
                                    preserveScroll
                                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                                        link.active
                                            ? 'border-primary bg-primary text-primary-foreground'
                                            : 'border-input bg-background hover:bg-muted'
                                    } ${
                                        !link.url
                                            ? 'pointer-events-none opacity-40'
                                            : ''
                                    }`}
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </section>

                <footer className="py-2 text-center text-xs text-muted-foreground">
                    Digital Guest Book ITN © {new Date().getFullYear()}
                </footer>
            </div>
        </>
    );
}
