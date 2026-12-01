import { NextRequest, NextResponse } from "next/server";

import * as adminAppointments from "@/shared/api-routes/admin/appointments/route";
import * as adminAppointmentsId from "@/shared/api-routes/admin/appointments/[id]/route";
import * as adminAuthChangePassword from "@/shared/api-routes/admin/auth/change-password/route";
import * as adminAuthGoogle from "@/shared/api-routes/admin/auth/google/route";
import * as adminAuthLogin from "@/shared/api-routes/admin/auth/login/route";
import * as adminAuthLogout from "@/shared/api-routes/admin/auth/logout/route";
import * as adminAuthMe from "@/shared/api-routes/admin/auth/me/route";
import * as adminCallbacks from "@/shared/api-routes/admin/callbacks/route";
import * as adminCallbacksId from "@/shared/api-routes/admin/callbacks/[id]/route";
import * as adminCancerCare from "@/shared/api-routes/admin/cancer-care/route";
import * as adminCancerTypes from "@/shared/api-routes/admin/cancer-types/route";
import * as adminCareers from "@/shared/api-routes/admin/careers/route";
import * as adminCareersId from "@/shared/api-routes/admin/careers/[id]/route";
import * as adminCenters from "@/shared/api-routes/admin/centers/route";
import * as adminCmsBlocks from "@/shared/api-routes/admin/cms/blocks/route";
import * as adminDashboardAnalytics from "@/shared/api-routes/admin/dashboard/analytics/route";
import * as adminDepartments from "@/shared/api-routes/admin/departments/route";
import * as adminDoctors from "@/shared/api-routes/admin/doctors/route";
import * as adminFaqs from "@/shared/api-routes/admin/faqs/route";
import * as adminLeadership from "@/shared/api-routes/admin/leadership/route";
import * as adminMedia from "@/shared/api-routes/admin/media/route";
import * as adminMediaAuth from "@/shared/api-routes/admin/media/auth/route";
import * as adminMediaId from "@/shared/api-routes/admin/media/[id]/route";
import * as adminMediaCenter from "@/shared/api-routes/admin/media-center/route";
import * as adminNavigation from "@/shared/api-routes/admin/navigation/route";
import * as adminPatientEducation from "@/shared/api-routes/admin/patient-education/route";
import * as adminSeo from "@/shared/api-routes/admin/seo/route";
import * as adminSeoId from "@/shared/api-routes/admin/seo/[id]/route";
import * as adminSiteConfig from "@/shared/api-routes/admin/site-config/route";
import * as adminTestimonials from "@/shared/api-routes/admin/testimonials/route";
import * as adminUsers from "@/shared/api-routes/admin/users/route";
import * as adminUsersId from "@/shared/api-routes/admin/users/[id]/route";
import * as adminVacancies from "@/shared/api-routes/admin/vacancies/route";
import * as adminVacanciesId from "@/shared/api-routes/admin/vacancies/[id]/route";

import * as appointments from "@/shared/api-routes/appointments/route";
import * as appointmentsIdStatus from "@/shared/api-routes/appointments/[id]/status/route";
import * as callbacks from "@/shared/api-routes/callbacks/route";
import * as careerForm from "@/shared/api-routes/career-form/route";
import * as cms from "@/shared/api-routes/cms/route";
import * as doctors from "@/shared/api-routes/doctors/route";
import * as leadership from "@/shared/api-routes/leadership/route";
import * as vacancies from "@/shared/api-routes/vacancies/route";

export const dynamic = "force-dynamic";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
type RouteContext = { params: Promise<{ path: string[] }> };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyHandler = (req: NextRequest, context?: any) => Promise<Response> | Response;
type RouteModule = Partial<Record<HttpMethod, AnyHandler>>;

const STATIC_ROUTES: Record<string, RouteModule> = {
  "admin/appointments": adminAppointments,
  "admin/auth/change-password": adminAuthChangePassword,
  "admin/auth/google": adminAuthGoogle,
  "admin/auth/login": adminAuthLogin,
  "admin/auth/logout": adminAuthLogout,
  "admin/auth/me": adminAuthMe,
  "admin/callbacks": adminCallbacks,
  "admin/cancer-care": adminCancerCare,
  "admin/cancer-types": adminCancerTypes,
  "admin/careers": adminCareers,
  "admin/centers": adminCenters,
  "admin/cms/blocks": adminCmsBlocks,
  "admin/dashboard/analytics": adminDashboardAnalytics,
  "admin/departments": adminDepartments,
  "admin/doctors": adminDoctors,
  "admin/faqs": adminFaqs,
  "admin/leadership": adminLeadership,
  "admin/media": adminMedia,
  "admin/media/auth": adminMediaAuth,
  "admin/media-center": adminMediaCenter,
  "admin/navigation": adminNavigation,
  "admin/patient-education": adminPatientEducation,
  "admin/seo": adminSeo,
  "admin/site-config": adminSiteConfig,
  "admin/testimonials": adminTestimonials,
  "admin/users": adminUsers,
  "admin/vacancies": adminVacancies,
  appointments,
  callbacks,
  "career-form": careerForm,
  cms,
  doctors,
  leadership,
  vacancies,
};

const ADMIN_ID_ROUTES: Record<string, RouteModule> = {
  appointments: adminAppointmentsId,
  callbacks: adminCallbacksId,
  careers: adminCareersId,
  media: adminMediaId,
  seo: adminSeoId,
  users: adminUsersId,
  vacancies: adminVacanciesId,
};

async function dispatch(method: HttpMethod, req: NextRequest, context: RouteContext): Promise<Response> {
  const { path } = await context.params;
  const joined = path.join("/");

  if (method === "GET" && joined === "health") {
    return NextResponse.json({ ok: true, status: "healthy" }, { status: 200 });
  }

  const staticModule = STATIC_ROUTES[joined];
  if (staticModule) {
    const handler = staticModule[method];
    if (!handler) {
      return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
    }
    return handler(req);
  }

  if (path.length === 3 && path[0] === "admin" && ADMIN_ID_ROUTES[path[1]]) {
    const idModule = ADMIN_ID_ROUTES[path[1]];
    const handler = idModule[method];
    if (!handler) {
      return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
    }
    return handler(req, { params: Promise.resolve({ id: path[2] }) });
  }

  if (path.length === 3 && path[0] === "appointments" && path[2] === "status") {
    const handler = (appointmentsIdStatus as RouteModule)[method];
    if (!handler) {
      return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
    }
    return handler(req, { params: Promise.resolve({ id: path[1] }) });
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function GET(req: NextRequest, context: RouteContext) {
  return dispatch("GET", req, context);
}

export async function POST(req: NextRequest, context: RouteContext) {
  return dispatch("POST", req, context);
}

export async function PUT(req: NextRequest, context: RouteContext) {
  return dispatch("PUT", req, context);
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  return dispatch("PATCH", req, context);
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  return dispatch("DELETE", req, context);
}
