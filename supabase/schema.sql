create table if not exists peserta (
  id uuid primary key default gen_random_uuid(),
  nama_lengkap text not null,
  asal_sma text not null,
  kode_akses text not null,
  dibuat_pada timestamptz default now()
);

create table if not exists sesi_ujian (
  id uuid primary key default gen_random_uuid(),
  peserta_id uuid references peserta(id) on delete cascade,
  paket_id text not null default 'to-1',
  subtes_aktif int not null default 1,
  status_subtes jsonb not null default '{"1":"aktif","2":"terkunci","3":"terkunci","4":"terkunci","5":"terkunci","6":"terkunci","7":"terkunci"}'::jsonb,
  jawaban_peserta jsonb not null default '{}'::jsonb,
  ragu_ragu jsonb not null default '{}'::jsonb,
  waktu_mulai_subtes timestamptz,
  jumlah_keluar_tab int not null default 0,
  status_ujian text not null default 'berlangsung',
  diperbarui_pada timestamptz default now()
);

create table if not exists hasil_ujian (
  id uuid primary key default gen_random_uuid(),
  sesi_id uuid unique references sesi_ujian(id) on delete cascade,
  peserta_id uuid references peserta(id) on delete cascade,
  skor_akhir numeric(6,2) not null,
  rincian_skor_subtes jsonb not null,
  jumlah_benar_total int not null,
  status_sinkron_sheets boolean default false,
  selesai_pada timestamptz default now()
);
