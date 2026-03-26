document.addEventListener('DOMContentLoaded', () => {
    const pdfUpload = document.getElementById('pdfUpload');
    const fileNameSpan = document.getElementById('fileName');
    const rotatePdfButton = document.getElementById('rotatePdf');
    const splitPdfButton = document.getElementById('splitPdf');
    const mergePdfButton = document.getElementById('mergePdf');
    const manipulationDetails = document.getElementById('manipulationDetails');
    const statusMessage = document.getElementById('statusMessage');
    const outputArea = document.getElementById('outputArea');

    let uploadedFile = null;

    pdfUpload.addEventListener('change', (event) => {
        const files = event.target.files;
        if (files.length > 0) {
            uploadedFile = files[0];
            fileNameSpan.textContent = uploadedFile.name;
            statusMessage.textContent = `File '${uploadedFile.name}' uploaded. Choose an operation.`;
            // Clear previous manipulation details if any
            manipulationDetails.innerHTML = '';
            manipulationDetails.classList.add('hidden');
        } else {
            uploadedFile = null;
            fileNameSpan.textContent = 'No file chosen';
            statusMessage.textContent = 'Ready to process...';
            manipulationDetails.innerHTML = '';
            manipulationDetails.classList.add('hidden');
        }
    });

    rotatePdfButton.addEventListener('click', () => {
        if (!uploadedFile) {
            statusMessage.textContent = 'Please upload a PDF first.';
            return;
        }
        displayRotateOptions();
    });

    splitPdfButton.addEventListener('click', () => {
        if (!uploadedFile) {
            statusMessage.textContent = 'Please upload a PDF first.';
            return;
        }
        displaySplitOptions();
    });

    mergePdfButton.addEventListener('click', () => {
        statusMessage.textContent = 'Merge functionality often requires selecting multiple files. For this UI, we'll simulate. In a real app, this would involve a multi-file uploader.';
        // For merge, we'd ideally have a way to select multiple PDFs.
        // For now, let's just show a placeholder.
        displayMergeOptions();
    });

    function displayRotateOptions() {
        manipulationDetails.classList.remove('hidden');
        manipulationDetails.innerHTML = `
            <div class="manipulation-details-content">
                <h3>Rotate PDF</h3>
                <label for="rotationAngle">Rotation Angle:</label>
                <select id="rotationAngle">
                    <option value="90">90 degrees clockwise</option>
                    <option value="180">180 degrees</option>
                    <option value="270">270 degrees clockwise</option>
                </select>
                <button class="action-button" id="confirmRotate">Apply Rotation</button>
                <button class="cancel-button" id="cancelOperation">Cancel</button>
            </div>
        `;
        document.getElementById('confirmRotate').addEventListener('click', () => {
            const angle = document.getElementById('rotationAngle').value;
            statusMessage.textContent = `Rotating '${uploadedFile.name}' by ${angle} degrees... (Simulated)`;
            outputArea.innerHTML = `<p>Simulated: '${uploadedFile.name}' rotated by ${angle} degrees.</p><a href="#" download="rotated_${uploadedFile.name}">Download Rotated PDF</a>`;
            manipulationDetails.classList.add('hidden');
        });
        document.getElementById('cancelOperation').addEventListener('click', hideManipulationDetails);
    }

    function displaySplitOptions() {
        manipulationDetails.classList.remove('hidden');
        manipulationDetails.innerHTML = `
            <div class="manipulation-details-content">
                <h3>Split PDF</h3>
                <label for="splitPage">Split after page number:</label>
                <input type="number" id="splitPage" min="1" value="1">
                <button class="action-button" id="confirmSplit">Split PDF</button>
                <button class="cancel-button" id="cancelOperation">Cancel</button>
            </div>
        `;
        document.getElementById('confirmSplit').addEventListener('click', () => {
            const pageNum = document.getElementById('splitPage').value;
            statusMessage.textContent = `Splitting '${uploadedFile.name}' after page ${pageNum}... (Simulated)`;
            outputArea.innerHTML = `<p>Simulated: '${uploadedFile.name}' split after page ${pageNum}.</p><p><a href="#" download="${uploadedFile.name}_part1.pdf">Download Part 1</a></p><p><a href="#" download="${uploadedFile.name}_part2.pdf">Download Part 2</a></p>`;
            manipulationDetails.classList.add('hidden');
        });
        document.getElementById('cancelOperation').addEventListener('click', hideManipulationDetails);
    }

    function displayMergeOptions() {
        manipulationDetails.classList.remove('hidden');
        manipulationDetails.innerHTML = `
            <div class="manipulation-details-content">
                <h3>Merge PDFs (Simulated)</h3>
                <p>In a real application, you would upload multiple PDFs here to merge them.</p>
                <p>For this demo, we'll assume a second PDF is implicitly available.</p>
                <button class="action-button" id="confirmMerge">Merge with assumed PDF</button>
                <button class="cancel-button" id="cancelOperation">Cancel</button>
            </div>
        `;
        document.getElementById('confirmMerge').addEventListener('click', () => {
            statusMessage.textContent = `Merging '${uploadedFile.name}' with another PDF... (Simulated)`;
            outputArea.innerHTML = `<p>Simulated: '${uploadedFile.name}' merged with another PDF.</p><a href="#" download="merged_document.pdf">Download Merged PDF</a>`;
            manipulationDetails.classList.add('hidden');
        });
        document.getElementById('cancelOperation').addEventListener('click', hideManipulationDetails);
    }

    function hideManipulationDetails() {
        manipulationDetails.classList.add('hidden');
        manipulationDetails.innerHTML = '';
        statusMessage.textContent = uploadedFile ? `File '${uploadedFile.name}' uploaded. Choose an operation.` : 'Ready to process...';
    }
});
