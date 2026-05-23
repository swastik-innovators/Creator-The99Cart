"use client";

import { Upload, Image as ImageIcon, FileCode, ChevronRight, ChevronLeft, CheckCircle, Loader2, AlertCircle } from "lucide-react";
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";

const STEPS = [
  { num: 1, label: "Basic info" },
  { num: 2, label: "Pricing" },
  { num: 3, label: "Upload files" },
  { num: 4, label: "Review & publish" },
];

export default function SellerAddProduct() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Templates");
  const [tags, setTags] = useState("");

  const [price, setPrice] = useState("");
  const [salePrice, setSalePrice] = useState("");

  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [thumbnailUploading, setThumbnailUploading] = useState(false);

  const [digitalFile, setDigitalFile] = useState<{ name: string; url: string; size: number } | null>(null);
  const [fileUploading, setFileUploading] = useState(false);

  const thumbnailRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const nextStep = () => {
    setError(null);
    if (currentStep === 1) {
      if (!title || title.trim().length < 3) {
        setError("Title must be at least 3 characters long.");
        return;
      }
      if (!shortDesc) {
        setError("Short description is required.");
        return;
      }
    }
    if (currentStep === 2) {
      if (!price || parseFloat(price) <= 0) {
        setError("Price must be a positive number.");
        return;
      }
      if (salePrice && parseFloat(salePrice) >= parseFloat(price)) {
        setError("Discount price must be less than the regular price.");
        return;
      }
    }
    if (currentStep === 3) {
      if (!thumbnailUrl) {
        setError("Please upload a product thumbnail.");
        return;
      }
      if (!digitalFile) {
        setError("Please upload your product ZIP/source package.");
        return;
      }
    }
    setCurrentStep(prev => Math.min(prev + 1, 4));
  };

  const prevStep = () => {
    setError(null);
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  // Upload Thumbnail to Cloudinary
  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setThumbnailUploading(true);
      setError(null);
      
      const formData = new FormData();
      formData.append("images", file);

      const token = localStorage.getItem("auth_token");
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

      const response = await fetch(`${API_URL}/upload/image?folder=products`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: formData
      });

      const res = await response.json();

      if (response.ok && res.success) {
        setThumbnailUrl(res.data.url);
      } else {
        setError(res.message || "Failed to upload thumbnail to Cloudinary.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to upload thumbnail.");
    } finally {
      setThumbnailUploading(false);
    }
  };

  // Upload ZIP Source Code Package to Supabase Storage
  const handleSourceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setFileUploading(true);
      setError(null);

      const formData = new FormData();
      formData.append("files", file);

      const token = localStorage.getItem("auth_token");
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

      const response = await fetch(`${API_URL}/upload/product-files?folder=product-files`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: formData
      });

      const res = await response.json();

      if (response.ok && res.success) {
        setDigitalFile({
          name: res.data.file_name,
          url: res.data.file_url,
          size: res.data.file_size
        });
      } else {
        setError(res.message || "Failed to upload pack to Supabase Storage.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to upload product ZIP pack.");
    } finally {
      setFileUploading(false);
    }
  };

  // Form submit to product controller
  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      setError(null);

      const token = localStorage.getItem("auth_token");
      if (!token) {
        setError("Authorization token missing. Please log in.");
        return;
      }

      const tagsArray = tags.split(",").map(t => t.trim()).filter(Boolean);

      const payload = {
        title,
        short_description: shortDesc,
        description,
        product_type: "digital",
        price: parseFloat(price),
        sale_price: salePrice ? parseFloat(salePrice) : undefined,
        currency: "USD",
        category_id: category,
        tags: tagsArray,
        thumbnail: thumbnailUrl,
        preview_images: [thumbnailUrl],
        status: "active",
        files: digitalFile ? [{
          file_name: digitalFile.name,
          file_url: digitalFile.url,
          file_size: digitalFile.size,
          storage_type: "supabase"
        }] : []
      };

      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      const response = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const res = await response.json();

      if (response.ok && res.success) {
        setIsSuccess(true);
      } else {
        setError(res.message || "Failed to submit product.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to create product listing.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setShortDesc("");
    setDescription("");
    setCategory("Templates");
    setTags("");
    setPrice("");
    setSalePrice("");
    setThumbnailUrl("");
    setDigitalFile(null);
    setIsSuccess(false);
    setCurrentStep(1);
  };

  if (isSuccess) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 bg-background rounded-3xl border border-border shadow-sm animate-in zoom-in-95 duration-300">
        <div className="w-20 h-20 bg-success/10 text-success rounded-full flex items-center justify-center mb-6 animate-bounce">
          <CheckCircle className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-extrabold text-foreground mb-2">Product Live & Online!</h2>
        <p className="text-muted max-w-md mb-8">Your product has been published successfully. It is now live in the global marketplace catalog and is instantly searchable!</p>
        <div className="flex gap-4">
          <button onClick={resetForm} className="px-8 py-3 bg-secondary text-white rounded-xl font-bold hover:opacity-95 transition-all">Add another</button>
          <Link href="/dashboard/seller/products" className="px-8 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/95 transition-all">Go to products</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground mb-1">Add new product</h1>
          <p className="text-muted text-sm">Step {currentStep} of {STEPS.length}: {STEPS[currentStep - 1].label}</p>
        </div>
        
        {/* Steps Indicator */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide py-1">
          {STEPS.map((step, i) => (
            <div key={i} className="flex items-center gap-2 shrink-0">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                currentStep >= step.num ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-light-bg border border-border text-muted'
               }`}>
                {currentStep > step.num ? <CheckCircle className="w-4 h-4" /> : step.num}
              </div>
              <span className={`text-xs font-bold whitespace-nowrap transition-colors duration-300 ${currentStep >= step.num ? 'text-foreground' : 'text-muted'}`}>{step.label}</span>
              {i < 3 && <div className={`w-8 h-0.5 mx-1 transition-colors duration-300 ${currentStep > step.num ? 'bg-primary' : 'bg-border'}`} />}
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-error/10 border border-error/20 text-error flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 animate-pulse" />
          <span className="font-semibold">{error}</span>
        </div>
      )}

      <div className="relative min-h-[500px]">
        <AnimatePresence mode="wait">
          {currentStep === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="bg-background border border-border rounded-2xl p-6 md:p-8">
                <h2 className="text-xl font-bold text-foreground mb-6 pb-4 border-b border-border flex items-center gap-2">
                  <span className="w-6 h-6 bg-primary/10 text-primary rounded text-xs flex items-center justify-center">1</span>
                  Basic information
                </h2>
                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">Product title</label>
                    <input 
                      type="text" 
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Premium SaaS Dashboard Template" 
                      className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm transition-all" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">Short description</label>
                    <input 
                      type="text" 
                      value={shortDesc}
                      onChange={(e) => setShortDesc(e.target.value)}
                      placeholder="A short punchy line to explain what your template does..." 
                      className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm transition-all" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">Full Description (Markdown supported)</label>
                    <textarea 
                      rows={6} 
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe your product in detail..." 
                      className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm resize-none transition-all" 
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-foreground">Category</label>
                      <select 
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm appearance-none cursor-pointer"
                      >
                        <option>UI Kits</option>
                        <option>Templates</option>
                        <option>Source Code</option>
                        <option>Icons</option>
                        <option>AI Prompts</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-foreground">Tags (Comma-separated)</label>
                      <input 
                        type="text" 
                        value={tags}
                        onChange={(e) => setTags(e.target.value)}
                        placeholder="nextjs, react, tailwind" 
                        className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" 
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-background border border-border rounded-2xl p-6 md:p-8"
            >
              <h2 className="text-xl font-bold text-foreground mb-6 pb-4 border-b border-border flex items-center gap-2">
                <span className="w-6 h-6 bg-primary/10 text-primary rounded text-xs flex items-center justify-center">2</span>
                Pricing & Licensing
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">Regular price ($ USD)</label>
                    <input 
                      type="number" 
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="49.00" 
                      className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">Discount price ($ USD - Optional)</label>
                    <input 
                      type="number" 
                      value={salePrice}
                      onChange={(e) => setSalePrice(e.target.value)}
                      placeholder="e.g. 39.00" 
                      className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" 
                    />
                  </div>
                </div>
                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">Currency</label>
                    <input type="text" value="USD" disabled className="w-full px-4 py-3 rounded-xl border border-border bg-muted text-muted text-sm cursor-not-allowed" />
                  </div>
                  <div className="p-4 rounded-xl bg-light-bg border border-border">
                    <p className="text-xs text-muted leading-relaxed italic">The regular price represents the default purchase price. If a discount is applied, it will render as a premium strike-through list across the main storefront explorer!</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="bg-background border border-border rounded-2xl p-6 md:p-8">
                <h2 className="text-xl font-bold text-foreground mb-6 pb-4 border-b border-border flex items-center gap-2">
                  <span className="w-6 h-6 bg-primary/10 text-primary rounded text-xs flex items-center justify-center">3</span>
                  Media & Assets Upload
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Thumbnail upload */}
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-foreground">Product Thumbnail (Image)</label>
                    <input 
                      type="file" 
                      ref={thumbnailRef} 
                      onChange={handleThumbnailUpload} 
                      accept="image/*" 
                      className="hidden" 
                    />
                    
                    <div 
                      onClick={() => thumbnailRef.current?.click()}
                      className="aspect-[4/3] border-2 border-dashed border-border rounded-2xl p-6 flex flex-col items-center justify-center text-center hover:border-primary/50 transition-colors cursor-pointer bg-light-bg/30 relative overflow-hidden"
                    >
                      {thumbnailUrl ? (
                        <Image src={thumbnailUrl} alt="Thumbnail preview" fill className="object-cover" />
                      ) : thumbnailUploading ? (
                        <div className="flex flex-col items-center">
                          <Loader2 className="w-10 h-10 text-primary animate-spin mb-2" />
                          <p className="text-xs font-bold text-primary">Uploading to Cloudinary...</p>
                        </div>
                      ) : (
                        <>
                          <ImageIcon className="w-10 h-10 text-muted mb-4" />
                          <p className="text-sm font-bold text-foreground mb-1">Upload Product Thumbnail</p>
                          <p className="text-xs text-muted">Supports high-res PNG, JPG (ratio 4:3)</p>
                        </>
                      )}
                    </div>
                  </div>

                  {/* ZIP files upload */}
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-foreground">Source Code / Templates ZIP Package</label>
                    <input 
                      type="file" 
                      ref={fileRef} 
                      onChange={handleSourceUpload} 
                      accept=".zip,.rar,.tar" 
                      className="hidden" 
                    />

                    <div 
                      onClick={() => fileRef.current?.click()}
                      className="aspect-[4/3] border-2 border-dashed border-border rounded-2xl p-6 flex flex-col items-center justify-center text-center hover:border-primary/50 transition-colors cursor-pointer bg-light-bg/30 relative overflow-hidden"
                    >
                      {digitalFile ? (
                        <div className="flex flex-col items-center text-success">
                          <CheckCircle className="w-10 h-10 mb-3" />
                          <p className="text-sm font-black truncate max-w-full px-4">{digitalFile.name}</p>
                          <p className="text-xs text-muted mt-1">{(digitalFile.size / (1024 * 1024)).toFixed(2)} MB • Supabase Cloud</p>
                        </div>
                      ) : fileUploading ? (
                        <div className="flex flex-col items-center">
                          <Loader2 className="w-10 h-10 text-primary animate-spin mb-2" />
                          <p className="text-xs font-bold text-primary">Streaming asset package to Supabase Storage...</p>
                        </div>
                      ) : (
                        <>
                          <FileCode className="w-10 h-10 text-muted mb-4" />
                          <p className="text-sm font-bold text-foreground mb-1">Upload main source ZIP</p>
                          <p className="text-xs text-muted">ZIP, RAR packages up to 100MB</p>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-background border border-border rounded-2xl p-6 md:p-8"
            >
              <h2 className="text-xl font-bold text-foreground mb-6 pb-4 border-b border-border flex items-center gap-2">
                <span className="w-6 h-6 bg-primary/10 text-primary rounded text-xs flex items-center justify-center">4</span>
                Final Review & Instant Publishing
              </h2>
              <div className="space-y-6">
                <div className="p-6 rounded-2xl bg-light-bg border border-border space-y-4">
                  <div className="flex justify-between border-b border-border pb-4">
                    <span className="text-sm text-muted">Product Title</span>
                    <span className="text-sm font-bold text-foreground truncate max-w-[250px]">{title}</span>
                  </div>
                  <div className="flex justify-between border-b border-border pb-4">
                    <span className="text-sm text-muted">Category</span>
                    <span className="text-sm font-bold text-foreground">{category}</span>
                  </div>
                  <div className="flex justify-between border-b border-border pb-4">
                    <span className="text-sm text-muted">Global Pricing</span>
                    <span className="text-sm font-black text-primary">{formatPrice(parseFloat(price))}</span>
                  </div>
                  {salePrice && (
                    <div className="flex justify-between border-b border-border pb-4">
                      <span className="text-sm text-muted">Promo Price</span>
                      <span className="text-sm font-black text-secondary">{formatPrice(parseFloat(salePrice))}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-start gap-3 p-4 rounded-xl bg-primary/5 border border-primary/10">
                  <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <p className="text-sm text-primary/80 font-medium">By clicking "Publish Now", you agree that your template complies with The99cart Marketplace standards. Your product will instantly launch online and be viewable by thousands of customers!</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-6 border-t border-border">
        <button 
          onClick={prevStep}
          disabled={currentStep === 1 || isSubmitting}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all ${
            currentStep === 1 ? 'opacity-0 pointer-events-none' : 'text-foreground hover:bg-light-bg border border-border'
          }`}
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        
        <div className="flex gap-3">
          {currentStep < 4 ? (
            <button 
              onClick={nextStep}
              className="flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all transform active:scale-95"
            >
              Continue <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button 
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all transform active:scale-95 disabled:opacity-70"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Publish Now"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
