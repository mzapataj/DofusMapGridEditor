function initGridEditor(grid) {

    if (!grid) {
        console.error('Grid object is required');
        return;
    }
    if (!grid.canvas) {
        console.error('Canvas element is required');
        return;
    }


    // Create container for radio buttons
    const rootContainer = document.createElement('div');
    rootContainer.id = 'parentGridEditorControls';


    const radioContainer = document.createElement('div');
    radioContainer.id = 'gridEditorControls';

    rootContainer.appendChild(radioContainer);

    // Create label for the radio group
    const label = document.createElement('label');
    label.textContent = 'Cell Type:';
    label.className = 'grid-editor-label';
    radioContainer.appendChild(label);

    // Create radio button group
    const radioGroup = document.createElement('div');
    radioGroup.className = 'grid-editor-radio-group';

    // Create "normal cell" radio option
    const normalCellOption = createRadioOption('cellType', 'normal', 'Normal Cell', true);
    radioGroup.appendChild(normalCellOption);

    // Create "void cell" radio option
    const voidCellOption = createRadioOption('cellType', 'void', 'Void Cell', false);
    radioGroup.appendChild(voidCellOption);

    // Create "obstacle cell" radio option
    /*const obstacleCellOption = createRadioOption('cellType', 'obstacle', 'Obstacle Cell', false);
    radioGroup.appendChild(obstacleCellOption);*/

    // Create hidden file input for loading JSON
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.json';
    fileInput.style.display = 'none';

    // Handle file selection
    fileInput.addEventListener('change', function (event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function (e) {
            try {
                const loadedData = JSON.parse(e.target.result);

                // Validate that the loaded data is an array with correct dimensions
                if (!Array.isArray(loadedData)) {
                    throw new Error('Invalid format: Expected an array');
                }

                if (loadedData.length !== grid.gridSize) {
                    throw new Error(`Invalid grid size: Expected ${grid.gridSize}x${grid.gridSize}, got ${loadedData.length}x${loadedData[0]?.length || 0}`);
                }

                // Validate each row
                for (let i = 0; i < loadedData.length; i++) {
                    if (!Array.isArray(loadedData[i]) || loadedData[i].length !== grid.gridSize) {
                        throw new Error(`Invalid row ${i}: Expected length ${grid.gridSize}`);
                    }
                }

                // Update grid cells
                grid.cells = loadedData;

                // Redraw the grid
                grid.draw();

                console.log('Grid loaded successfully');
            } catch (error) {
                console.error('Error loading JSON file:', error);
                alert('Error loading file: ' + error.message);
            }

            // Reset file input so the same file can be selected again
            fileInput.value = '';
        };

        reader.readAsText(file);
    });

    document.body.appendChild(fileInput);

    // Create Load button
    const loadGridBtn = document.createElement('button');
    loadGridBtn.textContent = 'Load';
    loadGridBtn.className = 'grid-editor-btn';

    // Add load functionality
    loadGridBtn.addEventListener('click', function () {
        fileInput.click();
    });

    const downloadGridBtn = document.createElement('button');
    downloadGridBtn.textContent = 'Download';
    downloadGridBtn.className = 'grid-editor-btn';

    // Add download functionality
    downloadGridBtn.addEventListener('click', function () {
        const jsonData = JSON.stringify(grid.cells, null, 2);
        const blob = new Blob([jsonData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'grid-data.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    radioContainer.appendChild(radioGroup);

    // Create button container for Load and Download buttons
    const buttonContainer = document.createElement('div');
    buttonContainer.className = 'grid-editor-button-container';
    buttonContainer.appendChild(loadGridBtn);
    buttonContainer.appendChild(downloadGridBtn);

    rootContainer.appendChild(buttonContainer);

    // Insert the radio container after the canvas
    const canvasParent = grid.canvas.parentElement;
    if (canvasParent) {
        canvasParent.appendChild(rootContainer);
    } else {
        // If canvas has no parent, append to body
        document.body.appendChild(rootContainer);
    }

    // Function to create a radio option
    function createRadioOption(name, value, labelText, checked) {
        const container = document.createElement('div');
        container.className = 'grid-editor-radio-option';

        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = name;
        radio.value = value;
        radio.id = `radio-${value}`;
        radio.checked = checked;
        radio.className = 'grid-editor-radio-input';

        const label = document.createElement('label');
        label.htmlFor = `radio-${value}`;
        label.textContent = labelText;
        label.className = 'grid-editor-radio-label';

        container.appendChild(radio);
        container.appendChild(label);

        return container;
    }

    function getSelectedCellType() {
        const selected = document.querySelector('input[name="cellType"]:checked');
        return selected ? selected.value : 'normal';
    }


    grid.canvas.addEventListener('click', function (event) {
        let selectedCellType = getSelectedCellType();
        console.log(selectedCellType);
        let cellType = null;
        switch (selectedCellType) {
            case "normal":
                cellType = grid.cellType.NORMAL;
                break;
            case "void":
                cellType = grid.cellType.VOID;
                break;
        }
        grid.highlightCellByCellType(event, cellType);
    });

    // Return function to get selected cell type
    return {
        getSelectedCellType: function () {
            const selected = document.querySelector('input[name="cellType"]:checked');
            return selected ? selected.value : 'normal';
        },
        onCellTypeChange: function (callback) {
            const radios = document.querySelectorAll('input[name="cellType"]');
            radios.forEach(radio => {
                radio.addEventListener('change', function () {
                    if (this.checked) {
                        callback(this.value);
                    }
                });
            });
        }
    };
}

