const form = document.getElementById("calForm");
let firstSubmitAttempt = false;

form.addEventListener("submit", function (e) {
  e.preventDefault(); // stop form from submitting

  firstSubmitAttempt = true; // user has tried submitting

  validateForm(); // run validation

  // If everything is valid, you can finally submit here:
  if (form.checkValidity() && !hasInvalidFields()) {
    calculateAgeAndDisplay();
  }
});

// check for invalid fields
function hasInvalidFields() {
  const inputs = ["dateInput", "monthInput", "yearInput"];
  return inputs.some(
    (id) => document.getElementById(id).dataset.invalid === "true"
  );
}

//  LEAP YEAR + DAYS LOGIC
function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function getDaysInMonth(month, year) {
  const days = [
    31,
    isLeapYear(year) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];
  return days[month - 1];
}

//  AGE CALCULATION
function calculateAgeAndDisplay() {
  const day = Number(dateInput.value);
  const month = Number(monthInput.value);
  const year = Number(yearInput.value);

  const today = new Date();
  const birthDate = new Date(year, month - 1, day);

  if (birthDate > today) {
    yearInput.dataset.invalid = "true";
    yearError.textContent = "Must be in the past";
    validateField("year", "yearInput", "yearError");
    return;
  }
  let years = today.getFullYear() - birthDate.getFullYear();
  let months = today.getMonth() - birthDate.getMonth();
  let days = today.getDate() - birthDate.getDate();

  // Fix negative days
  if (days < 0) {
    months--;
    const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += lastMonth.getDate();
  }

  // Fix negative months
  if (months < 0) {
    years--;
    months += 12;
  }
  animateNumber(ageYears, years, 700);
  animateNumber(ageMonths, months, 600);
  animateNumber(ageDays, days, 500);
}
/* -------------------------
     ANIMATION
  -------------------------- */
function animateNumber(el, target, duration = 600) {
  let startTime = performance.now();

  function update(currentTime) {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    el.textContent = Math.floor(progress * target);

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = target;
    }
  }

  requestAnimationFrame(update);
}

// Validate all fields

function validateForm() {
  validateField("date", "dateInput", "dateError");
  validateField("month", "monthInput", "monthError");
  validateField("year", "yearInput", "yearError");
}

// Generic field validation (text + textarea)
function validateField(labelId, inputId, errorId) {
  const label = document.getElementById(labelId);
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);

  if (!firstSubmitAttempt) return; // hide errors until the user tries submitting

  if (input.value.trim() === "" || input.dataset.invalid === "true") {
    label.classList.add("text-red-400");
    error.classList.remove("hidden");
    input.classList.add("border-red-400");
  } else {
    label.classList.remove("text-red-400");
    error.classList.add("hidden");
    input.classList.remove("border-red-400");
  }
}

// Date – Numeric Only + Length Restriction
const dateInput = document.getElementById("dateInput");
const monthInput = document.getElementById("monthInput");
const yearInput = document.getElementById("yearInput");

dateInput.addEventListener("input", () => {
  // Remove non-numbers
  let digits = dateInput.value.replace(/\D/g, "").slice(0, 2);
  dateInput.value = digits;

  const day = Number(digits);
  const month = Number(monthInput.value);
  const year = Number(yearInput.value);

  let maxDays = 31;
  if (month >= 1 && year >= 1900) {
    maxDays = getDaysInMonth(month, year);
  }

  // Default: invalid if less than 1 or empty
  let isInvalid = digits.length < 2 || day < 1 || day > maxDays;

  // Store validation state
  dateInput.dataset.invalid = isInvalid ? "true" : "false";

  // Custom error message
  dateError.textContent =
    day > maxDays ? "Must be a valid day" : "This field is required";

  // Real-time validation
  validateField("date", "dateInput", "dateError");
});

// Month – Numeric Only + Length Restriction
monthInput.addEventListener("input", () => {
  // Remove non-numbers
  let digits = monthInput.value.replace(/\D/g, "").slice(0, 2);
  monthInput.value = digits;

  const month = Number(digits);

  // Default: invalid if less than 1 or empty
  let isInvalid = digits.length < 2 || month < 1 || month > 12;

  // Store validation state
  monthInput.dataset.invalid = isInvalid ? "true" : "false";

  // Custom error message
  monthError.textContent =
    month > 12 ? "Must be a valid month" : "This field is required";

  // Re-validate day when month changes
  dateInput.dispatchEvent(new Event("input"));

  // Real-time validation
  validateField("month", "monthInput", "monthError");
});

// Year – Numeric Only + Length Restriction
yearInput.addEventListener("input", () => {
  // Remove non-numbers
  let digits = yearInput.value.replace(/\D/g, "").slice(0, 4);
  yearInput.value = digits;

  const year = Number(digits);
  const currentYear = new Date().getFullYear();

  // Validation rules
  let isInvalid = digits.length < 4 || year > currentYear;

  // Store validation state
  yearInput.dataset.invalid = isInvalid ? "true" : "false";

  // Error messages
  yearError.textContent =
    year > currentYear ? "Must be in the past" : "This field is required";

  // Re-validate day when month changes
  dateInput.dispatchEvent(new Event("input"));

  // Real-time validation
  validateField("year", "yearInput", "yearError");
});
