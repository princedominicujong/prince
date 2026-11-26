
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // HEADER DATE AND TIME
    // =====================================

    const clock = document.getElementById("clock");

    const dateDisplay = document.getElementById("date");

    function updateTime() {

        const now = new Date();

        clock.textContent =
            now.toLocaleTimeString("en-GB");

        dateDisplay.textContent =
            now.toLocaleDateString("en-GB", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            });

    }

    updateTime();

    setInterval(updateTime, 1000);

    document.getElementById("year").textContent =
        new Date().getFullYear();


    // =====================================
    // THEME
    // =====================================

    const themeToggle =
        document.getElementById("themeToggle");

    function applyTheme() {

        const theme =
            localStorage.getItem("arvysTheme") || "dark";

        document.body.classList.toggle(
            "light-theme",
            theme === "light"
        );

        themeToggle.textContent =
            theme === "dark" ? "☀️" : "🌙";

    }

    applyTheme();

    themeToggle.addEventListener("click", () => {

        const current =
            localStorage.getItem("arvysTheme") || "dark";

        localStorage.setItem(
            "arvysTheme",
            current === "dark" ? "light" : "dark"
        );

        applyTheme();

    });


    // =====================================
    // LOCATION
    // =====================================

    const locationDisplay =
        document.getElementById("location");

    if (navigator.geolocation) {

        navigator.geolocation.getCurrentPosition(

            async position => {

                try {

                    const response = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${position.coords.latitude}&lon=${position.coords.longitude}`
                    );

                    if (!response.ok) {
                        throw new Error();
                    }

                    const data = await response.json();

                    const address = data.address || {};

                    locationDisplay.textContent = [

                        address.house_number,
                        address.road,
                        address.city ||
                        address.town ||
                        address.village,
                        address.country

                    ].filter(Boolean).join(", ") ||
                    "Address unavailable";

                } catch {

                    locationDisplay.textContent =
                        "Address unavailable.";

                }

            },

            () => {

                locationDisplay.textContent =
                    "Location permission denied.";

            }

        );

    } else {

        locationDisplay.textContent =
            "Location unavailable.";

    }


    // =====================================
    // STUDENT DATABASE
    // =====================================

    const form =
        document.getElementById("studentForm");

    const message =
        document.getElementById("formMessage");


    function getStudents() {

        try {

            return JSON.parse(
                localStorage.getItem("arvysStudents") || "[]"
            );

        } catch {

            return [];

        }

    }


    function saveStudents(students) {

        localStorage.setItem(
            "arvysStudents",
            JSON.stringify(students)
        );

    }


    // =====================================
    // UNIQUE STUDENT ID GENERATOR
    // =====================================

    function generateStudentID() {

        let id;

        const year = new Date().getFullYear();

        do {

            const uniqueNumber =
                Math.floor(100000 + Math.random() * 900000);

            id = `ARV-${year}-${uniqueNumber}`;

        } while (
            getStudents().some(student => student.id === id)
        );

        return id;

    }


    // =====================================
    // REGISTER STUDENT
    // =====================================

    form.addEventListener("submit", event => {

        event.preventDefault();

        const students = getStudents();

        const student = {

            id: generateStudentID(),

            fullName:
                document.getElementById("fullName").value.trim(),

            registrationNumber:
                document.getElementById("registrationNumber").value.trim(),

            gender:
                document.getElementById("gender").value,

            dateOfBirth:
                document.getElementById("dateOfBirth").value,

            department:
                document.getElementById("department").value.trim(),

            faculty:
                document.getElementById("faculty").value.trim(),

            level:
                document.getElementById("level").value,

            phone:
                document.getElementById("phone").value.trim(),

            email:
                document.getElementById("email").value.trim(),

            address:
                document.getElementById("address").value.trim(),

            createdAt: new Date().toISOString()

        };


        // CHECK DUPLICATE REGISTRATION NUMBER

        const duplicate = students.some(existing =>

            existing.registrationNumber.toLowerCase() ===
            student.registrationNumber.toLowerCase()

        );


        if (duplicate) {

            message.textContent =
                "This registration number already exists!";

            message.className = "form-message error";

            return;

        }


        // SAVE STUDENT

        students.push(student);

        try {

            saveStudents(students);

        } catch {

            message.textContent =
                "Unable to save student. Browser storage may be full.";

            message.className = "form-message error";

            return;

        }


        message.textContent =
            "Student registered successfully! Student ID: " +
            student.id;

        message.className = "form-message success";


        form.reset();

    });


    // =====================================
    // CLEAR FORM MESSAGE
    // =====================================

    form.addEventListener("reset", () => {

        message.textContent = "";

        message.className = "form-message";

    });

});
