"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import {
  INITIAL_BANNERS,
  INITIAL_COUPONS,
  INITIAL_CUSTOMERS,
  INITIAL_OFFLINE_BILLS,
  INITIAL_ONLINE_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  INITIAL_STAFF,
  INITIAL_STOCK_LEDGER,
} from "@/lib/mock-data";
import {
  Address,
  BannerAd,
  Coupon,
  Customer,
  OfflineBill,
  OnlineOrder,
  OnlineOrderStatus,
  Product,
  ShopSettings,
  StaffUser,
  StockLedgerEntry,
  StockReason,
} from "@/lib/types";

export interface CartItem {
  productId: string;
  variantId: string;
  productName: string;
  brand: string;
  slug: string;
  image: string;
  mlSize: string;
  sku: string;
  price: number;
  maxStock: number;
  qty: number;
}

interface AppStateContextValue {
  // Storefront data
  products: Product[];
  banners: BannerAd[];
  coupons: Coupon[];
  settings: ShopSettings;
  orders: OnlineOrder[];
  bills: OfflineBill[];
  customers: Customer[];
  stockLedger: StockLedgerEntry[];
  staff: StaffUser[];

  // Cart & Wishlist
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  addToCart: (product: Product, variantId: string, qty?: number) => void;
  updateCartQty: (variantId: string, qty: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;
  appliedCoupon: Coupon | null;
  applyCouponCode: (code: string) => { ok: boolean; message: string };
  clearCoupon: () => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;

  // Customer Auth UI
  activeCustomer: Customer | null;
  loginCustomer: (phone: string, dob: string) => { ok: boolean; error?: string };
  registerCustomerQuick: (name: string, phone: string, dob: string) => Customer;
  logoutCustomer: () => void;
  addCustomerAddress: (addr: Omit<Address, "id">) => void;
  setDefaultAddress: (addrId: string) => void;
  deleteCustomerAddress: (addrId: string) => void;

  // Checkout UI
  placeOrder: (params: {
    customerName: string;
    customerPhone: string;
    dob?: string;
    address: Address;
    razorpayPaymentId: string;
  }) => OnlineOrder;

  // Admin Auth UI
  adminLoggedIn: boolean;
  loginAdmin: (username: string, password: string) => boolean;
  logoutAdmin: () => void;

  // Admin mutations
  toggleProductActive: (productId: string) => void;
  saveProduct: (product: Product) => void;
  adjustStock: (params: {
    variantId: string;
    delta: number;
    reason: StockReason;
    refId: string;
    note?: string;
  }) => void;
  updateOrderStatus: (orderId: string, status: OnlineOrderStatus) => void;
  refundOrder: (orderId: string) => void;
  cancelOfflineBill: (billId: string) => void;
  toggleBannerActive: (bannerId: string) => void;
  saveBanner: (banner: BannerAd) => void;
  toggleCouponActive: (couponId: string) => void;
  saveCoupon: (coupon: Coupon) => void;
  toggleStaffActive: (staffId: string) => void;
  addStaffMember: (member: Omit<StaffUser, "id" | "billsCount" | "revenueHandled" | "lastActive">) => void;
  updateSettings: (next: ShopSettings) => void;

  // Toast
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [banners, setBanners] = useState<BannerAd[]>(INITIAL_BANNERS);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [settings, setSettings] = useState<ShopSettings>(INITIAL_SETTINGS);
  const [orders, setOrders] = useState<OnlineOrder[]>(INITIAL_ONLINE_ORDERS);
  const [bills, setBills] = useState<OfflineBill[]>(INITIAL_OFFLINE_BILLS);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [stockLedger, setStockLedger] = useState<StockLedgerEntry[]>(INITIAL_STOCK_LEDGER);
  const [staff, setStaff] = useState<StaffUser[]>(INITIAL_STAFF);

  const [cart, setCart] = useState<CartItem[]>([
    {
      productId: "prod-1",
      variantId: "var-1-50",
      productName: "Sultan Al Oudh Elixir",
      brand: "AMIN Signature",
      slug: "sultan-al-oudh-elixir",
      image: "/images/prod-oud-elixir.jpg",
      mlSize: "50ml",
      sku: "AMN-SAO-050",
      price: 3899,
      maxStock: 16,
      qty: 1,
    },
  ]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [wishlistIds, setWishlistIds] = useState<string[]>(["prod-2", "prod-8"]);

  const [activeCustomerId, setActiveCustomerId] = useState<string | null>("cust-1");
  const [adminLoggedIn, setAdminLoggedIn] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const activeCustomer = useMemo(
    () => customers.find((c) => c.id === activeCustomerId) ?? null,
    [customers, activeCustomerId]
  );

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.qty, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.price * item.qty, 0),
    [cart]
  );

  const addToCart = (product: Product, variantId: string, qty = 1) => {
    const variant = product.variants.find((v) => v.id === variantId);
    if (!variant || variant.stock <= 0) {
      showToast("This ML variant is currently out of stock.");
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.variantId === variantId);
      if (existing) {
        const nextQty = Math.min(existing.qty + qty, variant.stock);
        return prev.map((i) =>
          i.variantId === variantId ? { ...i, qty: nextQty } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId: variant.id,
          productName: product.name,
          brand: product.brand,
          slug: product.slug,
          image: product.images[0],
          mlSize: variant.mlSize,
          sku: variant.sku,
          price: variant.price,
          maxStock: variant.stock,
          qty: Math.min(qty, variant.stock),
        },
      ];
    });
    setCartDrawerOpen(true);
    showToast(`Added ${product.name} (${variant.mlSize}) to your cart`);
  };

  const updateCartQty = (variantId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(variantId);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.variantId === variantId
          ? { ...i, qty: Math.min(qty, i.maxStock) }
          : i
      )
    );
  };

  const removeFromCart = (variantId: string) => {
    setCart((prev) => prev.filter((i) => i.variantId !== variantId));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const applyCouponCode = (code: string) => {
    const normalized = code.trim().toUpperCase();
    const match = coupons.find((c) => c.code === normalized && c.isActive);
    if (!match) {
      return { ok: false, message: "Invalid or expired coupon code." };
    }
    if (cartSubtotal < match.minOrder) {
      return {
        ok: false,
        message: `Minimum cart total of ₹${match.minOrder} required for ${match.code}.`,
      };
    }
    setAppliedCoupon(match);
    showToast(`Coupon ${match.code} applied`);
    return { ok: true, message: `${match.code} applied successfully!` };
  };

  const clearCoupon = () => setAppliedCoupon(null);

  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? "Removed from Wishlist" : "Saved to Wishlist");
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const loginCustomer = (phone: string, dob: string) => {
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    if (cleanPhone.length !== 10 || !dob) {
      return {
        ok: false,
        error: "Invalid phone number or date of birth. Please verify and try again.",
      };
    }
    const found = customers.find((c) => c.phone === cleanPhone);
    if (found) {
      setActiveCustomerId(found.id);
      showToast(`Welcome back, ${found.name}`);
      return { ok: true };
    }
    const created: Customer = {
      id: `cust-${Date.now()}`,
      name: "Guest Connoisseur",
      phone: cleanPhone,
      dobSet: true,
      joinedAt: new Date().toISOString(),
      addresses: [],
      onlineOrdersCount: 0,
      offlineBillsCount: 0,
      totalSpend: 0,
      lastVisit: new Date().toISOString(),
    };
    setCustomers((prev) => [created, ...prev]);
    setActiveCustomerId(created.id);
    showToast("Signed in securely");
    return { ok: true };
  };

  const registerCustomerQuick = (name: string, phone: string, _dob: string) => {
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    const existing = customers.find((c) => c.phone === cleanPhone);
    if (existing) {
      setActiveCustomerId(existing.id);
      return existing;
    }
    const created: Customer = {
      id: `cust-${Date.now()}`,
      name: name.trim() || "Valued Customer",
      phone: cleanPhone,
      dobSet: true,
      joinedAt: new Date().toISOString(),
      addresses: [],
      onlineOrdersCount: 0,
      offlineBillsCount: 0,
      totalSpend: 0,
      lastVisit: new Date().toISOString(),
    };
    setCustomers((prev) => [created, ...prev]);
    setActiveCustomerId(created.id);
    return created;
  };

  const logoutCustomer = () => {
    setActiveCustomerId(null);
    showToast("Signed out");
  };

  const addCustomerAddress = (addr: Omit<Address, "id">) => {
    if (!activeCustomer) return;
    const newAddr: Address = { ...addr, id: `addr-${Date.now()}` };
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== activeCustomer.id) return c;
        const base = addr.isDefault
          ? c.addresses.map((a) => ({ ...a, isDefault: false }))
          : c.addresses;
        return { ...c, addresses: [...base, newAddr] };
      })
    );
    showToast("Delivery address saved");
  };

  const setDefaultAddress = (addrId: string) => {
    if (!activeCustomer) return;
    setCustomers((prev) =>
      prev.map((c) =>
        c.id !== activeCustomer.id
          ? c
          : {
              ...c,
              addresses: c.addresses.map((a) => ({
                ...a,
                isDefault: a.id === addrId,
              })),
            }
      )
    );
  };

  const deleteCustomerAddress = (addrId: string) => {
    if (!activeCustomer) return;
    setCustomers((prev) =>
      prev.map((c) =>
        c.id !== activeCustomer.id
          ? c
          : {
              ...c,
              addresses: c.addresses.filter((a) => a.id !== addrId),
            }
      )
    );
    showToast("Address removed");
  };

  const adjustStock = ({
    variantId,
    delta,
    reason,
    refId,
    note,
  }: {
    variantId: string;
    delta: number;
    reason: StockReason;
    refId: string;
    note?: string;
  }) => {
    let productName = "";
    let mlSize = "";
    let sku = "";
    let balanceAfter = 0;

    setProducts((prev) =>
      prev.map((prod) => ({
        ...prod,
        variants: prod.variants.map((v) => {
          if (v.id !== variantId) return v;
          const next = Math.max(0, v.stock + delta);
          productName = prod.name;
          mlSize = v.mlSize;
          sku = v.sku;
          balanceAfter = next;
          return { ...v, stock: next };
        }),
      }))
    );

    if (sku) {
      setStockLedger((prev) => [
        {
          id: `sl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          variantId,
          productName,
          mlSize,
          sku,
          change: delta,
          balanceAfter,
          reason,
          refId,
          userName: "Amin Khan (Owner)",
          note,
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
  };

  const placeOrder = ({
    customerName,
    customerPhone,
    dob,
    address,
    razorpayPaymentId,
  }: {
    customerName: string;
    customerPhone: string;
    dob?: string;
    address: Address;
    razorpayPaymentId: string;
  }) => {
    const customer = activeCustomer ?? registerCustomerQuick(customerName, customerPhone, dob || "01/01/1995");
    const subtotal = cartSubtotal;
    const discount = appliedCoupon
      ? appliedCoupon.type === "PERCENT"
        ? Math.round((subtotal * appliedCoupon.value) / 100)
        : appliedCoupon.value
      : 0;
    const deliveryCharge =
      subtotal - discount >= settings.freeDeliveryAbove ? 0 : settings.deliveryCharge;
    const total = Math.max(0, subtotal - discount + deliveryCharge);
    const orderNo = `AMN-2026-${1043 + orders.length}`;

    const newOrder: OnlineOrder = {
      id: `ord-${Date.now()}`,
      orderNo,
      customerId: customer.id,
      customerName: customerName || customer.name,
      customerPhone: customerPhone || customer.phone,
      items: cart.map((c) => ({
        productId: c.productId,
        variantId: c.variantId,
        productName: c.productName,
        brand: c.brand,
        image: c.image,
        mlSize: c.mlSize,
        sku: c.sku,
        qty: c.qty,
        unitPrice: c.price,
      })),
      subtotal,
      discount,
      couponCode: appliedCoupon?.code,
      deliveryCharge,
      total,
      paymentStatus: "PAID",
      razorpayOrderId: `order_${Date.now().toString(36)}`,
      razorpayPaymentId,
      orderStatus: "CONFIRMED",
      address,
      createdAt: new Date().toISOString(),
      timeline: [
        {
          status: "PLACED",
          label: "Order Placed & Razorpay Verified",
          timestamp: "Just now",
          note: `Payment ${razorpayPaymentId} captured`,
          completed: true,
        },
        {
          status: "CONFIRMED",
          label: "Confirmed by AMIN Boutique",
          timestamp: "Just now",
          completed: true,
        },
        { status: "PACKED", label: "Hand-Packing & Quality Check", completed: false },
        { status: "SHIPPED", label: "Dispatched via Express Courier", completed: false },
        { status: "DELIVERED", label: "Delivered", completed: false },
      ],
    };

    cart.forEach((item) => {
      adjustStock({
        variantId: item.variantId,
        delta: -item.qty,
        reason: "ONLINE_SALE",
        refId: orderNo,
      });
    });

    setOrders((prev) => [newOrder, ...prev]);
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customer.id
          ? {
              ...c,
              onlineOrdersCount: c.onlineOrdersCount + 1,
              totalSpend: c.totalSpend + total,
              lastVisit: new Date().toISOString(),
            }
          : c
      )
    );
    clearCart();
    return newOrder;
  };

  const loginAdmin = (username: string, password: string) => {
    if (!username.trim() || !password.trim()) return false;
    setAdminLoggedIn(true);
    showToast("Owner workspace unlocked");
    return true;
  };

  const logoutAdmin = () => {
    setAdminLoggedIn(false);
    showToast("Signed out of Admin Panel");
  };

  const toggleProductActive = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, isActive: !p.isActive } : p))
    );
    showToast("Product visibility updated");
  };

  const saveProduct = (product: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.map((p) => (p.id === product.id ? product : p));
      }
      return [product, ...prev];
    });
    showToast(`Saved ${product.name}`);
  };

  const updateOrderStatus = (orderId: string, status: OnlineOrderStatus) => {
    const flow: OnlineOrderStatus[] = [
      "PLACED",
      "CONFIRMED",
      "PACKED",
      "SHIPPED",
      "DELIVERED",
    ];
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const targetIdx = flow.indexOf(status);
        return {
          ...o,
          orderStatus: status,
          timeline: o.timeline.map((step) => {
            const idx = flow.indexOf(step.status);
            if (status === "CANCELLED") return step;
            return {
              ...step,
              completed: idx <= targetIdx,
              timestamp:
                idx === targetIdx && !step.timestamp ? "Updated now" : step.timestamp,
            };
          }),
        };
      })
    );
    showToast(`Order marked as ${status}`);
  };

  const refundOrder = (orderId: string) => {
    const ord = orders.find((o) => o.id === orderId);
    if (!ord) return;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, paymentStatus: "REFUNDED", orderStatus: "CANCELLED" }
          : o
      )
    );
    ord.items.forEach((item) => {
      adjustStock({
        variantId: item.variantId,
        delta: item.qty,
        reason: "CANCEL_RETURN",
        refId: ord.orderNo,
        note: "Razorpay refund processed",
      });
    });
    showToast(`Razorpay refund initiated for ${ord.orderNo}`);
  };

  const cancelOfflineBill = (billId: string) => {
    const bill = bills.find((b) => b.id === billId);
    if (!bill || bill.status === "CANCELLED") return;
    setBills((prev) =>
      prev.map((b) => (b.id === billId ? { ...b, status: "CANCELLED" } : b))
    );
    bill.items.forEach((item) => {
      adjustStock({
        variantId: item.variantId,
        delta: item.qty,
        reason: "CANCEL_RETURN",
        refId: bill.billNo,
        note: "Offline bill cancelled",
      });
    });
    showToast(`Bill ${bill.billNo} cancelled & stock restored`);
  };

  const toggleBannerActive = (bannerId: string) => {
    setBanners((prev) =>
      prev.map((b) => (b.id === bannerId ? { ...b, isActive: !b.isActive } : b))
    );
    showToast("Banner status updated");
  };

  const saveBanner = (banner: BannerAd) => {
    setBanners((prev) => {
      const exists = prev.some((b) => b.id === banner.id);
      return exists
        ? prev.map((b) => (b.id === banner.id ? banner : b))
        : [...prev, banner];
    });
    showToast("Banner saved");
  };

  const toggleCouponActive = (couponId: string) => {
    setCoupons((prev) =>
      prev.map((c) => (c.id === couponId ? { ...c, isActive: !c.isActive } : c))
    );
    showToast("Coupon updated");
  };

  const saveCoupon = (coupon: Coupon) => {
    setCoupons((prev) => [coupon, ...prev]);
    showToast(`Coupon ${coupon.code} created`);
  };

  const toggleStaffActive = (staffId: string) => {
    setStaff((prev) =>
      prev.map((s) => (s.id === staffId ? { ...s, isActive: !s.isActive } : s))
    );
    showToast("Staff account status updated");
  };

  const addStaffMember = (
    member: Omit<StaffUser, "id" | "billsCount" | "revenueHandled" | "lastActive">
  ) => {
    setStaff((prev) => [
      ...prev,
      {
        ...member,
        id: `staff-${Date.now()}`,
        billsCount: 0,
        revenueHandled: 0,
        lastActive: "Never signed in",
      },
    ]);
    showToast(`Helper account ${member.name} created`);
  };

  const updateSettings = (next: ShopSettings) => {
    setSettings(next);
    showToast("Shop & receipt settings saved");
  };

  return (
    <AppStateContext.Provider
      value={{
        products,
        banners,
        coupons,
        settings,
        orders,
        bills,
        customers,
        stockLedger,
        staff,
        cart,
        cartCount,
        cartSubtotal,
        cartDrawerOpen,
        setCartDrawerOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        appliedCoupon,
        applyCouponCode,
        clearCoupon,
        wishlistIds,
        toggleWishlist,
        activeCustomer,
        loginCustomer,
        registerCustomerQuick,
        logoutCustomer,
        addCustomerAddress,
        setDefaultAddress,
        deleteCustomerAddress,
        placeOrder,
        adminLoggedIn,
        loginAdmin,
        logoutAdmin,
        toggleProductActive,
        saveProduct,
        adjustStock,
        updateOrderStatus,
        refundOrder,
        cancelOfflineBill,
        toggleBannerActive,
        saveBanner,
        toggleCouponActive,
        saveCoupon,
        toggleStaffActive,
        addStaffMember,
        updateSettings,
        toastMessage,
        showToast,
      }}
    >
      {children}
      {toastMessage && (
        <div className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-full border border-[#C69749]/40 bg-[#111111] px-5 py-3 text-xs font-medium tracking-wide text-[#FAF8F4] shadow-2xl">
          <span className="h-2 w-2 rounded-full bg-[#D6B166]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used within AppStateProvider");
  return ctx;
}
