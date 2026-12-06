import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Package,
  Truck,
  MapPin,
  ArrowRight,
  Clock,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderStatus } from '../types/store';
import { formatINR } from '../utils/commerce';
import { ProductImage } from '../components/ProductImage';

const TIMELINE_STEPS: { status: OrderStatus; label: string; detail: string }[] = [
  { status: 'Pending', label: 'Order Placed', detail: 'Order confirmed & inventory reserved' },
  { status: 'Processing', label: 'Packing & QC', detail: 'Footwear inspected & boxed for dispatch' },
  { status: 'Shipped', label: 'In Transit', detail: 'Dispatched via express courier partner' },
  { status: 'Delivered', label: 'Delivered', detail: 'Handed over at delivery address' },
];

export const OrderConfirmationPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { orders } = useStore();
  const [trackingOpen, setTrackingOpen] = useState(false);

  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#171717]">Order Not Found</h1>
        <p className="text-sm text-neutral-600 mt-2 mb-6">
          We couldn&apos;t locate order reference {orderId}.
        </p>
        <Link
          to="/catalog"
          className="inline-block px-6 py-3 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  const currentStageIndex = TIMELINE_STEPS.findIndex((s) => s.status === order.status);

  return (
    <div className="bg-[#F5F5F5] min-h-screen py-12 lg:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="bg-white border border-neutral-200 p-6 sm:p-10 space-y-8">
          {/* Confirmation Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 border-b border-neutral-200">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6 text-emerald-700" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                  Demo Order Confirmed
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171717] mt-1">
                  Thank you, {order.customerName}!
                </h1>
                <p className="text-sm text-neutral-600 mt-1">
                  Your test order has been recorded and size-wise inventory has been updated.
                </p>
              </div>
            </div>

            <div className="bg-[#F5F5F5] border border-neutral-200 px-4 py-3 text-left sm:text-right shrink-0">
              <span className="text-[11px] uppercase tracking-wider text-neutral-500 block">
                Order Reference
              </span>
              <span
                data-testid="confirmed-order-id"
                className="font-mono-tabular text-base font-bold text-[#171717]"
              >
                {order.id}
              </span>
            </div>
          </div>

          {/* Customer, Payment & ETA Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div className="p-4 bg-[#F5F5F5] border border-neutral-200">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-2">
                <MapPin className="w-3.5 h-3.5 text-[#F36B35]" />
                Delivery Address
              </div>
              <p className="font-semibold text-[#171717]">{order.customerName}</p>
              <p className="text-neutral-600 mt-0.5">{order.address}</p>
              <p className="text-neutral-600">
                {order.city}, {order.state} -{' '}
                <span className="font-mono-tabular">{order.pincode}</span>
              </p>
              <p className="text-neutral-500 text-xs mt-1 font-mono-tabular">
                +91 {order.mobile} · {order.email}
              </p>
            </div>

            <div className="p-4 bg-[#F5F5F5] border border-neutral-200">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-2">
                <Package className="w-3.5 h-3.5 text-[#F36B35]" />
                Payment Summary
              </div>
              <p className="font-semibold text-[#171717]">
                {order.paymentMethod === 'COD'
                  ? 'Cash on Delivery (COD)'
                  : 'Online Payment (Demo Mode)'}
              </p>
              <p className="text-xs text-neutral-600 mt-1">Status: {order.paymentStatus}</p>
              <p className="text-base font-bold text-[#171717] mt-3 tabular-nums">
                Total: {formatINR(order.totalAmount)}
              </p>
            </div>

            <div className="p-4 bg-[#F5F5F5] border border-neutral-200">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-2">
                <Truck className="w-3.5 h-3.5 text-[#F36B35]" />
                Estimated Delivery
              </div>
              <p className="font-semibold text-[#171717]">{order.estimatedDelivery}</p>
              <p className="text-xs text-neutral-600 mt-1">
                Current Status:{' '}
                <span className="font-semibold text-[#F36B35]">{order.status}</span>
              </p>
              <button
                type="button"
                onClick={() => setTrackingOpen((prev) => !prev)}
                className="mt-3 px-4 py-2 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#F36B35] transition-colors"
              >
                {trackingOpen ? 'Hide Order Tracking' : 'Track Order'}
              </button>
            </div>
          </div>

          {/* Interactive Track Order Timeline */}
          {trackingOpen && (
            <div
              data-testid="order-tracking-timeline"
              className="p-6 bg-[#F5F5F5] border border-neutral-200"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display text-base font-bold text-[#171717]">
                  Live Shipment Timeline — {order.id}
                </h2>
                <span className="text-xs text-neutral-500 font-mono-tabular">
                  Updated {new Date(order.createdAt).toLocaleDateString('en-IN')}
                </span>
              </div>

              {order.status === 'Cancelled' ? (
                <div className="flex items-center gap-3 text-sm text-red-700 bg-red-50 border border-red-200 p-4">
                  <XCircle className="w-5 h-5 shrink-0" />
                  <span>This order was cancelled. Inventory has been held or closed.</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  {TIMELINE_STEPS.map((step, idx) => {
                    const completed = idx <= currentStageIndex;
                    return (
                      <div
                        key={step.status}
                        className={`p-4 border ${
                          completed
                            ? 'bg-white border-[#171717]'
                            : 'bg-neutral-100 border-neutral-200 opacity-60'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          {completed ? (
                            <CheckCircle2 className="w-4 h-4 text-[#F36B35]" />
                          ) : (
                            <Clock className="w-4 h-4 text-neutral-400" />
                          )}
                          <span className="text-xs font-bold uppercase tracking-wider text-[#171717]">
                            {step.label}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-600">{step.detail}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Purchased Items */}
          <div>
            <h2 className="font-display text-lg font-bold text-[#171717] mb-4">
              Purchased Items
            </h2>
            <div className="divide-y divide-neutral-200 border-y border-neutral-200">
              {order.items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.colorName}`}
                  className="py-4 flex items-center gap-4"
                >
                  <div className="w-20 h-16 bg-[#F5F5F5] shrink-0 overflow-hidden">
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs uppercase tracking-wider text-neutral-500">
                      {item.brand}
                    </p>
                    <p className="font-semibold text-sm text-[#171717] truncate">{item.name}</p>
                    <p className="text-xs text-neutral-600 mt-0.5">
                      Size: <strong>UK {item.size}</strong> · {item.colorName} · Qty {item.quantity}
                    </p>
                  </div>
                  <div className="text-sm font-bold text-[#171717] tabular-nums">
                    {formatINR(item.subtotal)}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1.5 text-sm max-w-xs ml-auto">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(order.subtotal)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon ({order.couponCode})</span>
                  <span className="tabular-nums">-{formatINR(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Delivery</span>
                <span className="tabular-nums">
                  {order.deliveryCharge === 0 ? 'FREE' : formatINR(order.deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-neutral-300 font-bold text-base text-[#171717]">
                <span>Order Total</span>
                <span className="tabular-nums">{formatINR(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/account?tab=orders"
              className="text-sm font-semibold text-[#171717] hover:text-[#F36B35]"
            >
              View in My Orders →
            </Link>
            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#171717] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#F36B35] transition-colors"
            >
              Continue Shopping
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
