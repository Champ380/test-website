import { supabase } from "./supabase.js";

async function loadResidentCount() {

    const { count, error } = await supabase
        .from("users")
        .select("*", { count: "exact", head: true })
        .eq("status", "approved")
        .eq("role", "resident");

    if (error) {
        console.error("Error fetching resident count:", error);
        return;
    }

    document.getElementById("residentCount").textContent =
        count.toLocaleString();
}

document.addEventListener("DOMContentLoaded", () => {
    loadResidentCount();
});

async function loadPendingResidentsCount() {

    const { count, error } = await supabase
        .from("temp_users")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending");

    if (error) {
        console.error("Error fetching pending residents count:", error);
        return;
    }

    document.getElementById("pendingResidentsCount").textContent = count;
}

document.addEventListener("DOMContentLoaded", () => {
    loadPendingResidentsCount();
});


/* ============================================================
   SETTINGS
   ============================================================ */
const USERS_PER_PAGE = 10;

/* ============================================================
   HELPERS
   ============================================================ */
function buildFullName(u) {
  return [u.first_name, u.middle_initial ? u.middle_initial + "." : "", u.last_name, u.suffix ?? ""]
    .filter(Boolean).join(" ").trim();
}

function buildInitials(u) {
  return `${u.first_name?.[0] ?? ""}${u.last_name?.[0] ?? ""}`;
}

function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" });
}

function infoRow(label, value) {
  return `
    <div class="flex flex-col gap-0.5">
      <span class="font-label text-[10px] font-black uppercase tracking-widest text-on-surface-variant">${label}</span>
      <span class="font-body text-sm font-semibold text-on-surface">${value || "—"}</span>
    </div>`;
}

function getPublicUrl(bucket, path) {
  if (!path) return null;
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data?.publicUrl ?? null;
}

/* ============================================================
   PHOTO CARD  — returns a DOM element (no inline handlers)
   ============================================================ */
function photoCard(url, label) {
  const wrapper = document.createElement("div");
  wrapper.className = "flex flex-col items-center gap-2";

  const placeholder = document.createElement("div");
  placeholder.className = "w-full h-40 rounded-xl border-2 border-dashed border-outline-variant/40 bg-surface-container flex flex-col items-center justify-center gap-1";
  placeholder.innerHTML =
    '<span class="material-symbols-outlined text-4xl text-on-surface-variant/40">image_not_supported</span>' +
    '<span class="text-[10px] text-on-surface-variant/40 font-label">No image</span>';

  if (url) {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "block w-full cursor-zoom-in";

    const img = document.createElement("img");
    img.src = url;
    img.alt = label;
    img.className = "w-full h-40 object-cover rounded-xl border border-outline-variant/20 shadow-sm hover:opacity-90 transition-opacity";
    img.addEventListener("error", () => link.replaceWith(placeholder));

    link.appendChild(img);
    wrapper.appendChild(link);
  } else {
    wrapper.appendChild(placeholder);
  }

  const caption = document.createElement("span");
  caption.className = "font-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant";
  caption.textContent = label;
  wrapper.appendChild(caption);

  return wrapper;
}

/* ============================================================
   PENDING MODAL
   ============================================================ */
const pendingModal     = document.getElementById("pendingModal");
const pendingModalBody = document.getElementById("pendingModalBody");
const closePendingBtn  = document.getElementById("closePendingModal");

closePendingBtn?.addEventListener("click", closePendingModal);
pendingModal?.addEventListener("click", e => { if (e.target === pendingModal) closePendingModal(); });

function closePendingModal() {
  pendingModal.classList.add("opacity-0", "pointer-events-none");
  pendingModal.classList.remove("opacity-100");
}

function openPendingModal(user) {
  const fullName = buildFullName(user);
  const frontUrl = getPublicUrl("pending-valid-ids", user.valid_id_front_path);
  const backUrl  = getPublicUrl("pending-valid-ids", user.valid_id_back_path);

  pendingModalBody.innerHTML = `

    <!-- HEADER -->
    <div class="flex items-center space-x-4 mb-8">
      <div class="w-14 h-14 rounded-xl bg-amber-100 flex items-center justify-center text-amber-800 font-black text-xl">
        ${buildInitials(user)}
      </div>
      <div>
        <h3 class="text-2xl font-headline font-extrabold text-primary">${fullName}</h3>
        <p class="text-sm text-on-surface-variant font-label">${user.email}</p>
      </div>
      <span class="ml-auto inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
        <span class="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5"></span>
        Pending Review
      </span>
    </div>

    <!-- Personal Information -->
    <div class="mb-6">
      <p class="font-label text-[11px] font-black uppercase tracking-widest text-on-surface-variant mb-3 flex items-center gap-2">
        <span class="material-symbols-outlined text-base">person</span> Personal Information
      </p>
      <div class="bg-surface-container-low rounded-xl p-5 grid grid-cols-2 gap-x-6 gap-y-4">
        ${infoRow("First Name", user.first_name)}
        ${infoRow("Middle Initial", user.middle_initial)}
        ${infoRow("Last Name", user.last_name)}
        ${infoRow("Suffix", user.suffix)}
        ${infoRow("Date of Birth", formatDate(user.date_of_birth))}
        ${infoRow("Gender", user.gender)}
      </div>
    </div>

    <!-- Contact & Address -->
    <div class="mb-6">
      <p class="font-label text-[11px] font-black uppercase tracking-widest text-on-surface-variant mb-3 flex items-center gap-2">
        <span class="material-symbols-outlined text-base">contact_phone</span> Contact & Address
      </p>
      <div class="bg-surface-container-low rounded-xl p-5 grid grid-cols-2 gap-x-6 gap-y-4">
        ${infoRow("Email", user.email)}
        ${infoRow("Phone Number", user.contact_number)}
        ${infoRow("House / Street", user.street)}
        ${infoRow("Purok / Zone", user.purok)}
        ${infoRow("Barangay", "Poblacion")}
        ${infoRow("City / Municipality", "Sibulan")}
        ${infoRow("Province", "Negros Oriental")}
        ${infoRow("ZIP Code", "6201")}
      </div>
    </div>

    <!-- Submitted Photos — grid injected via DOM below -->
    <div class="mb-8">
      <p class="font-label text-[11px] font-black uppercase tracking-widest text-on-surface-variant mb-3 flex items-center gap-2">
        <span class="material-symbols-outlined text-base">photo_library</span> Submitted Photos
      </p>
      <div id="pendingPhotoGrid" class="grid grid-cols-2 gap-4"></div>
    </div>

    <!-- Action Buttons -->
    <div class="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/20">
      <button
        id="rejectUserBtn"
        data-id="${user.id}"
        class="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-error/30 text-error font-label font-semibold hover:bg-error-container/20 transition-all"
      >
        <span class="material-symbols-outlined text-lg">cancel</span>
        Reject
      </button>
      <button
        id="approveUserBtn"
        data-id="${user.id}"
        class="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 text-white font-label font-semibold hover:bg-emerald-700 transition-all"
      >
        <span class="material-symbols-outlined text-lg">check_circle</span>
        Approve
      </button>
    </div>
  `;

  /* Inject photo cards into the placeholder grid */
  const photoGrid = document.getElementById("pendingPhotoGrid");
  if (photoGrid) {
    photoGrid.appendChild(photoCard(frontUrl, "Valid ID — Front"));
    photoGrid.appendChild(photoCard(backUrl,  "Valid ID — Back"));
  }

  /* Approve */
document.getElementById("approveUserBtn")?.addEventListener("click", async () => {

    const btn = document.getElementById("approveUserBtn");

    btn.disabled = true;

    btn.innerHTML = `
        <span class="material-symbols-outlined text-lg animate-spin">
            progress_activity
        </span>
        Approving...
    `;

    try {

        const { data, error } =
            await supabase.functions.invoke(
                "approve-resident",
                {
                    body: {
                        email: user.email
                    }
                }
            );

        console.log("DATA:", data);
        console.log("ERROR:", error);

        if (error) {
            throw error;
        }

        btn.innerHTML = `
            <span class="material-symbols-outlined text-lg">
                mark_email_read
            </span>
            Invite Sent!
        `;

        btn.className = btn.className.replace(
            "bg-emerald-600 hover:bg-emerald-700",
            "bg-primary cursor-default"
        );

        setTimeout(() => {
    closePendingModal();

    pendingTable.loadUsers();
    approvedTable.loadUsers();

    loadPendingResidentsCount();
    loadResidentCount();

}, 1500);

    } catch (err) {

        console.error("FUNCTION ERROR:", err);

        let response = null;

        try {
            response = await err.context?.json?.();
        } catch (_) {}

        console.error("FUNCTION RESPONSE:", response);

        alert(
            response?.error ||
            err?.message ||
            "Failed to approve resident."
        );

        btn.disabled = false;

        btn.innerHTML = `
            <span class="material-symbols-outlined text-lg">
                check_circle
            </span>
            Approve
        `;

        return;
    }

});

  /* Reject — no function yet */
  document.getElementById("rejectUserBtn")?.addEventListener("click", () => {
    /* intentionally empty — wired up later */
  });

  pendingModal.classList.remove("opacity-0", "pointer-events-none");
  pendingModal.classList.add("opacity-100");
}

/* ============================================================
   APPROVED MODAL
   ============================================================ */
const approvedModal     = document.getElementById("approvedModal");
const approvedModalBody = document.getElementById("approvedModalBody");
const closeApprovedBtn  = document.getElementById("closeApprovedModal");

closeApprovedBtn?.addEventListener("click", closeApprovedModal);
approvedModal?.addEventListener("click", e => { if (e.target === approvedModal) closeApprovedModal(); });

function closeApprovedModal() {
  approvedModal.classList.add("opacity-0", "pointer-events-none");
  approvedModal.classList.remove("opacity-100");
}

function openApprovedModal(user) {
  const fullName        = buildFullName(user);
  const profilePhotoUrl = getPublicUrl("verified-valid-ids", user.profile_photo);

  approvedModalBody.innerHTML = `

    <!-- HEADER -->
    <div class="flex items-center space-x-4 mb-8">
      <div class="w-14 h-14 rounded-xl overflow-hidden border border-outline-variant/20 bg-primary-fixed-dim/20 flex items-center justify-center text-primary font-black text-xl" id="approvedAvatarWrapper">
      </div>
      <div>
        <h3 class="text-2xl font-headline font-extrabold text-primary">${fullName}</h3>
        <p class="text-sm text-on-surface-variant font-label">${user.email}</p>
      </div>
      <span class="ml-auto inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
        <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span>
        Approved
      </span>
    </div>

    <!-- Personal Information -->
    <div class="mb-6">
      <p class="font-label text-[11px] font-black uppercase tracking-widest text-on-surface-variant mb-3 flex items-center gap-2">
        <span class="material-symbols-outlined text-base">person</span> Personal Information
      </p>
      <div class="bg-surface-container-low rounded-xl p-5 grid grid-cols-2 gap-x-6 gap-y-4">
        ${infoRow("First Name", user.first_name)}
        ${infoRow("Middle Initial", user.middle_initial)}
        ${infoRow("Last Name", user.last_name)}
        ${infoRow("Suffix", user.suffix)}
        ${infoRow("Date of Birth", formatDate(user.date_of_birth))}
        ${infoRow("Gender", user.gender)}
      </div>
    </div>

    <!-- Contact & Address -->
    <div class="mb-6">
      <p class="font-label text-[11px] font-black uppercase tracking-widest text-on-surface-variant mb-3 flex items-center gap-2">
        <span class="material-symbols-outlined text-base">contact_phone</span> Contact & Address
      </p>
      <div class="bg-surface-container-low rounded-xl p-5 grid grid-cols-2 gap-x-6 gap-y-4">
        ${infoRow("Email", user.email)}
        ${infoRow("Phone Number", user.contact_number)}
        ${infoRow("House / Street", user.street)}
        ${infoRow("Purok / Zone", user.purok)}
        ${infoRow("Barangay", "Poblacion")}
        ${infoRow("City / Municipality", "Sibulan")}
        ${infoRow("Province", "Negros Oriental")}
        ${infoRow("ZIP Code", "6201")}
      </div>
    </div>

    <!-- Registration Info -->
    <div class="mb-2">
      <p class="font-label text-[11px] font-black uppercase tracking-widest text-on-surface-variant mb-3 flex items-center gap-2">
        <span class="material-symbols-outlined text-base">calendar_today</span> Registration Info
      </p>
      <div class="bg-surface-container-low rounded-xl p-5 grid grid-cols-2 gap-x-6 gap-y-4">
        ${infoRow("Registered On", formatDate(user.created_at))}
        ${infoRow("Status", "Approved")}
      </div>
    </div>
  `;

  /* Inject avatar via DOM to avoid onerror-in-template issues */
  const avatarWrapper = document.getElementById("approvedAvatarWrapper");
  if (avatarWrapper) {
    if (profilePhotoUrl) {
      const img = document.createElement("img");
      img.src = profilePhotoUrl;
      img.alt = fullName;
      img.className = "w-full h-full object-cover";
      img.addEventListener("error", () => {
        img.remove();
        avatarWrapper.textContent = buildInitials(user);
      });
      avatarWrapper.appendChild(img);
    } else {
      avatarWrapper.textContent = buildInitials(user);
    }
  }

  approvedModal.classList.remove("opacity-0", "pointer-events-none");
  approvedModal.classList.add("opacity-100");
}

/* ============================================================
   TABLE FACTORY
   ============================================================ */
function createTableController({ status, tableName, tableBodyId, paginationInfoId, paginationContainerId, searchInputId, refreshBtnId }) {

  const tableBody           = document.getElementById(tableBodyId);
  const paginationInfo      = document.getElementById(paginationInfoId);
  const paginationContainer = document.getElementById(paginationContainerId);
  const searchInput         = document.getElementById(searchInputId);
  const refreshBtn          = document.getElementById(refreshBtnId);

  let currentPage = 1;
  let totalUsers  = 0;
  let searchQuery = "";

  async function loadUsers(page = 1) {
    currentPage = page;
    const from = (page - 1) * USERS_PER_PAGE;
    const to   = from + USERS_PER_PAGE - 1;

    let query = supabase
      .from(tableName)
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (searchQuery.trim()) {
      query = query.or(
        `first_name.ilike.%${searchQuery}%,last_name.ilike.%${searchQuery}%,email.ilike.%${searchQuery}%`
      );
    }

    const { data, error, count } = await query;

    if (error) { console.error(`[${status}] Supabase error:`, error); return; }

    totalUsers = count || 0;
    tableBody.innerHTML = "";

    if (data.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="5" class="py-16 text-center text-on-surface-variant font-label text-sm">
            No ${status} users found.
          </td>
        </tr>`;
      paginationInfo.innerHTML = `Showing <span class="font-bold text-on-surface">0</span> of 0 residents`;
      paginationContainer.innerHTML = "";
      return;
    }

    data.forEach(user => {
      const fullName = buildFullName(user);
      const initials = buildInitials(user);

      const statusHTML = status === "pending"
        ? `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800"><span class="w-1 h-1 rounded-full bg-amber-800 mr-1.5"></span>Pending</span>`
        : `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800"><span class="w-1 h-1 rounded-full bg-emerald-800 mr-1.5"></span>Approved</span>`;

let actionsHTML = "";

if (status === "pending") {

  actionsHTML = `
    <button
      class="edit-btn p-2 text-on-surface-variant hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
      data-id="${user.id}"
      title="Edit User"
    >
      <span class="material-symbols-outlined text-lg">edit</span>
    </button>
  `;

} else {

  actionsHTML = `
    <button
      class="view-btn p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-lg transition-all"
      data-id="${user.id}"
      title="View Profile"
    >
      <span class="material-symbols-outlined text-lg">visibility</span>
    </button>
  `;
}


      const createdDate = new Date(user.created_at).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" });

      const row = document.createElement("tr");
      row.className = "hover:bg-surface-container/30 transition-colors group";
      row.dataset.user   = JSON.stringify(user);
      row.dataset.status = status;

      row.innerHTML = `
        <td class="py-4 px-6">
          <div class="flex items-center space-x-4">
            <div class="w-10 h-10 rounded-lg bg-primary-fixed-dim/20 flex items-center justify-center text-primary font-bold text-sm">${initials}</div>
            <div>
              <div class="font-headline font-bold text-on-surface">${fullName}</div>
              <div class="text-xs text-on-surface-variant">${user.email}</div>
            </div>
          </div>
        </td>
        <td class="py-4 px-6 font-label text-sm text-on-surface-variant">${user.email}</td>
        <td class="py-4 px-6">${statusHTML}</td>
        <td class="py-4 px-6 font-label text-sm text-on-surface-variant">${createdDate}</td>
        <td class="py-4 px-6 text-right">
          <div class="flex items-center justify-end space-x-1 transition-opacity">
            ${actionsHTML}
          </div>
        </td>`;

     row.querySelector(".view-btn")?.addEventListener("click", () => {
  const userData = JSON.parse(row.dataset.user);

  if (status === "pending")
      openPendingModal(userData);
  else
      openApprovedModal(userData);
});

row.querySelector(".edit-btn")?.addEventListener("click", () => {

  const userData = JSON.parse(row.dataset.user);

  openPendingModal(userData);

});

      tableBody.appendChild(row);
    });

    renderPagination();
  }

  function renderPagination() {
    const totalPages = Math.ceil(totalUsers / USERS_PER_PAGE);
    const start = (currentPage - 1) * USERS_PER_PAGE + 1;
    const end   = Math.min(currentPage * USERS_PER_PAGE, totalUsers);

    paginationInfo.innerHTML = `Showing <span class="font-bold text-on-surface">${start} - ${end}</span> of ${totalUsers} residents`;
    paginationContainer.innerHTML = "";

    paginationContainer.innerHTML += `
      <button class="prev-btn p-2 bg-surface-container-lowest rounded-lg border border-outline-variant/20 text-on-surface-variant ${currentPage === 1 ? "opacity-30 pointer-events-none" : ""}">
        <span class="material-symbols-outlined">chevron_left</span>
      </button>`;

    for (let i = 1; i <= totalPages; i++) {
      paginationContainer.innerHTML += `
        <button class="page-btn w-10 h-10 rounded-lg font-bold text-sm ${currentPage === i ? "bg-primary text-on-primary" : "bg-surface-container-lowest text-on-surface hover:bg-surface-container"}" data-page="${i}">${i}</button>`;
    }

    paginationContainer.innerHTML += `
      <button class="next-btn p-2 bg-surface-container-lowest rounded-lg border border-outline-variant/20 text-on-surface-variant ${currentPage === totalPages ? "opacity-30 pointer-events-none" : ""}">
        <span class="material-symbols-outlined">chevron_right</span>
      </button>`;

    paginationContainer.querySelectorAll(".page-btn").forEach(btn => {
      btn.addEventListener("click", () => loadUsers(Number(btn.dataset.page)));
    });
    paginationContainer.querySelector(".prev-btn")?.addEventListener("click", () => { if (currentPage > 1) loadUsers(currentPage - 1); });
    paginationContainer.querySelector(".next-btn")?.addEventListener("click", () => { if (currentPage < totalPages) loadUsers(currentPage + 1); });
  }

  let debounceTimer;
  searchInput?.addEventListener("input", e => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => { searchQuery = e.target.value; loadUsers(1); }, 350);
  });

  refreshBtn?.addEventListener("click", () => { searchInput.value = ""; searchQuery = ""; loadUsers(1); });

  return {
    loadUsers,

    setSearch(query) {
        searchQuery = query;
        loadUsers(1);
    },

    clearSearch() {
        searchQuery = "";
        loadUsers(1);
    }

    
};
}

/* ============================================================
INIT
   ============================================================ */
const pendingTable = createTableController({
  status:                "pending",
  tableName:             "temp_users",
  tableBodyId:           "pendingTableBody",
  paginationInfoId:      "pendingPaginationInfo",
  paginationContainerId: "pendingPaginationContainer",
searchInputId: null,
refreshBtnId: null,
});

const approvedTable = createTableController({
  status:                "approved",
  tableName:             "users",
  tableBodyId:           "approvedTableBody",
  paginationInfoId:      "approvedPaginationInfo",
  paginationContainerId: "approvedPaginationContainer",
  searchInputId: null,
  refreshBtnId: null,
});

pendingTable.loadUsers();
approvedTable.loadUsers();


  let activeTab = "pending";

const pendingSection = document.getElementById("pendingSection");
const approvedSection = document.getElementById("approvedSection");

const pendingTabBtn = document.getElementById("pendingTabBtn");
const approvedTabBtn = document.getElementById("approvedTabBtn");

const sharedSearchInput = document.getElementById("userSearchInput");
const sharedRefreshBtn = document.getElementById("userRefreshBtn");


let searchDebounce;

sharedSearchInput.addEventListener("input", (e) => {

    clearTimeout(searchDebounce);

    searchDebounce = setTimeout(() => {

        const value = e.target.value;

        if (activeTab === "pending") {
            pendingTable.setSearch(value);
        } else {
            approvedTable.setSearch(value);
        }

    }, 350);

});

/* ============================================================
   REALTIME
   ============================================================ */
supabase
  .channel("users-realtime")
  .on("postgres_changes", { event: "*", schema: "public", table: "temp_users" }, () => {
    console.log("Realtime temp_users update");
    pendingTable.loadUsers();
  })
  .on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => {
    console.log("Realtime users update");
    approvedTable.loadUsers();
  })
  .subscribe();

 
function switchTab(tab) {

    activeTab = tab;

    if (tab === "pending") {

        pendingSection.classList.remove("hidden");
        approvedSection.classList.add("hidden");

        pendingTabBtn.className =
            "px-5 py-2 rounded-md text-sm font-bold bg-amber-500 text-white";

        approvedTabBtn.className =
            "px-5 py-2 rounded-md text-sm font-bold text-on-surface-variant";

        sharedSearchInput.placeholder =
            "Search pending users...";

    } else {

        approvedSection.classList.remove("hidden");
        pendingSection.classList.add("hidden");

        approvedTabBtn.className =
            "px-5 py-2 rounded-md text-sm font-bold bg-emerald-600 text-white";

        pendingTabBtn.className =
            "px-5 py-2 rounded-md text-sm font-bold text-on-surface-variant";

        sharedSearchInput.placeholder =
            "Search approved users...";
    }

    sharedSearchInput.value = "";
}

pendingTabBtn.addEventListener("click", () => {
    switchTab("pending");
});

approvedTabBtn.addEventListener("click", () => {
    switchTab("approved");
});

switchTab("pending");

sharedRefreshBtn.addEventListener("click", () => {

    sharedSearchInput.value = "";

    if (activeTab === "pending") {
        pendingTable.clearSearch();
    } else {
        approvedTable.clearSearch();
    }

});

