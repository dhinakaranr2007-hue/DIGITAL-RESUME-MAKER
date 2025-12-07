const resumeForm = document.getElementById("resumeForm");
const generateBtn = document.getElementById("generateBtn");
const downloadBtn = document.getElementById("downloadBtn");
const countryCodeSelect = document.getElementById("countryCode");
const phoneInput = document.getElementById("phone");
const yearInput = document.getElementById("year"); 

// Country validation map: Defines the required number of digits for the phone number
const phoneValidation = {
    'IN': { digits: 10, error: "Please enter a valid 10-digit Indian phone number." },
    'US': { digits: 10, error: "Please enter a valid 10-digit US phone number." },
    'GB': { digits: 10, error: "Please enter a valid 10-digit UK phone number." },
    'JP': { digits: 10, error: "Please enter a valid 10-digit Japanese phone number." },
    'default': { digits: 10, error: "Please enter a valid 10-digit phone number for the selected country." }
};


// 1. INPUT VALIDATION FUNCTION
function validateForm() {
    // 1. Check native HTML5 validation (required fields)
    if (!resumeForm.checkValidity()) {
        resumeForm.reportValidity(); 
        return false;
    }

    // --- VALIDATION: GRADUATION YEAR ---
    const year = yearInput.value.trim();
    if (year.length !== 4 || isNaN(year)) {
        alert("Please enter a valid 4-digit year for Graduation Year.");
        yearInput.focus();
        return false;
    }
    // ----------------------------------------

    // 2. Custom Phone Validation
    const country = countryCodeSelect.value;
    const phone = phoneInput.value.replace(/\D/g, ''); // Remove non-digits
    const validation = phoneValidation[country] || phoneValidation['default'];

    if (phone.length !== validation.digits) {
        alert(validation.error);
        phoneInput.focus();
        return false;
    }

    return true;
}

// 2. LIVE UPDATE FUNCTION (UPDATED FOR COLON LABELS)
function updateResume() {
    // Helper function to get value or default/handle empty state
    const getVal = (id) => document.getElementById(id).value.trim();

    // --- Update Personal Info ---
    document.getElementById('pName').innerText = getVal('name') || "Your Name";
    document.getElementById('pJob').innerText = getVal('job') || "Job Title";
    document.getElementById('pEmail').innerText = getVal('email') || "your.email@example.com";
    
    const selectedOptionText = countryCodeSelect.options[countryCodeSelect.selectedIndex].text;
    const countryCodeMatch = selectedOptionText.match(/\((\+.*)\)/);
    const countryCode = countryCodeMatch ? countryCodeMatch[1] : ''; 
    
    document.getElementById('pPhone').innerText = (getVal('phone') ? `${countryCode} ${getVal('phone')}` : "123-456-7890");
    
    // ------------------------------------------
    // --- UPDATED EXPERIENCE TEXT FORMATTING ---
    // ------------------------------------------
    
    // Change 1: Add "Company Name: " prefix
    document.getElementById('pCompany').innerText = (getVal('company') ? `Company Name: ${getVal('company')}` : "Company Name");
    
    // Change 2: Add "Role/Position: " prefix
    document.getElementById('pRole').innerText = (getVal('role') ? `Role/Position: ${getVal('role')}` : "Role/Position");
    
    // Change 3: Add "Brief Description: " prefix
    document.getElementById('pDesc').innerText = (getVal('desc') ? `Brief Description of Responsibilities: ${getVal('desc')}` : "Brief Description of Responsibilities.");
    
    // ------------------------------------------
    // --- UPDATED EDUCATION TEXT FORMATTING ---
    // ------------------------------------------
    document.getElementById('pUni').innerText = getVal('uni') || "University Name";
    
    // Change 4: Modify the year prefix
    document.getElementById('pYear').innerText = "Graduation Year: " + (getVal('year') || "Year");

    // --- Handle Skills ---
    const skillContainer = document.getElementById('pSkills');
    skillContainer.innerHTML = '';
    const skillsInput = getVal('skills');
    
    const skillArray = skillsInput ? skillsInput.split(',') : ["Skill 1", "Skill 2"];
    skillArray.forEach(skill => {
        const span = document.createElement('span');
        span.className = 'skill-tag';
        span.innerText = skill.trim();
        skillContainer.appendChild(span);
    });
    
    // Feedback Animation: Only show update feedback if button is pressed
    if (document.activeElement === generateBtn) {
        if (validateForm()) {
            generateBtn.classList.add('pulse-animate');
            setTimeout(() => {
                generateBtn.innerHTML = '<i class="fas fa-check"></i> Updated!';
            }, 100);
            setTimeout(() => {
                generateBtn.classList.remove('pulse-animate');
                generateBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Update Preview';
            }, 1500);
        } else {
            // Show temporary warning if update button is pressed and validation fails
            generateBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Review Fields';
            setTimeout(() => {
                generateBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Update Preview';
            }, 1500);
        }
    }
}

// Add Event Listener to Generate Button
generateBtn.addEventListener("click", updateResume);


// 3. HIGH QUALITY PDF DOWNLOAD 
downloadBtn.addEventListener("click", () => {
    
    // Must pass all strict validations before downloading
    if (!validateForm()) {
        updateResume(); // Show error focus/alert
        return;
    }
    
    // Download Animation & Feedback
    downloadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    downloadBtn.classList.add('wobble-animate');

    const element = document.getElementById("resumePreview");

    // Use html2canvas to capture the DOM element as an image
    html2canvas(element, {
        // CRITICAL FIX: Scale the rendering up (3x) for high resolution
        scale: 3, 
        useCORS: true,
        allowTaint: true
    }).then(canvas => {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        const imgData = canvas.toDataURL('image/png');
        const imgProps= pdf.getImageProperties(imgData);
        
        // Calculate the PDF dimensions to fit the scaled image accurately on A4
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

        // Add the high-resolution image to the PDF
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save('High-Res-Resume.pdf');

        // Reset button state
        downloadBtn.classList.remove('wobble-animate');
        downloadBtn.innerHTML = '<i class="fas fa-file-pdf"></i> Download PDF';
    }).catch(error => {
        console.error("PDF generation failed:", error);
        alert("PDF generation failed. See console for details.");
        downloadBtn.classList.remove('wobble-animate');
        downloadBtn.innerHTML = '<i class="fas fa-file-pdf"></i> Download PDF';
    });
});

// 4. PREVENT ENTER KEY SUBMISSION/NAVIGATION
resumeForm.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        event.preventDefault(); 
        
        const currentId = document.activeElement.id;
        const inputOrder = ['name', 'job', 'email', 'phone', 'company', 'role', 'desc', 'uni', 'year', 'skills'];
        const currentIndex = inputOrder.indexOf(currentId);
        
        if (currentIndex !== -1 && currentIndex < inputOrder.length - 1) {
            document.getElementById(inputOrder[currentIndex + 1]).focus();
        }
    }
});

// Initial update and event listeners
countryCodeSelect.addEventListener("change", updateResume);
phoneInput.addEventListener("input", updateResume); 
// Listen to all text inputs to update preview as the user types
document.querySelectorAll('#resumeForm input[type="text"], #resumeForm input[type="email"], #resumeForm input[type="number"]').forEach(input => {
    input.addEventListener('input', updateResume);
});

updateResume();