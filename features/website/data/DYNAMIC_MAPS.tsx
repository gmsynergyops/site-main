import { JSX } from "react";
// MAPS FOR DYNAMIC PAGES
import { AwarenessCampaigns } from "@features/cancer-survivors/components/get-involved/AwarenessCampaigns"
import { Volunteer } from "@features/cancer-survivors/components/get-involved/Volunteer"
import { VictoryStories } from "@features/cancer-survivors/components/stories-of-hope/VictoryStories"
import { CounselingAndMentalHealth } from "@features/cancer-survivors/components/support-programs/CounselingAndMentalHealth"
import { RehabilationPrograms } from "@features/cancer-survivors/components/support-programs/RehabilationPrograms"
import { DoctorsPage } from "@features/doctors/components/DoctorsPage"
import { Faqs } from "@features/health-library/components/faqs/Faqs"
import { CancerPrevention } from "@features/health-library/components/patient-education/CancerPrevention"
import { DiagnosisAndStaging } from "@features/health-library/components/patient-education/DiagnosisAndStaging"
import { NutritionAndWellness } from "@features/health-library/components/patient-education/NutritionAndWellness"
import { TreatmentOptions } from "@features/health-library/components/patient-education/TreatmentOptions"
import { DynamicCancerTypesPage } from "@features/health-library/components/types-of-cancer/DynamicCancerTypesPage"
import { EmergencyCare } from "@features/patient-care/components/EmergencyCare"
import HealthChecks from "@features/patient-care/components/HealthChecks"
import { InPatientFacilities } from "@features/patient-care/components/InPatientFacilities"
import Insurance from "@features/patient-care/components/Insurance"
import { OutPatientClinic } from "@features/patient-care/components/OutPatientClinic"
import { SecondOpinion } from "@features/patient-care/components/SecondOpinion"
import AdmissionDischarge from "@features/services/components/administrative-services/AdmissionDischarge"
import MedicalRecords from "@features/services/components/administrative-services/MedicalRecords"
import DiagnosticServices from "@features/services/components/DiagnosticServices"
import ServicesPage from "@features/services/components/ServicesPage"
import DepartmentPage from "@features/services/components/SingleServicePage"
import SpecializedServices from "@features/services/components/SpecializedServices"
import Ambulance from "@features/services/components/support-services/Ambulance"
import BloodBank from "@features/services/components/support-services/BloodBank"
import { Dietary } from "@features/services/components/support-services/Dietary"
import { Pharmacy } from "@features/services/components/support-services/Pharmacy"
import { Security } from "@features/services/components/support-services/Security"
import { Physiotherapy } from "@features/services/components/support-services/Physiotherapy"
import SupportServicesPage from "@features/services/components/support-services/SupportServicesPage"

// ---- NAYE PAGES KE IMPORTS ----
import CancerCarePage from "@features/cancer-care/components/CancerCarePage"
import SurvivorPage from "@features/cancer-survivors/components/SurvivorPage"
import InstitutePage from "@features/institute/components/InstitutePage"
import CentersPage from "@features/departments/components/CentersPage"


export const ServicesMap: Record<string, JSX.Element> = {
    all: <ServicesPage />,
    "specialized-services": <SpecializedServices />,
    "support-services": <SupportServicesPage />,
    "diagnostic-services": <DiagnosticServices />,
    "medical-oncology": <DepartmentPage />,
    "medical-oncology-and-hemato-oncology": <DepartmentPage />,
    "surgical-oncology": <DepartmentPage />,
    "radiation-oncology": <DepartmentPage />,
    "gynecology": <DepartmentPage />,
    "neurology": <DepartmentPage />,
    "neurosurgery": <DepartmentPage />,
    "gastroenterology": <DepartmentPage />,
    "cardiology": <DepartmentPage />,
    "nephrology": <DepartmentPage />,
    "urology": <DepartmentPage />,
    "orthopedics": <DepartmentPage />,
    "anesthesia": <DepartmentPage />,
    "general-surgery": <DepartmentPage />,
    "pediatrics": <DepartmentPage />,
    "head-and-neck": <DepartmentPage />,
    "emergency-and-critical-care": <DepartmentPage />,
    "pain-and-palliative-care": <DepartmentPage />,
    "pharmacy": <Pharmacy />,
    "blood-bank": <BloodBank />,
    "dietary": <Dietary />,
    "security": <Security />,
    "ambulance": <Ambulance />,
    "physiotherapy": <Physiotherapy />,
    "diagnostic-imaging": <DepartmentPage />,
    "dialysis": <DepartmentPage />,
    "radiology": <DepartmentPage />,
    "pathology": <DepartmentPage />,
    "microbiology": <DepartmentPage />,
    "biochemistry": <DepartmentPage />,
    "admission-and-discharge": <AdmissionDischarge />,
    "medical-records": <MedicalRecords />,
}

export const HealthLibraryMap: Record<string, JSX.Element> = {
    faqs: <Faqs />,
    "adrenal-cancer": <DynamicCancerTypesPage />,
    "anal-cancer": <DynamicCancerTypesPage />,
    "bile-duct-cancer": <DynamicCancerTypesPage />,
    "bladder-cancer": <DynamicCancerTypesPage />,
    "blood-cancer": <DynamicCancerTypesPage />,
    "bone-cancer": <DynamicCancerTypesPage />,
    "brain-cancer": <DynamicCancerTypesPage />,
    "breast-cancer": <DynamicCancerTypesPage />,
    "breast-cancer-in-men": <DynamicCancerTypesPage />,
    "cervical-cancer": <DynamicCancerTypesPage />,
    "colon-rectal-cancer": <DynamicCancerTypesPage />,
    "endometrial-cancer": <DynamicCancerTypesPage />,
    "esophageal-cancer": <DynamicCancerTypesPage />,
    "eye-cancer": <DynamicCancerTypesPage />,
    "gallbladder-cancer": <DynamicCancerTypesPage />,
    "gastric-cancer": <DynamicCancerTypesPage />,
    "head-and-neck-cancer": <DynamicCancerTypesPage />,
    "kidney-cancer": <DynamicCancerTypesPage />,
    "laryngeal-cancer": <DynamicCancerTypesPage />,
    "liver-cancer": <DynamicCancerTypesPage />,
    "lung-cancer": <DynamicCancerTypesPage />,
    "multiple-myeloma": <DynamicCancerTypesPage />,
    "neuroendocrine-tumors": <DynamicCancerTypesPage />,
    "non-hodgkin-lymphoma": <DynamicCancerTypesPage />,
    "oral-cancer": <DynamicCancerTypesPage />,
    "ovarian-cancer": <DynamicCancerTypesPage />,
    "pancreatic-cancer": <DynamicCancerTypesPage />,
    "penile-cancer": <DynamicCancerTypesPage />,
    "pituitary-tumors": <DynamicCancerTypesPage />,
    "prostate-cancer": <DynamicCancerTypesPage />,
    "salivary-gland-cancer": <DynamicCancerTypesPage />,
    "skin-cancer": <DynamicCancerTypesPage />,
    "stomach-cancer": <DynamicCancerTypesPage />,
    "uterine-cancer": <DynamicCancerTypesPage />,
    "prevention": <CancerPrevention />,
    "diagnosis": <DiagnosisAndStaging />,
    "treatments": <TreatmentOptions />,
    "nutrition": <NutritionAndWellness />,
}

export const PatientCareMap: Record<string, JSX.Element> = {
    "second-opinion": <SecondOpinion />,
    "emergency": <EmergencyCare />,
    "in-patient": <InPatientFacilities />,
    "out-patient": <OutPatientClinic />,
    "health-checks": <HealthChecks />,
    "insurance": <Insurance />,
}

export const DoctorsMap: Record<string, JSX.Element> = {
    all: <DoctorsPage />,
}

// ---- NAYE MAPS ----

export const CancerSurvivorsMap: Record<string, JSX.Element> = {
    "cancer-survivor-mean": <SurvivorPage />, 
    "support-for-families": <SurvivorPage />,
    "testimonials": <SurvivorPage />, 
    "victory-stories": <VictoryStories />,
    "counseling": <CounselingAndMentalHealth />,
    "rehab": <RehabilationPrograms />,
    "awareness-campaigns": <AwarenessCampaigns />,
    "volunteer": <Volunteer />
}

export const CancerCareMap: Record<string, JSX.Element> = {
    "preventive-oncology": <CancerCarePage />,
    "surgical-oncology": <CancerCarePage />,
    "medical-oncology": <CancerCarePage />,
    "medical-oncology-and-hemato-oncology": <CancerCarePage />,
    "radiation-oncology": <CancerCarePage />,
    "multidisciplinary-tumour-board": <CancerCarePage />,
    "advanced-technology": <CancerCarePage />,
    "patient-centric-care": <CancerCarePage />
}

export const InstituteMap: Record<string, JSX.Element> = {
    "overview": <InstitutePage />,
    "vision": <InstitutePage />
}

export const CentersMap: Record<string, JSX.Element> = {
    "network": <CentersPage />,
    "outstation-support": <CentersPage />,
    "find-center": <CentersPage />
}
