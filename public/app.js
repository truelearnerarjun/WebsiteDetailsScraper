// public/app.js - Clean, fast client interactions

document.addEventListener("DOMContentLoaded", () => {
  const searchForm = document.getElementById("search-form");
  const queryInput = document.getElementById("search-query-input");
  const clearBtn = document.getElementById("clear-search-btn");
  const submitBtn = document.getElementById("submit-btn");
  const btnSpinner = document.getElementById("btn-spinner");
  const btnText = document.getElementById("btn-text");

  const statusBar = document.getElementById("status-bar");
  const statusMessage = document.getElementById("status-message");
  const statusCount = document.getElementById("status-count");

  const resultsPanel = document.getElementById("results-panel");
  const emptyState = document.getElementById("empty-state");

  const statTotalLeads = document.getElementById("stat-total-leads");
  const statTotalEmails = document.getElementById("stat-total-emails");
  const statTotalPhones = document.getElementById("stat-total-phones");
  const statAvgRating = document.getElementById("stat-avg-rating");

  const filterResultsInput = document.getElementById("filter-results-input");
  const leadQualityFilter = document.getElementById("lead-quality-filter");
  const leadSortSelect = document.getElementById("lead-sort-select");
  const tableWrapper = document.getElementById("table-wrapper");
  const tableBody = document.getElementById("table-body");
  const cardsContainer = document.getElementById("cards-container");
  const viewTableBtn = document.getElementById("view-table-btn");
  const viewCardsBtn = document.getElementById("view-cards-btn");

  const copyEmailsBtn = document.getElementById("copy-emails-btn");
  const downloadCsvBtn = document.getElementById("download-csv-btn");
  const toast = document.getElementById("toast");

  // Supabase Elements
  const supabaseStatusBtn = document.getElementById("supabase-status-btn");
  const supabaseStatusLabel = document.getElementById("supabase-status-label");
  const autoSyncSupabaseInput = document.getElementById("auto-sync-supabase");
  const saveSupabaseBtn = document.getElementById("save-supabase-btn");
  const saveSupabaseText = document.getElementById("save-supabase-text");
  const loadSupabaseBtn = document.getElementById("load-supabase-btn");
  const supabaseModal = document.getElementById("supabase-modal");
  const closeSupabaseModalBtn = document.getElementById("close-supabase-modal-btn");
  const supabaseModalBanner = document.getElementById("supabase-modal-banner");
  const supabaseModalBannerText = document.getElementById("supabase-modal-banner-text");
  const supabaseConnectedInfo = document.getElementById("supabase-connected-info");
  const supabaseInfoUrl = document.getElementById("supabase-info-url");
  const supabaseInfoTable = document.getElementById("supabase-info-table");
  const supabaseInfoCount = document.getElementById("supabase-info-count");
  const modalTestBtn = document.getElementById("modal-test-btn");
  const modalLoadLeadsBtn = document.getElementById("modal-load-leads-btn");
  const modalRecheckBtn = document.getElementById("modal-recheck-btn");
  const copyEnvBtn = document.getElementById("copy-env-btn");
  const copySqlBtn = document.getElementById("copy-sql-btn");

  // Lead Pipeline Elements
  const leadPipelineBar = document.getElementById("lead-pipeline-bar");
  const countStatusAll = document.getElementById("count-status-all");
  const countStatusNew = document.getElementById("count-status-new");
  const countStatusReviewed = document.getElementById("count-status-reviewed");
  const countStatusContacted = document.getElementById("count-status-contacted");
  const countStatusQualified = document.getElementById("count-status-qualified");
  const countStatusRejected = document.getElementById("count-status-rejected");
  const countStatusDnc = document.getElementById("count-status-dnc");

  // Mobile Action Dock Elements
  const mobileDock = document.getElementById("mobile-dock");
  const mobileDockCsvBtn = document.getElementById("mobile-dock-csv-btn");
  const mobileDockSyncBtn = document.getElementById("mobile-dock-sync-btn");
  const mobileDockSyncText = document.getElementById("mobile-dock-sync-text");
  const mobileDockAddTableBtn = document.getElementById("mobile-dock-add-table-btn");
  const mobileDockAddTableText = document.getElementById("mobile-dock-add-table-text");
  const mobileDockCustomLeadBtn = document.getElementById("mobile-dock-custom-lead-btn");
  const mobileDockTableHubBtn = document.getElementById("mobile-dock-table-hub-btn");
  const mobileDockTableHubText = document.getElementById("mobile-dock-table-hub-text");

  // Single Table & Views Hub Modal Elements
  const tableHubModal = document.getElementById("table-hub-modal");
  const closeTableHubBtn = document.getElementById("close-table-hub-btn");
  const hubSwitchTableBtn = document.getElementById("hub-switch-table-btn");
  const hubSwitchCardsBtn = document.getElementById("hub-switch-cards-btn");
  const hubCreateTableBtn = document.getElementById("hub-create-table-btn");
  const hubSavedTablesList = document.getElementById("hub-saved-tables-list");
  const hubSavedTablesCount = document.getElementById("hub-saved-tables-count");
  const hubLoadAllBtn = document.getElementById("hub-load-all-btn");
  const hubExportCsvBtn = document.getElementById("hub-export-csv-btn");

  // Legacy aliases
  const mobileDockAddBtn = document.getElementById("mobile-dock-add-btn");
  const mobileDockTablesBtn = document.getElementById("mobile-dock-tables-btn");
  const mobileDockTableBtn = document.getElementById("mobile-dock-table-btn");
  const mobileDockCardsBtn = document.getElementById("mobile-dock-cards-btn");
  const mobileDockViewBtn = document.getElementById("mobile-dock-view-btn");
  const mobileDockViewIcon = document.getElementById("mobile-dock-view-icon");
  const mobileDockViewText = document.getElementById("mobile-dock-view-text");
  const savedTablesBackdrop = document.getElementById("saved-tables-backdrop");
  const closeSavedTablesBtn = document.getElementById("close-saved-tables-btn");
  const addLeadSwitchTableCb = document.getElementById("add-lead-switch-table");

  // Top Navbar Save Button & Realtime Sync Indicator
  const navSaveBtn = document.getElementById("nav-save-btn");
  const navSaveBtnText = document.getElementById("nav-save-btn-text");
  const realtimeSyncBadge = document.getElementById("realtime-sync-badge");
  const realtimeSyncText = document.getElementById("realtime-sync-text");

  // In-App Confirm Delete Modal Elements
  const confirmModal = document.getElementById("confirm-modal");
  const confirmModalTitle = document.getElementById("confirm-modal-title");
  const confirmModalDesc = document.getElementById("confirm-modal-desc");
  const confirmProceedBtn = document.getElementById("confirm-proceed-btn");
  const confirmCancelBtn = document.getElementById("confirm-cancel-btn");

  // Lead Workspace Drawer Modal Elements
  const leadWorkspaceModal = document.getElementById("lead-workspace-modal");
  const closeWorkspaceModalBtn = document.getElementById("close-workspace-modal-btn");
  const workspaceLeadTitle = document.getElementById("workspace-modal-title");
  const workspaceLeadSubtitle = document.getElementById("workspace-lead-subtitle");
  const workspaceQuickActions = document.getElementById("workspace-quick-actions");
  const workspaceOwnerInput = document.getElementById("workspace-owner-input");
  const workspaceTagsInput = document.getElementById("workspace-tags-input");
  const workspaceNotesInput = document.getElementById("workspace-notes-input");
  const workspaceSaveBtn = document.getElementById("workspace-save-btn");
  const workspaceSaveStatus = document.getElementById("workspace-save-status");
  const quickTagChips = document.querySelectorAll(".quick-tag-chip");
  const workspaceLinkedinInput = document.getElementById("workspace-linkedin-input");
  const workspaceLinkedinLink = document.getElementById("workspace-linkedin-link");

  // Selection & Active Filter Banner Elements
  const downloadCsvText = document.getElementById("download-csv-text");
  const selectAllLeadsCb = document.getElementById("select-all-leads-cb");
  const activeFilterBanner = document.getElementById("active-filter-banner");
  const filterBannerMsg = document.getElementById("filter-banner-msg");
  const resetFilterBtn = document.getElementById("reset-filter-btn");

  // Saved Search Tables Picker Elements
  const savedTablesBtn = document.getElementById("saved-tables-btn");
  const savedTablesMenu = document.getElementById("saved-tables-menu");
  const savedTablesList = document.getElementById("saved-tables-list");
  const savedTablesCount = document.getElementById("saved-tables-count");
  const activeTableBadge = document.getElementById("active-table-badge");

  // Add Lead & Delete Elements
  const navAddLeadBtn = document.getElementById("nav-add-lead-btn");
  const addLeadBtn = document.getElementById("add-lead-btn");
  const emptyAddLeadBtn = document.getElementById("empty-add-lead-btn");
  const emptyCreateTableBtn = document.getElementById("empty-create-table-btn");
  const createNewTableBtn = document.getElementById("create-new-table-btn");
  const deleteSelectedBtn = document.getElementById("delete-selected-btn");
  const deleteSelectedText = document.getElementById("delete-selected-text");
  const workspaceDeleteBtn = document.getElementById("workspace-delete-btn");

  // Add to Table Modal Elements
  const addToTableBtn = document.getElementById("add-to-table-btn");
  const addToTableText = document.getElementById("add-to-table-text");
  const addToTableModal = document.getElementById("add-to-table-modal");
  const addToTableForm = document.getElementById("add-to-table-form");
  const closeAddToTableModalBtn = document.getElementById("close-add-to-table-modal-btn");
  const cancelAddToTableBtn = document.getElementById("cancel-add-to-table-btn");
  const addToTableLeadSummary = document.getElementById("add-to-table-lead-summary");
  const addToTablePreview = document.getElementById("add-to-table-preview");
  const tabChooseExistingTable = document.getElementById("tab-choose-existing-table");
  const tabMakeNewTable = document.getElementById("tab-make-new-table");
  const sectionExistingTable = document.getElementById("section-existing-table");
  const sectionNewTable = document.getElementById("section-new-table");
  const selectExistingTable = document.getElementById("select-existing-table");
  const inputMakeNewTable = document.getElementById("input-make-new-table");
  const switchToDestinationTable = document.getElementById("switch-to-destination-table");
  const savedTablesDatalist = document.getElementById("saved-tables-datalist");
  let leadsToAddToTable = [];
  let isAddingToNewTable = false;

  // New Table Modal Elements
  const newTableModal = document.getElementById("new-table-modal");
  const newTableForm = document.getElementById("new-table-form");
  const newTableNameInput = document.getElementById("new-table-name-input");
  const closeNewTableModalBtn = document.getElementById("close-new-table-modal-btn");
  const cancelNewTableBtn = document.getElementById("cancel-new-table-btn");

  // Add Lead Modal Elements
  const addLeadModal = document.getElementById("add-lead-modal");
  const addLeadForm = document.getElementById("add-lead-form");
  const closeAddLeadModalBtn = document.getElementById("close-add-lead-modal-btn");
  const cancelAddLeadBtn = document.getElementById("cancel-add-lead-btn");
  const addLeadTableSelect = document.getElementById("add-lead-table-select");
  const addLeadNewTableContainer = document.getElementById("add-lead-new-table-container");
  const addLeadCustomTableInput = document.getElementById("add-lead-custom-table-input");
  const btnToggleNewTable = document.getElementById("btn-toggle-new-table");
  const btnCancelCustomTable = document.getElementById("btn-cancel-custom-table");
  const addLeadTableInput = document.getElementById("add-lead-table-input");
  const addLeadNameInput = document.getElementById("add-lead-name-input");
  const addLeadCategoryInput = document.getElementById("add-lead-category-input");
  const addLeadPhoneInput = document.getElementById("add-lead-phone-input");
  const addLeadEmailInput = document.getElementById("add-lead-email-input");
  const addLeadWebsiteInput = document.getElementById("add-lead-website-input");
  const addLeadLinkedinInput = document.getElementById("add-lead-linkedin-input");
  const addLeadAddressInput = document.getElementById("add-lead-address-input");
  const addLeadStatusButtons = document.querySelectorAll("#add-lead-status-selector .status-select-btn");
  const addLeadOwnerInput = document.getElementById("add-lead-owner-input");
  const addLeadTagsInput = document.getElementById("add-lead-tags-input");
  const addLeadRatingInput = document.getElementById("add-lead-rating-input");
  const addLeadReviewsInput = document.getElementById("add-lead-reviews-input");
  const addLeadNotesInput = document.getElementById("add-lead-notes-input");
  const addLeadSyncSupabase = document.getElementById("add-lead-sync-supabase");
  let activeNewLeadStatus = "New";

  // Supabase env & table elements
  const supabaseInfoEnv = document.getElementById("supabase-info-env");
  const supabaseTablePicker = document.querySelectorAll("#supabase-table-picker .pill-btn");

  // State
  let currentLeads = [];
  let currentQuery = "";
  let selectedMode = "places";
  let selectedCount = 30;
  let selectedStatusFilter = "all";
  let activeWorkspaceLead = null;
  let activeModalStatus = "New";
  let currentSupabaseTable = ""; // dynamically resolved from /api/supabase/status ('leads' on Vercel, 'leads_local' locally)
  let selectedLeadKeys = new Set();
  let savedSearchesList = [];

  // Detect if opened via file:// protocol directly
  if (window.location.protocol === "file:") {
    const banner = document.createElement("div");
    banner.style.cssText = "background: rgba(239, 68, 68, 0.15); color: #fca5a5; border: 1px solid rgba(239, 68, 68, 0.4); padding: 0.85rem 1rem; border-radius: 8px; font-size: 0.82rem; margin-bottom: 1.5rem; line-height: 1.5;";
    banner.innerHTML = `
      <strong>⚠️ Local Setup Notice:</strong> You opened this file directly from your disk (<code>file://</code>). 
      Browsers block all API requests on file:// URLs for security (CORS).<br>
      <strong>To run locally:</strong> Open your terminal, run <code>python server.py</code>, and open 
      <a href="http://localhost:5050" style="color: #38bdf8; text-decoration: underline; font-weight: 600;">http://localhost:5050</a>!
    `;
    const main = document.querySelector(".main-content");
    if (main) main.prepend(banner);
  }

  // Clear query button
  clearBtn.addEventListener("click", () => {
    queryInput.value = "";
    queryInput.focus();
  });

  // Esc key clears input
  queryInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      queryInput.value = "";
    }
  });

  // Preset queries
  document.querySelectorAll(".preset-link").forEach((btn) => {
    btn.addEventListener("click", () => {
      queryInput.value = btn.dataset.query;
      queryInput.focus();
    });
  });

  // Mode pill buttons
  document.querySelectorAll("#mode-group .pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#mode-group .pill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedMode = btn.dataset.mode;
    });
  });

  // Limit pill buttons & custom limit input
  const customCountInput = document.getElementById("custom-count-input");
  document.querySelectorAll("#count-group .pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#count-group .pill-btn").forEach((b) => b.classList.remove("active"));
      if (customCountInput) {
        customCountInput.value = "";
        customCountInput.classList.remove("active");
      }
      btn.classList.add("active");
      selectedCount = parseInt(btn.dataset.count, 10);
    });
  });

  if (customCountInput) {
    customCountInput.addEventListener("input", () => {
      const val = parseInt(customCountInput.value, 10);
      if (val && val > 0) {
        document.querySelectorAll("#count-group .pill-btn").forEach((b) => b.classList.remove("active"));
        customCountInput.classList.add("active");
        selectedCount = val;
      }
    });
  }

  // View switcher (Table / Cards) with immediate rendering and persistent state
  function setView(view) {
    const isTable = view === "table";

    // Update desktop view switcher active states
    if (viewTableBtn) viewTableBtn.classList.toggle("active", isTable);
    if (viewCardsBtn) viewCardsBtn.classList.toggle("active", !isTable);

    // Update Hub Modal view switcher active states
    if (hubSwitchTableBtn) hubSwitchTableBtn.classList.toggle("active", isTable);
    if (hubSwitchCardsBtn) hubSwitchCardsBtn.classList.toggle("active", !isTable);

    // Update mobile dock buttons active states
    if (mobileDockTableBtn) mobileDockTableBtn.classList.toggle("active", isTable);
    if (mobileDockCardsBtn) mobileDockCardsBtn.classList.toggle("active", !isTable);
    if (mobileDockTableHubBtn) mobileDockTableHubBtn.classList.toggle("table-active", isTable);

    if (isTable) {
      if (tableWrapper) tableWrapper.classList.remove("hidden");
      if (cardsContainer) cardsContainer.classList.add("hidden");
      if (mobileDockViewText) mobileDockViewText.textContent = "Cards";
      if (mobileDockViewIcon) mobileDockViewIcon.textContent = "🗂️";
      if (mobileDockViewBtn) {
        mobileDockViewBtn.classList.add("table-active");
        mobileDockViewBtn.title = "Currently in Table View. Tap to switch to Cards View";
      }
    } else {
      if (cardsContainer) cardsContainer.classList.remove("hidden");
      if (tableWrapper) tableWrapper.classList.add("hidden");
      if (mobileDockViewText) mobileDockViewText.textContent = "Table";
      if (mobileDockViewIcon) mobileDockViewIcon.textContent = "📋";
      if (mobileDockViewBtn) {
        mobileDockViewBtn.classList.remove("table-active");
        mobileDockViewBtn.title = "Currently in Cards View. Tap to switch to Table View";
      }
    }

    try {
      localStorage.setItem("places_active_view", isTable ? "table" : "cards");
    } catch (e) {}

    // Immediately render the view records if leads exist
    if (currentLeads && currentLeads.length > 0) {
      if (resultsPanel) resultsPanel.classList.remove("hidden");
      if (emptyState) emptyState.classList.add("hidden");
      const displayed = getDisplayedLeads();
      if (isTable) {
        renderTable(displayed);
      } else {
        renderCards(displayed);
      }
    }
  }

  if (viewTableBtn) {
    viewTableBtn.addEventListener("click", () => {
      setView("table");
      if (tableWrapper && currentLeads && currentLeads.length > 0) {
        tableWrapper.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }

  if (viewCardsBtn) {
    viewCardsBtn.addEventListener("click", () => {
      setView("cards");
      if (cardsContainer && currentLeads && currentLeads.length > 0) {
        cardsContainer.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }

  if (mobileDockTableBtn) {
    mobileDockTableBtn.addEventListener("click", () => {
      setView("table");
      if (tableWrapper && currentLeads && currentLeads.length > 0) {
        tableWrapper.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else if (!currentLeads || currentLeads.length === 0) {
        toggleSavedTablesMenu(true);
      }
    });
  }

  if (mobileDockCardsBtn) {
    mobileDockCardsBtn.addEventListener("click", () => {
      setView("cards");
      if (cardsContainer && currentLeads && currentLeads.length > 0) {
        cardsContainer.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else if (!currentLeads || currentLeads.length === 0) {
        toggleSavedTablesMenu(true);
      }
    });
  }

  if (mobileDockViewBtn) {
    mobileDockViewBtn.addEventListener("click", () => {
      const isTable = viewTableBtn && viewTableBtn.classList.contains("active");
      setView(isTable ? "cards" : "table");
    });
  }

  // Restore preferred view or default to cards on mobile
  // Phones always start in cards: the table cannot fit a phone screen, whatever was chosen on desktop.
  const storedView = localStorage.getItem("places_active_view");
  if (window.innerWidth <= 768) {
    setView("cards");
  } else if (storedView) {
    setView(storedView);
  } else {
    setView("table");
  }

  // Toast notification
  // Toasts stay long enough to read (about 1s per 15 characters, 3-10s) and close on click.
  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    const ms = Math.min(10000, Math.max(3000, String(msg).length * 65));
    toastTimer = setTimeout(() => toast.classList.add("hidden"), ms);
  }
  if (toast) {
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.title = "Click to dismiss";
    toast.style.cursor = "pointer";
    toast.addEventListener("click", () => { clearTimeout(toastTimer); toast.classList.add("hidden"); });
  }

  // Generic In-App Confirmation Dialog (Eliminates browser window.confirm blocking)
  function showConfirmDialog({ title, message, confirmText = "Delete Permanently" }) {
    return new Promise((resolve) => {
      if (!confirmModal || !confirmProceedBtn || !confirmCancelBtn) {
        resolve(window.confirm(message));
        return;
      }
      if (confirmModalTitle) confirmModalTitle.textContent = title;
      if (confirmModalDesc) confirmModalDesc.textContent = message;
      if (confirmProceedBtn) confirmProceedBtn.textContent = confirmText;

      confirmModal.classList.remove("hidden");

      const handleProceed = () => {
        cleanup();
        resolve(true);
      };

      const handleCancel = () => {
        cleanup();
        resolve(false);
      };

      const handleOverlayClick = (e) => {
        if (e.target === confirmModal) {
          cleanup();
          resolve(false);
        }
      };

      const handleKeyDown = (e) => {
        if (e.key === "Escape") {
          cleanup();
          resolve(false);
        }
      };

      function cleanup() {
        confirmModal.classList.add("hidden");
        confirmProceedBtn.removeEventListener("click", handleProceed);
        confirmCancelBtn.removeEventListener("click", handleCancel);
        confirmModal.removeEventListener("click", handleOverlayClick);
        document.removeEventListener("keydown", handleKeyDown);
      }

      confirmProceedBtn.addEventListener("click", handleProceed, { once: true });
      confirmCancelBtn.addEventListener("click", handleCancel, { once: true });
      confirmModal.addEventListener("click", handleOverlayClick);
      document.addEventListener("keydown", handleKeyDown);
    });
  }

  // Realtime Sync Status Indicator (Header pill)
  // Header badge: reflects the REAL database state (connection check + last save result)
  const SYNC_STATES = {
    checking:  ["checking", "Checking DB…", "Checking the database connection"],
    connected: ["saved", "DB connected", "Database reachable"],
    saving:    ["saving", "Saving...", "Saving to the database"],
    synced:    ["saved", "Saved", "Last change was saved to the database"],
    unsaved:   ["warn", "Not saved", "Some changes are only on this screen. Click Save to DB to keep them."],
    error:     ["error", "Save failed", "The last save did not reach the database"],
    offline:   ["error", "DB offline", "Cannot reach the database (paused project, wrong keys or no internet). Nothing will be saved."],
  };
  let dbOnline = null;
  function setRealtimeSyncStatus(status) {
    if (!realtimeSyncBadge || !realtimeSyncText) return;
    if (dbOnline === false && ["synced", "connected", "unsaved"].includes(status)) status = "offline";
    const [cls, text, title] = SYNC_STATES[status] || SYNC_STATES.connected;
    realtimeSyncBadge.className = `realtime-sync-badge ${cls}`;
    realtimeSyncText.textContent = text;
    realtimeSyncBadge.title = title;
  }

  // Persist Current View & Leads to LocalStorage (Ensures Refresh F5 never loses places)
  function saveActiveStateToStorage() {
    try {
      if (currentLeads && currentLeads.length > 0) {
        localStorage.setItem("places_cached_leads", JSON.stringify(currentLeads));
        localStorage.setItem("places_active_query", currentQuery || "");
        localStorage.setItem("places_active_table", currentSupabaseTable || "");
        localStorage.setItem("places_active_view", (viewTableBtn && viewTableBtn.classList.contains("active")) ? "table" : "cards");
        localStorage.setItem("places_active_filter", selectedStatusFilter || "all");
      } else {
        localStorage.removeItem("places_cached_leads");
      }
    } catch (e) {
      console.warn("Could not save to localStorage:", e);
    }
  }

  function clearActiveStateFromStorage() {
    try {
      localStorage.removeItem("places_cached_leads");
      localStorage.removeItem("places_active_query");
      localStorage.removeItem("places_active_filter");
    } catch (e) {
      console.warn("Could not clear localStorage:", e);
    }
  }

  // Unified Save Current Places / Edits directly to Supabase
  async function saveCurrentLeadsToSupabase() {
    const leadsToSave = getSelectedOrFilteredLeads();
    if (!leadsToSave || leadsToSave.length === 0) {
      showToast("No places match current selection or filter to save.");
      return;
    }

    const count = leadsToSave.length;
    const targetQuery = currentQuery || "General Places";
    const targetTable = currentSupabaseTable || "leads_local";

    setRealtimeSyncStatus("saving");

    if (navSaveBtn) {
      navSaveBtn.disabled = true;
      if (navSaveBtnText) navSaveBtnText.textContent = `Saving (${count})...`;
    }
    if (saveSupabaseBtn) {
      saveSupabaseBtn.disabled = true;
      if (saveSupabaseText) saveSupabaseText.textContent = `Saving...`;
    }
    if (mobileDockSyncText) mobileDockSyncText.textContent = "Saving...";

    try {
      const res = await fetch("/api/supabase/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leads: leadsToSave,
          query: targetQuery,
          table: targetTable,
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        showToast(`⚡ Saved ${result.count} places to '${result.table}'!`);
        setRealtimeSyncStatus("synced");

        if (navSaveBtn) {
          navSaveBtn.classList.add("saved-success");
          if (navSaveBtnText) navSaveBtnText.textContent = `✓ Saved (${result.count})!`;
          setTimeout(() => {
            navSaveBtn.classList.remove("saved-success");
            if (navSaveBtnText) navSaveBtnText.textContent = "Save to DB";
          }, 2800);
        }

        saveActiveStateToStorage();
        checkSupabaseStatus(false, currentSupabaseTable);
        fetchSavedSearches();
      } else if (result.needs_schema) {
        showToast(`⚠️ Table '${targetTable}' not found in Supabase. Please run the SQL schema.`);
        openSupabaseModal();
      } else if (!result.configured) {
        showToast("⚠️ Supabase not configured in .env. Click Supabase to set up.");
        openSupabaseModal();
      } else {
        setRealtimeSyncStatus("error");
        showToast(`Supabase save error: ${result.error || "Unknown error"}`);
      }
      if (!(res.ok && result.success)) setRealtimeSyncStatus("error");
    } catch (err) {
      setRealtimeSyncStatus("error");
      showToast(`Network error: ${err.message}`);
    } finally {
      if (navSaveBtn) navSaveBtn.disabled = false;
      if (saveSupabaseBtn) saveSupabaseBtn.disabled = false;
      if (mobileDockSyncText) mobileDockSyncText.textContent = "Save DB";
      updateSelectionAndFilterUI();
    }
  }

  if (navSaveBtn) navSaveBtn.addEventListener("click", saveCurrentLeadsToSupabase);
  if (mobileDockSyncBtn) mobileDockSyncBtn.addEventListener("click", saveCurrentLeadsToSupabase);

  // Dedicated "Custom Lead" Button in dock (creates brand new lead)
  if (mobileDockCustomLeadBtn) {
    mobileDockCustomLeadBtn.addEventListener("click", () => openAddLeadModal());
  }
  if (mobileDockAddBtn) {
    mobileDockAddBtn.addEventListener("click", () => openAddLeadModal());
  }

  // Dynamic "Add to Table" Button in dock (assigns selected leads to table)
  if (mobileDockAddTableBtn) {
    mobileDockAddTableBtn.addEventListener("click", () => {
      const selected = getSelectedLeads();
      if (selected.length > 0) {
        openAddToTableModal(selected);
      } else {
        showToast("Please select at least one lead first.");
      }
    });
  }

  // Single "Table" Button in dock: Opens Table & Views Hub popup
  if (mobileDockTableHubBtn) {
    mobileDockTableHubBtn.addEventListener("click", () => {
      openTableHubModal();
    });
  }
  if (mobileDockTablesBtn) {
    mobileDockTablesBtn.addEventListener("click", () => openTableHubModal());
  }
  if (mobileDockTableBtn) {
    mobileDockTableBtn.addEventListener("click", () => openTableHubModal());
  }

  // Rating filter segmented control (Any / Under < / Over ≥ / Custom threshold)
  let selectedRatingMode = "any";
  const ratingCustomInput = document.getElementById("rating-custom-input");

  document.querySelectorAll("#rating-filter-group .pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#rating-filter-group .pill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedRatingMode = btn.dataset.ratingMode;

      if (ratingCustomInput) {
        if (selectedRatingMode === "under") {
          ratingCustomInput.style.display = "inline-block";
          if (!ratingCustomInput.value || parseFloat(ratingCustomInput.value) <= 0 || parseFloat(ratingCustomInput.value) > 4.5) {
            ratingCustomInput.value = "4.0";
          }
          ratingCustomInput.placeholder = "4.0";
          ratingCustomInput.focus();
        } else if (selectedRatingMode === "over") {
          ratingCustomInput.style.display = "inline-block";
          if (!ratingCustomInput.value || parseFloat(ratingCustomInput.value) < 4.0) {
            ratingCustomInput.value = "4.5";
          }
          ratingCustomInput.placeholder = "4.5";
          ratingCustomInput.focus();
        } else {
          ratingCustomInput.style.display = "none";
        }
      }
    });
  });

  // Global Expand / Collapse State
  let isGlobalExpanded = false;
  const toggleExpandAllBtn = document.getElementById("toggle-expand-all-btn");
  const expandAllIcon = document.getElementById("expand-all-icon");
  const expandAllText = document.getElementById("expand-all-text");

  if (toggleExpandAllBtn) {
    toggleExpandAllBtn.addEventListener("click", () => {
      isGlobalExpanded = !isGlobalExpanded;
      if (expandAllIcon) expandAllIcon.textContent = isGlobalExpanded ? "⤡" : "⤢";
      if (expandAllText) expandAllText.textContent = isGlobalExpanded ? "Collapse All" : "Expand All";

      document.querySelectorAll(".expandable-content").forEach((el) => {
        if (isGlobalExpanded) {
          el.classList.remove("collapsed");
          el.classList.add("expanded");
        } else {
          el.classList.remove("expanded");
          el.classList.add("collapsed");
        }
      });

      document.querySelectorAll(".expand-toggle-btn").forEach((btn) => {
        btn.textContent = isGlobalExpanded ? "Less ▴" : "More ▾";
      });
    });
  }

  // Handle Form Submission
  searchForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const query = queryInput.value.trim();
    if (!query) return;
    currentQuery = query;

    if (window.location.protocol === "file:") {
      showToast("Blocked by browser on file://. Run 'python server.py' & open http://localhost:5050");
      return;
    }

    let minRating = 0.0;
    let maxRating = 0.0;
    const rVal = parseFloat(ratingCustomInput?.value || "0.0") || 0.0;

    if (selectedRatingMode === "under") {
      maxRating = rVal > 0 ? rVal : 4.0;
    } else if (selectedRatingMode === "over") {
      minRating = rVal > 0 ? rVal : 4.5;
    }

    // Update UI for loading state
    submitBtn.disabled = true;
    btnSpinner.style.display = "inline-block";
    btnText.textContent = "Scanning...";

    statusBar.classList.remove("hidden");
    let filterMsg = "";
    if (selectedRatingMode === "under") filterMsg = ` (Rating < ${maxRating})`;
    else if (selectedRatingMode === "over") filterMsg = ` (Rating ≥ ${minRating})`;

    statusMessage.textContent = `Searching ${selectedMode === 'places' ? 'Google Places / Maps' : 'live web'} for "${query}"${filterMsg}...`;
    statusCount.textContent = `Targeting ${selectedCount}`;

    emptyState.classList.add("hidden");

    // Timeout controller (120 seconds)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000);

    try {
      const autoSave = autoSyncSupabaseInput ? autoSyncSupabaseInput.checked : false;
      const getUrl = `/api/scrape?q=${encodeURIComponent(query)}&n=${selectedCount}&mode=${selectedMode}&min_rating=${minRating}&max_rating=${maxRating}&auto_save_supabase=${autoSave}`;
      let response;
      try {
        response = await fetch("/api/scrape", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query,
            count: selectedCount,
            mode: selectedMode,
            min_rating: minRating,
            max_rating: maxRating,
            auto_save_supabase: autoSave,
          }),
          signal: controller.signal,
        });
      } catch (postErr) {
        if (postErr.name === "AbortError") throw new Error("Request timed out after 120 seconds");
        // Fallback retry with GET
        response = await fetch(getUrl, { signal: controller.signal });
      }

      if ([404, 405, 501].includes(response.status)) {
        response = await fetch(getUrl, { signal: controller.signal });
      }

      const isJson = (response.headers.get("content-type") || "").includes("application/json");
      if (!response.ok || !isJson) {
        if ([404, 405, 501].includes(response.status) || !isJson) {
          throw new Error("Backend server not responding. Please make sure `python server.py` is running on port 5050");
        }
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      currentLeads = data.leads || [];

      renderResults(currentLeads);
      saveActiveStateToStorage();
      if (data.supabase_synced) {
        showToast(`Extracted ${currentLeads.length} places (auto-synced to Supabase)`);
        checkSupabaseStatus();
      } else {
        setRealtimeSyncStatus("unsaved");
        showToast(`Extracted ${currentLeads.length} places in exact rank order (not saved yet: click Save to DB)`);
      }
    } catch (err) {
      console.error("Search error:", err);
      const msg = err.name === "AbortError"
        ? "Request timed out. Please try again with a lower limit."
        : (err instanceof TypeError
            ? "Could not reach local server. Start it with `python server.py` and open http://localhost:5050"
            : err.message);
      showToast(`Error: ${msg}`);
      if (currentLeads.length === 0) {
        emptyState.classList.remove("hidden");
      }
    } finally {
      clearTimeout(timeoutId);
      statusBar.classList.add("hidden");
      submitBtn.disabled = false;
      btnSpinner.style.display = "none";
      btnText.textContent = "Extract";
    }
  });

  // Helper to ensure all workspace fields exist on every lead object
  function ensureWorkspaceFields(lead) {
    if (!lead.lead_status) lead.lead_status = "New";
    if (lead.notes === undefined || lead.notes === null) lead.notes = "";
    if (lead.tags === undefined || lead.tags === null) lead.tags = "";
    if (lead.owner === undefined || lead.owner === null) lead.owner = "";
    if (!lead.identity_key) {
      if (lead.website) {
        try {
          const u = new URL(lead.website.startsWith("http") ? lead.website : "http://" + lead.website);
          lead.identity_key = "domain:" + u.hostname.replace(/^www\./, "").toLowerCase();
        } catch (e) {
          lead.identity_key = "lead:" + (lead.business_name || "unknown").toLowerCase().replace(/\W+/g, "");
        }
      } else if (lead.phone) {
        lead.identity_key = "phone:" + lead.phone.replace(/\D/g, "");
      } else {
        lead.identity_key = "name:" + (lead.business_name || "unknown").toLowerCase().replace(/\W+/g, "");
      }
    }
  }

  // Update pipeline counts across all categories
  function updatePipelineCounters() {
    const counts = { all: currentLeads.length, New: 0, Reviewed: 0, Contacted: 0, Qualified: 0, Rejected: 0, "Do not contact": 0 };
    currentLeads.forEach((lead) => {
      ensureWorkspaceFields(lead);
      const s = lead.lead_status || "New";
      if (counts[s] !== undefined) {
        counts[s]++;
      } else {
        counts.New++;
      }
    });

    if (countStatusAll) countStatusAll.textContent = counts.all;
    if (countStatusNew) countStatusNew.textContent = counts.New;
    if (countStatusReviewed) countStatusReviewed.textContent = counts.Reviewed;
    if (countStatusContacted) countStatusContacted.textContent = counts.Contacted;
    if (countStatusQualified) countStatusQualified.textContent = counts.Qualified;
    if (countStatusRejected) countStatusRejected.textContent = counts.Rejected;
    if (countStatusDnc) countStatusDnc.textContent = counts["Do not contact"];
  }

  const TRAI_TIP = "Only call or WhatsApp people who gave you their number for this. Cold calls and WhatsApp to scraped numbers break TRAI rules in India.";

  // AEO prospect score cell: strong business + weak AI readiness + reachable (see aeo_check.py)
  function prospectCellHtml(lead, labelled = false) {
    const has = (v) => v !== undefined && v !== null && v !== "";
    const aeo = lead.aeo_score;
    // Leads saved before the AEO check existed come back with prospect_score 0 and no AEO data: show "not checked".
    const checked = has(aeo) || !!lead.aeo_checked_at || !!(lead.aeo_top_issue || "").trim();
    const p = checked ? lead.prospect_score : undefined;
    const tip = [
      lead.prospect_reason ? `Why: ${lead.prospect_reason}` : "",
      has(aeo) ? `AEO quick check: ${aeo}/100 (${lead.aeo_grade || "-"})` : "",
      lead.aeo_top_issue ? `Top issue: ${lead.aeo_top_issue}` : "",
      lead.aeo_issues ? `Other issues: ${lead.aeo_issues}` : "",
    ].filter(Boolean).join("\n") || "Not checked yet";
    const tier = !has(p) ? "none" : p >= 60 ? "hot" : p >= 40 ? "warm" : "cold";
    const sub = has(aeo) ? `AEO ${aeo}` : (lead.aeo_top_issue ? "AEO n/a" : "");
    const value = has(p) ? escapeHtml(String(p)) : "–";
    if (labelled) {
      return `<span class="prospect-badge ${tier} labelled" title="${escapeHtml(tip)}">Prospect ${value}</span>` +
        (sub ? `<span class="aeo-mini inline" title="${escapeHtml(tip)}">${escapeHtml(sub)}</span>` : "");
    }
    return `<span class="prospect-badge ${tier}" title="${escapeHtml(tip)}">${value}</span>` +
      (sub ? `<div class="aeo-mini" title="${escapeHtml(tip)}">${escapeHtml(sub)}</div>` : "");
  }


  // ===================== Outreach pipeline: AEO report, email drafts, AEO checks =====================
  // Everything stays in this app + Supabase: find -> check AEO -> draft email -> send yourself -> mark contacted.
  const ENGINE_BY_BOT = {
    "OAI-SearchBot": "ChatGPT", "ChatGPT-User": "ChatGPT", "PerplexityBot": "Perplexity", "Perplexity-User": "Perplexity",
    "Claude-SearchBot": "Claude", "Claude-User": "Claude", "Googlebot": "Google's AI answers", "Bingbot": "Microsoft Copilot",
  };
  const EMAIL_BANNED = ["hope this finds you", "just following up", "checking in", "reaching out", "touching base",
    "i'd love to", "picture this", "imagine if", "what if i told you", "in today's", "game-changer", "game changer",
    "revolutionary", "cutting-edge", "quick question", "no pressure", "let me know if you're interested",
    "right person", "worth a quick", "just wanted to"];

  // "Dr. Chandrashekhar skin and hair transplant clinic" -> "Dr. Chandrashekhar"; "SmileScape dental/best..." -> "SmileScape dental"
  function shortBizName(lead) {
    // Cut at separators: " | ", " - ", " -Best", "(", "/", ","  e.g. "Shree Real Estate(Showrooms" -> "Shree Real Estate"
    const raw = (lead.business_name || "your business").split(/\s+[|–—:-]\s+|\s*\|\s*|\s[-–—](?=\S)|\s*\(|\/|,/)[0].trim();
    const words = raw.split(/\s+/).filter(Boolean);
    if (words.length <= 4) return raw || "your business";
    // Longer names: keep the leading run of capitalised words (the actual name), at most 4.
    const picked = [];
    for (const w of words) {
      if (picked.length >= 4) break;
      if (picked.length && !/^[A-Z0-9&]/.test(w)) break;
      picked.push(w);
    }
    while (picked.length > 1 && /^(and|&|of|the|in|for|at)$/i.test(picked[picked.length - 1])) picked.pop();
    return picked.join(" ") || words.slice(0, 3).join(" ");
  }
  function searchPhrase(lead) {
    const kw = (lead.keyword || currentQuery || "").trim().replace(/^(the\s+)?(best|top)\s+/i, "").toLowerCase();
    return kw && kw !== "saved places" ? kw : (lead.category || "businesses like yours").toLowerCase();
  }
  // "instagram.com" -> "an Instagram", "facebook.com" -> "a Facebook", "justdial.com" -> "a Justdial"
  function listingLabel(host) {
    const known = { facebook: "Facebook", instagram: "Instagram", linkedin: "LinkedIn", youtube: "YouTube", justdial: "Justdial",
      practo: "Practo", lybrate: "Lybrate", sulekha: "Sulekha", indiamart: "IndiaMART", zomato: "Zomato", swiggy: "Swiggy",
      google: "Google", business: "Google Business Profile", linktr: "Linktree", x: "X", twitter: "X" };
    const key = String(host).toLowerCase().replace(/^www\./, "").replace(/\.(com|in|me|ee|site)$/, "");
    const name = known[key] || key.charAt(0).toUpperCase() + key.slice(1);
    return (/^[AEIOU]/i.test(name) ? "an " : "a ") + name;
  }
  function joinList(items) {
    return items.length <= 1 ? (items[0] || "") : items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
  }
  function senderInfo() {
    let name = "", company = "";
    try { name = localStorage.getItem("aeo_sender_name") || ""; company = localStorage.getItem("aeo_sender_company") || ""; } catch (_) {}
    return { name, company };
  }

  // Picks the opening line from the lead's REAL AEO finding. Only states what the check found.
  function buildEmailDraft(lead) {
    const issues = `${lead.aeo_top_issue || ""}; ${lead.aeo_issues || ""}`;
    const biz = shortBizName(lead);
    const kw = searchPhrase(lead);
    const checked = !!lead.aeo_checked_at || (lead.aeo_score !== undefined && lead.aeo_score !== null && lead.aeo_score !== "");
    const reviews = parseInt(String(lead.review_count || "").replace(/\D/g, ""), 10) || 0;
    const rating = parseFloat(lead.review_rating || "0") || 0;
    const shortName = biz.toLowerCase().split(/\s+/).slice(0, 2).join(" ");
    let type, subject, body, note = "";

    const bots = (issues.match(/robots\.txt blocks AI search bots: ([^;]+)/i) || [])[1];
    if (bots) {
      const names = bots.split(/,\s*/).map((b) => b.trim()).filter(Boolean);
      const shown = names.filter((n) => /SearchBot|PerplexityBot|Googlebot/.test(n)).slice(0, 2);
      const botList = shown.length ? shown : names.slice(0, 2);
      const engines = [...new Set(botList.map((b) => ENGINE_BY_BOT[b] || b))];
      type = "bots";
      subject = `${shortName} and chatgpt`;
      body = `${biz}'s robots.txt blocks ${joinList(botList)}, the crawler${botList.length > 1 ? "s" : ""} ${joinList(engines)} ${engines.length > 1 ? "use" : "uses"} to read pages before citing them. So when someone asks for the best ${kw}, your own site can't be one of the sources. Want the one page summary of what else the check found?`;
    } else if (/^No (own )?website/i.test(lead.aeo_top_issue || "")) {
      const listing = ((lead.aeo_top_issue || "").match(/on ([a-z0-9.-]+)\)/i) || [])[1];
      type = "no_website";
      subject = `${shortName} website`;
      body = `${biz} has ${reviews >= 50 && rating >= 4.3 ? "strong reviews but " : ""}no website of its own${listing ? `, only ${listingLabel(listing)} page` : ""}. When someone asks ChatGPT for the best ${kw}, AI tools build the answer from pages they can read. Want a quick look at what that means for ${biz}?`;
    } else if (/nearly empty without JavaScript|Only \d+ words visible without JavaScript/i.test(issues)) {
      type = "javascript";
      subject = `${shortName} without javascript`;
      body = `With JavaScript turned off, ${biz}'s homepage shows almost no text. Many AI crawlers don't run JavaScript, so when ChatGPT or Perplexity look for the best ${kw}, they see a nearly empty page. Want the one page summary of what the check found?`;
    } else if (/No Schema\.org structured data|No business identity markup/i.test(issues)) {
      type = "schema";
      subject = `${shortName} schema`;
      body = `${biz}'s homepage has no business markup, so nothing in the code tells AI tools who you are, where you are or what you offer. They work from page text alone when they pick the best ${kw}. Want the one page summary of what else the check found?`;
    } else if (/form fields have no label/i.test(issues)) {
      type = "forms";
      subject = `${shortName} enquiry form`;
      body = `The form fields on ${biz}'s homepage have no labels. AI browser agents that enquire or book for a customer rely on those labels to know which box is which. Want the one page summary of what else the check found?`;
    } else {
      type = "ai_answer";
      subject = "chatgpt shortlist";
      body = `When I asked ChatGPT for the best ${kw}, ${biz} wasn't in the answer, but [VERIFY: competitor 1] and [VERIFY: competitor 2] were. Want to see what the check found on your site that could explain it?`;
      note = checked
        ? "The site is technically solid, so this email uses the AI answer check. Only send it after you've asked ChatGPT yourself and they really were missing. Fill in the real competitors."
        : "This lead hasn't had an AEO check yet. Click \"Check AEO\" first for a more specific opening line, or verify this one yourself before sending.";
    }
    return { type, subject, body, note };
  }

  function lintEmailBody(text) {
    const issues = [];
    const words = (text.match(/\b[\w'’]+\b/g) || []).length;
    if (words > 60) issues.push(`too long: ${words} words (max 60)`);
    if (/[–—]| - /.test(text)) issues.push("dash between words");
    if (text.includes("!")) issues.push("exclamation mark");
    const q = (text.match(/\?/g) || []).length;
    if (q > 1) issues.push(`${q} questions (max 1)`);
    if (/^\s*(i|we)\b/i.test(text)) issues.push("starts with I/We");
    const low = text.toLowerCase();
    EMAIL_BANNED.forEach((b) => { if (low.includes(b)) issues.push(`banned phrase: "${b}"`); });
    return { words, issues };
  }

  function closeEmailDraft() {
    const el = document.getElementById("draft-backdrop");
    if (el) el.remove();
  }

  function openEmailDraft(lead) {
    if ((lead.lead_status || "") === "Do not contact") {
      showToast(`${lead.business_name || "This lead"} is marked Do not contact. No email drafted.`);
      return;
    }
    closeEmailDraft();
    const draft = buildEmailDraft(lead);
    const sender = senderInfo();
    const to = (lead.email || "").split(";")[0].trim();
    const greeting = "Hi [First name],";
    const signature = `${sender.name || "[Your name]"}\n${sender.company || "[Your company]"}`;
    const full = `${greeting}\n\n${draft.body}\n\n${signature}`;

    const wrap = document.createElement("div");
    wrap.id = "draft-backdrop";
    wrap.className = "draft-backdrop";
    wrap.innerHTML = `
      <div class="draft-card" role="dialog" aria-modal="true" aria-labelledby="draft-title">
        <div class="draft-head">
          <h3 id="draft-title">Draft email: ${escapeHtml(lead.business_name || "")}</h3>
          <button type="button" class="draft-close" aria-label="Close">✕</button>
        </div>
        ${draft.note ? `<div class="draft-note warn">${escapeHtml(draft.note)}</div>` : ""}
        <div class="draft-row"><span class="draft-label">To</span>${to
          ? `<span class="draft-to">${escapeHtml(to)}</span>`
          : `<span class="draft-to muted">No email found${lead.contact_page ? ` · <a href="${escapeHtml(lead.contact_page)}" target="_blank" rel="noopener">contact page</a>` : ""}. Copy the text and use their contact form.</span>`}</div>
        <div class="draft-grid">
          <label>Your name<input type="text" id="draft-sender-name" value="${escapeHtml(sender.name)}" placeholder="Your name" autocomplete="name"></label>
          <label>Your company<input type="text" id="draft-sender-company" value="${escapeHtml(sender.company)}" placeholder="Your company" autocomplete="organization"></label>
        </div>
        <label class="draft-block">Subject<input type="text" id="draft-subject" value="${escapeHtml(draft.subject)}"></label>
        <label class="draft-block">Email<textarea id="draft-body" rows="10">${escapeHtml(full)}</textarea></label>
        <div class="draft-lint" id="draft-lint" aria-live="polite"></div>
        <div class="draft-actions">
          <button type="button" class="secondary-btn" id="draft-copy">Copy email</button>
          <button type="button" class="secondary-btn" id="draft-mailto" ${to ? "" : "disabled"}>Open in email app</button>
          <button type="button" class="primary-btn" id="draft-mark">Mark as contacted</button>
        </div>
        <p class="draft-foot">Nothing is sent automatically. Review it, replace anything in [brackets], then send it from your own email. Only state what's true.</p>
      </div>`;
    document.body.appendChild(wrap);

    const $ = (sel) => wrap.querySelector(sel);
    const bodyEl = $("#draft-body"), subjEl = $("#draft-subject"), lintEl = $("#draft-lint");
    const nameEl = $("#draft-sender-name"), compEl = $("#draft-sender-company");

    const coreText = () => {
      // The message itself, without the greeting line and the 2-line signature, is what gets checked.
      const lines = bodyEl.value.split("\n");
      return lines.slice(1, Math.max(1, lines.length - 2)).join("\n").trim();
    };
    const refreshLint = () => {
      const { words, issues } = lintEmailBody(coreText());
      const placeholders = (bodyEl.value + " " + subjEl.value).match(/\[[^\]]+\]/g) || [];
      const parts = [];
      parts.push(issues.length ? `<span class="lint-bad">✗ ${escapeHtml(issues.join(" · "))}</span>` : `<span class="lint-ok">✓ Passes outreach rules</span>`);
      parts.push(`<span class="muted">${words} words</span>`);
      if (placeholders.length) parts.push(`<span class="lint-warn">Replace before sending: ${escapeHtml([...new Set(placeholders)].join(", "))}</span>`);
      lintEl.innerHTML = parts.join(" · ");
    };
    const applySender = () => {
      try { localStorage.setItem("aeo_sender_name", nameEl.value.trim()); localStorage.setItem("aeo_sender_company", compEl.value.trim()); } catch (_) {}
      const lines = bodyEl.value.split("\n");
      if (lines.length >= 2) {
        lines[lines.length - 2] = nameEl.value.trim() || "[Your name]";
        lines[lines.length - 1] = compEl.value.trim() || "[Your company]";
        bodyEl.value = lines.join("\n");
      }
      refreshLint();
    };
    bodyEl.addEventListener("input", refreshLint);
    subjEl.addEventListener("input", refreshLint);
    nameEl.addEventListener("input", applySender);
    compEl.addEventListener("input", applySender);
    refreshLint();

    $(".draft-close").addEventListener("click", closeEmailDraft);
    wrap.addEventListener("click", (e) => { if (e.target === wrap) closeEmailDraft(); });
    wrap.addEventListener("keydown", (e) => { if (e.key === "Escape") closeEmailDraft(); });
    $("#draft-copy").addEventListener("click", () => {
      navigator.clipboard.writeText(`Subject: ${subjEl.value}\n\n${bodyEl.value}`).then(() => showToast("Email copied. Paste it into your email app."));
    });
    $("#draft-mailto").addEventListener("click", () => {
      if (!to) return;
      if (/\[[^\]]+\]/.test(bodyEl.value + subjEl.value)) {
        showToast("Replace everything in [brackets] first, e.g. [First name].");
        return;
      }
      window.location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subjEl.value)}&body=${encodeURIComponent(bodyEl.value)}`;
    });
    $("#draft-mark").addEventListener("click", async () => {
      const stamp = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
      const note = `Emailed ${stamp}: "${subjEl.value}"`;
      const notes = lead.notes ? `${lead.notes} | ${note}` : note;
      closeEmailDraft();
      await updateLeadWorkspaceField(lead, { lead_status: "Contacted", notes });
      saveActiveStateToStorage();
    });
    setTimeout(() => (to ? subjEl : bodyEl).focus(), 50);
  }

  async function openAeoReport(lead) {
    if (!lead.website) {
      showToast("This lead has no website to audit.");
      return;
    }
    // Open the tab synchronously (inside the click) so popup blockers allow it, then fill it.
    const win = window.open("", "_blank");
    if (win) win.document.write("<p style='font-family:system-ui;padding:30px'>Building the AEO report…</p>");
    showToast(`Building AEO report for ${lead.business_name || lead.website}…`);
    try {
      const res = await fetch("/api/aeo/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || `HTTP ${res.status}`);
      const blobUrl = URL.createObjectURL(new Blob([data.html], { type: "text/html" }));
      if (win) win.location.href = blobUrl; else window.open(blobUrl, "_blank");
      const changed = String(lead.aeo_score ?? "") !== String(data.fields.aeo_score ?? "");
      Object.assign(lead, data.fields);
      saveActiveStateToStorage();
      renderLeadView();
      if (changed) {
        setRealtimeSyncStatus("unsaved");
        showToast("Report ready. The AEO score was updated: click Save to DB to keep it.");
      }
    } catch (e) {
      if (win) win.close();
      showToast(`Could not build the report: ${e.message}`);
    }
  }

  async function checkAeoForLeads() {
    const pool = getSelectedOrFilteredLeads();
    const explicit = selectedLeadKeys.size > 0;
    const todo = pool.filter((l) => l.website && (explicit || !l.aeo_checked_at)).slice(0, 20);
    if (!todo.length) {
      showToast(explicit ? "None of the selected leads has a website." : "Every lead in this view already has an AEO check. Select leads to re-check them.");
      return;
    }
    const btn = document.getElementById("check-aeo-btn");
    if (btn) { btn.disabled = true; btn.textContent = `Checking ${todo.length}…`; }
    try {
      const res = await fetch("/api/aeo/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leads: todo }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || `HTTP ${res.status}`);
      const byKey = new Map(data.leads.map((l) => [l.identity_key || l.website, l]));
      todo.forEach((lead) => {
        const r = byKey.get(lead.identity_key || lead.website);
        if (r) {
          const fields = Object.assign({}, r);
          delete fields.identity_key;
          delete fields.website;
          Object.assign(lead, fields);
        }
      });
      saveActiveStateToStorage();
      renderLeadView();
      setRealtimeSyncStatus("unsaved");
      const left = pool.filter((l) => l.website && !l.aeo_checked_at).length;
      showToast(`Checked ${todo.length} lead(s)${left ? `; ${left} still unchecked (click again)` : ""}. Click Save to DB to keep the scores.`);
    } catch (e) {
      showToast(`AEO check failed: ${e.message}`);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "Check AEO"; }
    }
  }

  // The single biggest AEO problem, shown in the row/card so it's visible without hovering
  function aeoIssueHtml(lead) {
    const issue = (lead.aeo_top_issue || "").trim();
    if (!issue) return "";
    const others = (lead.aeo_issues || "").trim();
    return `<div class="aeo-issue" title="${escapeHtml(others ? `All issues: ${others}` : issue)}">AEO: ${escapeHtml(issue)}</div>`;
  }

  // Pipeline filter button clicks
  document.querySelectorAll("#lead-pipeline-bar .pipeline-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#lead-pipeline-bar .pipeline-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedStatusFilter = btn.dataset.status;
      renderLeadView();
    });
  });

  // Cycle status on one tap: New -> Reviewed -> Contacted -> Qualified -> Rejected -> New
  const STATUS_CYCLE = ["New", "Reviewed", "Contacted", "Qualified", "Rejected"];
  function cycleNextStatus(lead) {
    const currentIndex = STATUS_CYCLE.indexOf(lead.lead_status || "New");
    const nextStatus = STATUS_CYCLE[(currentIndex + 1) % STATUS_CYCLE.length];
    updateLeadWorkspaceField(lead, { lead_status: nextStatus });
  }

  // Live workspace field updater (syncs locally and to Supabase)
  async function updateLeadWorkspaceField(lead, updates, skipReRender = false) {
    Object.assign(lead, updates);
    updatePipelineCounters();
    if (!skipReRender) {
      renderLeadView();
    }

    try {
      const payload = {
        identity_key: lead.identity_key,
        table: currentSupabaseTable,
        ...updates,
      };
      const res = await fetch("/api/leads/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      let result = {};
      try { result = await res.json(); } catch (_) { /* non-JSON error page */ }
      const what = updates.lead_status || "details";
      if (res.ok && result.success) {
        setRealtimeSyncStatus("synced");
        showToast(`Saved: ${lead.business_name} (${what})`);
      } else if (result.not_saved) {
        setRealtimeSyncStatus("unsaved");
        showToast(`Changed here only: ${lead.business_name} isn't in the database yet. Click "Save to DB" to keep it.`);
      } else {
        setRealtimeSyncStatus("error");
        showToast(`Not saved: ${result.error || `server error ${res.status}`}`);
      }
    } catch (e) {
      setRealtimeSyncStatus("error");
      console.warn("Workspace field sync error:", e);
      showToast(`Not saved: could not reach the server. Your change is only on this screen.`);
    }
  }

  // Render metrics and tables
  function renderResults(leads) {
    if (!leads || leads.length === 0) {
      resultsPanel.classList.add("hidden");
      emptyState.classList.remove("hidden");
      return;
    }

    // Ensure all leads have workspace defaults
    leads.forEach(ensureWorkspaceFields);

    resultsPanel.classList.remove("hidden");
    emptyState.classList.add("hidden");

    let emailCount = 0;
    let phoneCount = 0;
    let totalScore = 0;
    let scoreCount = 0;

    leads.forEach((l) => {
      if (l.email) emailCount++;
      if (l.phone) phoneCount++;
      const r = parseFloat(l.review_rating);
      if (!isNaN(r) && r > 0) {
        totalScore += r;
        scoreCount++;
      }
    });

    statTotalLeads.textContent = leads.length;
    statTotalEmails.textContent = emailCount;
    statTotalPhones.textContent = phoneCount;
    statAvgRating.textContent = scoreCount > 0 ? (totalScore / scoreCount).toFixed(1) : "—";

    updatePipelineCounters();
    renderLeadView();
  }
  const displayResults = renderResults;

  function getDisplayedLeads() {
    const term = filterResultsInput.value.toLowerCase().trim();
    const quality = leadQualityFilter.value;
    const sortBy = leadSortSelect.value;
    const filtered = currentLeads.filter((lead) => {
      ensureWorkspaceFields(lead);

      // Pipeline status filter
      if (selectedStatusFilter !== "all") {
        if ((lead.lead_status || "New").toLowerCase() !== selectedStatusFilter.toLowerCase()) {
          return false;
        }
      }

      const matchesText = !term || [
        lead.business_name, lead.category, lead.address, lead.phone, lead.email,
        lead.owner_name_candidates, lead.review_snippet, lead.hours_status,
        lead.data_sources, lead.data_confidence, lead.lead_status, lead.notes,
        lead.tags, lead.owner,
      ].some((value) => (value || "").toLowerCase().includes(term));
      if (!matchesText) return false;
      if (quality === "email") return Boolean(lead.email);
      if (quality === "phone") return Boolean(lead.phone);
      if (quality === "high") return lead.data_confidence === "High";
      if (quality === "duplicates") return Number(lead.duplicate_count || 1) > 1;
      return true;
    });

    return filtered.sort((a, b) => {
      if (sortBy === "score") return Number(b.lead_score || 0) - Number(a.lead_score || 0);
      if (sortBy === "prospect") return Number(b.prospect_score || 0) - Number(a.prospect_score || 0);
      if (sortBy === "rating") return Number(b.review_rating || 0) - Number(a.review_rating || 0);
      return Number((a.search_rank || "").replace(/\D/g, "")) - Number((b.search_rank || "").replace(/\D/g, ""));
    });
  }

  function getSelectedLeads() {
    if (selectedLeadKeys.size === 0) return [];
    return currentLeads.filter((l) => selectedLeadKeys.has(l.identity_key));
  }

  function getSelectedOrFilteredLeads() {
    if (selectedLeadKeys.size > 0) {
      return getSelectedLeads();
    }
    return getDisplayedLeads();
  }

  function updateSelectionAndFilterUI() {
    const displayed = getDisplayedLeads();
    const selCount = selectedLeadKeys.size;
    const isFiltered = displayed.length !== currentLeads.length;

    // 1. Update active filter / selection banner
    if (activeFilterBanner) {
      if (selCount > 0) {
        activeFilterBanner.classList.remove("hidden");
        if (filterBannerMsg) filterBannerMsg.textContent = `🎯 ${selCount} lead(s) selected manually. Only these will be saved or exported.`;
      } else if (selectedStatusFilter !== "all") {
        activeFilterBanner.classList.remove("hidden");
        if (filterBannerMsg) filterBannerMsg.textContent = `🎯 Filter active: '${selectedStatusFilter}' (${displayed.length} of ${currentLeads.length} leads). Only these ${displayed.length} will be saved or exported.`;
      } else if (filterResultsInput && filterResultsInput.value.trim()) {
        activeFilterBanner.classList.remove("hidden");
        if (filterBannerMsg) filterBannerMsg.textContent = `🎯 Filter active: "${filterResultsInput.value.trim()}" (${displayed.length} of ${currentLeads.length} leads). Only these ${displayed.length} will be saved or exported.`;
      } else if (leadQualityFilter && leadQualityFilter.value !== "all") {
        activeFilterBanner.classList.remove("hidden");
        if (filterBannerMsg) filterBannerMsg.textContent = `🎯 Filter active: Quality '${leadQualityFilter.value}' (${displayed.length} of ${currentLeads.length} leads). Only these ${displayed.length} will be saved or exported.`;
      } else {
        activeFilterBanner.classList.add("hidden");
      }
    }

    // 2. Update Save to Supabase button label
    if (saveSupabaseText) {
      if (selCount > 0) {
        saveSupabaseText.textContent = `Save Selected (${selCount}) to DB`;
      } else if (isFiltered) {
        saveSupabaseText.textContent = `Save Filtered (${displayed.length}) to DB`;
      } else {
        saveSupabaseText.textContent = "Save to Supabase";
      }
    }
    if (mobileDockSyncText) {
      if (selCount > 0) {
        mobileDockSyncText.textContent = `Save (${selCount})`;
      } else if (isFiltered) {
        mobileDockSyncText.textContent = `Save (${displayed.length})`;
      } else {
        mobileDockSyncText.textContent = "Save DB";
      }
    }

    // 3. Update Export CSV button label
    if (downloadCsvText) {
      if (selCount > 0) {
        downloadCsvText.textContent = `Export Selected (${selCount})`;
      } else if (isFiltered) {
        downloadCsvText.textContent = `Export CSV (${displayed.length})`;
      } else {
        downloadCsvText.textContent = "Export CSV";
      }
    }

    // 4. Update Header statistics total places counter
    if (statTotalLeads) {
      statTotalLeads.textContent = isFiltered ? `${displayed.length} of ${currentLeads.length}` : `${currentLeads.length}`;
    }

    // 5. Update Select All checkbox in header
    if (selectAllLeadsCb) {
      selectAllLeadsCb.checked = displayed.length > 0 && displayed.every((l) => selectedLeadKeys.has(l.identity_key));
      selectAllLeadsCb.indeterminate = selCount > 0 && selCount < displayed.length;
    }

    // 6. Update Bulk Delete Selected button
    if (deleteSelectedBtn) {
      if (selCount > 0) {
        deleteSelectedBtn.classList.remove("hidden");
        if (deleteSelectedText) deleteSelectedText.textContent = `Delete Selected (${selCount})`;
      } else {
        deleteSelectedBtn.classList.add("hidden");
      }
    }

    // 7. Update Add to Table button
    if (addToTableBtn) {
      if (selCount > 0) {
        addToTableBtn.classList.remove("hidden");
        if (addToTableText) addToTableText.textContent = `Add to Table (${selCount})`;
      } else {
        addToTableBtn.classList.add("hidden");
      }
    }

    // 8. Update Mobile Dock Add-to-Table button
    if (mobileDockAddTableBtn) {
      if (selCount > 0) {
        mobileDockAddTableBtn.classList.remove("hidden");
        if (mobileDockAddTableText) mobileDockAddTableText.textContent = `Add to Table (${selCount})`;
      } else {
        mobileDockAddTableBtn.classList.add("hidden");
      }
    }
  }

  function renderLeadView() {
    const displayedLeads = getDisplayedLeads();
    renderTable(displayedLeads);
    renderCards(displayedLeads);
    updateSelectionAndFilterUI();
  }

  // Helper to create expandable cell content
  function createExpandableHtml(text, charThreshold = 55, extraClass = "", copyable = false) {
    if (text === null || text === undefined || String(text).trim() === "") {
      return '<span style="color: var(--text-muted);">—</span>';
    }

    const clean = String(text).trim();
    const isLong = clean.length > charThreshold || clean.includes(";") || clean.includes("\n");
    const escaped = escapeHtml(clean);
    const initialClass = isGlobalExpanded ? "expanded" : (isLong ? "collapsed" : "expanded");

    if (!isLong) {
      return `<div class="expandable-wrap"><div class="expandable-content expanded ${extraClass}" ${copyable ? `title="Click to copy"` : ""}>${escaped}</div></div>`;
    }

    const toggleText = isGlobalExpanded ? "Less ▴" : "More ▾";
    return `
      <div class="expandable-wrap">
        <div class="expandable-content ${initialClass} ${extraClass}" ${copyable ? `title="Click to copy"` : ""}>${escaped}</div>
        <button type="button" class="expand-toggle-btn">${toggleText}</button>
      </div>
    `;
  }

  // Render Table View
  function renderTable(leads) {
    tableBody.innerHTML = "";

    if (leads.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="15" style="text-align: center; color: var(--text-muted); padding: 2rem;">No matching listings found in this filter.</td></tr>`;
      return;
    }

    leads.forEach((lead) => {
      ensureWorkspaceFields(lead);
      const tr = document.createElement("tr");
      if ((lead.lead_status || "") === "Do not contact") tr.classList.add("is-dnc");

      const rankStr = lead.search_rank || "";
      const rankNum = rankStr.replace("#", "").padStart(2, "0");
      const currentStatus = lead.lead_status || "New";
      const statusClass = currentStatus.toLowerCase().replace(/\s+/g, "-");
      const isSelected = selectedLeadKeys.has(lead.identity_key);

      // Hours tag style
      const hoursLower = (lead.hours_status || "").toLowerCase();
      let hoursClass = "";
      if (hoursLower.includes("open") && !hoursLower.includes("opens")) hoursClass = "open";
      else if (hoursLower.includes("closed") || hoursLower.includes("closes")) hoursClass = "closed";

      // Tags display
      const tagsList = (lead.tags || "").split(",").map(t => t.trim()).filter(Boolean);
      let tagsHtml = tagsList.map(t => `<span class="tag-badge">${escapeHtml(t)}</span>`).join(" ");

      tr.innerHTML = `
        <!-- Selection Checkbox -->
        <td style="text-align: center;">
          <input type="checkbox" class="row-select-cb" data-key="${escapeHtml(lead.identity_key)}" ${isSelected ? "checked" : ""}>
        </td>

        <!-- Rank -->
        <td class="rank-cell">#${escapeHtml(rankNum)}</td>

        <!-- Contactability score -->
        <td><span class="lead-score-badge" title="Contact data: how complete this lead's contact details are (${escapeHtml(lead.data_confidence || 'Low')} confidence)">${escapeHtml(String(lead.lead_score ?? 0))}</span></td>

        <!-- AEO prospect score -->
        <td style="text-align: center;">${prospectCellHtml(lead)}</td>

        <!-- Workspace Status (Inline Dropdown) -->
        <td>
          <select class="table-status-select ${statusClass}" data-key="${escapeHtml(lead.identity_key)}">
            <option value="New" ${currentStatus === "New" ? "selected" : ""}>New</option>
            <option value="Reviewed" ${currentStatus === "Reviewed" ? "selected" : ""}>Reviewed</option>
            <option value="Contacted" ${currentStatus === "Contacted" ? "selected" : ""}>Contacted</option>
            <option value="Qualified" ${currentStatus === "Qualified" ? "selected" : ""}>Qualified</option>
            <option value="Rejected" ${currentStatus === "Rejected" ? "selected" : ""}>Rejected</option>
            <option value="Do not contact" ${currentStatus === "Do not contact" ? "selected" : ""}>Do not contact</option>
          </select>
        </td>

        <!-- Business Name & Category -->
        <td>
          <div class="business-col">
            <div class="business-name" title="${escapeHtml(lead.business_name || '')}">${escapeHtml(lead.business_name || "Unknown")}</div>
            ${lead.category ? `<span class="category-tag">${escapeHtml(lead.category)}</span>` : ""}
            ${aeoIssueHtml(lead)}
          </div>
        </td>

        <!-- Rating & Reviews -->
        <td>
          <div class="rating-col">
            ${lead.review_rating ? `<span class="rating-tag">★ ${escapeHtml(lead.review_rating)}</span>` : '<span style="color: var(--text-muted);">—</span>'}
            ${lead.review_count ? `<span class="review-count-tag">${escapeHtml(lead.review_count)} reviews</span>` : ""}
          </div>
        </td>

        <!-- Phone -->
        <td>
          ${createExpandableHtml(lead.phone, 25, "phone-tag", true)}
        </td>

        <!-- Email -->
        <td>
          ${createExpandableHtml(lead.email, 25, "email-tag", true)}
        </td>

        <!-- In-Table Editable Notes (Directly Auto-Saves to Leads Table) -->
        <td class="notes-cell">
          <div class="table-notes-wrap">
            <input 
              type="text" 
              class="table-notes-input" 
              data-key="${escapeHtml(lead.identity_key)}" 
              value="${escapeHtml(lead.notes || '')}" 
              placeholder="Add note..."
              title="Click to edit. Press Enter or click outside to auto-save to database"
            />
            <span class="table-notes-save-indicator" title="Auto-saved to database">✓</span>
          </div>
        </td>

        <!-- Owner & Tags -->
        <td class="col-owner">
          <div style="display: flex; flex-direction: column; gap: 0.25rem;">
            <span class="owner-chip" style="font-size: 0.72rem;">👤 ${escapeHtml(lead.owner || "Unassigned")}</span>
            ${tagsHtml ? `<div>${tagsHtml}</div>` : ""}
          </div>
        </td>

        <!-- Address -->
        <td class="col-address">
          ${createExpandableHtml(lead.address, 45, "")}
        </td>

        <!-- Hours -->
        <td class="col-hours">
          ${lead.hours_status ? `<span class="hours-tag ${hoursClass}">${escapeHtml(lead.hours_status)}</span>` : '<span style="color: var(--text-muted);">—</span>'}
        </td>

        <!-- Web, LinkedIn & Maps Links -->
        <td style="text-align: right; white-space: nowrap;">
          ${lead.website ? `<a href="${escapeHtml(lead.website)}" target="_blank" rel="noopener" class="cell-link" title="Visit Official Website">Web ↗</a><br>` : ""}
          ${lead.linkedin ? `<a href="${escapeHtml(lead.linkedin)}" target="_blank" rel="noopener" class="linkedin-tag" title="Open LinkedIn Business Page">💼 LinkedIn ↗</a><br>` : ""}
          ${lead.google_maps_directions ? `<a href="${escapeHtml(lead.google_maps_directions)}" target="_blank" rel="noopener" class="cell-link" title="Open Google Maps Directions" style="color: var(--text-muted);">Maps ↗</a>` : ""}
        </td>

        <!-- Workspace Manage & Delete Actions -->
        <td style="text-align: center;">
          <div class="table-action-group">
            <button type="button" class="table-icon-btn table-draft-btn" title="Draft outreach email" aria-label="Draft email" ${(lead.lead_status || "") === "Do not contact" ? "disabled" : ""}><span aria-hidden="true">✉️</span></button>
            <button type="button" class="table-icon-btn table-report-btn" title="Full AEO report + fix files" aria-label="AEO report" ${lead.website ? "" : "disabled"}><span aria-hidden="true">📄</span></button>
            <button type="button" class="secondary-btn table-manage-btn" style="padding: 0.25rem 0.5rem; font-size: 0.75rem;" title="Manage lead details" aria-label="Manage lead details">
              <span aria-hidden="true">✏️</span><span class="manage-label"> Manage</span>
            </button>
            <button type="button" class="table-delete-btn" data-key="${escapeHtml(lead.identity_key)}" title="Delete lead permanently (asks to confirm)" aria-label="Delete lead">
              <span aria-hidden="true">🗑️</span>
            </button>
          </div>
        </td>
      `;

      // Row Selection Checkbox listener
      const rowCb = tr.querySelector(".row-select-cb");
      if (rowCb) {
        rowCb.addEventListener("change", (e) => {
          if (e.target.checked) {
            selectedLeadKeys.add(lead.identity_key);
          } else {
            selectedLeadKeys.delete(lead.identity_key);
          }
          updateSelectionAndFilterUI();
        });
      }

      // Inline Notes listener - auto-saves directly to leads table with whatever status is selected
      const noteInput = tr.querySelector(".table-notes-input");
      const noteIndicator = tr.querySelector(".table-notes-save-indicator");
      if (noteInput) {
        let noteTimer = null;
        const handleSaveNote = () => {
          clearTimeout(noteTimer);
          const val = noteInput.value.trim();
          if (val !== (lead.notes || "")) {
            lead.notes = val;
            updateLeadWorkspaceField(lead, {
              notes: val,
              lead_status: lead.lead_status || "New",
            }, true);
            if (noteIndicator) {
              noteIndicator.classList.add("saved");
              setTimeout(() => noteIndicator.classList.remove("saved"), 2200);
            }
          }
        };

        noteInput.addEventListener("input", () => {
          setRealtimeSyncStatus("saving");
          clearTimeout(noteTimer);
          noteTimer = setTimeout(handleSaveNote, 600);
        });

        noteInput.addEventListener("blur", handleSaveNote);
        noteInput.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            noteInput.blur();
          }
        });
      }

      // Status dropdown change - saves immediately
      const statusSelect = tr.querySelector(".table-status-select");
      if (statusSelect) {
        statusSelect.addEventListener("change", (e) => {
          updateLeadWorkspaceField(lead, { lead_status: e.target.value });
        });
      }

      const draftBtnT = tr.querySelector(".table-draft-btn");
      if (draftBtnT) draftBtnT.addEventListener("click", () => openEmailDraft(lead));
      const reportBtnT = tr.querySelector(".table-report-btn");
      if (reportBtnT) reportBtnT.addEventListener("click", () => openAeoReport(lead));

      // Manage button click
      const manageBtn = tr.querySelector(".table-manage-btn");
      if (manageBtn) {
        manageBtn.addEventListener("click", () => openWorkspaceModal(lead));
      }

      // Delete button click
      const deleteBtn = tr.querySelector(".table-delete-btn");
      if (deleteBtn) {
        deleteBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          deleteLead(lead);
        });
      }

      // Copy phone or email on click
      tr.querySelectorAll(".phone-tag").forEach((el) => {
        el.style.cursor = "pointer";
        el.addEventListener("click", () => {
          if (lead.phone) {
            navigator.clipboard.writeText(lead.phone).then(() => showToast(`Copied phone: ${lead.phone}`));
          }
        });
      });

      tr.querySelectorAll(".email-tag").forEach((el) => {
        el.addEventListener("click", () => {
          if (lead.email) {
            navigator.clipboard.writeText(lead.email).then(() => showToast(`Copied email: ${lead.email}`));
          }
        });
      });

      // Expand/Collapse toggle button in cell
      tr.querySelectorAll(".expand-toggle-btn").forEach((btn) => {
        btn.addEventListener("click", (evt) => {
          evt.stopPropagation();
          const content = btn.previousElementSibling;
          if (!content) return;
          const isCollapsed = content.classList.contains("collapsed");
          if (isCollapsed) {
            content.classList.remove("collapsed");
            content.classList.add("expanded");
            btn.textContent = "Less ▴";
          } else {
            content.classList.remove("expanded");
            content.classList.add("collapsed");
            btn.textContent = "More ▾";
          }
        });
      });

      tableBody.appendChild(tr);
    });
  }

  // Render Cards View (Mobile Optimized)
  function renderCards(leads) {
    cardsContainer.innerHTML = "";

    if (leads.length === 0) {
      cardsContainer.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 2rem; grid-column: 1/-1;">No matching listings found in this filter.</div>`;
      return;
    }

    leads.forEach((lead) => {
      ensureWorkspaceFields(lead);
      const card = document.createElement("div");
      card.className = "card-item";

      const rankStr = lead.search_rank || "";
      const rankNum = rankStr.replace("#", "").padStart(2, "0");
      const currentStatus = lead.lead_status || "New";
      const statusClass = currentStatus.toLowerCase().replace(/\s+/g, "-");

      // Phone formatting for click-to-call and WhatsApp
      const firstPhone = (lead.phone || "").split(";")[0].trim();
      const phoneDigits = firstPhone.replace(/\D/g, "");
      let waDigits = phoneDigits;
      if (waDigits.length === 10) waDigits = "91" + waDigits;
      else if (waDigits.length === 11 && waDigits.startsWith("0")) waDigits = "91" + waDigits.slice(1);
      const hasValidPhone = phoneDigits.length >= 7;
      const isDnc = currentStatus === "Do not contact";

      // Extract tags into badges
      const tagsList = (lead.tags || "").split(",").map(t => t.trim()).filter(Boolean);
      let tagsHtml = tagsList.map(t => `<span class="tag-badge">${escapeHtml(t)}</span>`).join("");

      // Google maps link
      const mapsUrl = lead.google_maps_directions || (lead.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((lead.business_name || "") + " " + lead.address)}` : "");

      const isSelected = selectedLeadKeys.has(lead.identity_key);

      card.innerHTML = `
        <div class="card-item-top">
          <div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap;">
            <input type="checkbox" class="row-select-cb" data-key="${escapeHtml(lead.identity_key)}" ${isSelected ? "checked" : ""}>
            <span style="font-family: var(--font-mono); font-size: 0.8rem; font-weight: 700; color: var(--accent-primary);">#${escapeHtml(rankNum)}</span>
            <span class="lead-score-badge labelled" title="Contact data: how complete this lead's contact details are (${lead.data_confidence || 'Low'} confidence)">Contact ${escapeHtml(String(lead.lead_score ?? 0))}</span>
            ${prospectCellHtml(lead, true)}
            ${lead.category ? `<span class="category-tag">${escapeHtml(lead.category)}</span>` : ""}
          </div>
          <div style="display: flex; align-items: center; gap: 0.4rem;">
            <span class="status-pill ${statusClass}" title="Tap to advance status">${escapeHtml(currentStatus)} ▾</span>
            ${lead.review_rating ? `<span class="rating-tag">★ ${escapeHtml(lead.review_rating)}</span>` : ""}
            ${lead.review_count ? `<span class="review-count-tag">(${escapeHtml(lead.review_count)})</span>` : ""}
          </div>
        </div>

        <div class="card-item-title">${escapeHtml(lead.business_name || "Unknown")}</div>
        ${aeoIssueHtml(lead)}

        <!-- Workspace Meta Preview -->
        <div class="card-workspace-meta">
          <span class="owner-chip" title="Lead Owner">👤 ${escapeHtml(lead.owner || "Unassigned")}</span>
          ${tagsHtml || '<span style="color: var(--text-muted); font-size: 0.7rem;">No tags</span>'}
        </div>

        <!-- Notes Preview (Click to edit) -->
        <div class="card-notes-preview" title="Click to view or edit notes">
          ${lead.notes ? `📝 ${escapeHtml(lead.notes.length > 90 ? lead.notes.slice(0, 90) + '...' : lead.notes)}` : '<span style="color: var(--text-muted); font-style: italic;">+ Tap to add notes...</span>'}
        </div>

        <!-- Details -->
        <div class="card-details" style="margin-top: 0.65rem;">
          ${lead.phone ? `
            <div class="card-row">
              <span class="card-row-label">Phone</span>
              <div style="flex: 1;">${createExpandableHtml(lead.phone, 35, "phone-tag", true)}</div>
            </div>` : ""
          }
          ${lead.email ? `
            <div class="card-row">
              <span class="card-row-label">Email</span>
              <div style="flex: 1;">${createExpandableHtml(lead.email, 35, "email-tag", true)}</div>
            </div>` : ""
          }
          ${lead.address ? `
            <div class="card-row">
              <span class="card-row-label">Address</span>
              <div style="flex: 1;">${createExpandableHtml(lead.address, 45, "")}</div>
            </div>` : ""
          }
          ${lead.hours_status ? `
            <div class="card-row">
              <span class="card-row-label">Hours</span>
              <span style="font-size: 0.74rem; color: var(--text-secondary);">${escapeHtml(lead.hours_status)}</span>
            </div>` : ""
          }
        </div>

        <!-- Card actions: email first; call/WhatsApp secondary; nothing for "Do not contact"; delete is a quiet link -->
        <div class="mobile-action-grid">
          ${isDnc ? `
            <div class="dnc-note" role="note">Do not contact: outreach buttons hidden for this lead.</div>` : `
          <button type="button" class="mobile-action-btn email-btn card-draft-btn" title="Draft an outreach email from this lead's AEO finding">
            <span>✉️</span> <span>Draft email</span>
          </button>`}
          ${lead.website ? `
            <button type="button" class="mobile-action-btn card-report-btn" title="Full AEO report + fix files">
              <span>📄</span> <span>AEO report</span>
            </button>` : ""}
          ${lead.website ? `
            <a href="${escapeHtml(lead.website)}" target="_blank" rel="noopener" class="mobile-action-btn website-btn" title="Visit Website">
              <span>🌐</span> <span>Website</span>
            </a>` : `
            <button type="button" class="mobile-action-btn disabled-btn" disabled title="No website available">
              <span>🌐</span> <span>No Web</span>
            </button>`
          }
          ${mapsUrl ? `
            <a href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener" class="mobile-action-btn maps-btn" title="Google Maps Directions">
              <span>📍</span> <span>Maps</span>
            </a>` : `
            <button type="button" class="mobile-action-btn disabled-btn" disabled title="No address for Maps">
              <span>📍</span> <span>No Map</span>
            </button>`
          }
          <button type="button" class="mobile-action-btn manage-btn" title="Edit status, notes, tags & owner">
            <span>✏️</span> <span>Manage</span>
          </button>
          ${!isDnc && hasValidPhone ? `
            <a href="tel:${escapeHtml(firstPhone)}" class="mobile-action-btn call-btn secondary-contact" title="${TRAI_TIP}">
              <span>📞</span> <span>Call</span>
            </a>
            <a href="https://wa.me/${escapeHtml(waDigits)}" target="_blank" rel="noopener" class="mobile-action-btn whatsapp-btn secondary-contact" title="${TRAI_TIP}">
              <span>💬</span> <span>WhatsApp</span>
            </a>` : ""
          }
        </div>
        <div class="card-footer-actions">
          <button type="button" class="card-delete-btn card-delete-link" title="Delete lead permanently (asks to confirm)">Delete lead</button>
        </div>
      `;

      // Card Checkbox listener
      const cardCb = card.querySelector(".row-select-cb");
      if (cardCb) {
        cardCb.addEventListener("change", (e) => {
          if (e.target.checked) {
            selectedLeadKeys.add(lead.identity_key);
          } else {
            selectedLeadKeys.delete(lead.identity_key);
          }
          updateSelectionAndFilterUI();
        });
      }

      // Status pill click: cycles to next status
      const statusPill = card.querySelector(".status-pill");
      if (statusPill) {
        statusPill.addEventListener("click", (e) => {
          e.stopPropagation();
          cycleNextStatus(lead);
        });
      }

      // Notes preview click: opens modal
      const notesPrev = card.querySelector(".card-notes-preview");
      if (notesPrev) {
        notesPrev.addEventListener("click", () => openWorkspaceModal(lead));
      }

      const draftBtnC = card.querySelector(".card-draft-btn");
      if (draftBtnC) draftBtnC.addEventListener("click", () => openEmailDraft(lead));
      const reportBtnC = card.querySelector(".card-report-btn");
      if (reportBtnC) reportBtnC.addEventListener("click", () => openAeoReport(lead));

      // Manage button click: opens modal
      const manageBtn = card.querySelector(".manage-btn");
      if (manageBtn) {
        manageBtn.addEventListener("click", () => openWorkspaceModal(lead));
      }

      // Delete button click: deletes lead
      const deleteBtn = card.querySelector(".card-delete-btn");
      if (deleteBtn) {
        deleteBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          deleteLead(lead);
        });
      }

      cardsContainer.appendChild(card);
    });
  }

  // Lead search, qualification filters, and score/rating sorting
  filterResultsInput.addEventListener("input", renderLeadView);
  leadQualityFilter.addEventListener("change", renderLeadView);
  leadSortSelect.addEventListener("change", renderLeadView);

  // Copy all emails
  copyEmailsBtn.addEventListener("click", () => {
    const emails = [];
    currentLeads.forEach((l) => {
      if (l.email) {
        l.email.split(";").forEach((e) => {
          const em = e.trim();
          if (em && !emails.includes(em)) emails.push(em);
        });
      }
    });

    if (emails.length === 0) {
      showToast("No emails found to copy.");
      return;
    }

    navigator.clipboard.writeText(emails.join(", ")).then(() => {
      showToast(`Copied ${emails.length} emails to clipboard`);
    }).catch(() => {
      showToast("Failed to access clipboard");
    });
  });

  // Select All Leads Checkbox
  if (selectAllLeadsCb) {
    selectAllLeadsCb.addEventListener("change", () => {
      const displayed = getDisplayedLeads();
      if (selectAllLeadsCb.checked) {
        displayed.forEach((l) => selectedLeadKeys.add(l.identity_key));
      } else {
        displayed.forEach((l) => selectedLeadKeys.delete(l.identity_key));
      }
      document.querySelectorAll(".row-select-cb").forEach((cb) => {
        const key = cb.dataset.key;
        if (key) cb.checked = selectedLeadKeys.has(key);
      });
      updateSelectionAndFilterUI();
    });
  }

  // Reset Filter Button
  if (resetFilterBtn) {
    resetFilterBtn.addEventListener("click", () => {
      selectedLeadKeys.clear();
      if (filterResultsInput) filterResultsInput.value = "";
      if (leadQualityFilter) leadQualityFilter.value = "all";
      selectedStatusFilter = "all";
      document.querySelectorAll("#lead-pipeline-bar .pipeline-pill").forEach((b) => {
        b.classList.toggle("active", b.dataset.status === "all");
      });
      renderLeadView();
      showToast("Reset all filters & selections");
    });
  }

  // Download CSV - Only exports selected or currently filtered leads
  downloadCsvBtn.addEventListener("click", () => {
    const leadsToExport = getSelectedOrFilteredLeads();
    if (leadsToExport.length === 0) {
      showToast("No leads match current selection or filter to export.");
      return;
    }

    const fields = [
      "search_rank",
      "lead_status",
      "notes",
      "tags",
      "owner",
      "business_name",
      "category",
      "review_rating",
      "review_count",
      "phone",
      "address",
      "hours_status",
      "website",
      "linkedin",
      "email",
      "keyword",
      "review_snippet",
      "contact_page",
      "about_page",
      "team_page",
      "owner_name_candidates",
      "google_maps_directions",
      "pages_checked",
      "status",
      "lead_score",
      "prospect_score",
      "prospect_reason",
      "aeo_score",
      "aeo_grade",
      "aeo_top_issue",
      "aeo_issues",
      "data_confidence",
      "data_sources",
      "duplicate_count",
      "merged_ranks",
    ];

    const rows = [fields.join(",")];
    leadsToExport.forEach((lead) => {
      ensureWorkspaceFields(lead);
      const row = fields.map((h) => {
        let val = lead[h] !== undefined && lead[h] !== null ? lead[h].toString() : "";
        val = val.replace(/"/g, '""');
        return `"${val}"`;
      });
      rows.push(row.join(","));
    });

    const csvBlob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(csvBlob);
    const a = document.createElement("a");
    const cleanQuery = currentQuery.replace(/[^\w\s-]/g, "").replace(/\s+/g, "_").toLowerCase();
    a.href = url;
    a.download = `${cleanQuery || "leads"}_workspace.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Exported ${leadsToExport.length} filtered leads with statuses, notes & LinkedIn to CSV`);
  });

  // Mobile Action Dock Listeners
  if (mobileDockCsvBtn) {
    mobileDockCsvBtn.addEventListener("click", () => downloadCsvBtn.click());
  }

  // -------------------------------------------------------------
  // Lead Workspace Drawer / Bottom Sheet Modal Logic
  // -------------------------------------------------------------

  function openWorkspaceModal(lead) {
    if (!lead) return;
    ensureWorkspaceFields(lead);
    activeWorkspaceLead = lead;
    activeModalStatus = lead.lead_status || "New";

    if (workspaceLeadTitle) workspaceLeadTitle.textContent = lead.business_name || "Lead Details";
    if (workspaceLeadSubtitle) {
      workspaceLeadSubtitle.textContent = [lead.category, lead.address].filter(Boolean).join(" • ") || "Local Business Listing";
    }

    // Quick Action Contacts in Drawer
    if (workspaceQuickActions) {
      workspaceQuickActions.innerHTML = "";
      const firstPhone = (lead.phone || "").split(";")[0].trim();
      const phoneDigits = firstPhone.replace(/\D/g, "");
      let waDigits = phoneDigits;
      if (waDigits.length === 10) waDigits = "91" + waDigits;
      else if (waDigits.length === 11 && waDigits.startsWith("0")) waDigits = "91" + waDigits.slice(1);

      if (phoneDigits.length >= 7 && (lead.lead_status || "") !== "Do not contact") {
        workspaceQuickActions.innerHTML += `
          <a href="tel:${escapeHtml(firstPhone)}" class="mobile-action-btn call-btn" title="${TRAI_TIP}">📞 Call</a>
          <a href="https://wa.me/${escapeHtml(waDigits)}" target="_blank" rel="noopener" class="mobile-action-btn whatsapp-btn" title="${TRAI_TIP}">💬 WhatsApp</a>
        `;
      }
      if (lead.email) {
        workspaceQuickActions.innerHTML += `
          <a href="mailto:${escapeHtml(lead.email.split(';')[0].trim())}" class="mobile-action-btn email-btn">✉️ Email</a>
        `;
      }
      const mapsUrl = lead.google_maps_directions || (lead.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((lead.business_name || "") + " " + lead.address)}` : "");
      if (mapsUrl) {
        workspaceQuickActions.innerHTML += `
          <a href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener" class="mobile-action-btn">📍 Maps</a>
        `;
      }
      if (lead.website) {
        workspaceQuickActions.innerHTML += `
          <a href="${escapeHtml(lead.website)}" target="_blank" rel="noopener" class="mobile-action-btn">🌐 Web</a>
        `;
      }
    }

    // Set Status Buttons
    const statusBtns = document.querySelectorAll("#workspace-status-selector .status-select-btn");
    statusBtns.forEach((btn) => {
      if (btn.dataset.status === activeModalStatus) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    if (workspaceOwnerInput) workspaceOwnerInput.value = lead.owner || "";
    if (workspaceTagsInput) workspaceTagsInput.value = lead.tags || "";
    if (workspaceNotesInput) workspaceNotesInput.value = lead.notes || "";
    if (workspaceLinkedinInput) workspaceLinkedinInput.value = lead.linkedin || "";
    if (workspaceLinkedinLink) {
      if (lead.linkedin) {
        workspaceLinkedinLink.href = lead.linkedin;
        workspaceLinkedinLink.style.display = "inline-flex";
      } else {
        workspaceLinkedinLink.style.display = "none";
      }
    }
    if (workspaceSaveStatus) workspaceSaveStatus.textContent = "";

    if (leadWorkspaceModal) leadWorkspaceModal.classList.remove("hidden");
  }

  function closeWorkspaceModal() {
    if (leadWorkspaceModal) leadWorkspaceModal.classList.add("hidden");
    activeWorkspaceLead = null;
  }

  if (closeWorkspaceModalBtn) {
    closeWorkspaceModalBtn.addEventListener("click", closeWorkspaceModal);
  }

  if (leadWorkspaceModal) {
    leadWorkspaceModal.addEventListener("click", (e) => {
      if (e.target === leadWorkspaceModal) closeWorkspaceModal();
    });
  }

  // Status button click in modal
  document.querySelectorAll("#workspace-status-selector .status-select-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#workspace-status-selector .status-select-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeModalStatus = btn.dataset.status;
    });
  });

  // Quick tag chips in modal
  quickTagChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const tag = chip.dataset.tag;
      const current = (workspaceTagsInput.value || "").trim();
      if (!current) {
        workspaceTagsInput.value = tag;
      } else if (!current.toLowerCase().includes(tag.toLowerCase())) {
        workspaceTagsInput.value = current + ", " + tag;
      }
      workspaceTagsInput.focus();
    });
  });

  // Save Lead Workspace details button
  if (workspaceSaveBtn) {
    workspaceSaveBtn.addEventListener("click", async () => {
      if (!activeWorkspaceLead) return;
      const newOwner = workspaceOwnerInput.value.trim();
      const newTags = workspaceTagsInput.value.trim();
      const newNotes = workspaceNotesInput.value.trim();
      const newLinkedin = workspaceLinkedinInput ? workspaceLinkedinInput.value.trim() : "";

      workspaceSaveBtn.disabled = true;
      if (workspaceSaveStatus) workspaceSaveStatus.textContent = "Saving...";

      const updates = {
        lead_status: activeModalStatus,
        owner: newOwner,
        tags: newTags,
        notes: newNotes,
        linkedin: newLinkedin,
      };

      await updateLeadWorkspaceField(activeWorkspaceLead, updates);

      if (workspaceSaveStatus) workspaceSaveStatus.textContent = "✓ Saved!";
      setTimeout(() => {
        workspaceSaveBtn.disabled = false;
        closeWorkspaceModal();
      }, 350);
    });
  }

  // Escape key closes modals
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (leadWorkspaceModal && !leadWorkspaceModal.classList.contains("hidden")) {
        closeWorkspaceModal();
      }
      if (tableHubModal && !tableHubModal.classList.contains("hidden")) {
        closeTableHubModal();
      }
      if (addToTableModal && !addToTableModal.classList.contains("hidden")) {
        closeAddToTableModal();
      }
      if (supabaseModal && !supabaseModal.classList.contains("hidden")) {
        closeSupabaseModal();
      }
      if (newTableModal && !newTableModal.classList.contains("hidden")) {
        closeNewTableModal();
      }
      if (addLeadModal && !addLeadModal.classList.contains("hidden")) {
        closeAddLeadModal();
      }
    }
  });

  // -------------------------------------------------------------
  // Delete Place & Bulk Delete Functions (Permanent + Synchronized)
  // -------------------------------------------------------------

  async function deleteLead(lead, confirmed = false) {
    if (!lead) return;
    const name = lead.business_name || "this place";

    if (!confirmed) {
      const ok = await showConfirmDialog({
        title: "Delete Place?",
        message: `Are you sure you want to permanently delete "${name}" from this table and Supabase?`,
        confirmText: "🗑️ Delete Permanently",
      });
      if (!ok) return;
    }

    const key = lead.identity_key;
    currentLeads = currentLeads.filter((l) => l.identity_key !== key);
    selectedLeadKeys.delete(key);

    saveActiveStateToStorage();

    if (activeWorkspaceLead && activeWorkspaceLead.identity_key === key) {
      closeWorkspaceModal();
    }

    if (currentLeads.length === 0) {
      clearActiveStateFromStorage();
      resultsPanel.classList.add("hidden");
      emptyState.classList.remove("hidden");
      if (mobileDock) mobileDock.classList.add("hidden");
    } else {
      renderResults(currentLeads);
    }

    showToast(`Deleted "${name}"`);

    try {
      await fetch("/api/leads/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identity_key: key,
          table: currentSupabaseTable || undefined,
        }),
      });
      fetchSavedSearches();
    } catch (err) {
      console.warn("Error deleting place from Supabase:", err);
    }
  }

  async function deleteSelectedLeads() {
    const selKeys = Array.from(selectedLeadKeys);
    if (selKeys.length === 0) return;

    const ok = await showConfirmDialog({
      title: `Delete ${selKeys.length} Places?`,
      message: `Are you sure you want to permanently delete ${selKeys.length} selected place(s) from this table and Supabase?`,
      confirmText: `🗑️ Delete ${selKeys.length} Places`,
    });
    if (!ok) return;

    const keysSet = new Set(selKeys);
    currentLeads = currentLeads.filter((l) => !keysSet.has(l.identity_key));
    selectedLeadKeys.clear();

    saveActiveStateToStorage();

    if (currentLeads.length === 0) {
      clearActiveStateFromStorage();
      resultsPanel.classList.add("hidden");
      emptyState.classList.remove("hidden");
      if (mobileDock) mobileDock.classList.add("hidden");
    } else {
      renderResults(currentLeads);
    }

    showToast(`Deleted ${selKeys.length} place(s)`);

    try {
      await fetch("/api/leads/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identity_keys: selKeys,
          table: currentSupabaseTable || undefined,
        }),
      });
      fetchSavedSearches();
    } catch (err) {
      console.warn("Error deleting selected places:", err);
    }
  }

  if (deleteSelectedBtn) {
    deleteSelectedBtn.addEventListener("click", deleteSelectedLeads);
  }

  if (workspaceDeleteBtn) {
    workspaceDeleteBtn.addEventListener("click", () => {
      if (activeWorkspaceLead) {
        deleteLead(activeWorkspaceLead);
      }
    });
  }

  // -------------------------------------------------------------
  // New Table Modal & Creation Logic
  // -------------------------------------------------------------

  function openNewTableModal() {
    if (savedTablesMenu) savedTablesMenu.classList.add("hidden");
    if (newTableModal) {
      newTableModal.classList.remove("hidden");
      if (newTableNameInput) {
        newTableNameInput.value = "";
        setTimeout(() => newTableNameInput.focus(), 60);
      }
    }
  }

  function closeNewTableModal() {
    if (newTableModal) newTableModal.classList.add("hidden");
  }

  if (createNewTableBtn) createNewTableBtn.addEventListener("click", openNewTableModal);
  if (emptyCreateTableBtn) emptyCreateTableBtn.addEventListener("click", openNewTableModal);
  if (closeNewTableModalBtn) closeNewTableModalBtn.addEventListener("click", closeNewTableModal);
  if (cancelNewTableBtn) cancelNewTableBtn.addEventListener("click", closeNewTableModal);

  if (newTableModal) {
    newTableModal.addEventListener("click", (e) => {
      if (e.target === newTableModal) closeNewTableModal();
    });
  }

  if (newTableForm) {
    newTableForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const tableName = (newTableNameInput ? newTableNameInput.value.trim() : "");
      if (!tableName) return;
      closeNewTableModal();

      // Switch workspace to this new table
      currentQuery = tableName;
      if (activeTableBadge) activeTableBadge.textContent = tableName.length > 20 ? tableName.slice(0, 18) + "…" : tableName;
      currentLeads = [];
      resultsPanel.classList.add("hidden");
      emptyState.classList.remove("hidden");
      showToast(`Table "${tableName}" selected. Add your first lead!`);

      // Open Add Lead modal pre-filled with this table
      openAddLeadModal(tableName);
    });
  }

  // -------------------------------------------------------------
  // Add Custom Lead Modal Logic
  // -------------------------------------------------------------

  function openAddLeadModal(defaultTable = "") {
    if (addLeadModal) {
      addLeadModal.classList.remove("hidden");
      if (addLeadForm) addLeadForm.reset();

      const chosenTable = defaultTable || currentQuery || (savedSearchesList && savedSearchesList[0] ? savedSearchesList[0].keyword : "General Leads");

      // Ensure dropdown is populated with all DB tables
      populateSavedTablesDropdowns(chosenTable);

      if (addLeadNewTableContainer) addLeadNewTableContainer.classList.add("hidden");
      if (addLeadCustomTableInput) addLeadCustomTableInput.value = "";
      if (addLeadTableInput) addLeadTableInput.value = chosenTable;

      activeNewLeadStatus = "New";
      addLeadStatusButtons.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.status === "New");
      });
      if (addLeadNameInput) {
        setTimeout(() => addLeadNameInput.focus(), 60);
      }
      // Re-fetch in background to ensure fresh data from DB
      fetchSavedSearches();
    }
  }

  function closeAddLeadModal() {
    if (addLeadModal) addLeadModal.classList.add("hidden");
  }

  if (navAddLeadBtn) navAddLeadBtn.addEventListener("click", () => openAddLeadModal());
  if (addLeadBtn) addLeadBtn.addEventListener("click", () => openAddLeadModal());
  if (emptyAddLeadBtn) emptyAddLeadBtn.addEventListener("click", () => openAddLeadModal());
  if (closeAddLeadModalBtn) closeAddLeadModalBtn.addEventListener("click", closeAddLeadModal);
  if (cancelAddLeadBtn) cancelAddLeadBtn.addEventListener("click", closeAddLeadModal);

  if (addLeadModal) {
    addLeadModal.addEventListener("click", (e) => {
      if (e.target === addLeadModal) closeAddLeadModal();
    });
  }

  // Toggle custom table input in Add Custom Lead modal
  if (addLeadTableSelect) {
    addLeadTableSelect.addEventListener("change", () => {
      if (addLeadTableSelect.value === "__create_new__") {
        if (addLeadNewTableContainer) addLeadNewTableContainer.classList.remove("hidden");
        if (addLeadCustomTableInput) {
          setTimeout(() => addLeadCustomTableInput.focus(), 50);
        }
      } else {
        if (addLeadNewTableContainer) addLeadNewTableContainer.classList.add("hidden");
        if (addLeadTableInput) addLeadTableInput.value = addLeadTableSelect.value;
      }
    });
  }

  if (btnToggleNewTable) {
    btnToggleNewTable.addEventListener("click", () => {
      if (addLeadNewTableContainer) {
        addLeadNewTableContainer.classList.remove("hidden");
        if (addLeadTableSelect) addLeadTableSelect.value = "__create_new__";
        if (addLeadCustomTableInput) setTimeout(() => addLeadCustomTableInput.focus(), 50);
      }
    });
  }

  if (btnCancelCustomTable) {
    btnCancelCustomTable.addEventListener("click", () => {
      if (addLeadNewTableContainer) addLeadNewTableContainer.classList.add("hidden");
      if (addLeadTableSelect) {
        const fallback = currentQuery || (savedSearchesList && savedSearchesList[0] ? savedSearchesList[0].keyword : "General Leads");
        addLeadTableSelect.value = fallback;
        if (addLeadTableInput) addLeadTableInput.value = fallback;
      }
    });
  }

  // Status buttons in Add Lead modal
  addLeadStatusButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      addLeadStatusButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeNewLeadStatus = btn.dataset.status;
    });
  });

  let isSubmittingLead = false;

  if (addLeadForm) {
    addLeadForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (isSubmittingLead) return; // Prevent duplicate rapid clicks

      const bName = addLeadNameInput ? addLeadNameInput.value.trim() : "";
      if (!bName) {
        showToast("Business name is required");
        if (addLeadNameInput) addLeadNameInput.focus();
        return;
      }

      let targetTable = "";
      if (addLeadTableSelect && addLeadTableSelect.value === "__create_new__") {
        targetTable = addLeadCustomTableInput ? addLeadCustomTableInput.value.trim() : "";
        if (!targetTable) {
          showToast("Please enter a name for the new table");
          if (addLeadCustomTableInput) addLeadCustomTableInput.focus();
          return;
        }
      } else if (addLeadTableSelect && addLeadTableSelect.value) {
        targetTable = addLeadTableSelect.value.trim();
      } else if (addLeadTableInput && addLeadTableInput.value.trim()) {
        targetTable = addLeadTableInput.value.trim();
      } else {
        targetTable = currentQuery || "General Leads";
      }

      const leadData = {
        business_name: bName,
        category: addLeadCategoryInput ? addLeadCategoryInput.value.trim() : "",
        phone: addLeadPhoneInput ? addLeadPhoneInput.value.trim() : "",
        email: addLeadEmailInput ? addLeadEmailInput.value.trim() : "",
        website: addLeadWebsiteInput ? addLeadWebsiteInput.value.trim() : "",
        linkedin: addLeadLinkedinInput ? addLeadLinkedinInput.value.trim() : "",
        address: addLeadAddressInput ? addLeadAddressInput.value.trim() : "",
        lead_status: activeNewLeadStatus || "New",
        owner: addLeadOwnerInput ? addLeadOwnerInput.value.trim() : "",
        tags: addLeadTagsInput ? addLeadTagsInput.value.trim() : "",
        review_rating: addLeadRatingInput ? addLeadRatingInput.value.trim() : "",
        review_count: addLeadReviewsInput ? addLeadReviewsInput.value.trim() : "",
        notes: addLeadNotesInput ? addLeadNotesInput.value.trim() : "",
      };

      const submitBtn = document.getElementById("submit-add-lead-btn");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>⏳ Saving...</span>';
      }
      isSubmittingLead = true;

      try {
        const resp = await fetch("/api/leads/add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lead: leadData,
            query: targetTable,
            table: currentSupabaseTable || undefined,
          }),
        });

        if (!resp.ok) {
          let errDetail = `Status ${resp.status}`;
          try {
            const errJson = await resp.json();
            if (errJson && errJson.error) errDetail = errJson.error;
          } catch (_) {}
          showToast(`Error saving lead: ${errDetail}`);
          return;
        }

        const res = await resp.json();
        if (!res.success) {
          showToast(`Failed to save lead: ${res.error || "Unknown server error"}`);
          return; // Do NOT show success message if saving fails
        }

        const createdLead = res.lead || {
          ...leadData,
          identity_key: "lead:" + Date.now(),
          lead_score: (leadData.phone ? 35 : 0) + (leadData.email ? 40 : 0) + (leadData.website ? 25 : 0),
          data_confidence: "High",
          data_sources: "Manual Entry",
          search_rank: "#Custom",
        };

        const shouldSwitchToTable = !currentQuery || currentQuery.toLowerCase() === targetTable.toLowerCase() || (addLeadSwitchTableCb ? addLeadSwitchTableCb.checked : true);

        if (shouldSwitchToTable) {
          const isSameTable = currentQuery && currentQuery.toLowerCase() === targetTable.toLowerCase();
          currentQuery = targetTable;
          if (activeTableBadge) {
            activeTableBadge.textContent = targetTable.length > 20 ? targetTable.slice(0, 18) + "…" : targetTable;
          }
          if (queryInput && !targetTable.startsWith("Supabase")) {
            queryInput.value = targetTable;
          }

          if (isSameTable && currentLeads) {
            currentLeads.unshift(createdLead);
            displayResults(currentLeads);
          } else {
            await loadLeadsFromSupabase(targetTable);
          }
        }

        saveActiveStateToStorage();
        closeAddLeadModal();
        await fetchSavedSearches();
        showToast(`Lead "${bName}" successfully added to table "${targetTable}"!`);
      } catch (err) {
        console.error("Error adding lead:", err);
        showToast(`Network error: Could not save lead (${err.message})`);
      } finally {
        isSubmittingLead = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<span>💾 Save &amp; Add Lead</span>';
        }
      }
    });
  }

  // -------------------------------------------------------------
  // Add to Table Modal Logic (Assign selected place(s) to a saved table or create a new table)
  // -------------------------------------------------------------

  function populateSavedTablesDropdowns(preferredSelection = "") {
    const targetSelected = preferredSelection || currentQuery || "General Leads";

    // 1. In Add to Table Modal
    if (selectExistingTable) {
      selectExistingTable.innerHTML = '<option value="">-- Choose a saved table --</option>';
      savedSearchesList.forEach((s) => {
        const opt = document.createElement("option");
        opt.value = s.keyword;
        opt.textContent = `${s.keyword} (${s.count} places)`;
        if (s.keyword === targetSelected) opt.selected = true;
        selectExistingTable.appendChild(opt);
      });
    }

    // 2. In Add Custom Lead Modal (shows all saved DB tables + create new option)
    if (addLeadTableSelect) {
      addLeadTableSelect.innerHTML = "";
      let hasSelected = false;

      if (savedSearchesList && savedSearchesList.length > 0) {
        const group = document.createElement("optgroup");
        group.label = "📁 Saved Tables in Database";
        
        savedSearchesList.forEach((s) => {
          const opt = document.createElement("option");
          opt.value = s.keyword;
          opt.textContent = `📁 ${s.keyword} (${s.count} place${s.count === 1 ? '' : 's'})`;
          if (s.keyword === targetSelected) {
            opt.selected = true;
            hasSelected = true;
          }
          group.appendChild(opt);
        });
        addLeadTableSelect.appendChild(group);

        // Include General Leads if not in list
        if (!savedSearchesList.some(s => s.keyword.toLowerCase() === "general leads")) {
          const genOpt = document.createElement("option");
          genOpt.value = "General Leads";
          genOpt.textContent = "📁 General Leads";
          if (targetSelected === "General Leads" && !hasSelected) {
            genOpt.selected = true;
            hasSelected = true;
          }
          group.appendChild(genOpt);
        }
      } else {
        const defOpt = document.createElement("option");
        defOpt.value = "General Leads";
        defOpt.textContent = "📁 General Leads (Default)";
        defOpt.selected = true;
        addLeadTableSelect.appendChild(defOpt);
      }

      // Option to create a new table
      const newTableOpt = document.createElement("option");
      newTableOpt.value = "__create_new__";
      newTableOpt.textContent = "➕ + Create New Table...";
      addLeadTableSelect.appendChild(newTableOpt);
    }

    // 3. Fallback datalist
    if (savedTablesDatalist) {
      savedTablesDatalist.innerHTML = "";
      savedSearchesList.forEach((s) => {
        const opt = document.createElement("option");
        opt.value = s.keyword;
        savedTablesDatalist.appendChild(opt);
      });
      const genOpt = document.createElement("option");
      genOpt.value = "General Leads";
      savedTablesDatalist.appendChild(genOpt);
    }
  }

  function openAddToTableModal(places) {
    leadsToAddToTable = places && places.length > 0 ? places : getSelectedLeads();
    if (leadsToAddToTable.length === 0) {
      if (currentLeads.length > 0) {
        leadsToAddToTable = getDisplayedLeads();
      } else {
        showToast("Please select at least one place first.");
        return;
      }
    }

    if (addToTableModal) {
      addToTableModal.classList.remove("hidden");

      // Update summary text
      if (addToTableLeadSummary) {
        if (leadsToAddToTable.length === 1) {
          addToTableLeadSummary.textContent = `Adding place: "${leadsToAddToTable[0].business_name || 'Selected Place'}"`;
        } else {
          addToTableLeadSummary.textContent = `Adding ${leadsToAddToTable.length} selected places`;
        }
      }

      // Update badge preview
      if (addToTablePreview) {
        addToTablePreview.innerHTML = "";
        leadsToAddToTable.slice(0, 10).forEach((p) => {
          const chip = document.createElement("span");
          chip.className = "tag-badge";
          chip.style.cssText = "display: inline-block; margin: 2px 4px 2px 0; font-size: 0.74rem;";
          chip.textContent = p.business_name || "Place";
          addToTablePreview.appendChild(chip);
        });
        if (leadsToAddToTable.length > 10) {
          const more = document.createElement("span");
          more.style.cssText = "color: var(--text-muted); font-size: 0.74rem;";
          more.textContent = ` +${leadsToAddToTable.length - 10} more`;
          addToTablePreview.appendChild(more);
        }
      }

      // Populate existing tables dropdown
      populateSavedTablesDropdowns();

      // Reset tabs to Existing Table
      isAddingToNewTable = false;
      if (tabChooseExistingTable) tabChooseExistingTable.classList.add("active");
      if (tabMakeNewTable) tabMakeNewTable.classList.remove("active");
      if (sectionExistingTable) sectionExistingTable.classList.remove("hidden");
      if (sectionNewTable) sectionNewTable.classList.add("hidden");
      if (inputMakeNewTable) inputMakeNewTable.value = "";
    }
  }

  function closeAddToTableModal() {
    if (addToTableModal) addToTableModal.classList.add("hidden");
    leadsToAddToTable = [];
  }

  if (tabChooseExistingTable) {
    tabChooseExistingTable.addEventListener("click", () => {
      isAddingToNewTable = false;
      tabChooseExistingTable.classList.add("active");
      if (tabMakeNewTable) tabMakeNewTable.classList.remove("active");
      if (sectionExistingTable) sectionExistingTable.classList.remove("hidden");
      if (sectionNewTable) sectionNewTable.classList.add("hidden");
    });
  }

  if (tabMakeNewTable) {
    tabMakeNewTable.addEventListener("click", () => {
      isAddingToNewTable = true;
      tabMakeNewTable.classList.add("active");
      if (tabChooseExistingTable) tabChooseExistingTable.classList.remove("active");
      if (sectionNewTable) sectionNewTable.classList.remove("hidden");
      if (sectionExistingTable) sectionExistingTable.classList.add("hidden");
      if (inputMakeNewTable) {
        setTimeout(() => inputMakeNewTable.focus(), 50);
      }
    });
  }

  if (addToTableBtn) {
    addToTableBtn.addEventListener("click", () => openAddToTableModal());
  }

  // When user clicks 'Add Lead', if any place is selected, open Add to Table directly!
  // Otherwise open Add Custom Lead modal to create a place from scratch.
  if (addLeadBtn) {
    addLeadBtn.onclick = () => {
      if (selectedLeadKeys.size > 0) {
        openAddToTableModal(getSelectedLeads());
      } else {
        openAddLeadModal();
      }
    };
  }

  if (closeAddToTableModalBtn) closeAddToTableModalBtn.addEventListener("click", closeAddToTableModal);
  if (cancelAddToTableBtn) cancelAddToTableBtn.addEventListener("click", closeAddToTableModal);

  if (addToTableModal) {
    addToTableModal.addEventListener("click", (e) => {
      if (e.target === addToTableModal) closeAddToTableModal();
    });
  }

  if (addToTableForm) {
    addToTableForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!leadsToAddToTable || leadsToAddToTable.length === 0) {
        showToast("No places selected to add");
        return;
      }

      let targetTable = "";
      if (isAddingToNewTable) {
        targetTable = (inputMakeNewTable ? inputMakeNewTable.value.trim() : "");
        if (!targetTable) {
          showToast("Please enter a name for the new table");
          if (inputMakeNewTable) inputMakeNewTable.focus();
          return;
        }
      } else {
        targetTable = (selectExistingTable ? selectExistingTable.value.trim() : "");
        if (!targetTable) {
          showToast("Please select an existing table or click 'Make New Table'");
          if (selectExistingTable) selectExistingTable.focus();
          return;
        }
      }

      const submitBtn = document.getElementById("submit-add-to-table-btn");
      if (submitBtn) submitBtn.disabled = true;

      try {
        const resp = await fetch("/api/leads/assign-table", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            leads: leadsToAddToTable,
            target_table: targetTable,
            table: currentSupabaseTable || undefined,
          }),
        });
        const res = await resp.json();
        const shouldSwitch = switchToDestinationTable ? switchToDestinationTable.checked : true;

        // Update local keyword property
        leadsToAddToTable.forEach((lead) => {
          lead.keyword = targetTable;
        });

        closeAddToTableModal();
        await fetchSavedSearches();

        if (shouldSwitch) {
          currentQuery = targetTable;
          if (activeTableBadge) activeTableBadge.textContent = targetTable.length > 20 ? targetTable.slice(0, 18) + "…" : targetTable;
          await loadLeadsFromSupabase(targetTable);
          showToast(`Added ${leadsToAddToTable.length} place(s) and opened "${targetTable}"!`);
        } else {
          showToast(`Added ${leadsToAddToTable.length} place(s) to table "${targetTable}"!`);
        }
      } catch (err) {
        console.error("Error assigning places to table:", err);
        showToast("Error adding places to table");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }


  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // -------------------------------------------------------------
  // Supabase Database Integration Handlers
  // -------------------------------------------------------------

  async function checkSupabaseStatus(showToastFeedback = false, tableOverride = null) {
    if (!supabaseStatusBtn) return;
    const url = tableOverride
      ? `/api/supabase/status?table=${encodeURIComponent(tableOverride)}`
      : `/api/supabase/status`;
    try {
      const res = await fetch(url);
      const data = await res.json();

      if (data.table) {
        currentSupabaseTable = data.table;
      }

      dbOnline = !!data.connected;
      if (realtimeSyncText && ["Checking DB…", "DB offline", "DB connected"].includes(realtimeSyncText.textContent)) {
        setRealtimeSyncStatus(data.connected ? "connected" : "offline");
      }
      if (data.connected) {
        supabaseStatusBtn.classList.remove("not-configured");
        supabaseStatusBtn.classList.add("connected");
        if (supabaseStatusLabel) {
          supabaseStatusLabel.textContent = `Supabase (${currentSupabaseTable})`;
        }

        if (supabaseModalBanner) {
          supabaseModalBanner.className = "modal-status-banner connected";
          if (supabaseModalBannerText) {
            supabaseModalBannerText.textContent = `Connected to Supabase table '${currentSupabaseTable}' (${data.env || "local"} env)`;
          }
        }
        if (supabaseConnectedInfo) supabaseConnectedInfo.classList.remove("hidden");
        if (supabaseInfoUrl) supabaseInfoUrl.textContent = data.url || "—";
        if (supabaseInfoTable) supabaseInfoTable.textContent = currentSupabaseTable;
        if (supabaseInfoEnv) supabaseInfoEnv.textContent = data.env || "local";
        if (supabaseInfoCount) {
          supabaseInfoCount.textContent = data.total_leads !== null && data.total_leads !== undefined ? data.total_leads : "Ready";
        }

        // Highlight selected table pill
        if (supabaseTablePicker) {
          supabaseTablePicker.forEach((pill) => {
            if (pill.dataset.table === currentSupabaseTable) {
              pill.classList.add("active");
            } else {
              pill.classList.remove("active");
            }
          });
        }

        if (showToastFeedback) showToast(`✓ Connected to '${currentSupabaseTable}'!`);
      } else {
        supabaseStatusBtn.classList.remove("connected");
        supabaseStatusBtn.classList.add("not-configured");
        if (supabaseStatusLabel) supabaseStatusLabel.textContent = `Supabase (${currentSupabaseTable})`;

        if (supabaseModalBanner) {
          supabaseModalBanner.className = "modal-status-banner not-configured";
          if (supabaseModalBannerText) {
            supabaseModalBannerText.textContent = data.error || `Table '${currentSupabaseTable}' not configured or not created in Supabase yet.`;
          }
        }
        if (supabaseConnectedInfo) supabaseConnectedInfo.classList.add("hidden");

        if (showToastFeedback) showToast(data.error || "Supabase not connected. Check .env or SQL schema.");
      }
    } catch (err) {
      dbOnline = false;
      setRealtimeSyncStatus("offline");
      if (supabaseStatusBtn) {
        supabaseStatusBtn.classList.remove("connected");
        supabaseStatusBtn.classList.add("not-configured");
      }
    }
  }

  // Supabase Table Picker Click in Modal
  if (supabaseTablePicker) {
    supabaseTablePicker.forEach((btn) => {
      btn.addEventListener("click", () => {
        supabaseTablePicker.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentSupabaseTable = btn.dataset.table;
        checkSupabaseStatus(true, currentSupabaseTable);
      });
    });
  }

  function openSupabaseModal() {
    if (supabaseModal) {
      supabaseModal.classList.remove("hidden");
      checkSupabaseStatus(false, currentSupabaseTable || null);
    }
  }

  function closeSupabaseModal() {
    if (supabaseModal) {
      supabaseModal.classList.add("hidden");
    }
  }

  if (supabaseStatusBtn) supabaseStatusBtn.addEventListener("click", openSupabaseModal);
  if (closeSupabaseModalBtn) closeSupabaseModalBtn.addEventListener("click", closeSupabaseModal);
  if (modalTestBtn) modalTestBtn.addEventListener("click", () => checkSupabaseStatus(true, currentSupabaseTable || null));
  if (modalRecheckBtn) modalRecheckBtn.addEventListener("click", () => checkSupabaseStatus(true, currentSupabaseTable || null));

  if (supabaseModal) {
    supabaseModal.addEventListener("click", (e) => {
      if (e.target === supabaseModal) closeSupabaseModal();
    });
  }

  // Copy .env template
  if (copyEnvBtn) {
    copyEnvBtn.addEventListener("click", async () => {
      const code = document.getElementById("env-sample-code")?.innerText || "";
      try {
        await navigator.clipboard.writeText(code);
        const originalText = copyEnvBtn.textContent;
        copyEnvBtn.textContent = "✓ Copied!";
        setTimeout(() => { copyEnvBtn.textContent = originalText; }, 2000);
        showToast("Copied Supabase .env template to clipboard");
      } catch (err) {
        showToast("Could not copy to clipboard");
      }
    });
  }

  // Copy SQL schema
  if (copySqlBtn) {
    copySqlBtn.addEventListener("click", async () => {
      try {
        const res = await fetch("/api/supabase/schema");
        const sql = await res.text();
        await navigator.clipboard.writeText(sql);
        const originalText = copySqlBtn.textContent;
        copySqlBtn.textContent = "✓ SQL Copied!";
        setTimeout(() => { copySqlBtn.textContent = originalText; }, 2500);
        showToast("Copied schema to clipboard! Paste into Supabase SQL Editor.");
      } catch (err) {
        showToast("Could not fetch SQL schema to copy");
      }
    });
  }

  // Fetch distinct saved search tables from Supabase (separate categories/searches)
  async function fetchSavedSearches() {
    if (!savedTablesList && !hubSavedTablesList) return;
    try {
      const res = await fetch(`/api/supabase/searches?table=${encodeURIComponent(currentSupabaseTable)}`);
      const data = await res.json();
      if (res.ok && data.searches) {
        savedSearchesList = data.searches;
        renderSavedTablesMenu();
        renderHubSavedTables();
        populateSavedTablesDropdowns();
      }
    } catch (err) {
      console.warn("Could not fetch saved searches", err);
    }
  }

  function renderSavedTablesMenu() {
    if (!savedTablesList) return;
    if (savedTablesCount) savedTablesCount.textContent = savedSearchesList.length;

    if (savedSearchesList.length === 0) {
      savedTablesList.innerHTML = `<div class="menu-empty">No saved searches yet. Save your first batch!</div>`;
      return;
    }

    savedTablesList.innerHTML = "";
    
    // "View All Leads" entry
    const allItem = document.createElement("div");
    allItem.className = "saved-table-item";
    allItem.innerHTML = `
      <div class="saved-table-info">
        <span class="saved-table-name">🌐 All Leads (${escapeHtml(currentSupabaseTable)})</span>
        <span class="saved-table-meta">Global collection</span>
      </div>
      <span class="saved-table-badge">All</span>
    `;
    allItem.addEventListener("click", () => {
      if (savedTablesMenu) savedTablesMenu.classList.add("hidden");
      if (activeTableBadge) activeTableBadge.textContent = "All Leads";
      loadLeadsFromSupabase(null);
    });
    savedTablesList.appendChild(allItem);

    // Each individual search category/query table
    savedSearchesList.forEach((search) => {
      const item = document.createElement("div");
      item.className = "saved-table-item";
      const statusChips = Object.entries(search.statuses || {})
        .map(([st, cnt]) => `${st}: ${cnt}`)
        .join(" • ");
      item.innerHTML = `
        <div class="saved-table-info">
          <span class="saved-table-name">🔍 ${escapeHtml(search.keyword)}</span>
          <span class="saved-table-meta">${escapeHtml(statusChips || "Leads")}</span>
        </div>
        <div class="saved-table-actions">
          <span class="saved-table-badge">${search.count}</span>
          <button type="button" class="saved-table-delete-btn" title="Delete table '${escapeHtml(search.keyword)}' and all leads">🗑️</button>
        </div>
      `;

      const deleteTableBtn = item.querySelector(".saved-table-delete-btn");
      if (deleteTableBtn) {
        deleteTableBtn.addEventListener("click", async (e) => {
          e.stopPropagation();
          const ok = await showConfirmDialog({
            title: `Delete Table: "${search.keyword}"?`,
            message: `Are you sure you want to permanently delete table "${search.keyword}" and all ${search.count} place(s) in it from Supabase?`,
            confirmText: "🗑️ Delete Table",
          });
          if (!ok) return;

          try {
            const resp = await fetch("/api/tables/delete", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                keyword: search.keyword,
                table: currentSupabaseTable || undefined,
              }),
            });
            const res = await resp.json();
            if (res.success) {
              showToast(`Table "${search.keyword}" deleted successfully.`);
              if (currentQuery === search.keyword || (activeTableBadge && activeTableBadge.textContent === search.keyword)) {
                currentLeads = [];
                clearActiveStateFromStorage();
                resultsPanel.classList.add("hidden");
                emptyState.classList.remove("hidden");
                if (activeTableBadge) activeTableBadge.textContent = "Saved Tables";
              }
              fetchSavedSearches();
            } else {
              showToast(`Error deleting table: ${res.error || "Unknown"}`);
            }
          } catch (err) {
            showToast("Network error deleting table");
          }
        });
      }

      item.addEventListener("click", () => {
        if (savedTablesMenu) savedTablesMenu.classList.add("hidden");
        if (activeTableBadge) activeTableBadge.textContent = search.keyword.length > 20 ? search.keyword.slice(0, 18) + "…" : search.keyword;
        loadLeadsFromSupabase(search.keyword, search.table);
      });
      savedTablesList.appendChild(item);
    });
  }

  // Toggle Saved Tables dropdown menu / mobile bottom drawer
  function toggleSavedTablesMenu(forceOpen = null) {
    if (!savedTablesMenu) return;
    const isMobile = window.innerWidth <= 768;
    const isCurrentlyHidden = savedTablesMenu.classList.contains("hidden");
    const shouldOpen = forceOpen !== null ? forceOpen : isCurrentlyHidden;

    if (shouldOpen) {
      savedTablesMenu.classList.remove("hidden");
      if (savedTablesBackdrop && isMobile) savedTablesBackdrop.classList.remove("hidden");
      fetchSavedSearches();
    } else {
      savedTablesMenu.classList.add("hidden");
      if (savedTablesBackdrop) savedTablesBackdrop.classList.add("hidden");
    }
  }

  if (savedTablesBtn) {
    savedTablesBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleSavedTablesMenu();
    });
  }

  if (closeSavedTablesBtn) {
    closeSavedTablesBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleSavedTablesMenu(false);
    });
  }

  if (savedTablesBackdrop) {
    savedTablesBackdrop.addEventListener("click", () => {
      toggleSavedTablesMenu(false);
    });
  }

  document.addEventListener("click", (e) => {
    if (savedTablesMenu && !savedTablesMenu.classList.contains("hidden")) {
      const isMobile = window.innerWidth <= 768;
      if (!isMobile && !savedTablesMenu.contains(e.target) && (!savedTablesBtn || !savedTablesBtn.contains(e.target))) {
        savedTablesMenu.classList.add("hidden");
      }
    }
  });

  // -------------------------------------------------------------
  // Single Table & Views Hub Modal Logic
  // -------------------------------------------------------------
  function openTableHubModal() {
    if (!tableHubModal) return;
    tableHubModal.classList.remove("hidden");

    // Sync active view highlights
    const isTable = viewTableBtn && viewTableBtn.classList.contains("active");
    if (hubSwitchTableBtn) hubSwitchTableBtn.classList.toggle("active", isTable);
    if (hubSwitchCardsBtn) hubSwitchCardsBtn.classList.toggle("active", !isTable);

    renderHubSavedTables();
    fetchSavedSearches();
  }

  function closeTableHubModal() {
    if (tableHubModal) tableHubModal.classList.add("hidden");
  }

  function renderHubSavedTables() {
    if (!hubSavedTablesList) return;
    if (hubSavedTablesCount) hubSavedTablesCount.textContent = savedSearchesList.length;

    if (!savedSearchesList || savedSearchesList.length === 0) {
      hubSavedTablesList.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 1.25rem 0.5rem; font-size: 0.8rem;">No saved tables in database yet. Save your first batch!</div>`;
      return;
    }

    hubSavedTablesList.innerHTML = "";

    // "View All Leads" entry in Hub
    const allRow = document.createElement("div");
    allRow.className = "hub-saved-table-row";
    allRow.innerHTML = `
      <span style="font-size: 1rem; line-height: 1;">🌐</span>
      <span class="hub-table-name">All Leads (${escapeHtml(currentSupabaseTable)})</span>
      <span class="hub-table-badge">All</span>
    `;
    allRow.addEventListener("click", () => {
      closeTableHubModal();
      if (activeTableBadge) activeTableBadge.textContent = "All Leads";
      loadLeadsFromSupabase(null);
    });
    hubSavedTablesList.appendChild(allRow);

    savedSearchesList.forEach((search) => {
      const row = document.createElement("div");
      const isCurrent = currentQuery && currentQuery.toLowerCase() === search.keyword.toLowerCase();
      row.className = `hub-saved-table-row ${isCurrent ? 'active' : ''}`;
      row.title = `Switch to table "${search.keyword}"`;

      row.innerHTML = `
        <span style="font-size: 1rem; line-height: 1;">📁</span>
        <span class="hub-table-name">${escapeHtml(search.keyword)}</span>
        <span class="hub-table-badge">${search.count} place${search.count === 1 ? '' : 's'}</span>
        <button type="button" class="hub-table-del-btn" title="Delete table '${escapeHtml(search.keyword)}'">🗑️</button>
      `;

      // Click row to switch to table
      row.addEventListener("click", (e) => {
        if (e.target.closest(".hub-table-del-btn")) return;
        closeTableHubModal();
        if (activeTableBadge) activeTableBadge.textContent = search.keyword.length > 20 ? search.keyword.slice(0, 18) + "…" : search.keyword;
        loadLeadsFromSupabase(search.keyword, search.table);
      });

      // Delete table button handler
      const delBtn = row.querySelector(".hub-table-del-btn");
      if (delBtn) {
        delBtn.addEventListener("click", async (e) => {
          e.stopPropagation();
          const ok = await showConfirmDialog({
            title: `Delete Table: "${search.keyword}"?`,
            message: `Are you sure you want to permanently delete table "${search.keyword}" and all ${search.count} place(s) in it from Supabase?`,
            confirmText: "🗑️ Delete Table",
          });
          if (!ok) return;

          try {
            const resp = await fetch("/api/tables/delete", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                keyword: search.keyword,
                table: currentSupabaseTable || undefined,
              }),
            });
            const res = await resp.json();
            if (res.success) {
              showToast(`Table "${search.keyword}" deleted successfully.`);
              if (currentQuery === search.keyword || (activeTableBadge && activeTableBadge.textContent === search.keyword)) {
                currentLeads = [];
                clearActiveStateFromStorage();
                resultsPanel.classList.add("hidden");
                emptyState.classList.remove("hidden");
                if (activeTableBadge) activeTableBadge.textContent = "Saved Tables";
              }
              await fetchSavedSearches();
              renderHubSavedTables();
            } else {
              showToast(`Error deleting table: ${res.error || "Unknown"}`);
            }
          } catch (err) {
            showToast("Network error deleting table");
          }
        });
      }

      hubSavedTablesList.appendChild(row);
    });
  }

  // Hub Modal Event Handlers
  if (closeTableHubBtn) closeTableHubBtn.addEventListener("click", closeTableHubModal);

  if (hubSwitchTableBtn) {
    hubSwitchTableBtn.addEventListener("click", () => {
      setView("table");
      closeTableHubModal();
      if (tableWrapper && currentLeads && currentLeads.length > 0) {
        tableWrapper.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }

  if (hubSwitchCardsBtn) {
    hubSwitchCardsBtn.addEventListener("click", () => {
      setView("cards");
      closeTableHubModal();
      if (cardsContainer && currentLeads && currentLeads.length > 0) {
        cardsContainer.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }

  if (hubCreateTableBtn) {
    hubCreateTableBtn.addEventListener("click", () => {
      closeTableHubModal();
      openNewTableModal();
    });
  }

  if (hubLoadAllBtn) {
    hubLoadAllBtn.addEventListener("click", () => {
      closeTableHubModal();
      loadLeadsFromSupabase(null);
    });
  }

  if (hubExportCsvBtn) {
    hubExportCsvBtn.addEventListener("click", () => {
      closeTableHubModal();
      downloadCsvBtn.click();
    });
  }

  if (tableHubModal) {
    tableHubModal.addEventListener("click", (e) => {
      if (e.target === tableHubModal) closeTableHubModal();
    });
  }

  // Save current leads to Supabase - ONLY saves selected or filtered leads
  if (saveSupabaseBtn) {
    saveSupabaseBtn.addEventListener("click", async () => {
      const leadsToSave = getSelectedOrFilteredLeads();
      if (!leadsToSave || leadsToSave.length === 0) {
        showToast("No leads match current selection or filter to save.");
        return;
      }
      saveSupabaseBtn.disabled = true;
      if (saveSupabaseText) saveSupabaseText.textContent = "Saving...";
      if (mobileDockSyncText) mobileDockSyncText.textContent = "Saving...";

      try {
        const res = await fetch("/api/supabase/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            leads: leadsToSave,
            query: currentQuery,
            table: currentSupabaseTable,
          }),
        });
        const result = await res.json();
        if (res.ok && result.success) {
          showToast(`⚡ Saved ${result.count} leads to table '${result.table}'!`);
          checkSupabaseStatus(false, currentSupabaseTable);
          fetchSavedSearches();
        } else if (result.needs_schema) {
          showToast(`⚠️ Table '${currentSupabaseTable}' not found in Supabase. Please run the SQL schema.`);
          openSupabaseModal();
        } else if (!result.configured) {
          showToast("⚠️ Supabase not configured in .env. Click Supabase to set up.");
          openSupabaseModal();
        } else {
          showToast(`Supabase save error: ${result.error || "Unknown error"}`);
        }
      } catch (err) {
        showToast(`Network error: ${err.message}`);
      } finally {
        saveSupabaseBtn.disabled = false;
        updateSelectionAndFilterUI();
      }
    });
  }

  // Load leads from Supabase (supports specific keyword table separation and table override)
  async function loadLeadsFromSupabase(keyword = null, tableOverride = null) {
    closeSupabaseModal();
    const effectiveTable = tableOverride || currentSupabaseTable;
    const queryDesc = keyword ? `'${keyword}'` : `all in '${effectiveTable}'`;
    showToast(`Fetching ${queryDesc}...`);
    try {
      let url = `/api/supabase/leads?limit=500&table=${encodeURIComponent(effectiveTable)}`;
      if (keyword) {
        url += `&keyword=${encodeURIComponent(keyword)}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok && data.leads && data.leads.length > 0) {
        currentLeads = data.leads;
        currentQuery = keyword ? keyword : `Supabase (${currentSupabaseTable})`;
        if (activeTableBadge && keyword) {
          activeTableBadge.textContent = keyword.length > 20 ? keyword.slice(0, 18) + "…" : keyword;
        } else if (activeTableBadge) {
          activeTableBadge.textContent = "Saved Tables";
        }
        selectedLeadKeys.clear();
        resultsPanel.classList.remove("hidden");
        emptyState.classList.add("hidden");
        renderResults(currentLeads);
        saveActiveStateToStorage();
        showToast(`Loaded ${data.leads.length} leads for ${keyword || currentSupabaseTable}!`);
      } else if (data.leads && data.leads.length === 0) {
        showToast(`No leads found in table '${currentSupabaseTable}'${keyword ? ` for '${keyword}'` : ""}.`);
      } else {
        showToast(`Could not load leads from '${currentSupabaseTable}'. Check configuration.`);
        openSupabaseModal();
      }
    } catch (err) {
      showToast(`Error fetching leads from Supabase: ${err.message}`);
    }
  }

  if (loadSupabaseBtn) loadSupabaseBtn.addEventListener("click", () => loadLeadsFromSupabase(null));
  const checkAeoBtn = document.getElementById("check-aeo-btn");
  if (checkAeoBtn) checkAeoBtn.addEventListener("click", checkAeoForLeads);
  if (modalLoadLeadsBtn) modalLoadLeadsBtn.addEventListener("click", () => loadLeadsFromSupabase(null));

  const navSavedTablesBtn = document.getElementById("nav-saved-tables-btn");
  const emptyLoadTablesBtn = document.getElementById("empty-load-tables-btn");

  if (navSavedTablesBtn) {
    navSavedTablesBtn.addEventListener("click", () => {
      openTableHubModal();
    });
  }

  if (emptyLoadTablesBtn) {
    emptyLoadTablesBtn.addEventListener("click", () => {
      openTableHubModal();
    });
  }

  // Restore state from localStorage on page refresh (F5) so nothing disappears
  function restoreStateFromStorage() {
    try {
      const cachedStr = localStorage.getItem("places_cached_leads");
      const cachedQuery = localStorage.getItem("places_active_query");
      const cachedTable = localStorage.getItem("places_active_table");
      const cachedView = localStorage.getItem("places_active_view");
      const cachedFilter = localStorage.getItem("places_active_filter");

      if (cachedStr) {
        const parsed = JSON.parse(cachedStr);
        if (Array.isArray(parsed) && parsed.length > 0) {
          currentLeads = parsed;
          currentQuery = cachedQuery || "Saved Places";
          if (cachedTable) currentSupabaseTable = cachedTable;

          if (queryInput && cachedQuery && !cachedQuery.startsWith("Supabase")) {
            queryInput.value = cachedQuery;
          }
          if (activeTableBadge && cachedQuery) {
            activeTableBadge.textContent = cachedQuery.length > 20 ? cachedQuery.slice(0, 18) + "…" : cachedQuery;
          }

          if (cachedFilter) {
            selectedStatusFilter = cachedFilter;
            document.querySelectorAll("#lead-pipeline-bar .pipeline-pill").forEach((b) => {
              b.classList.toggle("active", b.dataset.status === cachedFilter);
            });
          }

          resultsPanel.classList.remove("hidden");
          emptyState.classList.add("hidden");
          if (mobileDock) mobileDock.classList.remove("hidden");

          const effectiveView = window.innerWidth <= 768 ? "cards" : (cachedView || "table");
          setView(effectiveView);
          renderResults(currentLeads);

          // Silently revalidate against Supabase in background
          if (cachedQuery && !cachedQuery.startsWith("Supabase")) {
            fetch(`/api/supabase/leads?limit=500&keyword=${encodeURIComponent(cachedQuery)}`)
              .then((r) => r.json())
              .then((d) => {
                if (d && d.leads && d.leads.length > 0) {
                  currentLeads = d.leads;
                  saveActiveStateToStorage();
                  renderResults(currentLeads);
                }
              })
              .catch(() => {});
          }
        }
      }
    } catch (err) {
      console.warn("Could not restore state from storage:", err);
    }
  }

  // Restore immediately on load so refresh reopens the exact same view!
  restoreStateFromStorage();

  // Initialize Supabase status on page load (auto-queries environment table: 'leads' on Vercel, 'leads_local' locally)
  checkSupabaseStatus(false, null).then(() => fetchSavedSearches());
});
