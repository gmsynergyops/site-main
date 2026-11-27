"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Sparkles, Layers, RotateCcw, Award, HelpCircle } from "lucide-react";
import {
  EditorSection,
  EmptyRepeater,
  LabeledInput,
  LabeledTextarea,
  StudioHeaderBar,
  EditorLocaleProvider,
  RepeaterCard,
  StringListEditor,
  moveRepeaterItem,
  duplicateRepeaterItem,
  useLocaleBinding,
  type ContentEditorProps,
} from "./content-editor-shared";
import { prefillPageContent } from "../../data/cms-json/prefill";

export interface PatientCareContentEditorProps extends ContentEditorProps {
  activeTab: string;
  /** Public slug, e.g. "second-opinion" — selects which sub-form renders. */
  slug: string;
  /** Department slug for prefill. */
  deptSlug?: string;
}

/**
 * Dedicated form structures for the Department-managed Patient Care pages
 * (Every Medical Services > Patient Care link except the "View All"):
 *   second-opinion | emergency | in-patient | out-patient | health-checks
 * Each page mirrors its own public component content shape.
 */
export function PatientCareServiceEditor({
  activeTab,
  contentEn,
  contentHi,
  onPatch,
  slug,
  deptSlug,
}: PatientCareContentEditorProps) {
  const { locale, setLocale, current, patchPath, patchArray, harmonize } = useLocaleBinding({
    contentEn,
    contentHi,
    onPatch,
  });

  const prefill = () => {
    const seeded = prefillPageContent("patient-care", deptSlug || slug);
    if (!seeded?.en) return;
    onPatch("en", seeded.en);
    onPatch("hi", seeded.hi || seeded.en);
  };

  const preFillButton =
    !current || Object.keys(current).length === 0 ? (
      <Button size="sm" variant="outline" onClick={prefill} className="h-8 text-xs gap-1.5">
        <RotateCcw className="size-3.5" /> Prefill from existing site content
      </Button>
    ) : null;

  const prefillHeader = (
    <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
      <Sparkles className="size-4 text-blue-600 shrink-0 mt-0.5" />
      <div className="space-y-1 flex-1">
        <span className="font-semibold block">Patient Care Page ({slug})</span>
        <span className="text-blue-800/90 leading-relaxed block">
          Content is rendered directly from this department record at /patient-care/{slug}.
        </span>
        {(!current || Object.keys(current).length === 0 || (!current?.hero && !current?.header)) && (
          <Button size="sm" variant="outline" onClick={prefill} className="h-7 text-xs gap-1.5 bg-white">
            <RotateCcw className="size-3" /> Prefill from existing site content
          </Button>
        )}
      </div>
    </div>
  );

  const headerBar = (
    <StudioHeaderBar
      locale={locale}
      onLocaleChange={setLocale}
      contentEn={contentEn}
      contentHi={contentHi}
      onHarmonize={harmonize}
      showPrefill={!current || Object.keys(current).length === 0}
      onPrefill={prefill}
    />
  );


  const renderContent = () => {
  /* =========================================================
     SECOND OPINION
     ========================================================= */
  if (slug === "second-opinion") {
    /* TAB: hero */
    if (activeTab === "pc-hero") {
      return (
        <div className="space-y-6">
          {prefillHeader}
          {headerBar}
          <EditorSection title="Hero" hint="Top of the Second Opinion page.">
            <div className="space-y-3">
              <LabeledInput label="Heading *" value={current?.hero?.title} onChange={(v) => patchPath("hero.title", v)} />
              <LabeledTextarea label="Subtitle" value={current?.hero?.subtitle} onChange={(v) => patchPath("hero.subtitle", v)} />
              <LabeledInput label="Book Button Label" value={current?.hero?.bookButton} onChange={(v) => patchPath("hero.bookButton", v)} />
            </div>
          </EditorSection>
        </div>
      );
    }

    /* TAB: how it works */
    if (activeTab === "pc-how") {
      const steps = current?.howItWorks?.steps || [];
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="How It Works" hint="Step cards below the hero.">
            <LabeledInput label="Section Title *" value={current?.howItWorks?.title} onChange={(v) => patchPath("howItWorks.title", v)} />
          </EditorSection>
          <RepeaterBlock
            label="Steps"
            items={steps}
            path="howItWorks.steps"
            patchArray={patchArray}
            emptyLabel="No steps added yet."
            makeItem={() => ({ title: "", text: "" })}
            fields={(idx) => [
              <LabeledInput key="t" label="Step Title *" value={steps[idx]?.title} onChange={(v) => patchPath(`howItWorks.steps.${idx}.title`, v)} />,
              <LabeledTextarea key="d" label="Step Text" rows={2} value={steps[idx]?.text} onChange={(v) => patchPath(`howItWorks.steps.${idx}.text`, v)} />,
            ]}
          />
        </div>
      );
    }

    /* TAB: why choose us */
    if (activeTab === "pc-why") {
      const items = current?.whyChooseUs?.items || [];
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Why Choose Us">
            <LabeledInput label="Section Title *" value={current?.whyChooseUs?.title} onChange={(v) => patchPath("whyChooseUs.title", v)} />
          </EditorSection>
          <RepeaterBlock
            label="Points"
            items={items}
            path="whyChooseUs.items"
            patchArray={patchArray}
            emptyLabel="No points added yet."
            makeItem={() => ({ title: "", text: "" })}
            fields={(idx) => [
              <LabeledInput key="t" label="Point Title *" value={items[idx]?.title} onChange={(v) => patchPath(`whyChooseUs.items.${idx}.title`, v)} />,
              <LabeledTextarea key="d" label="Point Text" rows={2} value={items[idx]?.text} onChange={(v) => patchPath(`whyChooseUs.items.${idx}.text`, v)} />,
            ]}
          />
        </div>
      );
    }

    /* TAB: specialties */
    if (activeTab === "pc-specialties") {
      return (
        <div className="space-y-6">
          <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
            <Award className="size-4 text-blue-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-semibold block">Specialties We Cover</span>
              <span className="text-blue-800/90 leading-relaxed block">
                Rendered as the specialty chip/cards section on the Second Opinion page.
              </span>
            </div>
          </div>
          {headerBar}
          <StringListEditor
            label="Specialty Names"
            items={current?.specialties || []}
            onChange={(next) => patchPath("specialties", next)}
            placeholder="e.g. Surgical Oncology"
          />
        </div>
      );
    }

    /* TAB: form labels */
    if (activeTab === "pc-form") {
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Request Form Title">
            <LabeledInput label="Form Heading *" value={current?.form?.title} onChange={(v) => patchPath("form.title", v)} />
          </EditorSection>
          <EditorSection title="Form Field Labels & Actions">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <LabeledInput label="Name Placeholder" value={current?.form?.namePlaceholder} onChange={(v) => patchPath("form.namePlaceholder", v)} />
              <LabeledInput label="Email Placeholder" value={current?.form?.emailPlaceholder} onChange={(v) => patchPath("form.emailPlaceholder", v)} />
              <LabeledInput label="Phone Placeholder" value={current?.form?.phonePlaceholder} onChange={(v) => patchPath("form.phonePlaceholder", v)} />
              <LabeledInput label="Specialty Placeholder" value={current?.form?.specialtyPlaceholder} onChange={(v) => patchPath("form.specialtyPlaceholder", v)} />
              <LabeledInput label="Description Placeholder" value={current?.form?.descPlaceholder} onChange={(v) => patchPath("form.descPlaceholder", v)} />
              <LabeledInput label="Upload Label" value={current?.form?.uploadLabel} onChange={(v) => patchPath("form.uploadLabel", v)} />
              <LabeledInput label="Terms Note" value={current?.form?.terms} onChange={(v) => patchPath("form.terms", v)} />
              <LabeledInput label="Submit Button Label" value={current?.form?.submit} onChange={(v) => patchPath("form.submit", v)} />
            </div>
          </EditorSection>
        </div>
      );
    }

    /* TAB: testimonials */
    if (activeTab === "pc-testimonials") {
      const items = current?.testimonials?.items || [];
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Testimonials" hint="Patient quotes shown on the page.">
            <LabeledInput label="Section Title" value={current?.testimonials?.title} onChange={(v) => patchPath("testimonials.title", v)} />
          </EditorSection>
          <RepeaterBlock
            label="Testimonials"
            items={items}
            path="testimonials.items"
            patchArray={patchArray}
            emptyLabel="No testimonials added yet."
            makeItem={() => ({ name: "", text: "", location: "" })}
            fields={(idx) => [
              <LabeledInput key="n" label="Patient Name *" value={items[idx]?.name} onChange={(v) => patchPath(`testimonials.items.${idx}.name`, v)} />,
              <LabeledInput key="l" label="Location" value={items[idx]?.location} onChange={(v) => patchPath(`testimonials.items.${idx}.location`, v)} />,
              <LabeledTextarea key="t" label="Quote / Text" rows={2} value={items[idx]?.text} onChange={(v) => patchPath(`testimonials.items.${idx}.text`, v)} />,
            ]}
          />
        </div>
      );
    }

    /* TAB: faqs */
    if (activeTab === "pc-faqs") {
      const items = current?.faqs?.items || [];
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="FAQs">
            <LabeledInput label="Section Title" value={current?.faqs?.title} onChange={(v) => patchPath("faqs.title", v)} />
          </EditorSection>
          <RepeaterBlock
            label="Questions"
            items={items}
            path="faqs.items"
            patchArray={patchArray}
            emptyLabel="No FAQs added yet."
            makeItem={() => ({ question: "", answer: "" })}
            fields={(idx) => [
              <LabeledInput key="q" label="Question *" value={items[idx]?.question} onChange={(v) => patchPath(`faqs.items.${idx}.question`, v)} />,
              <LabeledTextarea key="a" label="Answer" rows={2} value={items[idx]?.answer} onChange={(v) => patchPath(`faqs.items.${idx}.answer`, v)} />,
            ]}
          />
        </div>
      );
    }
  }

  /* =========================================================
     EMERGENCY CARE
     ========================================================= */
  if (slug === "emergency") {
    /* TAB: hero & sticky bar */
    if (activeTab === "pc-hero") {
      return (
        <div className="space-y-6">
          {prefillHeader}
          {headerBar}
          <EditorSection title="Sticky Top Bar" hint="Slim emergency banner pinned above the page.">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <LabeledInput label="Emergency Text" value={current?.stickyBar?.forEmergencies} onChange={(v) => patchPath("stickyBar.forEmergencies", v)} />
              <LabeledInput label="Entrance Note" value={current?.stickyBar?.entrance} onChange={(v) => patchPath("stickyBar.entrance", v)} />
            </div>
          </EditorSection>
          <EditorSection title="Hero">
            <div className="space-y-3">
              <LabeledInput label="Heading *" value={current?.hero?.title} onChange={(v) => patchPath("hero.title", v)} />
              <LabeledInput label="Highlighted Word" value={current?.hero?.highlight} onChange={(v) => patchPath("hero.highlight", v)} />
              <LabeledTextarea label="Subtitle" value={current?.hero?.subtitle} onChange={(v) => patchPath("hero.subtitle", v)} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <LabeledInput label="Call Now Button" value={current?.hero?.callNow} onChange={(v) => patchPath("hero.callNow", v)} />
                <LabeledInput label="Locate Entrance Button" value={current?.hero?.locateEntrance} onChange={(v) => patchPath("hero.locateEntrance", v)} />
              </div>
            </div>
          </EditorSection>
        </div>
      );
    }

    /* TAB: dialog */
    if (activeTab === "pc-dialog") {
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Emergency Dialog" hint="Modal opened via the sticky bar / call buttons.">
            <div className="space-y-3">
              <LabeledInput label="Dialog Title *" value={current?.dialog?.title} onChange={(v) => patchPath("dialog.title", v)} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <LabeledInput label="Call Emergency Button" value={current?.dialog?.callEmergency} onChange={(v) => patchPath("dialog.callEmergency", v)} />
                <LabeledInput label="Call Ambulance Button" value={current?.dialog?.callAmbulance} onChange={(v) => patchPath("dialog.callAmbulance", v)} />
              </div>
              <LabeledInput label="Dialog Footer Note" value={current?.dialog?.footer} onChange={(v) => patchPath("dialog.footer", v)} />
            </div>
          </EditorSection>
        </div>
      );
    }

    /* TAB: services */
    if (activeTab === "pc-services") {
      const items = current?.services?.items || [];
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Emergency Services" hint="Cards of emergency services rendered below the hero.">
            <LabeledInput label="Section Title *" value={current?.services?.title} onChange={(v) => patchPath("services.title", v)} />
          </EditorSection>
          <RepeaterBlock
            label="Services"
            items={items}
            path="services.items"
            patchArray={patchArray}
            emptyLabel="No services added yet."
            makeItem={() => ({ title: "", description: "" })}
            fields={(idx) => [
              <LabeledInput key="t" label="Service Title *" value={items[idx]?.title} onChange={(v) => patchPath(`services.items.${idx}.title`, v)} />,
              <LabeledTextarea key="d" label="Description" rows={2} value={items[idx]?.description} onChange={(v) => patchPath(`services.items.${idx}.description`, v)} />,
            ]}
          />
        </div>
      );
    }

    /* TAB: process */
    if (activeTab === "pc-process") {
      const steps = current?.process?.steps || [];
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Process Steps">
            <LabeledInput label="Section Title *" value={current?.process?.title} onChange={(v) => patchPath("process.title", v)} />
          </EditorSection>
          <RepeaterBlock
            label="Steps"
            items={steps}
            path="process.steps"
            patchArray={patchArray}
            emptyLabel="No steps added yet."
            makeItem={() => ({ title: "", description: "" })}
            fields={(idx) => [
              <LabeledInput key="t" label="Step Title *" value={steps[idx]?.title} onChange={(v) => patchPath(`process.steps.${idx}.title`, v)} />,
              <LabeledTextarea key="d" label="Step Description" rows={2} value={steps[idx]?.description} onChange={(v) => patchPath(`process.steps.${idx}.description`, v)} />,
            ]}
          />
        </div>
      );
    }

    /* TAB: why us */
    if (activeTab === "pc-why") {
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Why Choose Us">
            <LabeledInput label="Section Title *" value={current?.whyChooseUs?.title} onChange={(v) => patchPath("whyChooseUs.title", v)} />
            <StringListEditor
              label="Points"
              items={current?.whyChooseUs?.points || []}
              onChange={(next) => patchPath("whyChooseUs.points", next)}
              placeholder="e.g. 24/7 Trauma Team"
            />
          </EditorSection>
        </div>
      );
    }

    /* TAB: testimonial */
    if (activeTab === "pc-testimonial") {
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Patient Testimonial">
            <div className="space-y-3">
              <LabeledTextarea label="Quote" rows={3} value={current?.testimonial?.quote} onChange={(v) => patchPath("testimonial.quote", v)} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <LabeledInput label="Name" value={current?.testimonial?.name} onChange={(v) => patchPath("testimonial.name", v)} />
                <LabeledInput label="Date" value={current?.testimonial?.date} onChange={(v) => patchPath("testimonial.date", v)} />
              </div>
            </div>
          </EditorSection>
        </div>
      );
    }

    /* TAB: bottom CTA */
    if (activeTab === "pc-cta") {
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Bottom CTA">
            <div className="space-y-3">
              <LabeledInput label="CTA Title" value={current?.bottomCta?.title} onChange={(v) => patchPath("bottomCta.title", v)} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <LabeledInput label="Call Emergency Button" value={current?.bottomCta?.callEmergency} onChange={(v) => patchPath("bottomCta.callEmergency", v)} />
                <LabeledInput label="Get Directions Button" value={current?.bottomCta?.getDirections} onChange={(v) => patchPath("bottomCta.getDirections", v)} />
              </div>
              <LabeledInput label="Footer Note" value={current?.bottomCta?.footer} onChange={(v) => patchPath("bottomCta.footer", v)} />
            </div>
          </EditorSection>
        </div>
      );
    }
  }

  /* =========================================================
     IN-PATIENT FACILITIES
     ========================================================= */
  if (slug === "in-patient") {
    /* TAB: hero */
    if (activeTab === "pc-hero") {
      return (
        <div className="space-y-6">
          {prefillHeader}
          {headerBar}
          <EditorSection title="Hero & Overview">
            <div className="space-y-3">
              <LabeledInput label="Heading *" value={current?.hero?.title} onChange={(v) => patchPath("hero.title", v)} />
              <LabeledTextarea label="Subtitle" value={current?.hero?.subtitle} onChange={(v) => patchPath("hero.subtitle", v)} />
              <LabeledTextarea label="Overview Paragraph" value={current?.overview} onChange={(v) => patchPath("overview", v)} />
            </div>
          </EditorSection>
        </div>
      );
    }

    /* TAB: facilities */
    if (activeTab === "pc-facilities") {
      const items = current?.facilities?.items || [];
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Facilities">
            <LabeledInput label="Section Title *" value={current?.facilities?.title} onChange={(v) => patchPath("facilities.title", v)} />
          </EditorSection>
          <RepeaterBlock
            label="Facilities"
            items={items}
            path="facilities.items"
            patchArray={patchArray}
            emptyLabel="No facilities added yet."
            makeItem={() => ({ title: "", description: "" })}
            fields={(idx) => [
              <LabeledInput key="t" label="Facility Title *" value={items[idx]?.title} onChange={(v) => patchPath(`facilities.items.${idx}.title`, v)} />,
              <LabeledTextarea key="d" label="Description" rows={2} value={items[idx]?.description} onChange={(v) => patchPath(`facilities.items.${idx}.description`, v)} />,
            ]}
          />
        </div>
      );
    }

    /* TAB: rooms */
    if (activeTab === "pc-rooms") {
      const items = current?.rooms?.items || [];
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Room Categories">
            <LabeledInput label="Section Title *" value={current?.rooms?.title} onChange={(v) => patchPath("rooms.title", v)} />
          </EditorSection>
          <RepeaterBlock
            label="Rooms"
            items={items}
            path="rooms.items"
            patchArray={patchArray}
            emptyLabel="No rooms added yet."
            makeItem={() => ({ name: "", description: "", features: [] })}
            fields={(idx) => [
              <LabeledInput key="n" label="Room Name *" value={items[idx]?.name} onChange={(v) => patchPath(`rooms.items.${idx}.name`, v)} />,
              <StringListEditor
                key="f"
                label="Features"
                items={items[idx]?.features || []}
                onChange={(next) => patchPath(`rooms.items.${idx}.features`, next)}
                placeholder="e.g. Attached washroom"
              />,
              <LabeledTextarea key="d" label="Description" rows={2} value={items[idx]?.description} onChange={(v) => patchPath(`rooms.items.${idx}.description`, v)} />,
            ]}
          />
        </div>
      );
    }

    /* TAB: process */
    if (activeTab === "pc-process") {
      const steps = current?.process?.steps || [];
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Admission Process">
            <LabeledInput label="Section Title *" value={current?.process?.title} onChange={(v) => patchPath("process.title", v)} />
          </EditorSection>
          <RepeaterBlock
            label="Steps"
            items={steps}
            path="process.steps"
            patchArray={patchArray}
            emptyLabel="No steps added yet."
            makeItem={() => ({ title: "", description: "" })}
            fields={(idx) => [
              <LabeledInput key="t" label="Step Title *" value={steps[idx]?.title} onChange={(v) => patchPath(`process.steps.${idx}.title`, v)} />,
              <LabeledTextarea key="d" label="Step Description" rows={2} value={steps[idx]?.description} onChange={(v) => patchPath(`process.steps.${idx}.description`, v)} />,
            ]}
          />
        </div>
      );
    }

    /* TAB: why us */
    if (activeTab === "pc-why") {
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Why Choose Us" hint="Two-column highlights below the process section.">
            <LabeledInput label="Section Title *" value={current?.whyChooseUs?.title} onChange={(v) => patchPath("whyChooseUs.title", v)} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StringListEditor
                label="Column 1 Points"
                items={current?.whyChooseUs?.column1 || []}
                onChange={(next) => patchPath("whyChooseUs.column1", next)}
                placeholder="e.g. Round-the-clock nursing"
              />
              <StringListEditor
                label="Column 2 Points"
                items={current?.whyChooseUs?.column2 || []}
                onChange={(next) => patchPath("whyChooseUs.column2", next)}
                placeholder="e.g. Daily specialist rounds"
              />
            </div>
          </EditorSection>
        </div>
      );
    }

    /* TAB: testimonials */
    if (activeTab === "pc-testimonials") {
      const items = current?.testimonials?.items || [];
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Testimonials">
            <LabeledInput label="Section Title" value={current?.testimonials?.title} onChange={(v) => patchPath("testimonials.title", v)} />
          </EditorSection>
          <RepeaterBlock
            label="Testimonials"
            items={items}
            path="testimonials.items"
            patchArray={patchArray}
            emptyLabel="No testimonials added yet."
            makeItem={() => ({ name: "", quote: "", stay: "" })}
            fields={(idx) => [
              <LabeledInput key="n" label="Name *" value={items[idx]?.name} onChange={(v) => patchPath(`testimonials.items.${idx}.name`, v)} />,
              <LabeledInput key="s" label="Stay Context" placeholder="e.g. 7-day stay" value={items[idx]?.stay} onChange={(v) => patchPath(`testimonials.items.${idx}.stay`, v)} />,
              <LabeledTextarea key="q" label="Quote" rows={2} value={items[idx]?.quote} onChange={(v) => patchPath(`testimonials.items.${idx}.quote`, v)} />,
            ]}
          />
        </div>
      );
    }

    /* TAB: helpdesk */
    if (activeTab === "pc-helpdesk") {
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Patient Helpdesk">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <LabeledInput label="Helpdesk Title *" value={current?.helpdesk?.title} onChange={(v) => patchPath("helpdesk.title", v)} />
              <LabeledInput label="Location" value={current?.helpdesk?.location} onChange={(v) => patchPath("helpdesk.location", v)} />
              <LabeledInput label="Timing" value={current?.helpdesk?.timing} onChange={(v) => patchPath("helpdesk.timing", v)} />
              <LabeledInput label="Button Label" value={current?.helpdesk?.button} onChange={(v) => patchPath("helpdesk.button", v)} />
            </div>
          </EditorSection>
        </div>
      );
    }
  }

  /* =========================================================
     OUT-PATIENT CLINICS
     ========================================================= */
  if (slug === "out-patient") {
    /* TAB: hero */
    if (activeTab === "pc-hero") {
      return (
        <div className="space-y-6">
          {prefillHeader}
          {headerBar}
          <EditorSection title="Hero">
            <div className="space-y-3">
              <LabeledInput label="Heading *" value={current?.hero?.title} onChange={(v) => patchPath("hero.title", v)} />
              <LabeledTextarea label="Subtitle" value={current?.hero?.subtitle} onChange={(v) => patchPath("hero.subtitle", v)} />
              <LabeledTextarea label="Intro Paragraph" value={current?.intro} onChange={(v) => patchPath("intro", v)} />
            </div>
          </EditorSection>
        </div>
      );
    }

    /* TAB: clinics */
    if (activeTab === "pc-clinics") {
      const items = current?.clinics?.items || [];
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Outpatient Clinics">
            <LabeledInput label="Section Title *" value={current?.clinics?.title} onChange={(v) => patchPath("clinics.title", v)} />
          </EditorSection>
          <RepeaterBlock
            label="Clinics"
            items={items}
            path="clinics.items"
            patchArray={patchArray}
            emptyLabel="No clinics added yet."
            makeItem={() => ({ name: "", description: "" })}
            fields={(idx) => [
              <LabeledInput key="n" label="Clinic Name *" value={items[idx]?.name} onChange={(v) => patchPath(`clinics.items.${idx}.name`, v)} />,
              <LabeledTextarea key="d" label="Description" rows={2} value={items[idx]?.description} onChange={(v) => patchPath(`clinics.items.${idx}.description`, v)} />,
            ]}
          />
        </div>
      );
    }

    /* TAB: cta */
    if (activeTab === "pc-cta") {
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="CTA & Features">
            <div className="space-y-3">
              <LabeledInput label="CTA Title *" value={current?.cta?.title} onChange={(v) => patchPath("cta.title", v)} />
              <LabeledTextarea label="CTA Subtitle" value={current?.cta?.subtitle} onChange={(v) => patchPath("cta.subtitle", v)} />
              <LabeledInput label="CTA Button" value={current?.cta?.button} onChange={(v) => patchPath("cta.button", v)} />
            </div>
          </EditorSection>
          <EditorSection title="Features">
            <LabeledInput label="Features Title *" value={current?.features?.title} onChange={(v) => patchPath("features.title", v)} />
          </EditorSection>
          <RepeaterBlock
            label="Feature Items"
            items={current?.features?.items || []}
            path="features.items"
            patchArray={patchArray}
            emptyLabel="No features added yet."
            makeItem={() => ({ title: "", description: "" })}
            fields={(idx) => [
              <LabeledInput key="t" label="Feature Title *" value={(current?.features?.items || [])[idx]?.title} onChange={(v) => patchPath(`features.items.${idx}.title`, v)} />,
              <LabeledTextarea key="d" label="Description" rows={2} value={(current?.features?.items || [])[idx]?.description} onChange={(v) => patchPath(`features.items.${idx}.description`, v)} />,
            ]}
          />
        </div>
      );
    }

    /* TAB: faqs — out-patient page pe FAQ items general questions se render hote hain (sirf section title editable) */
    if (activeTab === "pc-faqs") {
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection
            title="FAQs"
            hint="Out-patient page ke FAQ accordion ki questions global general-questions list se aati hain — sirf yahan ka section title edit hota hai."
          >
            <div className="space-y-3">
              <LabeledInput label="Section Title" value={current?.faqs?.title} onChange={(v) => patchPath("faqs.title", v)} />
              <div className="p-2.5 rounded-lg bg-muted/40 border border-border text-[10px] text-muted-foreground flex items-start gap-2">
                <HelpCircle className="size-3.5 mt-0.5 shrink-0" />
                <span>
                  Question/answer edit karne ke liye website data ka general-questions source update karein —
                  Ye items <code className="font-mono">useGeneralQuestions()</code> se render hote hain, is page ke JSON se nahi.
                </span>
              </div>
            </div>
          </EditorSection>
        </div>
      );
    }
  }

  /* =========================================================
     HEALTH CHECKS
     ========================================================= */
  if (slug === "health-checks") {
    /* TAB: header */
    if (activeTab === "pc-header") {
      return (
        <div className="space-y-6">
          {prefillHeader}
          {headerBar}
          <EditorSection title="Page Header">
            <div className="space-y-3">
              <LabeledInput label="Heading *" value={current?.header?.title} onChange={(v) => patchPath("header.title", v)} />
              <LabeledTextarea label="Subtitle" value={current?.header?.subtitle} onChange={(v) => patchPath("header.subtitle", v)} />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <LabeledInput label="Recommended Badge" value={current?.recommended} onChange={(v) => patchPath("recommended", v)} />
                <LabeledInput label="Selected Note" value={current?.selected} onChange={(v) => patchPath("selected", v)} />
                <LabeledInput label="Select Button" value={current?.select} onChange={(v) => patchPath("select", v)} />
              </div>
            </div>
          </EditorSection>
        </div>
      );
    }

    /* TAB: packages */
    if (activeTab === "pc-packages") {
      const items: any[] = current?.packages || [];
      return (
        <div className="space-y-6">
          {headerBar}
          <div className="flex items-center justify-between pb-2 border-b border-border">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Health Check Packages ({items.length})</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Cards rendered on the Health Check Packages page.</p>
            </div>
            <Button
              size="sm"
              className="h-8 gap-1.5 text-xs font-semibold"
              onClick={() => patchArray("packages", [...items, { id: `pkg-${Date.now().toString().slice(-4)}`, title: "", description: "", price: "", features: [] }])}
            >
              <Layers className="size-3.5" /> Add Package
            </Button>
          </div>

          {items.length === 0 ? (
            <EmptyRepeater
              label="No packages added yet."
              onAdd={() => patchArray("packages", [{ id: "pkg-1", title: "", description: "", price: "", features: [] }])}
            />
          ) : (
            <div className="space-y-4">
              {items.map((pkg: any, idx: number) => (
                <RepeaterCard
                  key={idx}
                  index={idx}
                  badge={pkg?.price ? String(pkg.price) : undefined}
                  title={pkg?.title || `Package #${idx + 1}`}
                  disableUp={idx === 0}
                  disableDown={idx === items.length - 1}
                  onMoveUp={() => patchArray("packages", moveRepeaterItem(items, idx, "up"))}
                  onMoveDown={() => patchArray("packages", moveRepeaterItem(items, idx, "down"))}
                  onDuplicate={() => patchArray("packages", duplicateRepeaterItem(items, idx))}
                  onRemove={() => patchArray("packages", items.filter((_, i) => i !== idx))}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <LabeledInput label="Package Title *" value={pkg?.title} onChange={(v) => patchPath(`packages.${idx}.title`, v)} />
                    <LabeledInput label="Price" placeholder="e.g. ₹2,499" value={pkg?.price} onChange={(v) => patchPath(`packages.${idx}.price`, v)} />
                  </div>
                  <LabeledTextarea label="Description" rows={2} value={pkg?.description} onChange={(v) => patchPath(`packages.${idx}.description`, v)} />
                  <StringListEditor
                    label="Included Tests / Features"
                    items={pkg?.features || []}
                    onChange={(next) => patchPath(`packages.${idx}.features`, next)}
                    placeholder="e.g. Complete Blood Count"
                  />
                </RepeaterCard>
              ))}
            </div>
          )}
        </div>
      );
    }

    /* TAB: cta */
    if (activeTab === "pc-cta") {
      return (
        <div className="space-y-6">
          {headerBar}
          <EditorSection title="Bottom CTA">
            <div className="space-y-3">
              <LabeledInput label="CTA Title *" value={current?.cta?.title} onChange={(v) => patchPath("cta.title", v)} />
              <LabeledTextarea label="CTA Subtitle" value={current?.cta?.subtitle} onChange={(v) => patchPath("cta.subtitle", v)} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <LabeledInput label="Book Now Button" value={current?.cta?.bookNow} onChange={(v) => patchPath("cta.bookNow", v)} />
                <LabeledInput label="Consultant Button" value={current?.cta?.consultant} onChange={(v) => patchPath("cta.consultant", v)} />
              </div>
            </div>
          </EditorSection>
        </div>
      );
    }
  }

  /* Fallback while the slug is not yet one of the known patient care pages */
  return (
    <div className="space-y-4">
      {prefillHeader}
      {headerBar}
      <EditorSection title="Patient Care Content" hint="Set the page slug on the Basic Info tab to load its dedicated form.">
        <p className="text-xs text-muted-foreground">
          Supported slugs: second-opinion, emergency, in-patient, out-patient, health-checks.
        </p>
      </EditorSection>
      {preFillButton}
    </div>
  );
  };

  return <EditorLocaleProvider locale={locale}>{renderContent()}</EditorLocaleProvider>;
}

/**
 * Generic repeater with local add button. `fields(idx)` renders the editable
 * fields of one item; values bind through patchPath.
 */
function RepeaterBlock({
  label,
  items,
  path,
  patchArray,
  emptyLabel,
  makeItem,
  fields,
}: {
  label: string;
  items: any[];
  path: string;
  patchArray: (path: string, next: any[]) => void;
  emptyLabel: string;
  makeItem: () => any;
  fields: (idx: number) => React.ReactNode[];
}) {
  if (!items.length) {
    return <EmptyRepeater label={emptyLabel} onAdd={() => patchArray(path, [makeItem()])} />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-foreground">
          {label} ({items.length})
        </span>
        <Button size="sm" onClick={() => patchArray(path, [...items, makeItem()])} className="h-8 gap-1.5 text-xs font-semibold">
          <Layers className="size-3.5" /> Add
        </Button>
      </div>
      {items.map((item: any, idx: number) => (
        <RepeaterCard
          key={idx}
          index={idx}
          badge={item?.badge || item?.step || item?.tag || undefined}
          title={item?.title || item?.name || item?.question || item?.heading || `${label} #${idx + 1}`}
          disableUp={idx === 0}
          disableDown={idx === items.length - 1}
          onMoveUp={() => patchArray(path, moveRepeaterItem(items, idx, "up"))}
          onMoveDown={() => patchArray(path, moveRepeaterItem(items, idx, "down"))}
          onDuplicate={() => patchArray(path, duplicateRepeaterItem(items, idx))}
          onRemove={() => patchArray(path, items.filter((_, i) => i !== idx))}
        >
          <div className="space-y-3">{fields(idx)}</div>
        </RepeaterCard>
      ))}
    </div>
  );
}


