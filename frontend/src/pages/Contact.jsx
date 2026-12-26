
import { useState } from "react";
import { contactService } from "./contactService.jsx";
import { toast } from "react-hot-toast";

function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    } else if (formData.name.trim().length > 50) {
      newErrors.name = "Name cannot exceed 50 characters";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Message is required";
    } else if (formData.message.trim().length < 10) {
      newErrors.message = "Message must be at least 10 characters";
    } else if (formData.message.trim().length > 1000) {
      newErrors.message = "Message cannot exceed 1000 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const response = await contactService.submitContact({
        name: formData.name.trim(),
        email: formData.email.trim(),
        message: formData.message.trim(),
      });

      if (response.success === false) {
        throw new Error(response.message || "Unable to send your message.");
      }

      toast.success("Message sent successfully! We'll get back to you soon.");

      setFormData({
        name: "",
        email: "",
        message: "",
      });

      setErrors({});
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        err.message ||
        "Failed to send message. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClasses =
    "w-full px-4 py-3.5 rounded-lg text-sm border border-gray-200 bg-white text-gray-900 placeholder-gray-400 outline-none transition-all duration-200 focus:border-[#BE1E2D] focus:ring-4 focus:ring-[#BE1E2D]/10";

  const errorInputClasses =
    "w-full px-4 py-3.5 rounded-lg text-sm border border-red-400 bg-red-50 text-gray-900 placeholder-gray-400 outline-none focus:ring-4 focus:ring-red-100";

  const fieldClass = (name) =>
    errors[name]
      ? errorInputClasses
      : `${inputClasses} ${
          focusedField === name ? "border-[#BE1E2D] ring-4 ring-[#BE1E2D]/10" : ""
        }`;

  const ErrorMessage = ({ message }) =>
    message ? (
      <p className="mt-1.5 text-red-600 text-xs">{message}</p>
    ) : null;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">

        {/* Page Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#BE1E2D]/10 text-[#BE1E2D] mb-4">
            <svg
              className="w-7 h-7"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
            Get in Touch
          </h1>

          <p className="text-gray-500 text-sm sm:text-base mt-3 max-w-xl mx-auto leading-relaxed">
            Have a question about a product or need assistance?
            We'd love to hear from you. Send us a message and our team
            will get back to you.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-7 items-start">

          {/* Contact Form */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-sm">

              <div className="mb-7">
                <h2 className="text-xl font-semibold text-gray-900">
                  Send us a Message
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                  Fill in the details below and we'll respond as soon as possible.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>

                {/* Name and Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name <span className="text-[#BE1E2D]">*</span>
                    </label>

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      onFocus={() => setFocusedField("name")}
                      onBlur={() => setFocusedField(null)}
                      placeholder="Enter your full name"
                      maxLength={50}
                      className={fieldClass("name")}
                    />

                    <ErrorMessage message={errors.name} />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address <span className="text-[#BE1E2D]">*</span>
                    </label>

                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      onFocus={() => setFocusedField("email")}
                      onBlur={() => setFocusedField(null)}
                      placeholder="you@example.com"
                      className={fieldClass("email")}
                    />

                    <ErrorMessage message={errors.email} />
                  </div>

                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Message <span className="text-[#BE1E2D]">*</span>
                  </label>

                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    onFocus={() => setFocusedField("message")}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Tell us how we can help you..."
                    rows={6}
                    maxLength={1000}
                    className={`${fieldClass("message")} resize-none`}
                  />

                  <div className="flex justify-between items-center mt-2">
                    <ErrorMessage message={errors.message} />
                    <span className="text-xs text-gray-400 ml-auto">
                      {formData.message.length}/1000
                    </span>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#BE1E2D] hover:bg-[#a71927] active:bg-[#921522] disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold py-3.5 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 text-sm shadow-sm"
                >
                  {isSubmitting ? (
                    <>
                      <svg
                        className="animate-spin w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                      Sending Message...
                    </>
                  ) : (
                    <>
                      Send Message
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                        />
                      </svg>
                    </>
                  )}
                </button>

                <p className="text-xs text-gray-400 text-center">
                  Your information will only be used to respond to your inquiry.
                </p>
              </form>
            </div>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-2 space-y-6">

            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 mb-5">
                Contact Information
              </h2>

              <div className="space-y-5">

                {/* Email */}
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#BE1E2D]/10 text-[#BE1E2D] flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400 mb-1">Email Us</p>
                    <a
                      href="mailto:gagethub@gmail.com"
                      className="text-sm font-medium text-gray-800 hover:text-[#BE1E2D] transition-colors"
                    >
                      gagethub@gmail.com
                    </a>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#BE1E2D]/10 text-[#BE1E2D] flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400 mb-1">Call Us</p>
                    <a
                      href="tel:+9779800000000"
                      className="text-sm font-medium text-gray-800 hover:text-[#BE1E2D] transition-colors"
                    >
                      +977 9800000000
                    </a>
                  </div>
                </div>

                {/* Address */}
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#BE1E2D]/10 text-[#BE1E2D] flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400 mb-1">Visit Us</p>
                    <p className="text-sm font-medium text-gray-800 leading-relaxed">
                      Ganesh Chock, Kawasoti-3, Nawalpur, Nepal
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* Map */}
            <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm overflow-hidden">
              <div className="flex items-center gap-2 mb-4">
                <svg className="w-5 h-5 text-[#BE1E2D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <h3 className="font-semibold text-gray-900">
                  Our Location
                </h3>
              </div>

              <div className="rounded-xl overflow-hidden">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2782.524290039234!2d84.12150960817475!3d27.650829538517762!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3994504849c28c49%3A0x90728bd8b1305acd!2sLumbini%20Boarding%20School%2C%20Kawasoti(LAMV)!5e0!3m2!1sen!2snp!4v1782810029390!5m2!1sen!2snp"
                  width="100%"
                  height="250"
                  style={{ border: 0 }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Our Location Map"
                  className="w-full"
                />
              </div>

              <p className="text-xs text-gray-400 text-center mt-3">
                Visit us for in-person shopping and support.
              </p>
            </div>

            {/* Business Hours */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <svg className="w-5 h-5 text-[#BE1E2D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="font-semibold text-gray-900">
                  Business Hours
                </h3>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between gap-3 py-2 border-b border-gray-100">
                  <span className="text-gray-500">Monday - Friday</span>
                  <span className="text-gray-800 font-medium">10:00 AM - 7:00 PM</span>
                </div>

                <div className="flex justify-between gap-3 py-2 border-b border-gray-100">
                  <span className="text-gray-500">Saturday</span>
                  <span className="text-gray-800 font-medium">11:00 AM - 5:00 PM</span>
                </div>

                <div className="flex justify-between gap-3 py-2">
                  <span className="text-gray-500">Sunday</span>
                  <span className="text-[#BE1E2D] font-medium">Closed</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default ContactPage;
