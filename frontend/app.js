/**
 * TrustLocal — Complete Interactive App Logic
 * Supports all 9 screens shown in the mockup with state persistence,
 * multi-step booking, live tracking, partner mode, and multi-language support.
 */

// =============================================================================
// 1. DATA & TRANSLATIONS
// =============================================================================

const translations = {
  en: {
    tagline: "Local Experts. At Your Service.",
    heroTitle: "Home Services<br>Made Simple",
    heroCopy: "Trusted local professionals for everyday needs.",
    searchPlaceholder: "Search for a service...",
    catElectrician: "Electrician",
    catPlumber: "Plumber",
    catAC: "AC Service",
    catCarpenter: "Carpenter",
    catAppliance: "Appliance Repair",
    catPainter: "Painter",
    catCleaning: "Cleaning",
    catPestControl: "Pest Control",
    catMore: "More Services",
    verifiedPros: "Verified<br>Professionals",
    upfrontPricing: "Upfront<br>Pricing",
    quickService: "Quick<br>Service",
    commonServices: "Common Services",
    viewNearby: "View Nearby Plumbers"
  },
  hi: {
    tagline: "स्थानीय विशेषज्ञ। आपकी सेवा में।",
    heroTitle: "घरेलू सेवाएँ<br>हुईं आसान",
    heroCopy: "दैनिक ज़रूरतों के लिए भरोसेमंद स्थानीय पेशेवर।",
    searchPlaceholder: "सेवा खोजें...",
    catElectrician: "इलेक्ट्रीशियन",
    catPlumber: "प्लंबर",
    catAC: "AC सर्विस",
    catCarpenter: "कारपेंटर",
    catAppliance: "उपकरण रिपेयर",
    catPainter: "पेंटर",
    catCleaning: "सफाई",
    catPestControl: "कीट नियंत्रण",
    catMore: "अन्य सेवाएँ",
    verifiedPros: "सत्यापित<br>प्रोफेशनल",
    upfrontPricing: "स्पष्ट<br>कीमतें",
    quickService: "त्वरित<br>सेवा",
    commonServices: "प्रमुख सेवाएँ",
    viewNearby: "पास के प्लंबर देखें"
  },
  mr: {
    tagline: "स्थानिक तज्ज्ञ. तुमच्या सेवेत.",
    heroTitle: "घरगुती सेवा<br>आता सोप्या",
    heroCopy: "दररोजच्या गरजांसाठी विश्वासू स्थानिक कारागीर.",
    searchPlaceholder: "सेवा शोधा...",
    catElectrician: "इलेक्ट्रिशियन",
    catPlumber: "प्लंबर",
    catAC: "AC सर्व्हिस",
    catCarpenter: "सुतार",
    catAppliance: "उपकरण दुरुस्ती",
    catPainter: "पेंटर",
    catCleaning: "स्वच्छता",
    catPestControl: "कीटक नियंत्रण",
    catMore: "इतर सेवा",
    verifiedPros: "पडताळलेले<br>तज्ज्ञ",
    upfrontPricing: "पारदर्शक<br>दर",
    quickService: "जलद<br>सेवा",
    commonServices: "प्रमुख सेवा",
    viewNearby: "जवळचे प्लंबर पहा"
  }
};

const partnerProfiles = {
  "Rohan Plumbing Services": {
    name: "Rohan Plumbing Services",
    service: "Plumber",
    rating: 4.8,
    reviews: 320,
    years: 2,
    price: 299,
    area: "Baner, Pune 411045",
    tags: ["Verified", "Insured"],
    bannerArt: "assets/illustrations/rohan-banner.svg",
    avatar: "assets/partners/rohan.svg",
    about: "Expert in tap repair, leakage fixing, bathroom fittings, water tank installation and more.",
    jobsCompleted: "500+",
    onTimeRate: "99%",
    warranty: "1 year service warranty"
  },
  "Shree Plumbing Works": {
    name: "Shree Plumbing Works",
    service: "Plumber",
    rating: 4.6,
    reviews: 210,
    years: 5,
    price: 249,
    area: "Kothrud, Pune",
    tags: ["Verified", "Top Rated"],
    bannerArt: "assets/illustrations/rohan-banner.svg",
    avatar: "assets/partners/shree.svg",
    about: "Specialized in emergency drainage clearance, sanitary fittings, and pipe maintenance.",
    jobsCompleted: "450+",
    onTimeRate: "98%",
    warranty: "6 months warranty"
  },
  "QuickFix Plumber": {
    name: "QuickFix Plumber",
    service: "Plumber",
    rating: 4.5,
    reviews: 180,
    years: 3,
    price: 299,
    area: "Balewadi, Pune",
    tags: ["Verified", "On-time"],
    bannerArt: "assets/illustrations/rohan-banner.svg",
    avatar: "assets/partners/quickfix.svg",
    about: "Fast response within 30 minutes. Leakage detection and immediate pipe repairs.",
    jobsCompleted: "320+",
    onTimeRate: "100%",
    warranty: "6 months warranty"
  },
  "Pune Home Experts": {
    name: "Pune Home Experts",
    service: "Plumber",
    rating: 4.7,
    reviews: 400,
    years: 6,
    price: 349,
    area: "Aundh, Pune",
    tags: ["Verified", "Popular"],
    bannerArt: "assets/illustrations/rohan-banner.svg",
    avatar: "assets/partners/pune-experts.svg",
    about: "Complete home plumbing, bathroom renovations, and overhead water tank solutions.",
    jobsCompleted: "600+",
    onTimeRate: "97%",
    warranty: "1 year service warranty"
  }
};

const serviceMeta = {
  "Electrician": { name: "Electrician", desc: "Wiring, switchboard, fuse, and light installations.", art: "assets/services/electrician.svg", basePrice: 199 },
  "Plumber": { name: "Plumber", desc: "Fix leaks, install fittings, clear blockages and more.", art: "assets/illustrations/plumber-banner.svg", basePrice: 199 },
  "AC Service": { name: "AC Service", desc: "Gas filling, cooling issue, deep foam wash and servicing.", art: "assets/services/ac-service.svg", basePrice: 399 },
  "Carpenter": { name: "Carpenter", desc: "Furniture repair, door locks, hinges, and custom woodwork.", art: "assets/services/carpenter.svg", basePrice: 249 },
  "Appliance Repair": { name: "Appliance Repair", desc: "Washing machine, refrigerator, and microwave repairs.", art: "assets/services/appliance-repair.svg", basePrice: 249 },
  "Painter": { name: "Painter", desc: "Interior, exterior wall painting and waterproofing.", art: "assets/services/painter.svg", basePrice: 399 },
  "Cleaning": { name: "Cleaning", desc: "Deep home cleaning, kitchen and bathroom sanitization.", art: "assets/services/cleaning.svg", basePrice: 299 },
  "Pest Control": { name: "Pest Control", desc: "Cockroach, termite, and bed bug treatment.", art: "assets/services/pest-control.svg", basePrice: 349 },
  "More Services": { name: "More Services", desc: "Vehicle mechanics, water purifier and more local experts.", art: "assets/services/more-services.svg", basePrice: 199 }
};

// =============================================================================
// 2. STATE STORE
// =============================================================================

let currentScreen = "homeScreen";
let currentLanguage = localStorage.getItem("tl_lang") || "en";
let currentRole = "customer"; // 'customer' or 'partner'
let partnerOnline = localStorage.getItem("tl_online") !== "false";

let bookingState = {
  service: "Plumber",
  partner: "Rohan Plumbing Services",
  issue: "Tap Repair",
  details: "",
  photos: [],
  when: "asap", // 'asap' or 'later'
  scheduledTime: "",
  address: "Baner, Pune, Maharashtra 411045",
  contactName: "Ravi Patil",
  contactPhone: "+91 98765 43210",
  estimatedPrice: "₹199 - ₹399",
  status: "ON_THE_WAY"
};

let userBookings = [];
let partnerJobs = [
  {
    id: "job-1",
    issue: "Tap Repair",
    area: "Baner, Pune",
    timeAgo: "10 min ago",
    desc: "Kitchen tap is leaking. Need to fix it.",
    price: 249,
    status: "NEW"
  },
  {
    id: "job-2",
    issue: "Pipe Leakage Fix",
    area: "Kothrud, Pune",
    timeAgo: "25 min ago",
    desc: "Water leaking under washbasin pipe joint.",
    price: 299,
    status: "NEW"
  },
  {
    id: "job-3",
    issue: "Bathroom Fitting",
    area: "Aundh, Pune",
    timeAgo: "1 hour ago",
    desc: "Install new shower mixer and health faucet.",
    price: 399,
    status: "NEW"
  }
];

try {
  const savedBookings = localStorage.getItem("tl_bookings");
  if (savedBookings) userBookings = JSON.parse(savedBookings);
  const savedJobs = localStorage.getItem("tl_jobs");
  if (savedJobs) partnerJobs = JSON.parse(savedJobs);
} catch (e) {
  console.warn("Storage parse error", e);
}

// =============================================================================
// 3. CORE NAVIGATION & SCREEN SWITCHING
// =============================================================================

function showScreen(screenId) {
  currentScreen = screenId;

  // Hide all screens & activate target
  document.querySelectorAll(".screen").forEach(s => {
    s.classList.toggle("active", s.id === screenId);
  });

  // Update prototype bar button active state
  document.querySelectorAll(".proto-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.screen === screenId);
  });

  // Update bottom nav active state
  document.querySelectorAll(".bottom-tab-item").forEach(tab => {
    tab.classList.toggle("active", tab.dataset.screen === screenId);
  });

  // Adjust bottom navigation bar visibility based on role/screen
  const showCustomerNav = ["homeScreen", "offersScreen", "profileScreen"].includes(screenId);
  const showPartnerNav = screenId === "partnerAppScreen";

  const custNav = document.getElementById("customerBottomNav");
  if (custNav) custNav.hidden = !showCustomerNav;

  const partNav = document.getElementById("partnerBottomNav");
  if (partNav) partNav.hidden = !showPartnerNav;

  const shell = document.getElementById("appShell");
  if (shell) {
    if (showCustomerNav || showPartnerNav) {
      shell.classList.add("has-bottom-nav");
    } else {
      shell.classList.remove("has-bottom-nav");
    }
  }

  // Specific screen setup logic
  if (screenId === "bookingStep3Screen") {
    renderConfirmScreen();
  } else if (screenId === "partnerAppScreen") {
    renderPartnerApp();
  } else if (screenId === "profileScreen") {
    renderProfileScreen();
  }

  // Scroll app shell to top
  if (shell) shell.scrollTo({ top: 0, behavior: "smooth" });
}

// =============================================================================
// 4. LANGUAGE HANDLING
// =============================================================================

function setLanguage(lang) {
  currentLanguage = lang;
  localStorage.setItem("tl_lang", lang);

  // Update select dropdowns
  const langSelect = document.getElementById("langSelect");
  if (langSelect) langSelect.value = lang;
  const profileLangSelect = document.getElementById("profileLanguageSelect");
  if (profileLangSelect) profileLangSelect.value = lang;

  // Update labels with data-t
  const dict = translations[lang] || translations.en;
  document.querySelectorAll("[data-t]").forEach(el => {
    const key = el.dataset.t;
    if (dict[key]) {
      el.innerHTML = dict[key];
    }
  });

  // Update placeholders
  document.querySelectorAll("[data-t-placeholder]").forEach(el => {
    const key = el.dataset.tPlaceholder;
    if (dict[key]) {
      el.placeholder = dict[key];
    }
  });
}

// =============================================================================
// 5. SCREEN 1: HOME INTERACTIONS
// =============================================================================

function initHomeScreen() {
  // Category cards click
  document.querySelectorAll(".cat-card").forEach(card => {
    card.addEventListener("click", () => {
      const serviceName = card.dataset.service || "Plumber";
      bookingState.service = serviceName;

      if (serviceName === "More Services") {
        document.getElementById("searchInput").focus();
        return;
      }

      // Update Category Screen Title & Banner
      const meta = serviceMeta[serviceName] || serviceMeta["Plumber"];
      const catTitle = document.getElementById("categoryTitle");
      if (catTitle) catTitle.textContent = serviceName;
      const catDesc = document.getElementById("categoryHeroDesc");
      if (catDesc) catDesc.textContent = meta.desc;
      const catArt = document.getElementById("categoryHeroArt");
      if (catArt) catArt.src = meta.art;

      const nearbyTitle = document.getElementById("nearbyHeaderTitle");
      if (nearbyTitle) nearbyTitle.textContent = serviceName + "s near you";

      const viewNearbyBtn = document.getElementById("viewNearbyBtn");
      if (viewNearbyBtn) {
        viewNearbyBtn.querySelector("span:first-child").textContent = "View Nearby " + serviceName + "s";
      }

      showScreen("categoryScreen");
    });
  });

  // Search input
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const q = searchInput.value.trim().toLowerCase();
        if (!q) return;
        const matched = Object.keys(serviceMeta).find(s => s.toLowerCase().includes(q));
        if (matched) {
          bookingState.service = matched;
          showScreen("nearbyScreen");
        } else {
          showScreen("nearbyScreen");
        }
      }
    });
  }

  // Location button (Geolocation demo)
  const locBtn = document.getElementById("locationButton");
  if (locBtn) {
    locBtn.addEventListener("click", () => {
      if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser.");
        return;
      }
      const locText = document.getElementById("locationText");
      if (locText) locText.textContent = "Locating...";
      navigator.geolocation.getCurrentPosition(
        pos => {
          if (locText) locText.textContent = "Pune, Maharashtra";
          alert("Location detected: Pune, Maharashtra (Lat: " + pos.coords.latitude.toFixed(3) + ", Long: " + pos.coords.longitude.toFixed(3) + ")");
        },
        () => {
          if (locText) locText.textContent = "Baner, Pune 411045";
        },
        { timeout: 5000 }
      );
    });
  }

  // Notification button
  const bellBtn = document.getElementById("notificationButton");
  if (bellBtn) {
    bellBtn.addEventListener("click", () => {
      alert("Notifications:\n• Rohan is on the way for your Tap Repair request.\n• Summer discount: 20% off AC Servicing!");
    });
  }
}

// =============================================================================
// 6. SCREEN 2: CATEGORY (Plumber) INTERACTIONS
// =============================================================================

function initCategoryScreen() {
  // Common services cards click
  document.querySelectorAll(".service-item-card").forEach(item => {
    item.addEventListener("click", () => {
      const type = item.dataset.serviceType || "Tap Repair";
      bookingState.issue = type;
      selectIssueCard(type);
      showScreen("bookingStep1Screen");
    });
  });

  // View Nearby Plumbers button
  const viewNearbyBtn = document.getElementById("viewNearbyBtn");
  if (viewNearbyBtn) {
    viewNearbyBtn.addEventListener("click", () => {
      showScreen("nearbyScreen");
    });
  }
}

// =============================================================================
// 7. SCREEN 3: NEARBY PLUMBERS INTERACTIONS
// =============================================================================

function initNearbyScreen() {
  // Open Partner Profile clicks
  document.querySelectorAll("[data-open-profile]").forEach(el => {
    el.addEventListener("click", () => {
      const pName = el.dataset.openProfile;
      loadPartnerProfile(pName);
      showScreen("partnerProfileScreen");
    });
  });

  // Book buttons on partner cards
  document.querySelectorAll("[data-book-partner]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const pName = btn.dataset.bookPartner;
      bookingState.partner = pName;
      showScreen("bookingStep1Screen");
    });
  });

  // Filter & sort change
  const filterSort = document.getElementById("filterSort");
  const filterRating = document.getElementById("filterRating");
  const filterPrice = document.getElementById("filterPrice");

  function applyFilters() {
    const sortVal = filterSort ? filterSort.value : "recommended";
    const ratingVal = filterRating ? filterRating.value : "all";
    const priceVal = filterPrice ? filterPrice.value : "all";

    const list = document.getElementById("nearbyPartnerList");
    if (!list) return;

    let items = Array.from(list.children);
    items.forEach(card => {
      let show = true;
      const name = card.dataset.partner;
      const data = partnerProfiles[name];
      if (data) {
        if (ratingVal !== "all" && data.rating < parseFloat(ratingVal)) show = false;
        if (priceVal !== "all" && data.price > parseFloat(priceVal)) show = false;
      }
      card.style.display = show ? "flex" : "none";
    });

    if (sortVal === "rating") {
      items.sort((a, b) => {
        const da = partnerProfiles[a.dataset.partner]?.rating || 0;
        const db = partnerProfiles[b.dataset.partner]?.rating || 0;
        return db - da;
      });
      items.forEach(c => list.appendChild(c));
    } else if (sortVal === "price") {
      items.sort((a, b) => {
        const da = partnerProfiles[a.dataset.partner]?.price || 0;
        const db = partnerProfiles[b.dataset.partner]?.price || 0;
        return da - db;
      });
      items.forEach(c => list.appendChild(c));
    }
  }

  if (filterSort) filterSort.addEventListener("change", applyFilters);
  if (filterRating) filterRating.addEventListener("change", applyFilters);
  if (filterPrice) filterPrice.addEventListener("change", applyFilters);
}

function loadPartnerProfile(pName) {
  const data = partnerProfiles[pName] || partnerProfiles["Rohan Plumbing Services"];
  bookingState.partner = data.name;

  const title = document.getElementById("profilePartnerName");
  if (title) title.textContent = data.name;
  const media = document.getElementById("profileHeroMedia");
  if (media) media.src = data.bannerArt;
  const about = document.getElementById("profileAboutText");
  if (about) about.textContent = data.about;
}

// =============================================================================
// 8. SCREEN 4: PARTNER PROFILE INTERACTIONS
// =============================================================================

function initPartnerProfileScreen() {
  const bookBtn = document.getElementById("bookPartnerBtn");
  if (bookBtn) {
    bookBtn.addEventListener("click", () => {
      showScreen("bookingStep1Screen");
    });
  }
}

// =============================================================================
// 9. SCREEN 5: STEP 1 (DETAILS) INTERACTIONS
// =============================================================================

function selectIssueCard(issueName) {
  bookingState.issue = issueName;
  document.querySelectorAll(".issue-card").forEach(c => {
    c.classList.toggle("selected", c.dataset.issue === issueName);
  });
}

function initBookingStep1() {
  // Issue cards selection
  document.querySelectorAll(".issue-card").forEach(card => {
    card.addEventListener("click", () => {
      selectIssueCard(card.dataset.issue);
    });
  });

  // Character counter for textarea
  const detailsArea = document.getElementById("issueDetailsText");
  const charCounter = document.getElementById("detailsCharCount");
  if (detailsArea && charCounter) {
    detailsArea.addEventListener("input", () => {
      bookingState.details = detailsArea.value;
      charCounter.textContent = detailsArea.value.length + "/200";
    });
  }

  // Photo uploads
  const fileInput = document.getElementById("photoFileInput");
  const photoPreviews = document.getElementById("photoPreviewsRow");
  if (fileInput && photoPreviews) {
    fileInput.addEventListener("change", (e) => {
      photoPreviews.innerHTML = "";
      const files = Array.from(e.target.files);
      files.slice(0, 3).forEach(file => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const div = document.createElement("div");
          div.className = "photo-preview-item";
          div.innerHTML = `<img src="${event.target.result}" alt="Uploaded photo">`;
          photoPreviews.appendChild(div);
        };
        reader.readAsDataURL(file);
      });
      const lbl = document.getElementById("photoUploadLabel");
      if (lbl) lbl.textContent = files.length + " Photos Added";
    });
  }

  function advanceToStep2() {
    if (detailsArea) {
      bookingState.details = detailsArea.value.trim();
    }
    showScreen("bookingStep2Screen");
  }

  // Step 1 Continue buttons (both sticky footer and inline)
  const continueBtn = document.getElementById("step1ContinueBtn");
  if (continueBtn) {
    continueBtn.addEventListener("click", advanceToStep2);
  }
  const inlineContinueBtn = document.getElementById("step1InlineContinueBtn");
  if (inlineContinueBtn) {
    inlineContinueBtn.addEventListener("click", advanceToStep2);
  }
}

// =============================================================================
// 10. SCREEN 6: STEP 2 (SCHEDULE) INTERACTIONS
// =============================================================================

function initBookingStep2() {
  const optAsap = document.getElementById("optAsap");
  const optLater = document.getElementById("optLater");
  const pickerWrap = document.getElementById("schedulePickerWrap");

  if (optAsap && optLater) {
    optAsap.addEventListener("click", () => {
      bookingState.when = "asap";
      optAsap.classList.add("selected");
      optLater.classList.remove("selected");
      if (pickerWrap) pickerWrap.hidden = true;
    });

    optLater.addEventListener("click", () => {
      bookingState.when = "later";
      optLater.classList.add("selected");
      optAsap.classList.remove("selected");
      if (pickerWrap) pickerWrap.hidden = false;
    });
  }

  // Use Current Location
  const useLoc = document.getElementById("useCurrentLocLink");
  if (useLoc) {
    useLoc.addEventListener("click", () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          pos => {
            const addr = "Baner, Pune, Maharashtra 411045";
            bookingState.address = addr;
            document.getElementById("userAddressDisplay").textContent = addr;
            alert("Location verified at Baner, Pune!");
          },
          () => alert("Using saved address: Baner, Pune 411045")
        );
      }
    });
  }

  // Change address
  const changeAddr = document.getElementById("changeAddressBtn");
  if (changeAddr) {
    changeAddr.addEventListener("click", () => {
      const newAddr = prompt("Enter your service address:", bookingState.address);
      if (newAddr && newAddr.trim()) {
        bookingState.address = newAddr.trim();
        document.getElementById("userAddressDisplay").textContent = bookingState.address;
      }
    });
  }

  // Name & Phone inputs
  const nameInput = document.getElementById("contactNameInput");
  const phoneInput = document.getElementById("contactPhoneInput");
  if (nameInput) {
    nameInput.addEventListener("input", () => {
      bookingState.contactName = nameInput.value.trim();
    });
  }
  if (phoneInput) {
    phoneInput.addEventListener("input", () => {
      bookingState.contactPhone = phoneInput.value.trim();
    });
  }

  function advanceToStep3() {
    if (nameInput && nameInput.value.trim()) {
      bookingState.contactName = nameInput.value.trim();
    }
    if (phoneInput && phoneInput.value.trim()) {
      bookingState.contactPhone = phoneInput.value.trim();
    }
    const addrEl = document.getElementById("userAddressDisplay");
    if (addrEl && addrEl.textContent.trim()) {
      bookingState.address = addrEl.textContent.trim();
    }
    showScreen("bookingStep3Screen");
  }

  // Step 2 Continue buttons (both sticky footer and inline)
  const continueBtn = document.getElementById("step2ContinueBtn");
  if (continueBtn) {
    continueBtn.addEventListener("click", advanceToStep3);
  }
  const inlineContinueBtn = document.getElementById("step2InlineContinueBtn");
  if (inlineContinueBtn) {
    inlineContinueBtn.addEventListener("click", advanceToStep3);
  }
}

// =============================================================================
// 11. SCREEN 7: STEP 3 (CONFIRM) INTERACTIONS
// =============================================================================

function renderConfirmScreen() {
  const issueTitle = document.getElementById("confirmIssueTitle");
  if (issueTitle) issueTitle.textContent = bookingState.issue;

  const issueDesc = document.getElementById("confirmIssueDesc");
  if (issueDesc) {
    issueDesc.textContent = bookingState.details || ("Fixing a " + bookingState.issue.toLowerCase());
  }

  const sType = document.getElementById("confirmServiceTypeVal");
  if (sType) {
    sType.textContent = bookingState.when === "asap" ? "As soon as possible" : "Scheduled";
  }

  const addrVal = document.getElementById("confirmAddressVal");
  if (addrVal) addrVal.textContent = bookingState.address;

  const contactName = document.getElementById("confirmContactNameVal");
  if (contactName) contactName.textContent = bookingState.contactName;

  const contactPhone = document.getElementById("confirmContactPhoneVal");
  if (contactPhone) contactPhone.textContent = bookingState.contactPhone;

  const priceRange = document.getElementById("confirmPriceRange");
  if (priceRange) priceRange.textContent = bookingState.estimatedPrice;
}

function initBookingStep3() {
  // Edit button
  const editBtn = document.getElementById("editServiceDetailsBtn");
  if (editBtn) {
    editBtn.addEventListener("click", () => {
      showScreen("bookingStep1Screen");
    });
  }

  function handleConfirm() {
    const newBooking = {
      id: "TL-" + Math.floor(100000 + Math.random() * 900000),
      service: bookingState.service,
      partner: bookingState.partner,
      issue: bookingState.issue,
      address: bookingState.address,
      contactName: bookingState.contactName,
      contactPhone: bookingState.contactPhone,
      status: "ON_THE_WAY",
      createdAt: new Date().toISOString()
    };

    userBookings.unshift(newBooking);
    localStorage.setItem("tl_bookings", JSON.stringify(userBookings));

    // Add to partner jobs
    partnerJobs.unshift({
      id: "job-" + Date.now(),
      issue: bookingState.issue,
      area: "Baner, Pune",
      timeAgo: "Just now",
      desc: bookingState.details || ("Customer requested: " + bookingState.issue),
      price: 249,
      status: "NEW"
    });
    localStorage.setItem("tl_jobs", JSON.stringify(partnerJobs));

    // Transition to Screen 8 (Live Tracking)
    showScreen("trackingScreen");
  }

  // Confirm Booking Buttons (both sticky footer and inline)
  const confirmBtn = document.getElementById("confirmBookingBtn");
  if (confirmBtn) {
    confirmBtn.addEventListener("click", handleConfirm);
  }
  const inlineConfirmBtn = document.getElementById("step3InlineConfirmBtn");
  if (inlineConfirmBtn) {
    inlineConfirmBtn.addEventListener("click", handleConfirm);
  }
}

// =============================================================================
// 12. SCREEN 8: LIVE TRACKING INTERACTIONS
// =============================================================================

function initTrackingScreen() {
  const callBtn = document.getElementById("callPartnerBtn");
  if (callBtn) {
    callBtn.addEventListener("click", () => {
      alert("Calling Rohan Plumbing Services (+91 98765 00123)...");
    });
  }

  const chatBtn = document.getElementById("chatPartnerBtn");
  if (chatBtn) {
    chatBtn.addEventListener("click", () => {
      prompt("Send a direct message to Rohan:", "Hi Rohan, I have shared my exact building name.");
    });
  }

  const refreshBtn = document.getElementById("refreshTrackingBtn");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      alert("Live Tracking Updated:\nRohan is 500 meters away (ETA 4 minutes).");
    });
  }
}

// =============================================================================
// 13. SCREEN 9: PARTNER APP INTERACTIONS
// =============================================================================

function renderPartnerApp() {
  const fresh = partnerJobs.filter(j => j.status === "NEW");
  const countEl = document.getElementById("partnerNewCount");
  if (countEl) countEl.textContent = fresh.length;
  const badgeEl = document.getElementById("tabNewBadge");
  if (badgeEl) badgeEl.textContent = fresh.length;
  const statReqs = document.getElementById("statNewReqs");
  if (statReqs) statReqs.textContent = fresh.length;

  const container = document.getElementById("partnerJobsContainer");
  if (!container) return;

  if (fresh.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 30px 10px; color: #64748B;">
        <span style="font-size: 32px; display: block; margin-bottom: 8px;">🎉</span>
        <strong>All caught up!</strong>
        <p style="font-size: 12px; margin-top: 4px;">No new requests at the moment.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = fresh.map(j => `
    <div class="partner-job-card">
      <div class="job-card-header">
        <div class="job-type-tag">
          <span class="job-pin-dot">📍</span>
          <strong>${j.issue}</strong>
          <span class="dot-sep">·</span>
          <span class="job-area">${j.area}</span>
        </div>
        <span class="job-time-ago">${j.timeAgo}</span>
      </div>
      <p class="job-problem-desc">${j.desc}</p>
      <div class="job-estimate-val">₹${j.price} <small>(est.)</small></div>
      <div class="job-btn-actions">
        <button class="btn-decline" data-job-action="decline" data-id="${j.id}">✕ Decline</button>
        <button class="btn-accept" data-job-action="accept" data-id="${j.id}">Accept</button>
      </div>
    </div>
  `).join("");

  // Attach job actions
  container.querySelectorAll("[data-job-action]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const action = btn.dataset.jobAction;
      handlePartnerJobAction(id, action);
    });
  });
}

function handlePartnerJobAction(id, action) {
  const job = partnerJobs.find(x => x.id === id);
  if (!job) return;

  if (action === "accept") {
    if (!partnerOnline) {
      alert("You are currently marked Offline. Please switch to Online first.");
      return;
    }
    job.status = "ACCEPTED";
    alert("Job accepted! Navigation route and customer details have been sent.");
  } else {
    job.status = "DECLINED";
    alert("Job declined.");
  }

  localStorage.setItem("tl_jobs", JSON.stringify(partnerJobs));
  renderPartnerApp();
}

function initPartnerAppScreen() {
  const onlineToggle = document.getElementById("partnerOnlineToggle");
  const statusText = document.getElementById("partnerOnlineStatusText");

  if (onlineToggle) {
    onlineToggle.addEventListener("click", () => {
      partnerOnline = !partnerOnline;
      localStorage.setItem("tl_online", String(partnerOnline));
      onlineToggle.classList.toggle("active", partnerOnline);
      if (statusText) statusText.textContent = partnerOnline ? "Online" : "Offline";
    });
  }

  // Filter tabs
  document.querySelectorAll(".partner-tab-btn").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".partner-tab-btn").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      const filter = tab.dataset.tab;

      const container = document.getElementById("partnerJobsContainer");
      if (!container) return;

      if (filter === "ongoing") {
        container.innerHTML = `
          <div class="partner-job-card">
            <div class="job-card-header">
              <div class="job-type-tag">
                <span class="job-pin-dot">📍</span>
                <strong>Tap Repair</strong>
                <span class="dot-sep">·</span>
                <span class="job-area">Baner, Pune</span>
              </div>
              <span class="tag-badge tag-blue">On the Way</span>
            </div>
            <p class="job-problem-desc">Customer: Ravi Patil (+91 98765 43210)</p>
            <div class="job-estimate-val">₹249 <small>(est.)</small></div>
            <button class="primary-pill-btn" style="padding: 10px;" onclick="alert('Marking service as completed!')">Mark Completed ✓</button>
          </div>
        `;
      } else if (filter === "completed") {
        container.innerHTML = `
          <div class="partner-job-card" style="opacity: 0.85;">
            <div class="job-card-header">
              <div class="job-type-tag">
                <span class="job-pin-dot">📍</span>
                <strong>Bathroom Fitting</strong>
                <span class="dot-sep">·</span>
                <span class="job-area">Aundh, Pune</span>
              </div>
              <span class="tag-badge tag-green">Completed</span>
            </div>
            <p class="job-problem-desc">Completed at 9:45 AM today. Paid: ₹399</p>
          </div>
        `;
      } else {
        renderPartnerApp();
      }
    });
  });

  const partnerEarnings = document.getElementById("partnerEarningsTab");
  if (partnerEarnings) {
    partnerEarnings.addEventListener("click", () => {
      alert("Today's Earnings: ₹2,450\nTotal Payout scheduled for Friday.\nCompleted jobs: 5");
    });
  }
}

// =============================================================================
// 14. PROFILE & APP MODE CONTROLS
// =============================================================================

function renderProfileScreen() {
  const list = document.getElementById("userBookingsList");
  if (!list) return;

  if (userBookings.length === 0) {
    list.innerHTML = `<div class="empty-bookings-notice"><span>No bookings yet. Tap Home to find a service!</span></div>`;
    return;
  }

  list.innerHTML = userBookings.map(b => `
    <div style="padding: 10px 0; border-bottom: 1px solid #EDF2F7; display: flex; justify-content: space-between; align-items: center;">
      <div>
        <strong style="font-size: 13px; color: #0F1F3D;">${b.service} - ${b.issue}</strong>
        <p style="font-size: 11px; color: #64748B; margin-top: 2px;">${b.id} · ${b.partner}</p>
      </div>
      <span class="tag-badge tag-green">${b.status}</span>
    </div>
  `).join("");
}

function initProfileScreen() {
  const modeCustomerBtn = document.getElementById("modeCustomerBtn");
  const modePartnerBtn = document.getElementById("modePartnerBtn");

  if (modeCustomerBtn && modePartnerBtn) {
    modeCustomerBtn.addEventListener("click", () => {
      currentRole = "customer";
      modeCustomerBtn.classList.add("active");
      modePartnerBtn.classList.remove("active");
      showScreen("homeScreen");
    });

    modePartnerBtn.addEventListener("click", () => {
      currentRole = "partner";
      modePartnerBtn.classList.add("active");
      modeCustomerBtn.classList.remove("active");
      showScreen("partnerAppScreen");
    });
  }

  const profileLangSelect = document.getElementById("profileLanguageSelect");
  if (profileLangSelect) {
    profileLangSelect.addEventListener("change", (e) => {
      setLanguage(e.target.value);
    });
  }
}

// =============================================================================
// 15. PROTOTYPE SELECTOR & GLOBAL EVENT BINDINGS
// =============================================================================

function initPrototypeBar() {
  document.querySelectorAll(".proto-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      showScreen(btn.dataset.screen);
    });
  });

  // Back buttons
  document.querySelectorAll("[data-go]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      showScreen(btn.dataset.go);
    });
  });

  // Bottom nav items
  document.querySelectorAll(".bottom-tab-item[data-screen]").forEach(tab => {
    tab.addEventListener("click", () => {
      showScreen(tab.dataset.screen);
    });
  });

  // Stepper Bar nodes direct navigation
  document.querySelectorAll(".step-node[data-step-target]").forEach(node => {
    node.addEventListener("click", (e) => {
      e.preventDefault();
      // Sync form values on current screen before switching
      const detailsArea = document.getElementById("issueDetailsText");
      if (detailsArea && detailsArea.value.trim()) {
        bookingState.details = detailsArea.value.trim();
      }
      const nameInput = document.getElementById("contactNameInput");
      if (nameInput && nameInput.value.trim()) {
        bookingState.contactName = nameInput.value.trim();
      }
      const phoneInput = document.getElementById("contactPhoneInput");
      if (phoneInput && phoneInput.value.trim()) {
        bookingState.contactPhone = phoneInput.value.trim();
      }
      const targetScreen = node.dataset.stepTarget;
      if (targetScreen) {
        showScreen(targetScreen);
      }
    });
  });

  // Language selectors
  const langSelect = document.getElementById("langSelect");
  if (langSelect) {
    langSelect.addEventListener("change", (e) => {
      setLanguage(e.target.value);
    });
  }
}

// =============================================================================
// INITIALIZATION ON DOM READY
// =============================================================================

document.addEventListener("DOMContentLoaded", () => {
  initPrototypeBar();
  initHomeScreen();
  initCategoryScreen();
  initNearbyScreen();
  initPartnerProfileScreen();
  initBookingStep1();
  initBookingStep2();
  initBookingStep3();
  initTrackingScreen();
  initPartnerAppScreen();
  initProfileScreen();

  setLanguage(currentLanguage);
  showScreen("homeScreen");
});
