import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import "./Appointments.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000";

function Appointments() {
  const [searchParams] = useSearchParams();

  const selectedDoctor =
    searchParams.get("doctor") || "";

  const selectedSpecialty =
    searchParams.get("specialty") || "";

  const [doctor, setDoctor] = useState(selectedDoctor);
  const [specialty, setSpecialty] =
    useState(selectedSpecialty);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [consultationType, setConsultationType] =
    useState("In-person");
  const [reason, setReason] = useState("");

  const [sendSms, setSendSms] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] =
    useState("");
  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [appointments, setAppointments] = useState(
    () => {
      try {
        const savedAppointments = localStorage.getItem(
          "mediAppointments"
        );

        return savedAppointments
          ? JSON.parse(savedAppointments)
          : [];
      } catch {
        return [];
      }
    }
  );

  useEffect(() => {
    localStorage.setItem(
      "mediAppointments",
      JSON.stringify(appointments)
    );
  }, [appointments]);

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
      return "";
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

  const isValidPhoneNumber = (number) => {
    return /^\+[1-9]\d{7,14}$/.test(
      number.replace(/\s/g, "")
    );
  };

  const sendAppointmentSms = async (
    appointment,
    recipientNumber
  ) => {
    const response = await fetch(
      `${API_BASE_URL}/send-appointment-sms`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone_number: recipientNumber.replace(
            /\s/g,
            ""
          ),
          doctor: appointment.doctor,
          date: appointment.date,
          time: formatTime(appointment.time),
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

      const errorMessage =
        typeof detail === "string"
          ? detail
          : detail?.message ||
            "The appointment was saved, but the SMS could not be sent.";

      throw new Error(errorMessage);
    }

    return responseData;
  };

  const bookAppointment = async (event) => {
    event.preventDefault();

    setError("");
    setSuccessMessage("");

    if (!doctor.trim()) {
      setError("Please enter or select a doctor.");
      return;
    }

    if (!specialty.trim()) {
      setError(
        "Please enter the medical specialty."
      );
      return;
    }

    if (!date) {
      setError(
        "Please select an appointment date."
      );
      return;
    }

    if (!time) {
      setError(
        "Please select an appointment time."
      );
      return;
    }

    const selectedDateTime = new Date(
      `${date}T${time}:00`
    );

    if (
      Number.isNaN(selectedDateTime.getTime()) ||
      selectedDateTime <= new Date()
    ) {
      setError(
        "Please select a future appointment date and time."
      );
      return;
    }

    if (!reason.trim()) {
      setError(
        "Please enter a short reason for the appointment."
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
        "Enter the mobile number with its country code, for example +94XXXXXXXXX."
      );
      return;
    }

    const newAppointment = {
      id:
        typeof crypto !== "undefined" &&
        crypto.randomUUID
          ? crypto.randomUUID()
          : Date.now().toString(),

      doctor: doctor.trim(),
      specialty: specialty.trim(),
      date,
      time,
      consultationType,
      reason: reason.trim(),
      status: "Scheduled",
      smsSent: false,
    };

    setIsSubmitting(true);

    /*
      Save the appointment even when SMS delivery fails.
      The phone number is not stored in localStorage.
    */
    setAppointments((currentAppointments) =>
      [...currentAppointments, newAppointment].sort(
        (firstAppointment, secondAppointment) => {
          const firstDateTime =
            `${firstAppointment.date}T${firstAppointment.time}`;

          const secondDateTime =
            `${secondAppointment.date}T${secondAppointment.time}`;

          return firstDateTime.localeCompare(
            secondDateTime
          );
        }
      )
    );

    let smsWasSent = false;

    if (sendSms) {
      try {
        await sendAppointmentSms(
          newAppointment,
          cleanedPhoneNumber
        );

        smsWasSent = true;

        setAppointments((currentAppointments) =>
          currentAppointments.map((appointment) =>
            appointment.id === newAppointment.id
              ? {
                  ...appointment,
                  smsSent: true,
                }
              : appointment
          )
        );
      } catch (smsError) {
        setError(
          `The appointment was saved, but the SMS was not sent. ${smsError.message}`
        );
      }
    }

    if (smsWasSent) {
      setSuccessMessage(
        `Appointment booked with ${newAppointment.doctor}. Confirmation SMS sent successfully.`
      );
    } else if (!sendSms) {
      setSuccessMessage(
        `Appointment booked with ${newAppointment.doctor}.`
      );
    } else {
      setSuccessMessage(
        `Appointment booked with ${newAppointment.doctor}.`
      );
    }

    setDate("");
    setTime("");
    setReason("");
    setPhoneNumber("");
    setSendSms(false);
    setIsSubmitting(false);
  };

  const cancelAppointment = (appointmentId) => {
    setAppointments((currentAppointments) =>
      currentAppointments.filter(
        (appointment) =>
          appointment.id !== appointmentId
      )
    );
  };

  return (
    <div className="appointments-page">
      <div className="appointments-container">
        <header className="appointments-header">
          <span>APPOINTMENT ASSISTANT</span>

          <h1>Book an Appointment</h1>

          <p>
            Schedule a demonstration appointment with
            a selected doctor and keep track of
            upcoming bookings.
          </p>
        </header>

        <div className="appointments-layout">
          <form
            className="appointment-form"
            onSubmit={bookAppointment}
          >
            <h2>Appointment Details</h2>

            <label htmlFor="appointment-doctor">
              Doctor
            </label>

            <input
              id="appointment-doctor"
              type="text"
              placeholder="Doctor name"
              value={doctor}
              onChange={(event) =>
                setDoctor(event.target.value)
              }
            />

            <label htmlFor="appointment-specialty">
              Specialty
            </label>

            <input
              id="appointment-specialty"
              type="text"
              placeholder="Example: Cardiology"
              value={specialty}
              onChange={(event) =>
                setSpecialty(event.target.value)
              }
            />

            <div className="appointment-row">
              <div>
                <label htmlFor="appointment-date">
                  Date
                </label>

                <input
                  id="appointment-date"
                  type="date"
                  min={minimumDate}
                  value={date}
                  onChange={(event) =>
                    setDate(event.target.value)
                  }
                />
              </div>

              <div>
                <label htmlFor="appointment-time">
                  Time
                </label>

                <input
                  id="appointment-time"
                  type="time"
                  value={time}
                  onChange={(event) =>
                    setTime(event.target.value)
                  }
                />
              </div>
            </div>

            <label htmlFor="consultation-type">
              Consultation type
            </label>

            <select
              id="consultation-type"
              value={consultationType}
              onChange={(event) =>
                setConsultationType(
                  event.target.value
                )
              }
            >
              <option value="In-person">
                In-person
              </option>

              <option value="Online">Online</option>
            </select>

            <label htmlFor="appointment-reason">
              Reason for appointment
            </label>

            <textarea
              id="appointment-reason"
              rows="4"
              placeholder="Enter a short reason without including sensitive personal information"
              value={reason}
              onChange={(event) =>
                setReason(event.target.value)
              }
            />

            <div className="appointment-sms-section">
              <label className="appointment-sms-checkbox">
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
                  Send an SMS confirmation
                </span>
              </label>

              {sendSms && (
                <div className="appointment-phone-field">
                  <label htmlFor="appointment-phone">
                    Mobile number
                  </label>

                  <input
                    id="appointment-phone"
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
                    Include the country code. Your
                    number is used for this SMS only
                    and is not saved with the
                    appointment.
                  </small>
                </div>
              )}
            </div>

            {error && (
              <p
                className="appointment-error"
                role="alert"
              >
                {error}
              </p>
            )}

            {successMessage && (
              <p
                className="appointment-success"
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
                ? "Confirming..."
                : "Confirm Appointment"}
            </button>
          </form>

          <section className="appointments-list-card">
            <div className="appointments-list-header">
              <h2>Upcoming Appointments</h2>

              <span>{appointments.length}</span>
            </div>

            {appointments.length === 0 ? (
              <div className="appointments-empty">
                <span>📅</span>

                <h3>No appointments booked</h3>

                <p>
                  Your upcoming appointments will
                  appear here.
                </p>
              </div>
            ) : (
              <div className="appointments-list">
                {appointments.map(
                  (appointment) => (
                    <article
                      className="appointment-item"
                      key={appointment.id}
                    >
                      <div className="appointment-date-box">
                        <strong>
                          {formatDate(
                            appointment.date
                          )}
                        </strong>

                        <span>
                          {formatTime(
                            appointment.time
                          )}
                        </span>
                      </div>

                      <div className="appointment-content">
                        <span className="appointment-status">
                          {appointment.status}
                        </span>

                        <h3>
                          {appointment.doctor}
                        </h3>

                        <p>
                          {appointment.specialty}
                        </p>

                        <p>
                          {
                            appointment.consultationType
                          }
                        </p>

                        {appointment.smsSent && (
                          <small className="appointment-sms-sent">
                            ✓ Confirmation SMS sent
                          </small>
                        )}

                        <small>
                          Reason:{" "}
                          {appointment.reason}
                        </small>
                      </div>

                      <button
                        type="button"
                        className="cancel-appointment"
                        onClick={() =>
                          cancelAppointment(
                            appointment.id
                          )
                        }
                      >
                        Cancel
                      </button>
                    </article>
                  )
                )}
              </div>
            )}
          </section>
        </div>

        <p className="appointments-note">
          This is a demonstration booking feature.
          It does not contact real doctors or
          healthcare facilities.
        </p>
      </div>
    </div>
  );
}

export default Appointments;