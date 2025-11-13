// ===================================
// Global Variables
// ===================================
let resumeData = {};

// ===================================
// DOM Elements
// ===================================
const resumeForm = document.getElementById('resumeForm');
const formSection = document.getElementById('form-section');
const resumeSection = document.getElementById('resume-section');
const resumePreview = document.getElementById('resumePreview');
const addEducationBtn = document.getElementById('addEducation');
const addExperienceBtn = document.getElementById('addExperience');
const addCertificationBtn = document.getElementById('addCertification');
const resetFormBtn = document.getElementById('resetForm');
const editResumeBtn = document.getElementById('editResume');
const downloadPDFBtn = document.getElementById('downloadPDF');

// ===================================
// Initialize Event Listeners
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    initializeFormHandlers();
    initializeCharCounter();
    initializePhoneFormatter();
});

function initializeFormHandlers() {
    // Form submission
    resumeForm.addEventListener('submit', handleFormSubmit);

    // Add entry buttons
    addEducationBtn.addEventListener('click', () => addEntry('education'));
    addExperienceBtn.addEventListener('click', () => addEntry('experience'));
    addCertificationBtn.addEventListener('click', () => addEntry('certification'));

    // Reset form
    resetFormBtn.addEventListener('click', handleResetForm);

    // Edit resume
    editResumeBtn.addEventListener('click', handleEditResume);

    // Download PDF
    downloadPDFBtn.addEventListener('click', handleDownloadPDF);

    // Real-time validation
    const inputs = resumeForm.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => {
            if (input.classList.contains('error')) {
                validateField(input);
            }
        });
    });
}

function initializeCharCounter() {
    const summaryField = document.getElementById('summary');
    const charCount = document.querySelector('.char-count');

    summaryField.addEventListener('input', () => {
        const length = summaryField.value.length;
        charCount.textContent = `${length} / 500 characters`;
        
        if (length > 500) {
            charCount.style.color = 'var(--error)';
            summaryField.value = summaryField.value.substring(0, 500);
        } else {
            charCount.style.color = 'var(--text-light)';
        }
    });
}

function initializePhoneFormatter() {
    const phoneInput = document.getElementById('phone');
    
    phoneInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        
        if (value.length > 0) {
            if (value.length <= 3) {
                e.target.value = `(${value}`;
            } else if (value.length <= 6) {
                e.target.value = `(${value.slice(0, 3)}) ${value.slice(3)}`;
            } else {
                e.target.value = `(${value.slice(0, 3)}) ${value.slice(3, 6)}-${value.slice(6, 10)}`;
            }
        }
    });
}

// ===================================
// Form Validation
// ===================================
function validateField(field) {
    const value = field.value.trim();
    const fieldName = field.name || field.id;
    const errorElement = field.parentElement.querySelector('.error-message');
    let errorMessage = '';

    // Clear previous error
    field.classList.remove('error');
    if (errorElement) errorElement.textContent = '';

    // Required field validation
    if (field.hasAttribute('required') && value === '') {
        errorMessage = 'This field is required';
    }
    // Email validation
    else if (field.type === 'email' && value !== '') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            errorMessage = 'Please enter a valid email address';
        }
    }
    // Phone validation
    else if (fieldName === 'phone' && value !== '') {
        const phoneRegex = /^\(\d{3}\)\s\d{3}-\d{4}$/;
        if (!phoneRegex.test(value)) {
            errorMessage = 'Please enter a valid phone number';
        }
    }
    // Name validation
    else if ((fieldName === 'fullName' || fieldName === 'firstName') && value !== '' && value.length < 2) {
        errorMessage = 'Name must be at least 2 characters';
    }
    // Summary validation
    else if (fieldName === 'summary' && value !== '' && value.length < 50) {
        errorMessage = 'Summary must be at least 50 characters';
    }

    // Display error if exists
    if (errorMessage) {
        field.classList.add('error');
        if (errorElement) errorElement.textContent = errorMessage;
        return false;
    }

    return true;
}

function validateForm() {
    let isValid = true;
    const requiredFields = resumeForm.querySelectorAll('[required]');

    requiredFields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });

    return isValid;
}

// ===================================
// Form Submission Handler
// ===================================
function handleFormSubmit(e) {
    e.preventDefault();

    // Validate form
    if (!validateForm()) {
        // Scroll to first error
        const firstError = resumeForm.querySelector('.error');
        if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
    }

    // Collect form data
    resumeData = collectFormData();

    // Generate resume
    generateResume(resumeData);

    // Show resume section
    resumeSection.classList.remove('hidden');
    
    // Scroll to resume
    resumeSection.scrollIntoView({ behavior: 'smooth' });
}

// ===================================
// Collect Form Data
// ===================================
function collectFormData() {
    const formData = new FormData(resumeForm);
    const data = {
        field: formData.get('field'),
        personal: {
            fullName: formData.get('fullName'),
            title: formData.get('title'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            location: formData.get('location'),
            linkedin: formData.get('linkedin')
        },
        summary: formData.get('summary'),
        education: [],
        experience: [],
        skills: formData.get('skills').split(',').map(skill => skill.trim()).filter(skill => skill),
        certifications: []
    };

    // Collect education
    const degrees = formData.getAll('degree[]');
    const institutions = formData.getAll('institution[]');
    const gradYears = formData.getAll('graduationYear[]');
    const gpas = formData.getAll('gpa[]');

    degrees.forEach((degree, index) => {
        if (degree.trim()) {
            data.education.push({
                degree: degree.trim(),
                institution: institutions[index]?.trim() || '',
                year: gradYears[index]?.trim() || '',
                gpa: gpas[index]?.trim() || ''
            });
        }
    });

    // Collect experience
    const jobTitles = formData.getAll('jobTitle[]');
    const companies = formData.getAll('company[]');
    const startDates = formData.getAll('startDate[]');
    const endDates = formData.getAll('endDate[]');
    const responsibilities = formData.getAll('responsibilities[]');

    jobTitles.forEach((title, index) => {
        if (title.trim()) {
            data.experience.push({
                title: title.trim(),
                company: companies[index]?.trim() || '',
                startDate: startDates[index]?.trim() || '',
                endDate: endDates[index]?.trim() || 'Present',
                responsibilities: responsibilities[index]?.trim() || ''
            });
        }
    });

    // Collect certifications
    const certNames = formData.getAll('certName[]');
    const certOrgs = formData.getAll('certOrg[]');
    const certYears = formData.getAll('certYear[]');
    const certIds = formData.getAll('certId[]');

    certNames.forEach((name, index) => {
        if (name.trim()) {
            data.certifications.push({
                name: name.trim(),
                organization: certOrgs[index]?.trim() || '',
                year: certYears[index]?.trim() || '',
                id: certIds[index]?.trim() || ''
            });
        }
    });

    return data;
}

// ===================================
// Generate Resume
// ===================================
function generateResume(data) {
    const templateClass = data.field === 'engineering' ? 'engineering' : 'medical';
    
    const resumeHTML = `
        <div class="resume-template ${templateClass}">
            ${generateResumeHeader(data)}
            ${generateSummarySection(data)}
            ${generateEducationSection(data)}
            ${generateExperienceSection(data)}
            ${generateSkillsSection(data)}
            ${data.certifications.length > 0 ? generateCertificationsSection(data) : ''}
        </div>
    `;

    resumePreview.innerHTML = resumeHTML;
}

function generateResumeHeader(data) {
    const { personal } = data;
    const contactItems = [
        personal.email ? `<span class="resume-contact-item">✉️ ${personal.email}</span>` : '',
        personal.phone ? `<span class="resume-contact-item">📞 ${personal.phone}</span>` : '',
        personal.location ? `<span class="resume-contact-item">📍 ${personal.location}</span>` : '',
        personal.linkedin ? `<span class="resume-contact-item">🔗 ${personal.linkedin}</span>` : ''
    ].filter(item => item).join('');

    return `
        <div class="resume-header">
            <h1 class="resume-name">${escapeHtml(personal.fullName)}</h1>
            <div class="resume-title">${escapeHtml(personal.title)}</div>
            <div class="resume-contact">
                ${contactItems}
            </div>
        </div>
    `;
}

function generateSummarySection(data) {
    return `
        <div class="resume-section-block">
            <h2 class="resume-section-title">Professional Summary</h2>
            <p class="resume-summary">${escapeHtml(data.summary)}</p>
        </div>
    `;
}

function generateEducationSection(data) {
    if (data.education.length === 0) return '';

    const educationItems = data.education.map(edu => `
        <div class="education-item">
            <div class="education-header">
                <div class="education-degree">${escapeHtml(edu.degree)}</div>
                <div class="education-year">${escapeHtml(edu.year)}</div>
            </div>
            <div class="education-institution">${escapeHtml(edu.institution)}</div>
            ${edu.gpa ? `<div class="education-gpa">GPA: ${escapeHtml(edu.gpa)}</div>` : ''}
        </div>
    `).join('');

    return `
        <div class="resume-section-block">
            <h2 class="resume-section-title">Education</h2>
            ${educationItems}
        </div>
    `;
}

function generateExperienceSection(data) {
    if (data.experience.length === 0) return '';

    const experienceItems = data.experience.map(exp => {
        // Convert responsibilities to list items
        const responsibilitiesList = exp.responsibilities
            .split('\n')
            .filter(line => line.trim())
            .map(line => {
                // Remove bullet points if they exist
                const cleaned = line.replace(/^[•\-*]\s*/, '').trim();
                return `<li>${escapeHtml(cleaned)}</li>`;
            })
            .join('');

        return `
            <div class="experience-item">
                <div class="experience-header">
                    <div class="experience-title">${escapeHtml(exp.title)}</div>
                    <div class="experience-dates">${escapeHtml(exp.startDate)} - ${escapeHtml(exp.endDate)}</div>
                </div>
                <div class="experience-company">${escapeHtml(exp.company)}</div>
                <div class="experience-responsibilities">
                    <ul>${responsibilitiesList}</ul>
                </div>
            </div>
        `;
    }).join('');

    return `
        <div class="resume-section-block">
            <h2 class="resume-section-title">Professional Experience</h2>
            ${experienceItems}
        </div>
    `;
}

function generateSkillsSection(data) {
    if (data.skills.length === 0) return '';

    const skillItems = data.skills.map(skill => 
        `<div class="skill-item">${escapeHtml(skill)}</div>`
    ).join('');

    return `
        <div class="resume-section-block">
            <h2 class="resume-section-title">Skills</h2>
            <div class="skills-grid">
                ${skillItems}
            </div>
        </div>
    `;
}

function generateCertificationsSection(data) {
    const certItems = data.certifications.map(cert => {
        const details = [];
        if (cert.year) details.push(cert.year);
        if (cert.id) details.push(`ID: ${cert.id}`);
        
        return `
            <div class="certification-item">
                <div class="certification-name">${escapeHtml(cert.name)}</div>
                <div class="certification-org">${escapeHtml(cert.organization)}</div>
                ${details.length > 0 ? `<div class="certification-details">${escapeHtml(details.join(' • '))}</div>` : ''}
            </div>
        `;
    }).join('');

    return `
        <div class="resume-section-block">
            <h2 class="resume-section-title">Certifications</h2>
            ${certItems}
        </div>
    `;
}

// ===================================
// Add/Remove Entry Functions
// ===================================
function addEntry(type) {
    const container = document.getElementById(`${type}Container`);
    const entries = container.querySelectorAll(`.${type}-entry`);
    const entryNumber = entries.length + 1;

    let entryHTML = '';

    if (type === 'education') {
        entryHTML = `
            <div class="education-entry entry-card">
                <div class="entry-header">
                    <span class="entry-number">${entryNumber}</span>
                    <button type="button" class="btn-remove" onclick="removeEntry(this, 'education')">Remove</button>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label required">Degree</label>
                        <input type="text" name="degree[]" class="form-input" placeholder="e.g., Bachelor of Science" required>
                        <span class="error-message"></span>
                    </div>
                    <div class="form-group">
                        <label class="form-label required">Institution</label>
                        <input type="text" name="institution[]" class="form-input" placeholder="University Name" required>
                        <span class="error-message"></span>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label required">Year of Graduation</label>
                        <input type="text" name="graduationYear[]" class="form-input" placeholder="2020" required>
                        <span class="error-message"></span>
                    </div>
                    <div class="form-group">
                        <label class="form-label">GPA / Grade</label>
                        <input type="text" name="gpa[]" class="form-input" placeholder="3.8/4.0 or First Class">
                    </div>
                </div>
            </div>
        `;
    } else if (type === 'experience') {
        entryHTML = `
            <div class="experience-entry entry-card">
                <div class="entry-header">
                    <span class="entry-number">${entryNumber}</span>
                    <button type="button" class="btn-remove" onclick="removeEntry(this, 'experience')">Remove</button>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label required">Job Title</label>
                        <input type="text" name="jobTitle[]" class="form-input" placeholder="e.g., Software Engineer" required>
                        <span class="error-message"></span>
                    </div>
                    <div class="form-group">
                        <label class="form-label required">Company</label>
                        <input type="text" name="company[]" class="form-input" placeholder="Company Name" required>
                        <span class="error-message"></span>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label required">Start Date</label>
                        <input type="text" name="startDate[]" class="form-input" placeholder="Jan 2020" required>
                        <span class="error-message"></span>
                    </div>
                    <div class="form-group">
                        <label class="form-label">End Date</label>
                        <input type="text" name="endDate[]" class="form-input" placeholder="Present or Dec 2022">
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label required">Responsibilities & Achievements</label>
                    <textarea name="responsibilities[]" class="form-textarea" rows="3" placeholder="• Led development of key features&#10;• Improved performance by 40%&#10;• Mentored junior developers" required></textarea>
                    <span class="error-message"></span>
                </div>
            </div>
        `;
    } else if (type === 'certification') {
        entryHTML = `
            <div class="certification-entry entry-card">
                <div class="entry-header">
                    <span class="entry-number">${entryNumber}</span>
                    <button type="button" class="btn-remove" onclick="removeEntry(this, 'certification')">Remove</button>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">Certification Name</label>
                        <input type="text" name="certName[]" class="form-input" placeholder="e.g., AWS Certified Solutions Architect">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Issuing Organization</label>
                        <input type="text" name="certOrg[]" class="form-input" placeholder="e.g., Amazon Web Services">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">Year Obtained</label>
                        <input type="text" name="certYear[]" class="form-input" placeholder="2023">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Credential ID (Optional)</label>
                        <input type="text" name="certId[]" class="form-input" placeholder="ABC123XYZ">
                    </div>
                </div>
            </div>
        `;
    }

    container.insertAdjacentHTML('beforeend', entryHTML);
    
    // Add event listeners to new inputs
    const newEntry = container.lastElementChild;
    const newInputs = newEntry.querySelectorAll('input, textarea');
    newInputs.forEach(input => {
        input.addEventListener('blur', () => validateField(input));
    });
}

function removeEntry(button, type) {
    const entry = button.closest(`.${type}-entry`);
    const container = document.getElementById(`${type}Container`);
    const entries = container.querySelectorAll(`.${type}-entry`);

    // Prevent removing if only one entry
    if (entries.length > 1) {
        entry.remove();
        
        // Renumber remaining entries
        const remainingEntries = container.querySelectorAll(`.${type}-entry`);
        remainingEntries.forEach((entry, index) => {
            const numberSpan = entry.querySelector('.entry-number');
            if (numberSpan) {
                numberSpan.textContent = index + 1;            }
        });
    }
}

// ===================================
// Form Reset
// ===================================
function handleResetForm() {
    if (confirm('Are you sure you want to reset the form? All data will be lost.')) {
        resumeForm.reset();
        resumePreview.innerHTML = '';
        resumeSection.classList.add('hidden');

        // Reset character counter
        const charCount = document.querySelector('.char-count');
        if (charCount) charCount.textContent = '0 / 500 characters';

        // Keep only one entry for each dynamic container
        ['education', 'experience', 'certification'].forEach(type => {
            const container = document.getElementById(`${type}Container`);
            const entries = container.querySelectorAll(`.${type}-entry`);

            entries.forEach((entry, index) => {
                if (index > 0) entry.remove();
            });

            // Reset numbering
            const numberSpan = container.querySelector('.entry-number');
            if (numberSpan) numberSpan.textContent = 1;
        });
    }
}

// ===================================
// Edit Resume
// ===================================
function handleEditResume() {
    formSection.classList.remove('hidden');
    resumeSection.classList.add('hidden');

    // Scroll back to form
    formSection.scrollIntoView({ behavior: 'smooth' });
}

// ===================================
// PDF Download
// ===================================
function handleDownloadPDF() {
    const element = document.getElementById("resumePreview");

    const opt = {
        margin: 0.5,
        filename: `${resumeData.personal.fullName.replace(/\s+/g, "_")}_Resume.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
    };

    html2pdf().set(opt).from(element).save();
}


// ===================================
// Escape HTML Utility
// ===================================
function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}
