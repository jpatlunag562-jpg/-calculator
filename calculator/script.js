// Wait for the DOM to be fully loaded before executing the script
document.addEventListener('DOMContentLoaded', () => {
    // Get references to the display and all buttons
    const display = document.getElementById('result');
    const buttons = document.querySelectorAll('button');
    
    // Calculator state variables
    let currentInput = '';      // Stores the current number being entered
    let previousInput = '';     // Stores the previous number
    let operation = null;       // Stores the current operation (+, -, *, /)
    let shouldResetScreen = false; // Flag to reset the display after operation

    // Add click event listeners to all buttons
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            // Route the click to the appropriate handler based on button class
            if (button.classList.contains('number')) {
                appendNumber(button.textContent);
            } else if (button.classList.contains('operator')) {
                setOperation(button.textContent);
            } else if (button.classList.contains('equals')) {
                calculate();
            } else if (button.classList.contains('clear')) {
                clear();
            } else if (button.classList.contains('decimal')) {
                addDecimal();
            } else if (button.classList.contains('backspace')) {
                backspace();
            }
            // Update the display after each button press
            updateDisplay();
        });
    });

    // Handle keyboard input for better accessibility
    document.addEventListener('keydown', (e) => {
        // Number keys and decimal point
        if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
            appendNumber(e.key);
        } 
        // Operator keys
        else if (['+', '-', '*', '/'].includes(e.key)) {
            setOperation(e.key);
        } 
        // Enter or = for calculation
        else if (e.key === 'Enter' || e.key === '=') {
            e.preventDefault(); // Prevent form submission if inside a form
            calculate();
        } 
        // Escape key to clear
        else if (e.key === 'Escape') {
            clear();
        } 
        // Backspace to delete last digit
        else if (e.key === 'Backspace') {
            backspace();
        }
        updateDisplay();
    });

    /**
     * Appends a number to the current input
     * @param {string} number - The number to append
     */
    function appendNumber(number) {
        // Reset the screen if an operation was just performed
        if (shouldResetScreen) {
            currentInput = '';
            shouldResetScreen = false;
        }
        // Prevent multiple leading zeros
        if (number === '0' && currentInput === '0') return;
        // Prevent input that's too long
        if (currentInput.length >= 15) return;
        // Replace '0' with the new number or append to existing input
        currentInput = currentInput === '0' ? number : currentInput + number;
    }

    /**
     * Adds a decimal point to the current number
     */
    function addDecimal() {
        // Reset screen if needed and start with '0.'
        if (shouldResetScreen) {
            currentInput = '0.';
            shouldResetScreen = false;
            return;
        }
        // Don't add decimal if one already exists
        if (currentInput.includes('.')) return;
        // If empty, start with '0.'
        if (currentInput === '') currentInput = '0';
        currentInput += '.';
    }

    /**
     * Sets the operation to perform
     * @param {string} operator - The operation to perform (+, -, *, /)
     */
    function setOperation(operator) {
        // Don't do anything if no input
        if (currentInput === '' && previousInput === '') return;
        // Allow changing the operation before entering second number
        if (currentInput === '' && previousInput !== '') {
            operation = operator;
            return;
        }
        
        // If there's already an operation and we're not resetting, calculate first
        if (operation !== null && !shouldResetScreen) calculate();
        
        // Store current input and operation, prepare for next input
        previousInput = currentInput;
        operation = operator;
        shouldResetScreen = true;
    }

    /**
     * Performs the calculation based on the current operation
     */
    function calculate() {
        // Don't calculate if no operation or if we just got a result
        if (operation === null || shouldResetScreen) return;
        // Prevent division by zero
        if (operation === '/' && currentInput === '0') {
            alert("Can't divide by 0!");
            clear();
            return;
        }
        
        let result;
        const prev = parseFloat(previousInput);
        const current = parseFloat(currentInput);
        
        // Perform the appropriate calculation
        switch (operation) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '*':
                result = prev * current;
                break;
            case '/':
                result = prev / current;
                break;
            default:
                return; // Unknown operation
        }
        
        // Round to handle floating point precision issues
        result = Math.round(result * 1000000) / 1000000;
        
        // Store result and reset operation state
        currentInput = result.toString();
        operation = null;
        shouldResetScreen = true;
    }

    /**
     * Resets the calculator to its initial state
     */
    function clear() {
        currentInput = '';
        previousInput = '';
        operation = null;
    }

    /**
     * Removes the last digit from the current input
     */
    function backspace() {
        if (currentInput === '') return;
        // Remove last character
        currentInput = currentInput.slice(0, -1);
        // If no digits left, show '0'
        if (currentInput === '') currentInput = '0';
    }

    /**
     * Updates the calculator display with the current input
     */
    function updateDisplay() {
        if (currentInput === '') {
            // Show '0' if no input
            display.value = '0';
        } else {
            // Format the number with thousand separators
            const parts = currentInput.split('.');
            // Add commas as thousand separators to the integer part
            parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
            // Join integer and decimal parts
            display.value = parts.join('.');
        }
    }

    // Initialize the display when the page loads
    updateDisplay();
});
