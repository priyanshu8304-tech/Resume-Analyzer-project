// Initialize PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

class ResumeAnalyzer {
    constructor() {
        this.extractedData = [];
        this.skillStats = {};
        this.charts = {};
        this.initializeElements();
        this.setupEventListeners();
        this.initializeTheme();
    }

    initializeElements() {
        this.container = document.getElementById('container');
        this.dropZone = document.getElementById('dropZone');
        this.fileInput = document.getElementById('fileInput');
        this.browseLink = document.getElementById('browseLink');
        this.resultsSection = document.getElementById('resultsSection');
        this.analyticsDashboard = document.getElementById('analyticsDashboard');
        this.resultsTable = document.getElementById('resultsTable');
        this.resultsBody = document.getElementById('resultsBody');
        this.loading = document.getElementById('loading');
        this.progressContainer = document.getElementById('progressContainer');
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
        this.progressStatus = document.getElementById('progressStatus');
        this.themeToggle = document.getElementById('themeToggle');
        this.themeIcon = document.getElementById('themeIcon');
        
        // Export buttons
        this.exportJSON = document.getElementById('exportJSON');
        this.exportCSV = document.getElementById('exportCSV');
        this.exportExcel = document.getElementById('exportExcel');
        this.exportPDF = document.getElementById('exportPDF');
        
        // Analytics elements
        this.totalResumes = document.getElementById('totalResumes');
        this.avgScore = document.getElementById('avgScore');
        this.topSkill = document.getElementById('topSkill');
    }

    setupEventListeners() {
        // Drag and drop events
        this.dropZone.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.dropZone.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.dropZone.addEventListener('drop', (e) => this.handleDrop(e));
        
        // File input events
        this.browseLink.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        
        // Export buttons
        this.exportJSON.addEventListener('click', () => this.exportToJSON());
        this.exportCSV.addEventListener('click', () => this.exportToCSV());
        this.exportExcel.addEventListener('click', () => this.exportToExcel());
        this.exportPDF.addEventListener('click', () => this.exportToPDF());
        
        // Theme toggle
        if (this.themeToggle) {
            this.themeToggle.addEventListener('click', () => this.toggleTheme());
        }
    }

    initializeTheme() {
        const stored = localStorage.getItem('resume-analyzer-theme');
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        const theme = stored || (prefersDark ? 'dark' : 'light');
        document.body.setAttribute('data-theme', theme);
        this.updateThemeIcon(theme);
    }

    toggleTheme() {
        const current = document.body.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        document.body.setAttribute('data-theme', next);
        localStorage.setItem('resume-analyzer-theme', next);
        this.updateThemeIcon(next);
    }

    updateThemeIcon(theme) {
        if (!this.themeIcon) return;
        this.themeIcon.textContent = theme === 'dark' ? '🌞' : '🌙';
    }

    handleDragOver(e) {
        e.preventDefault();
        this.dropZone.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        this.dropZone.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        this.dropZone.classList.remove('dragover');
        
        const files = Array.from(e.dataTransfer.files);
        this.processFiles(files);
    }

    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.processFiles(files);
    }

    validateFiles(files) {
        const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
        const MAX_FILES = 20;
        const ALLOWED_TYPES = ['application/pdf'];
        
        if (files.length === 0) {
            return {
                isValid: false,
                message: 'Please select at least one file.',
                validFiles: []
            };
        }

        if (files.length > MAX_FILES) {
            return {
                isValid: false,
                message: `Maximum ${MAX_FILES} files allowed. You selected ${files.length} files.`,
                validFiles: []
            };
        }

        const validFiles = [];
        const errors = [];

        files.forEach((file, index) => {
            // Check file type
            if (!ALLOWED_TYPES.includes(file.type)) {
                errors.push(`${file.name}: Only PDF files are allowed.`);
                return;
            }

            // Check file size
            if (file.size > MAX_FILE_SIZE) {
                errors.push(`${file.name}: File size exceeds 10MB limit (${(file.size / 1024 / 1024).toFixed(1)}MB).`);
                return;
            }

            // Check if file is empty
            if (file.size === 0) {
                errors.push(`${file.name}: File is empty.`);
                return;
            }

            // Check file extension
            if (!file.name.toLowerCase().endsWith('.pdf')) {
                errors.push(`${file.name}: File must have .pdf extension.`);
                return;
            }

            validFiles.push(file);
        });

        if (validFiles.length === 0) {
            return {
                isValid: false,
                message: errors.join(' '),
                validFiles: []
            };
        }

        if (errors.length > 0) {
            return {
                isValid: true,
                message: `Processed ${validFiles.length} valid files. Skipped ${errors.length} files: ${errors.join(' ')}`,
                validFiles: validFiles
            };
        }

        return {
            isValid: true,
            message: `All ${validFiles.length} files are valid.`,
            validFiles: validFiles
        };
    }

    async processFiles(files) {
        // Validate files
        const validationResult = this.validateFiles(files);
        if (!validationResult.isValid) {
            this.showMessage(validationResult.message, 'error');
            return;
        }

        const pdfFiles = validationResult.validFiles;
        
        this.showProgress(true);
        this.extractedData = []; // Reset data
        
        try {
            for (let i = 0; i < pdfFiles.length; i++) {
                const file = pdfFiles[i];
                this.updateProgress((i / pdfFiles.length) * 100, `Processing ${file.name}...`);
                await this.processPDF(file);
            }
            
            this.updateProgress(100, 'Complete!');
            await new Promise(resolve => setTimeout(resolve, 500));
            
            this.displayResults();
            this.updateAnalytics();
            
            // Show appropriate message based on validation result
            if (validationResult.message.includes('Skipped')) {
                this.showMessage(validationResult.message, 'warning');
            } else {
                this.showMessage(`Successfully processed ${pdfFiles.length} resume(s).`, 'success');
            }
        } catch (error) {
            console.error('Error processing files:', error);
            this.showMessage('Error processing files. Please try again.', 'error');
        } finally {
            this.showProgress(false);
        }
    }

    updateProgress(percentage, status) {
        this.progressFill.style.width = `${percentage}%`;
        this.progressText.textContent = `${Math.round(percentage)}%`;
        this.progressStatus.textContent = status;
    }

    showProgress(show) {
        this.progressContainer.style.display = show ? 'block' : 'none';
        this.dropZone.style.display = show ? 'none' : 'block';
    }

    async processPDF(file) {
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
            
            let fullText = '';
            
            // Extract text from all pages
            for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
                const page = await pdf.getPage(pageNum);
                const textContent = await page.getTextContent();
                const pageText = textContent.items.map(item => item.str).join(' ');
                fullText += pageText + ' ';
            }

            // Extract information from the text
            const extractedInfo = this.extractResumeData(fullText, file.name);
            this.extractedData.push(extractedInfo);
            
        } catch (error) {
            console.error(`Error processing ${file.name}:`, error);
            this.extractedData.push({
                filename: file.name,
                name: 'Error',
                email: 'Error processing file',
                phone: 'Error processing file',
                skills: ['Error processing file'],
                score: 0,
                insights: ['File processing failed']
            });
        }
    }

    extractResumeData(text, filename) {
        const cleanText = text.replace(/\s+/g, ' ').trim();
        
        const name = this.extractName(cleanText);
        const email = this.extractEmail(cleanText);
        const phone = this.extractPhone(cleanText);
        const skills = this.extractSkills(cleanText);
        const score = this.calculateResumeScore(name, email, phone, skills, cleanText);
        const insights = this.generateInsights(name, email, phone, skills, cleanText);
        
        return {
            filename: filename,
            name: name,
            email: email,
            phone: phone,
            skills: skills,
            score: score,
            insights: insights
        };
    }

    calculateResumeScore(name, email, phone, skills, text) {
        let score = 0;
        
        // Name (10 points)
        if (name !== 'Not Found') score += 10;
        
        // Email (15 points)
        if (email !== 'Not Found') score += 15;
        
        // Phone (15 points)
        if (phone !== 'Not Found') score += 15;
        
        // Skills (30 points max)
        const skillScore = Math.min(skills.length * 3, 30);
        score += skillScore;
        
        // Text length (10 points)
        if (text.length > 1000) score += 10;
        else if (text.length > 500) score += 5;
        
        // Keywords (20 points max)
        const keywords = ['experience', 'education', 'skills', 'project', 'achievement', 'certification'];
        const keywordCount = keywords.filter(keyword => 
            text.toLowerCase().includes(keyword)
        ).length;
        score += Math.min(keywordCount * 3, 20);
        
        return Math.min(score, 100);
    }

    generateInsights(name, email, phone, skills, text) {
        const insights = [];
        
        if (name === 'Not Found') {
            insights.push('Name not detected');
        }
        
        if (email === 'Not Found') {
            insights.push('Email missing');
        }
        
        if (phone === 'Not Found') {
            insights.push('Phone number missing');
        }
        
        if (skills.length < 3) {
            insights.push('Limited skills listed');
        } else if (skills.length > 10) {
            insights.push('Comprehensive skill set');
        }
        
        if (text.length < 500) {
            insights.push('Resume too short');
        } else if (text.length > 2000) {
            insights.push('Detailed resume');
        }
        
        // Check for common sections
        const sections = ['experience', 'education', 'skills', 'projects', 'achievements'];
        const foundSections = sections.filter(section => 
            text.toLowerCase().includes(section)
        );
        
        if (foundSections.length >= 4) {
            insights.push('Well-structured resume');
        }
        
        return insights.length > 0 ? insights : ['Good resume structure'];
    }

    extractName(text) {
        const namePatterns = [
            /^([A-Z][a-z]+ [A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/,
            /Name[:\s]+([A-Z][a-z]+ [A-Z][a-z]+)/i,
            /^([A-Z][A-Z\s]+)$/m,
        ];
        
        for (const pattern of namePatterns) {
            const match = text.match(pattern);
            if (match && match[1]) {
                return match[1].trim();
            }
        }
        
        const words = text.split(' ');
        if (words.length >= 2 && /^[A-Z]/.test(words[0]) && /^[A-Z]/.test(words[1])) {
            return `${words[0]} ${words[1]}`;
        }
        
        return 'Not Found';
    }

    extractEmail(text) {
        const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
        const emails = text.match(emailPattern);
        return emails ? emails[0] : 'Not Found';
    }

    extractPhone(text) {
        const phonePatterns = [
            /(\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/g,
            /(\+?[0-9]{1,3}[-.\s]?)?\(?([0-9]{3,4})\)?[-.\s]?([0-9]{3,4})[-.\s]?([0-9]{3,4})/g,
            /(\+?[0-9]{10,15})/g
        ];
        
        for (const pattern of phonePatterns) {
            const matches = text.match(pattern);
            if (matches) {
                for (const match of matches) {
                    const cleanPhone = match.replace(/[^\d+]/g, '');
                    if (cleanPhone.length >= 10) {
                        return this.formatPhoneNumber(cleanPhone);
                    }
                }
            }
        }
        
        return 'Not Found';
    }

    formatPhoneNumber(phone) {
        const digits = phone.replace(/\D/g, '');
        if (digits.length === 10) {
            return `(${digits.slice(0,3)}) ${digits.slice(3,6)}-${digits.slice(6)}`;
        } else if (digits.length === 11 && digits[0] === '1') {
            return `+1 (${digits.slice(1,4)}) ${digits.slice(4,7)}-${digits.slice(7)}`;
        }
        return phone;
    }

    extractSkills(text) {
        const skillKeywords = [
            'JavaScript', 'Python', 'Java', 'C++', 'C#', 'PHP', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin',
            'TypeScript', 'HTML', 'CSS', 'SQL', 'R', 'MATLAB', 'Scala', 'Perl', 'Shell', 'Bash',
            'React', 'Angular', 'Vue.js', 'Node.js', 'Express', 'Django', 'Flask', 'Spring', 'Laravel',
            'Bootstrap', 'jQuery', 'SASS', 'LESS', 'Webpack', 'Babel', 'Gulp', 'Grunt',
            'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Oracle', 'SQLite', 'Cassandra', 'Elasticsearch',
            'AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Jenkins', 'Git', 'GitHub', 'GitLab',
            'CI/CD', 'Terraform', 'Ansible', 'Linux', 'Ubuntu', 'CentOS',
            'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy', 'Scikit-learn',
            'Tableau', 'Power BI', 'Excel', 'Statistics', 'Data Analysis',
            'React Native', 'Flutter', 'Xamarin', 'iOS', 'Android', 'Mobile Development',
            'REST API', 'GraphQL', 'Microservices', 'Agile', 'Scrum', 'DevOps', 'Cybersecurity',
            'Blockchain', 'AI', 'Artificial Intelligence', 'IoT', 'AR/VR'
        ];
        
        const foundSkills = [];
        const lowerText = text.toLowerCase();
        
        for (const skill of skillKeywords) {
            const skillLower = skill.toLowerCase();
            if (lowerText.includes(skillLower)) {
                foundSkills.push(skill);
                // Update skill statistics
                this.skillStats[skill] = (this.skillStats[skill] || 0) + 1;
            }
        }
        
        const uniqueSkills = [...new Set(foundSkills)].slice(0, 10);
        return uniqueSkills.length > 0 ? uniqueSkills : ['No skills detected'];
    }

    displayResults() {
        this.resultsBody.innerHTML = '';
        
        this.extractedData.forEach((data, index) => {
            const row = document.createElement('tr');
            row.style.animationDelay = `${index * 0.1}s`;
            
            const skillsHTML = data.skills.map(skill => 
                `<span class="skill-tag">${skill}</span>`
            ).join('');
            
            const scoreClass = this.getScoreClass(data.score);
            const insightsHTML = data.insights.map(insight => 
                `<span class="insight-tag ${this.getInsightClass(insight)}">${insight}</span>`
            ).join('');
            
            row.innerHTML = `
                <td>${data.filename}</td>
                <td>${data.name}</td>
                <td>${data.email}</td>
                <td>${data.phone}</td>
                <td class="skills-cell">${skillsHTML}</td>
                <td class="score-cell ${scoreClass}">${data.score}/100</td>
                <td class="insights-cell">${insightsHTML}</td>
            `;
            
            this.resultsBody.appendChild(row);
        });
        
        this.resultsSection.style.display = 'block';
    }

    getScoreClass(score) {
        if (score >= 80) return 'score-excellent';
        if (score >= 60) return 'score-good';
        if (score >= 40) return 'score-fair';
        return 'score-poor';
    }

    getInsightClass(insight) {
        if (insight.includes('missing') || insight.includes('not detected')) return 'insight-error';
        if (insight.includes('Limited') || insight.includes('too short')) return 'insight-warning';
        return '';
    }

    updateAnalytics() {
        // Update statistics
        this.totalResumes.textContent = this.extractedData.length;
        
        const avgScore = this.extractedData.reduce((sum, data) => sum + data.score, 0) / this.extractedData.length;
        this.avgScore.textContent = Math.round(avgScore);
        
        const topSkill = Object.keys(this.skillStats).reduce((a, b) => 
            this.skillStats[a] > this.skillStats[b] ? a : b, 'None'
        );
        this.topSkill.textContent = topSkill;
        
        // Create charts
        this.createCharts();
        
        this.analyticsDashboard.style.display = 'block';
    }

    createCharts() {
        // Skill distribution chart
        const skillsCtx = document.getElementById('skillsChart').getContext('2d');
        const topSkills = Object.entries(this.skillStats)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 8);
        
        if (this.charts.skills) this.charts.skills.destroy();
        this.charts.skills = new Chart(skillsCtx, {
            type: 'doughnut',
            data: {
                labels: topSkills.map(([skill]) => skill),
                datasets: [{
                    data: topSkills.map(([,count]) => count),
                    backgroundColor: [
                        '#667eea', '#764ba2', '#f093fb', '#f5576c',
                        '#4facfe', '#00f2fe', '#43e97b', '#38f9d7'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    }
                }
            }
        });

        // Resume scores chart
        const scoresCtx = document.getElementById('scoresChart').getContext('2d');
        const scoreRanges = {
            'Excellent (80-100)': this.extractedData.filter(d => d.score >= 80).length,
            'Good (60-79)': this.extractedData.filter(d => d.score >= 60 && d.score < 80).length,
            'Fair (40-59)': this.extractedData.filter(d => d.score >= 40 && d.score < 60).length,
            'Poor (0-39)': this.extractedData.filter(d => d.score < 40).length
        };
        
        if (this.charts.scores) this.charts.scores.destroy();
        this.charts.scores = new Chart(scoresCtx, {
            type: 'bar',
            data: {
                labels: Object.keys(scoreRanges),
                datasets: [{
                    data: Object.values(scoreRanges),
                    backgroundColor: ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444'],
                    borderRadius: 8,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }

    exportToJSON() {
        this.downloadFile(JSON.stringify(this.extractedData, null, 2), 'resume_data.json', 'application/json');
        this.showMessage('JSON exported successfully!', 'success');
    }

    exportToCSV() {
        const headers = ['Filename', 'Name', 'Email', 'Phone', 'Skills', 'Score', 'Insights'];
        const csvContent = [
            headers.join(','),
            ...this.extractedData.map(data => [
                `"${data.filename}"`,
                `"${data.name}"`,
                `"${data.email}"`,
                `"${data.phone}"`,
                `"${data.skills.join('; ')}"`,
                data.score,
                `"${data.insights.join('; ')}"`
            ].join(','))
        ].join('\n');
        
        this.downloadFile(csvContent, 'resume_data.csv', 'text/csv');
        this.showMessage('CSV exported successfully!', 'success');
    }

    exportToExcel() {
        const ws = XLSX.utils.json_to_sheet(this.extractedData.map(data => ({
            'Filename': data.filename,
            'Name': data.name,
            'Email': data.email,
            'Phone': data.phone,
            'Skills': data.skills.join('; '),
            'Score': data.score,
            'Insights': data.insights.join('; ')
        })));
        
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Resume Data');
        XLSX.writeFile(wb, 'resume_data.xlsx');
        this.showMessage('Excel file exported successfully!', 'success');
    }

    exportToPDF() {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Title
        doc.setFontSize(20);
        doc.text('Resume Analysis Report', 20, 20);
        
        // Summary
        doc.setFontSize(12);
        doc.text(`Total Resumes: ${this.extractedData.length}`, 20, 40);
        doc.text(`Average Score: ${Math.round(this.extractedData.reduce((sum, d) => sum + d.score, 0) / this.extractedData.length)}`, 20, 50);
        
        // Table
        let y = 70;
        this.extractedData.forEach((data, index) => {
            if (y > 250) {
                doc.addPage();
                y = 20;
            }
            
            doc.setFontSize(10);
            doc.text(`${index + 1}. ${data.filename}`, 20, y);
            doc.text(`Name: ${data.name}`, 30, y + 8);
            doc.text(`Email: ${data.email}`, 30, y + 16);
            doc.text(`Phone: ${data.phone}`, 30, y + 24);
            doc.text(`Score: ${data.score}/100`, 30, y + 32);
            doc.text(`Skills: ${data.skills.join(', ')}`, 30, y + 40);
            
            y += 55;
        });
        
        doc.save('resume_analysis_report.pdf');
        this.showMessage('PDF report exported successfully!', 'success');
    }

    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    showMessage(message, type) {
        const existingMessages = document.querySelectorAll('.error-message, .success-message, .warning-message');
        existingMessages.forEach(msg => msg.remove());
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `${type}-message`;
        messageDiv.textContent = message;
        
        this.container.insertBefore(messageDiv, this.resultsSection);
        
        // Show warnings longer than other messages
        const timeout = type === 'warning' ? 8000 : 5000;
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, timeout);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ResumeAnalyzer();
});