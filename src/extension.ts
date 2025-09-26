// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from "vscode";
import { detectLinks } from "./terminalLinkParsing";
// Given a /path/to/file:1234 string, opens that in a text document
function openFileLine(file: string, line: number | undefined) {
  const uri = vscode.Uri.file(file);
  let opt: any = {};
  if (line) {
    opt = {
      selection: new vscode.Range(line - 1, 0, line - 1, 0),
    };
  }
  vscode.workspace.openTextDocument(uri).then((doc) => {
    vscode.window.showTextDocument(doc, opt);
  });
}

type Link = vscode.TerminalLink & { link: string; lineno?: number };
// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {
  // This terminal link provider recognizes addresses and resolves them through addr2line into file:line
  vscode.window.registerTerminalLinkProvider({
    provideTerminalLinks: (
      context: vscode.TerminalLinkContext,
      token: vscode.CancellationToken
    ) => {
      let links: Link[] = [];
      const re = RegExp(/(\/app\/[^"]+?)("?, line [0-9]+)/);
      const match = context.line.match(re);
      if(!match || !match.length) return;
      let link: Link = {
        startIndex: match.index!,
        length: match[1].length,
        link: match[1],
      };
      if (match.length > 2) link.lineno = parseInt(match[2].split(" ").reverse()[0]);
      links.push(link);
      return links;
    },
    handleTerminalLink: (link: Link): vscode.ProviderResult<void> => {
      let relativeTo = "";
      const workspaceFolders = vscode.workspace.workspaceFolders;
      if (workspaceFolders && workspaceFolders.length) {
        relativeTo = workspaceFolders[0].uri.path;
      }
      const mylink = link.link.replace("/app/", `${relativeTo}/`);
      openFileLine(mylink, link.lineno);
    },
  });
}

// This method is called when your extension is deactivated
export function deactivate() {}
