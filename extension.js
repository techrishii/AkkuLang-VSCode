const vscode = require('vscode');

const AKKULANG_RULES = [
    {
        scope: "keyword.control.akku",
        settings: {
            foreground: "#569CD6",
            fontStyle: "bold"
        }
    },
    {
        scope: "keyword.other.akku",
        settings: {
            foreground: "#C586C0",
            fontStyle: "bold"
        }
    },
    {
        scope: "string.quoted.double.akku",
        settings: {
            foreground: "#CE9178"
        }
    },
    {
        scope: "constant.numeric.akku",
        settings: {
            foreground: "#B5CEA8"
        }
    },
    {
        scope: "variable.other.akku.custom",
        settings: {
            foreground: "#50C878"
        }
    }
];

function activate(context) {

    // APPLY COLORS

    const applyColors = vscode.commands.registerCommand(
        'akkulang.applySyntaxColors',
        async () => {

            const answer = await vscode.window.showInformationMessage(
                'AkkuLang wants to add its syntax colors to your VS Code settings. Your existing theme and other settings will be preserved.',
                'Apply Colors',
                'Cancel'
            );

            if (answer !== 'Apply Colors') {
                return;
            }

            const config = vscode.workspace.getConfiguration();

            const existing = config.get(
                'editor.tokenColorCustomizations',
                {}
            );

            const updated = { ...existing };

            const existingRules = Array.isArray(updated.textMateRules)
                ? updated.textMateRules
                : [];

            // Remove previous AkkuLang rules to prevent duplicates.
            const otherRules = existingRules.filter(rule => {
                const scope = Array.isArray(rule.scope)
                    ? rule.scope
                    : [rule.scope];

                return !scope.some(s =>
                    typeof s === 'string' &&
                    (
                        s.endsWith('.akku') ||
                        s.includes('.akku.')
                    )
                );
            });

            updated.textMateRules = [
                ...otherRules,
                ...AKKULANG_RULES
            ];

            try {
                await config.update(
                    'editor.tokenColorCustomizations',
                    updated,
                    vscode.ConfigurationTarget.Global
                );

                vscode.window.showInformationMessage(
                    'AkkuLang syntax colors applied successfully! 💚'
                );

            } catch (error) {
                vscode.window.showErrorMessage(
                    'Could not apply AkkuLang colors: ' + error.message
                );
            }
        }
    );


    // REMOVE COLORS

    const removeColors = vscode.commands.registerCommand(
        'akkulang.removeSyntaxColors',
        async () => {

            const answer = await vscode.window.showWarningMessage(
                'Remove AkkuLang syntax color rules from your VS Code settings?',
                'Remove Colors',
                'Cancel'
            );

            if (answer !== 'Remove Colors') {
                return;
            }

            const config = vscode.workspace.getConfiguration();

            const existing = config.get(
                'editor.tokenColorCustomizations',
                {}
            );

            const updated = { ...existing };

            const existingRules = Array.isArray(updated.textMateRules)
                ? updated.textMateRules
                : [];

            updated.textMateRules = existingRules.filter(rule => {
                const scope = Array.isArray(rule.scope)
                    ? rule.scope
                    : [rule.scope];

                return !scope.some(s =>
                    typeof s === 'string' &&
                    (
                        s.endsWith('.akku') ||
                        s.includes('.akku.')
                    )
                );
            });

            try {
                await config.update(
                    'editor.tokenColorCustomizations',
                    updated,
                    vscode.ConfigurationTarget.Global
                );

                vscode.window.showInformationMessage(
                    'AkkuLang syntax colors removed.'
                );

            } catch (error) {
                vscode.window.showErrorMessage(
                    'Could not remove AkkuLang colors: ' + error.message
                );
            }
        }
    );

    context.subscriptions.push(applyColors, removeColors);
}

function deactivate() {}

module.exports = {
    activate,
    deactivate
};