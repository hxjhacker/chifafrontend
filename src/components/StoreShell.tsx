"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CartProvider } from "@/lib/cart";
import { SILICONE_PRO_ROUTE } from "@/lib/silicone-pro";
import { BackToTop, Footer, Header, ThemeSync, TopBar, WhatsAppFloat } from "./Chrome";
import { PixelLoader } from "./PixelLoader";

function ShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [formVisible, setFormVisible] = useState(false);
  useEffect(() => {
    if (pathname !== SILICONE_PRO_ROUTE || !("IntersectionObserver" in window)) return;
    const form = document.getElementById("order-form");
    if (!form) return;
    const observer = new IntersectionObserver(([entry]) => setFormVisible(entry.isIntersecting));
    observer.observe(form);
    return () => observer.disconnect();
  }, [pathname]);

  if (pathname?.startsWith("/mydashboard") || pathname?.startsWith("/admin")) {
    return (
      <>
        <ThemeSync />
        {children}
      </>
    );
  }
  if (pathname?.startsWith("/lp")) {
    return (
      <>
        <ThemeSync />
        <PixelLoader />
        {children}
      </>
    );
  }
  const raisedFloats = pathname === "/" || pathname.startsWith("/products/") || pathname.startsWith("/product/");
  return (
    <>
      <ThemeSync />
      <PixelLoader />
      <div className={pathname === "/" ? "hidden md:block" : undefined}>
        <TopBar />
        <Header />
      </div>
      {pathname === SILICONE_PRO_ROUTE ? (
        <div className="group/checkout contents" data-form-visible={formVisible}>
          {children}
        </div>
      ) : children}
      <div className={pathname === "/" ? "hidden md:block" : undefined}>
        <Footer />
      </div>
      {!(pathname === SILICONE_PRO_ROUTE && formVisible) && (
        <>
          <WhatsAppFloat raised={raisedFloats} />
          <BackToTop raised={raisedFloats} />
        </>
      )}
    </>
  );
}

export function StoreShell({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <ShellInner>{children}</ShellInner>
    </CartProvider>
  );
}
