/* =====================================================
   ReadyStreet Tax Filing App — Logic (app.js)
   ===================================================== */

let currentFiler = {
    name: "",
    state: "",
    files: []
};

/**
 * Handle Step 1: Initial Filer Info
 */
function step1Submit() {
    const nameInput = document.getElementById('filer-name');
    const stateSelect = document.getElementById('filer-state');
    const statusMsg = document.getElementById('step1-status');

    if (!nameInput.value || !stateSelect.value) {
        statusMsg.textContent = "⚠️ Please enter your name and select a state.";
        statusMsg.classList.remove('hidden', 'success');
        statusMsg.classList.add('error');
        return;
    }

    currentFiler.name = nameInput.value;
    currentFiler.state = stateSelect.value;

    // Update Badge in Step 2
    document.getElementById('filer-badge').textContent = `Filing for: ${currentFiler.name} (${currentFiler.state})`;

    goToStep(2);
}

/**
 * Navigation Logic
 */
function goToStep(stepNumber) {
    // Hide all sections
    document.querySelectorAll('.step-section').forEach(s => s.classList.remove('active'));
    // Show target section
    document.getElementById(`step-${stepNumber}`).classList.add('active');

    // Update Progress Bar
    updateProgress(stepNumber);
}

function updateProgress(step) {
    // Reset all
    document.querySelectorAll('.step-indicator').forEach((ind, i) => {
        ind.classList.remove('active', 'done');
        if (i + 1 < step) ind.classList.add('done');
        if (i + 1 === step) ind.classList.add('active');
    });

    document.querySelectorAll('.step-line').forEach((line, i) => {
        line.classList.remove('done');
        if (i + 1 < step) line.classList.add('done');
    });
}

/**
 * File Upload Handling (Simulated frontend-to-webhook)
 */
function handleFileSelect(event) {
    const files = event.target.files;
    addFiles(files);
}

function handleDrop(event) {
    event.preventDefault();
    document.getElementById('upload-zone').classList.remove('drag-over');
    const files = event.dataTransfer.files;
    addFiles(files);
}

function handleDragOver(event) {
    event.preventDefault();
    document.getElementById('upload-zone').classList.add('drag-over');
}

function addFiles(fileList) {
    for (let file of fileList) {
        currentFiler.files.push(file);
        renderFileList();
    }

    // Enable Create button if files exist
    document.getElementById('btn-create').disabled = currentFiler.files.length === 0;
}

function renderFileList() {
    const list = document.getElementById('file-list');
    list.innerHTML = '';

    currentFiler.files.forEach((file, index) => {
        const item = document.createElement('div');
        item.className = 'file-item';
        item.innerHTML = `
      <span class="file-icon">📄</span>
      <span class="file-name">${file.name}</span>
      <span class="file-size">(${(file.size / 1024).toFixed(1)} KB)</span>
      <span class="file-remove" onclick="removeFile(${index})">✕</span>
    `;
        list.appendChild(item);
    });
}

function removeFile(index) {
    currentFiler.files.splice(index, 1);
    renderFileList();
    document.getElementById('btn-create').disabled = currentFiler.files.length === 0;
}

/**
 * The "Trigger": Send everything to Make.com
 */
async function createReturns() {
    const statusMsg = document.getElementById('step2-status');
    const overlay = document.getElementById('processing-overlay');

    overlay.classList.remove('hidden');
    statusMsg.classList.add('hidden');

    try {
        // In a real production app, we would convert files to Base64 
        // and send them to the Make.com webhook.

        // FORM DATA
        const formData = new FormData();
        formData.append('filerName', currentFiler.name);
        formData.append('state', currentFiler.state);

        // Attach files
        currentFiler.files.forEach(file => {
            formData.append('files', file);
        });

        console.log("🚀 Sending to Make.com Trigger...");

        // Sending to Webhook
        const response = await fetch(CONFIG.MAKE_WEBHOOK_URL, {
            method: 'POST',
            body: formData
        });

        if (response.ok) {
            // For this MVP demo, we simulate the "Success" state 
            // where Make.com would send back URLs from Drive
            setTimeout(() => {
                overlay.classList.add('hidden');
                document.getElementById('state-return-label').textContent = `${currentFiler.state} Tax Return — 2025`;
                goToStep(3);
            }, 3000);
        } else {
            throw new Error("Webhook failed");
        }

    } catch (error) {
        overlay.classList.add('hidden');
        statusMsg.textContent = "❌ Error: Could not connect to the automation server. Please check your Make.com webhook URL.";
        statusMsg.classList.remove('hidden');
        statusMsg.classList.add('error');
    }
}

function startOver() {
    currentFiler = { name: "", state: "", files: [] };
    document.getElementById('filer-name').value = '';
    document.getElementById('filer-state').value = '';
    document.getElementById('file-list').innerHTML = '';
    document.getElementById('btn-create').disabled = true;
    goToStep(1);
}
