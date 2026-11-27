import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@features/users/lib/api-guard";
import { PERMISSIONS } from "@features/users/lib/rbac";
import { connectDB } from "@shared/lib/mongodb";
import { Testimonial } from "@features/testimonials/models/Testimonial";
import { revalidatePath } from "next/cache";
import { syncTestimonialsToNormJson } from "@features/testimonials/lib/testimonials-sync";

const DEFAULT_TESTIMONIALS = [
  {
    type: "written",
    patientNameEn: "Mohammad Waris Ali",
    patientNameHi: "मोहम्मद वारिस अली",
    storyEn: "I was diagnosed with advanced stage gastrointestinal cancer. The surgical team at Synergy performed a successful complex surgery and guided our family with utmost patience and empathy.",
    storyHi: "मुझे उन्नत चरण के गैस्ट्रोइंटेस्टाइनल कैंसर का पता चला था। सिनर्जी की सर्जिकल टीम ने सफल सर्जरी की और हमारे परिवार को बहुत धैर्य और संवेदनशीलता के साथ मार्गदर्शन दिया।",
    image: "",
    rating: 5,
    treatmentEn: "Gastrointestinal Onco-Surgery",
    treatmentHi: "गैस्ट्रोइंटेस्टाइनल ऑनको-सर्जरी",
    locationEn: "Gorakhpur",
    locationHi: "गोरखपुर",
    order: 1,
    isFeatured: true,
    isActive: true,
  },
  {
    type: "video",
    patientNameEn: "Mrs. Saroj Devi",
    patientNameHi: "श्रीमती सरोज देवी",
    videoTitleEn: "Saroj Devi's Triumphant Recovery from Breast Cancer",
    videoTitleHi: "स्तन कैंसर से श्रीमती सरोज देवी का सफल उपचार",
    image: "/patients/mrs-saroj-devi.png",
    videoUrl: "/videos/testimonials/mrs-saroj-devi.mp4",
    rating: 5,
    treatmentEn: "Breast Cancer Care & Radiotherapy",
    treatmentHi: "स्तन कैंसर उपचार एवं रेडियोथेरेपी",
    locationEn: "Deoria",
    locationHi: "देवरिया",
    order: 2,
    isFeatured: true,
    isActive: true,
  },
  {
    type: "written",
    patientNameEn: "Parmatma Mishra",
    patientNameHi: "परमात्मा मिश्रा",
    storyEn: "Under Ayushman Bharat, I received completely cashless and world-class radiation therapy. The doctors and nursing staff treated me like family.",
    storyHi: "आयुष्मान भारत के तहत मुझे पूरी तरह से कैशलेस और विश्वस्तरीय रेडिएशन थेरेपी मिली। डॉक्टरों और नर्सिंग स्टाफ ने मुझे अपने परिवार की तरह माना।",
    image: "",
    rating: 5,
    treatmentEn: "Cashless Radiation Therapy (PM-JAY)",
    treatmentHi: "कैशलेस रेडिएशन थेरेपी (पीएम-जय)",
    locationEn: "Kushinagar",
    locationHi: "कुशीनगर",
    order: 3,
    isFeatured: true,
    isActive: true,
  },
  {
    type: "video",
    patientNameEn: "Mr. Mahaveeram",
    patientNameHi: "श्री महावीराम",
    videoTitleEn: "Overcoming Head & Neck Cancer: Mahaveeram's Story",
    videoTitleHi: "सिर और गर्दन के कैंसर पर विजय: महावीराम की कहानी",
    image: "/patients/mahaveeram.png",
    videoUrl: "/videos/testimonials/mahaveeram.mp4",
    rating: 5,
    treatmentEn: "Head & Neck Surgical Oncology",
    treatmentHi: "सिर एवं गर्दन की सर्जिकल ऑन्कोलॉजी",
    locationEn: "Maharajganj",
    locationHi: "महराजगंज",
    order: 4,
    isFeatured: true,
    isActive: true,
  },
  {
    type: "video",
    patientNameEn: "Mrs. Neetu",
    patientNameHi: "श्रीमती नीतू",
    videoTitleEn: "Daycare Chemotherapy Experience: Neetu's Healing Journey",
    videoTitleHi: "डेकेयर कीमोथेरेपी का सुखद अनुभव: नीतू का स्वास्थ्य लाभ",
    image: "/patients/mrs-neetu.png",
    videoUrl: "/videos/testimonials/mrs-neetu.mp4",
    rating: 5,
    treatmentEn: "Medical Oncology & Chemotherapy",
    treatmentHi: "मेडिकल ऑन्कोलॉजी एवं कीमोथेरेपी",
    locationEn: "Gorakhpur",
    locationHi: "गोरखपुर",
    order: 5,
    isFeatured: true,
    isActive: true,
  },
  {
    type: "written",
    patientNameEn: "Sohan Paswan",
    patientNameHi: "सोहन पासवान",
    storyEn: "The clean environment, prompt diagnostic tests, and transparent counseling made all the difference in my cancer journey. Highly recommend Synergy Hospital.",
    storyHi: "अस्पताल की स्वच्छता, शीघ्र जांच और पारदर्शी परामर्श ने मेरी कैंसर उपचार यात्रा को बहुत आसान बना दिया। सिनर्जी अस्पताल वास्तव में पूर्वांचल के लिए वरदान है।",
    image: "/patients/suresh.jpeg",
    rating: 5,
    treatmentEn: "Oncology Diagnostics & Supportive Care",
    treatmentHi: "ऑन्कोलॉजी डायग्नोस्टिक्स एवं सहायक देखभाल",
    locationEn: "Basti",
    locationHi: "बस्ती",
    order: 6,
    isFeatured: true,
    isActive: true,
  },
];

// GET /api/admin/testimonials - List all testimonials
export const GET = withAuth(
  async () => {
    try {
      await connectDB();
      let list = await Testimonial.find().sort({ order: 1, createdAt: -1 }).lean();

      // Seed if empty
      if (!list || list.length === 0) {
        await Testimonial.insertMany(DEFAULT_TESTIMONIALS);
        list = await Testimonial.find().sort({ order: 1, createdAt: -1 }).lean();
      }

      return NextResponse.json({ testimonials: list });
    } catch (err: any) {
      console.error("Error fetching testimonials:", err);
      return NextResponse.json({ error: err.message || "Failed to fetch testimonials" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_VIEW }
);

// POST /api/admin/testimonials - Create or update a testimonial
export const POST = withAuth(
  async (req: NextRequest, { user }) => {
    try {
      await connectDB();
      const body = await req.json();
      const { _id, ...rest } = body;

      if (!rest.patientNameEn || !rest.patientNameHi || !rest.image) {
        return NextResponse.json(
          { error: "Patient name (English & Hindi) and media image are required." },
          { status: 400 }
        );
      }

      let savedTestimonial;
      if (_id) {
        savedTestimonial = await Testimonial.findByIdAndUpdate(
          _id,
          { ...rest, updatedBy: user.name },
          { returnDocument: "after", runValidators: true }
        );
      } else {
        savedTestimonial = await Testimonial.create({
          ...rest,
          createdBy: user.name,
          updatedBy: user.name,
        });
      }

      await syncTestimonialsToNormJson();
      revalidatePath("/");
      return NextResponse.json({ success: true, testimonial: savedTestimonial });
    } catch (err: any) {
      console.error("Error saving testimonial:", err);
      return NextResponse.json({ error: err.message || "Failed to save testimonial" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);

// DELETE /api/admin/testimonials - Delete a testimonial
export const DELETE = withAuth(
  async (req: NextRequest) => {
    try {
      await connectDB();
      const { searchParams } = new URL(req.url);
      const id = searchParams.get("id");

      if (!id) {
        return NextResponse.json({ error: "Testimonial ID is required" }, { status: 400 });
      }

      await Testimonial.findByIdAndDelete(id);
      await syncTestimonialsToNormJson();
      revalidatePath("/");
      return NextResponse.json({ success: true });
    } catch (err: any) {
      return NextResponse.json({ error: err.message || "Failed to delete testimonial" }, { status: 500 });
    }
  },
  { requiredPermission: PERMISSIONS.CONTENT_EDIT }
);
