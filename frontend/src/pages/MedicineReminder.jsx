import { useEffect, useMemo, useState } from "react";
import "./MedicineReminder.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000";

function MedicineReminder() {
  const [medicine, setMedicine] = useState("");
  const [dosage, setDosage] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const [sendSms, setSendSms] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] =
    useState("");
  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [reminders, setReminders] = useState(() => {
    try {
      const savedReminders = localStorage.getItem(
        "mediMedicineReminders"
      );

      return savedReminders
        ? JSON.parse(savedReminders)
        : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "mediMedicineReminders",
      JSON.stringify(reminders)
    );
  }, [reminders]);

  const minimumDate = useMemo(() => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(
      today.getMonth() + 1
    ).padStart(2, "0");
    const day = String(today.getDate()).padStart(
      2,
      "0"
    );

    return `${year}-${month}-${day}`;
  }, []);

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Previously saved reminder";
    }

    return new Date(
      `${dateValue}T00:00:00`
    ).toLocaleDateString([], {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (timeValue) => {
    if (!timeValue) {
      return "";
    }

    const [hours, minutes] = timeValue
      .split(":")
      .map(Number);

    const timeDate = new Date();
    timeDate.setHours(hours, minutes, 0, 0);

    return timeDate.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isValidPhoneNumber = (number) =>
    /^\+[1-9]\d{7,14}$/.test(number);

  const scheduleMedicineSms = async (
    recipientNumber,
    reminderDateTime
  ) => {
    const response = await fetch(
      `${API_BASE_URL}/schedule-medicine-sms`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone_number: recipientNumber,
          reminder_datetime:
            reminderDateTime.toISOString(),
        }),
      }
    );

    let responseData = {};

    try {
      responseData = await response.json();
    } catch {
      responseData = {};
    }

    if (!response.ok) {
      const detail = responseData.detail;

      const message =
        typeof detail === "string"
          ? detail
          : detail?.message ||
            "The SMS reminder could not be scheduled.";

      throw new Error(message);
    }

    return responseData;
  };

  const addReminder = async (event) => {
    event.preventDefault();

    setError("");
    setSuccessMessage("");

    if (!medicine.trim()) {
      setError("Please enter the medicine name.");
      return;
    }

    if (!dosage.trim()) {
      setError(
        "Please enter the dosage or instructions."
      );
      return;
    }

    if (!date) {
      setError("Please select a reminder date.");
      return;
    }

    if (!time) {
      setError("Please select a reminder time.");
      return;
    }

    const reminderDateTime = new Date(
      `${date}T${time}:00`
    );

    if (
      Number.isNaN(reminderDateTime.getTime()) ||
      reminderDateTime <= new Date()
    ) {
      setError(
        "Please select a future reminder date and time."
      );
      return;
    }

    const cleanedPhoneNumber =
      phoneNumber.replace(/\s/g, "");

    if (
      sendSms &&
      !isValidPhoneNumber(cleanedPhoneNumber)
    ) {
      setError(
        "Enter the phone number with its country code, for example +94XXXXXXXXX."
      );
      return;
    }

    setIsSubmitting(true);

    let smsScheduled = false;
    let smsJobId = null;

    if (sendSms) {
      try {
        const smsResult =
          await scheduleMedicineSms(
            cleanedPhoneNumber,
            reminderDateTime
          );

        smsScheduled = true;
        smsJobId = smsResult.reminder_id;
      } catch (smsError) {
        setError(
          `The reminder was saved locally, but the SMS was not scheduled. ${smsError.message}`
        );
      }
    }

    const newReminder = {
      id:
        typeof crypto !== "undefined" &&
        crypto.randomUUID
          ? crypto.randomUUID()
          : Date.now().toString(),

      medicine: medicine.trim(),
      dosage: dosage.trim(),
      date,
      time,
      smsScheduled,
      smsJobId,
    };

    setReminders((currentReminders) =>
      [...currentReminders, newReminder].sort(
        (firstReminder, secondReminder) => {
          const firstDateTime =
            `${firstReminder.date || "9999-12-31"}T${
              firstReminder.time
            }`;

          const secondDateTime =
            `${secondReminder.date || "9999-12-31"}T${
              secondReminder.time
            }`;

          return firstDateTime.localeCompare(
            secondDateTime
          );
        }
      )
    );

    if (smsScheduled) {
      setSuccessMessage(
        "Medicine reminder added and SMS scheduled successfully."
      );
    } else {
      setSuccessMessage(
        "Medicine reminder added successfully."
      );
    }

    setMedicine("");
    setDosage("");
    setDate("");
    setTime("");
    setPhoneNumber("");
    setSendSms(false);
    setIsSubmitting(false);
  };

  const deleteReminder = async (reminder) => {
    setError("");
    setSuccessMessage("");

    if (reminder.smsJobId) {
      try {
        const response = await fetch(
          `${API_BASE_URL}/cancel-medicine-sms/${reminder.smsJobId}`,
          {
            method: "DELETE",
          }
        );

        if (!response.ok && response.status !== 404) {
          throw new Error(
            "The scheduled SMS could not be cancelled."
          );
        }
      } catch {
        setError(
          "The reminder was removed locally, but the scheduled SMS may still be active."
        );
      }
    }

    setReminders((currentReminders) =>
      currentReminders.filter(
        (currentReminder) =>
          currentReminder.id !== reminder.id
      )
    );
  };

  return (
    <div className="medicine-page">
      <div className="medicine-container">
        <div className="medicine-header">
          <span>MEDICINE ASSISTANT</span>

          <h1>Medicine Reminders</h1>

          <p>
            Create reminders to support your medicine
            routine and optionally receive an SMS.
          </p>
        </div>

        <div className="medicine-layout">
          <form
            className="medicine-form"
            onSubmit={addReminder}
          >
            <h2>Add Reminder</h2>

            <label htmlFor="medicine-name">
              Medicine name
            </label>

            <input
              id="medicine-name"
              type="text"
              placeholder="Example: Vitamin C"
              value={medicine}
              onChange={(event) =>
                setMedicine(event.target.value)
              }
            />

            <label htmlFor="medicine-dosage">
              Dosage or instructions
            </label>

            <input
              id="medicine-dosage"
              type="text"
              placeholder="Follow your prescribed instructions"
              value={dosage}
              onChange={(event) =>
                setDosage(event.target.value)
              }
            />

            <div className="medicine-date-time-row">
              <div>
                <label htmlFor="medicine-date">
                  Reminder date
                </label>

                <input
                  id="medicine-date"
                  type="date"
                  min={minimumDate}
                  value={date}
                  onChange={(event) =>
                    setDate(event.target.value)
                  }
                />
              </div>

              <div>
                <label htmlFor="medicine-time">
                  Reminder time
                </label>

                <input
                  id="medicine-time"
                  type="time"
                  value={time}
                  onChange={(event) =>
                    setTime(event.target.value)
                  }
                />
              </div>
            </div>

            <div className="medicine-sms-section">
              <label className="medicine-sms-checkbox">
                <input
                  type="checkbox"
                  checked={sendSms}
                  onChange={(event) => {
                    setSendSms(
                      event.target.checked
                    );

                    if (!event.target.checked) {
                      setPhoneNumber("");
                    }
                  }}
                />

                <span>
                  Send an SMS at the reminder time
                </span>
              </label>

              {sendSms && (
                <div className="medicine-phone-field">
                  <label htmlFor="medicine-phone">
                    Mobile number
                  </label>

                  <input
                    id="medicine-phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+94XXXXXXXXX"
                    value={phoneNumber}
                    onChange={(event) =>
                      setPhoneNumber(
                        event.target.value
                      )
                    }
                  />

                  <small>
                    The number is used to schedule this
                    SMS and is not stored in your
                    browser.
                  </small>
                </div>
              )}
            </div>

            {error && (
              <p
                className="medicine-form-error"
                role="alert"
              >
                {error}
              </p>
            )}

            {successMessage && (
              <p
                className="medicine-form-success"
                role="status"
              >
                {successMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Scheduling..."
                : "Add Reminder"}
            </button>
          </form>

          <div className="reminders-card">
            <h2>Your Reminders</h2>

            {reminders.length === 0 ? (
              <div className="empty-reminders">
                <span>💊</span>

                <p>
                  No medicine reminders added yet.
                </p>
              </div>
            ) : (
              <div className="reminders-list">
                {reminders.map((reminder) => (
                  <div
                    className="reminder-item"
                    key={reminder.id}
                  >
                    <div className="reminder-time">
                      <strong>
                        {formatTime(reminder.time)}
                      </strong>

                      <small>
                        {formatDate(reminder.date)}
                      </small>
                    </div>

                    <div className="reminder-details">
                      <h3>{reminder.medicine}</h3>

                      <p>{reminder.dosage}</p>

                      {reminder.smsScheduled && (
                        <small className="medicine-sms-status">
                          ✓ SMS scheduled
                        </small>
                      )}
                    </div>

                    <button
                      type="button"
                      className="delete-reminder"
                      onClick={() =>
                        deleteReminder(reminder)
                      }
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <p className="medicine-disclaimer">
          Use medicines only according to instructions
          from a doctor or pharmacist. MediGenie
          reminders do not replace professional
          healthcare guidance.
        </p>
      </div>
    </div>
  );
}

export default MedicineReminder;