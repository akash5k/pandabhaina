"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface ImageUploadFieldProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}

export function ImageUploadField({
  value,
  onChange,
  label = "Profile Photo (PNG / JPG)",
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "pandas");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to upload image.");
        return;
      }

      onChange(data.url);
      toast.success("Profile photo uploaded");
    } catch {
      toast.error("Unable to upload image right now.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant">
        {label}
      </span>

      <div className="flex flex-wrap items-center gap-4 p-3 rounded-lg border border-outline-variant bg-surface">
        <div className="w-16 h-16 rounded-full overflow-hidden border border-outline-variant bg-surface-container-low flex items-center justify-center shrink-0">
          <img
            src={value || "/images/panda-avatar-placeholder.svg"}
            alt={value ? "Profile preview" : "Default Pujari avatar"}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex flex-col gap-1.5 flex-1 min-w-[180px]">
          <input
            ref={inputRef}
            type="file"
            accept=".png,.jpg,.jpeg,image/png,image/jpeg"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="rounded-full border-outline-variant text-secondary"
            >
              {uploading ? (
                <>
                  <Loader2
                    className="w-3.5 h-3.5 mr-1.5 animate-spin"
                    aria-hidden="true"
                  />
                  Uploading...
                </>
              ) : (
                <>
                  <ImagePlus className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                  {value ? "Change Photo" : "Upload Photo"}
                </>
              )}
            </Button>

            {value ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onChange("")}
                className="rounded-full text-destructive hover:bg-destructive/10"
              >
                <X className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
                Remove
              </Button>
            ) : null}
          </div>
          <p className="font-body text-[12px] text-on-surface-variant">
            PNG or JPG up to 10 MB.
          </p>
        </div>
      </div>
    </div>
  );
}
