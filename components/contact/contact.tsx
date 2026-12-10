"use client";

import { useState } from "react";
import { z } from "zod";
import { apiClient } from "@/lib/api";
import { SOCIAL_LINKS } from "@/constants";
import { copyToClipboard } from "@/utils/helpers";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Mail, Copy, Check, Send, Phone, Code2 } from "lucide-react";
import { FaGithub as Github, FaLinkedin as Linkedin, FaXTwitter as Twitter } from "react-icons/fa6";
import { toast } from "sonner";
import type { PublicProfile } from "@/lib/db/portfolio";

const contactFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please provide a valid email address"),
  subject: z.string().min(4, "Subject must be at least 4 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
  website: z.string().optional(),
});

type ContactFormData = z.infer<typeof contactFormSchema>;

export default function Contact({ profile }: { profile?: PublicProfile }) {
  const contactEmail = profile?.email || SOCIAL_LINKS.email;
  const contactPhone = profile?.phone || SOCIAL_LINKS.phone;
  const resumeUrl = profile?.resume_url || "/resume.pdf";
  const githubUrl = profile?.github_url || SOCIAL_LINKS.github;
  const linkedinUrl = profile?.linkedin_url || SOCIAL_LINKS.linkedin;
  const leetcodeUrl = profile?.leetcode_url || SOCIAL_LINKS.leetcode;
  const twitterUrl = profile?.twitter_url || SOCIAL_LINKS.twitter;

  const [formData, setFormData] = useState<ContactFormData>({
    name: "",
    email: "",
    subject: "",
    message: "",
    website: "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deliveryFallbackMailto, setDeliveryFallbackMailto] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const handleCopyEmail = async () => {
    const success = await copyToClipboard(contactEmail);
    if (success) {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const handleCopyPhone = async () => {
    const success = await copyToClipboard(contactPhone);
    if (success) {
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field error as user types
    if (errors[name as keyof ContactFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    // Client-side schema validation
    const result = contactFormSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof ContactFormData, string>> = {};
      result.error.issues.forEach((issue) => {
        const path = issue.path[0] as keyof ContactFormData;
        if (path) {
          fieldErrors[path] = issue.message;
        }
      });
      setErrors(fieldErrors);
      setIsSubmitting(false);
      toast.error("Form validation failed. Please check entries.");
      return;
    }

    // API Post submission
    setDeliveryFallbackMailto(null);
    try {
      const { data } = await apiClient.post<{
        success: boolean;
        message: string;
        delivered?: { email: boolean; database: boolean };
      }>(
        "/contact",
        formData
      );
      if (data.success) {
        toast.success(data.message || "Message dispatched successfully!");
        setFormData({ name: "", email: "", subject: "", message: "", website: "" });
      } else {
        toast.error(data.message || "Failed to forward message.");
      }
    } catch (err: unknown) {
      let errorMsg = "Server transmission failed.";
      let errorCode: string | undefined;
      if (err && typeof err === "object" && "response" in err) {
        const axiosErr = err as { response?: { data?: { message?: string; code?: string } } };
        if (axiosErr.response?.data?.message) {
          errorMsg = axiosErr.response.data.message;
        }
        errorCode = axiosErr.response?.data?.code;
      } else if (err instanceof Error) {
        errorMsg = err.message;
      }
      if (errorCode === "DELIVERY_UNCONFIGURED") {
        const mailto = `mailto:${contactEmail}?subject=${encodeURIComponent(formData.subject)}&body=${encodeURIComponent(`From: ${formData.name} (${formData.email})\n\n${formData.message}`)}`;
        setDeliveryFallbackMailto(mailto);
      }
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 bg-[#050509]">
      <div className="mx-auto max-w-7xl px-6">
        {/* Section Heading */}
        <div className="mb-14 text-center md:text-left">
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#8B5CF6]">
            09_comms
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F5F5FF] md:text-4xl font-sans">
            Get In Touch
          </h2>
          <div className="mt-2.5 h-1 w-12 rounded bg-gradient-to-r from-[#8B5CF6] to-[#21D4FD] mx-auto md:mx-0" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Column 1: Info and socials */}
          <div className="lg:col-span-5 space-y-6">
            <h3 className="text-lg font-bold text-text-secondary dark:text-zinc-100 uppercase tracking-wider">
              Connection Matrix
            </h3>
            <p className="text-text-body dark:text-zinc-400 text-xs md:text-sm leading-relaxed font-sans">
              Have an opening in your engineering team, a contract proposal, or want to collaborate
              on an AI/ML or full-stack project? Reach out directly via the form or email.
            </p>

            {/* Email copying widget */}
            <div className="flex items-center justify-between rounded-[20px] border border-border-primary bg-bg-card p-4 font-mono text-xs text-text-body dark:text-zinc-300 shadow-sm">
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-brand-primary dark:text-purple-400" />
                <span>{contactEmail}</span>
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="text-text-muted hover:text-text-primary dark:text-zinc-500 dark:hover:text-white transition-colors cursor-pointer"
                title="Copy email to clipboard"
              >
                {copiedEmail ? <Check size={14} className="text-[#21D4FD]" /> : <Copy size={14} />}
              </button>
            </div>

            {/* Phone copying widget */}
            <div className="flex items-center justify-between rounded-[20px] border border-border-primary bg-bg-card p-4 font-mono text-xs text-text-body dark:text-zinc-300 shadow-sm">
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-brand-primary dark:text-purple-400" />
                <span>{contactPhone}</span>
              </div>
              <button
                type="button"
                onClick={handleCopyPhone}
                className="text-text-muted hover:text-text-primary dark:text-zinc-500 dark:hover:text-white transition-colors cursor-pointer"
                title="Copy phone to clipboard"
              >
                {copiedPhone ? <Check size={14} className="text-[#21D4FD]" /> : <Copy size={14} />}
              </button>
            </div>

            {/* Social Icons links list */}
            <div className="flex items-center gap-4 select-none">
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-primary dark:border-zinc-900 bg-bg-card dark:bg-zinc-950/30 text-text-muted hover:text-brand-primary hover:border-brand-accent-light transition-all duration-300 shadow-sm"
                title="GitHub"
              >
                <Github size={16} />
              </a>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-primary dark:border-zinc-900 bg-bg-card dark:bg-zinc-950/30 text-text-muted hover:text-brand-primary hover:border-brand-accent-light transition-all duration-300 shadow-sm"
                title="LinkedIn"
              >
                <Linkedin size={16} />
              </a>
              <a
                href={leetcodeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-primary dark:border-zinc-900 bg-bg-card dark:bg-zinc-950/30 text-text-muted hover:text-brand-primary hover:border-brand-accent-light transition-all duration-300 shadow-sm"
                title="LeetCode"
              >
                <Code2 size={16} />
              </a>
              <a
                href={twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-primary dark:border-zinc-900 bg-bg-card dark:bg-zinc-950/30 text-text-muted hover:text-brand-primary hover:border-brand-accent-light transition-all duration-300 shadow-sm"
                title="Twitter X"
              >
                <Twitter size={16} />
              </a>
            </div>

            {/* Resume Download Action */}
            <div className="pt-2">
              <Button
                variant="outline"
                className="w-full flex items-center justify-center gap-2 cursor-pointer font-mono text-xs uppercase tracking-wider py-5 rounded-xl border-dashed"
                onClick={() => window.open(resumeUrl, "_blank")}
              >
                <span>DOWNLOAD_RESUME_PDF()</span>
              </Button>
            </div>

            {/* Google Map Placeholder Card */}
            <div className="rounded-[20px] overflow-hidden border border-border-primary h-48 relative bg-bg-card shadow-sm group">
              <iframe
                title="VIT Bhopal Location Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3670.302524673898!2d76.8488796759714!3d23.086057779127595!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x397c4146ffffffff%3A0xc0fb13a01799c952!2sVellore%20Institute%20of%20Technology%20(VIT)%20-%20Bhopal!5e0!3m2!1sen!2sin!4v1719945000000!5m2!1sen!2sin"
                className="w-full h-full border-0 filter grayscale dark:invert contrast-125 opacity-70 group-hover:opacity-100 transition-opacity duration-300"
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="absolute bottom-2 left-2 rounded-md bg-bg-glass backdrop-blur border border-brand-accent-light px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-brand-primary dark:text-purple-400 shadow-sm pointer-events-none">
                VIT Bhopal, India
              </div>
            </div>
          </div>

          {/* Column 2: Form */}
          <div className="lg:col-span-7 bg-bg-card border border-border-primary p-6 md:p-8 rounded-[20px] shadow-sm hover:shadow-md transition-all duration-300">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Honeypot anti-spam field hidden from real users */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formData.website ?? ""}
                  onChange={handleInputChange}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="name" className="font-mono text-[9px] uppercase tracking-wider text-zinc-500">
                    Sender Name
                  </label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g. John Doe"
                  />
                  {errors.name && <p className="text-[10px] text-red-500 font-mono mt-1">{errors.name}</p>}
                </div>

                <div className="space-y-1">
                  <label htmlFor="email" className="font-mono text-[9px] uppercase tracking-wider text-zinc-500">
                    Email Address
                  </label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="e.g. john@example.com"
                  />
                  {errors.email && <p className="text-[10px] text-red-500 font-mono mt-1">{errors.email}</p>}
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="subject" className="font-mono text-[9px] uppercase tracking-wider text-zinc-500">
                  Subject Line
                </label>
                <Input
                  id="subject"
                  name="subject"
                  type="text"
                  value={formData.subject}
                  onChange={handleInputChange}
                  placeholder="matrix integration inquiry..."
                />
                {errors.subject && <p className="text-[10px] text-red-500 font-mono mt-1">{errors.subject}</p>}
              </div>

              <div className="space-y-1">
                <label htmlFor="message" className="font-mono text-[9px] uppercase tracking-wider text-zinc-500">
                  Detailed Message
                </label>
                <Textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Enter details of your project here..."
                  className="min-h-[140px]"
                />
                {errors.message && <p className="text-[10px] text-red-500 font-mono mt-1">{errors.message}</p>}
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                variant="premium"
                className="w-full flex items-center justify-center gap-2 cursor-pointer mt-4"
              >
                {isSubmitting ? (
                  <span>TRANSMITTING...</span>
                ) : (
                  <>
                    <Send size={13} />
                    <span>DISPATCH_MESSAGE()</span>
                  </>
                )}
              </Button>

              {deliveryFallbackMailto && (
                <div className="rounded-xl border border-[#268BFF]/30 bg-[#050509] p-3.5 text-xs text-[#A1A1B5] flex flex-wrap items-center justify-between gap-3">
                  <span>Direct inbox is temporarily unavailable. Send via your email client instead:</span>
                  <a
                    href={deliveryFallbackMailto}
                    className="font-mono text-[11px] uppercase tracking-wider text-[#21D4FD] hover:underline"
                  >
                    Open Email Client →
                  </a>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
