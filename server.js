const express = require('express');
const path = require('path');
const { tokenize } = require('./1.lexing');
const { getAST } = require('./2.ast');
const { evaluate } = require('./3.evaluate');
const { env, stl } = require('./constants');

const app = express();
const port = 3000;

// Serve static files
app.use(express.static('public'));

// API endpoint to process commands
app.use(express.json());
app.post('/api/interpret', (req, res) => {
    try {
        const command = req.body.command;
        
        const tokens = tokenize(command);
        const ast = getAST(tokens);
        const result = evaluate(ast);
        
        // Create a clean copy of the environment for display
        const displayEnv = {...env};
        delete displayEnv.env;
        delete displayEnv.stl;

        res.json({
            tokens: tokens,
            ast: ast,
            env: displayEnv,
            result: result !== undefined ? result : 'undefined',
            // No separate output field needed anymore
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});