import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const demoPasswordHash = await bcrypt.hash('Seraya2026!', 10);

  // 1. Seed Suppliers
  const supplier1 = await prisma.supplier.upsert({
    where: { supplier_code: 'SUP-PKS-001' },
    update: {},
    create: {
      supplier_code: 'SUP-PKS-001',
      name: 'PT Sawit Makmur Sejahtera (PKS)',
      supplier_type: 'PKS_SWASTA',
      contact_person: 'Hendra Wijaya',
      phone: '0812-7700-1122',
      address: 'Jl. Lintas Sumatera KM 42, Pelalawan, Riau',
      distance_km: 18.5,
      contract_status: 'AKTIF_KONTRAK',
      price_per_kg: 120.0,
      transport_rate: 85.0,
      monthly_quota_kg: 150000.0,
      notes: 'Pemasok utama jangkos segar kadar air stabil',
    },
  });

  const supplier2 = await prisma.supplier.upsert({
    where: { supplier_code: 'SUP-BUMN-002' },
    update: {},
    create: {
      supplier_code: 'SUP-BUMN-002',
      name: 'Kebun Nusantara IV — Unit PKS Sei Galuh',
      supplier_type: 'PKS_BUMN',
      contact_person: 'Bambang Sutrisno',
      phone: '0813-6500-3344',
      address: 'Kec. Tapung, Kampar, Riau',
      distance_km: 32.0,
      contract_status: 'AKTIF_KONTRAK',
      price_per_kg: 115.0,
      transport_rate: 95.0,
      monthly_quota_kg: 200000.0,
      notes: 'Kontrak tahunan pasokan tandan kosong',
    },
  });

  // 2. Seed 6 Internal Role Users + 1 Demo Supplier User
  const internalUsers: Array<{
    name: string;
    email: string;
    role: UserRole;
  }> = [
    {
      name: 'Ahmad Fauzi (Direktur)',
      email: 'direktur@serayajangkos.co.id',
      role: 'DIREKTUR',
    },
    {
      name: 'Rina Kusuma (Kepala Produksi)',
      email: 'kepala.produksi@serayajangkos.co.id',
      role: 'KEPALA_PRODUKSI',
    },
    {
      name: 'Budi Santoso (Petugas Produksi)',
      email: 'produksi@serayajangkos.co.id',
      role: 'PETUGAS_PRODUKSI',
    },
    {
      name: 'Dedi Pratama (Petugas Gudang)',
      email: 'gudang@serayajangkos.co.id',
      role: 'PETUGAS_GUDANG',
    },
    {
      name: 'Sari Wulandari (Pemasaran)',
      email: 'pemasaran@serayajangkos.co.id',
      role: 'PEMASARAN',
    },
    {
      name: 'Dewi Anggraini (Admin Keuangan)',
      email: 'keuangan@serayajangkos.co.id',
      role: 'ADMIN_KEUANGAN',
    },
  ];

  const userMap: Record<string, string> = {};
  for (const u of internalUsers) {
    const created = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        name: u.name,
        email: u.email,
        password_hash: demoPasswordHash,
        role: u.role,
        is_active: true,
      },
    });
    userMap[u.role] = created.id;
  }

  await prisma.user.upsert({
    where: { email: 'supplier@mitrajangkos.co.id' },
    update: {},
    create: {
      name: 'Hendra Wijaya (Mitra Supplier)',
      email: 'supplier@mitrajangkos.co.id',
      password_hash: demoPasswordHash,
      role: 'SUPPLIER',
      supplier_id: supplier1.id,
      is_active: true,
    },
  });

  // 3. Seed Customers
  const customer1 = await prisma.customer.upsert({
    where: { customer_code: 'CUST-B2B-001' },
    update: {},
    create: {
      customer_code: 'CUST-B2B-001',
      name: 'PT Agro Lestari Nusantara',
      customer_type: 'B2B_PERKEBUNAN',
      contact_person: 'Ir. Teguh Hartono',
      phone: '0811-7500-8899',
      email: 'procurement@agrolestari.co.id',
      address: 'Jl. Jend. Sudirman No. 88, Pekanbaru',
      city: 'Pekanbaru',
      contract_status: 'KONTRAK_RUTIN',
      payment_terms: 'NET_30',
      notes: 'Pembelian rutin kompos & mulsa untuk blok TBM',
    },
  });

  const customer2 = await prisma.customer.upsert({
    where: { customer_code: 'CUST-B2C-001' },
    update: {},
    create: {
      customer_code: 'CUST-B2C-001',
      name: 'Toko Saprotan Subur Jaya',
      customer_type: 'B2C_TOKO_SAPROTAN',
      contact_person: 'Suryadi',
      phone: '0821-8899-4455',
      email: 'suburjaya@saprotan.id',
      address: 'Pasar Agribisnis Blok C-12, Kampar',
      city: 'Kampar',
      contract_status: 'REGULER',
      payment_terms: 'COD',
      notes: 'Reseller media tanam kemasan 25 kg',
    },
  });

  // 4. Seed 4 Jangkos Products
  const kompos = await prisma.product.upsert({
    where: { sku: 'SRY-KMP-01' },
    update: {},
    create: {
      sku: 'SRY-KMP-01',
      name: 'Kompos Organik Jangkos',
      phase: 'FASE_1_B2B',
      unit: 'kg',
      packaging_size: 'Karung 50 kg / Curah',
      target_segment: 'Perkebunan Sawit & Nursery',
      selling_price: 1250.0,
      description:
        'Kompos organik matang hasil fermentasi tandan kosong kelapa sawit dengan rasio C/N optimal untuk pembenah tanah perkebunan.',
      is_published: true,
    },
  });

  const mulsa = await prisma.product.upsert({
    where: { sku: 'SRY-MLS-02' },
    update: {},
    create: {
      sku: 'SRY-MLS-02',
      name: 'Mulsa Tanaman',
      phase: 'FASE_1_B2B',
      unit: 'kg',
      packaging_size: 'Bal Press 40 kg',
      target_segment: 'Perkebunan & Kontraktor Lanskap',
      selling_price: 950.0,
      description:
        'Serat jangkos tercacah untuk menjaga kelembapan tanah, menekan gulma, dan menambah bahan organik permukaan.',
      is_published: true,
    },
  });

  const mediaTanam = await prisma.product.upsert({
    where: { sku: 'SRY-MDT-03' },
    update: {},
    create: {
      sku: 'SRY-MDT-03',
      name: 'Media Tanam',
      phase: 'FASE_1_B2B',
      unit: 'kg',
      packaging_size: 'Karung 25 kg',
      target_segment: 'Nursery, Toko Saprotan & Retail',
      selling_price: 1650.0,
      description:
        'Media tanam siap pakai berbahan dasar jangkos terkompos yang gembur, porositas tinggi, dan ramah akar bibit.',
      is_published: true,
    },
  });

  const briket = await prisma.product.upsert({
    where: { sku: 'SRY-BRK-04' },
    update: {},
    create: {
      sku: 'SRY-BRK-04',
      name: 'Briket Biomassa',
      phase: 'FASE_2_EKSPANSI',
      unit: 'kg',
      packaging_size: 'Karung 25 kg / Tonase',
      target_segment: 'Industri Energi & Boiler',
      selling_price: 2200.0,
      description:
        'Bahan bakar padat energi terbarukan dari serat jangkos terkompresi dengan nilai kalor tinggi dan rendah abu.',
      is_published: true,
    },
  });

  // 5. Seed DeliveryOrder -> WeighbridgeLog -> RawMaterialInput
  const do1 = await prisma.deliveryOrder.upsert({
    where: { do_number: 'DO-2026-0001' },
    update: {},
    create: {
      do_number: 'DO-2026-0001',
      supplier_id: supplier1.id,
      requested_date: new Date('2026-12-01T08:00:00+07:00'),
      scheduled_slot: '08:00 - 10:00 WIB',
      estimated_weight_kg: 12000.0,
      vehicle_plate: 'BM 9124 QU',
      driver_name: 'Joko Susilo',
      driver_phone: '0812-3344-5566',
      status: 'COMPLETED',
      approved_by_id: userMap['KEPALA_PRODUKSI'],
    },
  });

  await prisma.deliveryOrder.upsert({
    where: { do_number: 'DO-2026-0002' },
    update: {},
    create: {
      do_number: 'DO-2026-0002',
      supplier_id: supplier2.id,
      requested_date: new Date('2026-12-08T09:00:00+07:00'),
      scheduled_slot: '09:00 - 11:00 WIB',
      estimated_weight_kg: 15000.0,
      vehicle_plate: 'BM 8411 ZT',
      driver_name: 'Agus Salim',
      driver_phone: '0852-7788-9900',
      status: 'APPROVED',
      approved_by_id: userMap['KEPALA_PRODUKSI'],
    },
  });

  const wb1 = await prisma.weighbridgeLog.upsert({
    where: { ticket_number: 'WB-2026-0001' },
    update: {},
    create: {
      ticket_number: 'WB-2026-0001',
      do_id: do1.id,
      supplier_id: supplier1.id,
      gross_weight_kg: 18450.0,
      tare_weight_kg: 6200.0,
      net_weight_kg: 12250.0,
      scale_device_id: 'WB-GATE-01',
      weighed_at: new Date('2026-12-01T08:42:00+07:00'),
      is_auto_captured: true,
      raw_payload_json: {
        device: 'WB-GATE-01',
        gross: 18450,
        tare: 6200,
        net: 12250,
        unit: 'kg',
      },
    },
  });

  const raw1 = await prisma.rawMaterialInput.upsert({
    where: { batch_code: 'RM-2026-0001' },
    update: {},
    create: {
      batch_code: 'RM-2026-0001',
      supplier_id: supplier1.id,
      do_id: do1.id,
      weighbridge_log_id: wb1.id,
      received_date: new Date('2026-12-01T08:42:00+07:00'),
      weight_kg: 12250.0,
      variance_vs_est_kg: 250.0,
      initial_moisture_pct: 58.5,
      raw_material_cost: 1470000.0,
      transport_cost: 1041250.0,
      recorded_by_id: userMap['PETUGAS_GUDANG'],
    },
  });

  // 6. Seed ProductionBatch for all 4 products
  await prisma.productionBatch.upsert({
    where: { batch_number: 'PROD-2026-0001' },
    update: {},
    create: {
      batch_number: 'PROD-2026-0001',
      raw_input_id: raw1.id,
      product_id: kompos.id,
      allocated_weight_kg: 10000.0,
      shrinkage_pct: 48.0,
      net_output_kg: 5000.0,
      reject_weight_kg: 200.0,
      yield_pct: 50.0,
      labor_hours: 32.0,
      operational_cost: 1850000.0,
      calculated_hpp_per_unit: 780.0,
      qc_moisture_ok: true,
      qc_particle_ok: true,
      status: 'COMPLETED',
      supervisor_id: userMap['KEPALA_PRODUKSI'],
    },
  });

  await prisma.productionBatch.upsert({
    where: { batch_number: 'PROD-2026-0002' },
    update: {},
    create: {
      batch_number: 'PROD-2026-0002',
      raw_input_id: raw1.id,
      product_id: mulsa.id,
      allocated_weight_kg: 8000.0,
      shrinkage_pct: 35.0,
      net_output_kg: 4960.0,
      reject_weight_kg: 240.0,
      yield_pct: 62.0,
      labor_hours: 20.0,
      operational_cost: 950000.0,
      calculated_hpp_per_unit: 490.0,
      qc_moisture_ok: true,
      qc_particle_ok: true,
      status: 'COMPLETED',
      supervisor_id: userMap['KEPALA_PRODUKSI'],
    },
  });

  await prisma.productionBatch.upsert({
    where: { batch_number: 'PROD-2026-0003' },
    update: {},
    create: {
      batch_number: 'PROD-2026-0003',
      raw_input_id: raw1.id,
      product_id: mediaTanam.id,
      allocated_weight_kg: 6000.0,
      shrinkage_pct: 58.0,
      net_output_kg: 2400.0,
      reject_weight_kg: 120.0,
      yield_pct: 40.0,
      labor_hours: 26.0,
      operational_cost: 1200000.0,
      calculated_hpp_per_unit: 1050.0,
      qc_moisture_ok: true,
      qc_particle_ok: true,
      status: 'COMPLETED',
      supervisor_id: userMap['KEPALA_PRODUKSI'],
    },
  });

  await prisma.productionBatch.upsert({
    where: { batch_number: 'PROD-2026-0004' },
    update: {},
    create: {
      batch_number: 'PROD-2026-0004',
      raw_input_id: raw1.id,
      product_id: briket.id,
      allocated_weight_kg: 5000.0,
      shrinkage_pct: 65.0,
      net_output_kg: 1600.0,
      reject_weight_kg: 150.0,
      yield_pct: 32.0,
      labor_hours: 28.0,
      operational_cost: 1500000.0,
      calculated_hpp_per_unit: 1580.0,
      qc_moisture_ok: true,
      qc_particle_ok: true,
      status: 'COMPLETED',
      supervisor_id: userMap['KEPALA_PRODUKSI'],
    },
  });

  // 7. Seed InventoryMovements (idempotent check via reference_code)
  const existingMovements = await prisma.inventoryMovement.count();
  if (existingMovements === 0) {
    await prisma.inventoryMovement.createMany({
      data: [
        {
          item_type: 'RAW_JANGKOS',
          movement_type: 'IN',
          quantity_kg: 12250.0,
          reference_code: 'WB-2026-0001',
          notes: 'Penerimaan otomatis hasil timbang DO-2026-0001',
        },
        {
          item_type: 'RAW_JANGKOS',
          movement_type: 'OUT',
          quantity_kg: 10000.0,
          reference_code: 'PROD-2026-0001',
          notes: 'Alokasi bahan baku untuk batch produksi kompos',
        },
        {
          item_type: 'FINISHED_GOOD',
          product_id: kompos.id,
          movement_type: 'IN',
          quantity_kg: 5000.0,
          reference_code: 'PROD-2026-0001',
          notes: 'Output lolos QC batch PROD-2026-0001',
        },
        {
          item_type: 'FINISHED_GOOD',
          product_id: kompos.id,
          movement_type: 'OUT',
          quantity_kg: 2000.0,
          reference_code: 'ORD-2026-0001',
          notes: 'Pengiriman pesanan B2B PT Agro Lestari Nusantara',
        },
      ],
    });
  }

  // 8. Seed Orders
  await prisma.order.upsert({
    where: { order_number: 'ORD-2026-0001' },
    update: {},
    create: {
      order_number: 'ORD-2026-0001',
      customer_id: customer1.id,
      product_id: kompos.id,
      quantity_kg: 2000.0,
      total_price: 2500000.0,
      order_status: 'COMPLETED',
      payment_status: 'PAID',
      sales_rep_id: userMap['PEMASARAN'],
      order_date: new Date('2026-12-03T10:30:00+07:00'),
    },
  });

  await prisma.order.upsert({
    where: { order_number: 'ORD-2026-0002' },
    update: {},
    create: {
      order_number: 'ORD-2026-0002',
      customer_id: customer2.id,
      product_id: mediaTanam.id,
      quantity_kg: 500.0,
      total_price: 825000.0,
      order_status: 'CONFIRMED',
      payment_status: 'UNPAID',
      sales_rep_id: userMap['PEMASARAN'],
      order_date: new Date('2026-12-05T14:15:00+07:00'),
    },
  });

  await prisma.order.upsert({
    where: { order_number: 'ORD-2026-0003' },
    update: {},
    create: {
      order_number: 'ORD-2026-0003',
      customer_id: customer1.id,
      product_id: mulsa.id,
      quantity_kg: 3000.0,
      total_price: 2550000.0,
      order_status: 'COMPLETED',
      payment_status: 'PAID',
      sales_rep_id: userMap['PEMASARAN'],
      order_date: new Date('2026-12-06T09:00:00+07:00'),
    },
  });

  await prisma.order.upsert({
    where: { order_number: 'ORD-2026-0004' },
    update: {},
    create: {
      order_number: 'ORD-2026-0004',
      customer_id: customer1.id,
      product_id: briket.id,
      quantity_kg: 1000.0,
      total_price: 2600000.0,
      order_status: 'COMPLETED',
      payment_status: 'PAID',
      sales_rep_id: userMap['PEMASARAN'],
      order_date: new Date('2026-12-08T11:20:00+07:00'),
    },
  });

  // 9. Seed OperationalExpenses
  const existingExpenses = await prisma.operationalExpense.count();
  if (existingExpenses === 0) {
    await prisma.operationalExpense.createMany({
      data: [
        {
          category: 'VARIABLE_PRODUCTION',
          description: 'Bio-aktivator EM4 & molase fermentasi batch Desember',
          amount: 1450000.0,
          expense_date: new Date('2026-12-02T00:00:00+07:00'),
          recorded_by_id: userMap['ADMIN_KEUANGAN'],
        },
        {
          category: 'COMPLIANCE_K3_APD',
          description: 'Pengadaan sepatu boot, sarung tangan, dan masker operator',
          amount: 950000.0,
          expense_date: new Date('2026-12-02T00:00:00+07:00'),
          recorded_by_id: userMap['ADMIN_KEUANGAN'],
        },
        {
          category: 'KPI_INCENTIVE',
          description: 'Insentif pencapaian rendemen >= 50% tim produksi',
          amount: 1200000.0,
          expense_date: new Date('2026-12-04T00:00:00+07:00'),
          recorded_by_id: userMap['ADMIN_KEUANGAN'],
        },
      ],
    });
  }

  console.log('Seed PT SERAYA JANGKOS selesai (7 akun, 2 supplier, 2 customer, 4 produk, DO, timbangan, produksi, order, biaya).');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
