"use client";

import { useState, useRef, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Upload, ImageIcon, FileCode, ChevronRight, ChevronLeft, CheckCircle, 
  Loader2, AlertCircle, Sparkles, Plus, Trash2, HelpCircle, 
  Bold, Italic, Link as LinkIcon, List, Eye, Settings, HelpCircle as HelpIcon
} from "lucide-react";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";

const STEPS = [
  { num: 1, label: "Core Details" },
  { num: 2, label: "Digital Delivery" },
  { num: 3, label: "Pricing & Stock" },
  { num: 4, label: "AI & Marketing" },
];

const CATEGORY_TREE: Record<string, string[]> = {
  "Code & Templates": ["Next.js & React Templates", "WordPress Themes & Plugins", "Mobile App Source Code", "SaaS Boilerplates", "Backend Scripts"],
  "UI & Design Assets": ["Figma Files (.fig)", "SVG & Vector Icon Packs", "3D Models & Assets", "Premium Fonts", "Brand Identity Kits"],
  "AI & Automation": ["ChatGPT & Claude Prompts", "Midjourney Prompts", "Workflow Automation Templates"],
  "Digital Books & Guides": ["Notion Templates", "PDF E-books & Guides", "Pitch Decks"],
  "Audio & Video Tools": ["Sound Effects & Loops", "Video Overlays & LUTs", "After Effects Templates"],
  "Professional Services": ["Setup & Custom Installation", "Custom UI/UX Consultation", "Technical Code Audits"]
};

interface EditProps {
  params: Promise<{ id: string }>;
}

export default function SellerEditProduct({ params }: EditProps) {
  const router = useRouter();
  const { id } = use(params);
  
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // STEP 1: Core Details
  const [title, setTitle] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Code & Templates");
  const [subcategory, setSubcategory] = useState("Next.js & React Templates");
  const [tags, setTags] = useState("");
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);

  // STEP 2: Digital Delivery & Technical Specs
  const [deliveryType, setDeliveryType] = useState<"upload" | "link">("upload");
  const [digitalLink, setDigitalLink] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [fileSize, setFileSize] = useState("");
  const [fileFormat, setFileFormat] = useState("");
  const [keyFeatures, setKeyFeatures] = useState<string[]>([""]);
  const [digitalFile, setDigitalFile] = useState<{ name: string; url: string; size: number } | null>(null);
  const [fileUploading, setFileUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Thumbnail upload
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [thumbnailUploading, setThumbnailUploading] = useState(false);
  const thumbnailRef = useRef<HTMLInputElement>(null);

  // STEP 3: Pricing & Stock
  const [price, setPrice] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [gst, setGst] = useState("0");
  const [sku, setSku] = useState("");
  const [status, setStatus] = useState("active");
  const [stock, setStock] = useState("100");

  // STEP 4: AI & Marketing
  const [aiLoading, setAiLoading] = useState(false);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [faqs, setFaqs] = useState<Array<{ question: string; answer: string }>>([]);
  const [testimonials, setTestimonials] = useState<Array<{ name: string; comment: string; rating: number; date: string }>>([]);

  // Fetch product on mount
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("auth_token");
        if (!token) return;
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

        const response = await fetch(`${API_URL}/products/my-products/${id}`, {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const res = await response.json();

        if (response.ok && res.success && res.data) {
          const p = res.data;
          setTitle(p.title);
          setShortDesc(p.short_description || "");
          setDescription(p.description || "");
          setCategory(p.category_id || "Code & Templates");
          setSubcategory(p.subcategory_id || "Next.js & React Templates");
          setTags(p.tags?.join(", ") || "");
          setSelectedLabels(p.labels || []);
          setDemoUrl(p.demo_url || "");
          setFileSize(p.file_size || "");
          setFileFormat(p.file_format || "");
          setKeyFeatures(p.key_features && p.key_features.length > 0 ? p.key_features : [""]);
          setPrice(p.price.toString());
          setSalePrice(p.sale_price ? p.sale_price.toString() : "");
          setGst(p.gst ? p.gst.toString() : "0");
          setSku(p.sku || "");
          setStock(p.stock.toString());
          setStatus(p.status);
          setThumbnailUrl(p.thumbnail || "");
          setSeoTitle(p.seo_title || "");
          setSeoDescription(p.seo_description || "");
          setFaqs(p.faqs || []);
          setTestimonials(p.testimonials || []);

          if (p.digital_link) {
            setDeliveryType("link");
            setDigitalLink(p.digital_link);
          } else if (p.product_files && p.product_files.length > 0) {
            setDeliveryType("upload");
            setDigitalFile({
              name: p.product_files[0].file_name,
              url: p.product_files[0].file_url,
              size: p.product_files[0].file_size
            });
          }
        } else {
          setError(res.message || "Failed to load product details.");
        }
      } catch (err) {
        console.error(err);
        setError("Error communicating with servers.");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const addKeyFeature = () => setKeyFeatures([...keyFeatures, ""]);
  const removeKeyFeature = (index: number) => setKeyFeatures(keyFeatures.filter((_, i) => i !== index));
  const updateKeyFeature = (val: string, index: number) => {
    const updated = [...keyFeatures];
    updated[index] = val;
    setKeyFeatures(updated);
  };

  const addFaq = () => setFaqs([...faqs, { question: "", answer: "" }]);
  const removeFaq = (index: number) => setFaqs(faqs.filter((_, i) => i !== index));
  const updateFaq = (field: "question" | "answer", val: string, index: number) => {
    const updated = [...faqs];
    updated[index][field] = val;
    setFaqs(updated);
  };

  const addTestimonial = () => setTestimonials([...testimonials, { name: "", comment: "", rating: 5, date: new Date().toISOString().split('T')[0] }]);
  const removeTestimonial = (index: number) => setTestimonials(testimonials.filter((_, i) => i !== index));
  const updateTestimonial = (field: string, val: any, index: number) => {
    const updated = [...testimonials] as any;
    updated[index][field] = val;
    setTestimonials(updated);
  };

  const toggleLabel = (label: string) => {
    setSelectedLabels(prev => prev.includes(label) ? prev.filter(l => l !== label) : [...prev, label]);
  };

  // Custom HTML Editor actions
  const injectHtmlTag = (tag: string, placeholder = "") => {
    const textarea = document.getElementById("product-description-editor") as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selectedText = text.substring(start, end) || placeholder;

    let replacement = "";
    if (tag === "bold") replacement = `<strong>${selectedText}</strong>`;
    else if (tag === "italic") replacement = `<em>${selectedText}</em>`;
    else if (tag === "h2") replacement = `<h2>${selectedText}</h2>`;
    else if (tag === "h3") replacement = `<h3>${selectedText}</h3>`;
    else if (tag === "list") replacement = `<ul>\n  <li>${selectedText || "Item 1"}</li>\n  <li>Item 2</li>\n</ul>`;
    else if (tag === "link") replacement = `<a href="https://example.com" target="_blank" rel="noopener noreferrer">${selectedText || "Link Text"}</a>`;
    else if (tag === "image") replacement = `<img src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800" alt="Product Image" className="rounded-2xl my-4" />`;
    else if (tag === "video") replacement = `<div className="aspect-video my-4"><iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" className="w-full h-full rounded-2xl" allowFullScreen></iframe></div>`;

    setDescription(text.substring(0, start) + replacement + text.substring(end));
    textarea.focus();
  };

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
        headers: { "Authorization": `Bearer ${token}` },
        body: formData
      });
      const res = await response.json();
      if (response.ok && res.success) {
        setThumbnailUrl(res.data.url);
      } else {
        setError(res.message || "Failed to upload cover thumbnail image.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to upload thumbnail.");
    } finally {
      setThumbnailUploading(false);
    }
  };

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
        headers: { "Authorization": `Bearer ${token}` },
        body: formData
      });
      const res = await response.json();
      if (response.ok && res.success) {
        setDigitalFile({
          name: res.data.file_name,
          url: res.data.file_url,
          size: res.data.file_size
        });
        setFileSize(`${(res.data.file_size / (1024 * 1024)).toFixed(2)} MB`);
        setFileFormat(res.data.file_name.split('.').pop()?.toUpperCase() || "ZIP");
      } else {
        setError(res.message || "Failed to upload file package.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to upload source file ZIP.");
    } finally {
      setFileUploading(false);
    }
  };

  const triggerAiGenerator = async () => {
    if (!title) {
      setError("Product Title is required to run the AI Listing Assistant.");
      return;
    }
    setAiLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("auth_token");
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      const response = await fetch(`${API_URL}/products/generate-listing`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ title, keywords: tags })
      });
      const res = await response.json();
      if (response.ok && res.success) {
        const ai = res.data;
        setDescription(ai.description);
        setSeoTitle(ai.title);
        setSeoDescription(ai.seo_description);
        setTags(ai.tags.join(", "));
        setFaqs(ai.faqs);
      }
    } catch (err) {
      console.error(err);
      setError("AI generation failed.");
    } finally {
      setAiLoading(false);
    }
  };

  const nextStep = () => {
    setError(null);
    if (currentStep === 1) {
      if (!title || title.trim().length < 3) {
        setError("Product Title is required (min 3 characters).");
        return;
      }
      if (!shortDesc) {
        setError("Short Description summary is required.");
        return;
      }
    }
    if (currentStep === 2) {
      if (deliveryType === "upload" && !digitalFile) {
        setError("Please upload the ZIP source file package.");
        return;
      }
      if (deliveryType === "link" && !digitalLink) {
        setError("Please provide a valid download link URL.");
        return;
      }
    }
    if (currentStep === 3) {
      if (!price || parseFloat(price) <= 0) {
        setError("Base retail price must be a positive number.");
        return;
      }
    }
    setCurrentStep(prev => Math.min(prev + 1, 4));
  };

  const prevStep = () => {
    setError(null);
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      setError(null);

      const token = localStorage.getItem("auth_token");
      if (!token) {
        setError("Authentication missing. Log in again.");
        return;
      }

      const tagsArray = tags.split(",").map(t => t.trim()).filter(Boolean);
      const cleanFeatures = keyFeatures.map(f => f.trim()).filter(Boolean);

      const payload = {
        title,
        short_description: shortDesc,
        description,
        product_type: "digital",
        price: parseFloat(price),
        sale_price: salePrice ? parseFloat(salePrice) : null,
        currency: "USD",
        category_id: category,
        subcategory_id: subcategory,
        tags: tagsArray,
        labels: selectedLabels,
        gst: parseFloat(gst),
        sku,
        stock: parseInt(stock, 10) || 0,
        status,
        thumbnail: thumbnailUrl,
        preview_images: [thumbnailUrl],
        demo_url: demoUrl || null,
        file_size: fileSize || null,
        file_format: fileFormat || null,
        key_features: cleanFeatures,
        faqs,
        testimonials,
        digital_link: deliveryType === "link" ? digitalLink : null,
        files: deliveryType === "upload" && digitalFile ? [{
          file_name: digitalFile.name,
          file_url: digitalFile.url,
          file_size: digitalFile.size,
          storage_type: "supabase"
        }] : []
      };

      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      const response = await fetch(`${API_URL}/products/${id}`, {
        method: "PATCH",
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
        setError(res.message || "Failed to update product details.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to save edits.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-center gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-sm font-bold text-muted">Fetching product information from servers...</p>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl animate-in zoom-in-95">
        <div className="w-20 h-20 bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/20 flex items-center justify-center mb-6">
          <CheckCircle className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-black text-white mb-2">Product updated successfully!</h2>
        <p className="text-slate-400 max-w-md mb-8">All details and file mappings have been instantly synchronized to your storefront.</p>
        <Link href="/dashboard/seller/products" className="px-8 py-3.5 bg-primary text-white font-bold rounded-xl hover:bg-primary/95 transition-all shadow-md">Go back to catalog</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-foreground mb-1">Edit product details</h1>
          <p className="text-muted text-sm">Step {currentStep} of {STEPS.length}: {STEPS[currentStep - 1].label}</p>
        </div>
        
        {/* Steps Indicator */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide py-1">
          {STEPS.map((step, i) => (
            <div key={i} className="flex items-center gap-2 shrink-0">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                currentStep >= step.num ? 'bg-primary text-white shadow-lg' : 'bg-light-bg border border-border text-muted'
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
          {/* STEP 1: Core Details */}
          {currentStep === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-6">
                <h2 className="text-xl font-bold text-foreground pb-4 border-b border-border flex items-center gap-2">
                  <span className="w-6 h-6 bg-primary/10 text-primary rounded text-xs flex items-center justify-center">1</span>
                  Core product details
                </h2>
                
                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">Product Title</label>
                    <input 
                      type="text" 
                      value={title} 
                      onChange={(e) => setTitle(e.target.value)} 
                      placeholder="e.g. Next.js 15 Clean Admin Template Boilerplate" 
                      className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" 
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">Short description</label>
                    <input 
                      type="text" 
                      value={shortDesc} 
                      onChange={(e) => setShortDesc(e.target.value)} 
                      placeholder="e.g. Full-stack developer boilerplate with Postgres, next-auth, and clean Tailwind grids" 
                      className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" 
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-bold text-foreground">Long description (WYSIWYG HTML Support)</label>
                      <button onClick={triggerAiGenerator} disabled={aiLoading} className="text-xs font-black text-primary hover:underline flex items-center gap-1">
                        {aiLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />} Rewrite description with AI
                      </button>
                    </div>

                    {/* Custom HTML Editor Toolbar */}
                    <div className="border border-border rounded-xl bg-light-bg overflow-hidden">
                      <div className="flex flex-wrap items-center gap-1 p-2 bg-background border-b border-border">
                        <button type="button" onClick={() => injectHtmlTag("bold")} className="p-2 hover:bg-light-bg rounded-lg text-muted hover:text-foreground" title="Bold text"><Bold className="w-4 h-4" /></button>
                        <button type="button" onClick={() => injectHtmlTag("italic")} className="p-2 hover:bg-light-bg rounded-lg text-muted hover:text-foreground" title="Italic text"><Italic className="w-4 h-4" /></button>
                        <button type="button" onClick={() => injectHtmlTag("h2")} className="p-2 hover:bg-light-bg rounded-lg text-xs font-bold text-muted hover:text-foreground" title="Heading 2">H2</button>
                        <button type="button" onClick={() => injectHtmlTag("h3")} className="p-2 hover:bg-light-bg rounded-lg text-xs font-bold text-muted hover:text-foreground" title="Heading 3">H3</button>
                        <button type="button" onClick={() => injectHtmlTag("list")} className="p-2 hover:bg-light-bg rounded-lg text-muted hover:text-foreground" title="Unordered List"><List className="w-4 h-4" /></button>
                        <button type="button" onClick={() => injectHtmlTag("link")} className="p-2 hover:bg-light-bg rounded-lg text-muted hover:text-foreground" title="Insert Link"><LinkIcon className="w-4 h-4" /></button>
                        <button type="button" onClick={() => injectHtmlTag("image")} className="p-2 hover:bg-light-bg rounded-lg text-muted hover:text-foreground" title="Insert Image Box"><ImageIcon className="w-4 h-4" /></button>
                        <button type="button" onClick={() => injectHtmlTag("video")} className="p-2 hover:bg-light-bg rounded-lg text-muted hover:text-foreground" title="Embed YouTube Video"><Eye className="w-4 h-4" /></button>
                      </div>
                      <textarea 
                        id="product-description-editor"
                        rows={8} 
                        value={description} 
                        onChange={(e) => setDescription(e.target.value)} 
                        placeholder="Insert HTML tags or select text and use the format bar above..." 
                        className="w-full p-4 bg-transparent focus:outline-none text-sm resize-none" 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-foreground">Marketplace Category</label>
                      <select 
                        value={category} 
                        onChange={(e) => setCategory(e.target.value)} 
                        className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm appearance-none cursor-pointer"
                      >
                        {Object.keys(CATEGORY_TREE).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-foreground">Subcategory</label>
                      <select 
                        value={subcategory} 
                        onChange={(e) => setSubcategory(e.target.value)} 
                        className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm appearance-none cursor-pointer"
                      >
                        {(CATEGORY_TREE[category] || []).map(sub => <option key={sub} value={sub}>{sub}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">Product Search Tags (Comma separated)</label>
                    <input 
                      type="text" 
                      value={tags} 
                      onChange={(e) => setTags(e.target.value)} 
                      placeholder="nextjs, figma, design-kit, saas" 
                      className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" 
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">Product Listing Labels (Check all that apply)</label>
                    <div className="flex flex-wrap gap-2">
                      {["New", "Trending", "Sale", "Best Seller"].map(label => {
                        const isSelected = selectedLabels.includes(label);
                        return (
                          <button 
                            key={label}
                            type="button"
                            onClick={() => toggleLabel(label)}
                            className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                              isSelected 
                                ? "bg-primary/10 border-primary text-primary" 
                                : "bg-light-bg border-border text-muted hover:border-muted-border"
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Digital Delivery */}
          {currentStep === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-6">
                <h2 className="text-xl font-bold text-foreground pb-4 border-b border-border flex items-center gap-2">
                  <span className="w-6 h-6 bg-primary/10 text-primary rounded text-xs flex items-center justify-center">2</span>
                  Delivery files & media cover
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Thumbnail Cover */}
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-foreground">Thumbnail Cover Image</label>
                    <input 
                      type="file" 
                      ref={thumbnailRef} 
                      onChange={handleThumbnailUpload} 
                      accept="image/*" 
                      className="hidden" 
                    />
                    <div 
                      onClick={() => thumbnailRef.current?.click()}
                      className="aspect-[4/3] border-2 border-dashed border-border rounded-2xl p-6 flex flex-col items-center justify-center text-center hover:border-primary/50 transition-colors cursor-pointer bg-light-bg/30 relative overflow-hidden shadow-inner"
                    >
                      {thumbnailUrl ? (
                        <img src={thumbnailUrl} alt="Cover Thumbnail" className="absolute inset-0 w-full h-full object-cover" />
                      ) : thumbnailUploading ? (
                        <div className="text-center">
                          <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-2" />
                          <p className="text-xs font-bold text-primary">Streaming cover to cloud...</p>
                        </div>
                      ) : (
                        <>
                          <ImageIcon className="w-10 h-10 text-muted mb-4" />
                          <p className="text-sm font-bold text-foreground mb-1">Upload Cover Image</p>
                          <p className="text-xs text-muted">Supports high-res PNG, JPG (ratio 4:3)</p>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Delivery Files */}
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-foreground">Product Delivery System</label>
                    <div className="grid grid-cols-2 gap-2 p-1 bg-light-bg border border-border rounded-xl">
                      <button type="button" onClick={() => setDeliveryType("upload")} className={`py-2 text-xs font-bold rounded-lg transition-all ${deliveryType === 'upload' ? 'bg-background text-foreground shadow' : 'text-muted'}`}>Direct ZIP Upload</button>
                      <button type="button" onClick={() => setDeliveryType("link")} className={`py-2 text-xs font-bold rounded-lg transition-all ${deliveryType === 'link' ? 'bg-background text-foreground shadow' : 'text-muted'}`}>External Link URL</button>
                    </div>

                    {deliveryType === "upload" ? (
                      <div>
                        <input 
                          type="file" 
                          ref={fileRef} 
                          onChange={handleSourceUpload} 
                          accept=".zip,.rar,.tar" 
                          className="hidden" 
                        />
                        <div 
                          onClick={() => fileRef.current?.click()}
                          className="aspect-[1.5] border-2 border-dashed border-border rounded-2xl p-6 flex flex-col items-center justify-center text-center hover:border-primary/50 transition-colors cursor-pointer bg-light-bg/30 relative overflow-hidden"
                        >
                          {digitalFile ? (
                            <div className="flex flex-col items-center text-emerald-500">
                              <CheckCircle className="w-10 h-10 mb-3" />
                              <p className="text-sm font-black truncate max-w-[200px]">{digitalFile.name}</p>
                              <p className="text-xs text-muted mt-1">{(digitalFile.size / (1024 * 1024)).toFixed(2)} MB • Cloud storage</p>
                            </div>
                          ) : fileUploading ? (
                            <div className="text-center">
                              <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-2" />
                              <p className="text-xs font-bold text-primary">Uploading ZIP package...</p>
                            </div>
                          ) : (
                            <>
                              <FileCode className="w-10 h-10 text-muted mb-4" />
                              <p className="text-sm font-bold text-foreground mb-1">Upload ZIP archive file</p>
                              <p className="text-xs text-muted">Supports ZIP up to 100MB</p>
                            </>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2 pt-2">
                        <label className="text-xs font-bold text-foreground">Secure External Download URL</label>
                        <input 
                          type="url" 
                          value={digitalLink} 
                          onChange={(e) => setDigitalLink(e.target.value)} 
                          placeholder="https://drive.google.com/... or secure box link" 
                          className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" 
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-border">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">Demo Preview Link (Live Demo URL)</label>
                    <input 
                      type="url" 
                      value={demoUrl} 
                      onChange={(e) => setDemoUrl(e.target.value)} 
                      placeholder="e.g. https://boilderplate-demo.vercel.app" 
                      className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" 
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-foreground">File Size</label>
                      <input 
                        type="text" 
                        value={fileSize} 
                        onChange={(e) => setFileSize(e.target.value)} 
                        placeholder="e.g. 15.4 MB" 
                        className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-foreground">File Format</label>
                      <input 
                        type="text" 
                        value={fileFormat} 
                        onChange={(e) => setFileFormat(e.target.value)} 
                        placeholder="e.g. ZIP, FIG, PDF" 
                        className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" 
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-border">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-bold text-foreground">Key Specs / Features list (Bullet Highlights)</label>
                    <button type="button" onClick={addKeyFeature} className="text-xs font-bold text-primary flex items-center gap-1"><Plus className="w-3 h-3" /> Add Item</button>
                  </div>
                  {keyFeatures.map((feat, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <input 
                        type="text" 
                        value={feat} 
                        onChange={(e) => updateKeyFeature(e.target.value, i)} 
                        placeholder={`Feature highlight #${i + 1}`} 
                        className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-xs" 
                      />
                      {keyFeatures.length > 1 && (
                        <button type="button" onClick={() => removeKeyFeature(i)} className="p-2 border border-border rounded-xl text-error hover:bg-error/5"><Trash2 className="w-4 h-4" /></button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 3: Pricing & Stock */}
          {currentStep === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-6">
              <h2 className="text-xl font-bold text-foreground pb-4 border-b border-border flex items-center gap-2">
                <span className="w-6 h-6 bg-primary/10 text-primary rounded text-xs flex items-center justify-center">3</span>
                Pricing, taxation & availability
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
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">GST/Tax slab (%)</label>
                    <select 
                      value={gst} 
                      onChange={(e) => setGst(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm appearance-none cursor-pointer"
                    >
                      <option value="0">0% (Tax Exempt / Standard Digital)</option>
                      <option value="5">5% (Utility scripts / ebooks)</option>
                      <option value="12">12% (Design templates)</option>
                      <option value="18">18% (Commercial software boilerplates)</option>
                      <option value="28">28% (Luxury professional service contracts)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">SKU / Unique Identifier Code</label>
                    <input 
                      type="text" 
                      value={sku} 
                      onChange={(e) => setSku(e.target.value)} 
                      placeholder="e.g. NJS-15-BLPT" 
                      className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" 
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-foreground">Stock limits</label>
                      <input 
                        type="number" 
                        value={stock} 
                        onChange={(e) => setStock(e.target.value)} 
                        className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-foreground">Availability Status</label>
                      <select 
                        value={status} 
                        onChange={(e) => setStatus(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm appearance-none cursor-pointer"
                      >
                        <option value="active">Active (Live in directory)</option>
                        <option value="draft">Draft (Hidden to catalog)</option>
                        <option value="hidden">Hidden</option>
                        <option value="out_of_stock">Out of stock</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 4: AI & Marketing */}
          {currentStep === 4 && (
            <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="bg-background border border-border rounded-3xl p-6 md:p-8 space-y-6">
              <h2 className="text-xl font-bold text-foreground pb-4 border-b border-border flex items-center gap-2">
                <span className="w-6 h-6 bg-primary/10 text-primary rounded text-xs flex items-center justify-center">4</span>
                AI Generation & Marketing Meta
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">SEO Meta Title</label>
                    <input 
                      type="text" 
                      value={seoTitle} 
                      onChange={(e) => setSeoTitle(e.target.value)} 
                      placeholder="Customize HTML header title..." 
                      className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">SEO Meta Description</label>
                    <textarea 
                      rows={4} 
                      value={seoDescription} 
                      onChange={(e) => setSeoDescription(e.target.value)} 
                      placeholder="Google listing description..." 
                      className="w-full px-4 py-3 rounded-xl border border-border bg-light-bg focus:outline-none focus:border-primary text-sm resize-none" 
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-5 rounded-2xl border border-border bg-light-bg/50 space-y-3">
                    <h3 className="text-xs font-black uppercase text-muted tracking-wider">AI Content Assistant</h3>
                    <p className="text-xs text-muted leading-relaxed">
                      One-click generator to analyze title keywords and automatically populate tags, SEO metadata, and product FAQs.
                    </p>
                    <button 
                      type="button" 
                      onClick={triggerAiGenerator} 
                      disabled={aiLoading}
                      className="px-4 py-2.5 bg-primary text-white text-xs font-extrabold rounded-xl hover:bg-primary/95 shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-40"
                    >
                      {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />} Run AI Listing Generator
                    </button>
                  </div>
                </div>
              </div>

              {/* FAQ Manager */}
              <div className="space-y-3 pt-6 border-t border-border">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-bold text-foreground">Product FAQs Accordion</label>
                  <button type="button" onClick={addFaq} className="text-xs font-bold text-primary flex items-center gap-1"><Plus className="w-3 h-3" /> Add FAQ</button>
                </div>
                {faqs.map((faq, i) => (
                  <div key={i} className="p-4 border border-border rounded-2xl bg-light-bg/30 space-y-2 relative">
                    <input 
                      type="text" 
                      value={faq.question} 
                      onChange={(e) => updateFaq("question", e.target.value, i)} 
                      placeholder="FAQ Question" 
                      className="w-full px-4 py-2 rounded-xl border border-border bg-background focus:outline-none focus:border-primary text-xs" 
                    />
                    <input 
                      type="text" 
                      value={faq.answer} 
                      onChange={(e) => updateFaq("answer", e.target.value, i)} 
                      placeholder="FAQ Answer details" 
                      className="w-full px-4 py-2 rounded-xl border border-border bg-background focus:outline-none focus:border-primary text-xs" 
                    />
                    {faqs.length > 0 && (
                      <button type="button" onClick={() => removeFaq(i)} className="absolute top-2 right-2 p-1.5 border border-border rounded-lg text-error hover:bg-error/5"><Trash2 className="w-3.5 h-3.5" /></button>
                    )}
                  </div>
                ))}
              </div>

              {/* Testimonials Manager */}
              <div className="space-y-3 pt-6 border-t border-border">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-bold text-foreground">Featured Customer Testimonials (Optional)</label>
                  <button type="button" onClick={addTestimonial} className="text-xs font-bold text-primary flex items-center gap-1"><Plus className="w-3 h-3" /> Add Testimonial</button>
                </div>
                {testimonials.map((t, i) => (
                  <div key={i} className="p-4 border border-border rounded-2xl bg-light-bg/30 grid grid-cols-1 md:grid-cols-4 gap-3 relative">
                    <div className="space-y-1">
                      <input type="text" value={t.name} onChange={(e) => updateTestimonial("name", e.target.value, i)} placeholder="Reviewer Name" className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs" />
                      <select value={t.rating} onChange={(e) => updateTestimonial("rating", parseInt(e.target.value), i)} className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs cursor-pointer">
                        <option value="5">5 Stars</option>
                        <option value="4">4 Stars</option>
                        <option value="3">3 Stars</option>
                      </select>
                    </div>
                    <div className="md:col-span-3 pr-8">
                      <textarea value={t.comment} onChange={(e) => updateTestimonial("comment", e.target.value, i)} placeholder="Review commentary text..." rows={2} className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs resize-none" />
                    </div>
                    <button type="button" onClick={() => removeTestimonial(i)} className="absolute top-2 right-2 p-1.5 border border-border rounded-lg text-error hover:bg-error/5"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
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
              className="flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all transform active:scale-95 cursor-pointer"
            >
              Continue <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button 
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all transform active:scale-95 disabled:opacity-70 cursor-pointer"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
