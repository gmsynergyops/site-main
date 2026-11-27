"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Plus, Trash2, Loader2, Save, AlertCircle, HelpCircle } from "lucide-react";
import {
  FAQ_CATEGORY_CONFIG,
  faqCategorySchema,
  collectFieldErrors,
  tabForFieldPath,
  toEditableCategory,
  emptyCategory,
  type FaqCategory,
  type FaqCategoryKey,
  type FaqQuestion,
} from "@features/health-library/lib/faqs-schema";

const NO_ERROR: Record<string, string> = {};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="text-xs font-medium text-red-500 mt-1 flex items-center gap-1">
      <AlertCircle className="h-3 w-3" /> {message}
    </p>
  );
}

export interface FaqsFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categoryKey: FaqCategoryKey;
  locale: string;
  /** Partial category payload from GET. */
  initialData?: Record<string, unknown> | null;
  saving: boolean;
  /** Must resolve `true` on success (parent owns the API call + toasts). */
  onSubmit: (categoryKey: FaqCategoryKey, value: FaqCategory) => Promise<boolean>;
}

export function FaqsFormSheet(props: FaqsFormSheetProps) {
  const { open, categoryKey, locale, onOpenChange } = props;
  const config = FAQ_CATEGORY_CONFIG[categoryKey];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-2xl lg:max-w-3xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            Edit Category: {config.label}
            <Badge variant="outline" className="ml-2 uppercase">
              {locale}
            </Badge>
          </SheetTitle>
          <SheetDescription>
            Public section /health-library/faqs#{config.anchor} ({locale.toUpperCase()}).{" "}
            {config.description}. Saves straight to MongoDB.
          </SheetDescription>
        </SheetHeader>
        {open && (
          <FaqsFormBody
            key={`faqs:${categoryKey}:${locale}`}
            {...props}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function FaqsFormBody({
  onOpenChange,
  categoryKey,
  initialData,
  saving,
  onSubmit,
}: FaqsFormSheetProps) {
  const config = FAQ_CATEGORY_CONFIG[categoryKey];
  const [form, setForm] = useState<FaqCategory>(() =>
    initialData ? toEditableCategory(initialData) : emptyCategory()
  );
  const [errors, setErrors] = useState<Record<string, string>>(NO_ERROR);
  const [activeTab, setActiveTab] = useState<string>("info");

  const updateQuestion = (index: number, patch: Partial<FaqQuestion>) =>
    setForm((prev) => ({
      ...prev,
      questions: prev.questions.map((q, i) => (i === index ? { ...q, ...patch } : q)),
    }));

  const removeQuestion = (index: number) =>
    setForm((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index),
    }));

  const addQuestion = () =>
    setForm((prev) => ({
      ...prev,
      questions: [...prev.questions, { id: "", question: "", answer: "" }],
    }));

  const handleSubmit = async () => {
    const parsed = faqCategorySchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors = collectFieldErrors(parsed.error);
      setErrors(fieldErrors);
      const count = parsed.error.issues.length;
      const firstTab = tabForFieldPath(parsed.error.issues[0].path.map(String));
      setActiveTab(firstTab);
      toast.error(`${count} validation error${count === 1 ? "" : "s"} — fix the highlighted fields`);
      return;
    }
    setErrors(NO_ERROR);
    const ok = await onSubmit(categoryKey, parsed.data);
    if (ok) onOpenChange(false);
  };

  const qErr = (i: number, field: "question" | "answer") =>
    errors[`questions.${i}.${field}`];

  return (
    <>
      <div className="px-4 pb-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="flex flex-wrap h-auto gap-1 mb-4">
            <TabsTrigger value="info" className="text-xs px-3">
              Section Info
            </TabsTrigger>
            <TabsTrigger value="questions" className="text-xs px-3">
              Questions ({form.questions.length})
            </TabsTrigger>
          </TabsList>

          {/* --------------------------- Section Info --------------------------- */}
          <TabsContent value="info" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="faq-title">
                Section Heading <span className="text-red-500">*</span>
              </Label>
              <Input
                id="faq-title"
                placeholder={config.label}
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              />
              <FieldError message={errors["title"]} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="faq-p1">
                Intro Paragraph 1 <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="faq-p1"
                className="min-h-[80px]"
                placeholder="Short intro shown below the heading"
                value={form.p1}
                onChange={(e) => setForm((prev) => ({ ...prev, p1: e.target.value }))}
              />
              <FieldError message={errors["p1"]} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="faq-p2">Intro Paragraph 2</Label>
              <Textarea
                id="faq-p2"
                className="min-h-[100px]"
                placeholder="Supporting paragraph (optional)"
                value={form.p2}
                onChange={(e) => setForm((prev) => ({ ...prev, p2: e.target.value }))}
              />
              <FieldError message={errors["p2"]} />
            </div>
          </TabsContent>

          {/* --------------------------- Questions ------------------------------ */}
          <TabsContent value="questions" className="space-y-4">
            <Label>
              Questions <span className="text-red-500">*</span>
            </Label>
            {form.questions.map((q, i) => (
              <div key={i} className="border rounded-lg p-3 space-y-2 relative">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-red-500 absolute top-2 right-2"
                  onClick={() => removeQuestion(i)}
                  aria-label="Remove question"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
                <div className="flex items-center gap-2 pr-9 text-xs text-muted-foreground">
                  <HelpCircle className="h-4 w-4 opacity-70" />
                  Q{i + 1}
                </div>
                <div className="space-y-1 pr-9">
                  <Input
                    placeholder="Question"
                    value={q.question}
                    onChange={(e) => updateQuestion(i, { question: e.target.value })}
                  />
                  <FieldError message={qErr(i, "question")} />
                  <Textarea
                    placeholder="Answer"
                    className="min-h-[80px]"
                    value={q.answer}
                    onChange={(e) => updateQuestion(i, { answer: e.target.value })}
                  />
                  <FieldError message={qErr(i, "answer")} />
                </div>
              </div>
            ))}
            {!form.questions.length && errors["questions"] && (
              <p className="text-xs font-medium text-red-500">{errors["questions"]}</p>
            )}
            <Button type="button" variant="outline" size="sm" onClick={addQuestion}>
              <Plus className="h-4 w-4 mr-1" /> Add Question
            </Button>
          </TabsContent>
        </Tabs>
      </div>

      <SheetFooter>
        <Button type="button" onClick={handleSubmit} disabled={saving} className="w-full sm:w-auto">
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving…
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" /> Save Changes
            </>
          )}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
          disabled={saving}
        >
          Cancel
        </Button>
      </SheetFooter>
    </>
  );
}
