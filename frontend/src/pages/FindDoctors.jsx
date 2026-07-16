import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./FindDoctors.css";

const sampleDoctors = [
  {
    id: 1,
    name: "Dr. Maya Perera",
    specialty: "General Medicine",
    location: "Kandy",
    experience: "8 years",
    availability: "Available today",
    consultation: "In-person / Online",
  },
  {
    id: 2,
    name: "Dr. Nimal Silva",
    specialty: "Cardiology",
    location: "Colombo",
    experience: "12 years",
    availability: "Available tomorrow",
    consultation: "In-person",
  },
  {
    id: 3,
    name: "Dr. Ayesha Fernando",
    specialty: "Dermatology",
    location: "Kandy",
    experience: "7 years",
    availability: "Available today",
    consultation: "Online",
  },
  {
    id: 4,
    name: "Dr. Kavindu Jayasinghe",
    specialty: "Neurology",
    location: "Colombo",
    experience: "10 years",
    availability: "Available Friday",
    consultation: "In-person / Online",
  },
  {
    id: 5,
    name: "Dr. Senuri Wijesinghe",
    specialty: "Pediatrics",
    location: "Gampola",
    experience: "6 years",
    availability: "Available tomorrow",
    consultation: "In-person",
  },
  {
    id: 6,
    name: "Dr. Isuru Bandara",
    specialty: "Mental Health",
    location: "Online",
    experience: "9 years",
    availability: "Available today",
    consultation: "Online",
  },
];

function FindDoctors() {
  const navigate = useNavigate();

  const [searchText, setSearchText] = useState("");
  const [specialty, setSpecialty] = useState("All");

  const specialties = [
    "All",
    ...new Set(
      sampleDoctors.map((doctor) => doctor.specialty)
    ),
  ];

  const filteredDoctors = useMemo(() => {
    const normalizedSearch = searchText
      .trim()
      .toLowerCase();

    return sampleDoctors.filter((doctor) => {
      const matchesSpecialty =
        specialty === "All" ||
        doctor.specialty === specialty;

      const searchableText = `
        ${doctor.name}
        ${doctor.specialty}
        ${doctor.location}
      `.toLowerCase();

      const matchesSearch =
        !normalizedSearch ||
        searchableText.includes(normalizedSearch);

      return matchesSpecialty && matchesSearch;
    });
  }, [searchText, specialty]);

  const bookDoctor = (doctor) => {
    const doctorName = encodeURIComponent(
      doctor.name
    );

    const doctorSpecialty = encodeURIComponent(
      doctor.specialty
    );

    navigate(
      `/appointments?doctor=${doctorName}&specialty=${doctorSpecialty}`
    );
  };

  return (
    <div className="doctors-page">
      <div className="doctors-container">
        <header className="doctors-header">
          <span>DOCTOR DIRECTORY</span>

          <h1>Find a Doctor</h1>

          <p>
            Search the demonstration directory by doctor,
            specialty, or location and continue to appointment
            booking.
          </p>
        </header>

        <section className="doctor-search-card">
          <div className="doctor-search-field">
            <label htmlFor="doctor-search">
              Search
            </label>

            <input
              id="doctor-search"
              type="text"
              placeholder="Search doctor, specialty, or location"
              value={searchText}
              onChange={(event) =>
                setSearchText(event.target.value)
              }
            />
          </div>

          <div className="doctor-search-field">
            <label htmlFor="specialty-filter">
              Specialty
            </label>

            <select
              id="specialty-filter"
              value={specialty}
              onChange={(event) =>
                setSpecialty(event.target.value)
              }
            >
              {specialties.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </section>

        <div className="doctor-results-heading">
          <h2>Available Doctors</h2>

          <span>
            {filteredDoctors.length}{" "}
            {filteredDoctors.length === 1
              ? "result"
              : "results"}
          </span>
        </div>

        {filteredDoctors.length === 0 ? (
          <div className="no-doctors-card">
            <span>🔍</span>

            <h3>No doctors found</h3>

            <p>
              Try another doctor name, specialty, or
              location.
            </p>
          </div>
        ) : (
          <div className="doctors-grid">
            {filteredDoctors.map((doctor) => (
              <article
                className="doctor-card"
                key={doctor.id}
              >
                <div className="doctor-avatar">
                  👨‍⚕️
                </div>

                <div className="doctor-card-content">
                  <span className="doctor-specialty">
                    {doctor.specialty}
                  </span>

                  <h3>{doctor.name}</h3>

                  <div className="doctor-information">
                    <p>
                      <strong>📍 Location:</strong>{" "}
                      {doctor.location}
                    </p>

                    <p>
                      <strong>🩺 Experience:</strong>{" "}
                      {doctor.experience}
                    </p>

                    <p>
                      <strong>📅 Availability:</strong>{" "}
                      {doctor.availability}
                    </p>

                    <p>
                      <strong>💻 Consultation:</strong>{" "}
                      {doctor.consultation}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => bookDoctor(doctor)}
                  >
                    Book Appointment
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        <p className="doctor-directory-note">
          These are demonstration profiles for the
          MediGenie project and are not real medical
          listings.
        </p>
      </div>
    </div>
  );
}

export default FindDoctors;