"use client";

import type { ReactNode } from "react";
import { trackAffiliateClick, type AffiliateClickPayload } from "../lib/affiliate-tracking";

type AffiliateLinkProps = {
  href: string;
  paid: boolean;
  tracking: AffiliateClickPayload;
  className?: string;
  children: ReactNode;
};

/**
 * Outbound retailer anchor for resource kit pages.
 * Sets paid/unpaid `rel` attributes and fires a non-blocking zero-PII click event.
 */
export function AffiliateLink({ href, paid, tracking, className, children }: AffiliateLinkProps) {
  return (
    <a
      href={href}
      rel={paid ? "noopener noreferrer nofollow sponsored" : "noopener noreferrer nofollow"}
      className={className}
      onClick={() => {
        trackAffiliateClick(tracking);
      }}
    >
      {children}
    </a>
  );
}
