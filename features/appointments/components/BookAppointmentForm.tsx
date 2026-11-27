"use client"
import {
  Button,
  buttonVariants
} from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Input
} from "@/components/ui/input"
import {
  PhoneInput
} from "@/components/ui/phone-input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import {
  Textarea
} from "@/components/ui/textarea"
import { useDepartmentData } from "@features/departments/data/cms-json/useDepartmentsData"
import { useDoctors } from "@features/doctors/data/cms-json/useDoctorsData"
import { timeSlots } from "@features/appointments/data/timeSlot"
import {
  cn
} from "@shared/lib/utils"
import {
  zodResolver
} from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { CalendarIcon, Clock, CheckCircle2, ShieldAlert, PhoneCall, Loader2, ArrowRight } from "lucide-react"
import {
  useState,
  useEffect,
  useMemo,
} from "react"
import {
  Controller,
  useForm,
  useWatch,
} from "react-hook-form"
import { useSearchParams } from "next/navigation"
import { useLocale } from "next-intl"
import {
  toast
} from "sonner"
import * as z from "zod"
import { useForm as useFormspreeForm } from '@formspree/react';

const formSchema = z.object({
  patientName: z.string().min(3, "Name must be at least 3 characters"),
  phoneNumber: z.string().min(10, "Please enter a valid phone number"),
  email: z.string().email("Please enter a valid email address").optional(),
  message: z.string().optional(),
  department: z.string({
    message: "Please select a department",
  }).optional(),
  selectedDoctor: z.string({
    message: "Please select a doctor",
  }).optional(),
  appointmentDate: z.date({
    message: "Please select a date for your appointment",
  }).optional(),
  timeSlot: z.string({
    message: "Please select a time slot",
  }).optional(),
  insurance: z.string().optional(),
  emergency: z.boolean().default(false).optional(),
});

export default function BookAppointmentForm() {
  const [state, handleSubmit] = useFormspreeForm("xldbldyr");
  const searchParams = useSearchParams()
  const locale = useLocale()
  const isHindi = locale === "hi"
  const [submitting, setSubmitting] = useState(false)
  const [submittedBooking, setSubmittedBooking] = useState<{
    patientName: string;
    phoneNumber: string;
    department?: string;
    selectedDoctor?: string;
    appointmentDate?: string;
    timeSlot?: string;
    emergency?: boolean;
  } | null>(null)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      'emergency': false,
    }
  })
  const selectedDepartment = useWatch({
    control: form.control,
    name: "department",
    defaultValue: "",
  }) || ""
  const departmentData = useDepartmentData()
  const doctors = useDoctors()

  // Medical spelling normalizer
  const normalize = (str: string) => {
    if (!str) return ""
    return str
      .toLowerCase()
      .trim()
      .replace(/anaesthes/g, "anesthes")
      .replace(/gynaec/g, "gynec")
      .replace(/gynae/g, "gynec")
      .replace(/paediatr/g, "pediatr")
      .replace(/orthopaed/g, "orthoped")
      .replace(/haemat/g, "hemat")
  }

  // Build unified list of departments from departmentData + doctor departments + current query department
  const allDepartments = useMemo(() => {
    const list: { id: string; name: string }[] = departmentData.map((dept) => ({
      id: dept.id || dept.name,
      name: dept.name,
    }))

    doctors.forEach((doc) => {
      const docDept = doc.department?.trim()
      if (!docDept) return

      const alreadyExists = list.some(
        (item) => normalize(item.name) === normalize(docDept)
      )

      if (!alreadyExists) {
        list.push({
          id: docDept.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          name: docDept,
        })
      }
    })

    // Ensure any department passed via query parameter (e.g. ICU, Emergency, etc.) is in allDepartments
    const queryDept = searchParams.get("department")
    if (queryDept) {
      const exists = list.some(
        (item) =>
          normalize(item.name) === normalize(queryDept) ||
          normalize(item.name).includes(normalize(queryDept)) ||
          normalize(queryDept).includes(normalize(item.name))
      )
      if (!exists) {
        list.push({
          id: queryDept.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          name: queryDept,
        })
      }
    }

    return list
  }, [departmentData, searchParams])

  useEffect(() => {
    const doctorFromQuery = searchParams.get("doctor")
    const departmentFromQuery = searchParams.get("department")

    if (!doctorFromQuery && !departmentFromQuery) {
      return
    }

    const normDoctorQuery = doctorFromQuery ? normalize(doctorFromQuery) : ""
    const matchingDoctor = doctorFromQuery
      ? doctors.find((doc) => normalize(doc.name) === normDoctorQuery || normalize(doc.name).includes(normDoctorQuery))
      : null

    const targetDept = matchingDoctor?.department ?? departmentFromQuery ?? ""
    const normTargetDept = normalize(targetDept)
    const departmentMatch = targetDept
      ? allDepartments.find(
          (dept) =>
            normalize(dept.name) === normTargetDept ||
            normalize(dept.name).includes(normTargetDept) ||
            normTargetDept.includes(normalize(dept.name))
        )
      : null

    const resolvedDepartment = departmentMatch?.name ?? targetDept

    if (resolvedDepartment) {
      form.setValue("department", resolvedDepartment)
    }

    if (matchingDoctor) {
      form.setValue("selectedDoctor", matchingDoctor.name)
    } else if (doctorFromQuery) {
      form.setValue("selectedDoctor", doctorFromQuery)
    }
  }, [searchParams, allDepartments, form])

  // Get available doctors based on selected department (fallback to all doctors if none match or none selected)
  const availableDoctors = useMemo(() => {
    if (!selectedDepartment) return doctors

    const normSelDept = normalize(selectedDepartment)
    const filtered = doctors.filter((doc) => {
      const normDocDept = normalize(doc.department)
      return (
        normDocDept === normSelDept ||
        normSelDept.includes(normDocDept) ||
        normDocDept.includes(normSelDept)
      )
    })

    return filtered.length > 0 ? filtered : doctors
  }, [selectedDepartment])

  // Handle department change
  const handleDepartmentChange = (value: string) => {
    form.setValue('department', value)
    form.setValue("selectedDoctor", "")
  }

  // Handle doctor change & auto-fill department
  const handleDoctorChange = (doctorName: string) => {
    form.setValue("selectedDoctor", doctorName)
    const matchingDoc = doctors.find((d) => d.name === doctorName)
    if (matchingDoc && matchingDoc.department) {
      const normDocDept = normalize(matchingDoc.department)
      const deptMatch = allDepartments.find(
        (dept) =>
          normalize(dept.name) === normDocDept ||
          normalize(dept.name).includes(normDocDept) ||
          normDocDept.includes(normalize(dept.name))
      )
      if (deptMatch) {
        form.setValue("department", deptMatch.name)
      } else {
        form.setValue("department", matchingDoc.department)
      }
    }
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      setSubmitting(true);
      /**
       * 1️⃣ Raw data (DB-friendly)
       */
      const dbPayload = {
        patientName: values.patientName,
        phoneNumber: values.phoneNumber,
        email: values.email,
        message: values.message,
        department: values.department,
        selectedDoctor: values.selectedDoctor,
        appointmentDate: values.appointmentDate,
        timeSlot: timeSlots.find(slot => slot.id === values.timeSlot)?.time,
        insurance: values.insurance,
        emergency: values.emergency ?? false,
      };

      /**
       * 2️⃣ Save to MongoDB (SOURCE OF TRUTH)
       */
      const dbRes = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dbPayload),
      });

      const dbData = await dbRes.json();
      if (!dbRes.ok) {
        throw new Error(dbData.message || "Failed to save appointment in DB");
      }

      /**
       * 3️⃣ Send Email via Formspree (formatted for humans, non-blocking)
       */
      try {
        handleSubmit({
          patientName: dbPayload.patientName,
          phoneNumber: dbPayload.phoneNumber,
          email: dbPayload.email,
          message: dbPayload.message,
          department: dbPayload.department,
          selectedDoctor: dbPayload.selectedDoctor,
          appointmentDate: values.appointmentDate
            ? format(values.appointmentDate, "MMMM d, yyyy")
            : "Not selected",
          timeSlot: dbPayload.timeSlot ?? "Not selected",
          insurance: dbPayload.insurance ?? "Not provided",
          emergency: dbPayload.emergency ? "Yes" : "No",
        }).catch(() => {});
      } catch {
        // non-blocking
      }

      /**
       * 4️⃣ Success Confirmation UI & Feedback
       */
      setSubmittedBooking({
        patientName: dbPayload.patientName,
        phoneNumber: dbPayload.phoneNumber,
        department: dbPayload.department,
        selectedDoctor: dbPayload.selectedDoctor,
        appointmentDate: values.appointmentDate
          ? format(values.appointmentDate, "MMMM d, yyyy")
          : undefined,
        timeSlot: dbPayload.timeSlot,
        emergency: dbPayload.emergency,
      });

      toast.success(
        isHindi
          ? (dbPayload.emergency
              ? "🚨 आपातकालीन अपॉइंटमेंट दर्ज हो गया!"
              : "अपॉइंटमेंट अनुरोध सफलतापूर्वक दर्ज हो गया!")
          : (dbPayload.emergency
              ? "🚨 Emergency Appointment Registered!"
              : "Appointment Request Registered Successfully!"),
        {
          description: isHindi
            ? (dbPayload.emergency
                ? "हमारी आपातकालीन मेडिकल टीम तुरंत आपसे संपर्क कर रही है।"
                : `धन्यवाद ${dbPayload.patientName}! हमारी रिसेप्शन टीम 24 घंटे के भीतर स्लॉट पुष्टि के लिए आपसे संपर्क करेगी।`)
            : (dbPayload.emergency
                ? "Our emergency medical desk is contacting you immediately."
                : `Thank you ${dbPayload.patientName}! Our reception team will call you within 24 hours to confirm your slot.`),
          duration: 8000,
        }
      );

      form.reset();
    } catch (error: any) {
      console.error("Appointment submit error:", error);
      toast.error(
        isHindi ? "अपॉइंटमेंट दर्ज करने में विफल" : "Failed to Submit Appointment",
        {
          description: isHindi
            ? (error.message || "कृपया पुनः प्रयास करें या हमारे हेल्पलाइन नंबर 7234006597 पर सीधे कॉल करें।")
            : (error.message || "Please retry or call our helpline directly at 7234006597."),
        }
      );
    } finally {
      setSubmitting(false);
    }
  }

  const submitEmergencyAppointment = () => {
    form.setValue("emergency", true);
    form.handleSubmit(onSubmit)();
  };

  if (submittedBooking) {
    return (
      <div className="bg-white px-5 py-8 md:p-10 rounded-2xl shadow-xl max-w-3xl w-full my-10 border border-slate-100 animate-in fade-in zoom-in-95">
        <div className="text-center space-y-4">
          <div
            className={cn(
              "w-16 h-16 rounded-full mx-auto flex items-center justify-center shadow-xs",
              submittedBooking.emergency
                ? "bg-red-100 text-red-600 animate-pulse"
                : "bg-emerald-100 text-emerald-600"
            )}
          >
            {submittedBooking.emergency ? (
              <ShieldAlert className="w-8 h-8" />
            ) : (
              <CheckCircle2 className="w-8 h-8" />
            )}
          </div>

          <div className="space-y-2">
            <span
              className={cn(
                "inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                submittedBooking.emergency
                  ? "bg-red-50 text-red-700 border border-red-200"
                  : "bg-emerald-50 text-emerald-700 border border-emerald-200"
              )}
            >
              {submittedBooking.emergency
                ? (isHindi ? "आपातकालीन प्राथमिकता" : "Emergency Priority Case")
                : (isHindi ? "ओपीडी परामर्श अनुरोध" : "OPD Consultation Request")}
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900">
              {submittedBooking.emergency
                ? (isHindi ? "आपातकालीन अनुरोध दर्ज हो गया!" : "Emergency Request Registered!")
                : (isHindi ? "अपॉइंटमेंट अनुरोध दर्ज हो गया!" : "Appointment Request Registered!")}
            </h2>
            <p className="text-sm md:text-base text-gray-700 leading-relaxed max-w-xl mx-auto">
              {isHindi ? (
                <>
                  धन्यवाद <strong>{submittedBooking.patientName}</strong>! आपका विवरण सिनर्जी हॉस्पिटल में सुरक्षित दर्ज हो चुका है।
                </>
              ) : (
                <>
                  Thank you <strong>{submittedBooking.patientName}</strong>! Your appointment request has been securely registered with Synergy Hospital.
                </>
              )}
            </p>
          </div>

          {/* Revert-Back Notice Box */}
          <div
            className={cn(
              "p-4 rounded-xl border text-left text-xs md:text-sm leading-relaxed",
              submittedBooking.emergency
                ? "bg-red-50 border-red-200 text-red-900"
                : "bg-teal-50 border-teal-200 text-teal-900"
            )}
          >
            <div className="font-bold flex items-center gap-1.5 mb-1.5 text-sm">
              <PhoneCall className="w-4 h-4 shrink-0" />
              <span>
                {isHindi ? "हॉस्पिटल टीम से संपर्क (Revert Back) गारंटी:" : "Revert Back Guarantee & Next Steps:"}
              </span>
            </div>
            {submittedBooking.emergency ? (
              <p>
                {isHindi ? (
                  <>
                    <strong>आपातकालीन स्थिति:</strong> हमारी आपातकालीन मेडिकल टीम आपके फ़ोन नंबर{" "}
                    <strong>{submittedBooking.phoneNumber}</strong> पर <strong>तत्काल</strong> संपर्क कर रही है।
                  </>
                ) : (
                  <>
                    <strong>Emergency Priority:</strong> Our emergency medical desk is contacting you on{" "}
                    <strong>{submittedBooking.phoneNumber}</strong> <strong>immediately</strong>.
                  </>
                )}
              </p>
            ) : (
              <p>
                {isHindi ? (
                  <>
                    हमारी हॉस्पिटल रिसेप्शन डेस्क टीम आपके परामर्श समय और डॉक्टर स्लॉट की पुष्टि के लिए आगामी{" "}
                    <strong>24 घंटे के भीतर</strong> आपके फ़ोन नंबर{" "}
                    <strong>{submittedBooking.phoneNumber}</strong> पर कॉल (revert back) करेगी।
                  </>
                ) : (
                  <>
                    Our hospital reception team will call and revert back to you on{" "}
                    <strong>{submittedBooking.phoneNumber}</strong> within <strong>24 hours</strong> to confirm your doctor consultation slot.
                  </>
                )}
              </p>
            )}
          </div>

          {/* Appointment Summary Box */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-500 block">{isHindi ? "मरीज़ का नाम:" : "Patient Name:"}</span>
              <span className="font-semibold text-slate-800">{submittedBooking.patientName}</span>
            </div>
            <div>
              <span className="text-slate-500 block">{isHindi ? "संपर्क नंबर:" : "Contact Number:"}</span>
              <span className="font-semibold text-slate-800">{submittedBooking.phoneNumber}</span>
            </div>
            <div>
              <span className="text-slate-500 block">{isHindi ? "विभाग:" : "Department:"}</span>
              <span className="font-semibold text-slate-800">
                {submittedBooking.department || (isHindi ? "सामान्य ओपीडी" : "General OPD")}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">{isHindi ? "डॉक्टर / विशेषज्ञ:" : "Doctor / Specialist:"}</span>
              <span className="font-semibold text-slate-800">
                {submittedBooking.selectedDoctor || (isHindi ? "उपलब्ध विशेषज्ञ" : "Any Available Specialist")}
              </span>
            </div>
            {submittedBooking.appointmentDate && (
              <div>
                <span className="text-slate-500 block">{isHindi ? "तारीख:" : "Appointment Date:"}</span>
                <span className="font-semibold text-slate-800">{submittedBooking.appointmentDate}</span>
              </div>
            )}
            {submittedBooking.timeSlot && (
              <div>
                <span className="text-slate-500 block">{isHindi ? "समय स्लॉट:" : "Preferred Slot:"}</span>
                <span className="font-semibold text-slate-800">{submittedBooking.timeSlot}</span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              type="button"
              onClick={() => {
                setSubmittedBooking(null);
              }}
              variant="outline"
              className="w-full sm:w-auto text-xs font-semibold"
            >
              {isHindi ? "दूसरा अपॉइंटमेंट बुक करें" : "Book Another Appointment"}
            </Button>
            <a
              href="tel:+917234006597"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-teal-800 text-white text-xs font-semibold hover:bg-teal-900 transition-colors shadow-xs"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>
                {isHindi ? "हेल्पलाइन पर बात करें: 7234006597" : "Call Helpline: 7234006597"}
              </span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white px-4 py-6 md:p-8 rounded-lg shadow-md max-w-6xl w-full my-10">
      <div className="mb-8 text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Book Your Appointment</h2>
        <p className="text-gray-600 mt-2">Fill out the form below to schedule an appointment with our medical specialists</p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Patient Name */}
          <Controller
            control={form.control}
            name="patientName"
            render={({ field, fieldState }) => (
              <div data-invalid={fieldState.invalid}>
                <label className="block text-base font-medium mb-2">Patient Name</label>
                <Input
                  placeholder="Enter full name"
                  className="w-full"
                  type="text"
                  {...field}
                  value={field.value ?? ''}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <p className="text-sm text-red-500 mt-1">{fieldState.error?.message}</p>
                )}
              </div>
            )}
          />

          {/* Phone Number */}
          <Controller
            control={form.control}
            name="phoneNumber"
            render={({ field, fieldState }) => (
              <div data-invalid={fieldState.invalid}>
                <label className="block text-base font-medium mb-2">Phone Number</label>
                <PhoneInput
                  placeholder="Enter phone number"
                  className="w-full"
                  {...field}
                  value={field.value ?? ''}
                  defaultCountry="IN"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <p className="text-sm text-red-500 mt-1">{fieldState.error?.message}</p>
                )}
              </div>
            )}
          />
        </div>

        {/* Email (optional) */}
        <Controller
          control={form.control}
          name="email"
          render={({ field, fieldState }) => (
            <div data-invalid={fieldState.invalid}>
              <label className="block text-base font-medium mb-2">Email Address <span className="text-sm text-neutral-900">(optional)</span></label>
              <Input
                placeholder="email@example.com"
                type="email"
                className="w-full"
                {...field}
                value={field.value ?? ''}
                aria-invalid={fieldState.invalid}
              />
              <p className="text-sm text-neutral-600 mt-1">We&apos;ll send your appointment confirmation here</p>
              {fieldState.invalid && (
                <p className="text-sm text-red-500 mt-1">{fieldState.error?.message}</p>
              )}
            </div>
          )}
        />

        {/* Department and Doctor Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Department */}
          <Controller
            control={form.control}
            name="department"
            render={({ field, fieldState }) => (
              <div data-invalid={fieldState.invalid}>
                <label className="block text-base font-medium mb-2">Department <span className="text-sm text-neutral-900">(optional)</span></label>
                <Select onValueChange={handleDepartmentChange} value={field.value ?? ''}>
                  <SelectTrigger aria-invalid={fieldState.invalid}>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {allDepartments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.name}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <p className="text-sm text-red-500 mt-1">{fieldState.error?.message}</p>
                )}
              </div>
            )}
          />

          {/* Doctor Selection */}
          <Controller
            control={form.control}
            name="selectedDoctor"
            render={({ field, fieldState }) => (
              <div data-invalid={fieldState.invalid}>
                <label className="block text-base font-medium mb-2">Select Doctor <span className="text-sm text-neutral-900">(optional)</span></label>
                <Select onValueChange={handleDoctorChange} value={field.value ?? ''}>
                  <SelectTrigger aria-invalid={fieldState.invalid}>
                    <SelectValue placeholder="Select doctor (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableDoctors.map((doctor) => (
                      <SelectItem key={doctor.id} value={doctor.name}>
                        {doctor.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <p className="text-sm text-red-500 mt-1">{fieldState.error?.message}</p>
                )}
              </div>
            )}
          />
        </div>

        {/* Date and Time Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Date Selection */}
          <Controller
            control={form.control}
            name="appointmentDate"
            render={({ field, fieldState }) => (
              <div data-invalid={fieldState.invalid}>
                <label className="block text-base font-medium mb-2">Appointment Date <span className="text-sm text-neutral-900">(optional)</span></label>
                <Popover>
                  <PopoverTrigger className={cn(
                    "w-full pl-3 text-left font-normal",
                    !field.value && "text-muted-foreground",
                    buttonVariants({ variant: "outline" })
                  )}
                    aria-invalid={fieldState.invalid}
                  >
                    {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Select date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) =>
                        date < new Date() || // No past dates
                        date.getDay() === 0 || // No Sundays
                        date > new Date(new Date().setDate(new Date().getDate() + 30)) // Max 30 days ahead
                      }
                    />
                  </PopoverContent>
                </Popover>
                <p className="text-sm text-neutral-600 mt-1">We&apos;re open Monday-Saturday, 9AM-4PM</p>
                {fieldState.invalid && (
                  <p className="text-sm text-red-500 mt-1">{fieldState.error?.message}</p>
                )}
              </div>
            )}
          />

          {/* Time Slot */}
          <Controller
            control={form.control}
            name="timeSlot"
            render={({ field, fieldState }) => (
              <div data-invalid={fieldState.invalid}>
                <label className="block text-base font-medium mb-2">Preferred Time <span className="text-sm text-neutral-900">(optional)</span></label>
                <Select onValueChange={field.onChange} value={field.value ?? ''}>
                  <SelectTrigger aria-invalid={fieldState.invalid}>
                    <SelectValue placeholder="Select time slot" />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map((slot) => (
                      <SelectItem key={slot.id} value={slot.id}>
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-2 opacity-70" />
                          {slot.time}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <p className="text-sm text-red-500 mt-1">{fieldState.error?.message}</p>
                )}
              </div>
            )}
          />
        </div>

        {/* Insurance Information (optional) */}
        <Controller
          control={form.control}
          name="insurance"
          render={({ field, fieldState }) => (
            <div data-invalid={fieldState.invalid}>
              <label className="block text-base font-medium mb-2">Insurance Provider <span className="text-sm text-neutral-900">(optional)</span></label>
              <Input
                placeholder="Enter your insurance provider"
                className="w-full"
                {...field}
                value={field.value ?? ''}
                aria-invalid={fieldState.invalid}
              />
              <p className="text-sm text-neutral-600 mt-1">If applicable, please provide your insurance information</p>
              {fieldState.invalid && (
                <p className="text-sm text-red-500 mt-1">{fieldState.error?.message}</p>
              )}
            </div>
          )}
        />

        {/* Additional Notes/Message */}
        <Controller
          control={form.control}
          name="message"
          render={({ field, fieldState }) => (
            <div data-invalid={fieldState.invalid}>
              <label className="block text-base font-medium mb-2">Additional Information <span className="text-sm text-neutral-900">(optional)</span></label>
              <Textarea
                placeholder="Please describe your symptoms or reason for visit..."
                className="resize-none min-h-30"
                {...field}
                value={field.value ?? ''}
                aria-invalid={fieldState.invalid}
              />
              <p className="text-sm text-neutral-600 mt-1">Include any relevant medical history or concerns</p>
              {fieldState.invalid && (
                <p className="text-sm text-red-500 mt-1">{fieldState.error?.message}</p>
              )}
            </div>
          )}
        />

        {/* Submit Buttons */}
        <div className="pt-4 flex flex-col sm:flex-row items-center gap-4">
          {/* Normal Appointment */}
          {/* Normal Appointment */}
          <Button
            type="submit"
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-8 py-2 font-semibold"
            disabled={submitting}
            onClick={() => form.setValue("emergency", false)}
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Submitting...
              </>
            ) : (
              "Book Appointment"
            )}
          </Button>

          {/* Emergency Appointment */}
          <Button
            type="button"
            className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white px-8 py-2 font-semibold"
            disabled={submitting}
            onClick={submitEmergencyAppointment}
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Submitting...
              </>
            ) : (
              "Book Emergency Appointment"
            )}
          </Button>

          <p className="text-sm text-neutral-900 sm:ml-4 font-medium">
            Our staff will revert back and confirm your appointment within 24 hours
          </p>
        </div>

      </form>
    </div>
  )
}
