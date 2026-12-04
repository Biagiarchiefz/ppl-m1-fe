**ARAYA BUSINESS HUB PLATFORM  |  STANDAR TEKNIS RBAC ARAYA BUSINESS HUB PLATFORM** 

# **Kontrak Standar Penulisan Slug Hak Akses (RBAC) Antar Modul** 

##### **API / RBAC TECHNICAL STANDARD** 

|**Atribut Dokumen**|**Keterangan**|
|---|---|
|Nama Dokumen|Kontrak Standar Penulisan SlugHak Akses(RBAC)Antar Modul|
|Platform|Araya Business Hub Platform|
|Versi|1.1|
|Status|Standar Teknis Wajib|
|Audiens|Seluruh Tim PengembangModul|
|Komponen Integrasi|Central Auth/Admin Service|
|Bahasa|Bahasa Indonesia|



###### **DOKUMEN STANDAR TEKNIS INTERNAL** 

Dokumen Standar Teknis Internal  •  Versi 1.1 

**ARAYA BUSINESS HUB PLATFORM  |  STANDAR TEKNIS RBAC** 

## **1. Tujuan & Ruang Lingkup Kontrak API/RBAC** 

#### **1.1 Tujuan** 

Dokumen ini menetapkan standar penamaan permission slug yang wajib diterapkan oleh seluruh tim pengembang modul di lingkungan Araya Business Hub Platform. Standar ini memastikan seluruh hak akses yang didaftarkan ke Central Auth/Admin Service memiliki format, struktur, dan kosakata yang konsisten. 

- Mencegah konflik penamaan permission antar modul yang memiliki entitas atau aksi serupa. 

- Menyeragamkan struktur hak akses agar dapat dikenali dan dikelola oleh Central Auth/Admin Service. 

- Mempermudah integrasi antar layanan melalui identifikasi permission berdasarkan domain bisnis. 

- Mendukung skalabilitas platform ketika terdapat penambahan modul atau pengembangan fitur baru. 

- Mempermudah pengelolaan Role-Based Access Control (RBAC), termasuk pemberian, pencabutan, dan evaluasi hak akses pengguna. 

#### **1.2 Ruang Lingkup** 

Ketentuan dalam dokumen ini berlaku untuk: 

- Seluruh modul internal maupun eksternal yang terintegrasi dengan Araya Business Hub Platform. 

- Seluruh permission baru yang akan didaftarkan ke Central Auth/Admin Service. 

- Permission untuk autentikasi, otorisasi, pengelolaan data, transaksi, dan operasional bisnis. 

- Registrasi permission melalui API maupun mekanisme import data JSON. 

#### **1.3 Prinsip Dasar Penamaan** 

Seluruh permission wajib menggunakan domain bisnis sebagai identitas utama, bukan kode atau identitas teknis modul. Contoh yang benar: partner.vendor.verify. Contoh yang salah: m3.vendor.verify. 

Penggunaan domain bisnis memastikan permission tetap relevan meskipun implementasi teknis, struktur aplikasi, atau pembagian modul mengalami perubahan. Permission yang tidak memenuhi kontrak ini tidak boleh diajukan untuk registrasi. 

## **2. Spesifikasi Format & Aturan Penulisan Slug** 

#### **2.1 Format Utama** 

Setiap permission wajib menggunakan format tiga segmen (three-segment dot notation): 

<mark>domain.entitas.aksi</mark> 

|**Segmen**|**Nama**|**Definisi**|
|---|---|---|
|1|domain_bisnis|Identitas domain bisnispemilikpermission.|
|2|entitas|Objek atau sumber dayayangdiakses.|
|3|aksi|Operasi yang diperbolehkan terhadap<br>entitas.|



###### Contoh: 

partner.vendor.verify partner = domain bisnis vendor  = entitas verify  = aksi 

#### **2.2 Aturan Penulisan Karakter** 

|**Aturan**|**Ketentuan**|**Contoh**|
|---|---|---|
|Huruf|Wajib lowercase.|partner|
|Pemisah segmen|Menggunakan titik(.).|partner.vendor.verify|
|Pemisah kata|Menggunakan tanda hubung (-).|service-request|
|Spasi|Tidak diperbolehkan.|service request(salah)|



Dokumen Standar Teknis Internal  •  Versi 1.1 

**ARAYA BUSINESS HUB PLATFORM  |  STANDAR TEKNIS RBAC** 

|Underscore|Tidak diperbolehkan.|service_request(salah)|
|---|---|---|
|Huruf kapital|Tidak diperbolehkan.|Partner(salah)|
|Karakter khusus|Tidak diperbolehkan selain titik dan tanda<br>hubung.|vendor@verify (salah)|
|Jumlah segmen|Tepat tiga segmen.|domain.entitas.aksi|



Angka diperbolehkan apabila diperlukan sebagai bagian dari nama segmen, selama tetap memenuhi regex validasi. 

#### **2.3 Regex Validasi Sistem** 

Central Auth/Admin Service wajib menggunakan pola regex berikut untuk validasi sintaks: 

<mark>^[a-z0-9-]+\.[a-z0-9-]+\.[a-z0-9-]+$</mark> 

|**Komponen**|**Fungsi**|
|---|---|
|^|Awal string.|
|[a-z0-9-]+|Segmenpertama.|
|\.|Pemisah titik.|
|[a-z0-9-]+|Segmen kedua.|
|\.|Pemisah titik.|
|[a-z0-9-]+|Segmen ketiga.|
|$|Akhir string.|



Catatan: Regex memvalidasi struktur dan karakter slug, tetapi tidak memvalidasi makna bisnis domain, entitas, dan aksi. Validasi semantik tetap wajib dilakukan. 

#### **2.4 Contoh Hasil Validasi** 

|**Permission Slug**|**Status**|**Keterangan**|
|---|---|---|
|iam.user.view|VALID|Format sesuai.|
|organization.profile.edit|VALID|Format sesuai.|
|partner.vendor.verify|VALID|Format sesuai.|
|billing.invoice.create|VALID|Format sesuai.|
|storefront.catalog.view|VALID|Format sesuai.|
|M1.user.view|INVALID|Mengandunghuruf kapital.|
|partner.vendor_list.view|INVALID|Mengandungunderscore.|
|partner.vendor.view.detail|INVALID|Memiliki empat segmen.|
|partner vendor view|INVALID|Mengandungspasi.|



#### **2.5 Standar Kosakata Aksi (Action Vocabulary)** 

Seluruh tim wajib menggunakan kosakata aksi Bahasa Inggris yang distandardisasi berikut: 

|**Action**|**Definisi / Penggunaan**|
|---|---|
|view|Melihat atau membaca data.|
|create|Membuat data atau entitas baru.|
|edit|Mengubah datayangsudah ada.|
|delete|Menghapus data.|
|manage|Mengelola keseluruhan operasi suatu entitas.|
|verify|Melakukan verifikasi data atau status.|
|suspend|Menangguhkan akses atau aktivitas.|
|activate|Mengaktifkan akun,layanan,atau entitas.|
|deactivate|Menonaktifkan akun,layanan,atau entitas.|
|approve|Memberikanpersetujuan.|
|reject|Menolakpermintaan ataupengajuan.|
|submit|Mengirimkan data ataupengajuan.|
|update|Memperbarui informasi atau status.|
|export|Mengekspor data.|
|import|Mengimpor data.|
|pay|Melakukanpembayaran.|
|checkout|Melakukanproses checkout.|
|cancel|Membatalkan transaksi ataupermintaan.|
|assign|Menetapkan atau memberikanpenugasan.|
|revoke|Mencabut akses,hak,ataupenugasan.|



Dokumen Standar Teknis Internal  •  Versi 1.1 

**ARAYA BUSINESS HUB PLATFORM  |  STANDAR TEKNIS RBAC** 

|restore|Memulihkan data atau entitas.|
|---|---|
|download|Mengunduh berkas atau dokumen.|
|upload|Mengunggah berkas atau dokumen.|
|publish|Mempublikasikan konten atau layanan.|
|archive|Mengarsipkan data.|



- Gunakan satu kata kerja standar untuk satu permission. 

- Hindari sinonim yang memiliki makna sama. 

- Jangan membuat kosakata aksi baru tanpa persetujuan pengelola Central Admin. 

- Gunakan edit untuk perubahan data umum; gunakan update jika operasi pembaruan dibedakan secara bisnis. 

- Gunakan manage hanya untuk kewenangan pengelolaan yang lebih luas. 

- Gunakan aksi spesifik seperti approve, verify, atau suspend untuk proses bisnis dengan konsekuensi otorisasi berbeda. 

## **3. Tabel Referensi Domain Bisnis & Contoh Konkret** 

Domain bisnis ditentukan berdasarkan fungsi bisnis permission, bukan berdasarkan nama modul atau struktur repository. 

|**Domain Kanonis**|**Alias Diperbolehkan**|**Cakupan Fungsi**|
|---|---|---|
|iam|auth|Identity & Access Management:<br>autentikasi,akun,role,audit log.|
|organization|tenant|Manajemen organisasi, profil, dan unit<br>usaha.|
|partner|-|Kemitraan, pendaftaran, dan verifikasi<br>vendor.|
|billing|finance|Penagihan, quotation, invoice,<br>pembayaran,dan order.|
|storefront|catalog|Etalase publik, pencarian katalog,<br>permintaan layanan,dan keranjang.|



Ketentuan alias: alias merupakan alternatif yang diperbolehkan, bukan domain tambahan yang wajib dibuat. Untuk konsistensi, pilih satu nama domain utama dan gunakan secara konsisten. Domain kanonis yang direkomendasikan adalah iam, organization, partner, billing, dan storefront. 

#### **3.1 Domain IAM — iam** 

Untuk identitas pengguna, autentikasi, pengelolaan akun, role, dan audit log. 

|**Entitas**|**Contoh Permission**|
|---|---|
|user|iam.user.view|
|user|iam.user.create|
|user|iam.user.edit|
|user|iam.user.delete|
|role|iam.role.view|
|role|iam.role.create|
|role|iam.role.assign|
|permission|iam.permission.manage|
|audit-log|iam.audit-log.view|
|session|iam.session.revoke|



|**BENAR**|**SALAH**|
|---|---|
|iam.user.view|m1.user.view|
|iam.role.assign|iam.role_assignment.create|
|iam.audit-log.view|iam.audit_log.view|



#### **3.2 Domain Organization — organization** 

Untuk manajemen organisasi, profil perusahaan, tenant, dan unit usaha. 

|**Entitas**<br>**Contoh Permission**|
|---|



Dokumen Standar Teknis Internal  •  Versi 1.1 

###### **ARAYA BUSINESS HUB PLATFORM  |  STANDAR TEKNIS RBAC** 

|organization|organization.organization.view|
|---|---|
|organization|organization.organization.edit|
|profile|organization.profile.view|
|profile|organization.profile.edit|
|business-unit|organization.business-unit.create|
|business-unit|organization.business-unit.delete|
|member|organization.member.assign|
|member|organization.member.revoke|



|**BENAR**|**SALAH**|
|---|---|
|organization.profile.view|m2.profile.view|
|organization.business-unit.create|organization.business_unit.create|
|organization.member.assign|organization.member.assign-access|



#### **3.3 Domain Partner — partner** 

Untuk kemitraan, pendaftaran vendor, verifikasi mitra, dan status kemitraan. 

|**Entitas**|**Contoh Permission**|
|---|---|
|vendor|partner.vendor.view|
|vendor|partner.vendor.create|
|vendor|partner.vendor.verify|
|vendor|partner.vendor.approve|
|vendor|partner.vendor.reject|
|vendor|partner.vendor.suspend|
|registration|partner.registration.submit|
|registration|partner.registration.approve|
|partnership|partner.partnership.manage|



|**BENAR**|**SALAH**|
|---|---|
|partner.vendor.verify|m3.vendor.verify|
|partner.registration.submit|partner.registration_submit|
|partner.partnership.manage|partner.manage.partnership|



#### **3.4 Domain Billing — billing** 

Untuk keuangan, quotation, invoice, pembayaran, dan order. 

|**Entitas**|**Contoh Permission**|
|---|---|
|quotation|billing.quotation.view|
|quotation|billing.quotation.create|
|quotation|billing.quotation.approve|
|invoice|billing.invoice.view|
|invoice|billing.invoice.create|
|invoice|billing.invoice.export|
|payment|billing.payment.view|
|payment|billing.payment.pay|
|payment|billing.payment.verify|
|order|billing.order.view|
|order|billing.order.cancel|



|**BENAR**|**SALAH**|
|---|---|
|billing.invoice.create|m4.invoice.create|
|billing.payment.pay|billing.payment.pay-now|
|billing.quotation.approve|billing.quotation_approve|



#### **3.5 Domain Storefront — storefront** 

Untuk etalase publik, katalog layanan, pencarian produk, permintaan layanan, dan keranjang. 

|**Entitas**<br>**Contoh Permission**|
|---|
|catalog<br>storefront.catalog.view|



Dokumen Standar Teknis Internal  •  Versi 1.1 

**ARAYA BUSINESS HUB PLATFORM  |  STANDAR TEKNIS RBAC** 

|catalog|storefront.catalog.search|
|---|---|
|product|storefront.product.view|
|product|storefront.product.create|
|service-request|storefront.service-request.create|
|service-request|storefront.service-request.view|
|cart|storefront.cart.view|
|cart|storefront.cart.create|
|cart|storefront.cart.delete|
|checkout|storefront.checkout.checkout|



|**BENAR**|**SALAH**|
|---|---|
|storefront.catalog.view|m5.catalog.view|
|storefront.service-request.create|storefront.service_request.create|
|storefront.cart.delete|storefront.cart.remove|



Catatan: Contoh merupakan referensi pola penamaan. Penggunaan permission harus disesuaikan dengan kebutuhan dan operasi bisnis yang benar-benar tersedia pada masing-masing modul. 

## **4. Panduan & Format JSON Registrasi Mandiri** 

#### **4.1 Ketentuan Registrasi** 

Setiap tim pengembang modul bertanggung jawab menyiapkan daftar permission sebelum integrasi dengan Central Auth/Admin Service. Registrasi dapat dilakukan melalui API, import file JSON, atau mekanisme integrasi lain yang disepakati bersama pengelola Central Auth/Admin Service. 

|**Field**|**Tipe Data**|**Wajib**|**Keterangan**|
|---|---|---|---|
|slug|String|Ya|Permission slugsesuai kontrak.|
|name|String|Ya|Nama permission yang mudah<br>dibaca.|
|description|String|Ya|Penjelasan fungsipermission.|
|domain|String|Ya|Domain bisnis pemilik<br>permission.|
|module|String|Ya|Identitas modul pengaju<br>(tingkatpayload).|
|version|String|Ya|Versi kontrak payload (tingkat<br>payload).|



#### **4.2 Contoh Format JSON Registrasi** 

{ "version": "1.0", "module": "partner-management", "permissions": [ { "slug": "partner.vendor.view", "name": "View Vendor", "description": "Melihat daftar dan detail data vendor", "domain": "partner" }, { "slug": "partner.vendor.create", "name": "Create Vendor", "description": "Membuat data vendor baru", "domain": "partner" }, { "slug": "partner.vendor.verify", 

Dokumen Standar Teknis Internal  •  Versi 1.1 

**ARAYA BUSINESS HUB PLATFORM  |  STANDAR TEKNIS RBAC** 

"name": "Verify Vendor", "description": "Melakukan verifikasi data vendor", "domain": "partner" }, { "slug": "partner.vendor.approve", "name": "Approve Vendor", "description": "Memberikan persetujuan terhadap pendaftaran vendor", "domain": "partner" }, { "slug": "partner.vendor.suspend", "name": "Suspend Vendor", "description": "Menangguhkan status kemitraan vendor", "domain": "partner" } ] } 

Payload tersebut merupakan format kontrak usulan untuk standardisasi registrasi. Nama endpoint, autentikasi API, respons, dan mekanisme import ditentukan oleh implementasi Central Auth/Admin Service. 

#### **4.3 Registrasi dari Berbagai Domain** 

{ "version": "1.0", "module": "business-operations", "permissions": [ { "slug": "organization.profile.view", "name": "View Organization Profile", "description": "Melihat profil organisasi", "domain": "organization" }, { "slug": "billing.invoice.view", "name": "View Invoice", "description": "Melihat informasi invoice", "domain": "billing" }, { "slug": "partner.vendor.verify", "name": "Verify Vendor", "description": "Memverifikasi data vendor", "domain": "partner" } ] } 

#### **4.4 Ketentuan Validasi Registrasi** 

|**No.**|**Validasi**|**Kriteria**|
|---|---|---|
|1|Format slug|Sesuai regexyangditetapkan.|
|2|Jumlah segmen|Tepat tiga segmen.|
|3|Domain|Terdaftar dalam domain bisnis yang<br>diperbolehkan.|
|4|Konsistensi domain|Field domain sama dengan segmen<br>pertama slug.|



Dokumen Standar Teknis Internal  •  Versi 1.1 

**ARAYA BUSINESS HUB PLATFORM  |  STANDAR TEKNIS RBAC** 

|5|Action vocabulary|Menggunakan kata kerja standar.|
|---|---|---|
|6|Metadata|Seluruh field wajib tersedia.|
|7|Duplikasi|Slug belum terdaftar atau tidak<br>bertentangan dengan data existing.|
|8|Entitas|Nama entitas sesuai konteks bisnis.|
|9|Kewenangan|Modul pengaju memiliki kewenangan atas<br>permission tersebut.|



#### **4.5 Ketentuan Penanganan Duplikasi** 

1. Central Auth/Admin Service harus memperlakukan permission slug sebagai identitas unik secara global. 

2. Modul berbeda tidak boleh mendaftarkan slug yang sama untuk fungsi yang berbeda. 

3. Jika permission yang dibutuhkan sudah tersedia, gunakan permission existing apabila makna dan cakupan otorisasinya sesuai. 

4. Jika dibutuhkan permission baru, ajukan slug baru sesuai kontrak. 

5. Permission yang telah digunakan oleh role tidak boleh diubah atau dihapus sembarangan karena dapat memengaruhi konfigurasi otorisasi yang berjalan. 

## **5. Checklist Validasi Sebelum Submit** 

#### **5.1 Checklist Teknis** 

- ☐ Seluruh permission menggunakan format tiga segmen domain.entitas.aksi. 

- ☐ Domain menggunakan nama domain bisnis production, bukan kode modul seperti m1, m2, atau m3. 

- ☐ Seluruh karakter menggunakan huruf kecil (lowercase). 

- ☐ Pemisah antarsegmen menggunakan titik (.). 

- ☐ Pemisah kata dalam segmen menggunakan tanda hubung (-). 

- ☐ Tidak terdapat spasi, underscore, atau karakter khusus lainnya. 

- ☐ Seluruh permission lolos regex validasi. 

- ☐ Domain termasuk dalam daftar domain resmi. 

- ☐ Action menggunakan kosakata standar yang disepakati. 

- ☐ Nama entitas merepresentasikan objek bisnis yang benar. 

- ☐ Tidak terdapat permission duplikat dalam payload. 

- ☐ Nilai domain pada JSON sesuai dengan segmen pertama slug. 

- ☐ Seluruh metadata wajib telah diisi. 

- ☐ Permission belum tersedia dengan makna dan cakupan yang sama di Central Admin. 

#### **5.2 Checklist Administratif** 

- ☐ Nama modul pengaju telah dicantumkan. 

- ☐ Domain bisnis pemilik permission telah ditentukan. 

- ☐ Deskripsi fungsi setiap permission telah disediakan. 

- ☐ Daftar permission telah diperiksa secara internal oleh tim pengembang terkait. 

- ☐ Payload JSON telah mengikuti format registrasi. 

- ☐ Daftar permission siap diserahkan kepada pengelola Central Auth/Admin Service. 

#### **5.3 Kriteria Penerimaan Registrasi** 

|**Kriteria**|**Hasilyang Diharapkan**|
|---|---|
|Format slug|Sesuai kontrak.|
|Domain bisnis|Valid dan sesuai fungsi.|
|Entitas|Jelas dan relevan.|
|Action|Menggunakan kosakata standar.|
|Metadata|Lengkap.|
|Duplikasi|Tidak menimbulkan konflik.|
|Payload JSON|Valid dan dapat diproses.|



Dokumen Standar Teknis Internal  •  Versi 1.1 

**ARAYA BUSINESS HUB PLATFORM  |  STANDAR TEKNIS RBAC** 

Apabila ditemukan ketidaksesuaian, tim Central Admin berhak mengembalikan pengajuan kepada tim pengembang untuk diperbaiki sebelum proses registrasi dilanjutkan. 

## **6. Standar Integrasi Lintas Website, Repositori, & Framework (MultiService JWT Contract)** 

Modul pada Araya Business Hub Platform dapat dikembangkan pada repositori, framework, bahasa pemrograman, domain, dan server yang berbeda. Bagian ini menetapkan kontrak teknis wajib agar permission slug pada Bagian 2 sampai Bagian 4 dapat diverifikasi secara konsisten oleh seluruh modul melalui JSON Web Token (JWT) yang diterbitkan Central Auth/Admin Service. 

#### **6.1 Sifat Agnostik (Framework & Language Agnostic)** 

Permission slug merupakan plain string (UTF-8) di dalam standar JSON dan JWT. Slug tidak memerlukan library, tipe data khusus, maupun format serialisasi proprietary, sehingga kompatibel penuh untuk arsitektur terpisah dan tidak terikat pada satu stack teknologi. 

|**Stack**|**Representasi Slug**|**Keterangan**|
|---|---|---|
|Laravel(PHP)|stringdalam array|Hasil decode JWT berupa array/objek PHP.|
|Node.js / Express|string[]|Klaimpermissions berupa arrayJavaScript.|
|Python / Django|list[str]|Klaimpermissions berupa list Python.|
|Go|[]string|Klaim permissions berupa slice string (atau []interface{} pada<br>MapClaims).|
|React / Next.js / Vue|string[]|Pengecekan di sisi klien hanya untuk kebutuhan tampilan UI;<br>penegakan otorisasi tetapwajib di backend.|



Kontrak ini hanya mengikat pada format token dan nilai slug, bukan pada cara implementasi di masing-masing modul. 

#### **6.2 Kontrak Struktur Payload JWT (Standar Baku)** 

Setiap token JWT yang diterbitkan oleh Central Auth Service wajib memuat klaim array bernama "permissions". Struktur payload baku adalah sebagai berikut: 

{ "sub": "user_101", "role": "Finance Staff", "permissions": [ "organization.unit.manage", "billing.invoice.create" ] } 

|**Klaim**|**Tipe Data**|**Wajib**|**Ketentuan**|
|---|---|---|---|
|sub|String|Ya|Identitas unikpengguna.|
|role|String|Ya|Nama role aktif pengguna; bersifat informatif dan tidak digunakan<br>sebagai dasarpengecekan hak akses.|
|permissions|Array of String|Ya|Daftar permission slug yang dimiliki pengguna. Nama klaim wajib<br>persis "permissions"(lowercase).|
|iss, aud, iat, exp|Standar JWT|Direkomenda<br>sikan|Penerbit, audiens, waktu terbit, dan masa berlaku token sesuai RFC<br>7519.|



- Setiap elemen pada array permissions wajib berupa string yang memenuhi format domain.entitas.aksi dan lolos regex validasi pada Bagian 2.3. 

- Pengguna tanpa permission wajib menerima array kosong ([]), bukan nilai null atau klaim yang dihilangkan. 

- Array permissions tidak boleh memuat slug duplikat. 

- Wildcard dan pola pencocokan sebagian tidak termasuk dalam kontrak ini; pencocokan dilakukan secara exact match. 

Dokumen Standar Teknis Internal  •  Versi 1.1 

**ARAYA BUSINESS HUB PLATFORM  |  STANDAR TEKNIS RBAC** 

#### **6.3 Mekanisme Verifikasi Mandiri (Stateless Authorization)** 

Modul penerima request wajib memvalidasi tanda tangan JWT secara mandiri menggunakan Public Key atau Secret Key yang dibagikan secara resmi oleh Central Auth Service. Modul lain dilarang melakukan query langsung ke database Central Auth pada saat pengecekan hak akses. Verifikasi cukup mencocokkan string slug di dalam array "permissions" pada token yang dibawa request melalui header Authorization: Bearer <token>. 

|**No.**|**Langkah**|**Ketentuan**|
|---|---|---|
|1|Ekstraksi token|Ambil token dari header Authorization dengan skema Bearer. Token tidak ada atau<br>format salah: tolak dengan HTTP 401.|
|2|Verifikasi tanda tangan|Validasi signature dengan Public Key/Secret Key resmi dan batasi algoritma yang<br>diterima (misalnya RS256). Signature tidak valid atau token kedaluwarsa: tolak<br>dengan HTTP 401.|
|3|Pembacaan klaim|Baca klaimpermissions danpastikan bertipe array.|
|4|Pencocokan slug|Cocokkan slug yang dibutuhkan endpoint dengan isi array secara exact match.<br>Tidak ditemukan: tolak dengan HTTP 403.|



Rekomendasi kunci: gunakan algoritma asimetris (misalnya RS256) dengan Public Key sebagai kunci verifikasi, sehingga kunci penandatangan hanya dimiliki Central Auth Service. Apabila menggunakan algoritma simetris (misalnya HS256), Secret Key wajib disimpan pada environment variable atau secret manager dan tidak boleh ditulis pada repositori. 

Catatan: karena verifikasi bersifat stateless, perubahan role atau permission pengguna baru berlaku setelah token baru diterbitkan. Central Auth Service wajib menetapkan masa berlaku (exp) token yang singkat. 

**Contoh 1: PHP / Laravel (middleware, firebase/php-jwt)** 

use Firebase\JWT\JWT; use Firebase\JWT\Key; public function handle($request, Closure $next, string $slug) { try { $claims = JWT::decode($request->bearerToken(), new Key(config('auth.public_key'), 'RS256')); } catch (\Throwable $e) { return response()->json(['message' => 'Unauthenticated'], 401); } $permissions = (array) ($claims->permissions ?? []); if (!in_array($slug, $permissions, true)) { return response()->json(['message' => 'Forbidden'], 403); } return $next($request); } // Pemakaian: Route::get('/invoices', ...)->middleware('perm:billing.invoice.create'); 

###### **Contoh 2: JavaScript / Node.js (Express, jsonwebtoken)** 

const jwt = require('jsonwebtoken'); function requirePermission(slug) { return (req, res, next) => { const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, ''); let claims; try { claims = jwt.verify(token, process.env.AUTH_PUBLIC_KEY, { algorithms: ['RS256'] }); } catch (err) { return res.status(401).json({ message: 'Unauthenticated' }); } if (!Array.isArray(claims.permissions) || !claims.permissions.includes(slug)) { 

Dokumen Standar Teknis Internal  •  Versi 1.1 

**ARAYA BUSINESS HUB PLATFORM  |  STANDAR TEKNIS RBAC** 

return res.status(403).json({ message: 'Forbidden' }); } req.user = claims; next(); }; } 

// Pemakaian: app.post('/invoices', requirePermission('billing.invoice.create'), handler); 

###### **Contoh 3: Python (PyJWT; dapat dibungkus sebagai decorator Django/FastAPI)** 

import jwt  # PyJWT def has_permission(token: str, slug: str) -> bool: # Melempar jwt.InvalidTokenError jika signature tidak valid atau token kedaluwarsa claims = jwt.decode(token, PUBLIC_KEY, algorithms=["RS256"]) return slug in claims.get("permissions", []) # Pemakaian: #   InvalidTokenError -> HTTP 401 #   has_permission(...) bernilai False -> HTTP 403 

**Contoh 4: Go (golang-jwt/jwt v5)** 

import ( "crypto/rsa" "github.com/golang-jwt/jwt/v5" ) func HasPermission(tokenStr, slug string, key *rsa.PublicKey) (bool, error) { claims := jwt.MapClaims{} _, err := jwt.ParseWithClaims(tokenStr, claims, func(t *jwt.Token) (interface{}, error) { return key, nil }, jwt.WithValidMethods([]string{"RS256"})) if err != nil { return false, err // token tidak valid -> HTTP 401 } perms, _ := claims["permissions"].([]interface{}) for _, p := range perms { if s, ok := p.(string); ok && s == slug { return true, nil } } return false, nil // permission tidak ditemukan -> HTTP 403 } 

Contoh kode bersifat ilustratif untuk menunjukkan alur pengecekan. Setiap tim bebas menggunakan library JWT yang setara selama langkah verifikasi pada tabel di atas terpenuhi. 

#### **6.4 Aturan Isolasi Namespace Antar Repositori** 

Karena setiap modul dikerjakan pada repositori terpisah oleh tim yang berbeda, tidak ada mekanisme teknis bersama yang mencegah dua tim membuat slug dengan nama yang sama. Kepatuhan terhadap prefix <domain_bisnis> sebagai segmen pertama slug wajib dijaga untuk mencegah tabrakan nama slug antar tim. 

- Setiap slug wajib diawali domain bisnis resmi (iam, organization, partner, billing, storefront) sesuai Bagian 3, bukan nama repositori, nama layanan, atau kode modul. 

- Satu slug hanya boleh memiliki satu makna otorisasi di seluruh platform, sesuai ketentuan duplikasi pada Bagian 4.5. 

Dokumen Standar Teknis Internal  •  Versi 1.1 

**ARAYA BUSINESS HUB PLATFORM  |  STANDAR TEKNIS RBAC** 

- Modul hanya boleh mendaftarkan dan memeriksa slug pada domain yang menjadi tanggung jawab fungsionalnya. Pengecekan slug milik domain lain hanya boleh menggunakan slug yang sudah terdaftar pada Central Auth/Admin Service. 

- Slug yang belum terdaftar pada Central Auth/Admin Service tidak boleh dipakai sebagai dasar pengecekan hak akses pada kode modul. 

|**Contoh Slug**|**Status**|**Keterangan**|
|---|---|---|
|billing.invoice.create|VALID|Prefix domain bisnis resmi.|
|finance-service.invoice.create|INVALID|Menggunakan nama repositori/layanan sebagai<br>prefix.|
|m4.invoice.create|INVALID|Menggunakan kode modul sebagaiprefix.|
|billing.invoice.create (didaftarkan modul lain untuk<br>fungsi berbeda)|KONFLIK|Bertentangan dengan slug existing; pengajuan<br>dikembalikan oleh tim Central Admin.|



## **7. Ketentuan Penutup & Kepatuhan Standar** 

Seluruh tim pengembang modul wajib menjadikan dokumen ini sebagai acuan utama dalam proses penamaan dan registrasi permission. Ketentuan berlaku untuk seluruh pengembangan baru maupun penyesuaian permission existing. 

1. Seluruh permission baru wajib mengikuti standar tiga segmen domain.entitas.aksi. 

2. Setiap modul wajib menggunakan domain bisnis yang sesuai dengan tanggung jawab fungsionalnya. 

3. Penggunaan kode modul sebagai pengganti domain bisnis tidak diperbolehkan. 

4. Perubahan terhadap standar domain, kosakata aksi, dan format permission harus mendapatkan persetujuan pengelola Central Auth/Admin Service. 

5. Seluruh permission yang didaftarkan menjadi bagian dari tata kelola otorisasi terpusat platform. 

6. Seluruh modul yang menerima request lintas layanan wajib menerapkan kontrak JWT pada Bagian 6, termasuk klaim permissions dan verifikasi mandiri tanpa query ke database Central Auth. 

#### **ONE PLATFORM, ONE PERMISSION STANDARD** 

### **domain.entitas.aksi** 

Satu standar penamaan, konsistensi lintas modul, dan pengelolaan hak akses terpusat. 

Catatan implementasi: Format JSON dalam dokumen ini merupakan usulan kontrak payload karena spesifikasi endpoint dan skema aktual Central Auth/Admin Service belum disertakan. Sebelum diberlakukan sebagai kontrak integrasi final, tim pengelola perlu mengesahkan skema payload, endpoint, autentikasi, respons, serta kebijakan pemilihan domain kanonis agar alias (misalnya iam/auth dan billing/finance) tidak berkembang menjadi namespace berbeda untuk hak akses yang sama. 

Dokumen Standar Teknis Internal  •  Versi 1.1 

