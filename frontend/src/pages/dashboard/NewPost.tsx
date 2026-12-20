import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Upload, Check, ChevronDown, ChevronUp, Sparkles, Loader2 } from "lucide-react"
import { BASE_URL, fetchSites } from "@/lib/api"
import RichTextEditor from "@/components/editor/RichTextEditor"
import { calculateReadabilityClient, calculateKeywordDensityClient } from "@/lib/seo"

export default function NewPost() {
  // Basic states
  const [postTitle, setPostTitle] = useState("")
  const [keywords, setKeywords] = useState("")
  const [tone, setTone] = useState("Professional")
  const [wordCount, setWordCount] = useState(1000)
  const [language, setLanguage] = useState("English")
  const [selectedSite, setSelectedSite] = useState("")
  const [, setImageFile] = useState<File | null>(null) // @ts-ignore - used for future image upload
  const [imagePreview, setImagePreview] = useState("")

  const [previewContent, setPreviewContent] = useState("")
  const [generateError, setGenerateError] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [sites, setSites] = useState([])

  // NEW: Brand & Contact states
  const [brandName, setBrandName] = useState("")
  const [contactPhone, setContactPhone] = useState("")
  const [contactEmail, setContactEmail] = useState("")
  const [contactWebsite, setContactWebsite] = useState("")
  const [targetAudience, setTargetAudience] = useState("")
  const [blogGoal, setBlogGoal] = useState("rank")
  const [referenceContent, setReferenceContent] = useState("")

  // NEW: Stage tracking states
  const [currentStage, setCurrentStage] = useState<"brief" | "description" | "content" | "seo" | null>(null)
  const [stageStatus, setStageStatus] = useState<{
    brief: "waiting" | "running" | "done" | "error"
    description: "waiting" | "running" | "done" | "error"
    content: "waiting" | "running" | "done" | "error"
    seo: "waiting" | "running" | "done" | "error"
  }>({
    brief: "waiting",
    description: "waiting",
    content: "waiting",
    seo: "waiting",
  } as {
    brief: "waiting" | "running" | "done" | "error"
    description: "waiting" | "running" | "done" | "error"
    content: "waiting" | "running" | "done" | "error"
    seo: "waiting" | "running" | "done" | "error"
  })

  // NEW: Collapsible sections
  const [brandSectionOpen, setBrandSectionOpen] = useState(false)
  const [referenceSectionOpen, setReferenceSectionOpen] = useState(false)

  // SEO states
  const [, setSeoData] = useState<any>(null) // @ts-ignore - used for future SEO panel
  const [keywordSet, setKeywordSet] = useState<any>(null) // @ts-ignore - used for future SEO panel
  const [focusKeyword, setFocusKeyword] = useState("")
  const [, setReadability] = useState<any>(null) // @ts-ignore - used for future readability panel
  const [keywordDensity, setKeywordDensity] = useState<any>(null) // @ts-ignore - used for future SEO panel

  // Content brief states
  const [contentBrief, setContentBrief] = useState<any>(null)
  const [briefExpanded, setBriefExpanded] = useState(false)

  // NEW: Internal description state
  const [, setPostDescription] = useState("") // @ts-ignore - used internally for content generation

  // NEW: Word count warning
  const [wordCountWarning, setWordCountWarning] = useState<any>(null) // @ts-ignore - used for future warning display

  // NEW: Content analysis states
  const [complexWords, setComplexWords] = useState<string[]>([]) // @ts-ignore - used for future readability panel
  const [longSentences, setLongSentences] = useState<string[]>([]) // @ts-ignore - used for future readability panel

  const navigate = useNavigate() // @ts-ignore - used for future navigation

  // Helper function for content analysis
  function analyzeContent(content: string, _focusKeyword: string) {
    const text = content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
    const words = text.split(" ").filter(w => w.length > 0)
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0)
    
    const longSentences = sentences.filter(s => s.split(" ").length > 20)
    const complexWords = words.filter(w => w.length > 6 && !/^[a-z]{3,6}$/.test(w.toLowerCase()))
    
    return {
      wordCount: words.length,
      sentenceCount: sentences.length,
      avgWordsPerSentence: words.length / (sentences.length || 1),
      longSentences: longSentences.length,
      complexWords: complexWords.length,
    }
  }

  function detectComplexWords(content: string): string[] {
    const text = content.replace(/<[^>]*>/g, " ")
    const words = text.split(" ").filter(w => w.length > 6)
    return words.slice(0, 10)
  }

  function detectLongSentences(content: string): string[] {
    const text = content.replace(/<[^>]*>/g, " ")
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0)
    return sentences.filter(s => s.split(" ").length > 20).slice(0, 5)
  }

  // NEW: Main 4-stage generate function
  async function handleGenerate() {
    if (!postTitle.trim() || !selectedSite) return

    // Reset all states
    setIsGenerating(true)
    setPreviewContent("")
    setContentBrief(null)
    setSeoData(null)
    setPostDescription("")
    setGenerateError("")
    setWordCountWarning(null)
    setComplexWords([])
    setLongSentences([])

    // Reset stage status
    setStageStatus({
      brief: "waiting",
      description: "waiting",
      content: "waiting",
      seo: "waiting",
    })

    const token = localStorage.getItem('auth_token')

    try {
      // ─── STAGE A: Content Brief ────────────────────────────────
      setCurrentStage("brief")
      setStageStatus((prev) => ({ ...prev, brief: "running", description: "waiting", content: "waiting", seo: "waiting" } as typeof stageStatus))

      const briefRes = await fetch(
        `${BASE_URL}/api/posts/generate-brief`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            postTitle,
            keywords: keywords.split(",").map(k => k.trim()).filter(Boolean),
            tone,
            brandName: brandName.trim() || undefined,
            contactPhone: contactPhone.trim() || undefined,
            contactEmail: contactEmail.trim() || undefined,
            contactWebsite: contactWebsite.trim() || undefined,
            targetAudience: targetAudience.trim() || undefined,
            blogGoal: blogGoal || undefined,
            referenceContent: referenceContent.trim() || undefined,
          })
        }
      )

      const briefData = await briefRes.json()
      const brief = briefData.success ? briefData.data : null
      setContentBrief(brief)

      // Pre-fill SEO from brief immediately
      if (brief?.seoMeta) {
        setSeoData({
          keywords: brief.keywords || { seedWord: "", shortTail: "", longTail: "" },
          selectedKeyword: brief.keywords?.longTail || "",
          selectedKeywordType: "long",
          metaDescription: brief.seoMeta.metaDescription || "",
          seoTitle: brief.seoMeta.seoTitle || "",
          slug: brief.seoMeta.slug || "",
          schemaMarkup: brief.seoMeta.schemaMarkup || "",
        })
        setKeywordSet(brief.keywords)
        setFocusKeyword(brief.keywords?.longTail || "")
      }

      setStageStatus((prev) => ({ ...prev, brief: "done", description: "running" } as typeof stageStatus))

      // ─── STAGE B: Post Description ─────────────────────────────
      setCurrentStage("description")

      const descRes = await fetch(
        `${BASE_URL}/api/workflows/generate-description`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            title: postTitle,
            keywords: keywords.split(",").map(k => k.trim()).filter(Boolean),
            tone,
            contentBrief: brief,
          })
        }
      )

      const descData = await descRes.json()
      const description = descData.success ? descData.data?.description : ""
      setPostDescription(description)

      setStageStatus((prev) => ({ ...prev, description: "done", content: "running" } as typeof stageStatus))

      // ─── STAGE C: Blog Content (streaming) ─────────────────────
      setCurrentStage("content")

      const response = await fetch(
        `${BASE_URL}/api/posts/generate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            topic: postTitle,
            keywords: keywords.split(",").map(k => k.trim()).filter(Boolean),
            tone,
            wordCount,
            language,
            description: description,
          })
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error ${response.status}: ${response.statusText}`);
      }

      if (!response.body) throw new Error("No response body")
      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      let fullContent = ""
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)

        // Parse SSE format
        const lines = chunk.split('\n')
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6)
            if (dataStr === '[DONE]') continue
            try {
              const data = JSON.parse(dataStr)
              if (data.error) {
                setGenerateError(data.error)
                setPreviewContent("")
                continue
              }
              if (data.content) {
                fullContent += data.content
                setPreviewContent(fullContent)
              }
            } catch (e) {
              // fallback
            }
          }
        }
      }

      setStageStatus((prev) => ({ ...prev, content: "done", seo: "running" }))

      // ─── STAGE D: SEO Data ─────────────────────────────────────
      setCurrentStage("seo")

      const seoRes = await fetch(
        `${BASE_URL}/api/posts/generate-seo`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            postTitle,
            content: fullContent,
            keywords: keywords.split(",").map(k => k.trim()).filter(Boolean),
            tone,
          })
        }
      )

      const seoResData = await seoRes.json()
      if (seoResData.success) {
        setSeoData((prev: any) => ({
          ...prev,
          ...seoResData.data,
          metaDescription: seoResData.data.metaDescription || prev?.metaDescription || "",
          seoTitle: seoResData.data.seoTitle || prev?.seoTitle || postTitle,
        }))

        if (seoResData.data.keywords) {
          setKeywordSet({
            seedWord: seoResData.data.keywords.seedWord || brief?.keywords?.seedWord || "",
            shortTail: seoResData.data.keywords.shortTail || brief?.keywords?.shortTail || "",
            longTail: seoResData.data.keywords.longTail || brief?.keywords?.longTail || "",
          })
        }
      }

      setStageStatus((prev) => ({ ...prev, seo: "done" }))

      // Check word count
      const wordCountActual = fullContent
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .split(" ")
        .filter(w => w.length > 0).length

      if (wordCountActual < wordCount * 0.85) {
        setWordCountWarning({
          actual: wordCountActual,
          target: wordCount,
          deficit: wordCount - wordCountActual
        })
      }

      // Run readability analysis
      const analysis = analyzeContent(fullContent, keywords.split(",")[0]?.trim())
      setReadability({
        score: Math.round(analysis.avgWordsPerSentence * 5),
        label: analysis.avgWordsPerSentence < 15 ? "Excellent" : analysis.avgWordsPerSentence < 20 ? "Good" : "Fair",
        color: analysis.avgWordsPerSentence < 15 ? "green" : analysis.avgWordsPerSentence < 20 ? "blue" : "amber",
        wordCount: analysis.wordCount,
        sentenceCount: analysis.sentenceCount,
        avgWordsPerSentence: analysis.avgWordsPerSentence,
        longSentences: analysis.longSentences,
        complexWords: analysis.complexWords,
        suggestions: [],
        grade: analysis.avgWordsPerSentence < 12 ? "8th" : analysis.avgWordsPerSentence < 15 ? "10th" : "12th",
      })
      setComplexWords(detectComplexWords(fullContent))
      setLongSentences(detectLongSentences(fullContent))

    } catch (err: any) {
      setGenerateError(err.message || "Generation failed. Check your Groq API key.")
      alert(err.message || "Generation failed. Check your Groq API key.");
    } finally {
      setIsGenerating(false)
      setCurrentStage(null)
    }
  }

  // Load sites on mount
  useEffect(() => {
    const loadSites = async () => {
      try {
        const data = await fetchSites()
        if (data.success) setSites(data.data)
      } catch (error) {
        console.error("Failed to load sites:", error)
      }
    }
    loadSites()
  }, [])

  function handleImageSelect(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be under 5MB")
      return
    }
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  // Auto-calculate readability when content changes
  useEffect(() => {
    if (!previewContent || previewContent === "<p></p>") return
    const r = calculateReadabilityClient(previewContent)
    setReadability(r)
    if (focusKeyword) {
      const d = calculateKeywordDensityClient(previewContent, focusKeyword)
      setKeywordDensity(d)
    }
  }, [previewContent, focusKeyword])

  // Helper for blog structure preview
  function getBlogStructure(wordCount: number) {
    const h2Count = Math.max(3, Math.floor(wordCount / 250))
    const faqCount = wordCount > 800 ? 3 : 0
    const wordsPerPara = Math.floor(wordCount / (h2Count * 3))
    return { h2Count, faqCount, wordsPerPara }
  }

  return (
    <div className="flex h-full bg-white overflow-hidden">
      {/* LEFT PANEL */}
      <div className="flex flex-col gap-4 p-6 bg-white border-r border-gray-100 overflow-y-auto" style={{ width: "400px", minWidth: "400px" }}>
        <h2 className="text-lg font-medium text-gray-900">Create new post</h2>

        {/* SECTION 1 — Basic (always visible) */}
        <div className="space-y-4">
          {/* Site selector */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Site</label>
            <select
              value={selectedSite}
              onChange={(e) => setSelectedSite(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">Select a site...</option>
              {sites.map((site: any) => (
                <option key={site.id} value={site.id}>
                  {site.name} — {site.url}
                </option>
              ))}
            </select>
          </div>

          {/* Post Title */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Post title / topic</label>
            <input
              type="text"
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              placeholder="e.g. How to grow a startup in 2025"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Focus keyword */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Focus keyword</label>
            <input
              type="text"
              value={keywords.split(",")[0] || ""}
              onChange={(e) => {
                const currentKeywords = keywords.split(",").map(k => k.trim()).filter(Boolean)
                const newKeywords = [e.target.value, ...currentKeywords.slice(1)].filter(Boolean)
                setKeywords(newKeywords.join(", "))
              }}
              placeholder="Primary keyword only"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Supporting keywords */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Supporting keywords</label>
            <input
              type="text"
              value={keywords.split(",").slice(1).join(", ")}
              onChange={(e) => {
                const focusKw = keywords.split(",")[0] || ""
                const supportingKws = e.target.value
                setKeywords([focusKw, supportingKws].filter(Boolean).join(", "))
              }}
              placeholder="Comma-separated LSI/secondary keywords"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Tone */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Tone</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="Professional">Professional</option>
              <option value="Casual">Casual</option>
              <option value="Technical">Technical</option>
              <option value="Friendly">Friendly</option>
            </select>
          </div>

          {/* Word count slider */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Word count: {wordCount}</label>
            <input
              type="range"
              min="100"
              max="3000"
              step="100"
              value={wordCount}
              onChange={(e) => setWordCount(parseInt(e.target.value))}
              className="w-full"
            />
            {/* Structure preview */}
            <div className="grid grid-cols-3 gap-2 mt-2">
              {[
                { label: "H2 sections", value: getBlogStructure(wordCount).h2Count },
                { label: "FAQs", value: getBlogStructure(wordCount).faqCount },
                { label: "Words/para", value: getBlogStructure(wordCount).wordsPerPara },
              ].map(item => (
                <div key={item.label}
                     className="bg-gray-50 border border-gray-100 rounded-lg px-2 py-1.5 text-center">
                  <p className="text-xs font-semibold text-gray-800">{item.value}</p>
                  <p className="text-xs text-gray-400">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Language */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="English">English</option>
              <option value="Spanish">Spanish</option>
              <option value="French">French</option>
              <option value="German">German</option>
            </select>
          </div>
        </div>

        {/* SECTION 2 — SEO & Brand (collapsible) */}
        <div className="border-t border-gray-100 pt-4">
          <button
            onClick={() => setBrandSectionOpen(!brandSectionOpen)}
            className="flex items-center text-sm text-purple-600 hover:underline w-full"
          >
            {brandSectionOpen ? <ChevronUp className="w-4 h-4 mr-1" /> : <ChevronDown className="w-4 h-4 mr-1" />}
            {brandSectionOpen ? "Hide" : "Show"} Brand & SEO settings
          </button>
          {brandSectionOpen && (
            <div className="space-y-3 mt-3">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Brand name</label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Your brand name"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Contact phone</label>
                <input
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+1 234 567 890"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Contact email</label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="contact@brand.com"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Contact website</label>
                <input
                  type="url"
                  value={contactWebsite}
                  onChange={(e) => setContactWebsite(e.target.value)}
                  placeholder="https://yourbrand.com"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Target audience</label>
                <input
                  type="text"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="e.g. Small business owners"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Blog goal</label>
                <select
                  value={blogGoal}
                  onChange={(e) => setBlogGoal(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="rank">SEO ranking</option>
                  <option value="traffic">Website traffic</option>
                  <option value="leads">Lead generation</option>
                  <option value="sales">Direct sales</option>
                  <option value="brand">Brand awareness</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* SECTION 3 — Reference content (collapsible) */}
        <div className="border-t border-gray-100 pt-4">
          <button
            onClick={() => setReferenceSectionOpen(!referenceSectionOpen)}
            className="flex items-center text-sm text-purple-600 hover:underline w-full"
          >
            {referenceSectionOpen ? <ChevronUp className="w-4 h-4 mr-1" /> : <ChevronDown className="w-4 h-4 mr-1" />}
            {referenceSectionOpen ? "Hide" : "Show"} Reference content
          </button>
          {referenceSectionOpen && (
            <div className="mt-3">
              <label className="block text-sm font-medium text-gray-600 mb-1">Reference content (improves accuracy)</label>
              <textarea
                value={referenceContent}
                onChange={(e) => setReferenceContent(e.target.value)}
                placeholder="Paste any reference content here:
- Competitor article text
- Product specs or menu
- Your own notes or outline
- Scraped data

AutoBlog uses this to generate specific, accurate content."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 h-32 resize-none"
              />
            </div>
          )}
        </div>

        {/* SECTION 4 — Featured image */}
        <div className="border-t border-gray-100 pt-4">
          <label className="block text-sm font-medium text-gray-600 mb-1">Featured image</label>
          <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 text-center cursor-pointer hover:border-purple-300 transition-colors">
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" className="max-h-32 mx-auto rounded" />
            ) : (
              <div>
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Click or drag image here</p>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => e.target.files?.[0] && handleImageSelect(e.target.files[0])}
              className="hidden"
              id="image-upload"
            />
            <label htmlFor="image-upload" className="cursor-pointer">
              {imagePreview ? "Change image" : "Upload image"}
            </label>
          </div>
        </div>

        {/* Generate button */}
        <button
          onClick={handleGenerate}
          disabled={!postTitle.trim() || !selectedSite || isGenerating}
          className="w-full bg-purple-600 text-white rounded-xl py-3 text-sm font-medium hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 mt-4"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {currentStage === "brief" && "Building content brief..."}
              {currentStage === "description" && "Creating description..."}
              {currentStage === "content" && "Writing your post..."}
              {currentStage === "seo" && "Optimizing SEO..."}
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Generate post with AI
            </>
          )}
        </button>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Stage tracker */}
        {isGenerating && (
          <div className="px-4 py-3 bg-white border-b border-gray-100 flex-shrink-0">
            <div className="flex items-center gap-2">
              {[
                { key: "brief", label: "Content brief" },
                { key: "description", label: "Description" },
                { key: "content", label: "Blog content" },
                { key: "seo", label: "SEO data" },
              ].map((stage, i) => {
                const status = stageStatus[stage.key as keyof typeof stageStatus]
                return (
                  <div key={stage.key} className="flex items-center">
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      status === "done"
                        ? "bg-green-50 text-green-700 border border-green-200"
                        : status === "running"
                        ? "bg-purple-50 text-purple-700 border border-purple-200"
                        : status === "error"
                        ? "bg-red-50 text-red-600 border border-red-200"
                        : "bg-gray-50 text-gray-400 border border-gray-100"
                    }`}>
                      {status === "done" && <Check className="w-3 h-3" />}
                      {status === "running" && <Loader2 className="w-3 h-3 animate-spin" />}
                      {stage.label}
                    </div>
                    {i < 3 && <ChevronDown className="w-4 h-4 text-gray-300 rotate-[-90deg]" />}
                  </div>
                )
              })}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {currentStage === "brief" && "Analyzing your topic and building content strategy..."}
              {currentStage === "description" && "Creating post description and structure..."}
              {currentStage === "content" && "Writing your blog post..."}
              {currentStage === "seo" && "Optimizing SEO data..."}
            </p>
          </div>
        )}

        {/* Content Brief panel */}
        {contentBrief && (
          <div className="border-b border-gray-100">
            <button
              onClick={() => setBriefExpanded(!briefExpanded)}
              className="w-full px-4 py-2 text-left text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center justify-between"
            >
              <span>Content Brief</span>
              {briefExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {briefExpanded && (
              <div className="px-4 py-3 bg-gray-50 text-sm max-h-64 overflow-y-auto">
                <div className="space-y-2">
                  <div><strong>Keywords:</strong> {JSON.stringify(contentBrief.keywords)}</div>
                  <div><strong>LSI Keywords:</strong> {contentBrief.lsiKeywords?.join(", ")}</div>
                  <div><strong>NLP Entities:</strong> {contentBrief.nlpEntities?.join(", ")}</div>
                  <div><strong>Structure:</strong> {JSON.stringify(contentBrief.contentStructure)}</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TipTap Editor */}
        <div className="flex-1 overflow-hidden">
          <RichTextEditor
            content={previewContent}
            onChange={setPreviewContent}
            placeholder={isGenerating ? "AI is writing..." : "Your blog post will appear here..."}
          />
        </div>

        {/* Error display */}
        {generateError && (
          <div className="px-4 py-3 bg-red-50 border-t border-red-100">
            <p className="text-sm text-red-600">{generateError}</p>
          </div>
        )}

        {/* Word count warning */}
        {wordCountWarning && (
          <div className="px-4 py-3 bg-amber-50 border-t border-amber-100">
            <p className="text-sm text-amber-600">
              Word count warning: Generated {wordCountWarning.actual} words (target: {wordCountWarning.target}, deficit: {wordCountWarning.deficit})
            </p>
          </div>
        )}
      </div>
    </div>
  )
}