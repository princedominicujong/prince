
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // HEADER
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

                    if (!response.ok) throw new Error();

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

    }


    // =====================================
    // STUDENT DATABASE
    // =====================================

    function getStudents() {

        try {

            const data = JSON.parse(
                localStorage.getItem("arvysStudents") || "[]"
            );

            return Array.isArray(data) ? data : [];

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


    function getAvatar(gender) {

        return gender === "Male" ? "👨‍🎓" : "👩‍🎓";

    }


    // =====================================
    // HTML ELEMENTS
    // =====================================

    const studentsList =
        document.getElementById("studentsList");

    const searchInput =
        document.getElementById("directorySearch");

    const genderFilter =
        document.getElementById("genderFilter");

    const departmentFilter =
        document.getElementById("departmentFilter");

    const levelFilter =
        document.getElementById("levelFilter");

    const profileModal =
        document.getElementById("profileModal");

    const profileDetails =
        document.getElementById("profileDetails");

    const editModal =
        document.getElementById("editModal");

    const editForm =
        document.getElementById("editForm");

    let selectedStudentID = null;


    // =====================================
    // RENDER STUDENT DIRECTORY
    // =====================================

    function renderStudents() {

        const students = getStudents();

        const query =
            searchInput.value.trim().toLowerCase();

        const gender = genderFilter.value;

        const department =
            departmentFilter.value.trim().toLowerCase();

        const level = levelFilter.value;


        const filtered = students.filter(student => {

            const matchesSearch = [

                student.fullName,
                student.registrationNumber,
                student.department,
                student.faculty

            ].some(value =>
                String(value || "").toLowerCase().includes(query)
            );

            const matchesGender =
                !gender || student.gender === gender;

            const matchesDepartment =
                !department ||
                student.department.toLowerCase().includes(department);

            const matchesLevel =
                !level || student.level === level;


            return matchesSearch &&
                matchesGender &&
                matchesDepartment &&
                matchesLevel;

        });


        document.getElementById("directoryTotal").textContent =
            students.length;

        studentsList.innerHTML = "";


        if (filtered.length === 0) {

            const empty = document.createElement("p");

            empty.className = "empty-message";

            empty.textContent =
                "No registered students found.";

            studentsList.appendChild(empty);

            return;

        }


        filtered.forEach(student => {

            const card = document.createElement("div");

            card.className = "student-card";


            const studentAvatar =
                document.createElement("div");

            studentAvatar.className = "avatar";

            studentAvatar.textContent =
                getAvatar(student.gender);


            const name = document.createElement("h3");

            name.textContent = student.fullName;


            const id = document.createElement("p");

            id.textContent = "Student ID: " + student.id;


            const reg = document.createElement("p");

            reg.textContent =
                "Registration: " + student.registrationNumber;


            const dept = document.createElement("p");

            dept.textContent =
                "Department: " + student.department;


            card.append(
                studentAvatar,
                name,
                id,
                reg,
                dept
            );


            card.addEventListener("click", () => {

                openProfile(student.id);

            });


            studentsList.appendChild(card);

        });

    }


    // =====================================
    // OPEN STUDENT PROFILE
    // =====================================

    function openProfile(id) {

        const student = getStudents().find(
            item => item.id === id
        );

        if (!student) return;

        selectedStudentID = id;

        profileDetails.innerHTML = "";


        const avatar = document.createElement("div");

        avatar.className = "profile-avatar";

        avatar.textContent =
            getAvatar(student.gender);


        const heading = document.createElement("h2");

        heading.textContent = student.fullName;

        profileDetails.append(avatar, heading);


        const fields = [

            ["Student ID", student.id],

            ["Full Name", student.fullName],

            ["Registration Number", student.registrationNumber],

            ["Gender", student.gender],

            ["Date of Birth", student.dateOfBirth],

            ["Department", student.department],

            ["Faculty", student.faculty],

            ["Academic Level", student.level + " Level"],

            ["Phone Number", student.phone],

            ["Email Address", student.email],

            ["Residential Address", student.address]

        ];


        fields.forEach(([label, value]) => {

            const row = document.createElement("div");

            row.className = "profile-row";

            const labelElement =
                document.createElement("span");

            labelElement.textContent = label;

            const valueElement =
                document.createElement("strong");

            valueElement.textContent = value;

            row.append(labelElement, valueElement);

            profileDetails.appendChild(row);

        });


        const actions =
            document.createElement("div");

        actions.className = "profile-actions";


        const editButton =
            document.createElement("button");

        editButton.className =
            "primary-btn edit-btn";

        editButton.textContent = "EDIT STUDENT";

        editButton.type = "button";

        editButton.addEventListener("click", openEditForm);


        const deleteButton =
            document.createElement("button");

        deleteButton.className =
            "primary-btn delete-btn";

        deleteButton.textContent = "DELETE STUDENT";

        deleteButton.type = "button";

        deleteButton.addEventListener("click", deleteStudent);


        actions.append(editButton, deleteButton);

        profileDetails.appendChild(actions);


        profileModal.classList.add("show");

    }


    // =====================================
    // OPEN EDIT FORM
    // =====================================

    function openEditForm() {

        const student = getStudents().find(
            item => item.id === selectedStudentID
        );

        if (!student) return;


        document.getElementById("editFullName").value =
            student.fullName;

        document.getElementById("editRegistrationNumber").value =
            student.registrationNumber;

        document.getElementById("editGender").value =
            student.gender;

        document.getElementById("editDateOfBirth").value =
            student.dateOfBirth;

        document.getElementById("editDepartment").value =
            student.department;

        document.getElementById("editFaculty").value =
            student.faculty;

        document.getElementById("editLevel").value =
            student.level;

        document.getElementById("editPhone").value =
            student.phone;

        document.getElementById("editEmail").value =
            student.email;

        document.getElementById("editAddress").value =
            student.address;


        profileModal.classList.remove("show");

        editModal.classList.add("show");

    }


    // =====================================
    // SAVE EDITED STUDENT
    // =====================================

    editForm.addEventListener("submit", event => {

        event.preventDefault();

        const students = getStudents();

        const index = students.findIndex(
            student => student.id === selectedStudentID
        );

        if (index === -1) return;


        const registrationNumber =
            document.getElementById(
                "editRegistrationNumber"
            ).value.trim();


        const duplicate = students.some((student, i) =>

            i !== index &&

            student.registrationNumber.toLowerCase() ===
            registrationNumber.toLowerCase()

        );


        if (duplicate) {

            alert("This registration number already exists!");

            return;

        }


        const updatedStudent = {

            ...students[index],

            fullName:
                document.getElementById("editFullName").value.trim(),

            registrationNumber,

            gender:
                document.getElementById("editGender").value,

            dateOfBirth:
                document.getElementById("editDateOfBirth").value,

            department:
                document.getElementById("editDepartment").value.trim(),

            faculty:
                document.getElementById("editFaculty").value.trim(),

            level:
                document.getElementById("editLevel").value,

            phone:
                document.getElementById("editPhone").value.trim(),

            email:
                document.getElementById("editEmail").value.trim(),

            address:
                document.getElementById("editAddress").value.trim()

        };


        if (Object.entries(updatedStudent).some(
            ([key, value]) =>
                key !== "createdAt" &&
                (value === "" || value === null || value === undefined)
        )) {

            alert("Please complete all student information.");

            return;

        }


        students[index] = updatedStudent;


        try {

            saveStudents(students);

        } catch {

            alert("Unable to save changes.");

            return;

        }


        editModal.classList.remove("show");

        renderStudents();

        openProfile(selectedStudentID);

        alert("Student information updated successfully!");

    });


    // =====================================
    // DELETE STUDENT
    // =====================================

    function deleteStudent() {

        const student = getStudents().find(
            item => item.id === selectedStudentID
        );

        if (!student) return;


        const confirmation = confirm(

            "Are you sure you want to delete " +
            student.fullName +
            "?\n\nThis action cannot be undone."

        );


        if (!confirmation) return;


        const students = getStudents().filter(
            item => item.id !== selectedStudentID
        );


        saveStudents(students);


        selectedStudentID = null;

        profileModal.classList.remove("show");

        renderStudents();


        alert("Student deleted successfully!");

    }


    // =====================================
    // CLOSE MODALS
    // =====================================

    document.getElementById("closeProfile")
        .addEventListener("click", () => {

            profileModal.classList.remove("show");

        });


    document.getElementById("closeEdit")
        .addEventListener("click", () => {

            editModal.classList.remove("show");

        });


    document.getElementById("cancelEdit")
        .addEventListener("click", () => {

            editModal.classList.remove("show");

        });


    profileModal.addEventListener("click", event => {

        if (event.target === profileModal) {

            profileModal.classList.remove("show");

        }

    });


    editModal.addEventListener("click", event => {

        if (event.target === editModal) {

            editModal.classList.remove("show");

        }

    });


    // =====================================
    // FILTERS
    // =====================================

    searchInput.addEventListener("input", renderStudents);

    genderFilter.addEventListener("change", renderStudents);

    departmentFilter.addEventListener("input", renderStudents);

    levelFilter.addEventListener("change", renderStudents);


    // =====================================
    // HOMEPAGE SEARCH PROFILE CONNECTION
    // =====================================

    const params =
        new URLSearchParams(window.location.search);

    const studentID = params.get("id");


    renderStudents();


    if (studentID) {

        const studentExists = getStudents().some(
            student => student.id === studentID
        );

        if (studentExists) {

            openProfile(studentID);

        } else {

            alert("Student record could not be found.");

        }

    }


    // Refresh directory if records change elsewhere.

    window.addEventListener("pageshow", renderStudents);

    window.addEventListener("storage", renderStudents);

});
