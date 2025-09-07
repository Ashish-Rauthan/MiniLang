document.addEventListener('DOMContentLoaded', () => {
    // Welcome animation
    const welcomeScreen = document.getElementById('welcome-screen');
    const container = document.querySelector('.container');

    // Hide welcome screen after animation
    setTimeout(() => {
        welcomeScreen.style.opacity = '0';
        setTimeout(() => {
            welcomeScreen.style.display = 'none';
            container.classList.add('visible');
            document.getElementById('commandInput').focus();
        }, 800);
    }, 2500);

    // REPL functionality
    const commandInput = document.getElementById('commandInput');
    const runButton = document.getElementById('runButton');
    const clearButton = document.getElementById('clearButton');
    const toggleDebug = document.getElementById('toggleDebug');
    const replOutput = document.getElementById('replOutput');
    const lexerOutput = document.getElementById('lexerOutput');
    const astOutput = document.getElementById('astOutput');
    const envOutput = document.getElementById('envOutput');
    const debugContainer = document.getElementById('debugContainer');

    let showDebug = false;

    // Toggle debug panel
    toggleDebug.addEventListener('click', () => {
        showDebug = !showDebug;
        debugContainer.classList.toggle('visible', showDebug);
        toggleDebug.textContent = showDebug ? 'Hide Debug' : 'Show Debug';
    });

    // Clear REPL
    clearButton.addEventListener('click', () => {
        replOutput.innerHTML = `
            <div class="repl-line">Welcome to the MiniLang REPL!</div>
            <div class="repl-line">Type your commands below.</div>
            <div class="repl-line">-------------------------------------</div>
        `;
    });

    // Handle Enter key in input
    commandInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            executeCommand();
        }
    });

    runButton.addEventListener('click', executeCommand);

    function executeCommand() {
        const command = commandInput.value.trim();
        if (!command) return;

        // Add the command to the REPL output
        addToRepl(`<span class="prompt">></span> ${command}`);

        // Clear input
        commandInput.value = '';

        // Send to server for processing
        fetch('/api/interpret', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ command })
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(err => { throw new Error(err.error); });
            }
            return response.json();
        })
        .then(data => {
            // Update debug panels
            lexerOutput.innerHTML = syntaxHighlight(JSON.stringify(data.tokens, null, 2));
            astOutput.innerHTML = syntaxHighlight(JSON.stringify(data.ast, null, 2));
            envOutput.innerHTML = syntaxHighlight(JSON.stringify(data.env, null, 2));

            // Only show the result
            if (data.result !== undefined) {
                addToRepl(`<span class="result">Result: ${formatResult(data.result)}</span>`);
            }
        })
        .catch(error => {
            addToRepl(`<span class="error">Error: ${error.message}</span>`);
        });
    }

    function addToRepl(content) {
        const line = document.createElement('div');
        line.className = 'repl-line';
        line.innerHTML = content;
        replOutput.appendChild(line);
        replOutput.scrollTop = replOutput.scrollHeight;
    }

    function formatResult(result) {
        if (typeof result === 'string') {
            return `"${result}"`;
        }
        return JSON.stringify(result);
    }

    function syntaxHighlight(json) {
        if (!json) return '';
        json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        return json.replace(
            /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
            function (match) {
                let cls = 'number';
                if (/^"/.test(match)) {
                    if (/:$/.test(match)) {
                        cls = 'key';
                    } else {
                        cls = 'string';
                    }
                } else if (/true|false/.test(match)) {
                    cls = 'boolean';
                } else if (/null/.test(match)) {
                    cls = 'null';
                }
                return '<span class="' + cls + '">' + match + '</span>';
            }
        );
    }
});