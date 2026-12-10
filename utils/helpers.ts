import { Metadata } from "next";
import { format, parseISO } from "date-fns";
import { siteConfig } from "@/app/metadata";
import { toast } from "sonner";

/**
 * Construct metadata dynamically for specific sub-routes.
 */
export function constructMetadata({
  title,
  description = siteConfig.description,
  image = siteConfig.ogImage,
  noIndex = false,
}: {
  title: string;
  description?: string;
  image?: string;
  noIndex?: boolean;
}): Metadata {
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: image }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    ...(noIndex && {
      robots: {
        index: false,
        follow: false,
      },
    }),
  };
}

/**
 * Format ISO date string into readable pattern.
 */
export function formatDate(dateString: string, formatPattern: string = "LLLL d, yyyy"): string {
  try {
    return format(parseISO(dateString), formatPattern);
  } catch (error) {
    console.error("Date formatting failed:", error);
    return dateString;
  }
}

/**
 * Safe local storage reading and writing wrappers.
 */
export const storageHelper = {
  get: <T>(key: string, fallback: T): T => {
    if (typeof window === "undefined") return fallback;
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : fallback;
    } catch {
      return fallback;
    }
  },
  set: <T>(key: string, value: T): void => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Local storage set failed:", error);
    }
  },
};

/**
 * Copy to clipboard wrapping and notification trigger.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Value copied to clipboard");
    return true;
  } catch (err) {
    console.error("Clipboard copy error:", err);
    toast.error("Failed to copy item to clipboard");
    return false;
  }
}

/**
 * Smooth scrolling scroll-to-element helper.
 */
export function scrollToSection(sectionId: string): void {
  const element = document.getElementById(sectionId);
  if (element) {
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

/**
 * Framer Motion common layout animations.
 */
export const fadeAnimations = {
  fadeUp: {
    initial: { opacity: 0, y: 15 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -15 },
    transition: { duration: 0.4, ease: "easeOut" },
  },
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.3, ease: "linear" },
  },
};
