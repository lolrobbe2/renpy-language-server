import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';

import {
	LanguageClient,
	LanguageClientOptions,
	ServerOptions
} from 'vscode-languageclient/node';

let client: LanguageClient | undefined;

function getServerPath(
	context: vscode.ExtensionContext
): string {

	const config = vscode.workspace.getConfiguration(
		'renpyLanguageServer'
	);

	const configuredPath = config.get<string>(
		'serverPath',
		''
	);

	if (configuredPath.length > 0) {

		if (path.isAbsolute(configuredPath)) {
			return configuredPath;
		}

		const workspaceFolder =
			vscode.workspace.workspaceFolders?.[0];

		return path.resolve(
			workspaceFolder?.uri.fsPath ?? context.extensionPath,
			configuredPath
		);
	}

	const executableName =
		process.platform === 'win32'
			? 'renpy-language-server-com.exe'
			: 'renpy-language-server-com';

	return context.asAbsolutePath(
		path.join('server', executableName)
	);
}

async function startLanguageServer(
	context: vscode.ExtensionContext
): Promise<void> {

	if (client !== undefined) {
		return;
	}

	const serverPath = getServerPath(context);

	if (!fs.existsSync(serverPath)) {

		vscode.window.showErrorMessage(
			`Ren'Py Language Server executable not found: ${serverPath}`
		);

		return;
	}

	const config = vscode.workspace.getConfiguration(
		'renpyLanguageServer'
	);

	const serverArguments = config.get<string[]>(
		'serverArguments',
		[]
	);

	const workspaceFolder =
		vscode.workspace.workspaceFolders?.[0];

	const serverOptions: ServerOptions = {
		command: serverPath,
		args: serverArguments,
		options: {
			cwd: workspaceFolder?.uri.fsPath ??
				path.dirname(serverPath)
		}
	};

	const clientOptions: LanguageClientOptions = {
		documentSelector: [
			{
				scheme: 'file',
				language: 'renpy'
			}
		],
		outputChannelName: "Ren'Py Language Server"
	};

	client = new LanguageClient(
		'renpyLanguageServer',
		"Ren'Py Language Server",
		serverOptions,
		clientOptions
	);

	try {
		await client.start();
	} catch (error) {

		client = undefined;

		vscode.window.showErrorMessage(
			`Failed to start Ren'Py Language Server: ${String(error)}`
		);

		throw error;
	}
}

export async function activate(
	context: vscode.ExtensionContext
): Promise<void> {

	const restartCommand = vscode.commands.registerCommand(
		'renpy-language-server.restart',
		async () => {

			if (client !== undefined) {
				await client.stop();
				client = undefined;
			}

			await startLanguageServer(context);
		}
	);

	context.subscriptions.push(restartCommand);

	await startLanguageServer(context);
}

export async function deactivate(): Promise<void> {

	if (client !== undefined) {

		await client.stop();

		client = undefined;
	}
}