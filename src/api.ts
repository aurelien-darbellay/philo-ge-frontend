import type { AboutContent, AdminCycle, AdminCycleSummary, AdminUser, AuthPayload, BecomeMemberContent, CommitteeMember, CommitteeRole, CycleInput, CyclePartner, CyclePartnerInput, EventInput, Invitation, MediaImage, OrganizationProfile, PasswordReset, Podcast, PodcastMetadataInput, PodcastPagination, PodcastPodcasterInput, PublicCycle, PublicEvent, RegularSponsor, RegularSponsorInput } from "./types";

const DEFAULT_API_URL = import.meta.env.DEV ? "/api" : "https://api.philo-ge.ch";
const API_URL = (import.meta.env.VITE_API_URL ?? DEFAULT_API_URL).replace(/\/$/, "");

export function apiAssetUrl(path: string): string {
  return `${API_URL}${path}`;
}

type ApiErrorBody = { error?: { code?: string; message?: string } };

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body && !(options.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const body = (await response.json()) as T & ApiErrorBody;

  if (!response.ok) {
    throw new ApiError(
      body.error?.message ?? "The request could not be completed.",
      response.status,
      body.error?.code ?? "request_failed",
    );
  }

  return body;
}

export const api = {
  regularSponsors: () => request<{ sponsors: RegularSponsor[] }>("/regular-sponsors.php"),

  adminRegularSponsors: () => request<{ sponsors: RegularSponsor[] }>("/admin/regular-sponsors.php"),

  createRegularSponsor: (sponsor: RegularSponsorInput, csrfToken: string) =>
    request<{ sponsor: RegularSponsor }>("/admin/regular-sponsors.php", {
      method: "POST",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify(sponsor),
    }),

  updateRegularSponsor: (id: number, sponsor: RegularSponsorInput, csrfToken: string) =>
    request<{ sponsor: RegularSponsor }>(`/admin/regular-sponsors.php?id=${id}`, {
      method: "PUT",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify(sponsor),
    }),

  deleteRegularSponsor: (id: number, csrfToken: string) =>
    request<{ status: "ok" }>(`/admin/regular-sponsors.php?id=${id}`, {
      method: "DELETE",
      headers: { "X-CSRF-Token": csrfToken },
    }),

  uploadRegularSponsorLogo: (image: File, csrfToken: string) => {
    const body = new FormData();
    body.append("image", image);
    return request<{ image_path: string }>("/admin/regular-sponsors/image.php", {
      method: "POST",
      headers: { "X-CSRF-Token": csrfToken },
      body,
    });
  },

  aboutContent: () => request<{ content: AboutContent }>("/about-content.php"),

  adminAboutContent: () => request<{ content: AboutContent }>("/admin/about-content.php"),

  updateAdminAboutContent: (content: AboutContent, csrfToken: string) =>
    request<{ content: AboutContent }>("/admin/about-content.php", {
      method: "PUT",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify(content),
    }),

  becomeMemberContent: () => request<{ content: BecomeMemberContent }>("/become-member-content.php"),

  organizationProfile: () => request<{ profile: OrganizationProfile }>("/organization-profile.php"),

  adminBecomeMemberContent: () => request<{ content: BecomeMemberContent }>("/admin/become-member-content.php"),

  updateAdminBecomeMemberContent: (content: BecomeMemberContent, csrfToken: string) =>
    request<{ content: BecomeMemberContent }>("/admin/become-member-content.php", {
      method: "PUT",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify(content),
    }),

  uploadBecomeMemberQr: (image: File, csrfToken: string) => {
    const body = new FormData();
    body.append("image", image);
    return request<{ image_path: string }>("/admin/become-member/image.php", {
      method: "POST",
      headers: { "X-CSRF-Token": csrfToken },
      body,
    });
  },

  adminOrganizationProfile: () => request<{ profile: OrganizationProfile }>("/admin/organization-profile.php"),

  updateAdminOrganizationProfile: (profile: OrganizationProfile, csrfToken: string) =>
    request<{ profile: OrganizationProfile }>("/admin/organization-profile.php", {
      method: "PUT",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify(profile),
    }),

  committeeMembers: () => request<{ members: CommitteeMember[] }>("/committee.php"),

  adminAddCommitteeMember: (fullName: string, role: CommitteeRole, csrfToken: string) =>
    request<{ member: CommitteeMember }>("/admin/committee.php", {
      method: "POST",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify({ full_name: fullName, role }),
    }),

  adminDeleteCommitteeMember: (id: number, csrfToken: string) =>
    request<{ status: "ok" }>(`/admin/committee.php?id=${id}`, {
      method: "DELETE",
      headers: { "X-CSRF-Token": csrfToken },
    }),

  adminChangeCommitteeMemberRole: (id: number, role: CommitteeRole, csrfToken: string) =>
    request<{ member: CommitteeMember }>(`/admin/committee/role.php?id=${id}`, {
      method: "PUT",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify({ role }),
    }),

  subscribeNewsletter: (email: string) =>
    request<{ status: "ok" }>("/newsletter.php", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  newsletterEmails: () => request<{ emails: string[] }>("/admin/newsletter.php"),

  adminAddNewsletterEmail: (email: string, csrfToken: string) =>
    request<{ status: "ok" }>("/admin/newsletter.php", {
      method: "POST",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify({ email }),
    }),

  adminDeleteNewsletterEmail: (email: string, csrfToken: string) =>
    request<{ status: "ok" }>(`/admin/newsletter.php?email=${encodeURIComponent(email)}`, {
      method: "DELETE",
      headers: { "X-CSRF-Token": csrfToken },
    }),

  login: (email: string, password: string, rememberMe: boolean) =>
    request<AuthPayload>("/auth/login.php", {
      method: "POST",
      body: JSON.stringify({ email, password, remember_me: rememberMe }),
    }),

  me: () => request<AuthPayload>("/auth/me.php"),

  logout: (csrfToken: string) =>
    request<{ status: "ok" }>("/auth/logout.php", {
      method: "POST",
      headers: { "X-CSRF-Token": csrfToken },
    }),

  inspectInvitation: (token: string) =>
    request<{ invitation: Invitation }>(`/auth/invitation.php?token=${encodeURIComponent(token)}`),

  acceptInvitation: (
    token: string,
    username: string,
    password: string,
    passwordConfirmation: string,
    rememberMe: boolean,
  ) =>
    request<AuthPayload>("/auth/accept-invitation.php", {
      method: "POST",
      body: JSON.stringify({
        token,
        username,
        password,
        password_confirmation: passwordConfirmation,
        remember_me: rememberMe,
      }),
    }),

  createInvitation: (email: string, csrfToken: string) =>
    request<{ invitation: Invitation }>("/admin/invitations.php", {
      method: "POST",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify({ email }),
    }),

  inspectPasswordReset: (token: string) =>
    request<{ reset: PasswordReset }>(`/auth/password-reset.php?token=${encodeURIComponent(token)}`),

  acceptPasswordReset: (token: string, rememberMe: boolean) =>
    request<AuthPayload>("/auth/accept-password-reset.php", {
      method: "POST",
      body: JSON.stringify({ token, remember_me: rememberMe }),
    }),

  createPasswordReset: (id: number, csrfToken: string) =>
    request<{ reset: PasswordReset }>(`/admin/users/password-reset.php?id=${id}`, {
      method: "POST",
      headers: { "X-CSRF-Token": csrfToken },
    }),

  changePassword: (password: string, passwordConfirmation: string, csrfToken: string) =>
    request<{ status: "ok" }>("/auth/password.php", {
      method: "PUT",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify({ password, password_confirmation: passwordConfirmation }),
    }),

  users: () => request<{ users: AdminUser[] }>("/admin/users.php"),

  setUserBlocked: (id: number, blocked: boolean, csrfToken: string) =>
    request<{ user: AdminUser }>(`/admin/users/block.php?id=${id}`, {
      method: "PUT",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify({ blocked }),
    }),

  setUserRole: (id: number, role: AdminUser["role"], csrfToken: string) =>
    request<{ user: AdminUser }>(`/admin/users/role.php?id=${id}`, {
      method: "PUT",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify({ role }),
    }),

  mediaImages: () => request<{ images: MediaImage[] }>("/admin/media/images.php"),

  deleteMediaImage: (filename: string, csrfToken: string) =>
    request<{ status: "ok" }>(`/admin/media/images.php?filename=${encodeURIComponent(filename)}`, {
      method: "DELETE",
      headers: { "X-CSRF-Token": csrfToken },
    }),

  podcasts: (page = 1, limit = 20) =>
    request<{ podcasts: Podcast[]; pagination: PodcastPagination }>(
      `/podcasts.php?page=${page}&limit=${limit}`,
    ),

  podcast: (id: number) => request<{ podcast: Podcast }>(`/podcasts.php?id=${id}`),

  uploadPodcastImage: (image: File, csrfToken: string) => {
    const body = new FormData();
    body.append("image", image);
    return request<{ image_path: string }>("/admin/podcasts/image.php", {
      method: "POST",
      headers: { "X-CSRF-Token": csrfToken },
      body,
    });
  },

  createPodcast: (
    title: string,
    description: string,
    imagePath: string | null,
    podcasters: PodcastPodcasterInput[],
    audio: File,
    csrfToken: string,
  ) => {
    const body = new FormData();
    body.append("title", title);
    body.append("description", description);
    body.append("image_path", imagePath ?? "");
    body.append("podcasters", JSON.stringify(podcasters));
    body.append("audio", audio);
    return request<{ podcast: Podcast }>("/admin/podcasts.php", {
      method: "POST",
      headers: { "X-CSRF-Token": csrfToken },
      body,
    });
  },

  updatePodcast: (id: number, metadata: PodcastMetadataInput, csrfToken: string) =>
    request<{ podcast: Podcast }>(`/admin/podcasts.php?id=${id}`, {
      method: "PUT",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify(metadata),
    }),

  deletePodcast: (id: number, csrfToken: string) =>
    request<{ status: "ok" }>(`/admin/podcasts.php?id=${id}`, {
      method: "DELETE",
      headers: { "X-CSRF-Token": csrfToken },
    }),

  adminEvents: (from: string, to: string) =>
    request<{ events: PublicEvent[] }>(`/admin/events.php?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`),

  adminEvent: (id: number) => request<{ event: PublicEvent }>(`/admin/events.php?id=${id}`),

  adminCycles: (from: string, to: string) =>
    request<{ cycles: AdminCycle[] }>(`/admin/cycles.php?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`),

  adminCycle: (id: number) => request<{ cycle: AdminCycle }>(`/admin/cycles.php?id=${id}`),

  createCycle: (cycle: CycleInput, csrfToken: string) => request<{ cycle: AdminCycle }>("/admin/cycles.php", { method: "POST", headers: { "X-CSRF-Token": csrfToken }, body: JSON.stringify(cycle) }),

  updateCycle: (id: number, cycle: CycleInput, csrfToken: string) => request<{ cycle: AdminCycle }>(`/admin/cycles.php?id=${id}`, { method: "PUT", headers: { "X-CSRF-Token": csrfToken }, body: JSON.stringify(cycle) }),

  deleteCycle: (id: number, csrfToken: string) => request<{ status: "ok" }>(`/admin/cycles.php?id=${id}`, { method: "DELETE", headers: { "X-CSRF-Token": csrfToken } }),

  setCycleStatus: (id: number, status: AdminCycle["status"], csrfToken: string) => request<{ cycle: AdminCycle }>(`/admin/cycles/status.php?id=${id}`, { method: "PUT", headers: { "X-CSRF-Token": csrfToken }, body: JSON.stringify({ status }) }),

  setCycleHighlighted: (id: number, isHighlighted: boolean, csrfToken: string) => request<{ cycle: AdminCycle }>(`/admin/cycles/highlight.php?id=${id}`, { method: "PUT", headers: { "X-CSRF-Token": csrfToken }, body: JSON.stringify({ is_highlighted: isHighlighted }) }),

  uploadCycleImage: (image: File, csrfToken: string) => {
    const body = new FormData();
    body.append("image", image);
    return request<{ image_path: string }>("/admin/cycles/image.php", { method: "POST", headers: { "X-CSRF-Token": csrfToken }, body });
  },

  createCyclePartner: (cycleId: number, partner: CyclePartnerInput, csrfToken: string) =>
    request<{ partner: CyclePartner }>(`/admin/cycles/partners.php?cycle_id=${cycleId}`, {
      method: "POST",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify(partner),
    }),

  updateCyclePartner: (id: number, partner: CyclePartnerInput, csrfToken: string) =>
    request<{ partner: CyclePartner }>(`/admin/cycles/partners.php?id=${id}`, {
      method: "PUT",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify(partner),
    }),

  deleteCyclePartner: (id: number, csrfToken: string) =>
    request<{ status: "ok" }>(`/admin/cycles/partners.php?id=${id}`, {
      method: "DELETE",
      headers: { "X-CSRF-Token": csrfToken },
    }),

  createEvent: (event: EventInput, csrfToken: string) =>
    request<{ event: PublicEvent }>("/admin/events.php", {
      method: "POST",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify(event),
    }),

  updateEvent: (id: number, event: EventInput, csrfToken: string) =>
    request<{ event: PublicEvent }>(`/admin/events.php?id=${id}`, {
      method: "PUT",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify(event),
    }),

  deleteEvent: (id: number, csrfToken: string) =>
    request<{ status: "ok" }>(`/admin/events.php?id=${id}`, {
      method: "DELETE",
      headers: { "X-CSRF-Token": csrfToken },
    }),

  uploadEventImage: (image: File, csrfToken: string) => {
    const body = new FormData();
    body.append("image", image);
    return request<{ image_path: string }>("/admin/events/image.php", {
      method: "POST",
      headers: { "X-CSRF-Token": csrfToken },
      body,
    });
  },

  setEventStatus: (id: number, status: PublicEvent["status"], csrfToken: string) =>
    request<{ event: PublicEvent }>(`/admin/events/status.php?id=${id}`, {
      method: "PUT",
      headers: { "X-CSRF-Token": csrfToken },
      body: JSON.stringify({ status }),
    }),

  setEventHighlighted: (id: number, isHighlighted: boolean, csrfToken: string) =>
    request<{ event: PublicEvent }>(`/admin/events/highlight.php?id=${id}`, { method: "PUT", headers: { "X-CSRF-Token": csrfToken }, body: JSON.stringify({ is_highlighted: isHighlighted }) }),

  highlightedCycle: () => request<{ cycle: PublicCycle | null }>("/cycles/highlighted.php"),

  highlightedEvent: () => request<{ event: PublicEvent | null }>("/events/highlighted.php"),

  event: (id: number) => request<{ event: PublicEvent }>(`/events.php?id=${id}`),

  cycle: (id: number) => request<{ cycle: PublicCycle }>(`/cycles.php?id=${id}`),

  cycles: (from: string, to: string) =>
    request<{ cycles: PublicCycle[] }>(`/cycles.php?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`),

  events: (from: string, to: string) =>
    request<{ events: PublicEvent[] }>(`/events.php?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`),
};
