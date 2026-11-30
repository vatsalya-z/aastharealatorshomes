"use client";

import React from "react";
import { Property } from "@/types/property";
import {
  DelayedEnquiryPopup,
  DelayedEnquiryPopupProps,
} from "@/components/common/DelayedEnquiryPopup";

export interface PropertyEnquiryModalProps extends DelayedEnquiryPopupProps {
  property: Property | null;
  isOpen: boolean;
  onClose: () => void;
  customTitle?: string;
  customSubtitle?: string;
  initialMessage?: string;
}

export function PropertyEnquiryModal(props: PropertyEnquiryModalProps) {
  return <DelayedEnquiryPopup {...props} />;
}
