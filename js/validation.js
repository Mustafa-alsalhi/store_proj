/**
 * LULU Roastery — Contact Form Validation Module (js/validation.js)
 * Validates Full Name, Email, Saudi Phone Number, Subject, and Message
 * using Vanilla JavaScript and addEventListener.
 */

(function () {
  "use strict";

  const MESSAGE_MIN_LENGTH = 10;
  const MESSAGE_MAX_LENGTH = 500;
  const NAME_PATTERN = /^[A-Za-z\u0600-\u06FF\s'-]{3,80}$/;
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  // Supports Saudi mobile numbers: 05XXXXXXXX, +9665XXXXXXXX, 009665XXXXXXXX, 9665XXXXXXXX
  const SAUDI_PHONE_PATTERN = /^(?:05\d{8}|(?:\+966|00966|966)5\d{8})$/;

  function setFieldError(input, errorEl, message) {
    input.classList.add("is-invalid");
    input.classList.remove("is-valid");
    input.setAttribute("aria-invalid", "true");
    if (errorEl) {
      errorEl.textContent = message;
    }
  }

  function setFieldValid(input, errorEl) {
    input.classList.remove("is-invalid");
    input.classList.add("is-valid");
    input.setAttribute("aria-invalid", "false");
    if (errorEl) {
      errorEl.textContent = "";
    }
  }

  function validateName(input, errorEl) {
    const value = input.value.trim();
    if (!value) {
      setFieldError(input, errorEl, "Full name is required.");
      return false;
    }
    if (!NAME_PATTERN.test(value)) {
      setFieldError(
        input,
        errorEl,
        "Please enter a valid name (at least 3 letters, no numbers or special symbols)."
      );
      return false;
    }
    setFieldValid(input, errorEl);
    return true;
  }

  function validateEmail(input, errorEl) {
    const value = input.value.trim();
    if (!value) {
      setFieldError(input, errorEl, "Email address is required.");
      return false;
    }
    if (!EMAIL_PATTERN.test(value)) {
      setFieldError(input, errorEl, "Please enter a valid email address (e.g. name@example.com).");
      return false;
    }
    setFieldValid(input, errorEl);
    return true;
  }

  function validatePhone(input, errorEl) {
    const normalized = input.value.trim().replace(/[\s\-()]/g, "");
    if (!normalized) {
      setFieldError(input, errorEl, "Saudi phone number is required.");
      return false;
    }
    if (!SAUDI_PHONE_PATTERN.test(normalized)) {
      setFieldError(
        input,
        errorEl,
        "Enter a valid Saudi mobile number (e.g. 05XXXXXXXX or +9665XXXXXXXX)."
      );
      return false;
    }
    setFieldValid(input, errorEl);
    return true;
  }

  function validateSubject(input, errorEl) {
    const value = input.value.trim();
    if (!value) {
      setFieldError(input, errorEl, "Subject cannot be left empty.");
      return false;
    }
    if (value.length < 3) {
      setFieldError(input, errorEl, "Subject must be at least 3 characters.");
      return false;
    }
    setFieldValid(input, errorEl);
    return true;
  }

  function validateMessage(input, errorEl) {
    const value = input.value.trim();
    if (!value) {
      setFieldError(input, errorEl, "Message is required.");
      return false;
    }
    if (value.length < MESSAGE_MIN_LENGTH) {
      setFieldError(
        input,
        errorEl,
        `Message must be at least ${MESSAGE_MIN_LENGTH} characters (currently ${value.length}).`
      );
      return false;
    }
    if (value.length > MESSAGE_MAX_LENGTH) {
      setFieldError(
        input,
        errorEl,
        `Message cannot exceed ${MESSAGE_MAX_LENGTH} characters (currently ${value.length}).`
      );
      return false;
    }
    setFieldValid(input, errorEl);
    return true;
  }

  function initContactValidation() {
    const form = document.getElementById("contact-form");
    if (!form) return;

    const nameInput = document.getElementById("fullName");
    const emailInput = document.getElementById("email");
    const phoneInput = document.getElementById("phone");
    const subjectInput = document.getElementById("subject");
    const messageInput = document.getElementById("message");

    const nameError = document.getElementById("fullName-error");
    const emailError = document.getElementById("email-error");
    const phoneError = document.getElementById("phone-error");
    const subjectError = document.getElementById("subject-error");
    const messageError = document.getElementById("message-error");
    const charCounter = document.getElementById("message-counter");
    const feedbackBanner = document.getElementById("form-feedback-banner");

    function updateCounter() {
      if (!charCounter || !messageInput) return;
      const len = messageInput.value.trim().length;
      charCounter.textContent = `${len} / ${MESSAGE_MAX_LENGTH} characters`;
    }

    updateCounter();

    // Real-time error clearing as user corrects data
    nameInput.addEventListener("input", () => validateName(nameInput, nameError));
    emailInput.addEventListener("input", () => validateEmail(emailInput, emailError));
    phoneInput.addEventListener("input", () => validatePhone(phoneInput, phoneError));
    subjectInput.addEventListener("input", () => validateSubject(subjectInput, subjectError));
    messageInput.addEventListener("input", () => {
      updateCounter();
      validateMessage(messageInput, messageError);
    });

    nameInput.addEventListener("blur", () => validateName(nameInput, nameError));
    emailInput.addEventListener("blur", () => validateEmail(emailInput, emailError));
    phoneInput.addEventListener("blur", () => validatePhone(phoneInput, phoneError));
    subjectInput.addEventListener("blur", () => validateSubject(subjectInput, subjectError));
    messageInput.addEventListener("blur", () => validateMessage(messageInput, messageError));

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const isNameValid = validateName(nameInput, nameError);
      const isEmailValid = validateEmail(emailInput, emailError);
      const isPhoneValid = validatePhone(phoneInput, phoneError);
      const isSubjectValid = validateSubject(subjectInput, subjectError);
      const isMessageValid = validateMessage(messageInput, messageError);

      const allValid =
        isNameValid && isEmailValid && isPhoneValid && isSubjectValid && isMessageValid;

      if (!allValid) {
        if (feedbackBanner) {
          feedbackBanner.className = "form-feedback-banner error visible";
          feedbackBanner.textContent =
            "Please correct the highlighted fields below before submitting.";
        }
        const firstInvalid = form.querySelector(".is-invalid");
        if (firstInvalid) {
          firstInvalid.focus();
        }
        return;
      }

      const senderName = nameInput.value.trim();
      const submittedSubject = subjectInput.value.trim();

      if (feedbackBanner) {
        feedbackBanner.className = "form-feedback-banner success visible";
        feedbackBanner.innerHTML = `
          <strong>Validation Passed (Demo Mode):</strong>
          Thank you, ${senderName}. Your message regarding "${submittedSubject}" passed all
          client-side checks. Note: this is a frontend-only academic demo, so no live email was
          sent to LULU Roastery.
        `;
      }

      form.reset();
      updateCounter();
      [nameInput, emailInput, phoneInput, subjectInput, messageInput].forEach((field) => {
        field.classList.remove("is-valid", "is-invalid");
        field.removeAttribute("aria-invalid");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", initContactValidation);
})();
