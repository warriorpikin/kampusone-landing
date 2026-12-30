"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AgentIntakeShell } from "./agent-intake-shell";
import styles from "./agent-intake.module.css";
import {
  AgentOperationsFields,
  emptyOperations,
  validateOperations,
} from "./agent-operations-fields";
import { usePortalAuth } from "./auth-provider";
import { portalApi } from "@/lib/api";
import { AgentPoster, AgentRoleChoices, roles } from "./agent-illustrations";
import { AgentFaceCapture } from "./agent-face-capture";
import { PhoneField, BirthDateField } from "./intake-fields";
import { normalizeIntakePhone } from "@/lib/intake-phone";

type Application = {
  id: string;
  agent_type: string;
  display_name: string;
  status: string;
  review_note: string | null;
  bank_status?: string;
  university_name?: string;
};
type School = { id: string; name: string };
type Upload = { id: string; url?: string };
const initial = {
  heardSource: "",
  heardOther: "",
  universityId: "",
  agentType: "VENDOR",
  displayName: "",
  phoneE164: "",
  whatsappPhone: "",
  statement: "",
  legalName: "",
  address: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  birthDate: "",
  isStudent: true,
  matricNumber: "",
  department: "",
  businessName: "",
  businessAddress: "",
  guardianName: "",
  guardianPhone: "",
  guardianEmail: "",
  guardianRelationship: "",
  campus: "",
  serviceLocation: "",
  campusPermission: "REVIEW",
  tutorSubjects: [] as string[],
  tutorLevels: [] as string[],
  experience: "",
  identityDocumentId: "",
  portraitDocumentId: "",
  studentDocumentId: "",
  riderDocumentIds: [] as string[],
  businessDocumentIds: [] as string[],
  businessCategories: [] as string[],
  nin: "",
  clientRequestId: "",
  publishContacts: false,
  portraitSource: "UPLOAD",
  uploadNames: {} as Record<string, string>,
  operations: emptyOperations,
};
type FormValues = typeof initial;
// The API also serves the mobile app. Keep the five shared draft phases,
// then resume the exact short screen in this tab without storing form data.
type Page = { id: string; phase: number; title: string; keys: string[] };
function flow(data: FormValues, same: boolean): Page[] {
  const pages: Page[] = [];
  const add = (phase: number, id: string, title: string, ...keys: string[]) =>
    pages.push({ phase, id, title, keys });
  const vendor = data.agentType === "VENDOR",
    tutor = data.agentType === "TUTOR";
  add(0, "role", "Choose your|role", "agentType");
  add(
    0,
    "names",
    "Let’s meet|you",
    "legalName",
    vendor ? "businessName" : "displayName",
  );
  add(0, "birth", "A little|about you", "birthDate", "address");
  add(0, "phone", "Stay in|touch", "phoneE164");
  if (!same) add(0, "whatsapp", "Your|WhatsApp", "whatsappPhone");
  add(1, "campus", "Choose your|campus", "universityId", "campus");
  add(1, "area", "Where you|work", "serviceLocation", "isStudent");
  if (data.isStudent)
    add(1, "student", "Your|studies", "matricNumber", "department");
  if (vendor) {
    add(2, "shop", "Where to|find you", "businessAddress", "campusPermission");
    add(2, "categories", "Inside your|shop", "businessCategories");
  }
  if (tutor) {
    add(2, "subjects", "What you|teach", "tutorSubjects", "experience");
    add(2, "levels", "Who you|teach", "tutorLevels");
  }
  add(2, "offer", "Your|services", "primaryOffer", "joiningReason");
  add(2, "availability", "How you|work", "serviceDays", "fulfilmentMethods");
  add(2, "hours", "Your|hours", "serviceHours");
  add(2, "support", "Customer|support", "supportChannel", "responseTime");
  add(
    3,
    "emergency",
    "Emergency|contact",
    "emergencyContactName",
    "emergencyContactPhone",
  );
  if (data.birthDate && ageOnDate(data.birthDate) < 18) {
    add(3, "guardian", "Your|guardian", "guardianName", "guardianRelationship");
    add(3, "permission", "Guardian|contact", "guardianPhone", "guardianEmail");
  }
  add(3, "identity", "Confirm your|identity", "identityDocumentId", "nin");
  add(3, "face", "A photo of|you", "portraitDocumentId");
  if (data.isStudent)
    add(3, "proof", "Student|verification", "studentDocumentId");
  if (vendor) add(3, "documents", "Shop|verification", "businessDocumentIds");
  if (data.agentType === "RIDER")
    add(3, "rider", "Rider|verification", "riderDocumentIds");
  add(4, "source", "How we|met", "heardSource", "heardOther");
  add(4, "review", "One last|look", "publishContacts", "terms");
  return pages;
}
const progressKey = "kampusone:application-page";
function localProgress(savedAt: string): { page?: string; same?: boolean } {
  try {
    const last = JSON.parse(sessionStorage.getItem(progressKey) ?? "null");
    if (last?.saved === savedAt && typeof last.page === "string") {
      return {
        page: last.page,
        same: typeof last.same === "boolean" ? last.same : undefined,
      };
    }
  } catch {
    // A draft can also resume at its saved phase without tab storage.
  }
  return {};
}
function resumePage(
  pages: Page[],
  phase: number,
  pageId: string | undefined,
  data: FormValues,
  same: boolean,
) {
  const exact = pages.findIndex((p) => p.id === pageId && p.phase === phase);
  if (exact >= 0) return exact;
  const incomplete = pages.findIndex(
    (page) =>
      page.phase === phase &&
      Object.keys(errorsFor(page, data, same)).length > 0,
  );
  return incomplete >= 0
    ? incomplete
    : Math.max(
        0,
        pages.findIndex((p) => p.phase === phase),
      );
}
function errorsFor(
  page: Page,
  data: FormValues,
  whatsappSame: boolean,
): Record<string, string> {
  const currentStep = page.phase;
  const errors: Record<string, string> = {};
  const requireField = (
    key: keyof FormValues,
    minimum: number,
    message: string,
  ) => {
    if (String(data[key]).trim().length < minimum) errors[key] = message;
  };
  if (currentStep === 0) {
    requireField("legalName", 2, "Enter your full legal name.");
    if (data.agentType !== "VENDOR")
      requireField("displayName", 2, "Enter a public display name.");
    if (ageOnDate(data.birthDate) < 16 || ageOnDate(data.birthDate) > 110)
      errors.birthDate =
        "Check your date of birth. Applicants must be at least 16.";
    if (!phonePattern.test(data.phoneE164))
      errors.phoneE164 = "Enter a valid phone number.";
    if (!whatsappSame && !phonePattern.test(data.whatsappPhone))
      errors.whatsappPhone = "Enter a valid WhatsApp number.";
    requireField(
      "address",
      10,
      "Add a service contact address of at least 10 characters.",
    );
  }
  if (currentStep === 1) {
    if (!data.universityId)
      errors.universityId = "Choose the institution you will serve.";
    requireField("campus", 2, "Enter your campus.");
    requireField("serviceLocation", 2, "Describe the area you can serve.");
    if (data.isStudent) {
      requireField("matricNumber", 2, "Enter your matric number.");
      requireField(
        "department",
        2,
        "Enter your department, including one not yet listed.",
      );
    }
  }
  if (currentStep === 2) {
    Object.assign(errors, validateOperations(data.operations));
    if (data.agentType === "VENDOR") {
      requireField("businessName", 2, "Enter the name of your business.");
      requireField("businessAddress", 5, "Enter the business location.");
      if (!data.businessCategories.length)
        errors.businessCategories = "Choose a business category.";
    }
    if (data.agentType === "TUTOR") {
      if (!data.tutorSubjects.some((s) => s.trim()))
        errors.tutorSubjects = "Add at least one subject or course.";
      if (!data.tutorLevels.some((s) => s.trim()))
        errors.tutorLevels = "Add at least one level or cohort.";
      requireField(
        "experience",
        10,
        "Describe your teaching background and evidence.",
      );
    }
  }
  if (currentStep === 3) {
    if (data.portraitSource !== "CAMERA")
      errors.portraitDocumentId =
        "Take a fresh face photograph using the camera below.";
    if (!/^\d{11}$/.test(data.nin)) errors.nin = "Enter your eleven-digit NIN.";
    if (data.agentType === "VENDOR" && !data.businessDocumentIds.length)
      errors.businessDocumentIds =
        "Upload school or business evidence. CAC registration is optional.";
    for (const key of [
      "identityDocumentId",
      "portraitDocumentId",
      ...(data.isStudent ? ["studentDocumentId"] : []),
    ])
      if (!data[key as keyof FormValues])
        errors[key] = "Add this evidence before continuing.";
    if (data.agentType === "RIDER" && !data.riderDocumentIds.length)
      errors.riderDocumentIds = "Add bike or operating evidence.";
    requireField("emergencyContactName", 2, "Enter an emergency contact name.");
    if (!phonePattern.test(data.emergencyContactPhone))
      errors.emergencyContactPhone = "Enter a valid emergency contact number.";
    if (ageOnDate(data.birthDate) < 18) {
      requireField("guardianName", 2, "Enter a guardian name.");
      requireField("guardianRelationship", 2, "Describe your relationship.");
      if (!phonePattern.test(data.guardianPhone))
        errors.guardianPhone = "Enter a valid guardian phone number.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.guardianEmail))
        errors.guardianEmail = "Enter a valid guardian email.";
    }
  }

  if (page.id === "review" && data.publishContacts) {
    const publicNumber = /^\+234[789][0-9]{9}$/;
    if (
      !publicNumber.test(data.phoneE164) ||
      (!whatsappSame && !publicNumber.test(data.whatsappPhone))
    )
      errors.publishContacts =
        "Use Nigerian mobile numbers for public contacts or leave this option unchecked.";
  }
  if (page.id === "names" && data.agentType === "VENDOR")
    requireField("businessName", 2, "Enter the name of your shop.");
  if (
    page.id === "subjects" &&
    (data.tutorSubjects.length > 40 ||
      data.tutorSubjects.some((s) => s.length > 120))
  )
    errors.tutorSubjects =
      "Use at most 40 subjects, each 120 characters or fewer.";
  if (
    page.id === "levels" &&
    (data.tutorLevels.length > 20 ||
      data.tutorLevels.some((s) => s.length > 40))
  )
    errors.tutorLevels = "Use at most 20 levels, each 40 characters or fewer.";
  return Object.fromEntries(
    Object.entries(errors).filter(([key]) => page.keys.includes(key)),
  );
}
const phonePattern = /^\+[1-9]\d{7,14}$/;
const termsVersion = "2026-09-21";
const fieldExamples: Record<string, string> = {
  legalName: "e.g. Osas Egharevba",
  businessName: "e.g. Osas Kitchen",
  displayName: "e.g. Osas E.",
  address: "e.g. 12 Uselu Road, Benin City",
  businessAddress: "e.g. June 12 shopping complex, Ugbowo",
  emergencyContactName: "e.g. Itohan Egharevba",
  guardianName: "e.g. Itohan Egharevba",
  guardianEmail: "e.g. itohan@example.com",
  matricNumber: "e.g. ENG2200123",
};
const limits: Partial<Record<keyof FormValues, number>> = {
  nin: 11,
  address: 500,
  businessAddress: 500,
  matricNumber: 80,
  campus: 180,
  serviceLocation: 300,
  guardianEmail: 254,
};
const businessCategories = [
  "Restaurant",
  "Supermarket",
  "Groceries",
  "Fashion",
  "Beauty",
  "Electronics",
  "Printing",
  "Other",
];
function ageOnDate(value: string) {
  const birthday = new Date(value);
  if (
    Number.isNaN(birthday.getTime()) ||
    birthday.toISOString().slice(0, 10) !== value
  )
    return 0;
  // Match the API’s eligibility date, even when applying in a different time zone.
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const years = Number(today.slice(0, 4)) - birthday.getUTCFullYear();
  return years - (today.slice(5) < value.slice(5) ? 1 : 0);
}

export function AgentApplication() {
  const { user } = usePortalAuth();
  const [data, setData] = useState<FormValues>(initial);
  const [step, setStep] = useState(0);
  const [schools, setSchools] = useState<School[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [terms, setTerms] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [whatsappSame, setWhatsappSame] = useState(true);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [version, setVersion] = useState(0);
  const [privateIdentityReady, setPrivateIdentityReady] = useState(false);
  const [uploads, setUploads] = useState<
    Record<string, { file: File; status: "uploading" | "failed" | "uploaded" }>
  >({});

  const heading = useRef<HTMLHeadingElement>(null);
  const [backward, setBackward] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const saveQueue = useRef(Promise.resolve());
  const mounted = useRef(true);
  const pages = flow(data, whatsappSame);
  const current = pages[step] ?? pages[0];
  const review = current.id === "review";
  const role = roles.find((r) => r.type === data.agentType) ?? roles[0];
  const [title, accent] = current.title.split("|");
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.all([
      portalApi<{ universities: School[] }>("/v1/student/catalog"),
      portalApi<{ applications: Application[] }>("/v1/applications"),
      portalApi<{
        draft: {
          step: number;
          values: Partial<FormValues>;
          updated_at: string;
        } | null;
      }>("/v1/applications/draft"),
      portalApi<{
        profile: {
          display_name?: string;
          first_name?: string;
          last_name?: string;
          university_id?: string;
          department_name?: string;
          matriculation_number?: string;
        };
      }>("/v1/student/me"),
      portalApi<{ privateIdentityReady: boolean }>(
        "/v1/applications/requirements",
      ),
    ])
      .then(([catalog, history, draft, account, requirements]) => {
        if (!active) return;
        setSchools(catalog.universities);
        setApplications(history.applications);
        const profile = account.profile ?? {};
        setPrivateIdentityReady(requirements.privateIdentityReady);
        const defaults = {
          ...initial,
          clientRequestId: crypto.randomUUID(),
          displayName: profile.display_name ?? "",
          legalName: [profile.first_name, profile.last_name]
            .filter(Boolean)
            .join(" "),
          universityId: user?.universityId ?? profile.university_id ?? "",
          department: profile.department_name ?? "",
          matricNumber: profile.matriculation_number ?? "",
        };
        const restored = {
          ...defaults,
          ...draft.draft?.values,
          operations: { ...emptyOperations, ...draft.draft?.values.operations },
        };
        if (!draft.draft) {
          try {
            const preference = sessionStorage.getItem("kampusone:role");
            if (preference && roles.some((r) => r.type === preference))
              restored.agentType = preference;
            sessionStorage.removeItem("kampusone:role");
          } catch {
            /* Role selection still works without storage. */
          }
        }
        const contacts = {
          phoneE164: normalizeIntakePhone(restored.phoneE164),
          whatsappPhone: normalizeIntakePhone(restored.whatsappPhone),
          emergencyContactPhone: normalizeIntakePhone(
            restored.emergencyContactPhone,
          ),
          guardianPhone: normalizeIntakePhone(restored.guardianPhone),
        };
        setData({ ...restored, ...contacts });
        if (draft.draft) {
          const progress = localProgress(draft.draft.updated_at);
          const same =
            progress.same ??
            (!contacts.whatsappPhone ||
              contacts.whatsappPhone === contacts.phoneE164);
          setStep(
            resumePage(
              flow(restored, same),
              Math.min(4, Math.max(0, draft.draft.step)),
              progress.page,
              { ...restored, ...contacts },
              same,
            ),
          );
          setSavedAt(draft.draft.updated_at);
          setWhatsappSame(same);
        }
        setError("");
      })
      .catch((caught: unknown) => {
        if (active)
          setError(
            caught instanceof Error
              ? caught.message
              : "Your application could not be loaded.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [version, user?.universityId]);
  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setData((current) => ({
      ...current,
      [key]: value,
      clientRequestId: crypto.randomUUID(),
    }));
    setFieldErrors((current) =>
      key === "operations" ? {} : { ...current, [key]: "" },
    );
  }
  function field(
    key: keyof FormValues,
    label: string,
    type = "text",
    required = true,
  ) {
    if (key === "birthDate")
      return (
        <BirthDateField
          key={key}
          value={data.birthDate}
          onChange={(value) => update("birthDate", value)}
          error={fieldErrors[key]}
        />
      );
    if (
      [
        "phoneE164",
        "whatsappPhone",
        "emergencyContactPhone",
        "guardianPhone",
      ].includes(key)
    )
      return (
        <PhoneField
          key={key}
          id={`agent-${key}`}
          label={label.replace(" with country code", "")}
          value={String(data[key])}
          onChange={(value) => update(key, value as never)}
          error={fieldErrors[key]}
        />
      );
    if (key === "guardianRelationship")
      return (
        <label key={key}>
          {label}
          <select
            value={data.guardianRelationship}
            onChange={(e) => update(key, e.target.value)}
            required
          >
            <option value="">Select relationship</option>
            {[
              "Mother",
              "Father",
              "Guardian",
              "Sibling",
              "Aunt",
              "Uncle",
              "Spouse",
            ].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          {fieldErrors[key] ? (
            <span className="field-error">{fieldErrors[key]}</span>
          ) : null}
        </label>
      );
    return (
      <label key={key} htmlFor={`agent-${key}`}>
        {label}
        <input
          id={`agent-${key}`}
          type={type}
          required={required}
          value={String(data[key])}
          placeholder={fieldExamples[key]}
          aria-invalid={Boolean(fieldErrors[key])}
          aria-describedby={fieldErrors[key] ? `error-${key}` : undefined}
          onChange={(event) => update(key, event.target.value as never)}
          maxLength={limits[key] ?? 120}
          inputMode={key === "nin" ? "numeric" : undefined}
          pattern={key === "nin" ? "[0-9]{11}" : undefined}
          autoComplete={
            key === "nin"
              ? "off"
              : key === "legalName"
                ? "name"
                : key === "phoneE164"
                  ? "tel"
                  : undefined
          }
        />
        {fieldErrors[key] && (
          <span className="field-error" id={`error-${key}`}>
            {fieldErrors[key]}
          </span>
        )}
      </label>
    );
  }
  function values() {
    return {
      ...data,
      tutorSubjects: data.tutorSubjects
        .map((item) => item.trim())
        .filter(Boolean),
      tutorLevels: data.tutorLevels.map((item) => item.trim()).filter(Boolean),
      ...(data.heardSource &&
      (data.heardSource !== "OTHER" || data.heardOther.trim())
        ? {
            acquisition: {
              source: data.heardSource,
              other: data.heardOther.trim(),
            },
          }
        : {}),
      statement: `${data.operations.primaryOffer.trim()}. ${data.operations.joiningReason}. Available ${data.operations.serviceDays.join(", ")}, ${data.operations.openingTime}–${data.operations.closingTime}. Customer support: ${data.operations.supportChannel}, ${data.operations.responseTime.toLowerCase()}.`,
      displayName:
        data.agentType === "VENDOR"
          ? data.businessName || data.displayName
          : data.displayName,
      whatsappPhone: whatsappSame ? data.phoneE164 : data.whatsappPhone,
    };
  }
  function saveDraft(nextStep = step) {
    const next = pages[nextStep];
    const payload = values();
    // The private identity endpoint accepts a complete NIN only. Let a user
    // save the rest of their details when identity checks are unavailable.
    const skipNin =
      !!payload.nin && (!privateIdentityReady || !/^\d{11}$/.test(payload.nin));
    const body = JSON.stringify({
      step: next.phase,
      values: { ...payload, nin: skipNin ? undefined : payload.nin },
    });
    setSaving(true);
    const job = saveQueue.current.then(async () => {
      if (!mounted.current) return;
      const response = await portalApi<{ draft: { updated_at: string } }>(
        "/v1/applications/draft",
        { method: "PUT", body },
      );
      const saved = response.draft.updated_at;
      if (!mounted.current) return;
      setSavedAt(saved);
      setSaveError(
        skipNin
          ? "Your other details are saved. Enter a complete NIN when verification is available."
          : "",
      );
      try {
        sessionStorage.setItem(
          progressKey,
          JSON.stringify({ saved, page: next.id, same: whatsappSame }),
        );
      } catch {
        /* Shared phase is saved on the server. */
      }
    });
    const tail = job.catch((caught: unknown) => {
      if (mounted.current)
        setSaveError(
          caught instanceof Error
            ? caught.message
            : "Could not save your progress. Use Save for later to retry.",
        );
    });
    saveQueue.current = tail;
    void tail.then(() => {
      if (mounted.current && saveQueue.current === tail) setSaving(false);
    });
    return job;
  }
  async function saveForLater() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await saveDraft();
      setNotice(
        "Application saved. Sign in with the same account to continue.",
      );
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Your draft could not be saved. Your entries are still here.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function upload(key: keyof FormValues, file?: File) {
    if (!file || busy) return false;
    if (
      !["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(
        file.type,
      ) ||
      (key === "portraitDocumentId" && !file.type.startsWith("image/"))
    ) {
      setFieldErrors((current) => ({
        ...current,
        [key]: "Choose a JPG, PNG, WebP or supported PDF.",
      }));
      return false;
    }
    if (file.size > 10 * 1024 * 1024) {
      setFieldErrors((current) => ({
        ...current,
        [key]: "Choose a file smaller than 10 MB.",
      }));
      return false;
    }
    setBusy(true);
    setError("");
    setNotice("");
    setUploads((current) => ({
      ...current,
      [key]: { file, status: "uploading" },
    }));
    try {
      const body = new FormData();
      body.append("kind", "kyc");
      body.append("file", file);
      const uploaded = await portalApi<Upload>("/v1/media", {
        method: "POST",
        body,
      });
      update(
        key,
        (key === "riderDocumentIds"
          ? [...data.riderDocumentIds, uploaded.id].slice(-6)
          : key === "businessDocumentIds"
            ? [...data.businessDocumentIds, uploaded.id].slice(-4)
            : uploaded.id) as never,
      );
      setData((current) => ({
        ...current,
        uploadNames: { ...current.uploadNames, [uploaded.id]: file.name },
      }));
      setUploads((current) => ({
        ...current,
        [key]: { file, status: "uploaded" },
      }));
      return true;
    } catch (caught) {
      setNotice("");
      setUploads((current) => ({
        ...current,
        [key]: { file, status: "failed" },
      }));
      setError(
        caught instanceof Error
          ? caught.message
          : "Your file could not upload. Your file is kept here so you can retry.",
      );
      return false;
    } finally {
      setBusy(false);
    }
  }
  function visit(next: number) {
    setBackward(next < step);
    setStep(next);
    setError("");
    setFieldErrors({});
    setNotice("");
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "instant" });
    });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setNotice("");
    for (let i = review ? 0 : step; i <= step; i++) {
      const errors = errorsFor(pages[i], data, whatsappSame);
      if (Object.keys(errors).length) {
        if (i !== step) visit(i);
        setFieldErrors(errors);
        setError("Please check the highlighted details.");
        return;
      }
    }
    if (!review) {
      // Draft saves stay in order while the next pair of questions appears.
      void saveDraft(step + 1);
      visit(step + 1);
      return;
    }
    if (!privateIdentityReady) {
      setNotice(
        "Private identity submission is unavailable. Save your application and return later.",
      );
      return;
    }
    if (!terms) {
      setError("Read and accept the agent terms before submitting.");
      return;
    }
    setBusy(true);
    try {
      await saveDraft();
      await portalApi("/v1/applications", {
        method: "POST",
        body: JSON.stringify({
          ...values(),
          guardianEmail: data.guardianEmail || undefined,
          studentDocumentId: data.isStudent
            ? data.studentDocumentId
            : undefined,
          acceptedAgentTerms: true,
          termsAccepted: true,
          termsVersion,
        }),
      });
      setSubmitted(true);
      setSavedAt(null);
      window.scrollTo({ top: 0, behavior: "instant" });
      void portalApi<{ applications: Application[] }>("/v1/applications")
        .then((response) => setApplications(response.applications))
        .catch(() => undefined);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not submit your application. Your entries are still here.",
      );
    } finally {
      setBusy(false);
    }
  }
  function document(key: keyof FormValues, title: string) {
    const multiple =
      key === "riderDocumentIds" || key === "businessDocumentIds";
    const mediaIds = multiple
      ? (data[key] as string[])
      : data[key]
        ? [String(data[key])]
        : [];
    const limit = key === "riderDocumentIds" ? 6 : 4;
    const pending = uploads[key];
    return (
      <div className={styles.uploadCard} key={key}>
        <label className={styles.uploadPicker}>
          <span className={styles.uploadMeta}>
            <strong>{title}</strong>
            <small>
              {key === "portraitDocumentId"
                ? "JPG, PNG or WebP"
                : "JPG, PNG, WebP or PDF"}{" "}
              · up to 10 MB
            </small>
          </span>
          <span className={styles.uploadAction}>
            {mediaIds.length && !multiple
              ? "Replace file"
              : mediaIds.length
                ? "Add another"
                : "Choose file"}
          </span>
          <input
            className={styles.fileInput}
            type="file"
            aria-label={`Upload ${title}`}
            accept={
              key === "portraitDocumentId"
                ? "image/jpeg,image/png,image/webp"
                : "image/jpeg,image/png,image/webp,application/pdf"
            }
            disabled={busy || (multiple && mediaIds.length >= limit)}
            onChange={(event) => {
              const file = event.target.files?.[0];
              void upload(key, file).then((saved) => {
                if (saved && key === "portraitDocumentId")
                  update("portraitSource", "UPLOAD");
              });
              event.target.value = "";
            }}
          />
        </label>
        {pending && pending.status !== "uploaded" && (
          <div className={styles.uploadState} role="status">
            <span>
              {pending.file.name} ·{" "}
              {pending.status === "uploading"
                ? "Uploading securely…"
                : "Upload did not finish"}
            </span>
            {pending.status === "failed" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void upload(key, pending.file)}
              >
                Retry
              </button>
            )}
          </div>
        )}
        {fieldErrors[key] && (
          <span className="field-error" role="alert">
            {fieldErrors[key]}
          </span>
        )}
        {mediaIds.map((mediaId, index) => (
          <div className={styles.uploadFile} key={mediaId}>
            <span>
              {data.uploadNames[mediaId] ||
                `Saved ${title.toLowerCase()}${multiple ? ` ${index + 1}` : ""}`}{" "}
              · Uploaded privately
            </span>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                update(
                  key,
                  (multiple
                    ? mediaIds.filter((id) => id !== mediaId)
                    : "") as never,
                );
                setUploads((current) => {
                  const next = { ...current };
                  delete next[key];
                  return next;
                });
              }}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    );
  }
  return (
    <AgentIntakeShell
      approved={applications.some((a) => a.status === "APPROVED")}
    >
      {loading ? (
        <div className={styles.loading} role="status">
          <h1>
            Opening your <em>application</em>
          </h1>
          <div />
          <div />
          <div />
        </div>
      ) : error && !schools.length ? (
        <section className={styles.loading}>
          <h1>Application unavailable</h1>
          <p role="alert">{error}</p>
          <button
            type="button"
            className="button button--secondary"
            onClick={() => {
              setLoading(true);
              setVersion((v) => v + 1);
            }}
          >
            Try again
          </button>
        </section>
      ) : (
        <>
          <div className={styles.layout + " application-layout"}>
            <aside className={styles.posterBox}>
              <AgentPoster role={role} />
            </aside>
            <div className={styles.sheet}>
              {submitted ? (
                <section className={styles.success}>
                  <h1>
                    Application <em>received</em>
                  </h1>
                  <p>
                    We’ll review your application and email you with a decision.
                    You can check your status here at any time.
                  </p>
                  <button
                    className="button button--secondary"
                    type="button"
                    onClick={() => {
                      setData({
                        ...initial,
                        clientRequestId: crypto.randomUUID(),
                        universityId: user?.universityId ?? "",
                      });
                      setTerms(false);
                      setTermsOpen(false);
                      setWhatsappSame(true);
                      setUploads({});
                      setSubmitted(false);
                      visit(0);
                    }}
                  >
                    Apply for another role
                  </button>
                </section>
              ) : (
                <form
                  className={styles.form}
                  onSubmit={submit}
                  noValidate
                  aria-label="Agent application form"
                >
                  <div className={styles.context}>
                    <span>{step === 0 ? "Agent" : role.name} application</span>
                    {saving || savedAt ? (
                      <small role="status">
                        {saving ? "Saving…" : saveError ? "" : "Draft saved"}
                      </small>
                    ) : null}
                  </div>
                  <div
                    className={styles.progress}
                    role="progressbar"
                    aria-label="Application progress"
                    aria-valuemin={0}
                    aria-valuemax={pages.length}
                    aria-valuenow={step + 1}
                  >
                    <span
                      style={{ width: ((step + 1) / pages.length) * 100 + "%" }}
                    />
                  </div>
                  <div
                    key={current.id}
                    className={styles.transition}
                    data-back={backward}
                  >
                    <h1 ref={heading} tabIndex={-1}>
                      {title} <em>{accent}</em>
                    </h1>
                    {notice && (
                      <p className="workspace-notice" role="status">
                        {notice}
                      </p>
                    )}
                    {error && (
                      <p className="form-error" role="alert">
                        {error}
                      </p>
                    )}
                    {saveError && saveError !== error && (
                      <p className="form-error" role="alert">
                        {saveError}
                      </p>
                    )}
                    <fieldset className={styles.fields} disabled={busy}>
                      {current.id === "role" && (
                        <AgentRoleChoices
                          value={data.agentType}
                          onChange={(v) => update("agentType", v)}
                        />
                      )}
                      {current.id === "names" && (
                        <>
                          {field("legalName", "Full legal name")}
                          {data.agentType === "VENDOR"
                            ? field("businessName", "Shop name")
                            : field("displayName", "Public display name")}
                          <p className="field-help">
                            Your legal name should match your ID. Students see
                            your{" "}
                            {data.agentType === "VENDOR"
                              ? "shop name"
                              : "public display name"}
                            .
                          </p>
                        </>
                      )}
                      {current.id === "birth" && (
                        <>
                          {field("birthDate", "Date of birth", "date")}
                          {field("address", "Contact address")}
                          <p className="field-help">
                            You must be at least 16. Anyone under 18 will need a
                            guardian’s approval.
                          </p>
                        </>
                      )}
                      {current.id === "phone" && (
                        <>
                          {field("phoneE164", "Phone number", "tel")}
                          <label className="checkbox">
                            <input
                              type="checkbox"
                              checked={whatsappSame}
                              onChange={(e) =>
                                setWhatsappSame(e.target.checked)
                              }
                            />
                            I use this number on WhatsApp
                          </label>
                        </>
                      )}
                      {current.id === "whatsapp" &&
                        field("whatsappPhone", "WhatsApp number", "tel")}
                      {current.id === "campus" && (
                        <>
                          <label>
                            Institution
                            <select
                              required
                              value={data.universityId}
                              disabled={Boolean(user?.universityId)}
                              aria-invalid={Boolean(fieldErrors.universityId)}
                              onChange={(event) =>
                                update("universityId", event.target.value)
                              }
                            >
                              <option value="">Choose an institution</option>
                              {schools.map((school) => (
                                <option key={school.id} value={school.id}>
                                  {school.name}
                                </option>
                              ))}
                            </select>
                            {fieldErrors.universityId && (
                              <span className="field-error">
                                {fieldErrors.universityId}
                              </span>
                            )}
                          </label>
                          {field("campus", "Campus")}
                        </>
                      )}
                      {current.id === "area" && (
                        <>
                          {field(
                            "serviceLocation",
                            "Area you serve on or off campus",
                          )}
                          <label className="checkbox">
                            <input
                              type="checkbox"
                              checked={data.isStudent}
                              onChange={(e) =>
                                update("isStudent", e.target.checked)
                              }
                            />
                            I’m a student at this institution
                          </label>
                        </>
                      )}
                      {current.id === "student" && (
                        <>
                          {field("matricNumber", "Matric number")}
                          {field("department", "Department")}
                        </>
                      )}
                      {current.id === "shop" && (
                        <>
                          {field("businessAddress", "Business location")}
                          <label>
                            Campus selling permission
                            <select
                              value={data.campusPermission}
                              onChange={(event) =>
                                update("campusPermission", event.target.value)
                              }
                            >
                              <option value="GRANTED">
                                Permission granted
                              </option>
                              <option value="NOT_REQUIRED">
                                Not required for this location
                              </option>
                              <option value="REVIEW">
                                I need a reviewer to confirm
                              </option>
                            </select>
                          </label>
                        </>
                      )}
                      {current.id === "categories" && (
                        <>
                          <fieldset className="agent-category-options">
                            <legend>Business category</legend>
                            {businessCategories.map((category) => (
                              <label className="checkbox" key={category}>
                                <input
                                  type="checkbox"
                                  checked={data.businessCategories.includes(
                                    category,
                                  )}
                                  onChange={(event) =>
                                    update(
                                      "businessCategories",
                                      event.target.checked
                                        ? [...data.businessCategories, category]
                                        : data.businessCategories.filter(
                                            (value) => value !== category,
                                          ),
                                    )
                                  }
                                />
                                {category}
                              </label>
                            ))}
                            {fieldErrors.businessCategories && (
                              <span className="field-error">
                                {fieldErrors.businessCategories}
                              </span>
                            )}
                          </fieldset>
                        </>
                      )}
                      {current.id === "subjects" && (
                        <>
                          <label>
                            Subjects / course codes, one per line
                            <textarea
                              required
                              value={data.tutorSubjects.join("\n")}
                              onChange={(event) =>
                                update(
                                  "tutorSubjects",
                                  event.target.value.split("\n"),
                                )
                              }
                              onBlur={() =>
                                update(
                                  "tutorSubjects",
                                  data.tutorSubjects
                                    .map((item) => item.trim())
                                    .filter(Boolean),
                                )
                              }
                            />
                            {fieldErrors.tutorSubjects && (
                              <span className="field-error">
                                {fieldErrors.tutorSubjects}
                              </span>
                            )}
                          </label>
                          <p className="field-help">
                            A subject not yet listed can be entered by its full
                            name for review.
                          </p>

                          <label>
                            Teaching background & qualifications
                            <textarea
                              required
                              value={data.experience}
                              maxLength={2000}
                              onChange={(event) =>
                                update("experience", event.target.value)
                              }
                            />
                            {fieldErrors.experience && (
                              <span className="field-error">
                                {fieldErrors.experience}
                              </span>
                            )}
                          </label>
                        </>
                      )}
                      {current.id === "levels" && (
                        <>
                          <fieldset>
                            <legend>Levels / cohorts</legend>
                            {[
                              "100",
                              "200",
                              "300",
                              "400",
                              "500",
                              "600",
                              "Pre-degree",
                              "Postgraduate",
                            ].map((level) => (
                              <label className="checkbox" key={level}>
                                <input
                                  type="checkbox"
                                  checked={data.tutorLevels.includes(level)}
                                  onChange={(event) =>
                                    update(
                                      "tutorLevels",
                                      event.target.checked
                                        ? [...data.tutorLevels, level]
                                        : data.tutorLevels.filter(
                                            (value) => value !== level,
                                          ),
                                    )
                                  }
                                />
                                {level}
                              </label>
                            ))}
                          </fieldset>
                          <label>
                            Additional levels / cohorts, separated by commas
                            <input
                              value={data.tutorLevels.join(",")}
                              onChange={(event) =>
                                update(
                                  "tutorLevels",
                                  event.target.value.split(","),
                                )
                              }
                              onBlur={() =>
                                update(
                                  "tutorLevels",
                                  data.tutorLevels
                                    .map((item) => item.trim())
                                    .filter(Boolean),
                                )
                              }
                            />
                            {fieldErrors.tutorLevels && (
                              <span className="field-error">
                                {fieldErrors.tutorLevels}
                              </span>
                            )}
                          </label>
                        </>
                      )}
                      {["offer", "availability", "hours", "support"].includes(
                        current.id,
                      ) && (
                        <AgentOperationsFields
                          screen={current.id}
                          value={data.operations}
                          onChange={(v) => update("operations", v)}
                          errors={fieldErrors}
                          offerLabel={
                            data.agentType === "TUTOR"
                              ? "What kind of tutorials do you offer?"
                              : data.agentType === "RIDER"
                                ? "What delivery service do you offer?"
                                : undefined
                          }
                          example={
                            data.agentType === "TUTOR"
                              ? "e.g. Small group revision"
                              : data.agentType === "RIDER"
                                ? "e.g. Lunch orders and parcels"
                                : undefined
                          }
                        />
                      )}
                      {current.id === "emergency" && (
                        <>
                          {field(
                            "emergencyContactName",
                            "Emergency contact name",
                          )}
                          {field(
                            "emergencyContactPhone",
                            "Emergency contact phone",
                            "tel",
                          )}
                        </>
                      )}
                      {current.id === "guardian" && (
                        <>
                          {field("guardianName", "Guardian name")}
                          {field(
                            "guardianRelationship",
                            "Relationship to guardian",
                          )}
                        </>
                      )}
                      {current.id === "permission" && (
                        <>
                          {field("guardianPhone", "Guardian phone", "tel")}
                          {field("guardianEmail", "Guardian email", "email")}
                        </>
                      )}
                      {current.id === "identity" && (
                        <>
                          {document("identityDocumentId", "Identity document")}
                          {field("nin", "NIN (11 digits)")}
                          <p className="field-help">
                            {privateIdentityReady
                              ? "Your NIN is encrypted and your identity documents are private. Our team checks them during review."
                              : "Identity checks are unavailable. You can save your other details for later."}
                          </p>
                        </>
                      )}
                      {current.id === "face" && (
                        <>
                          <AgentFaceCapture
                            hasPortrait={Boolean(data.portraitDocumentId)}
                            disabled={busy}
                            onUpload={async (file) => {
                              const saved = await upload(
                                "portraitDocumentId",
                                file,
                              );
                              if (saved) update("portraitSource", "CAMERA");
                              return saved;
                            }}
                          />

                          {fieldErrors.portraitDocumentId && (
                            <p className="field-error">
                              {fieldErrors.portraitDocumentId}
                            </p>
                          )}
                        </>
                      )}
                      {current.id === "proof" &&
                        document(
                          "studentDocumentId",
                          "Student ID or student evidence",
                        )}
                      {current.id === "documents" && (
                        <>
                          {document(
                            "businessDocumentIds",
                            "School or business documents (CAC optional)",
                          )}
                          {data.studentDocumentId && (
                            <label className="checkbox">
                              <input
                                type="checkbox"
                                checked={data.businessDocumentIds.includes(
                                  data.studentDocumentId,
                                )}
                                onChange={(event) =>
                                  update(
                                    "businessDocumentIds",
                                    event.target.checked
                                      ? [
                                          ...new Set([
                                            ...data.businessDocumentIds,
                                            data.studentDocumentId,
                                          ]),
                                        ]
                                      : data.businessDocumentIds.filter(
                                          (id) => id !== data.studentDocumentId,
                                        ),
                                  )
                                }
                              />
                              Use my student evidence as school/business
                              evidence
                            </label>
                          )}
                        </>
                      )}
                      {current.id === "rider" &&
                        document(
                          "riderDocumentIds",
                          "Bike photo and operating documents",
                        )}
                      {current.id === "source" && (
                        <>
                          <label>
                            Where did you hear about KampusOne?
                            <select
                              value={data.heardSource}
                              onChange={(e) =>
                                update("heardSource", e.target.value)
                              }
                            >
                              <option value="">Choose an option</option>
                              {[
                                "Facebook",
                                "TikTok",
                                "WhatsApp",
                                "Instagram",
                                "Friends",
                                "Other",
                              ].map((name) => (
                                <option key={name} value={name.toUpperCase()}>
                                  {name}
                                </option>
                              ))}
                            </select>
                          </label>
                          {data.heardSource === "OTHER" ? (
                            <label>
                              Tell us where
                              <input
                                value={data.heardOther}
                                maxLength={240}
                                onChange={(e) =>
                                  update("heardOther", e.target.value)
                                }
                              />
                            </label>
                          ) : null}

                          <p className="field-help">
                            This question is optional.
                          </p>
                        </>
                      )}
                      {review && (
                        <>
                          <dl className="application-review">
                            <dt>Legal / public name</dt>
                            <dd>
                              {data.legalName} / {values().displayName}
                            </dd>
                            <dt>Role</dt>
                            <dd>{data.agentType.toLowerCase()}</dd>
                            <dt>Institution</dt>
                            <dd>
                              {schools.find(
                                (school) => school.id === data.universityId,
                              )?.name ?? "Selected institution"}
                            </dd>
                            <dt>Campus / area</dt>
                            <dd>
                              {data.campus} · {data.serviceLocation}
                            </dd>
                            <dt>Contact</dt>
                            <dd>{data.phoneE164}</dd>
                            <dt>About your work</dt>
                            <dd>
                              {data.operations.primaryOffer} ·{" "}
                              {data.operations.joiningReason}
                            </dd>
                            <dt>Availability</dt>
                            <dd>
                              {data.operations.serviceDays.join(", ")} ·{" "}
                              {data.operations.openingTime} to{" "}
                              {data.operations.closingTime}
                            </dd>
                            <dt>Customer support</dt>
                            <dd>
                              {data.operations.supportChannel} ·{" "}
                              {data.operations.responseTime}
                            </dd>
                            <dt>Business categories</dt>
                            <dd>
                              {data.businessCategories.join(", ") ||
                                "Not applicable"}
                            </dd>
                            <dt>Private identity</dt>
                            <dd>
                              NIN ending {data.nin.slice(-4)} · portrait{" "}
                              {data.portraitDocumentId ? "uploaded" : "missing"}
                            </dd>
                          </dl>
                          <details
                            open={termsOpen}
                            onToggle={(event) =>
                              setTermsOpen(event.currentTarget.open)
                            }
                          >
                            <summary>Agent terms · {termsVersion}</summary>
                            <div className="agent-terms">
                              <h3>Accurate information and review</h3>
                              <p>
                                Submit your own identity evidence and truthful
                                details. Authorized reviewers may request
                                corrections. Approval is separate from public
                                badges, publishing capabilities and payout
                                eligibility.
                              </p>
                              <h3>Eligibility and safety</h3>
                              <p>
                                Applicants must be at least 16. A guardian must
                                independently approve participation for
                                applicants under 18. Keep your account private
                                and follow your institution’s rules and the
                                service rules.
                              </p>
                              <h3>Selling and the free period</h3>
                              <p>
                                New eligible sellers may claim a twelve-month
                                store trial after approval. The account records
                                the actual claim and expiry dates. Commission
                                may apply. Paid billing does not start
                                automatically. Signing in again does not reset
                                the trial.
                              </p>
                              <h3>Orders and earnings</h3>
                              <p>
                                Describe services accurately, fulfil commitments
                                and respond to disputes. Payouts require
                                approved identity and verified payout details.
                                Refunds and review holds can affect available
                                earnings.
                              </p>
                              <h3>Privacy and support</h3>
                              <p>
                                Identity documents and bank details are not
                                public profile information. Request corrections
                                or account assistance through KampusOne support.
                                Operational, safety and payment records are
                                retained as required by platform policy.
                              </p>
                            </div>
                          </details>
                          <label className="checkbox">
                            <input
                              type="checkbox"
                              checked={data.publishContacts}
                              onChange={(event) =>
                                update("publishContacts", event.target.checked)
                              }
                            />
                            Show my phone and WhatsApp numbers on my approved
                            business profile. Public contacts must be Nigerian
                            mobile numbers. I can change them later.
                          </label>
                          {fieldErrors.publishContacts && (
                            <span className="field-error" role="alert">
                              {fieldErrors.publishContacts}
                            </span>
                          )}
                          {!privateIdentityReady && (
                            <p className="workspace-notice" role="status">
                              Private identity submission is being connected.
                              Save your application and return shortly.
                            </p>
                          )}

                          <label className="checkbox">
                            <input
                              required
                              type="checkbox"
                              checked={terms}
                              onChange={(event) =>
                                setTerms(event.target.checked)
                              }
                            />
                            I have reviewed and accept the agent terms, version{" "}
                            {termsVersion}.
                          </label>
                        </>
                      )}
                    </fieldset>
                  </div>
                  <div className={styles.actions}>
                    {step > 0 && (
                      <button
                        type="button"
                        className="button button--secondary"
                        disabled={busy}
                        onClick={() => visit(step - 1)}
                      >
                        Back
                      </button>
                    )}
                    <button
                      type="submit"
                      className="button button--primary"
                      disabled={
                        busy || (review && (!terms || !privateIdentityReady))
                      }
                    >
                      {busy
                        ? "Please wait…"
                        : review
                          ? "Submit application"
                          : "Continue"}
                    </button>
                  </div>
                  <button
                    type="button"
                    className={styles.save}
                    onClick={() => void saveForLater()}
                    disabled={busy}
                  >
                    Save for later
                  </button>
                </form>
              )}
            </div>
          </div>
          {applications.length > 0 && (
            <section className="application-history">
              <h2>Your applications</h2>
              {applications.map((application) => (
                <div className="application-history__row" key={application.id}>
                  <div>
                    <strong>{application.display_name}</strong>
                    <p>
                      {application.agent_type.toLowerCase()} ·{" "}
                      {application.status.replaceAll("_", " ").toLowerCase()}
                    </p>
                    {application.university_name && (
                      <p>{application.university_name}</p>
                    )}
                    {application.review_note && (
                      <p>{application.review_note}</p>
                    )}
                  </div>
                  {application.status === "APPROVED" && (
                    <div className="form-actions">
                      <Link
                        className="button button--secondary"
                        href="/agents/dashboard"
                      >
                        Open dashboard
                      </Link>
                      {application.bank_status !== "VERIFIED" && (
                        <Link
                          className="button button--primary"
                          href="/agents/payouts"
                        >
                          Set up payouts
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </section>
          )}
        </>
      )}
    </AgentIntakeShell>
  );
}
