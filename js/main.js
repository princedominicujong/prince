
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // LIVE DATE AND TIME
    // =====================================

    const clock = document.getElementById("clock");
    const dateDisplay = document.getElementById("date");

    function updateDateTime() {

        const now = new Date();

        if (clock) {
            clock.textContent = now.toLocaleTimeString("en-GB");
        }

        if (dateDisplay) {
            dateDisplay.textContent = now.toLocaleDateString("en-GB", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            });
        }
    }

    updateDateTime();

    setInterval(updateDateTime, 1000);

    const yearDisplay = document.getElementById("year");

    if (yearDisplay) {
        yearDisplay.textContent = new Date().getFullYear();
    }


    // =====================================
    // THEME SYSTEM
    // =====================================

    const themeToggle = document.getElementById("themeToggle");

    function applyTheme() {

        const theme =
            localStorage.getItem("arvysTheme") || "dark";

        document.body.classList.toggle(
            "light-theme",
            theme === "light"
        );

        if (themeToggle) {
            themeToggle.textContent =
                theme === "dark" ? "☀️" : "🌙";
        }
    }

    applyTheme();

    if (themeToggle) {

        themeToggle.addEventListener("click", () => {

            const current =
                localStorage.getItem("arvysTheme") || "dark";

            localStorage.setItem(
                "arvysTheme",
                current === "dark" ? "light" : "dark"
            );

            applyTheme();

        });

    }


    // =====================================
    // LOCATION DETECTION
    // =====================================

    const locationDisplay =
        document.getElementById("location");

    function getLocation() {

        if (!locationDisplay) return;

        if (!navigator.geolocation) {

            locationDisplay.textContent =
                "Your browser does not support location detection.";

            return;
        }

        if (!window.isSecureContext) {

            locationDisplay.textContent =
                "Location requires HTTPS or localhost.";

            console.error(
                "Geolocation requires a secure context."
            );

            return;
        }

        locationDisplay.textContent =
            "Requesting location permission...";

        navigator.geolocation.getCurrentPosition(

            async (position) => {

                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                locationDisplay.textContent =
                    "Location found. Getting address...";

                try {

                    const response = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
                    );

                    if (!response.ok) {
                        throw new Error("Address lookup failed");
                    }

                    const data = await response.json();

                    const address = data.address || {};

                    const street = [
                        address.house_number,
                        address.road
                    ].filter(Boolean).join(" ");

                    const city =
                        address.city ||
                        address.town ||
                        address.village ||
                        address.county ||
                        address.state ||
                        "Unknown city";

                    const country =
                        address.country || "Unknown country";

                    locationDisplay.textContent =
                        `${street ? street + ", " : ""}${city}, ${country}`;

                } catch (error) {

                    console.error(
                        "Address lookup error:",
                        error
                    );

                    locationDisplay.textContent =
                        `Coordinates: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

                }

            },

            (error) => {

                console.error(
                    "Location error:",
                    error.code,
                    error.message
                );

                switch (error.code) {

                    case 1:
                        locationDisplay.textContent =
                            "Location permission denied. Check your browser and website permissions.";
                        break;

                    case 2:
                        locationDisplay.textContent =
                            "Location unavailable. Check your device GPS and network.";
                        break;

                    case 3:
                        locationDisplay.textContent =
                            "Location request timed out. Please try again.";
                        break;

                    default:
                        locationDisplay.textContent =
                            "Unable to detect location.";

                }

            },

            {
                enableHighAccuracy: false,
                timeout: 60000,
                maximumAge: 300000
            }

        );

    }

    getLocation();


    // =====================================
    // SLIDESHOW
    // =====================================

    const slides = [

        {
            image: "images/slide1.jpg",
            caption:
            "University of Cross River State "
    
        },

        {
            image: "images/slide2.jpg",
            caption: "Building a Better Student Community"
        },

        {
            image: "images/slide3.jpg",
            caption: "Excellence Through Education"
        },

        {
            image: "images/slide4.jpg",
            caption: "Empowering Future Leaders"
        },

        {
            image: "images/slide5.jpg",
            caption: "Together Towards Greatness"
        }

    ];

    let currentSlide = 0;

    const slideImage =
        document.getElementById("slideImage");

    const slideCaption =
        document.getElementById("slideCaption");

    const dotsContainer =
        document.getElementById("slideDots");


    function showSlide(index) {

        if (!slideImage || !slideCaption || !dotsContainer) return;

        currentSlide =
            (index + slides.length) % slides.length;

        slideImage.src = slides[currentSlide].image;

        slideImage.alt = slides[currentSlide].caption;

        slideCaption.textContent =
            slides[currentSlide].caption;

        dotsContainer.querySelectorAll(".slide-dot")
            .forEach((dot, i) => {

                dot.classList.toggle(
                    "active",
                    i === currentSlide
                );

            });

    }


    if (slideImage && slideCaption && dotsContainer) {

        slides.forEach((slide, index) => {

            const dot = document.createElement("button");

            dot.className = "slide-dot";

            dot.setAttribute(
                "aria-label",
                `Show slide ${index + 1}`
            );

            dot.addEventListener("click", () => {
                showSlide(index);
            });

            dotsContainer.appendChild(dot);

        });


        const nextSlide =
            document.getElementById("nextSlide");

        const prevSlide =
            document.getElementById("prevSlide");


        if (nextSlide) {

            nextSlide.addEventListener("click", () => {
                showSlide(currentSlide + 1);
            });

        }


        if (prevSlide) {

            prevSlide.addEventListener("click", () => {
                showSlide(currentSlide - 1);
            });

        }

        showSlide(0);

        setInterval(() => {
            showSlide(currentSlide);
        }, 5000);

    }


    // =====================================
    // SHARED STUDENT DATABASE
    // =====================================

    function getStudents() {

        try {

            const data =
                JSON.parse(
                    localStorage.getItem("arvysStudents") || "[]"
                );

            return Array.isArray(data) ? data : [];

        } catch {

            return [];

        }

    }


    // =====================================
    // STUDENT STATISTICS
    // =====================================

    function updateStatistics() {

        const students = getStudents();

        const male = students.filter(
            student => student.gender === "Male"
        ).length;

        const female = students.filter(
            student => student.gender === "Female"
        ).length;

        const departments = new Set(
            students.map(student =>
                (student.department || "").toLowerCase().trim()
            ).filter(Boolean)
        );

        const totalDisplay =
            document.getElementById("totalStudents");

        const maleDisplay =
            document.getElementById("maleStudents");

        const femaleDisplay =
            document.getElementById("femaleStudents");

        const departmentDisplay =
            document.getElementById("totalDepartments");

        if (totalDisplay) {
            totalDisplay.textContent = students.length;
        }

        if (maleDisplay) {
            maleDisplay.textContent = male;
        }

        if (femaleDisplay) {
            femaleDisplay.textContent = female;
        }

        if (departmentDisplay) {
            departmentDisplay.textContent = departments.size;
        }


        const container =
            document.getElementById("departmentStats");

        if (!container) return;

        container.innerHTML = "";

        if (students.length === 0) {

            container.textContent =
                "No department records available yet.";

            return;
        }

        const counts = {};

        students.forEach(student => {

            const name = (student.department || "").trim();

            if (!name) return;

            counts[name] = (counts[name] || 0) + 1;

        });


        Object.entries(counts).forEach(([name, count]) => {

            const card = document.createElement("div");

            card.className = "department-card";

            const heading = document.createElement("h3");

            heading.textContent = name;

            const total = document.createElement("p");

            total.textContent =
                count + " registered student(s)";

            card.append(heading, total);

            container.appendChild(card);

        });

    }


    updateStatistics();


    // =====================================
    // LIVE STUDENT SEARCH
    // =====================================

    const homeSearch =
        document.getElementById("homeSearch");

    const searchResults =
        document.getElementById("searchResults");


    function getAvatar(gender) {

        return gender === "Male" ? "👨‍🎓" : "👩‍🎓";

    }


    if (homeSearch && searchResults) {

        homeSearch.addEventListener("input", () => {

            const query =
                homeSearch.value.trim().toLowerCase();

            searchResults.innerHTML = "";

            if (!query) return;

            const students = getStudents();

            const matches = students.filter(student => {

                return [

                    student.fullName,
                    student.registrationNumber,
                    student.department,
                    student.faculty

                ].some(value =>
                    String(value || "").toLowerCase().includes(query)
                );

            });


            if (matches.length === 0) {

                const empty = document.createElement("p");

                empty.className = "empty-message";

                empty.textContent = "No matching student found.";

                searchResults.appendChild(empty);

                return;
            }


            matches.forEach(student => {

                const item = document.createElement("div");

                item.className = "search-item";

                const avatar = document.createElement("div");

                avatar.className = "avatar";

                avatar.textContent = getAvatar(student.gender);

                const details = document.createElement("div");

                const name = document.createElement("strong");

                name.textContent = student.fullName;

                const info = document.createElement("small");

                info.textContent =
                    student.registrationNumber +
                    " · " +
                    student.department;

                details.append(name, info);

                item.append(avatar, details);


                item.addEventListener("click", () => {

                    window.location.href =
                        "students.html?id=" +
                        encodeURIComponent(student.id);

                });


                searchResults.appendChild(item);

            });

        });

    }


    // =====================================
    // REFRESH STUDENT STATISTICS
    // =====================================

    window.addEventListener("pageshow", updateStatistics);

    window.addEventListener("storage", updateStatistics);

});
