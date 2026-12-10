"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function GlobalImageFallback() {
  const pathname = usePathname();

  useEffect(() => {
    const applyFallback = (img) => {
      if (!(img instanceof HTMLImageElement)) return;
      const fallbackSrc = img.dataset.fallback || "/product-fallback.svg";

      // Avoid infinite loops if the fallback itself ever fails or was already applied for this src
      const currentAttrSrc = img.getAttribute("src") || "";
      if (currentAttrSrc === fallbackSrc || img.dataset.failedSrc === currentAttrSrc) {
        return;
      }

      img.dataset.failedSrc = currentAttrSrc;
      img.src = fallbackSrc;
    };

    const handleError = (event) => {
      if (event.target instanceof HTMLImageElement) {
        applyFallback(event.target);
      }
    };

    const checkBrokenImages = () => {
      document.querySelectorAll("img").forEach((img) => {
        const attrSrc = img.getAttribute("src");
        if (!attrSrc) {
          applyFallback(img);
        } else if (img.complete && img.naturalWidth === 0) {
          applyFallback(img);
        }
      });
    };

    window.addEventListener("error", handleError, true);
    checkBrokenImages();

    const observer = new MutationObserver(() => {
      checkBrokenImages();
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src"],
    });

    const timer = setTimeout(checkBrokenImages, 400);

    return () => {
      window.removeEventListener("error", handleError, true);
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [pathname]);

  return null;
}
