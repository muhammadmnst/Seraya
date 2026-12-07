import { INTERNAL_ROLES } from "@/lib/auth";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { SalesExpensesClient } from "@/components/dashboard/SalesExpensesClient";

export default async function SalesPage() {
  const session = await requireRole(INTERNAL_ROLES);

  const [customersRaw, productsRaw, ordersRaw, expensesRaw] = await Promise.all([
    prisma.customer.findMany({ where: { is_active: true }, orderBy: { name: "asc" } }),
    prisma.product.findMany({ orderBy: { sku: "asc" } }),
    prisma.order.findMany({
      include: {
        customer: { select: { name: true, customer_type: true, payment_terms: true } },
        product: { select: { name: true, sku: true } },
      },
      orderBy: { order_date: "desc" },
    }),
    prisma.operationalExpense.findMany({
      include: { recorded_by: { select: { name: true } } },
      orderBy: { expense_date: "desc" },
    }),
  ]);

  const customers = customersRaw.map((c) => ({
    id: c.id,
    name: c.name,
    customer_type: c.customer_type,
    payment_terms: c.payment_terms,
  }));

  const products = productsRaw.map((p) => ({
    id: p.id,
    sku: p.sku,
    name: p.name,
    selling_price: Number(p.selling_price),
  }));

  const orders = ordersRaw.map((o) => ({
    id: o.id,
    order_number: o.order_number,
    customer_name: o.customer.name,
    customer_type: o.customer.customer_type,
    payment_terms: o.customer.payment_terms,
    product_name: o.product.name,
    quantity_kg: Number(o.quantity_kg),
    total_price: Number(o.total_price),
    order_status: o.order_status,
    payment_status: o.payment_status,
    order_date: o.order_date.toISOString(),
  }));

  const expenses = expensesRaw.map((e) => ({
    id: e.id,
    category: e.category,
    description: e.description,
    amount: Number(e.amount),
    expense_date: e.expense_date.toISOString(),
    recorded_by: e.recorded_by.name,
  }));

  return (
    <SalesExpensesClient
      customers={customers}
      products={products}
      orders={orders}
      expenses={expenses}
      userRole={session.role}
    />
  );
}
