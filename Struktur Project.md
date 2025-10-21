# Rest Boilerplate Backend Typescript Knitto 

Repository ini digunakan untuk base dasar untuk pembuatan aplikasi backend, dan akan selalu di update sesuai kebutuhan yang ada di knitto.

---

## 📋 Daftar Isi
- [Struktur Project](#struktur-project)
- [Konvensi Penamaan](#konvensi-penamaan)
- [Penjelasan Detail Struktur](#penjelasan-detail-struktur)
- [Contoh Implementasi](#contoh-implementasi)
- [Core Knitto Package](#core-knitto-package)

---

## 📁 Struktur Project 

```
/ root directory
├─ database/                          # migration dan seeding database
│  └─ migrations/                     # file-file migration database
│
├─ src/                               # source code aplikasi
│  ├─ index.ts                        # entry point aplikasi
│  │
│  ├─ app/                            # folder jenis aplikasi yang dibuat
│  │  ├─ background/                  # aplikasi background (timer, scheduler, emitter)
│  │  │  ├─ [nama-background]/
│  │  │  │  ├─ [nama].handler.ts
│  │  │  │  └─ [nama].config.ts
│  │  │  └─ index.ts                  # konfigurasi background service
│  │  │
│  │  ├─ http/                        # aplikasi REST API
│  │  │  ├─ index.ts                  # konfigurasi server http & routing
│  │  │  │
│  │  │  ├─ [nama-domain]/            # domain atau modul fitur
│  │  │  │  ├─ [nama-fitur]/          # fitur spesifik dalam domain
│  │  │  │  │  ├─ [nama-fitur].controller.ts    # handler request/response
│  │  │  │  │  ├─ [nama-fitur].service.ts       # business logic (optional)
│  │  │  │  │  ├─ [nama-fitur].repo.ts          # data access layer (optional)
│  │  │  │  │  ├─ [nama-fitur].request.ts       # validasi input request
│  │  │  │  │  ├─ [nama-fitur].routes.ts        # definisi route endpoints
│  │  │  │  │  ├─ [nama-fitur].spec.ts          # unit test
│  │  │  │  │  └─ services/                     # sub-services (jika kompleks)
│  │  │  │  │     ├─ [sub-service-1].service.ts
│  │  │  │  │     └─ [sub-service-2].service.ts
│  │  │  │  │
│  │  │  │  └─ [sub-fitur]/           # nested fitur dalam domain
│  │  │  │     ├─ [sub-fitur].controller.ts
│  │  │  │     ├─ [sub-fitur].request.ts
│  │  │  │     └─ [sub-fitur].routes.ts
│  │  │  │
│  │  │  └─ middlewares/              # middleware khusus http
│  │  │     ├─ authorization.middleware.ts
│  │  │     └─ [nama-middleware].ts
│  │  │
│  │  ├─ messageBroker/               # aplikasi message broker
│  │  │  ├─ index.ts                  # konfigurasi message broker
│  │  │  ├─ publishers/               # publisher messages
│  │  │  │  └─ [nama].publisher.ts
│  │  │  └─ subscribers/              # subscriber/consumer messages
│  │  │     └─ [nama].subscriber.ts
│  │  │
│  │  └─ ws/                          # aplikasi websocket
│  │     ├─ index.ts                  # konfigurasi websocket server
│  │     └─ handlers/                 # event handlers
│  │        └─ [nama].handler.ts
│  │
│  ├─ libs/                           # library & utilities pendukung
│  │  ├─ config/                      # konfigurasi aplikasi
│  │  │  ├─ index.ts                  # export semua config
│  │  │  ├─ mysqlConnection.ts        # koneksi database
│  │  │  ├─ errorMessage.ts           # custom error messages
│  │  │  ├─ guestPathHttp.ts          # path yang tidak perlu auth
│  │  │  └─ gracefulShutdown.ts       # handler graceful shutdown
│  │  │
│  │  ├─ helpers/                     # helper functions general
│  │  │  ├─ formatDate.ts             # format tanggal
│  │  │  ├─ randomString.ts           # generate random string
│  │  │  ├─ delay.ts                  # delay/sleep function
│  │  │  └─ [nama-helper].ts
│  │  │
│  │  ├─ middlewares/                 # middleware global
│  │  │  ├─ basicPaginate.request.ts  # validasi pagination
│  │  │  ├─ idempotency-request.ts    # idempotency handling
│  │  │  └─ [nama-middleware].ts
│  │  │
│  │  └─ types/                       # type definitions global
│  │     ├─ Entities.d.ts             # entity types
│  │     ├─ express.d.ts              # express type extensions
│  │     └─ [nama-types].d.ts         # format: .d.ts
│  │
│  └─ shared/                         # shared business logic
│     └─ [nama-modul]/                # modul logic reusable
│        ├─ [nama-modul].service.ts   # business logic
│        ├─ [nama-modul].repo.ts      # data access
│        └─ [nama-modul].request.ts   # validasi
│
├─ storage/                           # penyimpanan file aplikasi
│  ├─ logs/                           # log files
│  │  ├─ http-logs-[date].log
│  │  └─ incoming-request-[date].log
│  └─ static/                         # file static
│     ├─ private/                     # hanya diakses oleh aplikasi
│     │  └─ images/
│     └─ public/                      # dapat diakses publik
│        └─ assets/
│
├─ tests/                             # test files terintegrasi
│  └─ integration/
│     └─ [nama-test].spec.ts
│
├─ .env                               # environment variables
├─ .env.example                       # template environment
├─ package.json                       # dependencies & scripts
├─ tsconfig.json                      # typescript configuration
├─ eslint.config.js                   # linting rules
├─ jest.config.js                     # testing configuration
└─ README.md                          # dokumentasi project
```

---

## 🔤 Konvensi Penamaan

### File & Folder
- **Folder & File**: Gunakan `kebab-case` untuk nama folder dan file
  ```
  ✅ cari-permintaan-chemical/
  ✅ pallet-mover.controller.ts
  ❌ CariPermintaanChemical/
  ❌ palletMover.controller.ts
  ```

### Struktur Penamaan File
Setiap fitur mengikuti pola penamaan konsisten:
```
[nama-fitur].controller.ts    # Handler HTTP request/response
[nama-fitur].service.ts       # Business logic (optional, jika kompleks)
[nama-fitur].repo.ts          # Database queries (optional, jika butuh)
[nama-fitur].request.ts       # Request validation schema
[nama-fitur].routes.ts        # Route definitions
[nama-fitur].spec.ts          # Unit tests
```

### Contoh Penamaan
```
✅ pemartaian-chemical.controller.ts
✅ user-state.service.ts
✅ stok-chemical.repo.ts
✅ validasi-scan.request.ts
```

---

## 📖 Penjelasan Detail Struktur

### 1. 📂 **database/**
Folder untuk database migration dan seeding berisi file-file SQL.

**Konvensi Penamaan File:**
- **Dari Product Backlog**: `PB-x.x.x.sql`
  - Format: `PB-[nomor-product-backlog].sql`
  - Contoh: `PB-1.2.3.sql`, `PB-2.1.0.sql`
  - x.x.x mewakili nomor product backlog

- **Dari Production Issue**: `[timestamp].sql`
  - Format: timestamp saat issue terjadi
  - Contoh: `20231015143000.sql`, `20240121090000.sql`
  - Format timestamp: `YYYYMMDDHHmmss`

### 2. 📂 **src/app/http/**
Folder utama untuk REST API endpoints

#### Organisasi Domain
Struktur HTTP menggunakan **domain-driven design**:
```
http/
├─ auth/                    # Domain authentication
├─ user-state/              # Domain user state
├─ pemartaian-chemical/     # Domain pemartaian chemical
│  ├─ pemartaian-pallet-kosong/
│  ├─ penyimpanan-kontainer/
│  └─ penyimpanan-pallet-ke-area-mesin/
└─ pindah-lokasi/           # Domain pindah lokasi
   ├─ kemasan/
   └─ pallet/
```

#### Layer Pattern per Fitur

**Controller Layer** (`*.controller.ts`)
- Handler untuk HTTP request dan response
- Validasi input menggunakan request validator
- Query SELECT langsung tanpa repository
- Memanggil service atau repository untuk write operations
- Format response ke client
```typescript
// Simple - Query SELECT langsung
export const listPermintaan: TRequestFunction = async (req) => {
  const result = await mysqlConnection.raw<any[]>(
    'SELECT * FROM vopr_cari_permintaan_chemical'
  );
  return { message: 'Success', data: result };
};

// Dengan Repository untuk write operations
export const createPermintaan: TRequestFunction = async (req) => {
  const data = req.body as TPermintaanValidation;
  const repo = new CariPermintaanChemicalRepo();
  await repo.insertCariPermintaanChemical(data);
  return { message: 'Data berhasil dibuat' };
};
```

**Service Layer** (`*.service.ts`) - **Optional**
- Business logic dan orkestrasi proses
- Query SELECT langsung di service (tanpa repository)
- Koordinasi antara multiple repositories untuk write operations
- Logic bisnis yang kompleks
- Digunakan ketika logic terlalu kompleks untuk controller
```typescript
export const processData = async (data: any) => {
  // Query SELECT langsung di service
  const [dataFromDb] = await mysqlConnection.raw<any[]>(
    'SELECT * FROM table_name WHERE id = ?',
    [data.id]
  );
  
  // Business logic
  const processed = { ...dataFromDb, calculated: dataFromDb.value * 2 };
  
  // Write operations menggunakan repository
  const repo = new NamaRepo();
  await repo.updateData(data.id, processed);
  
  return processed;
};
```

**Repository Layer** (`*.repo.ts`) - **Optional**
- Data access layer untuk mutasi data
- HANYA untuk query yang MENGUBAH data (INSERT, UPDATE, DELETE)
- Query SELECT yang reusable cukup di service saja
- Satu repo mencerminkan proses mutasi data dalam satu domain, BUKAN satu tabel
- Bisa berisi operasi ke multiple tables dalam satu proses bisnis
- WAJIB extend dari BaseRepository
- Class-based pattern, bukan instance

**Request Validation** (`*.request.ts`)
- Schema validasi input menggunakan Valibot
- Type definitions untuk request
```typescript
export const ScanPalletValidation = object({
  barcode_pallet: string(),
  no_permintaan: string()
});
```

**Routes** (`*.routes.ts`)
- Definisi endpoint dan HTTP methods
- Mapping route ke controller
- Middleware per route
```typescript
export default [
  {
    method: 'GET',
    path: '/api/cari-permintaan',
    handler: [listPermintaan]
  }
];
```

#### Sub-Services (Untuk Fitur Kompleks)
Jika fitur memiliki logic yang sangat kompleks, pecah ke dalam sub-services:
```
cari-permintaan-chemical/
├─ cari-permintaan-chemical.controller.ts
├─ cari-permintaan-chemical.repo.ts
├─ cari-permintaan-chemical.request.ts
├─ cari-permintaan-chemical.routes.ts
└─ services/
   ├─ cari-permintaan-chemical.service.ts
   └─ scan-pallet.service.ts
```

### 3. 📂 **src/shared/**
**Shared business logic yang reusable**

**Kriteria file di shared:**
- ✅ Logic yang digunakan di multiple domains
- ✅ Business logic yang tidak terikat pada endpoint tertentu
- ✅ Proses bisnis yang bersifat umum
- ❌ BUKAN untuk helpers/utilities umum (taruh di `libs/helpers`)

**Contoh yang tepat:**
```
shared/
├─ validasi-scan/               # Validasi scan dipakai di banyak fitur
│  ├─ validasi-scan.service.ts
│  └─ validasi-scan.request.ts
├─ user-state/                  # User state management global
│  ├─ user-state.service.ts
│  └─ user-state.repo.ts
└─ stok-chemical/               # Stok management dipakai di mana-mana
   └─ stok-chemical.repo.ts
```

### 4. 📂 **src/libs/**
**Library dan utilities pendukung aplikasi**

#### libs/config/
Konfigurasi aplikasi dan koneksi:
- `mysqlConnection.ts` - Koneksi database
- `errorMessage.ts` - Custom error messages
- `guestPathHttp.ts` - Path yang tidak perlu authentication
- `gracefulShutdown.ts` - Handler untuk shutdown aplikasi

#### libs/helpers/
Function-function utility yang bersifat general:
- `formatDate.ts` - Format tanggal
- `randomString.ts` - Generate random string
- `delay.ts` - Sleep/delay function
- Tidak boleh berisi business logic

#### libs/middlewares/
Middleware yang bersifat global:
- `authorization.middleware.ts` - Authentication & authorization
- `basicPaginate.request.ts` - Validasi pagination
- `idempotency-request.ts` - Idempotency handling

#### libs/types/
Type definitions global (format: `.d.ts`):
- `Entities.d.ts` - Database entity types
- `express.d.ts` - Express type extensions
- `listenerQueue.d.ts` - Message queue types

### 5. 📂 **src/app/background/**
Aplikasi yang berjalan di background:
- Timer/Scheduler (cron jobs)
- Event emitter
- Background workers
- Long-running processes

### 6. 📂 **src/app/messageBroker/**
Integrasi dengan message broker (RabbitMQ, Kafka, dll):
- **publishers/**: Publish messages ke queue
- **subscribers/**: Consume messages dari queue

### 7. 📂 **src/app/ws/**
Aplikasi WebSocket untuk real-time communication

### 8. 📂 **storage/**
Penyimpanan file aplikasi:
- **logs/**: Log files aplikasi
- **static/private/**: File yang hanya diakses aplikasi
- **static/public/**: File yang bisa diakses publik

### 9. 📂 **tests/**
Test files yang terintegrasi atau end-to-end testing

---

## 💡 Contoh Implementasi

### Contoh 1: Fitur Sederhana (Tanpa Service & Repo)
Untuk fitur yang sederhana, cukup gunakan controller langsung:
```
home/
├─ home.controller.ts
└─ home.routes.ts
```

### Contoh 2: Fitur dengan Business Logic
Untuk fitur dengan business logic, tambahkan service:
```
pengosongan-mesin/
├─ pengosongan-mesin.controller.ts
├─ pengosongan-mesin.service.ts      # Business logic
├─ pengosongan-mesin.request.ts
└─ pengosongan-mesin.routes.ts
```

### Contoh 3: Fitur dengan Data Access (Write Operations)
Untuk fitur yang butuh write operations reusable, tambahkan repo:
```
cari-permintaan-chemical/
├─ cari-permintaan-chemical.controller.ts
├─ cari-permintaan-chemical.repo.ts      # Write operations (INSERT/UPDATE/DELETE)
├─ cari-permintaan-chemical.request.ts
└─ cari-permintaan-chemical.routes.ts
```

**Contoh Repository (Domain-Driven, Multiple Tables):**
```typescript
// Repository mencerminkan proses mutasi data dalam domain
export default class CariPermintaanChemicalRepo extends BaseRepository {
  // Proses insert cari permintaan
  async insertCariPermintaanChemical(data: {...}) {
    const conn = this.getConnection();
    return await conn.raw('INSERT INTO opr_cari_permintaan_chemical...');
  }

  // Proses update progres (update multiple tables)
  async updateProgresDetailPermintaan(no_permintaan: string) {
    const conn = this.getConnection();
    
    // Update table detail_permintaan
    await conn.raw('UPDATE opr_detail_permintaan_chemical...');
    
    // Update table permintaan
    await conn.raw('UPDATE opr_permintaan_chemical...');
  }
}
```

### Contoh 4: Fitur Kompleks (Full Layer)
Untuk fitur yang sangat kompleks dengan multiple sub-logic:
```
cari-permintaan-chemical/
├─ cari-permintaan-chemical.controller.ts
├─ cari-permintaan-chemical.repo.ts
├─ cari-permintaan-chemical.request.ts
├─ cari-permintaan-chemical.routes.ts
└─ services/                              # Sub-services
   ├─ cari-permintaan-chemical.service.ts
   └─ scan-pallet.service.ts
```

### Contoh 5: Domain dengan Multiple Fitur
Organisasi nested untuk fitur yang saling berhubungan:
```
pemartaian-chemical/                      # Domain
├─ pemartaian-pallet-kosong/              # Sub-fitur 1
│  ├─ pemartaian-pallet-kosong.controller.ts
│  ├─ pemartaian-pallet-kosong.request.ts
│  └─ pemartaian-pallet-kosong.routes.ts
├─ penyimpanan-kontainer/                 # Sub-fitur 2
│  ├─ penyimpanan-kontainer.controller.ts
│  ├─ penyimpanan-kontainer.request.ts
│  └─ penyimpanan-kontainer.routes.ts
└─ penyimpanan-pallet-ke-area-mesin/      # Sub-fitur 3
   ├─ penyimpanan-pallet.controller.ts
   ├─ penyimpanan-pallet.request.ts
   └─ penyimpanan-pallet.routes.ts
```

### Contoh 6: Shared Logic Reusable
Logic yang digunakan di multiple domains:
```
shared/
└─ validasi-scan/
   ├─ validasi-scan.service.ts    # Logic validasi scan umum
   └─ validasi-scan.request.ts    # Schema validasi

# Digunakan di:
# - pemartaian-chemical/
# - pengosongan-mesin/
# - pindah-lokasi/
# - dll
```

### Contoh 7: Penggunaan Transaction dengan Multiple Repositories
Contoh real case dengan transaction:
```typescript
import CariPermintaanChemicalRepo from './cari-permintaan-chemical.repo';
import StokChemicalRepo from '@/shared/stok-chemical/stok-chemical.repo';
import mysqlConnection from '@/libs/config/mysqlConnection';

export const processScanPallet = async (data: any) => {
  const conn = mysqlConnection;
  
  try {
    // Start transaction
    await conn.raw('START TRANSACTION');
    
    // Instantiate repositories dengan connection yang sama
    const cariRepo = new CariPermintaanChemicalRepo(conn);
    const stokRepo = new StokChemicalRepo(conn);
    
    // Lock stok
    await stokRepo.lockStokChemical(data.id_stok_chemical);
    
    // Insert data cari permintaan
    await cariRepo.insertCariPermintaanChemical({
      no_permintaan: data.no_permintaan,
      id_detail_permintaan: data.id_detail_permintaan,
      no_lot: data.no_lot,
      no_kemasan: data.no_kemasan,
      id_pallet_permintaan: data.id_pallet_permintaan,
      user_scan: data.user_scan
    });
    
    // Update progres
    await cariRepo.updateProgresDetailPermintaan(data.no_permintaan);
    
    // Unlock stok
    await stokRepo.unlockStokChemical(
      data.id_stok_chemical, 
      data.no_pallet_tujuan
    );
    
    // Commit transaction
    await conn.raw('COMMIT');
    
    return { success: true };
  } catch (error) {
    // Rollback jika ada error
    await conn.raw('ROLLBACK');
    throw error;
  }
};
```

---

## 🎯 Best Practices

### 1. **Kapan Menggunakan Service Layer?**
✅ Gunakan service ketika:
- Business logic kompleks
- Perlu koordinasi multiple repositories
- Logic dipakai di multiple controllers
- Ada proses orchestration yang rumit

❌ Tidak perlu service ketika:
- Logic sederhana
- Hanya simple CRUD
- Controller bisa handle langsung

### 2. **Kapan Menggunakan Repository Layer?**
✅ Gunakan repository ketika:
- Query yang MENGUBAH data (INSERT, UPDATE, DELETE)
- Proses mutasi data dalam satu domain/proses bisnis
- Query yang reusable untuk mutasi data
- Perlu transaction management untuk write operations
- Abstraksi untuk operasi database yang kompleks
- Operasi melibatkan multiple tables dalam satu proses

❌ Tidak perlu repository ketika:
- Hanya query SELECT (taruh di service)
- Query SELECT yang reusable (tetap di service)
- Query sederhana dan hanya dipakai 1x
- Simple read operations

**Catatan Penting:**
- Repository BUKAN per-tabel, tapi per-domain/proses bisnis
- Satu repository bisa berisi operasi ke multiple tables
- Fokus pada proses mutasi data, bukan struktur tabel

### 3. **Shared vs Helpers**
**Shared**: Business logic yang reusable
```typescript
// shared/validasi-scan/validasi-scan.service.ts
export const validasiScanPallet = async (barcode: string) => {
  // Business logic untuk validasi scan
  // Cek apakah pallet valid, status, dll
};
```

**Helpers**: Utility function general
```typescript
// libs/helpers/formatDate.ts
export const formatDate = (date: Date, format: string) => {
  // Format date tanpa business logic
  return moment(date).format(format);
};
```

### 4. **Organisasi Domain**
Kelompokkan fitur berdasarkan domain bisnis, bukan technical layer:
```
✅ Good:
pemartaian-chemical/
├─ pemartaian-pallet-kosong/
├─ penyimpanan-kontainer/
└─ penyimpanan-pallet-ke-area-mesin/

❌ Bad:
controllers/
services/
repositories/
```

### 5. **Module Alias**
Gunakan module alias untuk import yang lebih clean:
```typescript
// ✅ Good
import mysqlConnection from '@/libs/config/mysqlConnection';
import CariPermintaanRepo from './cari-permintaan.repo';
import BaseRepository from '@/libs/BaseRepository';
import { MySqlResultSetHeader } from '@knittotextile/knitto-mysql/dist/libs/MySqlConnector';

// ❌ Bad
import mysqlConnection from '../../../libs/config/mysqlConnection';
```

### 6. **Repository Pattern Best Practices**
```typescript
// ✅ Good - Class extends BaseRepository
export default class CariPermintaanRepo extends BaseRepository {
  async insertData(data: any) {
    const conn = this.getConnection();
    return await conn.raw('INSERT INTO...');
  }
}

// Penggunaan
const repo = new CariPermintaanRepo();
await repo.insertData(data);

// Dengan transaction
const repoWithTrx = new CariPermintaanRepo(connection);
await repoWithTrx.insertData(data);

// ❌ Bad - Direct export instance
export default new CariPermintaanRepo();

// ❌ Bad - Repository untuk SELECT query
async getDataList() {
  return await this.getConnection().raw('SELECT...');
}
// SELECT queries harus langsung di controller/service
```

---

## 📦 Core Knitto Package

Repository ini menggunakan library khusus [**Knitto Core Backend**](https://github.com/knittotextile/knitto-core-backend) secara private.

### Package Utama:
- `@knittotextile/knitto-core-backend` - Core framework
- `@knittotextile/knitto-http` - HTTP utilities
- `@knittotextile/knitto-mysql` - MySQL connection
- `@knittotextile/knitto-rabbitmq` - RabbitMQ integration

### Instalasi:
Gunakan panduan berikut untuk install library core: [**Working with the npm registry**](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry)

---

## 🚀 Quick Start

1. **Clone repository**
   ```bash
   git clone <repository-url>
   cd rest-boilerplate-ts
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Setup environment**
   ```bash
   cp .env.example .env
   # Edit .env sesuai kebutuhan
   ```

4. **Run development**
   ```bash
   pnpm dev
   ```

5. **Build production**
   ```bash
   pnpm build
   ```

---

## 📚 Referensi

- [Contoh Implementasi Real Project](https://github.com/knittotextile/kat-rest-mobile-operations)
