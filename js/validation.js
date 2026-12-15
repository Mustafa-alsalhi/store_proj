/**
 * AuraGear Store — Contact Form Validation Module (js/validation.js)
 * Implements strict client-side validation using addEventListener.
 * Clearly displays demo-mode receipt without claiming backend email delivery.
 */

(function () {
  "use strict";

  const MESSAGE_MIN_LENGTH = 10;
  const MESSAGE_MAX_LENGTH = 500;
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /**
   * Display an error state on a field and show its adjacent error message.
   * @param {HTMLElement} input
   * @param {HTMLElement} errorEl
   * @param {string} message
   */
  function setFieldError(input, errorEl, message) {
    input.classList.add("is-invalid");
    input.classList.remove("is-valid");
    input.setAttribute("aria-invalid", "true");
    if (errorEl) {
      errorEl.textContent = message;
    }
  }

  /**
   * Clear error state on a field and mark it as valid.
   * @param {HTMLElement} input
   * @param {HTMLElement} errorEl
   */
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
    if (value.length < 3) {
      setFieldError(input, errorEl, "Full name must be at least 3 characters.");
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
      setFieldError(input, errorEl, "Message cannot be empty.");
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
    const subjectInput = document.getElementById("subject");
    const messageInput = document.getElementById("message");

    const nameError = document.getElementById("fullName-error");
    const emailError = document.getElementById("email-error");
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

    // Real-time validation on input so errors disappear immediately once corrected
    nameInput.addEventListener("input", () => validateName(nameInput, nameError));
    emailInput.addEventListener("input", () => validateEmail(emailInput, emailError));
    subjectInput.addEventListener("input", () => validateSubject(subjectInput, subjectError));
    messageInput.addEventListener("input", () => {
      updateCounter();
      validateMessage(messageInput, messageError);
    });

    // Validate on blur as well
    nameInput.addEventListener("blur", () => validateName(nameInput, nameError));
    emailInput.addEventListener("blur", () => validateEmail(emailInput, emailError));
    subjectInput.addEventListener("blur", () => validateSubject(subjectInput, subjectError));
    messageInput.addEventListener("blur", () => validateMessage(messageInput, messageError));

    form.addEventListener("submit", (event) => {
      // Always prevent default submission (blocks invalid submit & avoids page reload on frontend demo)
      event.preventDefault();

      const isNameValid = validateName(nameInput, nameError);
      const isEmailValid = validateEmail(emailInput, emailError);
      const isSubjectValid = validateSubject(subjectInput, subjectError);
      const isMessageValid = validateMessage(messageInput, messageError);

      const allValid = isNameValid && isEmailValid && isSubjectValid && isMessageValid;

      if (!allValid) {
        if (feedbackBanner) {
          feedbackBanner.className = "form-feedback-banner error visible";
          feedbackBanner.textContent =
            "Please fix the highlighted errors below before submitting the form.";
        }
        const firstInvalid = form.querySelector(".is-invalid");
        if (firstInvalid) {
          firstInvalid.focus();
        }
        return;
      }

      // All validations passed — show clear demo-mode confirmation (no backend email claimed)
      const senderName = nameInput.value.trim();
      const submittedSubject = subjectInput.value.trim();

      if (feedbackBanner) {
        feedbackBanner.className = "form-feedback-banner success visible";
        feedbackBanner.innerHTML = `
          <strong>Validation Passed — Demo Submission Recorded:</strong>
          Thank you, ${senderName}. Your inquiry ("${submittedSubject}") passed all checks and was
          received in <strong>frontend demo mode</strong> (no backend server or live email service is connected).
        `;
      }

      form.reset();
      updateCounter();
      [nameInput, emailInput, subjectInput, messageInput].forEach((field) => {
        field.classList.remove("is-valid", "is-invalid");
        field.removeAttribute("aria-invalid");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", initContactValidation);
})();
