// قاعدة بيانات المستخدمين
const users = {
    "houssain@tcs-islamique.com": {
        password: "hoho123",
        name: "حسين",
        role: "user"
    },
    "adam@tcs-islamique.com": {
        password: "hoho123", 
        name: "آدم",
        role: "user"
    },
    "aya@tcs-islamique.com": {
        password: "hoho123",
        name: "آية", 
        role: "user"
    },
    "fatima@tcs-islamique.com": {
        password: "hoho123",
        name: "فاطمة",
        role: "user"
    },
    "reda@tcs-islamique.com": {
        password: "hoho123",
        name: "رضا",
        role: "user"
    },
    "admin@tcs-islamique.com": {
        password: "hoho123",
        name: "المدير العام",
        role: "admin"
    }
};

// المشاريع المخزنة
let projects = [];
let isUploading = false;

// عناصر DOM
const loginScreen = document.getElementById('loginScreen');
const mainSite = document.getElementById('mainSite');
const loginForm = document.getElementById('userLoginForm');
const loginMessage = document.getElementById('loginMessage');
const uploadForm = document.getElementById('uploadForm');
const uploadMessage = document.getElementById('uploadMessage');
const projectsList = document.getElementById('projectsList');
const fileUploadArea = document.getElementById('fileUploadArea');
const fileUpload = document.getElementById('fileUpload');
const fileInfo = document.getElementById('fileInfo');
const userName = document.getElementById('userName');
const userRoleDisplay = document.getElementById('userRoleDisplay');
const welcomeTitle = document.getElementById('welcomeTitle');
const projectsCount = document.getElementById('projectsCount');
const adminProjectsCount = document.getElementById('adminProjectsCount');
const activeProjectsCount = document.getElementById('activeProjectsCount');
const adminProjectsList = document.getElementById('adminProjectsList');
const uploadLink = document.getElementById('uploadLink');
const adminLink = document.getElementById('adminLink');
const adminSection = document.getElementById('admin');
const logoutBtn = document.getElementById('logoutBtn');

// تهيئة التطبيق
document.addEventListener('DOMContentLoaded', function() {
    loadProjects();
    setupEventListeners();
    checkExistingLogin();
    setupDragAndDrop();
});

// إعداد مستمعي الأحداث
function setupEventListeners() {
    // تسجيل الدخول
    loginForm.addEventListener('submit', handleLogin);
    
    // رفع المشاريع
    uploadForm.addEventListener('submit', handleProjectUpload);
    
    // تحميل الملفات
    fileUpload.addEventListener('change', handleFileSelect);
    
    // تسجيل الخروج
    logoutBtn.addEventListener('click', handleLogout);
    
    // الفلترة
    setupFilterButtons();
}

// إعداد سحب وإفلات الملفات
function setupDragAndDrop() {
    const uploadArea = document.getElementById('fileUploadArea');
    
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#4CAF50';
        uploadArea.style.background = '#E8F5E9';
    });
    
    uploadArea.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#EDF2F7';
        uploadArea.style.background = '';
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#EDF2F7';
        uploadArea.style.background = '';
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            fileUpload.files = files;
            handleFileSelect({ target: { files: files } });
        }
    });
}

// التحقق من تسجيل الدخول السابق
function checkExistingLogin() {
    const userData = JSON.parse(localStorage.getItem('currentUser'));
    if (userData) {
        showMainSite(userData);
    }
}

// عرض خيارات الدخول
function showLoginOptions() {
    document.querySelector('.login-options').classList.remove('hidden');
    document.getElementById('loginForm').classList.add('hidden');
}

// عرض نموذج تسجيل الدخول
function showLoginForm(type) {
    document.querySelector('.login-options').classList.add('hidden');
    document.getElementById('loginForm').classList.remove('hidden');
    
    const formTitle = document.getElementById('formTitle');
    if (type === 'admin') {
        formTitle.textContent = 'تسجيل الدخول كمسؤول';
    } else {
        formTitle.textContent = 'تسجيل الدخول كمستخدم';
    }
}

// إظهار/إخفاء كلمة المرور
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleIcon = document.querySelector('.toggle-password i');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.className = 'fas fa-eye-slash';
    } else {
        passwordInput.type = 'password';
        toggleIcon.className = 'fas fa-eye';
    }
}

// معالجة تسجيل الدخول
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    if (users[email] && users[email].password === password) {
        const userData = {
            email: email,
            name: users[email].name,
            role: users[email].role
        };
        
        localStorage.setItem('currentUser', JSON.stringify(userData));
        showSuccessMessage('تم تسجيل الدخول بنجاح!');
        
        setTimeout(() => {
            showMainSite(userData);
        }, 1000);
    } else {
        showErrorMessage('البريد الإلكتروني أو كلمة المرور غير صحيحة!');
    }
}

// الدخول كزائر
function enterAsGuest() {
    const guestUser = {
        name: "زائر",
        role: "guest"
    };
    showMainSite(guestUser);
}

// عرض الموقع الرئيسي
function showMainSite(userData) {
    loginScreen.classList.add('hidden');
    mainSite.classList.remove('hidden');
    
    updateUIForUser(userData);
    displayProjects();
    updateStats();
}

// تحديث الواجهة حسب نوع المستخدم
function updateUIForUser(userData) {
    userName.textContent = userData.name;
    userRoleDisplay.textContent = getRoleText(userData.role);
    welcomeTitle.textContent = `مرحباً ${userData.name} في TCS ISLAMIQUE`;
    
    // إظهار/إخفاء العناصر حسب الصلاحيات
    if (userData.role === 'guest') {
        uploadLink.classList.add('hidden');
        adminLink.classList.add('hidden');
        adminSection.classList.add('hidden');
    } else if (userData.role === 'user') {
        uploadLink.classList.remove('hidden');
        adminLink.classList.add('hidden');
        adminSection.classList.add('hidden');
    } else if (userData.role === 'admin') {
        uploadLink.classList.remove('hidden');
        adminLink.classList.remove('hidden');
        adminSection.classList.remove('hidden');
        loadAdminPanel();
    }
}

// الحصول على نص الدور
function getRoleText(role) {
    const roles = {
        'admin': 'مسؤول النظام',
        'user': 'طالب',
        'guest': 'زائر'
    };
    return roles[role] || 'مستخدم';
}

// معالجة رفع المشاريع
async function handleProjectUpload(e) {
    e.preventDefault();
    
    const userData = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!userData || userData.role === 'guest') {
        showUploadMessage('يجب تسجيل الدخول كمستخدم لرفع المشاريع', 'error');
        return;
    }
    
    const projectName = document.getElementById('projectName').value;
    const projectDescription = document.getElementById('projectDescription').value;
    const fileType = document.getElementById('fileType').value;
    const file = fileUpload.files[0];
    
    if (!file) {
        showUploadMessage('يرجى اختيار ملف!', 'error');
        return;
    }
    
    // التحقق من حجم الملف (10MB كحد أقصى)
    if (file.size > 10 * 1024 * 1024) {
        showUploadMessage('حجم الملف يجب أن يكون أقل من 10 ميجابايت', 'error');
        return;
    }
    
    isUploading = true;
    const submitBtn = uploadForm.querySelector('.submit-btn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الرفع...';
    submitBtn.disabled = true;
    
    try {
        const fileContent = await readFileAsBase64(file);
        
        const newProject = {
            id: Date.now(),
            name: projectName,
            description: projectDescription,
            type: fileType,
            fileName: file.name,
            fileSize: formatFileSize(file.size),
            uploadDate: new Date().toLocaleDateString('ar-EG'),
            uploader: userData.name,
            uploaderEmail: userData.email,
            status: 'active',
            fileContent: fileContent
        };
        
        projects.push(newProject);
        saveProjects();
        
        showUploadMessage('تم رفع المشروع بنجاح!', 'success');
        uploadForm.reset();
        fileInfo.innerHTML = '';
        displayProjects();
        updateStats();
        
        if (userData.role === 'admin') {
            loadAdminPanel();
        }
    } catch (error) {
        showUploadMessage('حدث خطأ أثناء رفع الملف', 'error');
        console.error('Upload error:', error);
    } finally {
        isUploading = false;
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// قراءة الملف كـ Base64
function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// معالجة اختيار الملف
function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        const fileSizeWarning = file.size > 10 * 1024 * 1024 ? 
            '<br><strong style="color: #E65100;">⚠️ حجم الملف كبير جداً (الحد الأقصى 10MB)</strong>' : '';
        
        const fileType = getFileType(file.type);
        
        fileInfo.innerHTML = `
            <div class="file-info ${file.size > 10 * 1024 * 1024 ? 'warning' : 'success'}">
                <strong>📄 معلومات الملف:</strong><br>
                <strong>الاسم:</strong> ${file.name}<br>
                <strong>الحجم:</strong> ${formatFileSize(file.size)}<br>
                <strong>النوع:</strong> ${fileType}
                ${fileSizeWarning}
            </div>
        `;
    }
}

// دالة للحصول على نوع الملف
function getFileType(mimeType) {
    const types = {
        'application/pdf': 'ملف PDF',
        'application/vnd.ms-powerpoint': 'عرض تقديمي',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'عرض تقديمي',
        'image/jpeg': 'صورة JPEG',
        'image/png': 'صورة PNG',
        'image/gif': 'صورة GIF',
        'audio/mpeg': 'ملف صوتي',
        'audio/wav': 'ملف صوتي',
        'video/mp4': 'فيديو MP4',
        'video/avi': 'فيديو AVI'
    };
    return types[mimeType] || mimeType || 'غير معروف';
}

// تنسيق حجم الملف
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// عرض المشاريع
function displayProjects(filter = 'all') {
    projectsList.innerHTML = '';
    
    let filteredProjects = projects.filter(project => project.status === 'active');
    
    if (filter !== 'all') {
        filteredProjects = filteredProjects.filter(project => project.type === filter);
    }
    
    if (filteredProjects.length === 0) {
        projectsList.innerHTML = `
            <div class="no-projects">
                <i class="fas fa-folder-open"></i>
                <h3>لا توجد مشاريع لعرضها</h3>
                <p>كن أول من يرفع مشروعاً على المنصة</p>
            </div>
        `;
        return;
    }
    
    filteredProjects.forEach(project => {
        const projectCard = createProjectCard(project);
        projectsList.appendChild(projectCard);
    });
}

// إنشاء بطاقة مشروع
function createProjectCard(project) {
    const projectCard = document.createElement('div');
    projectCard.className = 'project-card';
    
    const typeIcons = {
        'pdf': 'fas fa-file-pdf',
        'ppt': 'fas fa-presentation',
        'image': 'fas fa-image',
        'audio': 'fas fa-music',
        'video': 'fas fa-video'
    };
    
    const typeColors = {
        'pdf': '#F44336',
        'ppt': '#FF9800',
        'image': '#4CAF50',
        'audio': '#2196F3',
        'video': '#9C27B0'
    };
    
    projectCard.innerHTML = `
        <div class="project-header">
            <div class="project-icon ${project.type}" style="background: ${typeColors[project.type]}">
                <i class="${typeIcons[project.type]}"></i>
            </div>
            <div class="project-title">
                <h3>${project.name}</h3>
                <div class="project-type">${getFileTypeText(project.type)} - ${project.fileSize}</div>
            </div>
        </div>
        <div class="project-body">
            <p class="project-description">${project.description}</p>
            <div class="project-meta">
                <span><i class="fas fa-user"></i> ${project.uploader}</span>
                <span><i class="fas fa-calendar"></i> ${project.uploadDate}</span>
            </div>
        </div>
    `;
    
    return projectCard;
}

// الحصول على نص نوع الملف
function getFileTypeText(type) {
    const types = {
        'pdf': 'ملف PDF',
        'ppt': 'عرض تقديمي',
        'image': 'صورة',
        'audio': 'ملف صوتي',
        'video': 'فيديو'
    };
    return types[type] || 'ملف';
}

// إعداد أزرار الفلترة
function setupFilterButtons() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            filterButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            displayProjects(this.dataset.filter);
        });
    });
}

// تحديث الإحصائيات
function updateStats() {
    const activeProjects = projects.filter(p => p.status === 'active').length;
    projectsCount.textContent = activeProjects;
    adminProjectsCount.textContent = projects.length;
    activeProjectsCount.textContent = activeProjects;
}

// لوحة تحكم المسؤول
function loadAdminPanel() {
    adminProjectsList.innerHTML = '';
    
    if (projects.length === 0) {
        adminProjectsList.innerHTML = `
            <div class="no-projects" style="text-align: center; padding: 40px; color: #666;">
                <i class="fas fa-inbox"></i>
                <p>لا توجد مشاريع للإدارة</p>
            </div>
        `;
        return;
    }
    
    projects.forEach(project => {
        const projectItem = document.createElement('div');
        projectItem.className = 'admin-project-item';
        
        projectItem.innerHTML = `
            <div class="project-info">
                <h4>${project.name}</h4>
                <p>${project.description}</p>
                <small>رفع بواسطة: ${project.uploader} | ${project.uploadDate} | الحالة: ${project.status === 'active' ? 'نشط' : 'مخفي'} | الحجم: ${project.fileSize}</small>
            </div>
            <div class="project-actions">
                <button class="btn btn-danger" onclick="deleteProject(${project.id})">
                    <i class="fas fa-trash"></i> حذف
                </button>
                <button class="btn btn-warning" onclick="toggleProjectStatus(${project.id})">
                    <i class="fas fa-eye${project.status === 'active' ? '-slash' : ''}"></i> 
                    ${project.status === 'active' ? 'إخفاء' : 'إظهار'}
                </button>
                <button class="btn btn-primary" onclick="downloadProject(${project.id})">
                    <i class="fas fa-download"></i> تحميل
                </button>
            </div>
        `;
        
        adminProjectsList.appendChild(projectItem);
    });
}

// تحميل مشروع معين
function downloadProject(projectId) {
    const project = projects.find(p => p.id === projectId);
    if (project && project.fileContent) {
        const link = document.createElement('a');
        link.href = project.fileContent;
        link.download = project.fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } else {
        alert('لا يمكن تحميل هذا المشروع - الملف غير موجود');
    }
}

// تحميل جميع المشاريع مرة واحدة
function downloadAllProjects() {
    if (projects.length === 0) {
        alert('لا توجد مشاريع للتحميل');
        return;
    }
    
    // تحميل كل مشروع على حدة
    projects.forEach((project, index) => {
        setTimeout(() => {
            if (project.fileContent) {
                const link = document.createElement('a');
                link.href = project.fileContent;
                link.download = project.fileName;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
        }, index * 1000); // تأخير ثانية بين كل تحميل
    });
    
    showAdminMessage('بدأ تحميل الملفات...', 'info');
}

// حذف المشروع
function deleteProject(projectId) {
    if (confirm('هل أنت متأكد من حذف هذا المشروع؟')) {
        projects = projects.filter(project => project.id !== projectId);
        saveProjects();
        displayProjects();
        updateStats();
        loadAdminPanel();
        showSuccessMessage('تم حذف المشروع بنجاح');
    }
}

// تبديل حالة المشروع
function toggleProjectStatus(projectId) {
    const project = projects.find(p => p.id === projectId);
    if (project) {
        project.status = project.status === 'active' ? 'hidden' : 'active';
        saveProjects();
        displayProjects();
        loadAdminPanel();
        showSuccessMessage('تم تحديث حالة المشروع');
    }
}

// تسجيل الخروج
function handleLogout() {
    localStorage.removeItem('currentUser');
    mainSite.classList.add('hidden');
    loginScreen.classList.remove('hidden');
    showLoginOptions();
    showSuccessMessage('تم تسجيل الخروج بنجاح');
}

// حفظ المشاريع
function saveProjects() {
    localStorage.setItem('projects', JSON.stringify(projects));
}

// تحميل المشاريع
function loadProjects() {
    const storedProjects = localStorage.getItem('projects');
    if (storedProjects) {
        projects = JSON.parse(storedProjects);
    }
}

// عرض رسائل النجاح
function showSuccessMessage(message) {
    loginMessage.textContent = message;
    loginMessage.className = 'message success';
    setTimeout(() => loginMessage.textContent = '', 3000);
}

// عرض رسائل الخطأ
function showErrorMessage(message) {
    loginMessage.textContent = message;
    loginMessage.className = 'message error';
    setTimeout(() => loginMessage.textContent = '', 3000);
}

// عرض رسائل رفع المشاريع
function showUploadMessage(message, type) {
    uploadMessage.textContent = message;
    uploadMessage.className = `message ${type}`;
    setTimeout(() => uploadMessage.textContent = '', 3000);
}

// عرض رسائل لوحة الإدارة
function showAdminMessage(message, type) {
    const adminMessage = document.createElement('div');
    adminMessage.className = `message ${type}`;
    adminMessage.textContent = message;
    adminSection.insertBefore(adminMessage, adminSection.firstChild);
    setTimeout(() => adminMessage.remove(), 3000);
}

// التنقل بين الأقسام
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        
        // إزالة النشط من جميع الروابط
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        
        // إضافة النشط للرابط الحالي
        this.classList.add('active');
        
        // التمرير للقسم المطلوب
        const targetId = this.getAttribute('href').substring(1);
        const targetSection = document.getElementById(targetId);
        
        if (targetSection) {
            targetSection.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// إضافة بعض المشاريع الافتراضية للعرض
function addSampleProjects() {
    if (projects.length === 0) {
        const sampleProjects = [
            {
                id: 1,
                name: "سيرة النبي محمد ﷺ",
                description: "عرض تقديمي عن حياة الرسول محمد ﷺ",
                type: "ppt",
                fileName: "سيرة_النبوية.pptx",
                fileSize: "2.5 MB",
                uploadDate: "2024-01-15",
                uploader: "حسين",
                uploaderEmail: "houssain@tcs-islamique.com",
                status: "active",
                fileContent: "data:application/vnd.ms-powerpoint;base64,VGVzdCBGaWxl"
            },
            {
                id: 2,
                name: "أركان الإسلام",
                description: "ملف PDF يشرح أركان الإسلام الخمسة",
                type: "pdf",
                fileName: "أركان_الإسلام.pdf",
                fileSize: "1.8 MB",
                uploadDate: "2024-01-10",
                uploader: "فاطمة",
                uploaderEmail: "fatima@tcs-islamique.com",
                status: "active",
                fileContent: "data:application/pdf;base64,VGVzdCBGaWxl"
            }
        ];
        
        projects = [...sampleProjects, ...projects];
        saveProjects();
    }
}

// استدعاء الدالة لإضافة المشاريع الافتراضية
setTimeout(addSampleProjects, 1000);