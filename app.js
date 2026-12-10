/**
 * Whiskers & Paws - Cat Adoption Shelter System
 * Handles catalogue rendering, genuine questionnaire verification,
 * Personal ID recording, and organizer admin dashboard with local storage.
 */

// Initial Seed Data for the Shelter
const INITIAL_CATS = [
  {
    id: "CAT-001",
    name: "Oliver",
    breed: "Domestic Shorthair (Ginger Tabby)",
    age: "1.5 years",
    gender: "Male (Neutered)",
    tags: ["Vaccinated", "Affectionate", "Good with Kids"],
    description: "Oliver was rescued during a rainy evening. He is gentle, loves curling up in warm laps, and purrs instantly when greeted.",
    status: "available",
    image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: "CAT-002",
    name: "Luna",
    breed: "British Shorthair Mix",
    age: "2 years",
    gender: "Female (Spayed)",
    tags: ["Calm", "Microchipped", "Indoor Lover"],
    description: "A calm, dignified lady with round copper eyes. She enjoys lounging by sunny window perches and peaceful environments.",
    status: "available",
    image: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: "CAT-003",
    name: "Milo & Otis",
    breed: "Tuxedo Siblings",
    age: "8 months",
    gender: "Bonded Pair (Neutered)",
    tags: ["Bonded Pair", "Playful", "Curious"],
    description: "Inseparable brother and sister duo who do everything together. Best suited for an active household looking for double the joy.",
    status: "available",
    image: "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: "CAT-004",
    name: "Bella",
    breed: "Calico",
    age: "3 years",
    gender: "Female (Spayed)",
    tags: ["Sweet", "Quiet", "Gentle"],
    description: "Bella is a gentle soul who takes a day or two to warm up, after which she becomes your most loyal and attentive shadow.",
    status: "available",
    image: "https://images.unsplash.com/photo-1561948955-570b270e7c36?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: "CAT-005",
    name: "Simba",
    breed: "Maine Coon Cross",
    age: "4 years",
    gender: "Male (Neutered)",
    tags: ["Fluffy", "Talkative", "Friendly"],
    description: "Simba is a majestic gentle giant with a magnificent coat. He loves chin scratches and chirping conversations.",
    status: "adopted",
    image: "https://images.unsplash.com/photo-1543852786-1cf6624b9987?auto=format&fit=crop&w=700&q=80",
    adoptedBy: {
      adopterName: "Marcus Vance",
      personalId: "900315-14-5589",
      email: "marcus.v@example.com",
      phone: "+60 17-889 1234",
      address: "18 Jalan Damai, Subang Jaya",
      housingType: "Own House / Landed Property",
      hoursAlone: "0 - 3 hours",
      financialReadiness: "Fully Prepared and Budgeted",
      qExperience: "Grew up with 2 Maine Coons for 12 years. Very familiar with high-grooming and diet needs.",
      qCommitment: "My family owns our permanent residence. Simba has dedicated space and vet coverage.",
      dateAdopted: "2026-03-01 14:30"
    }
  },
  {
    id: "CAT-006",
    name: "Cleo",
    breed: "Siamese Mix",
    age: "1 year",
    gender: "Female (Spayed)",
    tags: ["Playful", "Energetic", "Vocal"],
    description: "Cleo is full of curiosity and energy! She will follow you around the house and loves chasing feather toys.",
    status: "available",
    image: "https://images.unsplash.com/photo-1513360309081-36f20ca6335a?auto=format&fit=crop&w=700&q=80"
  }
];

const STORAGE_KEYS = {
  CATS: "whiskers_paws_cats_v1",
  ADOPTIONS: "whiskers_paws_adoptions_v1"
};

// State
let cats = [];
let adoptions = [];
let selectedCatForAdoption = null;
let currentFilter = "all";
let searchQuery = "";

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  loadData();
  setupEventListeners();
  renderCatalogue();
  updateStats();
  renderAdminTables();
});

// Load data from LocalStorage or Defaults
function loadData() {
  const storedCats = localStorage.getItem(STORAGE_KEYS.CATS);
  const storedAdoptions = localStorage.getItem(STORAGE_KEYS.ADOPTIONS);

  if (storedCats) {
    try {
      cats = JSON.parse(storedCats);
    } catch (e) {
      cats = [...INITIAL_CATS];
    }
  } else {
    cats = JSON.parse(JSON.stringify(INITIAL_CATS));
    saveData();
  }

  if (storedAdoptions) {
    try {
      adoptions = JSON.parse(storedAdoptions);
    } catch (e) {
      adoptions = [];
    }
  } else {
    // Collect any pre-adopted cat into adoptions array
    adoptions = [];
    cats.forEach(cat => {
      if (cat.status === "adopted" && cat.adoptedBy) {
        adoptions.push({
          recordId: "REC-" + Date.now().toString(36).toUpperCase(),
          catId: cat.id,
          catName: cat.name,
          catBreed: cat.breed,
          catImage: cat.image,
          ...cat.adoptedBy
        });
      }
    });
    saveData();
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEYS.CATS, JSON.stringify(cats));
  localStorage.setItem(STORAGE_KEYS.ADOPTIONS, JSON.stringify(adoptions));
}

// Reset sample data
function resetToDefaultData() {
  if (confirm("Reset all catalogue and adoption data to initial demo state?")) {
    cats = JSON.parse(JSON.stringify(INITIAL_CATS));
    adoptions = [];
    cats.forEach(cat => {
      if (cat.status === "adopted" && cat.adoptedBy) {
        adoptions.push({
          recordId: "REC-" + Date.now().toString(36).toUpperCase(),
          catId: cat.id,
          catName: cat.name,
          catBreed: cat.breed,
          catImage: cat.image,
          ...cat.adoptedBy
        });
      }
    });
    saveData();
    renderCatalogue();
    updateStats();
    renderAdminTables();
    showToast("Demo data reset successfully!");
  }
}

// Event Listeners
function setupEventListeners() {
  // Search input
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value.toLowerCase().trim();
      renderCatalogue();
    });
  }

  // Filter buttons
  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      renderCatalogue();
    });
  });

  // Modal close handlers
  document.getElementById("closeModalBtn").addEventListener("click", closeAdoptionModal);
  document.getElementById("adoptionModal").addEventListener("click", (e) => {
    if (e.target.id === "adoptionModal") closeAdoptionModal();
  });

  document.getElementById("closeAdminBtn").addEventListener("click", closeAdminModal);
  document.getElementById("adminModal").addEventListener("click", (e) => {
    if (e.target.id === "adminModal") closeAdminModal();
  });

  document.getElementById("openAdminBtn").addEventListener("click", openAdminModal);

  document.getElementById("closeQdBtn").addEventListener("click", closeDossierModal);
  document.getElementById("questionnaireDetailModal").addEventListener("click", (e) => {
    if (e.target.id === "questionnaireDetailModal") closeDossierModal();
  });

  // Stepper buttons
  document.getElementById("goToStep2Btn").addEventListener("click", validateAndGoToStep2);
  document.getElementById("backToStep1Btn").addEventListener("click", () => showStep(1));
  document.getElementById("goToStep3Btn").addEventListener("click", validateAndGoToStep3);
  document.getElementById("backToStep2Btn").addEventListener("click", () => showStep(2));

  // Form submission
  document.getElementById("adoptionForm").addEventListener("submit", handleAdoptionSubmit);

  // Admin tabs
  const adminTabs = document.querySelectorAll(".admin-tab");
  adminTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      adminTabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      const tabName = tab.dataset.tab;
      document.getElementById("adminTabAdoptions").classList.toggle("hidden", tabName !== "adoptions");
      document.getElementById("adminTabCats").classList.toggle("hidden", tabName !== "cats");
    });
  });

  // Reset button
  document.getElementById("resetDataBtn").addEventListener("click", resetToDefaultData);
}

// Render Catalogue Cards
function renderCatalogue() {
  const container = document.getElementById("catsGrid");
  container.innerHTML = "";

  const filteredCats = cats.filter(cat => {
    const matchesFilter =
      currentFilter === "all" ||
      (currentFilter === "available" && cat.status === "available") ||
      (currentFilter === "adopted" && cat.status === "adopted");

    const matchesSearch =
      cat.name.toLowerCase().includes(searchQuery) ||
      cat.breed.toLowerCase().includes(searchQuery) ||
      cat.tags.some(tag => tag.toLowerCase().includes(searchQuery)) ||
      cat.description.toLowerCase().includes(searchQuery);

    return matchesFilter && matchesSearch;
  });

  if (filteredCats.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 3rem 1rem; color: var(--text-muted);">
        <h3>No shelter cats matched your search criteria</h3>
        <p>Try clearing filters or search terms.</p>
      </div>
    `;
    return;
  }

  filteredCats.forEach(cat => {
    const isAdopted = cat.status === "adopted";
    const card = document.createElement("div");
    card.className = "cat-card";

    const tagsHtml = cat.tags.map(t => `<span class="cat-tag">${t}</span>`).join("");

    card.innerHTML = `
      <div class="cat-image-wrapper">
        <img class="cat-image" src="${cat.image}" alt="${cat.name} the ${cat.breed}" loading="lazy">
        <span class="badge card-status-badge ${isAdopted ? 'badge-adopted' : 'badge-available'}">
          ${isAdopted ? 'Adopted ❤️' : 'Available'}
        </span>
      </div>
      <div class="cat-details">
        <div class="cat-header">
          <h3 class="cat-name">${cat.name}</h3>
          <span class="cat-breed">${cat.age} • ${cat.gender}</span>
        </div>
        <p class="muted" style="font-size: 0.88rem; margin-bottom: 0.6rem;">${cat.breed}</p>
        <div class="cat-meta-tags">
          ${tagsHtml}
        </div>
        <p class="cat-desc">${cat.description}</p>
        <div class="cat-card-footer">
          <span class="cat-fee">Adoption Fee: <strong>Sponsored (Free)</strong></span>
          ${
            isAdopted
              ? `<span class="adopted-info-tag">✓ Found a Home</span>`
              : `<button class="btn btn-primary btn-small" onclick="startAdoption('${cat.id}')">Adopt ${cat.name} 🐾</button>`
          }
        </div>
      </div>
    `;

    container.appendChild(card);
  });
}

// Update Top Statistics
function updateStats() {
  const total = cats.length;
  const available = cats.filter(c => c.status === "available").length;
  const adopted = cats.filter(c => c.status === "adopted").length;

  document.getElementById("statAvailable").textContent = available;
  document.getElementById("statAdopted").textContent = adopted;
  document.getElementById("statTotal").textContent = total;

  document.getElementById("adminAdoptedCount").textContent = adopted;
  document.getElementById("adminTotalCats").textContent = total;
}

// Open Adoption Flow Modal
window.startAdoption = function(catId) {
  const cat = cats.find(c => c.id === catId);
  if (!cat || cat.status === "adopted") {
    alert("This cat is no longer available for adoption.");
    return;
  }

  selectedCatForAdoption = cat;
  document.getElementById("modalCatTitle").textContent = `Adopt ${cat.name}`;
  document.getElementById("modalCatBanner").innerHTML = `
    <img src="${cat.image}" class="summary-img" alt="${cat.name}">
    <div class="summary-details">
      <h4>${cat.name} (${cat.breed})</h4>
      <p>Cat Shelter ID: <strong>${cat.id}</strong> • Age: ${cat.age} • ${cat.gender}</p>
    </div>
  `;

  // Reset form
  document.getElementById("adoptionForm").reset();
  showStep(1);

  document.getElementById("adoptionModal").classList.remove("hidden");
};

function closeAdoptionModal() {
  document.getElementById("adoptionModal").classList.add("hidden");
  selectedCatForAdoption = null;
}

// Multi-Step Form Navigation
function showStep(stepNum) {
  const stepPanes = [document.getElementById("step1"), document.getElementById("step2"), document.getElementById("step3")];
  const stepIndicators = [document.getElementById("stepIndicator1"), document.getElementById("stepIndicator2"), document.getElementById("stepIndicator3")];

  stepPanes.forEach((pane, idx) => {
    pane.classList.toggle("hidden", idx !== stepNum - 1);
  });

  stepIndicators.forEach((ind, idx) => {
    ind.classList.remove("active", "completed");
    if (idx + 1 === stepNum) {
      ind.classList.add("active");
    } else if (idx + 1 < stepNum) {
      ind.classList.add("completed");
    }
  });
}

function validateAndGoToStep2() {
  const fullName = document.getElementById("adopterFullName").value.trim();
  const personalId = document.getElementById("adopterPersonalId").value.trim();
  const email = document.getElementById("adopterEmail").value.trim();
  const phone = document.getElementById("adopterPhone").value.trim();
  const address = document.getElementById("adopterAddress").value.trim();

  if (!fullName || !personalId || !email || !phone || !address) {
    alert("Please complete all required fields including your Personal ID before proceeding.");
    return;
  }

  if (personalId.length < 5) {
    alert("Please enter a valid Personal ID, IC, or Passport number.");
    return;
  }

  showStep(2);
}

function validateAndGoToStep3() {
  const housingType = document.querySelector('input[name="housingType"]:checked');
  const hoursAlone = document.querySelector('input[name="hoursAlone"]:checked');
  const financialReadiness = document.querySelector('input[name="financialReadiness"]:checked');
  const experience = document.getElementById("qExperience").value.trim();
  const commitment = document.getElementById("qCommitment").value.trim();

  if (!housingType || !hoursAlone || !financialReadiness || !experience || !commitment) {
    alert("Please answer all questionnaire questions to test adoption suitability.");
    return;
  }

  // Populate Step 3 review summary
  const summaryBox = document.getElementById("reviewSummaryBox");
  summaryBox.innerHTML = `
    <div class="review-item">
      <span class="review-label">Selected Cat:</span>
      <span class="review-val">${selectedCatForAdoption.name} (${selectedCatForAdoption.id})</span>
    </div>
    <div class="review-item">
      <span class="review-label">Applicant Name:</span>
      <span class="review-val">${document.getElementById("adopterFullName").value.trim()}</span>
    </div>
    <div class="review-item">
      <span class="review-label">Personal ID / IC / Passport:</span>
      <span class="review-val"><span class="id-badge">${document.getElementById("adopterPersonalId").value.trim()}</span></span>
    </div>
    <div class="review-item">
      <span class="review-label">Contact:</span>
      <span class="review-val">${document.getElementById("adopterPhone").value.trim()} • ${document.getElementById("adopterEmail").value.trim()}</span>
    </div>
    <div class="review-item">
      <span class="review-label">Housing Type:</span>
      <span class="review-val">${housingType.value}</span>
    </div>
    <div class="review-item">
      <span class="review-label">Hours Left Alone:</span>
      <span class="review-val">${hoursAlone.value}</span>
    </div>
    <div class="review-item">
      <span class="review-label">Financial Vet Readiness:</span>
      <span class="review-val">${financialReadiness.value}</span>
    </div>
  `;

  showStep(3);
}

// Submission
function handleAdoptionSubmit(e) {
  e.preventDefault();

  if (!selectedCatForAdoption) return;

  const agreeTruth = document.getElementById("agreeTruth").checked;
  const agreeWelfare = document.getElementById("agreeWelfare").checked;

  if (!agreeTruth || !agreeWelfare) {
    alert("Please check both agreement boxes certifying genuineness and welfare compliance.");
    return;
  }

  const adopterDetails = {
    adopterName: document.getElementById("adopterFullName").value.trim(),
    personalId: document.getElementById("adopterPersonalId").value.trim(),
    email: document.getElementById("adopterEmail").value.trim(),
    phone: document.getElementById("adopterPhone").value.trim(),
    address: document.getElementById("adopterAddress").value.trim(),
    housingType: document.querySelector('input[name="housingType"]:checked').value,
    hoursAlone: document.querySelector('input[name="hoursAlone"]:checked').value,
    financialReadiness: document.querySelector('input[name="financialReadiness"]:checked').value,
    qExperience: document.getElementById("qExperience").value.trim(),
    qCommitment: document.getElementById("qCommitment").value.trim(),
    dateAdopted: new Date().toLocaleString()
  };

  // 1. Update the cat in array
  const targetCat = cats.find(c => c.id === selectedCatForAdoption.id);
  if (targetCat) {
    targetCat.status = "adopted";
    targetCat.adoptedBy = adopterDetails;
  }

  // 2. Add to adoptions record array
  const newRecord = {
    recordId: "REC-" + Date.now().toString(36).toUpperCase(),
    catId: targetCat.id,
    catName: targetCat.name,
    catBreed: targetCat.breed,
    catImage: targetCat.image,
    ...adopterDetails
  };
  adoptions.unshift(newRecord);

  // 3. Save to LocalStorage
  saveData();

  // 4. Update UI
  renderCatalogue();
  updateStats();
  renderAdminTables();
  closeAdoptionModal();

  showToast(`🎉 Congratulations! You have successfully submitted adoption verification for ${targetCat.name}!`);
  alert(`Thank you, ${adopterDetails.adopterName}!\n\nYour adoption request for ${targetCat.name} has been processed and saved. The shelter organizer has recorded your Personal ID (${adopterDetails.personalId}) and questionnaire.\n\nYou may check the "Admin Portal" button in the top navigation to view the logged record!`);
}

// Admin Portal Handlers
function openAdminModal() {
  renderAdminTables();
  document.getElementById("adminModal").classList.remove("hidden");
}

function closeAdminModal() {
  document.getElementById("adminModal").classList.add("hidden");
}

function renderAdminTables() {
  // Table 1: Adoptions
  const adoptionsBody = document.getElementById("adoptionsTableBody");
  const noAdoptionsMsg = document.getElementById("noAdoptionsMsg");
  adoptionsBody.innerHTML = "";

  if (adoptions.length === 0) {
    noAdoptionsMsg.classList.remove("hidden");
  } else {
    noAdoptionsMsg.classList.add("hidden");
    adoptions.forEach(record => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><small class="muted">${record.dateAdopted}</small></td>
        <td>
          <div style="display:flex; align-items:center; gap: 0.6rem;">
            <img src="${record.catImage}" style="width:36px; height:36px; border-radius:4px; object-fit:cover;">
            <div>
              <strong>${record.catName}</strong>
              <div class="muted" style="font-size:0.75rem;">${record.catId}</div>
            </div>
          </div>
        </td>
        <td><strong>${record.adopterName}</strong></td>
        <td><span class="id-badge">${record.personalId}</span></td>
        <td>
          <div>${record.phone}</div>
          <small class="muted">${record.email}</small>
        </td>
        <td>
          <div style="font-size:0.85rem;"><strong>${record.housingType}</strong></div>
          <small class="muted">Alone: ${record.hoursAlone}</small>
        </td>
        <td>
          <div style="display: flex; gap: 0.4rem;">
            <button class="btn btn-secondary btn-small" onclick="viewDossier('${record.recordId}')">View Dossier</button>
            <button class="btn btn-outline-danger btn-small" onclick="revokeAdoption('${record.catId}', '${record.recordId}')" title="Return cat to available list">Revoke</button>
          </div>
        </td>
      `;
      adoptionsBody.appendChild(tr);
    });
  }

  // Table 2: All Cats Inventory
  const catsBody = document.getElementById("catsTableBody");
  catsBody.innerHTML = "";
  cats.forEach(c => {
    const isAdopted = c.status === "adopted";
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><code>${c.id}</code></td>
      <td><img src="${c.image}" style="width:40px; height:40px; border-radius:6px; object-fit:cover;"></td>
      <td>
        <strong>${c.name}</strong>
        <div class="muted" style="font-size:0.78rem;">${c.breed}</div>
      </td>
      <td>${c.age} / ${c.gender}</td>
      <td>
        <span class="badge ${isAdopted ? 'badge-adopted' : 'badge-available'}">
          ${isAdopted ? 'Adopted' : 'Available'}
        </span>
      </td>
      <td>
        ${
          isAdopted && c.adoptedBy
            ? `<strong>${c.adoptedBy.adopterName}</strong><br><span class="id-badge">${c.adoptedBy.personalId}</span>`
            : `<span class="muted">— Available —</span>`
        }
      </td>
      <td>
        ${
          isAdopted
            ? `<button class="btn btn-outline-danger btn-small" onclick="revokeAdoption('${c.id}')">Make Available</button>`
            : `<span class="muted" style="font-size:0.85rem;">In Sanctuary</span>`
        }
      </td>
    `;
    catsBody.appendChild(tr);
  });
}

// View Full Dossier / Questionnaire
window.viewDossier = function(recordId) {
  const record = adoptions.find(r => r.recordId === recordId);
  if (!record) return;

  document.getElementById("qdApplicantName").textContent = `${record.adopterName} — Adoption Dossier`;
  const container = document.getElementById("qdContent");

  container.innerHTML = `
    <div class="dossier-section">
      <h4>Cat Information</h4>
      <div class="dossier-row"><strong>Adopted Cat:</strong> ${record.catName} (${record.catBreed}) [ID: ${record.catId}]</div>
      <div class="dossier-row"><strong>Date of Adoption:</strong> ${record.dateAdopted}</div>
    </div>

    <div class="dossier-section">
      <h4>Adopter Identity & Verification</h4>
      <div class="dossier-row"><strong>Full Legal Name:</strong> ${record.adopterName}</div>
      <div class="dossier-row"><strong>Government ID / IC:</strong> <span class="id-badge">${record.personalId}</span></div>
      <div class="dossier-row"><strong>Contact Phone:</strong> ${record.phone}</div>
      <div class="dossier-row"><strong>Email Address:</strong> ${record.email}</div>
      <div class="dossier-row"><strong>Residential Address:</strong> ${record.address}</div>
    </div>

    <div class="dossier-section">
      <h4>Genuineness Questionnaire Responses</h4>
      <div class="dossier-qa">
        <p><strong>1. Housing Situation:</strong></p>
        <p class="muted">${record.housingType}</p>
      </div>
      <div class="dossier-qa">
        <p><strong>2. Daily Hours Left Alone:</strong></p>
        <p class="muted">${record.hoursAlone}</p>
      </div>
      <div class="dossier-qa">
        <p><strong>3. Medical & Vet Financial Readiness:</strong></p>
        <p class="muted">${record.financialReadiness}</p>
      </div>
      <div class="dossier-qa">
        <p><strong>4. Prior Pet Experience:</strong></p>
        <p class="muted">${escapeHtml(record.qExperience)}</p>
      </div>
      <div class="dossier-qa">
        <p><strong>5. Long-term Contingency Plan:</strong></p>
        <p class="muted">${escapeHtml(record.qCommitment)}</p>
      </div>
    </div>
  `;

  document.getElementById("questionnaireDetailModal").classList.remove("hidden");
};

function closeDossierModal() {
  document.getElementById("questionnaireDetailModal").classList.add("hidden");
}

// Revoke / Reset Adoption of a Cat
window.revokeAdoption = function(catId, recordId) {
  if (!confirm("Are you sure you want to cancel this adoption record and return this cat to the available list?")) {
    return;
  }

  const cat = cats.find(c => c.id === catId);
  if (cat) {
    cat.status = "available";
    delete cat.adoptedBy;
  }

  if (recordId) {
    adoptions = adoptions.filter(r => r.recordId !== recordId);
  } else {
    adoptions = adoptions.filter(r => r.catId !== catId);
  }

  saveData();
  renderCatalogue();
  updateStats();
  renderAdminTables();
  showToast("Cat returned to available shelter inventory.");
};

// Toast Helper
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  setTimeout(() => {
    toast.classList.add("hidden");
  }, 4000);
}

// Simple HTML escaping helper
function escapeHtml(text) {
  if (!text) return "";
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}
